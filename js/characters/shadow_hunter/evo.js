// ==========================================
// Shadow Hunter (shadow_hunter) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 DẤU MÁU: Chảy Máu do Shadow Hunter gây kéo dài 1.5s và rỉ vệt máu; Đòn Cường Hoá tự lái nhẹ về
//   kẻ đang Chảy Máu và +30% dame lên kẻ đó.
// Evo 4 MÀN ĐÊM (CD 14s): 2.5s bóng tối nuốt nửa sân địch, chỉ chừa vòng sáng nhỏ quanh xe địch; đạn của
//   Shadow Hunter chìm trong bóng tối (chỉ lộ khi vào vòng sáng) + Mù HUD địch.
//   Nộ: +10 mỗi Đòn Cường Hoá trúng (+ thời gian, + sát thương nhận).
// Tuyệt Kỹ SĂN ĐÊM 5s: Vô Hình liên tục, mỗi nhấp Bắn (0.3s) là một Đòn Cường Hoá, Chảy Máu tính vào trần.
//   Kết liễu: Đòn Cường Hoá trúng địch ≤ 25% máu ĐANG Chảy Máu. Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot; hiệu ứng: EvoPilotFx kind sh* + EvoFx.body (chỉ vẽ).
// ==========================================
const SH_NIGHT = 150, SH_ULT = 300, SH_ULT_GAP = 18;
function shEnemy(p) { return p === p1 ? p2 : p1; }
function shFoeHalf(p) { return p.id === 1 ? [0, canvas.height / 2] : [canvas.height / 2, canvas.height]; }

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    // Đòn Cường Hoá trong Tuyệt Kỹ: bắn không tốn đạn, không thoát Vô Hình
    function shUltShot(p) {
        const e1 = p.hasUpgrade('evo_sh_1'), e2 = p.hasUpgrade('evo_sh_2');
        p.fireShadowHunterEmpowered(false, e1, e2);
        const b = p.bullets[p.bullets.length - 1];
        if (b && b.type === 'shadow_empowered') { b.shUlt = 1; b.dmg *= 0.75; }
        K.fx(p, 'shSlash', 16, { seed: (Math.random() * 999) | 0 });
    }
    K.register('shadow_hunter', {
        balance: { // docs/evo-pilot/shadow_hunter.md
            '1+2': { taken: 1.15 },
            '1+3': { hp: 4, damage: 1.7 },
            '1+4': { hp: 3, damage: 1.6 },
            '2+3': { hp: 2.5, damage: 1.5 },
            '2+4': { hp: 2.5, damage: 1.5 },
            '3+4': { hp: 3, damage: 1.6 },
            '1+2+3+4': { hp: 0.35, damage: 0.6, taken: 1.4 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { night: 0, ult: 0, gap: 0, bleedPrev: 0, budget: undefined });
        },
        update(p, inp) {
            const d = p.evoPilot, e = shEnemy(p);
            if (d.night > 0) d.night--;
            if (d.gap > 0) d.gap--;
            // Evo 3 Dấu Máu: Chảy Máu kéo dài 2s (x2 trong Tuyệt Kỹ)
            if (e && K.has(p, 3)) {
                if (e.bleedTimer > (d.bleedPrev || 0) + 1) {
                    e.bleedTimer = Math.max(e.bleedTimer, 90);
                    if (K.combo(p, '1+3')) e.blindTimer = Math.max(e.blindTimer || 0, e.blindTimer > 0 ? 150 : 0);
                }
                d.bleedPrev = e.bleedTimer || 0;
                // Đòn Cường Hoá tự lái về kẻ đang Chảy Máu
                if (e.bleedTimer > 0) for (const b of p.bullets) {
                    if (b.type !== 'shadow_empowered') continue;
                    const dx = e.x + e.w / 2 - (b.x + b.w / 2);
                    b.vx = Math.max(-3, Math.min(3, (b.vx || 0) + Math.sign(dx) * Math.min(0.35, Math.abs(dx) * 0.02)));
                }
            }
            if (d.ult > 0) {
                d.ult--;
                p.stealthActive = true; p.stealthTimer = Math.max(p.stealthTimer || 0, 30); p.stealthEmpowered = true;
                // Chảy Máu trong Săn Đêm cũng trừ vào ngân sách 60% Max HP; hết ngân sách -> ngừng chảy máu
                if (e && e.bleedTimer > 0) {
                    if (!(d.budget > 0)) e.bleedTimer = 0;
                    else d.budget -= (e.bleedDmg || e.maxHp * 0.02) / 12;
                }
                if (d.ult === 0) { p.stealthActive = false; p.stealthTimer = 0; p.stealthCooldown = 120; }
            }
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (!(d.ult > 0)) return false;
            if (K.has(p, 4) && d.press && d.gap <= 0) { shUltShot(p); d.gap = SH_ULT_GAP; }
            return true;
        },
        skill(p) {
            const d = p.evoPilot, e = shEnemy(p);
            if (d.night > 0) return false;
            d.night = SH_NIGHT;
            if (e) e.blindTimer = Math.max(e.blindTimer || 0, 120);
            K.fx(p, 'shNightCast', 40, { seed: (Math.random() * 999) | 0 });
            EvoA.sfx('playPowerup');
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6); EvoA.cap(p, SH_ULT + 20);
            d.ult = SH_ULT; d.gap = 10;
            p.stealthActive = true; p.stealthTimer = SH_ULT; p.stealthEmpowered = true;
            if (K.combo(p, '2+4')) { p.spawnShadowTraps(); p.spawnShadowTraps(); }
            if (K.combo(p, '1+2+3+4')) { d.night = SH_NIGHT; const e = shEnemy(p); if (e) e.blindTimer = Math.max(e.blindTimer || 0, 120); }
            K.fx(p, 'shHunt', SH_ULT + 10, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(4, 10);
        },
        dealt(p, e, lost) {
            const d = p.evoPilot;
            if (!d.empHit) return;
            d.empHit = 0;
            EvoSystem.gain(p, 'empower', 10);
            if (d.ult > 0 && e.hp > 0 && e.bleedTimer > 0 && e.hp / e.maxHp <= 0.25) {
                addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -26 : e.h + 30), 'SĂN XONG!', '#ef4444', 17);
                EvoA.hit(p, e, 0.01, 0.25);
            }
        },
        bot(p, e, aligned, inp, t) {
            if (p.evoPilot.ult > 0) inp.s = t % 20 < 8 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 70;
        },
        botSkill(p, e) { return !(p.evoPilot.night > 0) && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 60; },
    });

    // Đòn Cường Hoá trúng (combat.js truyền đạn qua options.gearBullet) -> dealt biết để cộng Nộ / kết liễu.
    // Dấu Máu: trúng kẻ đang Chảy Máu +30% dame.
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.type === 'shadow_empowered' && attacker && attacker.weapon === 'shadow_hunter' && attacker.evoPilot && attacker !== this) {
            attacker.evoPilot.empHit = 1;
            if (EvoBodyKit.has(attacker, 3) && this.bleedTimer > 0 && typeof amount === 'number') amount *= 1.3;
        }
        return td.call(this, amount, attacker, options);
    };
})();

// ---------- Hình ảnh ----------
EvoFx.theme('shadow_hunter', {
    c1: '#a855f7', c2: '#ef4444', dark: '#0d0418', slogan: 'Đêm buông xuống — con mồi đã chảy máu',
    sfx: [[0, 110, 'sine', 0.9, 0.16], [0, 165, 'sine', 0.9, 0.1], [350, 1760, 'sine', 0.08, 0.07], [420, 1760, 'sine', 0.08, 0.07]],
    icon(g, mode) {
        if (mode === 'ult') { // trăng máu + đôi mắt
            g.beginPath(); g.arc(0, -1, 11, 0, Math.PI * 2); g.fill();
            g.save(); g.fillStyle = '#0d0418';
            for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2, 1); g.quadraticCurveTo(s * 6, -4, s * 9, 0); g.quadraticCurveTo(s * 6, 2, s * 2, 1); g.fill(); }
            g.restore();
        } else { // trăng khuyết + màn đêm
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.lineWidth = 2; g.stroke();
            g.beginPath(); g.arc(-2, 0, 8, -Math.PI / 2, Math.PI / 2); g.arc(1, 0, 8, Math.PI / 2, -Math.PI / 2, true); g.fill();
            for (const [x, y] of [[5, -6], [7, 3], [3, 7]]) { g.beginPath(); g.arc(x, y, 1, 0, Math.PI * 2); g.fill(); }
        }
    },
});
if (FEATURE_EVO34) {
    // Vệt máu / vòng tụ khi tung Màn Đêm
    EvoBodyKit.effects.shNightCast = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save();
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + EvoFx.ease(k) * 70, '#a855f7', 4 * (1 - k) + 1, 1 - k, 16);
            EvoA.burst({ seed: f.seed, x: EvoA.cx(p), y: EvoA.cy(p), age: f.maxLife - f.life, life: f.maxLife, n: 16, speed: 4, color: '#7c3aed', size: 2.2, drag: 0.9 });
            ctx.restore();
        },
    };
    // Vết chém tím mỗi Đòn Cường Hoá trong Săn Đêm
    EvoBodyKit.effects.shSlash = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, dir = EvoBodyKit.dir(p);
            const x = EvoA.cx(p), y = EvoA.muzzle(p) + dir * 6;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 3 * (1 - k) + 1; EvoA.glow('#a855f7', 14);
            ctx.beginPath(); ctx.arc(x, y + dir * 8, 16 + k * 10, dir < 0 ? Math.PI * 1.15 : Math.PI * 0.15, dir < 0 ? Math.PI * 1.85 : Math.PI * 0.85); ctx.stroke();
            ctx.restore();
        },
    };
    // Tuyệt Kỹ SĂN ĐÊM: trăng đỏ ở mép màn phía địch, màn tím thẫm, đôi mắt vàng loé quanh thợ săn
    EvoBodyKit.effects.shHunt = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = shEnemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 18, 24);
            if (!e) return;
            const W = canvas.width, H = canvas.height;
            ctx.save();
            EvoA.dim(0.55 * a, '12,0,22');
            // trăng máu khổng lồ ở mép sân phía địch
            const my = p.id === 1 ? -20 : H + 20, mx = W * 0.72, mr = 70 + 6 * Math.sin(age * 0.05);
            ctx.globalAlpha = a;
            EvoA.bloom(mx, my, mr * 2.2, '220,38,38', 0.45);
            const g = ctx.createRadialGradient(mx - 14, my + (p.id === 1 ? 12 : -12), 4, mx, my, mr);
            g.addColorStop(0, '#fecaca'); g.addColorStop(0.45, '#ef4444'); g.addColorStop(1, '#7f1d1d');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
            // mây đen cắt ngang trăng
            ctx.fillStyle = 'rgba(10,0,18,0.75)';
            for (let i = 0; i < 3; i++) { const yy = my + (p.id === 1 ? 1 : -1) * (14 + i * 16); ctx.fillRect(mx - mr - 20 + ((age * (0.4 + i * 0.2)) % 40), yy, mr * 1.6, 5); }
            // giọt máu rơi từ vết thương địch
            if (e.bleedTimer > 0) {
                const n = Math.round(8 * EvoA.pm());
                for (let i = 0; i < n; i++) {
                    const ph = ((age * 0.03 + EvoA.R(f.seed, i)) % 1), ex = EvoA.cx(e) + (EvoA.R(f.seed, i + 9) - 0.5) * e.w;
                    ctx.globalAlpha = a * (1 - ph); ctx.fillStyle = '#dc2626';
                    ctx.beginPath(); ctx.arc(ex, EvoA.cy(e) + ph * 22, 2 * (1 - ph) + 0.8, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        },
    };
    EvoFx.body('shadow_hunter', {
        // Vũng / vệt máu dưới xe địch (Dấu Máu)
        under(p) {},
        over(p) {
            const d = p.evoPilot, e = shEnemy(p);
            if (!d || !e) return;
            const t = Date.now() / 1000, W = canvas.width;
            // Dấu Máu: giọt máu quanh địch đang Chảy Máu
            if (EvoBodyKit.has(p, 3) && e.bleedTimer > 0 && e.hp > 0) {
                ctx.globalAlpha = Math.min(1, e.bleedTimer / 30) * 0.85;
                ctx.fillStyle = '#b91c1c';
                for (let i = 0; i < 4; i++) {
                    const ph = (t * 1.4 + i / 4) % 1;
                    ctx.beginPath(); ctx.arc(e.x + e.w * (0.2 + 0.2 * i), e.y + (e.id === 1 ? e.h : 0) + (e.id === 1 ? 1 : -1) * ph * 10, 1.8 * (1 - ph) + 0.6, 0, Math.PI * 2); ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            // Màn Đêm: bóng tối nửa sân địch, chừa vòng sáng quanh xe địch
            if (d.night > 0) {
                const k = Math.min(1, (SH_NIGHT - d.night) / 14) * Math.min(1, d.night / 18);
                const [y0, y1] = shFoeHalf(p), cx = EvoA.cx(e), cy = EvoA.cy(e), R = 54;
                ctx.save();
                ctx.globalAlpha = 0.93 * k;
                ctx.fillStyle = '#05010b';
                ctx.beginPath(); ctx.rect(-40, y0 - (p.id === 1 ? 40 : 0), W + 80, y1 - y0 + 40);
                ctx.arc(cx, cy, R, 0, Math.PI * 2, true);
                ctx.fill('evenodd');
                // viền mềm của vòng sáng
                const g = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
                g.addColorStop(0, 'rgba(5,1,11,0)'); g.addColorStop(1, 'rgba(5,1,11,0.9)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
                // mép bóng tối gợn sóng ở giữa sân
                const my = p.id === 1 ? y1 : y0;
                ctx.globalAlpha = 0.7 * k; ctx.fillStyle = '#2e1065';
                for (let x = 0; x < W; x += 18) { const h = 8 + 6 * Math.sin(t * 3 + x * 0.05); ctx.beginPath(); ctx.arc(x, my, h, 0, Math.PI * 2); ctx.fill(); }
                // sao nhỏ lấp lánh
                ctx.fillStyle = '#c4b5fd';
                for (let i = 0; i < 10; i++) { const sx = (i * 97) % W, sy = y0 + ((i * 53) % Math.max(1, (y1 - y0))); ctx.globalAlpha = k * (0.3 + 0.3 * Math.sin(t * 4 + i)); ctx.fillRect(sx, sy, 1.5, 1.5); }
                ctx.restore();
            }
            // Săn Đêm: đôi mắt vàng loé trong bóng quanh thợ săn
            if (d.ult > 0) {
                const blink = Math.sin(t * 2.3) > -0.85 ? 1 : 0.1;
                ctx.save(); ctx.translate(EvoA.cx(p), EvoA.cy(p));
                ctx.globalAlpha = 0.95 * blink; ctx.fillStyle = '#fde047'; EvoA.glow('#facc15', 14);
                for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 7, -2, 4.5, 1.6, s * -0.25, 0, Math.PI * 2); ctx.fill(); }
                ctx.shadowBlur = 0;
                EvoA.ring(0, 0, p.w * 0.85 + 3 * Math.sin(t * 6), '#7c3aed', 2, 0.6, 12);
                ctx.restore();
            }
        },
    });
}
