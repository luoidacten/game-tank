// ==========================================
// Gemini (gemini) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LÁ CHẮN SONG SINH: 2 xe cách nhau ≤ 100px (1+3: 140px) -> sát thương 1 xe nhận CHIA ĐÔI cho xe kia
//   và Song Hưởng nổ thêm 80% (thay 50%). Có sợi liên kết xanh-hồng giữa 2 xe khi đang trong tầm.
// Evo 4 CỘNG HƯỞNG CƯỠNG BỨC (CD 12s): 3s mọi viên trúng của Alpha/Beta TỰ KÍCH Song Hưởng.
//   Nộ: +8 mỗi Song Hưởng, +15 mỗi lần cứu đồng đội, +0.5/s, +6/HP mất.
// Tuyệt Kỹ NHẤT THỂ 6s (cần cả 2 xe đang đứng; 1234 không cần): Bản Sao nhập vào xe, HP gộp làm một,
//   mỗi phát bắn 2 viên Alpha + Beta (tự Song Hưởng); hết giờ tách ra chia máu đều.
//   2+4: +1 tầng Đệ Quy. 1234: 8s, nhập thì hồi sinh luôn đồng đội đang gục.  Trần 60% Max HP địch.
// Thực thể: GeminiTwin (đã có trong NET_CLASSES) + EvoPilotFx kind gm*; cờ thuần p.evoPilot / twin.gmMerged.
// ==========================================
const GM_LINK_R = 100;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function linkR(p) { return K.combo(p, '1+3') ? 140 : GM_LINK_R; }
    function linked(p) {
        const t = gmTwinOf(p);
        return !!(p && p.evoPilot && K.has(p, 3) && t && gmStanding(t) && gmStanding(p) && !t.gmMerged && Math.abs(t.x - p.x) <= linkR(p));
    }
    // ---------- Lá Chắn Song Sinh: chia đôi sát thương ----------
    let sharing = false;
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        if (!sharing && this.weapon === 'gemini' && typeof amount === 'number' && amount > 0 && linked(this) && !(options && options.isEnvironmental)) {
            const t = gmTwinOf(this);
            sharing = true;
            try { t.takeDamage(amount / 2, attacker, { ...(options || {}), unavoidable: false }); } finally { sharing = false; }
            amount /= 2;
        }
        return td.call(this, amount, attacker, options);
    };
    const ttd = GeminiTwin.prototype.takeDamage;
    GeminiTwin.prototype.takeDamage = function (amount, attacker, options) {
        if (this.gmMerged) return 0;
        const p = gmOwnerOf(this);
        if (!sharing && typeof amount === 'number' && amount > 0 && linked(p) && !(attacker && (attacker === p || attacker.owner === p))) {
            sharing = true;
            try { td.call(p, amount / 2, attacker, options || {}); } finally { sharing = false; }
            amount /= 2;
        }
        return ttd.call(this, amount, attacker, options);
    };
    // ---------- Song Hưởng: cưỡng bức + Nộ + Evo 3 nổ mạnh hơn ----------
    const hk = BulletHooks.registry.gemini, hit0 = hk.hit;
    hk.hit = function (b, o, v, dealt) {
        const d = o && o.evoPilot;
        if (d && d.force > 0 && b.gmSrc && v && v !== o && dealt > 0) { o.gmHitTag = b.gmSrc === 'A' ? 'B' : 'A'; o.gmHitT = o.gmTick || 0; }
        const fx0 = o && o.gmResFx;
        const r = hit0.apply(this, arguments);
        if (d && o.gmResFx === 24 && fx0 !== 24) {
            EvoSystem.gain(o, 'resonance', 8);
            if (K.has(o, 3) && v && v.hp > 0) v.takeDamage(b.dmg * 0.3, o, { isPiercing: true });
        }
        return r;
    };
    const rev = gmReviveBody;
    gmReviveBody = function (body, p, viaReboot) {
        const r = rev.apply(this, arguments);
        if (!viaReboot && p && p.evoPilot) EvoSystem.gain(p, 'rescue', 15);
        return r;
    };
    // ---------- Nhất Thể: bắn đôi, Bản Sao ẩn trong xe ----------
    let dbl = false;
    const fire = gmFire;
    gmFire = function (p, cx, tag) {
        const r = fire.apply(this, arguments);
        if (!dbl && p.evoPilot && p.evoPilot.merge > 0 && tag === p.gmTag) {
            dbl = true;
            try { fire(p, cx + 7, tag === 'A' ? 'B' : 'A'); if (r) r.x -= 4; } finally { dbl = false; }
        }
        return r;
    };
    const tu = GeminiTwin.prototype.update, tdraw = GeminiTwin.prototype.draw;
    GeminiTwin.prototype.update = function () {
        if (this.gmMerged) { const p = gmOwnerOf(this); if (p) { this.x = p.x; this.y = p.y; } this.gmCd = 30; return; }
        return tu.apply(this, arguments);
    };
    GeminiTwin.prototype.draw = function () { if (this.gmMerged) return; return tdraw.apply(this, arguments); };

    function unmerge(p) {
        const d = p.evoPilot, t = gmTwinOf(p);
        d.merge = 0;
        if (d.baseHp) p.maxHp = d.baseHp;
        if (t) {
            t.gmMerged = 0;
            t.x = Math.max(0, Math.min(canvas.width - t.w, p.x + (p.x < canvas.width / 2 ? 60 : -60)));
            if (gmStanding(p)) {
                const each = Math.max(0.5, p.hp / 2);
                p.hp = Math.min(p.maxHp, each); t.hp = Math.min(t.maxHp, each);
            } else { t.gmDown = false; t.hp = Math.max(0.5, (d.tHp || 1) * 0.5); }
            t.inv = 45;
            K.fx(p, 'gmSplit', 30, {});
        }
        d.baseHp = 0;
    }

    K.register('gemini', {
        balance: { // docs/evo-pilot/gemini.md (1+2 giữ nguyên bản gốc)
            '1+3': { hp: 0.45, damage: 0.55 },
            '1+4': { hp: 0.22, damage: 0.35, taken: 1.5 },
            '2+3': { hp: 0.35, damage: 0.45, taken: 1.5 },
            '2+4': { hp: 0.3, damage: 0.3, taken: 2.5 },
            '3+4': { hp: 0.35, damage: 0.45, taken: 1.5 },
            '1+2+3+4': { hp: 0.13, damage: 0.25, taken: 2 },
        },
        setup(p) { Object.assign(p.evoPilot, { force: 0, merge: 0, baseHp: 0, tHp: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.force > 0) d.force--;
            if (d.merge > 0) {
                d.merge--;
                const t = gmTwinOf(p);
                if (!t || !gmStanding(p) || d.merge <= 0) unmerge(p);
                else { t.x = p.x; t.y = p.y; }
            }
        },
        skill(p) {
            p.evoPilot.force = 180;
            K.fx(p, 'gmForce', 180, {});
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), '✦ CỘNG HƯỞNG CƯỠNG BỨC', GM_GOLD, 12);
            if (soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot();
        },
        ultimateReady(p) {
            const t = gmTwinOf(p);
            if (!t || p.gmDown) return false;
            return gmStanding(t) || K.combo(p, '1+2+3+4');
        },
        ultimate(p) {
            const d = p.evoPilot, t = gmTwinOf(p);
            if (!t || p.gmDown) return false;
            if (t.gmDown) { if (!K.combo(p, '1+2+3+4')) return false; t.gmDown = false; t.hp = Math.max(0.5, p.maxHp * 0.5); t.gmRes = 0; t.gmReboot = 0; }
            const life = K.combo(p, '1+2+3+4') ? 480 : 360;
            EvoA.budget(p, 0.6);
            EvoA.cap(p, life);
            d.baseHp = p.maxHp; d.tHp = t.hp;
            p.maxHp = d.baseHp * 2;
            p.hp = Math.min(p.maxHp, p.hp + t.hp);
            t.gmMerged = 1; t.x = p.x; t.y = p.y;
            d.merge = life;
            if (K.combo(p, '2+4') && gmE2(p)) p.gmStack = Math.min(8, (p.gmStack || 0) + 1);
            K.fx(p, 'gmMerge', life, { tx: t.x + t.w / 2 });
            triggerScreenShake(5, 10);
            if (soundSystem && !soundSystem.muted && soundSystem.playRevive) soundSystem.playRevive();
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) { const t = gmTwinOf(p); return !!t && gmStanding(t) && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 70; },
    });

    // ---------- Hình ảnh ----------
    function helix(x0, y0, x1, y1, t, a, amp = 6) {
        const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.max(6, Math.round(L / 6));
        for (const [col, ph] of [[GM_A, 0], [GM_B, Math.PI]]) {
            ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha = a;
            ctx.beginPath();
            for (let i = 0; i <= n; i++) {
                const k = i / n, o = Math.sin(k * Math.PI * 4 + t * 6 + ph) * amp;
                const x = x0 + (x1 - x0) * k + nx * o, y = y0 + (y1 - y0) * k + ny * o;
                i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.stroke();
        }
    }
    K.effects.gmForce = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, t = gmTwinOf(p), a = Math.min(1, f.life / 15), age = (f.maxLife - f.life) / 60;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (const b of [p, t]) if (b && gmStanding(b) && !b.gmMerged) EvoA.ring(b.x + b.w / 2, b.y + b.h / 2, b.w * 0.8 + 3 * Math.sin(age * 12), GM_GOLD, 2, 0.8 * a, 12);
            ctx.restore();
        },
    };
    K.effects.gmMerge = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 20), t = age / 60;
            if (!p.evoPilot || !(p.evoPilot.merge > 0)) return;
            const x = EvoA.cx(p), y = EvoA.cy(p), W = canvas.width;
            ctx.save();
            // đoạn mở: 2 vệt xoắn ADN kéo Bản Sao vào xe
            if (age < 24) helix(f.tx, y, x, y, t, 1 - age / 24, 9);
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(x, y, p.w * 1.6, '253,230,138', 0.35 * a);
            EvoA.ring(x, y, p.w * 0.7 * 1.4, GM_A, 3, a, 14);
            EvoA.ring(x, y, p.w * 0.7 * 1.4 + 5, GM_B, 3, a, 14);
            // 2 sợi xoắn chạy dọc làn ở phía người tung
            const ly = p.id === 1 ? canvas.height - 14 : 14;
            helix(0, ly, W, ly, t, 0.55 * a, 5);
            ctx.globalCompositeOperation = 'source-over';
            EvoScene.text('NHẤT THỂ', x, y + (p.id === 1 ? -p.h - 8 : p.h + 12), 10, GM_GOLD, a);
            ctx.restore();
        },
    };
    K.effects.gmSplit = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, t = gmTwinOf(p), k = 1 - f.life / f.maxLife;
            if (!t) return;
            ctx.save(); helix(EvoA.cx(p), EvoA.cy(p), t.x + t.w / 2, t.y + t.h / 2, k * 3, 1 - k, 8); ctx.restore();
        },
    };
    EvoFx.body('gemini', {
        under(p) {
            if (!linked(p)) return;
            const t = gmTwinOf(p), now = Date.now() / 1000;
            helix(EvoA.cx(p), EvoA.cy(p), t.x + t.w / 2, t.y + t.h / 2, now, 0.5, 4);
        },
    });
})();

EvoFx.theme('gemini', {
    c1: '#22d3ee', c2: '#e879f9', dark: '#0a0614', slogan: 'Hai cá thể — giờ là một',
    sfx: [[0, 660, 'sine', 0.2, 0.08], [0, 990, 'sine', 0.2, 0.08], [180, 880, 'triangle', 0.25, 0.08], [180, 1320, 'triangle', 0.25, 0.08], [400, 1760, 'sine', 0.35, 0.06]],
    icon(g, mode) {
        g.lineWidth = 2;
        if (mode === 'ult') { // 2 vòng nhập làm 1 + xoắn
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.stroke();
            g.beginPath(); for (let i = 0; i <= 12; i++) { const y = -9 + i * 1.5, x = Math.sin(i * 0.9) * 5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
            g.beginPath(); for (let i = 0; i <= 12; i++) { const y = -9 + i * 1.5, x = -Math.sin(i * 0.9) * 5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        } else { // 2 chấm + tia lửa cộng hưởng
            g.beginPath(); g.arc(-7, 4, 4, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(7, 4, 4, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.moveTo(0, -12); g.lineTo(3, -4); g.lineTo(-2, -4); g.lineTo(1, 3); g.stroke();
        }
    },
});
