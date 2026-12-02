// ==========================================
// Kiếm Sư (kiem_su) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 NGŨ HÀNH HỘ THỂ: mỗi phi kiếm nguyên tố trúng địch thêm 1 hạt nguyên tố (khác nhau) xoay quanh xe;
//   đủ 5 hạt Kim-Mộc-Thủy-Hỏa-Thổ -> Khiên Ngũ Hành +1 máu (1+3: +2), hạt reset.
// Evo 4 VÒNG TƯƠNG SINH (CD 12s): phóng 5 phi kiếm cùng lúc theo thứ tự tương sinh Mộc → Hỏa → Thổ → Kim → Thủy,
//   mỗi kiếm kích hiệu ứng nguyên tố của nó (2+3: kiếm sau tạo phản ứng với kiếm trước).
//   Nộ: +10 mỗi phản ứng nguyên tố, +4 mỗi hạt hộ thể mới, +12 khi đủ bộ 5.
// Tuyệt Kỹ NGŨ HÀNH ĐẠI TRẬN 4s: ngôi sao ngũ hành vẽ trên làn địch, 5 trụ dựng quanh trận đồ (trận trôi theo
//   địch chậm — chạy ra khỏi trận thì né được). Mỗi 0.8s một trụ kích: Mộc trói chậm, Hỏa nổ, Thổ đá đè hất,
//   Thủy hồi máu cho bạn, Kim chém. Trụ Kim cuối hạ địch ≤ 25% -> kết liễu. Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot; hiệu ứng EvoPilotFx kind ks*.
// ==========================================
const KS_ORB_SET = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
const KS_SHENG = ['moc', 'hoa', 'tho', 'kim', 'thuy'];
const KS_ULT_T = 240;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    // Phản ứng giao thoa -> Nộ (bọc ksFire)
    const fire = ksFire;
    ksFire = function (p) {
        const n = p.bullets.length;
        const r = fire.apply(this, arguments);
        if (p.evoPilot && p.bullets.slice(n).some(b => b.ksCombo)) EvoSystem.gain(p, 'react', 10);
        return r;
    };
    // Hạt hộ thể khi phi kiếm nguyên tố trúng địch
    const H = BulletHooks.registry.kiem_su, hit = H.hit;
    H.hit = function (b, attacker, victim) {
        const r = hit.apply(this, arguments);
        const p = attacker;
        if (p && p.weapon === 'kiem_su' && p.evoPilot && victim && K.has(p, 3) && KS_ORB_SET.includes(b.ksEl)) {
            const d = p.evoPilot;
            if (!d.orbs.includes(b.ksEl)) {
                d.orbs.push(b.ksEl);
                EvoSystem.gain(p, 'orb', 4);
                if (d.orbs.length >= 5) {
                    d.orbs = [];
                    const n = K.combo(p, '1+3') ? 2 : 1;
                    p.shield = (p.shield || 0) + n;
                    d.shieldFx = 40;
                    EvoSystem.gain(p, 'orbSet', 12);
                    addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), `KHIÊN NGŨ HÀNH +${n}`, '#facc15', 13);
                    if (soundSystem && !soundSystem.muted) soundSystem.playPowerup();
                }
            }
        }
        return r;
    };

    K.register('kiem_su', {
        balance: { // docs/evo-pilot/kiem_su.md
            '1+2': { hp: 0.6 },
            '1+3': { hp: 2.2, damage: 1.4 },
            '2+3': { hp: 1.3 },
            '3+4': { hp: 1.15 },
            '1+2+3+4': { hp: 0.3, damage: 0.4, taken: 1.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { orbs: [], shieldFx: 0, budget: undefined }); },
        update(p) { if (p.evoPilot.shieldFx > 0) p.evoPilot.shieldFx--; },
        skill(p) {
            const dirY = p.id === 1 ? -1 : 1, sp = 7.5, chain = K.combo(p, '2+3');
            let prev = null;
            KS_SHENG.forEach((el, i) => {
                const ang = (i - 2) * 0.13;
                const combo = chain && prev ? ksComboKey(prev, el) : null;
                spawnBullet(p, {
                    x: EvoA.cx(p) - 3 + (i - 2) * 7, y: dirY < 0 ? p.y - 18 : p.y + p.h, w: 6, h: 18,
                    vx: Math.sin(ang) * sp, vy: dirY * Math.cos(ang) * sp,
                    dmg: p.damage * 0.6, hook: 'kiem_su', ksEl: el, ksCombo: combo, swordDir: dirY,
                });
                if (combo) EvoSystem.gain(p, 'react', 4);
                prev = el;
            });
            K.fx(p, 'ksShengCast', 34, {});
            if (soundSystem && !soundSystem.muted) soundSystem.playShoot('normal');
            triggerScreenShake(2, 5);
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            EvoA.budget(p, 0.6);
            K.fx(p, 'ksArray', KS_ULT_T + 10, { cx: EvoA.cx(e), cy: EvoA.cy(e), fired: 0, every: K.combo(p, '1+2+3+4') ? 24 : 46, last: -1, lastEl: '' });
            triggerScreenShake(4, 10);
        },
        botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50; },
    });

    // ---------- Đại Trận: logic trụ ----------
    const PILLAR_COLOR = { moc: '#22c55e', hoa: '#ef4444', tho: '#d97706', thuy: '#3b82f6', kim: '#facc15' };
    EvoBodyKit.effects.ksArray = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e || e.hp <= 0) return;
            // trận đồ trôi chậm theo địch
            f.cx += Math.max(-0.9, Math.min(0.9, EvoA.cx(e) - f.cx));
            f.cy = EvoA.cy(e) + (e.id === 2 ? 14 : -14); // lệch vào trong sân để trận đồ không bị cắt ở mép
            if (f.root > 0) { f.root--; addStatusSlow(e, 0.4); } // Mộc trói: chậm 60%
            if (age < 24 || (age - 24) % f.every !== 0) return;
            const el = KS_SHENG[f.fired % 5];
            f.fired++; f.last = age; f.lastEl = el;
            const inside = Math.abs(EvoA.cx(e) - f.cx) < 46 + e.w / 2;
            const M = e.maxHp, isLast = el === 'kim';
            const ex = EvoA.cx(e), ey = EvoA.cy(e);
            if (el === 'thuy') { p.hp = Math.min(p.maxHp, p.hp + 0.8); addFloatingText(EvoA.cx(p), p.y - 12, '+0.8 HP 💧', '#3b82f6', 12); }
            if (inside) {
                if (el === 'moc') { EvoA.hit(p, e, M * 0.08, 0); f.root = 60; }
                if (el === 'hoa') { EvoA.hit(p, e, M * 0.14, 0); explosions.push(new Explosion(ex, ey, 50, 'rgba(255, 80, 40,', 0, p)); }
                if (el === 'tho') { EvoA.hit(p, e, M * 0.12, 0); if (e.weapon !== 'juggernaut') e.kbX = (ex < f.cx ? -1 : 1) * 8; }
                if (el === 'thuy') EvoA.hit(p, e, M * 0.05, 0);
                if (isLast) {
                    const ex2 = e.hp / e.maxHp <= 0.25;
                    if (ex2) addFloatingText(ex, e.y + (e.id === 1 ? -26 : e.h + 30), 'KIM TRỤ ĐOẠT MỆNH!', '#facc15', 16);
                    EvoA.hit(p, e, M * 0.16, 0.25, { isPiercing: true });
                }
                spawnSparkParticles(ex, ey, PILLAR_COLOR[el], 8);
            }
            triggerScreenShake(isLast ? 6 : 3, 8);
            if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 20);
            const e = K.enemy(p);
            if (!e) return;
            const cx = f.cx, cy = f.cy, R = 52, t = age;
            ctx.save();
            EvoA.dim(0.35 * a, '18,14,2');
            ctx.globalAlpha = a;
            // vòng trận + ngôi sao ngũ hành (dẹt theo phối cảnh)
            ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.55);
            const draw = Math.min(1, age / 28);
            EvoA.ring(0, 0, R + 6, '#facc15', 2.5, 0.9, 14);
            EvoA.ring(0, 0, R - 4, '#fde68a', 1, 0.6, 6);
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; EvoA.glow('#facc15', 14);
            ctx.beginPath();
            const pts = [];
            for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 / 5 + t * 0.004; pts.push([Math.cos(an) * R, Math.sin(an) * R]); }
            const order = [0, 2, 4, 1, 3, 0], segs = 5 * draw;
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let s = 0; s < segs; s++) {
                const A = pts[order[s]], B = pts[order[s + 1]], k = Math.min(1, segs - s);
                ctx.lineTo(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k);
            }
            ctx.stroke();
            ctx.restore();
            // 5 trụ nguyên tố tại 5 đỉnh
            for (let i = 0; i < 5; i++) {
                const el = KS_SHENG[i], an = -Math.PI / 2 + i * Math.PI * 2 / 5 + t * 0.004;
                const px = cx + Math.cos(an) * R, py = cy + Math.sin(an) * R * 0.55;
                const rise = Math.min(1, Math.max(0, (age - 10 - i * 3) / 14));
                const lit = f.lastEl === el && age - f.last < 18 ? 1 - (age - f.last) / 18 : 0;
                const h = (26 + lit * 30) * rise, col = PILLAR_COLOR[el];
                const g = ctx.createLinearGradient(px, py, px, py - h);
                g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = g; ctx.globalAlpha = a * (0.75 + 0.25 * lit);
                ctx.fillRect(px - 5 - lit * 3, py - h, 10 + lit * 6, h);
                ctx.fillStyle = col; EvoA.glow(col, 12 + lit * 14);
                ctx.beginPath(); ctx.arc(px, py, 5 + lit * 4, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
                if (lit > 0) {
                    // tia nối trụ vừa kích tới tâm trận
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.strokeStyle = col; ctx.lineWidth = 3 * lit + 1; ctx.globalAlpha = a * lit;
                    ctx.beginPath(); ctx.moveTo(px, py - h * 0.6); ctx.lineTo(cx, cy); ctx.stroke();
                    EvoA.bloom(cx, cy, 34 + 20 * lit, EvoFx.rgb(col).join(','), 0.6 * lit);
                    if (el === 'kim') { // nhát chém vàng ngang trận
                        ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 4 * lit;
                        ctx.beginPath(); ctx.moveTo(cx - 70, cy + 14); ctx.lineTo(cx + 70, cy - 14); ctx.stroke();
                    }
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.ksShengCast = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save();
            KS_SHENG.forEach((el, i) => {
                const an = -Math.PI / 2 + i * Math.PI * 2 / 5 + k * 3;
                const r = 16 + EvoFx.ease(k) * 26;
                ctx.globalAlpha = 1 - k; ctx.fillStyle = KS_COLOR[el]; EvoA.glow(KS_COLOR[el], 10);
                ctx.beginPath(); ctx.arc(EvoA.cx(p) + Math.cos(an) * r, EvoA.cy(p) + Math.sin(an) * r, 4, 0, Math.PI * 2); ctx.fill();
            });
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + k * 40, '#facc15', 2, 1 - k, 10);
            ctx.restore();
        },
    };
    // Hạt hộ thể xoay quanh xe
    EvoFx.body('kiem_su', {
        over(p) {
            const d = p.evoPilot;
            if (!d || !K.has(p, 3)) return;
            const t = Date.now() / 1000, cx = EvoA.cx(p), cy = EvoA.cy(p), R = p.w * 0.8 + 4;
            KS_ORB_SET.forEach((el, i) => {
                const on = d.orbs.includes(el), an = t * 1.6 + i * Math.PI * 2 / 5;
                const x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R * 0.7;
                ctx.globalAlpha = on ? 1 : 0.22;
                ctx.fillStyle = KS_COLOR[el];
                if (on) EvoA.glow(KS_COLOR[el], 10);
                ctx.beginPath(); ctx.arc(x, y, on ? 3.4 : 2.2, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            });
            if (d.shieldFx > 0) {
                const k = 1 - d.shieldFx / 40;
                ctx.globalAlpha = 1 - k;
                ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * 2);
                ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; EvoA.glow('#facc15', 16);
                ctx.beginPath();
                for (let i = 0; i <= 5; i++) { const an = -Math.PI / 2 + (i * 2 % 5) * Math.PI * 2 / 5, r = R + 6 + k * 14; i ? ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r) : ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
                ctx.stroke(); ctx.restore();
            }
            ctx.globalAlpha = 1;
        },
    });
})();

EvoFx.theme('kiem_su', {
    c1: '#facc15', c2: '#22c55e', dark: '#0f1406', slogan: 'Kim Mộc Thủy Hỏa Thổ — ngũ hành quy nhất',
    sfx: [[0, 523, 'triangle', 0.25, 0.08], [90, 659, 'triangle', 0.25, 0.08], [180, 784, 'triangle', 0.25, 0.08], [270, 988, 'triangle', 0.25, 0.08], [360, 1046, 'sine', 0.5, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // ngôi sao ngũ hành trong vòng
            g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.stroke();
            g.lineWidth = 2.2; g.beginPath();
            for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 2 % 5) * Math.PI * 2 / 5; i ? g.lineTo(Math.cos(a) * 10, Math.sin(a) * 10) : g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); }
            g.stroke();
        } else { // 5 phi kiếm xoè quạt
            for (let i = 0; i < 5; i++) {
                g.save(); g.rotate((i - 2) * 0.32);
                g.beginPath(); g.moveTo(0, -13); g.lineTo(1.6, -4); g.lineTo(-1.6, -4); g.closePath(); g.fill();
                g.fillRect(-0.7, -4, 1.4, 12); g.fillRect(-2.5, 5, 5, 1.4);
                g.restore();
            }
        }
    },
});
