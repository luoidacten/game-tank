// ==========================================
// Súng Nước (water_gun) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 NÉN ÁP (buff Laser nước có sẵn): giữ 0.6s (thay vì 1s) đã xả Laser nước, chỉ tốn 35% nội năng
//   (1+3: 25%). Cột cảnh báo 0.5s giữ nguyên.
// Evo 4 ÁP SUẤT CỰC ĐẠI (CD 8s): bắn Laser nước ngay không cần giữ, không tốn nội năng
//   (cột cảnh báo 0.5s, scheduleHitscan). Nộ: +8 mỗi Laser/phát mạnh trúng, +2/s Vòi Rồng trúng.
// Tuyệt Kỹ SÓNG THẦN: mực nước dâng ở mép phía bạn rồi bức tường nước toàn sân tràn sang làn địch:
//   xoá mọi đạn địch trên đường, trúng địch 30% Max HP + đẩy ép về biên gần nhất. 2+4: chậm 2s.
//   1234: sóng dội ngược lần 2 (thêm 15%). Trần 60% Max HP địch. Không kết liễu.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind wg*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, BLUE = '#38bdf8', FOAM = '#e0fbff';
    const WAVE_T = 150;
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    K.register('water_gun', {
        balance: { // docs/evo-pilot/water_gun.md
            '1+3': { hp: 1.15 },
            '1+4': { hp: 0.5, damage: 0.45 },
            '2+3': { hp: 1.15 },
            '2+4': { hp: 0.75, damage: 0.7 },
            '3+4': { hp: 0.6, damage: 0.6 },
            '1+2+3+4': { hp: 0.35, damage: 0.4, taken: 1.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { budget: undefined, lastE: 100, beamAcc: 0 }); },
        update(p, inp) {
            const d = p.evoPilot;
            if (K.has(p, 3)) {
                if (inp.s && p.energyChargeTimer === 36 && p.energy >= 50) p.energyChargeTimer = 59;
                if (p.energyChargeTimer === 60 && d.lastE - p.energy >= 49) p.energy += K.combo(p, '1+3') ? 25 : 15;
            }
            d.lastE = p.energy;
        },
        skill(p) {
            const dmg = p.damage * 1.5, pierce = p.hasUpgrade('evo_water_2'); // ≤ 1.5 phát chuẩn (Laser giữ = x3)
            scheduleHitscan(p, 30, '#00bfff', 30, () => { if (p.hp > 0 && gameState.phase === 'playing') p.fireAnhMinhHitscan(dmg, pierce, '#3498db'); });
            K.fx(p, 'wgCharge', 30, {});
            txt(p, 'ÁP SUẤT CỰC ĐẠI!', BLUE, 13);
        },
        ultimate(p) {
            EvoA.budget(p, 0.6);
            K.fx(p, 'wgWave', WAVE_T + (K.combo(p, '1+2+3+4') ? 70 : 0), { hit: 0, hit2: 0, seed: (Math.random() * 999) | 0 });
            triggerScreenShake(5, 10);
        },
        dealt(p, e, lost) {
            const d = p.evoPilot;
            if (lost >= 1) EvoSystem.gain(p, 'laser', 8);
            else if (p.wgBeamOn) { d.beamAcc += lost; if (d.beamAcc >= 0.125) { d.beamAcc = 0; EvoSystem.gain(p, 'beam', 0.2); } }
        },
        botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 20; },
    });

    // Vị trí mép sóng theo tuổi (0..1 từ làn mình -> làn địch)
    function waveY(p, e, k) { const y0 = EvoA.cy(p), y1 = EvoA.cy(e); return y0 + (y1 - y0) * k; }
    EvoBodyKit.effects.wgWave = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e) return;
            const pass = (k, flag, frac) => {
                const wy = waveY(p, e, k);
                const eb = e.bullets || [];
                for (let i = eb.length - 1; i >= 0; i--) if (Math.abs(eb[i].y - wy) < 26) eb.splice(i, 1);
                if (!f[flag] && Math.abs(wy - EvoA.cy(e)) < 18 && e.hp > 0) {
                    f[flag] = 1; f.push = 30; f.pdir = EvoA.cx(e) < canvas.width / 2 ? -1 : 1;
                    EvoA.hit(p, e, e.maxHp * frac);
                    if (K.combo(p, '2+4')) e.slowTimer = Math.max(e.slowTimer || 0, 120);
                    addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -20 : e.h + 24), 'SÓNG THẦN!', BLUE, 16);
                    triggerScreenShake(8, 12);
                    if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
                }
            };
            // 0-30: nước dâng; 30-110: tràn sang; (1234) 150-210: dội lần 2
            if (age >= 30 && age <= 110) pass((age - 30) / 80, 'hit', 0.3);
            if (f.maxLife > WAVE_T && age >= 150 && age <= 200) pass(1 - (age - 150) / 50 * 0.4, 'hit2', 0.15);
            if (f.push > 0) { f.push--; e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + f.pdir * 3)); }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 10, 20);
            const W = canvas.width, H = canvas.height, sg = K.dir(p);
            let k;
            if (age < 30) k = -0.25 + age / 30 * 0.25;
            else if (age <= 110) k = (age - 30) / 80;
            else if (f.maxLife > WAVE_T && age >= 150) k = 1 - Math.min(1, (age - 150) / 50) * 0.4;
            else k = 1;
            const myEdge = p.id === 1 ? H : 0, wy = k < 0 ? myEdge + sg * (-k) * 4 * 90 : waveY(p, e, k);
            ctx.save();
            ctx.globalAlpha = a;
            // khối nước phía sau mép sóng (về phía người tung)
            const g = ctx.createLinearGradient(0, wy, 0, myEdge);
            g.addColorStop(0, 'rgba(56,189,248,0.55)'); g.addColorStop(0.25, 'rgba(14,116,144,0.4)'); g.addColorStop(1, 'rgba(8,47,73,0.25)');
            ctx.fillStyle = g; ctx.fillRect(0, Math.min(wy, myEdge), W, Math.abs(myEdge - wy));
            // mép sóng cong + bọt
            ctx.fillStyle = FOAM; EvoA.glow(BLUE, 14);
            ctx.beginPath(); ctx.moveTo(0, wy);
            for (let x = 0; x <= W; x += 12) ctx.lineTo(x, wy + sg * (Math.sin(x * 0.05 + age * 0.3) * 6 + 4));
            ctx.lineTo(W, wy - sg * 6); ctx.lineTo(0, wy - sg * 6); ctx.closePath(); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(224,251,255,0.8)';
            for (let i = 0; i < 26; i++) {
                const x = EvoA.R(f.seed, i) * W, yy = wy + sg * (8 + EvoA.R(f.seed, i + 40) * 20 + Math.sin(age * 0.2 + i) * 4);
                ctx.beginPath(); ctx.arc(x, yy, 1.5 + EvoA.R(f.seed, i + 80) * 2.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.wgCharge = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.muzzle(p), 28 * (1 - k) + 4, BLUE, 2.5, 0.4 + 0.6 * k, 12);
            EvoA.bloom(EvoA.cx(p), EvoA.muzzle(p), 10 + 10 * k, '125,233,255', 0.6 * k);
        },
    };
})();

EvoFx.theme('water_gun', {
    c1: '#38bdf8', c2: '#e0fbff', dark: '#031522', slogan: 'Nước dâng — cuốn trôi tất cả',
    sfx: [[0, 80, 'sawtooth', 0.6, 0.12], [100, 160, 'triangle', 0.5, 0.1], [500, 60, 'sawtooth', 0.6, 0.16]],
    icon(g, mode) {
        if (mode === 'ult') { // sóng lớn
            g.beginPath(); g.moveTo(-12, 8); g.bezierCurveTo(-10, -6, 2, -12, 8, -6); g.bezierCurveTo(2, -6, 0, 0, 6, 2);
            g.bezierCurveTo(9, 3, 12, 0, 12, 0); g.lineTo(12, 10); g.lineTo(-12, 10); g.closePath(); g.fill();
        } else { // giọt nước + tia
            g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(6, -4, 7, 2, 0, 6); g.bezierCurveTo(-7, 2, -6, -4, 0, -12); g.fill();
            g.fillRect(-1.5, 6, 3, 6);
        }
    },
});
