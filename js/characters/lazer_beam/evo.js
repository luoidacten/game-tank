// ==========================================
// Tia Lazer (lazer_beam) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 BẺ TIA (buff tia cũ): đang chiếu, tia TỰ BẺ theo địch tối đa ±22° (xoay có giới hạn tốc độ) —
//   chạy ngang vẫn bám được mục tiêu. 1+3: chiếu tia không giảm tốc.
// Evo 4 TỤ QUANG NỔ (CD 10s, cần NL ≥ 20): ngắt tia, TOÀN BỘ Năng Lượng còn lại nén thành 1 cầu sáng
//   (0.5 + 1.3 × NL%, cỡ theo NL), nổ khi trúng. 2+4: cầu sáng Thiêu Đốt 3s.
//   Nộ: +0.35 mỗi nhịp tia trúng (~2/s), +8 mỗi cầu sáng trúng, +0.5/s, +6/HP mất.
// Tuyệt Kỹ NHẬT THỰC 3.5s: sân tối lại, vòng sáng từ trời rọi bám địch (cảnh báo co lại 0.5s trước khi đốt),
//   trúng liên tục thì vòng nở to. Mỗi nhịp 3.5% Max HP địch, trần 60%. Kết liễu: địch ≤ 20% đứng trong vòng
//   1s liên tục -> NHẬT THỰC TOÀN PHẦN. 1234: 5s.
// Trạng thái thuần trên player (lbTilt) / p.evoPilot / EvoPilotFx kind lb*; cầu sáng là đạn b.hook = 'lbOrb'.
// ==========================================
const LB_TILT_MAX = 0.375, LB_ULT_WARN = 30, LB_ULT_EVERY = 10;

BulletHooks.register('lbOrb', {
    hit(b, p, e) {
        if (!p) return;
        explosions.push(new Explosion(b.x + b.w / 2, b.y + b.h / 2, 30 + b.w * 1.4, 'rgba(255, 60, 220,', 0, p));
        if (e && e.hp !== undefined) {
            if (p.evoPilot) EvoSystem.gain(p, 'orb', 8);
            if (EvoBodyKit.combo(p, '2+4')) { p.lbBurnT = 180; p.lbBurnAcc = p.lbBurnAcc || 0; }
        }
        triggerScreenShake(4, 8);
    },
    draw(b) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2, r = b.w / 2, t = Date.now() / 90;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(255,92,224,0.85)'); g.addColorStop(1, 'rgba(255,43,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffe6fb'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.55, t + i * 1.05, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    },
});

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    // ---------- Evo 3: tia bẻ theo địch ----------
    function tiltOn(p) { return p.weapon === 'lazer_beam' && K.has(p, 3) && p.lbPhase >= 2 && Math.abs(p.lbTilt || 0) > 0.01; }
    const trace = lbTrace;
    lbTrace = function (p) {
        if (!tiltOn(p)) return trace(p);
        // Tia xiên: x(s) = n.x + sx·s, y(s) = n.y + dir·cy·s (s = quãng dọc tia)
        const n = lbNozzle(p), sx = p.lbTilt, cy = Math.sqrt(1 - sx * sx), dir = n.dirY, hw = lbHalfW(p);
        const sEdge = (dir < 0 ? n.y : canvas.height - n.y) / cy;
        let best = { y: n.y + dir * sEdge, obj: null, kind: 'edge', s: sEdge };
        const consider = (o, kind) => {
            if (!o || o.active === false || typeof o.x !== 'number' || !o.w) return;
            const near = dir < 0 ? o.y + o.h : o.y, far = dir < 0 ? o.y : o.y + o.h;
            if ((far - n.y) * dir < 0) return;
            const s = Math.max(0, (near - n.y) * dir) / cy, s2 = Math.max(0, (far - n.y) * dir) / cy;
            const xa = n.x + sx * s, xb = n.x + sx * s2;
            if (Math.max(xa, xb) + hw < o.x || Math.min(xa, xb) - hw > o.x + o.w) return;
            if (s < best.s) best = { y: n.y + dir * s, obj: o, kind, s };
        };
        if (typeof sniperWalls !== 'undefined') sniperWalls.forEach(w => { if (w.owner !== p) consider(w, 'wall'); });
        if (typeof movingObstacle !== 'undefined' && movingObstacle && movingObstacle.active) consider(movingObstacle, 'moving');
        if (typeof bastions !== 'undefined') bastions.forEach(b => { if (b.owner !== p) consider(b, 'bastion'); });
        moneyTrucks.forEach(t => consider(t, 'truck'));
        crates.forEach(c => consider(c, 'crate'));
        const e = lbEnemy(p);
        if (e && e.creatorShield && e.creatorShield.active) consider(e.creatorShield, 'shield');
        if (e && e.hp > 0 && !e.isInvisible) consider(e, 'enemy');
        // lbEndY = độ dài dọc tia (vẽ xoay quanh miệng nòng)
        return { y: n.y + dir * best.s, obj: best.obj, kind: best.kind, hitY: best.y };
    };
    const apply = lbApplyTick;
    lbApplyTick = function (p, tr) {
        if (tr && tr.kind === 'wall' && tiltOn(p)) { // tường địch chặn tia xiên: tường nhận sát thương
            const o = tr.obj;
            if (o && typeof o.takeDamage === 'function') o.takeDamage(p.damage, p);
            else if (o && typeof o.hp === 'number') { o.hp -= p.damage; if (o.hp <= 0) o.active = false; }
            return;
        }
        const r = apply.apply(this, arguments);
        if (tr && tr.kind === 'enemy' && p.evoPilot) EvoSystem.gain(p, 'beam', 0.35);
        return r;
    };
    function steer(p) {
        const e = K.enemy(p);
        if (!K.has(p, 3) || !e || p.lbPhase < 2 || p.lbPhase > 3) { p.lbTilt = (p.lbTilt || 0) * 0.8; return; }
        const n = lbNozzle(p), dy = Math.abs(EvoA.cy(e) - n.y) || 1, dx = EvoA.cx(e) - n.x;
        const want = Math.max(-LB_TILT_MAX, Math.min(LB_TILT_MAX, dx / Math.hypot(dx, dy)));
        const cur = p.lbTilt || 0;
        p.lbTilt = cur + Math.max(-0.014, Math.min(0.014, want - cur));
    }
    // Vẽ: xoay toàn bộ tia quanh miệng nòng theo lbTilt
    EvoA.hook('lazer_beam', 'draw', orig => function () {
        if (!tiltOn(this)) return orig.apply(this, arguments);
        const n = lbNozzle(this), ang = -n.dirY * Math.asin(this.lbTilt);
        ctx.save();
        ctx.translate(n.x, n.y); ctx.rotate(ang); ctx.translate(-n.x, -n.y);
        try { return orig.apply(this, arguments); } finally { ctx.restore(); }
    });
    // 1+3: không giảm tốc khi chiếu
    EvoA.hook('lazer_beam', 'speed', orig => function (s) {
        if (this.lbPhase === 3 && K.combo(this, '1+3')) return s;
        return orig.apply(this, arguments);
    });

    K.register('lazer_beam', {
        balance: { // docs/evo-pilot/lazer_beam.md
            '1+2': { hp: 1.5, damage: 1.2 },
            '1+3': { hp: 1.9, damage: 1.35 },
            '1+4': { hp: 1.5, damage: 1.25 },
            '2+3': { hp: 1.4, damage: 1.15 },
            '2+4': { hp: 1.9, damage: 1.45 },
            '3+4': { hp: 1.8, damage: 1.35 },
            '1+2+3+4': { hp: 0.5, damage: 0.65 },
        },
        setup(p) { Object.assign(p.evoPilot, { budget: undefined }); p.lbTilt = 0; },
        update(p) { steer(p); },
        skill(p) {
            if ((p.lbEnergy || 0) < 20) {
                addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -16 : p.h + 20), 'CẦN ⚡20%', '#94a3b8', 11);
                return false;
            }
            const k = p.lbEnergy / 100, size = 10 + 14 * k, n = lbNozzle(p);
            const b = spawnBullet(p, {
                hook: 'lbOrb', x: n.x - size / 2, y: n.y - size / 2, w: size, h: size,
                vx: 0, vy: n.dirY * C.bulletSpeed * 1.25, dmg: (0.5 + 1.3 * k) * (p.damage / 0.2),
            });
            b.lbOrb = 1;
            lbStop(p, true);
            p.lbEnergy = 0; p.lbRegenDelay = 30;
            K.fx(p, 'lbCharge', 26, { k });
            triggerScreenShake(3, 6);
            if (soundSystem && !soundSystem.muted) soundSystem.playLaser();
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            EvoA.budget(p, 0.6);
            const life = K.combo(p, '1+2+3+4') ? 300 : 210;
            K.fx(p, 'lbEclipse', life, { x: EvoA.cx(e), y: EvoA.cy(e), r: 34, inT: 0, streak: 0, done: 0 });
            triggerScreenShake(4, 10);
            if (soundSystem && !soundSystem.muted) soundSystem.playLaser();
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) { return (p.lbEnergy || 0) >= 55 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 40; },
    });

    // Tụ quang: hạt hút về nòng
    K.effects.lbCharge = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, n = lbNozzle(p), k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.ring(n.x, n.y, 8 + (1 - k) * 34 * (0.5 + f.k), LB_COLOR, 3, 1 - k, 14);
            EvoA.bloom(n.x, n.y, 26 * (1 - k) + 6, '255,92,224', 0.7 * (1 - k));
            ctx.restore();
        },
    };
    // NHẬT THỰC: vòng sáng bám địch
    K.effects.lbEclipse = {
        update(f, p) {
            const e = K.enemy(p);
            if (!e || p.hp <= 0) { f.life = Math.min(f.life, 12); return; }
            const age = f.maxLife - f.life;
            f.x += Math.max(-1.7, Math.min(1.7, EvoA.cx(e) - f.x));
            f.y = EvoA.cy(e);
            if (age < LB_ULT_WARN || f.life < 12 || f.done) return;
            const inside = Math.abs(EvoA.cx(e) - f.x) <= f.r + e.w * 0.25;
            if (inside) { f.inT++; f.r = Math.min(58, f.r + 0.12); } else { f.inT = 0; f.r = Math.max(30, f.r - 0.2); }
            if ((age - LB_ULT_WARN) % LB_ULT_EVERY === 0 && inside && e.hp > 0) {
                EvoA.hit(p, e, e.maxHp * 0.035, 0, { isPiercing: true, isDot: true });
                spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#fff1a8', 4);
                EvoSystem.gain(p, 'beam', 0);
            }
            if (inside && f.inT >= 60 && e.hp > 0 && e.hp / e.maxHp <= 0.2) {
                f.done = 1;
                addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -30 : e.h + 34), 'NHẬT THỰC TOÀN PHẦN!', '#fff1a8', 18);
                EvoA.hit(p, e, 0.01, 0.2);
                f.life = Math.min(f.life, 30);
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, W = canvas.width, H = canvas.height;
            const a = EvoA.cine(age, f.maxLife, 16, 20), warn = age < LB_ULT_WARN, t = age / 60;
            ctx.save();
            // sân tối, chừa vòng sáng
            ctx.fillStyle = `rgba(6,2,14,${0.55 * a})`;
            ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(f.x, f.y, f.r + 18, 0, Math.PI * 2, true); ctx.fill('evenodd');
            // nhật hoa ở mép phía người tung
            const ey = p.id === 1 ? H + 30 : -30;
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(W / 2, ey, 150, '255,200,120', 0.35 * a);
            ctx.globalAlpha = a;
            ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.arc(W / 2, ey, 70, 0, Math.PI * 2); ctx.fill();
            EvoA.ring(W / 2, ey, 72, '#ffd27a', 3, a, 22);
            for (let i = 0; i < 16; i++) {
                const ang = i / 16 * Math.PI * 2 + t * 0.4, r0 = 76, r1 = 92 + 10 * Math.sin(t * 3 + i);
                ctx.strokeStyle = 'rgba(255,214,140,0.5)'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(ang) * r0, ey + Math.sin(ang) * r0); ctx.lineTo(W / 2 + Math.cos(ang) * r1, ey + Math.sin(ang) * r1); ctx.stroke();
            }
            // cột sáng từ trời rọi xuống vòng
            if (!warn) {
                const g = ctx.createLinearGradient(f.x - f.r, 0, f.x + f.r, 0);
                g.addColorStop(0, 'rgba(255,200,120,0)'); g.addColorStop(0.5, `rgba(255,240,200,${0.22 * a})`); g.addColorStop(1, 'rgba(255,200,120,0)');
                ctx.fillStyle = g; ctx.fillRect(f.x - f.r, 0, f.r * 2, H);
                EvoA.bloom(f.x, f.y, f.r * 1.3, '255,230,170', 0.5 * a);
            }
            ctx.globalCompositeOperation = 'source-over';
            // vòng: cảnh báo co lại -> vòng lửa nhật hoa
            if (warn) EvoA.warnCircle(f.x, f.y, f.r, age / LB_ULT_WARN, age > LB_ULT_WARN - 10, '#ffd27a', age);
            else {
                EvoA.ring(f.x, f.y, f.r, '#fff1a8', 4, a, 18);
                EvoA.ring(f.x, f.y, f.r + 6 + 3 * Math.sin(t * 9), '#ff5ce0', 2, 0.7 * a, 10);
                if (f.inT > 0) { // vòng đếm 1s kết liễu
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.globalAlpha = a;
                    ctx.beginPath(); ctx.arc(f.x, f.y, f.r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.inT / 60)); ctx.stroke();
                }
            }
            EvoScene.text('NHẬT THỰC', 64, p.id === 1 ? H - 26 : 26, 13, '#ffd27a', a);
            ctx.restore();
        },
    };
    EvoFx.body('lazer_beam', {
        over(p) {
            if (!K.has(p, 3) || p.lbPhase !== 3 || Math.abs(p.lbTilt || 0) < 0.05) return;
            const n = lbNozzle(p);
            EvoA.ring(n.x, n.y, 9, '#ffe6fb', 1.5, 0.8, 8);
        },
    });
})();

EvoFx.theme('lazer_beam', {
    c1: '#ff2bd6', c2: '#ffd27a', dark: '#12030f', slogan: 'Mặt trời tắt — chỉ còn vòng sáng của ta',
    sfx: [[0, 1760, 'sine', 0.2, 0.06], [80, 1320, 'sine', 0.25, 0.06], [200, 220, 'sawtooth', 0.5, 0.1], [380, 110, 'sine', 0.6, 0.12]],
    icon(g, mode) {
        if (mode === 'ult') { // nhật thực: đĩa đen + vành sáng
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
            g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(1.5, -1, 8, 0, Math.PI * 2); g.fill(); g.restore();
            g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); g.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); g.stroke(); }
        } else { // cầu sáng nén
            g.beginPath(); g.arc(0, -2, 6, 0, Math.PI * 2); g.fill();
            g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -2, 11, 4, 0.5, 0, Math.PI * 2); g.stroke();
            g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 14); g.stroke();
        }
    },
});
