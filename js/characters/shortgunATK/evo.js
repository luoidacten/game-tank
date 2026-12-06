// ==========================================
// Shortgun (shortgunATK) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 RÚT LUI CHIẾN THUẬT (buff Xung Phong có sẵn): GIỮ Bắn khi nón vừa nổ -> bật ngay về chỗ cũ, bắn 1 viên
//   ngắm địch trên đường lùi (100% dame). 1+3: đường lùi để lại Biển Lửa.
// Evo 4 ĐỘT KÍCH THẲNG (CD 10s): lướt ngang về cột của địch rồi Xung Phong ngay (không tốn đạn).
//   Nộ: +12 mỗi nón trúng, +4 mỗi lần Xung Phong.
// Tuyệt Kỹ CHIẾN TRANH CHỚP NHOÁNG (4s): mỗi nhấp Bắn là lướt chéo về phía địch + Xung Phong không hồi chiêu,
//   không tốn đạn, bất tử 0.2s mỗi lần lao; vệt lửa zig-zag nối các điểm lao, "BREACH!".
//   Trần 60% Max HP; kết liễu: địch ≤ 30% dính nón. 1234: 5s.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind sg*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, FIRE = '#ff6600', HOT = '#ffd166';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function blitzFx(p) { return bodyEffects.find(f => f instanceof EvoPilotFx && f.active && f.kind === 'sgBlitz' && f.side === p.id); }
    function lunge(p, tx) {
        const ox = EvoA.cx(p);
        p.x = Math.max(0, Math.min(canvas.width - p.w, tx - p.w / 2));
        if (p.shortgunDashState === 2) p.y = p.shortgunStartY;
        p.shortgunDashState = 0; p.isShortgunDashing = false;
        p.triggerShortgunAttack();
        return ox;
    }
    K.register('shortgunATK', {
        balance: { // docs/evo-pilot/shortgunATK.md
            '1+2': { hp: 0.4, damage: 0.42 },
            '1+3': { hp: 0.4, damage: 0.42 },
            '1+4': { hp: 0.4, damage: 0.4 },
            '2+3': { hp: 0.7, damage: 0.7 },
            '2+4': { hp: 0.85, damage: 0.85 },
            '3+4': { hp: 0.65, damage: 0.65 },
            '1+2+3+4': { hp: 0.25, damage: 0.25, taken: 2.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { st: 0, held: 0, burstHit: 0, ult: 0, ultMax: 0, prevS: false, budget: undefined }); },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p), s = !!(inp && inp.s), press = s && !d.prevS;
            d.prevS = s;
            const st = p.shortgunDashState || 0;
            if (st === 1 && d.st !== 1) EvoSystem.gain(p, 'dash', 4);
            if (st === 2 && d.st === 1) d.held = 0; // nón vừa nổ
            // Rút Lui Chiến Thuật
            if (st === 2 && K.has(p, 3) && d.ult <= 0) {
                if (s) d.held++;
                if (d.held >= 3 && d.held < 20) {
                    const fromY = p.y;
                    p.y = p.shortgunStartY; p.shortgunDashState = 0; p.isShortgunDashing = false;
                    const midY = (fromY + p.y) / 2 + p.h / 2;
                    if (e) {
                        const a = Math.atan2(EvoA.cy(e) - midY, EvoA.cx(e) - EvoA.cx(p)), sp = C.bulletSpeed * 1.6;
                        spawnBullet(p, { x: EvoA.cx(p) - 4, y: midY - 4, w: 8, h: 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: p.damage, isBurn: p.hasUpgrade('evo_sg_1') });
                    }
                    if (K.combo(p, '1+3') && typeof ShortgunFireZone === 'function') shortgunFireZones.push(new ShortgunFireZone(EvoA.cx(p), midY, K.dir(p), 90, 0.3, 150, p));
                    if (K.combo(p, '2+3')) p.ammo = Math.min(p.maxAmmo, p.ammo + 1);
                    if (K.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 120);
                    K.fx(p, 'sgBack', 16, { x: EvoA.cx(p), y0: fromY + p.h / 2, y1: EvoA.cy(p) });
                    d.held = 99;
                }
            }
            if (st !== 2 && d.st === 2) d.burstHit = 0;
            d.st = p.shortgunDashState || 0;
            // Chiến Tranh Chớp Nhoáng
            if (d.ult > 0) {
                d.ult--;
                if (press && (p.shortgunDashState || 0) !== 1 && e) {
                    const step = Math.max(-90, Math.min(90, EvoA.cx(e) - EvoA.cx(p)));
                    const ox = lunge(p, EvoA.cx(p) + step);
                    p.ammo = Math.min(p.maxAmmo, p.ammo + 1); p.lastShot = 0;
                    p.invincibleTimer = Math.max(p.invincibleTimer || 0, 12);
                    const f = blitzFx(p);
                    if (f && f.pts.length < 40) f.pts.push(ox, EvoA.cy(p), EvoA.cx(p), EvoA.cy(p));
                    txt(p, 'BREACH!', HOT, 14);
                    inp.s = false;
                }
            }
        },
        skill(p) {
            const e = K.enemy(p);
            if (!e || groundedBlock(p)) return false;
            const ox = lunge(p, EvoA.cx(e));
            if (K.combo(p, '2+4')) p.shortgunDoubleTap = true;
            if (K.combo(p, '1+4')) p.invincibleTimer = Math.max(p.invincibleTimer || 0, 20);
            K.fx(p, 'sgLunge', 18, { x0: ox, x1: EvoA.cx(p), y: EvoA.cy(p) });
            txt(p, 'ĐỘT KÍCH!', FIRE, 14);
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = d.ultMax = K.combo(p, '1+2+3+4') ? 300 : 240;
            EvoA.cap(p, d.ult + 40);
            K.fx(p, 'sgBlitz', d.ult + 20, { pts: [] });
            triggerScreenShake(4, 8);
        },
        bot(p, e, aligned, inp) {
            const d = p.evoPilot;
            if (d.ult > 0) inp.s = (d.ult % 16) < 3;
            else if (K.has(p, 3) && p.shortgunDashState === 2 && d.held < 20) inp.s = true;
        },
        botSkill(p, e) { return (p.shortgunDashState || 0) === 0 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) > 50; },
    });
    // nón trúng -> Nộ (1 lần / nón); kết liễu trong Tuyệt Kỹ
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        const a = b && b.isShortgun && attacker && attacker.weapon === 'shortgunATK' && attacker !== this && attacker.evoPilot;
        const r = td.call(this, amount, attacker, options);
        if (a) {
            const d = attacker.evoPilot;
            if (!d.burstHit) { d.burstHit = 1; EvoSystem.gain(attacker, 'cone', 12); }
            if (d.ult > 0 && this.hp > 0 && this.hp / this.maxHp <= 0.3) EvoA.hit(attacker, this, 0, 0.3);
        }
        return r;
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.sgBack = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = FIRE; ctx.lineWidth = 10 * (1 - k) + 2; EvoA.glow(FIRE, 14);
            ctx.beginPath(); ctx.moveTo(f.x, f.y0); ctx.lineTo(f.x, f.y1); ctx.stroke();
            ctx.restore();
        },
    };
    EvoBodyKit.effects.sgLunge = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; EvoA.glow(FIRE, 14);
            for (let i = 0; i < 3; i++) {
                ctx.strokeStyle = i ? HOT : FIRE; ctx.lineWidth = (3 - i) * 2 * (1 - k) + 1;
                ctx.beginPath(); ctx.moveTo(f.x0, f.y + (i - 1) * 8); ctx.lineTo(f.x1, f.y + (i - 1) * 8); ctx.stroke();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.sgBlitz = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 10, 18);
            const W = canvas.width, H = canvas.height;
            ctx.save();
            // viền đỏ cam rung quanh màn
            ctx.globalAlpha = a * (0.35 + 0.15 * Math.sin(age * 0.6));
            ctx.strokeStyle = FIRE; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
            // vệt lửa zig-zag nối các điểm lao
            ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; EvoA.glow(FIRE, 16);
            const pts = f.pts || [];
            for (let i = 0; i + 3 < pts.length; i += 4) {
                const x0 = pts[i], y0 = pts[i + 1], x1 = pts[i + 2], y1 = pts[i + 3], mx = (x0 + x1) / 2;
                for (let k = 0; k < 2; k++) {
                    ctx.strokeStyle = k ? HOT : FIRE; ctx.lineWidth = k ? 2 : 6;
                    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx - 8, y0 + K.dir(p) * 14); ctx.lineTo(mx + 8, y1 - K.dir(p) * 14); ctx.lineTo(x1, y1); ctx.stroke();
                }
                if (i + 4 < pts.length) { ctx.strokeStyle = 'rgba(255,102,0,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(pts[i + 4], pts[i + 5]); ctx.stroke(); }
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('shortgunATK', {
    c1: '#ff6600', c2: '#ffd166', dark: '#1a0700', slogan: 'Áp sát — bộc phá — rút',
    sfx: [[0, 120, 'square', 0.12, 0.12], [140, 120, 'square', 0.12, 0.12], [280, 120, 'square', 0.12, 0.12], [420, 60, 'sawtooth', 0.4, 0.15]],
    icon(g, mode) {
        if (mode === 'ult') { // zig-zag + chữ B
            g.lineWidth = 2; g.beginPath(); g.moveTo(-11, 10); g.lineTo(-4, -2); g.lineTo(2, 6); g.lineTo(10, -10); g.stroke();
            g.beginPath(); g.moveTo(10, -10); g.lineTo(5, -9); g.lineTo(9, -5); g.closePath(); g.fill();
        } else { // mũi tên lao ngang + nón
            g.fillRect(-11, -1.5, 12, 3); g.beginPath(); g.moveTo(1, -5); g.lineTo(6, 0); g.lineTo(1, 5); g.fill();
            g.beginPath(); g.moveTo(6, 0); g.lineTo(12, -7); g.lineTo(12, 7); g.closePath(); g.fill();
        }
    },
});
