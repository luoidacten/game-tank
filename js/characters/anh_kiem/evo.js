// ==========================================
// ẢNH KIẾM (anh_kiem) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐOẠT ĐẠN: tích tối đa 2 lớp Đoạt Kiếm. Đoạt Kiếm thành công -> CƯỚP phát bắn của địch:
//   phát kế tiếp của bạn bắn trả lại chính viên đó (giữ hình dạng / dame / nổ). Cướp tia -> kiếm khí lớn 1.5 dame.
// Evo 4 TĨNH TÂM (Skill, CD 12s): tra kiếm 1s (đứng yên) — mọi đòn nhắm vào bạn bị chém tan (tối đa 5).
//   Hết 1s -> NHẤT THIỂM: lướt tức thời tới trục X của địch, chém kiếm khí 0.6 + 0.3 × số đòn chém tan, địch Câm Lặng 0.5s.
// Nộ: +12 mỗi Đoạt Kiếm, +3 mỗi đòn trúng, +4 mỗi đòn chém tan.
// Tuyệt Kỹ THIÊN ẢNH TRẢM: thế giới hoá mực, địch bị trói; 7 bóng kiếm lướt chéo qua địch thành hình ngôi sao,
//   khựng lặng -> tra kiếm "CẠCH" -> mọi vệt chém nổ cùng lúc: 4% Max HP mỗi vệt + Câm Lặng 1s; địch ≤ 20% -> NHẤT THIỂM (kết liễu).
// ==========================================
const AK_STANCE_T = 60, AK_ULT_T = 160;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;

    // ---------- Evo 3: Đoạt Đạn ----------
    AkEvo.onCounter = function (p, e, stolen) {
        if (!K.has(p, 3)) return;
        p.akStolen = stolen && stolen.dmg !== undefined
            ? Object.assign({}, stolen, { akSteal: 1, dmg: Math.max(stolen.dmg, p.damage) * (K.combo(p, '3+4') ? 1.5 : 1) })
            : { akSteal: 1, w: 10, h: 32, dmg: p.damage * 1.5, color: '#fbbf24', isPiercing: true };
        if (K.combo(p, '1+3')) p.akDashCD = 0;
        if (K.combo(p, '2+3')) e.silenceTimer = (e.silenceTimer || 0) + 30;
        addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? p.h + 16 : -10), '↩ ĐOẠT ĐẠN', '#fbbf24', 12);
    };
    AkEvo.nextShot = function (p) {
        if (!p.akStolen) return null;
        const s = p.akStolen; p.akStolen = null;
        return s;
    };
    // ---------- Evo 4: Tĩnh Tâm -> Nhất Thiểm ----------
    AkEvo.onStanceEnd = function (p) {
        const e = K.enemy(p), n = p.akStanceN || 0;
        if (!e || e.hp <= 0 || gameState.phase !== 'playing') return;
        const x0 = EvoA.cx(p);
        p.x = Math.max(0, Math.min(canvas.width - p.w, EvoA.cx(e) - p.w / 2));
        p.akTrail = [Math.round(x0 - p.w / 2), Math.round((x0 + p.x) / 2 - p.w / 2)];
        const dir = K.dir(p), w = 14, h = 40;
        spawnBullet(p, {
            x: EvoA.cx(p) - w / 2, y: dir < 0 ? p.y - h : p.y + p.h, w, h, vx: 0, vy: dir * C.bulletSpeed * 2.4,
            dmg: p.damage * (0.6 + 0.3 * n), hook: 'anh_kiem', akCounter: 1, isPiercing: true,
        });
        e.silenceTimer = Math.max(e.silenceTimer || 0, K.combo(p, '2+4') ? 120 : 30);
        if (K.combo(p, '1+4')) { p.akHaste = AK_HASTE; p.akDashCD = 0; }
        p.akFlash = 24; p.akFlashX = Math.round(EvoA.cx(e));
        addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 26), '⚡ NHẤT THIỂM' + (n ? ' ×' + n : ''), '#f43f5e', 15);
        triggerScreenShake(6, 10);
        EvoA.sfx('playExplosion');
    };

    K.register('anh_kiem', {
        balance: { '1+3': {}, '1+4': {}, '2+3': {}, '2+4': {}, '3+4': {}, '1+2+3+4': {} },
        setup(p) { Object.assign(p.evoPilot, { ult: 0 }); },
        update(p) {
            // Tĩnh Tâm: chém tan đạn địch bay sát xe
            if (p.akStance > 0) {
                const e = K.enemy(p);
                if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
                    const b = e.bullets[i];
                    if (!b || b.isRaycast || b.isLaser) continue;
                    const bx = b.x + (b.w || 0) / 2, by = b.y + (b.h || 0) / 2;
                    if (Math.abs(bx - EvoA.cx(p)) < p.w && Math.abs(by - EvoA.cy(p)) < 46) {
                        e.bullets.splice(i, 1);
                        p.akStanceN = Math.min(5, (p.akStanceN || 0) + 1);
                        if (K.combo(p, '3+4') && !p.akStolen) AkEvo.onCounter(p, e, { w: b.w, h: b.h, dmg: b.dmg, color: b.color });
                        spawnSparkParticles(bx, by, '#ffffff', 8);
                        EvoSystem.gain(p, 'block', 4);
                    }
                }
            }
        },
        skill(p) {
            if (p.akStance > 0) return false;
            p.akStance = AK_STANCE_T; p.akStanceN = 0; p.akWind = 0;
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -18 : p.h + 22), '☯ TĨNH TÂM', '#e2e8f0', 13);
            EvoA.sfx('playPowerup');
        },
        ultimate(p) {
            const big = K.combo(p, '1+2+3+4'), T = AK_ULT_T + (big ? 20 : 0);
            EvoA.budget(p, 0.6); EvoA.cap(p, T);
            K.fx(p, 'akUlt', T, { n: big ? 9 : 7, cuts: [], seed: (p.akTick || 0) % 97, boom: 0 });
            p.akStance = 0;
            triggerScreenShake(3, 8);
        },
        bot(p, e, aligned, inp, t) {
            // Bot: thấy đạn sắp trúng -> đổi hướng nhanh để Lướt Ảnh
            if (p.akDashCD > 0 || p.akDashT > 0 || t % 4) return;
            const near = (e.bullets || []).some(b => Math.abs(b.x + (b.w || 0) / 2 - EvoA.cx(p)) < 22 && Math.abs(b.y - EvoA.cy(p)) < 90);
            if (near) { const d = EvoA.cx(p) < canvas.width / 2 ? 1 : -1; inp.l = d < 0; inp.r = d > 0; p.akRelL = p.akRelR = p.akTick; }
        },
        botSkill(p, e) { return (e.bullets || []).some(b => Math.abs(b.x - EvoA.cx(p)) < 40 && Math.abs(b.y - EvoA.cy(p)) < 140); },
    });

    // ---------- Tuyệt Kỹ THIÊN ẢNH TRẢM ----------
    EvoBodyKit.effects.akUlt = {
        update(f, p) {
            const age = f.maxLife - f.life, e = K.enemy(p), sheathe = f.maxLife - 40;
            if (!e) return;
            if (age < sheathe) { // địch bị trói + câm trong lúc chém
                e.rootTimer = Math.max(e.rootTimer || 0, 4); e.silenceTimer = Math.max(e.silenceTimer || 0, 4);
            }
            const step = 9, start = 16;
            if (age >= start && (age - start) % step === 0 && f.cuts.length < f.n) {
                const i = f.cuts.length, ang = (i * Math.PI * 4 / f.n) + EvoA.R(f.seed, i) * 0.3; // hình ngôi sao
                f.cuts.push([Math.round(EvoA.cx(e)), Math.round(EvoA.cy(e)), +ang.toFixed(3), age]);
                EvoA.sfx('playShoot');
                triggerScreenShake(2, 4);
            }
            if (age === sheathe) {
                f.boom = age;
                const pct = 0.04 * f.cuts.length;
                if (e.hp > 0) {
                    if (e.hp / e.maxHp <= 0.2) addFloatingText(EvoA.cx(e), EvoA.cy(e) + (e.id === 1 ? -30 : 36), 'NHẤT THIỂM!', '#f43f5e', 20);
                    EvoA.hit(p, e, e.maxHp * pct, 0.2, { isPiercing: true, unavoidable: true });
                    e.silenceTimer = Math.max(e.silenceTimer || 0, 60);
                }
                f.cuts.forEach(c => explosions.push(new Explosion(c[0], c[1], 36, 'rgba(244,63,94,', 0, p)));
                triggerScreenShake(14, 20);
                EvoA.sfx('playExplosion');
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const W = canvas.width, H = canvas.height, sheathe = f.maxLife - 40;
            ctx.save();
            // thế giới hoá mực
            EvoA.dim(0.62 * a, '6,6,10');
            ctx.globalAlpha = a;
            // vệt mực đỏ ngang trời
            for (let i = 0; i < 5; i++) {
                const y = H * (0.2 + 0.15 * i) + Math.sin(age * 0.03 + i) * 6;
                ctx.fillStyle = `rgba(127,29,29,${0.12 + 0.05 * (i % 2)})`;
                ctx.fillRect(0, y, W, 2 + (i % 3));
            }
            // các nhát chém
            const L = 120;
            f.cuts.forEach((c, i) => {
                const [x, y, ang, t0] = c, k = Math.min(1, (age - t0) / 6);
                const dx = Math.cos(ang) * L, dy = Math.sin(ang) * L * 0.75;
                const blown = f.boom && age >= f.boom, bk = blown ? Math.min(1, (age - f.boom) / 24) : 0;
                ctx.globalCompositeOperation = 'lighter';
                ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = blown ? 30 : 12;
                ctx.strokeStyle = blown ? `rgba(244,63,94,${1 - bk})` : 'rgba(255,255,255,0.9)';
                ctx.lineWidth = blown ? 10 * (1 - bk) + 2 : (age - t0 < 6 ? 4 : 1.4);
                ctx.beginPath(); ctx.moveTo(x - dx * k, y - dy * k); ctx.lineTo(x + dx * k, y + dy * k); ctx.stroke();
                if (!blown && age - t0 < 10) { // bóng kiếm lướt qua
                    const q = (age - t0) / 10;
                    ctx.fillStyle = `rgba(253,164,175,${0.6 * (1 - q)})`;
                    ctx.fillRect(x - dx + 2 * dx * q - 9, y - dy + 2 * dy * q - 9, 18, 18);
                }
                ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
                // giọt mực đỏ rơi
                if (!blown) { ctx.fillStyle = 'rgba(190,18,60,0.6)'; ctx.beginPath(); ctx.arc(x + dx * 0.4, y + dy * 0.4 + (age - t0) * 0.15, 1.6, 0, Math.PI * 2); ctx.fill(); }
            });
            // khựng lặng trước khi tra kiếm
            if (!f.boom && age > sheathe - 26) {
                const q = (age - (sheathe - 26)) / 26;
                ctx.fillStyle = `rgba(0,0,0,${0.3 * q})`; ctx.fillRect(0, 0, W, H);
                ctx.font = 'bold 13px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(226,232,240,${q})`;
                ctx.fillText('· · ·', W / 2, H / 2);
            }
            // CẠCH + chớp
            if (f.boom && age - f.boom < 30) {
                const q = (age - f.boom) / 30;
                ctx.fillStyle = `rgba(255,241,242,${0.55 * (1 - q)})`; ctx.fillRect(0, 0, W, H);
                ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + q * 0.3, 1 + q * 0.3);
                ctx.font = '900 42px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 24; ctx.fillStyle = `rgba(244,63,94,${1 - q})`;
                ctx.fillText('TRẢM', 0, 0);
                ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(255,255,255,${1 - q})`; ctx.strokeText('TRẢM', 0, 0);
                ctx.restore();
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('anh_kiem', {
    c1: '#f43f5e', c2: '#e2e8f0', dark: '#0b0f17', slogan: 'Rút kiếm trước — địch không kịp bắn',
    sfx: [[0, 1400, 'triangle', 0.25, 0.04], [120, 220, 'sawtooth', 0.35, 0.1], [520, 2200, 'sine', 0.18, 0.05], [900, 80, 'square', 0.45, 0.14]],
    icon(g, mode) {
        g.lineWidth = 2;
        if (mode === 'ult') { // ngôi sao chém
            for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(-Math.cos(a) * 12, -Math.sin(a) * 12); g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); g.stroke(); }
        } else { // kiếm tra vỏ
            g.beginPath(); g.moveTo(-10, 10); g.lineTo(10, -10); g.stroke();
            g.lineWidth = 3.5; g.beginPath(); g.moveTo(-10, 10); g.lineTo(-4, 4); g.stroke();
            g.beginPath(); g.arc(-4, 4, 3, 0, Math.PI * 2); g.fill();
        }
    },
});
