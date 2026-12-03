// ==========================================
// Cuồng Phong (storm) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 GIÓ ĐỔI CHIỀU (buff cú lao có sẵn): đang lao lên làn địch, giữ ←/→ để LÁI cú lao (6px/tick, 1+3: 9px);
//   đạn bị phản trên đường lao +50% dame. Cú lao phản được đạn -> +10 Nộ.
// Evo 4 HỒI PHONG (CD 10s): đang đứng yên -> phóng ngay GIÓ LỐC (như tụ 60%) không cần tụ lực;
//   đang ẩn trong Gió Lốc / Lôi Bão -> chém kết ngay + bay về làn, chém thêm 1 nhát trên đường về (0.6 dame).
// Tuyệt Kỹ CUỒNG PHONG LÔI BẠO (4s): mây đen kéo ngang trời, lốc khổng lồ trên làn địch đi theo xe
//   (lái bằng ←/→), hút địch + nuốt đạn địch, sét giáng mỗi 0.5s (9% Max HP). Bất tử 1.5s đầu.
//   Sét trúng địch ≤ 25% -> LỐC NUỐT (kết liễu). Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind st*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const ULT_T = 240;
    function myTornado(p) { return bodyEffects.find(e => e instanceof StTornado && e.active && e.team === p.id && e.kind !== 'mini'); }
    K.register('storm', {
        balance: { // docs/evo-pilot/storm.md
            '1+2': { hp: 0.6, taken: 1.4 },
            '1+4': { hp: 0.7, taken: 1.4 },
            '2+3': { hp: 0.6, taken: 1.4 },
            '2+4': { hp: 0.6, taken: 1.35 },
            '3+4': { hp: 1, taken: 1.17 },
            '1+2+3+4': { hp: 0.35, taken: 2 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, budget: undefined, dashRef: 0, seen: 0 }); },
        update(p, inp) {
            const d = p.evoPilot;
            // Evo 3: lái cú lao
            if (K.has(p, 3) && p.stormDashState === 1) {
                const v = K.combo(p, '1+3') ? 9 : 6, dx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
                if (dx) p.x = Math.max(0, Math.min(canvas.width - p.w, p.x + dx * v));
                if (K.combo(p, '1+3')) { // Mắt Bão: bẻ lái xoá đạn quanh xe
                    const eb = K.enemy(p).bullets;
                    if (dx) for (let i = eb.length - 1; i >= 0; i--) if (Math.hypot(EvoA.cx(p) - eb[i].x, EvoA.cy(p) - eb[i].y) < 70) eb.splice(i, 1);
                }
            }
            // 2+3: mỗi cú lao kéo theo 1 Phân Thân
            if (p.stormDashState === 1 && !d.wasDash && K.combo(p, '2+3')) p.fireStormShadow();
            d.wasDash = p.stormDashState === 1;
            // 3+4: lái được cả cơn lốc đang ẩn
            if (p.stMode === 'storm' && K.combo(p, '3+4')) {
                const tor = myTornado(p), dx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
                if (tor && dx) tor.x = Math.max(20, Math.min(canvas.width - 20, tor.x + dx * 2.5));
            }
            if (d.cdCut && p.skillCd > 0) { p.skillCd = Math.round(p.skillCd * 0.75); d.cdCut = 0; }
            if (p.stormDashState !== 1) d.dashRef = 0;
            // Đạn phản mới (không phải Phân Thân) -> buff + Nộ
            for (const b of p.bullets) {
                if (b.stClone || b.stSeen) continue;
                b.stSeen = 1;
                if (p.stormDashState !== 1) continue;
                if (K.has(p, 3)) b.dmg = (b.dmg || 1) * 1.5;
                if (!d.dashRef) { d.dashRef = 1; EvoSystem.gain(p, 'reflect', 10); }
            }
            if (d.ult > 0) {
                d.ult--;
                inp.s = false; p.stormAutoChargeTimer = 0; p.stormChargeRatio = 0;
                if (K.combo(p, '1+2+3+4')) p.skillCd = 0;
                if (K.combo(p, '2+4') && d.ult % 60 === 30) p.fireStormShadow();
            }
        },
        skill(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (K.combo(p, '1+4')) d.cdCut = 1;
            if (d.ult > 0 && !K.combo(p, '1+2+3+4')) return false;
            if (p.stMode === 'storm') {
                const tor = myTornado(p);
                if (!tor) return false;
                const ox = p.stOrigin ? p.stOrigin.x + p.w / 2 : EvoA.cx(p);
                tor.active = false;
                stEndStorm(p, tor);
                // nhát chém trên đường bay về: địch nằm trên cột bay về
                if (e && e.hp > 0 && Math.abs(EvoA.cx(e) - ox) < e.w / 2 + 30) {
                    EvoBodyKit.hit(p, e, ST_DMG * 0.3, 0);
                    if (typeof fxSlashHit === 'function') fxSlashHit(EvoA.cx(e), EvoA.cy(e), '#99f6e4', 20);
                }
                K.fx(p, 'stBack', 26, { x0: tor.x, y0: tor.y });
                addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -18 : p.h + 22), 'HỒI PHONG!', '#5eead4', 13);
                return;
            }
            if (p.stormDashState === 1 || p.stormSlashDelay > 0 || groundedBlock(p)) return false;
            // phóng Gió Lốc tức thì
            p.savedChargeRatio = 0.6;
            p.stOrigin = { x: p.x, y: p.y };
            p.stTier = 1;
            p.stormDashState = 1;
            p.stormAutoChargeTimer = 0; p.stormChargeRatio = 0;
            K.fx(p, 'stLaunch', 24, {});
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -18 : p.h + 22), 'PHÓNG LỐC!', '#5eead4', 13);
            if (soundSystem && !soundSystem.muted) soundSystem.playDash && soundSystem.playDash();
        },
        ultimateReady(p) { return p.stormDashState !== 1 && p.stMode !== 'storm' && !(p.stormSlashDelay > 0); },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = ULT_T;
            p.invincibleTimer = Math.max(p.invincibleTimer || 0, 90);
            K.fx(p, 'stUlt', ULT_T, { x: EvoA.cx(p), y: EvoA.cy(e), seed: (Math.random() * 999) | 0, strike: -99, sx: 0, eat: 0 });
            triggerScreenShake(6, 12);
        },
        bot(p, e, aligned, inp) {
            if (K.has(p, 3) && p.stormDashState === 1) { const dx = EvoA.cx(e) - EvoA.cx(p); inp.l = dx < -8; inp.r = dx > 8; }
        },
        botSkill(p, e) {
            if (p.stMode === 'storm') { const tor = myTornado(p); return !!tor && tor.t > 60 && !tor.inside(e, 1.2); }
            return p.stormDashState === 0 && !(p.stormSlashDelay > 0) && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 45;
        },
    });

    // ---------- Tuyệt Kỹ: lốc khổng lồ ----------
    EvoBodyKit.effects.stUlt = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e || p.hp <= 0) { f.life = 1; return; }
            f.x += Math.max(-4.5, Math.min(4.5, (EvoA.cx(p) - f.x) * 0.12));
            f.y = EvoA.cy(e);
            const dx = f.x - EvoA.cx(e);
            if (Math.abs(dx) < 170 && e.hp > 0) e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + Math.sign(dx) * Math.min(Math.abs(dx), 1.3)));
            // nuốt đạn địch quanh lốc
            const eb = e.bullets || [];
            for (let i = eb.length - 1; i >= 0; i--) if (Math.hypot(eb[i].x - f.x, eb[i].y - f.y) < 90) { eb.splice(i, 1); f.eat++; }
            if (age >= 24 && (age - 24) % 30 === 0 && age < f.maxLife - 6) {
                f.strike = age; f.sx = f.x + (EvoA.R(f.seed, age) - 0.5) * 30;
                if (Math.abs(EvoA.cx(e) - f.sx) < 58 + e.w / 2 && e.hp > 0) {
                    const low = e.hp / e.maxHp <= 0.25;
                    if (low) addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), 'LỐC NUỐT!', '#a78bfa', 18);
                    EvoA.hit(p, e, e.maxHp * 0.09, 0.25);
                    addStatusSlow(e, 0.6);
                }
                explosions.push(new Explosion(f.sx, f.y, 40, 'rgba(196, 181, 253,', 0, p));
                triggerScreenShake(4, 6);
                if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24);
            const W = canvas.width, H = canvas.height, sky = p.id === 1 ? 0 : H, sgn = p.id === 1 ? 1 : -1;
            ctx.save();
            EvoA.dim(0.45 * a, '6,10,24');
            // mây đen kéo ngang trời (phía sau lưng địch)
            ctx.globalAlpha = a;
            const cover = Math.min(1, age / 40);
            for (let i = 0; i < 14; i++) {
                const x = (i / 13) * W * cover + Math.sin(age * 0.02 + i) * 10, rr = 34 + EvoA.R(f.seed, i) * 26;
                ctx.fillStyle = i % 2 ? 'rgba(20,24,40,0.85)' : 'rgba(40,46,70,0.8)';
                ctx.beginPath(); ctx.ellipse(x, sky + sgn * (18 + EvoA.R(f.seed, i + 30) * 26), rr, rr * 0.5, 0, 0, Math.PI * 2); ctx.fill();
            }
            // lốc khổng lồ: các vòng elip xoáy, rộng dần về phía trời
            const top = f.y + sgn * 230; // phễu loe về phía giữa sân, chóp chạm làn địch
            for (let i = 0; i < 12; i++) {
                const k = i / 11, y = f.y + (top - f.y) * k, rw = 22 + k * k * 110, sw = Math.sin(age * 0.25 + i * 0.8) * (6 + k * 18);
                ctx.globalAlpha = a * (0.35 + 0.4 * (1 - k));
                ctx.strokeStyle = i % 3 === 0 ? '#c4b5fd' : '#5eead4'; ctx.lineWidth = 2.5 - k;
                ctx.beginPath(); ctx.ellipse(f.x + sw, y, rw, 7 + k * 10, 0, 0, Math.PI * 2); ctx.stroke();
            }
            EvoA.bloom(f.x, f.y, 70, '94,234,212', 0.35 * a);
            // chớp xanh liên tục trong mây
            if ((age >> 3) % 3 === 0) EvoA.bolt(f.x + (EvoA.R(f.seed, age >> 3) - 0.5) * 200, sky, f.x + (EvoA.R(f.seed, (age >> 3) + 5) - 0.5) * 120, sky + sgn * 70, age >> 3, '#93c5fd', 1.6, 12, 6);
            // sét giáng
            const k2 = (age - f.strike) / 14;
            if (k2 >= 0 && k2 < 1) {
                ctx.globalAlpha = 1 - k2;
                EvoA.bolt(f.sx + 20, top, f.sx, f.y, f.strike, '#c4b5fd', 4, 22, 10);
                EvoA.bloom(f.sx, f.y, 60, '196,181,253', 0.8 * (1 - k2));
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.stBack = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 6 * (1 - k) + 1;
            EvoA.glow('#5eead4', 14);
            ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(EvoA.cx(p), EvoA.cy(p)); ctx.stroke();
            ctx.restore();
        },
    };
    EvoBodyKit.effects.stLaunch = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 12 + k * 40, '#5eead4', 3 * (1 - k) + 1, 1 - k, 12);
        },
    };
    EvoFx.body('storm', {
        over(p) {
            const d = p.evoPilot;
            if (!d || !(d.ult > 0) || p.stHidden) return;
            const t = Date.now() / 1000;
            ctx.translate(EvoA.cx(p), EvoA.cy(p));
            for (let i = 0; i < 3; i++) EvoA.ring(0, 0, 20 + i * 5 + Math.sin(t * 9 + i) * 2, i % 2 ? '#c4b5fd' : '#5eead4', 1.5, 0.7, 10);
        },
    });
})();

EvoFx.theme('storm', {
    c1: '#5eead4', c2: '#a78bfa', dark: '#06121a', slogan: 'Trời nổi giông — lốc nuốt chửng tất cả',
    sfx: [[0, 60, 'sawtooth', 0.7, 0.16], [120, 1400, 'square', 0.06, 0.05], [380, 1800, 'square', 0.05, 0.05], [600, 90, 'sawtooth', 0.5, 0.14]],
    icon(g, mode) {
        if (mode === 'ult') { // lốc + tia sét
            g.lineWidth = 1.8;
            for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(i * 1.5 - 2, -8 + i * 5, 10 - i * 2, 2.4, 0, 0, Math.PI * 2); g.stroke(); }
            g.beginPath(); g.moveTo(6, -12); g.lineTo(2, -3); g.lineTo(6, -3); g.lineTo(1, 8); g.lineTo(9, -5); g.lineTo(5, -5); g.closePath(); g.fill();
        } else { // mũi lao vòng ngược
            g.lineWidth = 2; g.beginPath(); g.arc(0, 2, 8, Math.PI * 1.1, Math.PI * 2.1); g.stroke();
            g.beginPath(); g.moveTo(-9, -6); g.lineTo(-11, 3); g.lineTo(-3, 0); g.fill();
            g.fillRect(-1, -12, 2, 10);
        }
    },
});
