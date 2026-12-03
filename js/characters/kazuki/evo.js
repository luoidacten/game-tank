// ==========================================
// Kazuki (kazuki) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TÀN ẢNH KIẾM (buff Kiếm Thế Quyết): mỗi Kiếm Thế Quyết -> 0.5s sau 1 Hư Ảnh tím TỰ LẶP LẠI đúng
//   đòn đó với 50% dame (1+3 Vô Niệm: 70%), không tốn Ý Niệm, không cộng Kiếm Ý.
//   AA lốc kiếm nhỏ | AB đâm cột có cảnh báo | BA chữ X | BB nhát xuyên phá (Hư Ảnh lao, bản thể đứng yên).
// Evo 4 NHẤT NIỆM (CD 12s): tung NGAY 1 Kiếm Thế Quyết không cần 2 nhịp, không tốn Ý Niệm, chọn theo
//   hướng giữ: ← AA, → BA, không giữ AB, giữ cả 2 BB.  Nộ: +6 mỗi Kiếm Thế Quyết, +15 mỗi Nghịch Trảm đỡ trúng.
// Tuyệt Kỹ VÔ TƯỚNG KIẾM VỰC (cần Kiếm Ý ≥ 5, tiêu 5): mực tàu loang trên sân, bản thể + 2 Hư Ảnh tung liền
//   cả 4 thế AA -> AB -> BA -> BB trong 2s; nét kiếm vẽ chữ "無". Kết liễu: kết thúc mà địch ≤ 25%.
//   Trần 60% Max HP địch. 2+4: 3 Hư Ảnh. 1234: sau Tuyệt Kỹ Nghịch Trảm hồi xong ngay.
// Thực thể: KazTornado (đã có trong NET_CLASSES), HitscanWarning, đạn hook 'kazuki' + EvoPilotFx kind kz*.
// ==========================================
const KZ_ULT_BEATS = [10, 40, 70, 100], KZ_ULT_LIFE = 150;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    // 1 thế kiếm tại cột x (dùng cho Hư Ảnh & Tuyệt Kỹ). k = hệ số dame
    function formAt(p, combo, x, k, col) {
        const dir = kzDir(p), e = kzEnemy(p), y0 = dir < 0 ? p.y - 14 : p.y + p.h;
        if (combo === 'AA') {
            const laneY = e ? e.y + e.h / 2 : (dir < 0 ? 40 : canvas.height - 40);
            const t = new KazTornado(p, x, EvoA.cy(p) + dir * 20, 16, laneY);
            t.dmg *= k; t.hitsLeft = 3; bodyEffects.push(t);
        } else if (combo === 'AB') {
            K.ray(p, 16, 1.5 * p.damage * k, 20, col || KZ_VIOLET, 0, false, x);
        } else if (combo === 'BA') {
            spawnBullet(p, { x: x - 20, y: dir < 0 ? p.y - 40 : p.y + p.h, w: 40, h: 40, vx: 0, vy: dir * 8, dmg: 1.8 * p.damage * k, hook: 'kazuki', kz: 'X' });
        } else {
            spawnBullet(p, { x: x - 26, y: y0, w: 52, h: 18, vx: 0, vy: dir * 11, dmg: 1.6 * p.damage * k, hook: 'kazuki', kz: 'B', isPiercing: true });
        }
        K.fx(p, 'kzGhost', 26, { x, combo, col: col || KZ_VIOLET });
    }
    // Tàn Ảnh + Nộ
    const fin = kzFinisher;
    kzFinisher = function (p, combo) {
        const loan = p.kazKY >= 5;
        const r = fin.apply(this, arguments);
        const d = p.evoPilot;
        if (d && !d.inUlt) {
            EvoSystem.gain(p, 'form', 6);
            if (!loan && K.has(p, 3)) d.echo = { combo, t: 30, x: EvoA.cx(p) };
        }
        return r;
    };
    const parry = kzParrySuccess;
    kzParrySuccess = function (p) {
        const r = parry.apply(this, arguments);
        if (p.evoPilot) EvoSystem.gain(p, 'parry', 15);
        return r;
    };

    K.register('kazuki', {
        balance: { // docs/evo-pilot/kazuki.md
            '1+2': { hp: 0.45, damage: 0.5 },
            '1+3': { hp: 0.5, damage: 0.55 },
            '1+4': { hp: 0.35, damage: 0.42 },
            '2+3': { hp: 0.55, damage: 0.6 },
            '2+4': { hp: 0.65, damage: 0.7 },
            '3+4': { hp: 0.55, damage: 0.6 },
            '1+2+3+4': { hp: 0.2, damage: 0.25, taken: 1.8 },
        },
        setup(p) { Object.assign(p.evoPilot, { echo: null, ult: 0, inUlt: 0, ghosts: [], budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.echo && --d.echo.t <= 0) {
                const k = K.combo(p, '1+3') ? 0.7 : 0.5;
                formAt(p, d.echo.combo, d.echo.x + (d.echo.combo === 'AB' ? 0 : 0), k, KZ_VIOLET);
                addFloatingText(d.echo.x, p.y + (p.id === 1 ? -30 : p.h + 34), 'TÀN ẢNH!', KZ_VIOLET, 11);
                d.echo = null;
            }
            if (d.ult > 0) {
                const age = KZ_ULT_LIFE - d.ult;
                d.ult--;
                const beat = KZ_ULT_BEATS.indexOf(age);
                if (beat >= 0) {
                    const combo = ['AA', 'AB', 'BA', 'BB'][beat], cx = EvoA.cx(p);
                    d.inUlt = 1;
                    try {
                        formAt(p, combo, cx, 0.8, beat % 2 ? KZ_B : KZ_A);
                        for (const gx of d.ghosts) formAt(p, combo, Math.max(16, Math.min(canvas.width - 16, cx + gx)), 0.6, KZ_VIOLET);
                    } finally { d.inUlt = 0; }
                    addFloatingText(cx, p.y + (p.id === 1 ? -26 : p.h + 30), KZ_NAMES[combo] + '!', beat % 2 ? KZ_B : KZ_A, 12);
                    triggerScreenShake(3, 5);
                    kzSfx('playShoot');
                }
                if (d.ult === 0) {
                    const e = kzEnemy(p);
                    if (e && kzAlive(e) && e.hp / e.maxHp <= 0.25) {
                        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -30 : e.h + 34), 'VÔ TƯỚNG — 無!', '#f8fafc', 19);
                        fxSlashHit(EvoA.cx(e), EvoA.cy(e), '#f8fafc', 40);
                        EvoA.hit(p, e, 0.01, 0.25);
                    }
                    if (K.combo(p, '1+2+3+4')) p.kazParryCD = 0;
                }
            }
        },
        skill(p) {
            if (p.kazMode !== 'idle' || p.kazStagger > 0 || p.kazParryT > 0) return false;
            const inp = inputs[p.id === 1 ? 'p1' : 'p2'];
            const combo = inp.l && inp.r ? 'BB' : inp.l ? 'AA' : inp.r ? 'BA' : 'AB';
            p.kazMarks = ''; p.kazFree = false; p.kazGCD = 24;
            kzFinisher(p, combo);
            K.fx(p, 'kzFocus', 24, {});
        },
        ultimateReady(p) { return (p.kazKY || 0) >= 5; },
        ultimate(p) {
            const d = p.evoPilot;
            if ((p.kazKY || 0) < 5 || p.kazMode !== 'idle') return false;
            p.kazKY -= 5;
            EvoA.budget(p, 0.6);
            EvoA.cap(p, KZ_ULT_LIFE + 60);
            d.ult = KZ_ULT_LIFE;
            d.ghosts = K.combo(p, '2+4') ? [-60, 60, -120] : [-60, 60];
            p.kazAura = KZ_ULT_LIFE;
            K.fx(p, 'kzDomain', KZ_ULT_LIFE + 20, { seed: (Math.random() * 999) | 0, ghosts: d.ghosts.slice() });
            triggerScreenShake(4, 8);
        },
        // Nhất Niệm: chọn thế theo vị trí địch
        bot(p, e, aligned, inp, t) {
            if (inp.k && !((p.rage || 0) >= 100)) {
                const dx = EvoA.cx(e) - EvoA.cx(p);
                inp.l = false; inp.r = false;
                if (Math.abs(dx) > 40) inp.l = true;
            }
        },
        botSkill(p, e) { return p.kazMode === 'idle' && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50; },
    });

    // ---------- Hình ảnh ----------
    function ghostTank(x, y, w, h, col, a) {
        ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = col; ctx.lineWidth = 2; EvoA.glow(col, 12);
        ctx.strokeRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = EvoFx.rgba(col, 0.25); ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.restore();
    }
    K.effects.kzGhost = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ghostTank(f.x, EvoA.cy(p), p.w, p.h, f.col || KZ_VIOLET, (1 - k) * 0.8);
        },
    };
    K.effects.kzFocus = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 10 + k * 40, KZ_GOLD, 3 * (1 - k) + 1, 1 - k, 14);
        },
    };
    K.effects.kzDomain = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 24);
            const W = canvas.width, H = canvas.height, cy = EvoA.cy(p);
            ctx.save();
            // mực tàu loang
            ctx.fillStyle = `rgba(8,8,12,${0.5 * a})`; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = `rgba(0,0,0,${0.55 * a})`;
            for (let i = 0; i < 9; i++) {
                const x = EvoA.R(f.seed, i) * W, y = EvoA.R(f.seed, i + 30) * H, r = (18 + EvoA.R(f.seed, i + 60) * 40) * Math.min(1, age / 30);
                ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
            }
            // Hư Ảnh đứng cạnh
            for (const gx of f.ghosts || []) ghostTank(EvoA.cx(p) + gx, cy, p.w, p.h, KZ_VIOLET, 0.7 * a);
            // chữ 無 được vẽ dần
            const k = Math.min(1, age / 100), y = p.id === 1 ? H * 0.68 : H * 0.32;
            ctx.globalAlpha = a * (0.25 + 0.6 * k);
            ctx.font = `bold ${Math.round(96 + 20 * k)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f8fafc'; EvoA.glow(KZ_B, 18 * k);
            ctx.fillText('無', W / 2, y);
            ctx.shadowBlur = 0;
            // 2 vệt kiếm cắt chéo
            ctx.globalAlpha = a * k; ctx.strokeStyle = KZ_A; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(W * 0.2, y - 60 * k); ctx.lineTo(W * 0.8, y + 60 * k); ctx.stroke();
            ctx.strokeStyle = KZ_B;
            ctx.beginPath(); ctx.moveTo(W * 0.8, y - 60 * k); ctx.lineTo(W * 0.2, y + 60 * k); ctx.stroke();
            EvoScene.text('VÔ TƯỚNG KIẾM VỰC', 92, p.id === 1 ? H - 26 : 26, 12, '#f8fafc', a);
            ctx.restore();
        },
    };
})();

EvoFx.theme('kazuki', {
    c1: '#22d3ee', c2: '#f472b6', dark: '#05060a', slogan: 'Vô tướng — kiếm ở khắp nơi',
    sfx: [[0, 2093, 'triangle', 0.08, 0.06], [90, 1568, 'triangle', 0.08, 0.06], [180, 2637, 'triangle', 0.1, 0.06], [320, 130, 'sawtooth', 0.45, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // chữ 無
            g.font = 'bold 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('無', 0, 1);
        } else { // 2 kiếm chéo + chấm
            g.lineWidth = 2.5;
            g.beginPath(); g.moveTo(-11, 11); g.lineTo(9, -9); g.moveTo(11, 11); g.lineTo(-9, -9); g.stroke();
            g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.fill();
        }
    },
});
