// ==========================================
// IMPACT FX — "ĐỘ LỰC" khi đòn đánh trúng (một hệ thống chung cho mọi body):
//   • Trúng XE: chớp va chạm kéo dài theo hướng đạn, tia lửa văng tiếp theo hướng đạn, vòng xung kích nhỏ,
//     xe bị đẩy lùi HÌNH ẢNH vài px theo hướng đạn rồi bật về (GameFeel.tankFx cộng ImpactFx.kick),
//     âm "thịch" trầm theo độ mạnh, đòn mạnh thêm rung màn hình.
//   • Trúng KHIÊN (khiên giảm, máu không giảm): gợn khiên (vòng elip quanh xe + cung sáng phía bị trúng),
//     tiếng "keng", không đẩy lùi.
//   • Trúng VẬT / TƯỜNG (ụ súng, tường Sniper, đá, xe tiền, thùng, khiên Creator...): chớp + tia lửa nhỏ.
// Bậc: 1 thường · 2 MẠNH (≥ 18% máu tối đa, đạn to, nổ / laser không có viên đạn) · 3 KẾT LIỄU (máu về 0).
// ------------------------------------------
// AN TOÀN ONLINE: chỉ ĐỌC trạng thái (máu / khiên của 2 xe, đạn khung trước & khung này — nối theo _nid trên
// máy guest) nên chạy giống nhau ở host lẫn guest, không thêm trường đồng bộ, hạt nằm trong bể riêng.
// HIỆU NĂNG: không shadowBlur; 'lighter' + hình đơn giản; số hạt nhân Quality.particleMult; giảm chuyển động
// (FeelOpts.reduceMotion) giảm đẩy lùi / rung / hạt.
// ==========================================
const ImpactFx = {
    fx: [],                 // hiệu ứng thế giới: {k:'flash'|'ring'|'spark'|'shield'|'core', ...}
    prev: new Map(),        // khoá đạn -> ảnh chụp khung trước
    hp: {}, sh: {}, acc: {},
    kicks: {},              // id xe -> {t, dx, dy, amp, dur}
    lastSnd: 0,
    qm() { return (typeof Quality !== 'undefined' ? Quality.particleMult : 1) * (this.rm() ? 0.5 : 1); },
    rm() { return typeof FeelOpts !== 'undefined' && FeelOpts.reduceMotion; },
    low() { return typeof Quality !== 'undefined' && Quality.level === 'low'; },
    add(o) { if (this.fx.length < 220 * Math.max(0.35, this.qm())) this.fx.push(o); },

    // ---------- Mỗi khung (trước khi vẽ) ----------
    step() {
        if (typeof p1 === 'undefined' || !p1 || !p2) return;
        const now = performance.now();
        // 1) Đạn: ảnh chụp khung này, tìm đạn vừa biến mất
        const cur = new Map(), gone = [];
        for (const p of [p1, p2]) {
            if (!Array.isArray(p.bullets)) continue;
            for (const b of p.bullets) {
                if (!b || typeof b.x !== 'number' || typeof b.y !== 'number' || b._gh) continue;
                const w = b.w || b.size || 5, h = b.h || w;
                cur.set(b._nid ? 'n' + b._nid : b, { x: b.x + w / 2, y: b.y + h / 2, vx: +b.vx || 0, vy: +b.vy || 0, w, h, team: p.id });
            }
        }
        for (const [k, o] of this.prev) if (!cur.has(k)) gone.push(o);
        this.prev = cur;
        const playing = typeof gameState !== 'undefined' && gameState.phase === 'playing';
        // 2) Máu / khiên của xe
        const used = new Set();
        for (const p of [p1, p2]) {
            const id = p.id, sh = p.shield || 0;
            if (this.hp[id] == null || this.hp['r' + id] !== p) { this.hp[id] = p.hp; this.sh[id] = sh; this.hp['r' + id] = p; continue; }
            const dHp = Math.max(0, this.hp[id] - p.hp), dSh = Math.max(0, this.sh[id] - sh);
            const fatal = this.hp[id] > 0 && p.hp <= 0;
            this.hp[id] = p.hp; this.sh[id] = sh;
            if (!playing || (dHp <= 0.001 && dSh <= 0.001)) continue;
            if (dHp > p.maxHp * 0.9 && !fatal) continue; // hồi sinh / đổi hiệp
            // đạn địch vừa biến mất sát xe này -> hướng & điểm chạm
            let best = null, bd = 1e9;
            const pad = 16;
            for (const o of gone) {
                if (o.team === id || used.has(o)) continue;
                if (o.x < p.x - pad || o.x > p.x + p.w + pad || o.y < p.y - pad - Math.abs(o.vy) || o.y > p.y + p.h + pad + Math.abs(o.vy)) continue;
                const d = Math.hypot(o.x - (p.x + p.w / 2), o.y - (p.y + p.h / 2));
                if (d < bd) { bd = d; best = o; }
            }
            if (best) { used.add(best); this.acc[id] = null; this.onTankHit(p, dHp, dSh, fatal, best); continue; }
            // Không có viên đạn (laser, nổ, đòn cận chiến, cháy/độc mỗi nhịp...): cộng dồn, tối đa ~7 lần/giây,
            // sát thương nhỏ lắt nhắt (DOT) chỉ hiện khi đủ 4% máu tối đa -> không spam chớp / âm.
            let A = this.acc[id];
            if (!A || now - A.t > 450) A = this.acc[id] = { hp: 0, sh: 0, t: now, last: 0 };
            A.hp += dHp; A.sh += dSh; A.t = now;
            const relA = (A.hp + A.sh * 0.5) / Math.max(1, p.maxHp);
            if (fatal || (relA >= 0.04 && now - A.last >= 140)) {
                this.onTankHit(p, A.hp, A.sh, fatal, null);
                A.hp = 0; A.sh = 0; A.last = now;
            }
        }
        // 3) Đạn còn lại biến mất giữa sân mà chạm vật thể -> va chạm nhỏ
        if (playing && gone.length && typeof _whCollectAll === 'function') {
            let objs = null;
            for (const o of gone) {
                if (used.has(o)) continue;
                if (!objs) { try { objs = _whCollectAll(); } catch (e) { objs = []; } }
                for (const ob of objs) {
                    const oh = ob.h || ob.w, m = 6 + o.w / 2;
                    if (o.x < ob.x - m || o.x > ob.x + ob.w + m || o.y < ob.y - m - Math.abs(o.vy) || o.y > ob.y + oh + m + Math.abs(o.vy)) continue;
                    if (typeof whTeamOf === 'function' && whTeamOf(ob) === o.team) continue;
                    const cx = Math.max(ob.x, Math.min(o.x, ob.x + ob.w)), cy = Math.max(ob.y, Math.min(o.y, ob.y + oh));
                    const shieldLike = /Shield|Barrier|Wall/.test((ob.constructor && ob.constructor.name) || '') || ob === (p1 && p1.creatorShield) || ob === (p2 && p2.creatorShield);
                    this.burst(cx, cy, this.dirOf(o, o.team === 1 ? 1 : 2), o.w >= 12 ? 1.6 : 1, shieldLike ? '#7dd3fc' : '#ffd9a0', 0.6);
                    if (shieldLike && !this.low()) this.add({ k: 'ring', x: cx, y: cy, r0: 3, r1: 16, life: 16, max: 16, col: '125,211,252', w: 1.4 });
                    break;
                }
            }
        }
        this.tick(now);
    },
    // Hướng bay của đạn (chuẩn hoá); không có -> theo phe bắn (P1 bắn lên, P2 bắn xuống)
    dirOf(o, shooterId) {
        const L = o ? Math.hypot(o.vx, o.vy) : 0;
        if (L > 0.05) return { x: o.vx / L, y: o.vy / L };
        return { x: 0, y: shooterId === 1 ? -1 : 1 };
    },
    onTankHit(p, dHp, dSh, fatal, b) {
        const enemy = p === p1 ? p2 : p1;
        const dir = this.dirOf(b, enemy.id);
        // điểm chạm: tâm đạn kẹp vào khung xe, hoặc mép xe phía địch
        const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
        let x, y;
        if (b) { x = Math.max(p.x, Math.min(b.x, p.x + p.w)); y = Math.max(p.y, Math.min(b.y, p.y + p.h)); }
        else { x = Math.max(p.x + 3, Math.min(enemy.x + enemy.w / 2, p.x + p.w - 3)); y = dir.y > 0 ? p.y + 2 : p.y + p.h - 2; }
        const rel = (dHp + dSh * 0.5) / Math.max(1, p.maxHp);
        const tier = fatal ? 3 : (rel >= 0.18 || (b && b.w >= 12) || (!b && rel >= 0.1)) ? 2 : 1;
        if (dHp <= 0.001) { this.shieldHit(p, x, y, dir, tier); return; }
        const col = p.id === 1 ? '#7dd3fc' : '#fda4af';
        const s = tier === 3 ? 2.6 : tier === 2 ? 1.7 : 1;
        this.burst(x, y, dir, s, tier >= 2 ? '#fff1c7' : '#ffd9a0', 1, col);
        if (tier >= 2) this.add({ k: 'core', x, y, r: 8 * s, life: tier === 3 ? 16 : 10, max: tier === 3 ? 16 : 10 });
        if (tier === 3 && !this.low()) this.add({ k: 'ring', x: cx, y: cy, r0: p.w * 0.6, r1: p.w * 2.6, life: 26, max: 26, col: '255,255,255', w: 3 });
        // đẩy lùi hình ảnh
        const amp = (tier === 3 ? 9 : tier === 2 ? 5.5 : 2.6) * (p.h / 30);
        this.kicks[p.id] = { t: performance.now(), dx: dir.x, dy: dir.y, amp, dur: tier === 3 ? 340 : tier === 2 ? 240 : 160 };
        if (tier >= 2 && typeof triggerScreenShake === 'function') triggerScreenShake(tier === 3 ? 9 : 4 + rel * 10, tier === 3 ? 16 : 9);
        this.thump(tier);
    },
    shieldHit(p, x, y, dir, tier) {
        const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
        const ang = Math.atan2(y - cy, x - cx);
        this.add({ k: 'shield', x: cx, y: cy, rx: p.w * 0.78, ry: p.h * 0.78, a: ang, life: 22, max: 22, s: tier >= 2 ? 1.5 : 1 });
        this.burst(x, y, { x: -dir.x * 0.6, y: -dir.y }, tier >= 2 ? 1.3 : 0.8, '#bae6fd', 0.7, '#38bdf8');
        this.kicks[p.id] = { t: performance.now(), dx: dir.x, dy: dir.y, amp: (tier >= 2 ? 2.4 : 1.1) * (p.h / 30), dur: 150 };
        this.ting(tier);
    },
    // chớp theo hướng + tia lửa văng theo hướng + vòng xung kích
    burst(x, y, dir, s, col, amt, col2) {
        const q = this.qm(), ang = Math.atan2(dir.y, dir.x);
        this.add({ k: 'flash', x, y, a: ang, r: 7 * s, life: 7 + 2 * s, max: 7 + 2 * s, col });
        if (!this.low() || s > 1.2) this.add({ k: 'ring', x, y, r0: 2, r1: 9 + 7 * s, life: 12 + 3 * s, max: 12 + 3 * s, col: '255,236,200', w: 1 + 0.6 * s });
        const n = Math.max(1, Math.round((3 + 4 * s) * q * (amt || 1)));
        for (let i = 0; i < n; i++) {
            const a = ang + (Math.random() - 0.5) * 1.7, sp = (1.6 + Math.random() * 2.6) * (0.7 + 0.35 * s);
            this.add({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 9 + Math.random() * 9, max: 18, col: i % 3 === 2 && col2 ? col2 : col });
        }
    },
    thump(tier) {
        try {
            if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted) return;
            const now = performance.now();
            if (now - this.lastSnd < 45 && tier < 3) return;
            this.lastSnd = now;
            if (tier === 3) { soundSystem.playTone(62, 'sine', 0.32, 0.34); soundSystem.playTone(44, 'triangle', 0.4, 0.22); }
            else if (tier === 2) { soundSystem.playTone(82, 'sine', 0.17, 0.24); soundSystem.playTone(58, 'triangle', 0.2, 0.12); }
            else soundSystem.playTone(118, 'sine', 0.08, 0.11);
        } catch (e) { }
    },
    ting(tier) {
        try {
            if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted) return;
            const now = performance.now();
            if (now - this.lastSnd < 45) return;
            this.lastSnd = now;
            soundSystem.playTone(tier >= 2 ? 520 : 760, 'triangle', 0.07, 0.07);
        } catch (e) { }
    },
    // Độ lệch vẽ (đẩy lùi) của xe — GameFeel.tankFx cộng vào
    kick(p) {
        const K = this.kicks[p.id];
        if (!K) return null;
        const k = (performance.now() - K.t) / K.dur;
        if (k >= 1 || k < 0) { this.kicks[p.id] = null; return null; }
        // bật ra rất nhanh rồi hồi về có nảy nhẹ
        const e = k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 2) * Math.cos((k - 0.12) * 5.5);
        const m = this.rm() ? 0.35 : 1;
        return { dx: K.dx * K.amp * e * m, dy: K.dy * K.amp * e * m };
    },
    tick(now) {
        const fr = (typeof GameFeel !== 'undefined' ? GameFeel.fdt : 16.7) / 16.67;
        const L = this.fx;
        let j = 0;
        for (let i = 0; i < L.length; i++) {
            const o = L[i];
            o.life -= fr;
            if (o.life <= 0) continue;
            if (o.k === 'spark') { o.x += o.vx * fr; o.y += o.vy * fr; const d = Math.pow(0.86, fr); o.vx *= d; o.vy *= d; }
            L[j++] = o;
        }
        L.length = j;
    },

    // ---------- Vẽ (toạ độ thế giới, sau khi vẽ xe — render.js) ----------
    draw() {
        const L = this.fx;
        if (!L.length) return;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const o of L) {
            const f = Math.max(0, o.life / o.max), k = 1 - f;
            switch (o.k) {
                case 'flash': {
                    // chớp hình giọt kéo dài theo hướng đạn
                    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a);
                    const R = o.r * (0.7 + 0.6 * k);
                    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
                    g.addColorStop(0, `rgba(255,255,255,${(0.95 * f).toFixed(3)})`); g.addColorStop(0.45, o.col); g.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.globalAlpha = f; ctx.fillStyle = g;
                    ctx.beginPath(); ctx.ellipse(R * 0.35, 0, R * 1.35, R * 0.6, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                    break;
                }
                case 'core': {
                    const R = o.r * (0.6 + 0.6 * k);
                    const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, R);
                    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,240,200,0.45)'); g.addColorStop(1, 'rgba(255,200,120,0)');
                    ctx.globalAlpha = f; ctx.fillStyle = g;
                    ctx.beginPath(); ctx.arc(o.x, o.y, R, 0, Math.PI * 2); ctx.fill();
                    break;
                }
                case 'ring': {
                    ctx.globalAlpha = 1;
                    ctx.strokeStyle = `rgba(${o.col},${(0.85 * f).toFixed(3)})`; ctx.lineWidth = o.w * (0.4 + f);
                    ctx.beginPath(); ctx.arc(o.x, o.y, o.r0 + (o.r1 - o.r0) * (1 - f * f), 0, Math.PI * 2); ctx.stroke();
                    break;
                }
                case 'spark': {
                    ctx.globalAlpha = Math.min(1, f * 1.4); ctx.strokeStyle = o.col; ctx.lineWidth = 1.4;
                    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.vx * 2.4, o.y - o.vy * 2.4); ctx.stroke();
                    break;
                }
                case 'shield': {
                    // gợn khiên: elip quanh xe toả ra + cung sáng dày phía bị trúng
                    ctx.save(); ctx.translate(o.x, o.y);
                    const sc = 1 + k * 0.35 * o.s;
                    ctx.globalAlpha = f;
                    ctx.strokeStyle = `rgba(125,211,252,${(0.55 * f).toFixed(3)})`; ctx.lineWidth = 1.2;
                    ctx.beginPath(); ctx.ellipse(0, 0, o.rx * sc, o.ry * sc, 0, 0, Math.PI * 2); ctx.stroke();
                    ctx.strokeStyle = `rgba(224,242,254,${(0.95 * f).toFixed(3)})`; ctx.lineWidth = 2.6 * o.s * f + 0.6;
                    ctx.beginPath(); ctx.ellipse(0, 0, o.rx * (1 + k * 0.12), o.ry * (1 + k * 0.12), 0, o.a - 0.7 - k * 0.6, o.a + 0.7 + k * 0.6); ctx.stroke();
                    // vân lục giác nhỏ tại điểm chạm
                    if (f > 0.4) {
                        const hx = Math.cos(o.a) * o.rx, hy = Math.sin(o.a) * o.ry;
                        ctx.strokeStyle = `rgba(186,230,253,${(f - 0.4).toFixed(3)})`; ctx.lineWidth = 0.9;
                        for (let i = -1; i <= 1; i++) {
                            const ax = hx + Math.cos(o.a + Math.PI / 2) * i * 5, ay = hy + Math.sin(o.a + Math.PI / 2) * i * 5;
                            ctx.beginPath(); for (let v = 0; v < 6; v++) { const t = v * Math.PI / 3; ctx.lineTo(ax + Math.cos(t) * 2.6, ay + Math.sin(t) * 2.6); } ctx.closePath(); ctx.stroke();
                        }
                    }
                    ctx.restore();
                    break;
                }
            }
        }
        ctx.restore();
    },
    reset() { this.fx.length = 0; this.prev = new Map(); this.kicks = {}; this.hp = {}; this.sh = {}; this.acc = {}; },
};

(function () {
    const rf = renderFrame;
    renderFrame = function () {
        try { ImpactFx.step(); } catch (e) { }
        return rf.apply(this, arguments);
    };
    if (typeof startRound === 'function') {
        const sr = startRound;
        startRound = function () { try { ImpactFx.reset(); } catch (e) { } return sr.apply(this, arguments); };
    }
})();
