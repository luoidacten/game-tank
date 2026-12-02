// ==========================================
// 6 Nòng (six_barrel) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Quay Không Tải: NHẤP ĐÚP RỒI GIỮ -> nòng quay sẵn không bắn, không tăng Nhiệt, tạo lá chắn quay
//          gạt đạn nhỏ phía trước (đi chậm 30%). Nhả ra là bắn được ngay (nòng đã quay).
//   Skill Xả Nhiệt Thành Đạn (CD 10s): cần Nhiệt ≥ 20 -> tiêu toàn bộ Nhiệt, bắn 1 quạt đạn nóng chảy
//          (Nhiệt/8 viên, tối đa 12), Nhiệt về 0, không câm lặng.
//   Nộ: +1 mỗi 0.5s bắn liên tục + nhận sát thương.
//   Tuyệt Kỹ BÃO KIM LOẠI 5s: không sinh Nhiệt, đi tốc thường, 6 nòng tách 3 hướng quạt (trần dame 60% Max HP địch).
// ==========================================
if (FEATURE_EVO34) (function () {
    const S = EvoScene, K = EvoBodyKit;
    const GOLD = '#fbbf24', HOT = '#f97316', STEEL = '#cbd5e1';
    const combo = (p, k) => K.combo(p, k);
    const idle = (p) => p.weapon === 'six_barrel' && p.evoPilot && p.evoPilot.idle;
    const ultOn = (p) => p.weapon === 'six_barrel' && p.evoPilot && p.evoPilot.ult > 0;

    K.register('six_barrel', {
        balance: {
            '1+2': { damage: 0.85, taken: 1.1 },
            '1+4': { damage: 0.8 },
            '2+3': { damage: 0.7, taken: 1.3 },
            '2+4': { damage: 0.8 },
            '3+4': { damage: 0.5, taken: 1.5 },
            '1+2+3+4': { hp: 0.6, damage: 0.5, taken: 1.7 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { idle: 0, lastRel: -99, fireT: 0, ult: 0, ultDealt: 0, ultExtend: 0, shieldT: 0, bot: 0 });
        },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.ultExtend > 0 && p.ultActiveTicks > 0) { p.ultActiveTicks += d.ultExtend; d.ultExtend = 0; }
            if (d.release) d.lastRel = d.t;
            if (K.has(p, 3)) {
                if (d.press && d.t - d.lastRel <= 14 && !p.isOverheated && !d.ult) d.idle = 1;
                if (!inp.s) d.idle = 0;
            }
            if (d.idle) {
                d.shieldT++;
                p.sbSpin = 30; p.sbIdle = 0;
                // Lá chắn quay: gạt đạn nhỏ trước mũi xe
                const dir = K.dir(p), fy = p.id === 1 ? p.y - 22 : p.y + p.h + 22;
                for (let i = e.bullets.length - 1; i >= 0; i--) {
                    const b = e.bullets[i];
                    if (!b || b.isPiercing || b.w > 14 || b.h > 26) continue;
                    if (b.x + b.w < p.x - 14 || b.x > p.x + p.w + 14 || Math.abs(b.y + b.h / 2 - fy) > 16) continue;
                    e.bullets.splice(i, 1);
                    K.fx(p, 'sixDeflect', 14, { x: b.x + b.w / 2, y: fy });
                    if (combo(p, '1+3')) K.bullet(p, { x: b.x, y: fy + dir * 6, w: 4, h: 8, vx: (Math.random() - 0.5) * 2, dmg: 0.2, hook: 'six_spark' });
                }
            } else d.shieldT = 0;
            // Nộ: bắn liên tục
            if (inp.s && !d.idle && p.sbSpin >= 30 && !p.isOverheated) { if (++d.fireT % 30 === 0) EvoSystem.gain(p, 'spin', 1); }
            else d.fireT = 0;
            // Tuyệt Kỹ: 3 hướng (1234: 4), không Nhiệt
            if (d.ult > 0) {
                d.ult--;
                p.heat = 0; p.isOverheated = false; p.sbSpin = 30;
                if (inp.s && d.ult % 5 === 0) {
                    const angs = combo(p, '1+2+3+4') ? [-0.36, -0.12, 0.12, 0.36] : [-0.28, 0, 0.28];
                    const sp = C.bulletSpeed + 5, dir = K.dir(p);
                    const dmg = d.ultDealt < e.maxHp * 0.6 ? p.damage * 0.35 : 0.02;
                    angs.forEach((a, i) => K.bullet(p, {
                        x: p.x + p.w / 2 - 2 + (i - (angs.length - 1) / 2) * 6, w: 4, h: 10,
                        vx: Math.sin(a) * sp, vy: dir * Math.cos(a) * sp, dmg, hook: 'six_ult',
                    }));
                }
            }
        },
        shoot(p) {
            const d = p.evoPilot;
            return !!(d.idle || d.ult > 0);
        },
        skill(p) {
            const heat = p.heat || 0;
            if (heat < 20 || p.isOverheated) return false;
            const n = Math.min(12, Math.max(3, Math.round(heat / 8))), sp = C.bulletSpeed + 3, dir = K.dir(p);
            for (let i = 0; i < n; i++) {
                const a = -0.42 + 0.84 * (n === 1 ? 0.5 : i / (n - 1));
                K.bullet(p, { w: 7, h: 12, vx: Math.sin(a) * sp, vy: dir * Math.cos(a) * sp, dmg: p.damage * 0.75, hook: 'six_molten', inflictBurn: combo(p, '2+4') });
            }
            p.heat = 0; p.heatHoldFrames = 0;
            K.fx(p, 'sixVent', 30, { n, heat: Math.round(heat) });
            triggerScreenShake(5, 10);
            if (soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot('cannon');
        },
        ultimate(p) {
            const d = p.evoPilot;
            d.idle = 0; d.ult = 300; d.ultDealt = 0;
            K.fx(p, 'sixStorm', 300, {});
            triggerScreenShake(6, 14);
        },
        bot(p, e, aligned, inp, t) {
            const d = p.evoPilot;
            if (d.ult > 0) { inp.s = Math.abs((e.x + e.w / 2) - (p.x + p.w / 2)) < 120; return; }
            if (K.has(p, 3)) {
                const cx = p.x + p.w / 2;
                const danger = e.bullets.some(b => !b.isPiercing && b.w <= 14 && Math.abs(b.x - cx) < p.w && Math.abs(b.y - (p.y + p.h / 2)) < 120 && (p.id === 1 ? b.vy > 0 : b.vy < 0));
                if (danger && !d.bot && !aligned && !d.idle) d.bot = 40;
                if (d.bot > 0) { d.bot--; inp.s = !(d.bot === 38); }
            }
        },
        botSkill(p) { return (p.heat || 0) >= 50 && !p.isOverheated; },
    });

    // Quay không tải: không tăng Nhiệt khi giữ; tốc độ chỉ giảm 30%. Bão Kim Loại: đi tốc thường.
    (function () {
        const heat = Player.prototype.updateSixBarrel2;
        Player.prototype.updateSixBarrel2 = function (inp) {
            if (idle(this) || ultOn(this)) return heat.call(this, { ...inp, s: false });
            return heat.apply(this, arguments);
        };
        const speed = Player.prototype.updateSixBarrel;
        Player.prototype.updateSixBarrel = function (inp, cs) {
            if (ultOn(this)) return cs;
            if (idle(this)) return speed.call(this, { ...inp, s: false }, cs) * 0.7;
            return speed.apply(this, arguments);
        };
    })();

    BulletHooks.register('six_ult', {
        hit(b, attacker, victim, dealt) { if (attacker && attacker.evoPilot) attacker.evoPilot.ultDealt += (dealt || b.dmg || 0); },
        draw(b) {
            const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(251,146,60,0.55)'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(cx - ux * 20, cy - uy * 20); ctx.lineTo(cx, cy); ctx.stroke();
            ctx.strokeStyle = 'rgba(253,224,71,0.9)'; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(cx - ux * 14, cy - uy * 14); ctx.lineTo(cx + ux * 2, cy + uy * 2); ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx - ux * 9, cy - uy * 9); ctx.lineTo(cx + ux * 2, cy + uy * 2); ctx.stroke();
            ctx.restore();
        },
    });
    BulletHooks.register('six_molten', {
        draw(b) {
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2, ang = Math.atan2(b.vy, b.vx);
            S.glow(cx, cy, 13, 'rgba(249,115,22,0.85)', 0.8);
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
            const g = ctx.createLinearGradient(-10, 0, 5, 0);
            g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#fff7c2');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(2, -4, -12, 0); ctx.quadraticCurveTo(2, 4, 6, 0); ctx.fill();
            ctx.restore();
        },
    });
    BulletHooks.register('six_spark', {
        draw(b) { S.glow(b.x + b.w / 2, b.y + b.h / 2, 7, 'rgba(226,232,240,0.9)', 0.9); },
    });

    // ---------- Hiệu ứng ----------
    K.effects.sixDeflect = {
        draw() { },
        over(f) {
            const a = S.age(f), env = 1 - a / f.maxLife;
            S.glow(f.x, f.y, 12 + a, 'rgba(226,232,240,0.9)', env);
            ctx.save(); ctx.strokeStyle = STEEL; ctx.globalAlpha = env; ctx.lineWidth = 1.5;
            for (let i = 0; i < 5; i++) {
                const t = i * 1.25 + f.x, r = 4 + a * 1.3;
                ctx.beginPath(); ctx.moveTo(f.x + Math.cos(t) * r * 0.4, f.y + Math.sin(t) * r * 0.4); ctx.lineTo(f.x + Math.cos(t) * r, f.y + Math.sin(t) * r); ctx.stroke();
            }
            ctx.restore();
        },
    };
    K.effects.sixVent = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife, dir = K.dir(p);
            const x = p.x + p.w / 2, y = p.id === 1 ? p.y : p.y + p.h;
            // hơi nóng xả ngược hai bên + quạt lửa trước mũi
            S.glow(x, y + dir * 10, 50 * env + 10, 'rgba(249,115,22,0.95)', env);
            S.rays(x, y, 6, 70 * env + 20, 9, -Math.PI / 2 * -dir + 0.05, 'rgba(254,215,170,0.8)', env * 0.8, 0.08);
            ctx.save();
            for (let i = 0; i < S.n(14); i++) {
                const sd = i % 2 ? 1 : -1, ph = (a / f.maxLife + S.R(i) * 0.3) % 1;
                ctx.globalAlpha = env * 0.55; ctx.fillStyle = i % 3 ? 'rgba(203,213,225,0.7)' : 'rgba(253,186,116,0.8)';
                ctx.beginPath(); ctx.arc(x + sd * (14 + ph * 50), p.y + p.h / 2 - dir * ph * 20 + S.R(i * 3) * 10, 3 + ph * 7, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            if (a < 22) S.text(`XẢ NHIỆT ${f.heat}% → ${f.n} VIÊN`, x, p.id === 1 ? p.y - 26 : p.y + p.h + 34, 11, GOLD, env);
        },
    };
    // Tuyệt Kỹ: 6 nòng tách như cánh hoa thép, vỏ đạn mưa
    K.effects.sixStorm = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = S.env(f, 18, 20), dir = K.dir(p);
            const x = p.x + p.w / 2, y = p.y + p.h / 2, H = canvas.height;
            S.tint('#120d02', 0.22 * env);
            S.edgeGlow(f.side, 'rgba(251,191,36,0.55)', env, 100);
            // cánh hoa thép: 6 nòng xoè, xoay chậm
            const open = S.easeOut(Math.min(1, a / 18)) * env;
            ctx.save(); ctx.translate(x, y);
            for (let i = 0; i < 6; i++) {
                const ang = -Math.PI / 2 * -dir + (i - 2.5) * 0.38 * open + Math.sin(a * 0.05) * 0.04;
                ctx.save(); ctx.rotate(ang + Math.PI / 2);
                const L = 16 + 16 * open;
                const g = ctx.createLinearGradient(0, -6, 0, -6 - L);
                g.addColorStop(0, '#475569'); g.addColorStop(0.6, '#e2e8f0'); g.addColorStop(1, '#fde68a');
                ctx.fillStyle = g; ctx.globalAlpha = 0.95 * env;
                ctx.fillRect(-2.2, -6 - L, 4.4, L);
                if ((a + i) % 5 < 2) S.glow(0, -8 - L, 9, 'rgba(253,224,71,0.95)', env);
                ctx.restore();
            }
            ctx.restore();
            // trục quay phát sáng trắng
            S.glow(x, y, p.w * 0.9, 'rgba(255,247,237,0.85)', env * (0.5 + 0.3 * Math.sin(a * 0.6)));
            S.ring(x, y, p.w * 0.75, GOLD, 2, env * 0.8);
            // mưa vỏ đạn văng hai bên
            ctx.save();
            for (let i = 0; i < S.n(18); i++) {
                const ph = ((a * 0.035) + S.R(i * 5.5)) % 1, sd = i % 2 ? 1 : -1;
                const sx = x + sd * (12 + ph * (40 + S.R(i) * 50)), sy = y - dir * Math.sin(ph * Math.PI) * 26 + ph * dir * -4;
                ctx.globalAlpha = env * (1 - ph);
                ctx.save(); ctx.translate(sx, sy); ctx.rotate(ph * 9 + i);
                ctx.fillStyle = '#facc15'; ctx.fillRect(-1.2, -3, 2.4, 6); ctx.fillStyle = '#b45309'; ctx.fillRect(-1.2, 2, 2.4, 1.2);
                ctx.restore();
            }
            ctx.restore();
            // khói nòng quét lên
            if (a < 30) S.text('BÃO KIM LOẠI!', x, p.id === 1 ? p.y - 34 : p.y + p.h + 42, 13, GOLD, Math.min(1, (30 - a) / 8));
            void H;
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)

    // Lá chắn quay khi Quay Không Tải (vẽ trên xe, chỉ đọc trạng thái)
    const reg = CharHooks.registry.six_barrel, oldDraw = reg.draw;
    reg.draw = function () {
        if (oldDraw) oldDraw.call(this);
        if (!idle(this) || this.hp <= 0) return;
        const t = this.evoPilot.shieldT, x = this.x + this.w / 2, fy = this.id === 1 ? this.y - 22 : this.y + this.h + 22;
        ctx.save();
        ctx.translate(x, fy);
        ctx.strokeStyle = STEEL; ctx.shadowColor = '#e2e8f0'; ctx.shadowBlur = 8; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const ph = (t * 0.35 + i / 6 * Math.PI * 2);
            const xx = Math.cos(ph) * (this.w / 2 + 12);
            ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ph));
            ctx.beginPath(); ctx.moveTo(xx, -6); ctx.lineTo(xx, 6); ctx.stroke();
        }
        ctx.globalAlpha = 0.25; ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.ellipse(0, 0, this.w / 2 + 14, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    };
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('six_barrel', {
    c1: '#ca8a04', c2: '#fde047', dark: '#1c1203', slogan: 'Sáu nòng bung nở — mưa thép không nghỉ',
    sfx: [[0, 200, 'square', 0.05, 0.05], [40, 220, 'square', 0.05, 0.05], [80, 240, 'square', 0.05, 0.05], [120, 260, 'square', 0.05, 0.05], [160, 280, 'square', 0.3, 0.06]],
    icon(g, mode) {
        if (mode === 'ult') { // bão kim loại xoáy
            g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(Math.cos(a) * 5, Math.sin(a) * 5, 6, a, a + 1.6); g.stroke(); }
            for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 1.6; g.beginPath(); g.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, Math.PI * 2); g.fill(); }
        } else { // sáu nòng
            g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.stroke();
            for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.arc(Math.cos(a) * 6, Math.sin(a) * 6, 2.4, 0, Math.PI * 2); g.fill(); }
        }
    },
});
