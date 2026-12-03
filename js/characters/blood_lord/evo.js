// ==========================================
// Huyết Ma (blood_lord) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 HIẾN HUYẾT (buff giá máu): mỗi lần trả máu cho Huyết Phá / Huyết Tiễn -> +30% Bể Máu (của tối đa) —
//   máu đã hiến thành nhiên liệu cho Huyết Cầu. 1+3 Đào Thoát: Bể ≥ 50% thì Bể Máu trả thay HP.
// Evo 4 RÚT HUYẾT NGAY (CD 14s, cần Bể ≥ 1): chuyển NGAY toàn bộ Bể Máu thành HP (tỉ lệ Bể/HP như cũ),
//   không cần 8s yên ổn.  Nộ: +10 mỗi 1 HP hút được (+1 mỗi 0.1), +0.5/s, +6/HP mất.
// Tuyệt Kỹ HUYẾT NGUYỆT 5s: trăng máu ở mép màn, giọt máu bay ngược lên trời; Bể Máu KHÔNG TRẦN & tích x2,
//   mỗi 0.5s địch rỉ 4% Max HP (hút máu như thường). Hết trăng -> Huyết Cầu khổng lồ MIỄN PHÍ (theo Bể Máu).
//   Kết liễu: Huyết Cầu trúng địch ≤ 25%. Trần 60% Max HP địch. 2+4: mở Bóng Ma Màn Đêm sau đó. 1234: 7s.
// Thực thể: BdOrb (đã có trong NET_CLASSES) + EvoPilotFx kind bd*; trạng thái thuần p.evoPilot / orb.bdUlt.
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const moonOn = p => !!(p && p.evoPilot && p.evoPilot.moon > 0);
    // Huyết Nguyệt: Bể Máu không trần, tích x2
    const poolMax = bdPoolMax, gainMul = bdGainMult;
    bdPoolMax = function (p) { return poolMax(p) * (moonOn(p) ? 4 : 1); };
    bdGainMult = function (p) { return gainMul(p) * (moonOn(p) ? 2 : 1); };
    // Hiến Huyết
    const pay = bdPayHp;
    bdPayHp = function (p) {
        if (!p.evoPilot || !K.has(p, 3)) return pay.apply(this, arguments);
        const max = poolMax(p);
        if (K.combo(p, '1+3') && (p.bdPool || 0) >= max * 0.5) {
            p.bdPool -= bdHpCost(p) * bdRatio(p);
            p.bdCalm = 0;
            addFloatingText(p.x + p.w / 2, p.y - 4, 'BỂ MÁU TRẢ 🩸', BD_VIOLET, 10);
        } else pay.apply(this, arguments);
        p.bdPool = Math.min(bdPoolMax(p), (p.bdPool || 0) + max * 0.3);
        K.fx(p, 'bdOffer', 30, {});
        addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? -34 : p.h + 38), 'HIẾN HUYẾT +30% 🩸', '#ff7a93', 11);
    };
    // Nộ theo máu hút
    const leech = bdLeech;
    bdLeech = function (p, d, extra) {
        const hp = p && p.hp;
        const r = leech.apply(this, arguments);
        if (p && p.evoPilot && p.hp > hp) EvoSystem.gain(p, 'leech', (p.hp - hp) * 10);
        return r;
    };

    function bigOrb(p) {
        const cx = p.x + p.w / 2, max = poolMax(p), X = p.bdPool || 0, frac = Math.min(1.6, X / max);
        p.bdPool = Math.min(max, Math.max(0, X - max));
        const pw = bdPow(p), r = 10 + frac * 10;
        const dmg = (0.4 + 0.9 * frac) * pw, exDmg = (0.3 + 0.6 * frac) * pw, exR = 50 + 45 * frac;
        const sy = p.id === 1 ? p.y - r : p.y + p.h + r;
        const o = new BdOrb(p, cx, sy, bdDir(p) * 5, r, dmg, exDmg, exR, true);
        o.bdUlt = 1;
        bodyEffects.push(o);
        addFloatingText(cx, p.y + (p.id === 1 ? -20 : p.h + 24), 'HUYẾT CẦU NGUYỆT!! 🔴', '#ff4d6d', 15);
        if (K.combo(p, '2+4')) { p.bdNight = true; addFloatingText(cx, p.y + (p.id === 1 ? -36 : p.h + 40), 'BÓNG MA MÀN ĐÊM 🦇', BD_VIOLET, 11); }
        triggerScreenShake(6, 10);
        bdSfx('playPowerup');
    }

    K.register('blood_lord', {
        balance: { // docs/evo-pilot/blood_lord.md
            '1+3': { hp: 0.7, damage: 0.9 },
            '1+4': { hp: 0.6, damage: 0.75 },
            '2+3': { hp: 0.75, damage: 0.9 },
            '2+4': { hp: 0.75, damage: 0.85 },
            '3+4': { hp: 0.6, damage: 0.75 },
            '1+2+3+4': { hp: 0.2, damage: 0.3, taken: 1.6 },
        },
        setup(p) { Object.assign(p.evoPilot, { moon: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.moon > 0) {
                d.moon--;
                if (d.moon % 30 === 0 && e && e.hp > 0 && d.moon > 0) {
                    const got = EvoA.hit(p, e, e.maxHp * 0.04, 0, { isPiercing: true, isDot: true });
                    if (got > 0) { bdLeech(p, got); spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), BD_RED, 5); }
                }
                if (d.moon === 0) { bigOrb(p); if (p.bdPool > poolMax(p)) p.bdPool = poolMax(p); }
            } else if ((p.bdPool || 0) > poolMax(p)) p.bdPool = poolMax(p);
            // Huyết Cầu Nguyệt trúng địch ≤ 25% -> kết liễu
            if (e && e.hp > 0) for (const o of bodyEffects) {
                if (!(o instanceof BdOrb) || !o.bdUlt || o.owner !== p || o.bdDone || !o.hits.includes(e)) continue;
                o.bdDone = 1;
                if (e.hp / e.maxHp <= 0.25) {
                    addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -30 : e.h + 34), 'HUYẾT NGUYỆT TẬN!', '#ff1f4b', 19);
                    EvoA.hit(p, e, 0.01, 0.25);
                }
            }
        },
        skill(p) {
            const pool = p.bdPool || 0;
            if (pool < 1 || p.hp >= p.maxHp || p.bdMode !== 'idle') return false;
            const ratio = bdRatio(p), need = (p.maxHp - p.hp) * ratio, use = Math.min(pool, need);
            p.bdPool = pool - use;
            bdHeal(p, use / ratio, 'RÚT HUYẾT 🩸');
            K.fx(p, 'bdDrain', 36, {});
            bdSfx('playPowerup');
        },
        ultimate(p) {
            const d = p.evoPilot;
            if (p.bdMode !== 'idle') return false;
            EvoA.budget(p, 0.6);
            d.moon = K.combo(p, '1+2+3+4') ? 420 : 300;
            EvoA.cap(p, d.moon + 150);
            K.fx(p, 'bdMoon', d.moon + 20, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(4, 10);
            bdSfx('playPowerup');
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) { return (p.bdPool || 0) >= 2 && p.hp < p.maxHp * 0.6; },
    });

    // ---------- Hình ảnh ----------
    K.effects.bdOffer = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 6; i++) {
                const a = i / 6 * Math.PI * 2 + k * 3, r = (1 - k) * 34 + 6;
                ctx.fillStyle = BD_RED; ctx.globalAlpha = 1 - k;
                ctx.beginPath(); ctx.arc(EvoA.cx(p) + Math.cos(a) * r, EvoA.cy(p) + Math.sin(a) * r, 3, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    K.effects.bdDrain = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(EvoA.cx(p), EvoA.cy(p), p.w * (1.4 - k * 0.6), '255,31,75', 0.6 * (1 - k));
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), p.w * (1.5 - k), '#ff7a93', 3, 1 - k, 14);
            ctx.restore();
        },
    };
    K.effects.bdMoon = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24), t = age / 60;
            const W = canvas.width, H = canvas.height, my = p.id === 1 ? H - 40 : 40, mx = W - 70;
            ctx.save();
            ctx.fillStyle = `rgba(90,0,18,${0.28 * a})`; ctx.fillRect(0, 0, W, H);
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(mx, my, 120, '255,31,75', 0.45 * a);
            ctx.globalCompositeOperation = 'source-over';
            const g = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 44);
            g.addColorStop(0, `rgba(255,120,120,${a})`); g.addColorStop(0.6, `rgba(200,20,40,${a})`); g.addColorStop(1, `rgba(90,0,18,${a})`);
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 44, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = `rgba(60,0,10,${0.35 * a})`;
            for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(mx - 18 + i * 11, my - 10 + (i % 2) * 18, 5 + i, 0, Math.PI * 2); ctx.fill(); }
            // giọt máu bay ngược lên trời (tất định)
            ctx.fillStyle = BD_RED;
            const n = EvoA.low() ? 14 : 30;
            for (let i = 0; i < n; i++) {
                const x = EvoA.R(f.seed, i) * W, sp = 1.5 + EvoA.R(f.seed, i + 50) * 2.5;
                let y = (EvoA.R(f.seed, i + 99) * H - age * sp * 2) % H; if (y < 0) y += H;
                ctx.globalAlpha = 0.6 * a;
                ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + 3, y + 1, x, y + 3); ctx.quadraticCurveTo(x - 3, y + 1, x, y - 6); ctx.fill();
            }
            // Bể Máu đang dâng quanh xe
            ctx.globalAlpha = a;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), p.w * 0.8 + 3 * Math.sin(t * 8), BD_RED, 2.5, a, 14);
            EvoScene.text('HUYẾT NGUYỆT', mx, my + (p.id === 1 ? -56 : 58), 12, '#ff7a93', a);
            ctx.restore();
        },
    };
})();

EvoFx.theme('blood_lord', {
    c1: '#ff1f4b', c2: '#b14dff', dark: '#1a0006', slogan: 'Trăng nhuộm máu — mọi giọt máu thuộc về ta',
    sfx: [[0, 196, 'sawtooth', 0.5, 0.1], [60, 98, 'sine', 0.6, 0.14], [300, 1175, 'sine', 0.3, 0.05], [420, 880, 'sine', 0.4, 0.05]],
    icon(g, mode) {
        if (mode === 'ult') { // trăng máu + giọt
            g.beginPath(); g.arc(0, -2, 10, 0, Math.PI * 2); g.fill();
            g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(5, -5, 8, 0, Math.PI * 2); g.fill(); g.restore();
            g.beginPath(); g.moveTo(6, 4); g.quadraticCurveTo(11, 11, 6, 13); g.quadraticCurveTo(1, 11, 6, 4); g.fill();
        } else { // giọt máu + mũi tên lên (rút)
            g.beginPath(); g.moveTo(0, -11); g.quadraticCurveTo(9, 2, 0, 9); g.quadraticCurveTo(-9, 2, 0, -11); g.fill();
            g.lineWidth = 2; g.beginPath(); g.moveTo(11, 10); g.lineTo(11, -4); g.moveTo(7, 0); g.lineTo(11, -5); g.lineTo(15, 0); g.stroke();
        }
    },
});
