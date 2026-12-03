// ==========================================
// Kiếm Tôn (blade_god) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 KIẾM Ý (buff bộ đếm Phá Thiên có sẵn): mỗi nhát kiếm trúng địch +1 bộ đếm (tối đa 1 lần/0.5s,
//   không bao giờ nhảy qua nhát thứ 10); Phá Thiên Kiếm +25% dame. 1+3: Phá Thiên kéo theo 2 Quang Kiếm hai bên.
// Evo 4 QUY TÔNG (CD 10s): mọi Quang Kiếm đang lơ lửng phóng tia sau 0.3s (cột chuyển đỏ báo trước)
//   + gọi thêm 1 Quang Kiếm ngắm thẳng cột địch (0.5s). Nộ: +4 mỗi nhát trúng, +12 mỗi Phá Thiên.
// Tuyệt Kỹ PHÁ THIÊN GIÁNG THẾ (cần bộ đếm ≥ 5/10): trời nứt đôi, thanh kiếm vàng-đen khổng lồ bám địch 0.8s,
//   KHOÁ 0.5s rồi giáng: 45% Max HP + câm lặng 2s; bộ đếm về 0 (1234: về 5). Địch ≤ 30% -> CHÉM ĐÔI (kết liễu).
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind bg*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const GOLD = '#ffd84d', VIO = '#d946ef';
    function cnt(p) { return (p.bladeShotCount || 0) % 10; }
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function lightAt(p, x, delay) {
        const y = p.id === 1 ? p.y - 30 : p.y + p.h + 30;
        const s = new BgLightSword(p, Math.max(16, Math.min(canvas.width - 16, x)), y, p.damage * 0.5 + 1.1, delay);
        bodyEffects.push(s);
        return s;
    }
    K.register('blade_god', {
        balance: { // docs/evo-pilot/blade_god.md
            '1+2': { hp: 0.5, damage: 0.6 },
            '1+3': { hp: 0.75 },
            '1+4': { hp: 0.55, damage: 0.75 },
            '2+3': { hp: 0.95 },
            '2+4': { hp: 0.6, damage: 0.8 },
            '3+4': { hp: 0.8 },
            '1+2+3+4': { hp: 0.2, damage: 0.15, taken: 3 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, budget: undefined, hitCd: 0, last: 0 }); },
        update(p) {
            const d = p.evoPilot;
            if (d.hitCd > 0) d.hitCd--;
            // Phá Thiên vừa tung (bộ đếm chạm bội 10)
            const n = p.bladeShotCount || 0;
            if (n !== d.last) {
                if (n > 0 && n % 10 === 0) {
                    EvoSystem.gain(p, 'phaThien', 12);
                    if (K.has(p, 3)) {
                        for (let i = floatingSwords.length - 1; i >= 0; i--) {
                            const s = floatingSwords[i];
                            if (s.owner === p && s.isGreatSword && !s.bgEvo) { s.bgEvo = 1; s.dmg *= 1.25; break; }
                        }
                    }
                    if (K.combo(p, '1+3')) { lightAt(p, EvoA.cx(p) - 46, 50); lightAt(p, EvoA.cx(p) + 46, 50); }
                }
                d.last = n;
            }
            if (d.ult > 0) d.ult--;
        },
        skill(p) {
            const e = K.enemy(p);
            let n = 0;
            for (const s of bodyEffects) if (s instanceof BgLightSword && s.active && s.owner === p && !s.fired) { s.delay = Math.min(s.delay, 18); n++; }
            lightAt(p, EvoA.cx(e), 30);
            if (K.combo(p, '2+4')) lightAt(p, EvoA.cx(e) + (EvoA.cx(e) < canvas.width / 2 ? 40 : -40), 36);
            K.fx(p, 'bgCall', 30, {});
            txt(p, n ? `QUY TÔNG ×${n + 1}` : 'QUY TÔNG', GOLD, 13);
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        },
        ultimateReady(p) { return cnt(p) >= 5; },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e || cnt(p) < 5) return false;
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = 120;
            p.bladeShotCount = K.combo(p, '1+2+3+4') ? 5 : 0; d.last = p.bladeShotCount;
            K.fx(p, 'bgUlt', 120, { x: EvoA.cx(e), y: EvoA.cy(e), seed: (Math.random() * 999) | 0 });
            if (K.combo(p, '2+4')) for (let i = 0; i < 4; i++) bodyEffects.push(new BgSkySword(p, 20 + i * 12, 45, false));
            triggerScreenShake(4, 10);
        },
        dealt(p, e) {
            const d = p.evoPilot;
            if (d.hitCd > 0) return;
            d.hitCd = 30;
            EvoSystem.gain(p, 'hit', 4);
            if (K.has(p, 3) && cnt(p) !== 9 && !(d.ult > 0)) { p.bladeShotCount++; d.last = p.bladeShotCount; }
        },
        botSkill(p, e) {
            return bodyEffects.some(s => s instanceof BgLightSword && s.active && s.owner === p && !s.fired && s.delay > 30 && Math.abs(s.x - EvoA.cx(e)) < 30);
        },
    });

    // ---------- Tuyệt Kỹ ----------
    const ULT_LOCK = 48, ULT_HIT = 78;
    EvoBodyKit.effects.bgUlt = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e) return;
            if (age < ULT_LOCK) { f.x += Math.max(-3.2, Math.min(3.2, (EvoA.cx(e) - f.x) * 0.2)); f.y = EvoA.cy(e); }
            if (age === ULT_HIT) {
                const hit = Math.abs(EvoA.cx(e) - f.x) < 38 + e.w / 2 && e.hp > 0;
                if (hit) {
                    if (e.hp / e.maxHp <= 0.3) addFloatingText(f.x, f.y + (e.id === 1 ? -26 : 30), 'CHÉM ĐÔI!', GOLD, 19);
                    EvoA.hit(p, e, e.maxHp * 0.45 * Math.max(1, p.damage / 1.5), 0.3, { isPiercing: true });
                    if (e.hp > 0) { e.silenceTimer = Math.max(e.silenceTimer || 0, 120); addFloatingText(EvoA.cx(e), e.y - 14, 'CÂM LẶNG', VIO, 12); }
                }
                explosions.push(new Explosion(f.x, f.y, 70, 'rgba(255, 216, 77,', 0, p));
                spawnSparkParticles(f.x, f.y, GOLD, 18);
                triggerScreenShake(12, 16);
                if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 22);
            const H = canvas.height, sky = p.id === 1 ? 0 : H, sg = p.id === 1 ? 1 : -1;
            ctx.save();
            EvoA.dim(0.5 * a, '14,8,2');
            // vết nứt trời (sau lưng địch) mở dần
            const open = Math.min(1, age / 30);
            ctx.globalAlpha = a;
            ctx.strokeStyle = GOLD; ctx.lineWidth = 3; EvoA.glow(GOLD, 18);
            ctx.beginPath(); ctx.moveTo(f.x - 120 * open, sky + sg * 6);
            for (let i = 0; i <= 8; i++) { const x = f.x - 120 * open + (240 * open) * i / 8; ctx.lineTo(x, sky + sg * (6 + (EvoA.R(f.seed, i) * 18) * open)); }
            ctx.stroke();
            EvoA.bloom(f.x, sky + sg * 10, 110 * open, '255,216,77', 0.55);
            // vùng giáng: theo dõi (vàng) -> khoá (đỏ)
            const locked = age >= ULT_LOCK, k = Math.max(0, Math.min(1, (age - ULT_LOCK) / (ULT_HIT - ULT_LOCK)));
            if (age < ULT_HIT) {
                ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.55);
                EvoA.warnCircle(0, 0, 46, k, locked, GOLD, age);
                ctx.restore();
            }
            // thanh kiếm khổng lồ treo phía giữa sân, mũi chĩa vào địch, khoá xong thì giáng
            const L = 190, kf = age < ULT_LOCK ? 0 : Math.min(1, (age - ULT_LOCK) / (ULT_HIT - ULT_LOCK));
            const dist = 40 + 200 * (1 - kf * kf * kf) + Math.sin(age * 0.2) * (1 - kf) * 4, tipY = f.y + sg * dist;
            ctx.save();
            ctx.globalAlpha = a * Math.min(1, age / 10);
            EvoA.glow(age >= ULT_HIT ? '#ffffff' : VIO, 24);
            const ang = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
            bgDrawSword(f.x, tipY + sg * L / 2, ang, L, 34, 'dark', 1);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = a * 0.55;
            bgDrawSword(f.x, tipY + sg * L / 2, ang, L * 0.9, 16, 'light', 1);
            ctx.restore();
            // khe chém sau khi giáng
            const k2 = (age - ULT_HIT) / 30;
            if (k2 >= 0 && k2 < 1) {
                ctx.globalAlpha = 1 - k2;
                ctx.fillStyle = '#fff6c8'; EvoA.glow(GOLD, 20);
                ctx.fillRect(f.x - 3 - 8 * (1 - k2), 0, 6 + 16 * (1 - k2), H);
                EvoA.ring(f.x, f.y, 40 + k2 * 80, GOLD, 4 * (1 - k2) + 1, 1 - k2, 16);
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.bgCall = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + k * 34, GOLD, 3 * (1 - k) + 1, 1 - k, 14);
        },
    };
    // Đếm Phá Thiên: chấm vàng trên xe khi ≥ 5/10 (sẵn điều kiện Tuyệt Kỹ)
    EvoFx.body('blade_god', {
        over(p) {
            if (!K.has(p, 4)) return;
            const c = cnt(p), up = p.id === 1 ? -1 : 1, y = EvoA.cy(p) + up * (p.h / 2 + 8);
            ctx.save();
            for (let i = 0; i < 10; i++) {
                ctx.fillStyle = i < c ? (c >= 5 ? GOLD : '#c084fc') : 'rgba(255,255,255,0.15)';
                ctx.fillRect(EvoA.cx(p) - 15 + i * 3, y, 2, 3);
            }
            ctx.restore();
        },
    });
})();

EvoFx.theme('blade_god', {
    c1: '#ffd84d', c2: '#d946ef', dark: '#140a02', slogan: 'Trời nứt — một kiếm định càn khôn',
    need(p) { return 'cần đếm 5/10 · ' + ((p.bladeShotCount || 0) % 10) + '/10'; },
    sfx: [[0, 110, 'sawtooth', 0.5, 0.16], [200, 1760, 'sine', 0.2, 0.06], [650, 55, 'sawtooth', 0.6, 0.2]],
    icon(g, mode) {
        if (mode === 'ult') { // kiếm lớn chúc xuống + vết nứt
            g.fillRect(-2, -10, 4, 16); g.beginPath(); g.moveTo(-2, 6); g.lineTo(0, 12); g.lineTo(2, 6); g.fill();
            g.fillRect(-7, -6, 14, 2.5);
            g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, -11); g.lineTo(-6, -9); g.lineTo(-3, -12); g.moveTo(3, -12); g.lineTo(7, -9); g.lineTo(12, -11); g.stroke();
        } else { // 3 kiếm sáng cùng phóng
            for (const x of [-7, 0, 7]) { g.fillRect(x - 1, -6, 2, 12); g.beginPath(); g.moveTo(x - 2.5, -6); g.lineTo(x, -12); g.lineTo(x + 2.5, -6); g.fill(); }
            g.fillRect(-10, 6, 20, 2);
        }
    },
});
