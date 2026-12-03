// ==========================================
// Chrono & Neo (chrononeo) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 DƯ ÂM THỜI ĐẠI (buff Đổi Thế): đổi thế -> bắn MIỄN PHÍ 1 loạt của thế vừa rời
//   (rời Chrono: 1 viên đồng x1.5 xuyên + Xé Giáp; rời Neo: 3 viên quạt) và hồi đổi thế -1.5s.
//   1+3 Bước Thời Gian: đổi thế còn nạp +2 đạn vào băng mới.
// Evo 4 SONG THỜI ĐẠI (CD 14s): 3s CẢ HAI thế cùng lúc — mỗi phát Chrono kèm 2 viên Neo, mỗi loạt Neo kèm
//   1 viên đồng (không tốn đạn thêm). 1234: 5s.  Nộ: +8 mỗi Thời Khắc, +6 mỗi lần đổi thế, +0.5/s, +6/HP mất.
// Tuyệt Kỹ HỘI TỤ THỜI KHÔNG: radar Chrono xả nguyên băng đầy đạn tự tìm (2+4: +3 viên) + Mưa Đạn Neo +
//   Ảnh Chiếu bất tử 5s tự bắn, cùng lúc. Trần 60% Max HP địch trong 5s.
// Thực thể dùng lại CnRadar / CnEcho / CnRing (đã có trong NET_CLASSES) + EvoPilotFx kind cn*.
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    let inner = false;
    // ---------- Song Thời Đại: bắn kèm thế còn lại ----------
    const fireC = cnFireChrono, fireN = cnFireNeo;
    cnFireChrono = function (p, scale = 1, from = null) {
        const r = fireC.apply(this, arguments);
        if (!inner && !from && scale === 1 && p.evoPilot && p.evoPilot.dual > 0) {
            inner = true;
            try { fireN(p, 0.9, null, -6); fireN(p, 0.9, null, 6); } finally { inner = false; }
        }
        return r;
    };
    cnFireNeo = function (p, scale = 1, from = null, side = 0) {
        const r = fireN.apply(this, arguments);
        if (!inner && !from && scale === 1 && side < 0 && p.evoPilot && p.evoPilot.dual > 0) {
            inner = true;
            try { fireC(p, 0.8); } finally { inner = false; }
        }
        return r;
    };
    // ---------- Dư Âm Thời Đại + Nộ đổi thế ----------
    const sw = cnSwitch;
    cnSwitch = function (p, inp) {
        const prev = p.cnSt;
        const r = sw.apply(this, arguments);
        if (!p.evoPilot) return r;
        EvoSystem.gain(p, 'switch', 6);
        if (K.has(p, 3)) {
            inner = true;
            try {
                if (prev === 'chrono') fireC(p, 1);
                else for (const s of [-1, 0, 1]) {
                    const m = cnMuzzle(p, s * 5);
                    spawnBullet(p, { x: m.x - 2, y: m.y - 5, w: 4, h: 10, vx: s * 1.6, vy: cnDir(p) * 7.6, dmg: cnDmg(p) * 0.7, hook: 'chrononeo', cnKind: 'neo' });
                }
            } finally { inner = false; }
            p.cnSwCd = Math.max(0, p.cnSwCd - 90);
            if (K.combo(p, '1+3')) p.ammo = Math.min(p.maxAmmo, p.ammo + 2);
            K.fx(p, 'cnEcho3', 26, { from: prev });
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -30 : p.h + 34), prev === 'chrono' ? '⏳ DƯ ÂM ĐỒNG' : '⏳ DƯ ÂM NEO', prev === 'chrono' ? CN_GOLD : CN_CYAN, 12);
        }
        return r;
    };
    const emp = cnEmpower;
    cnEmpower = function (p) {
        const r = emp.apply(this, arguments);
        if (p.evoPilot) EvoSystem.gain(p, 'moment', 8);
        return r;
    };

    K.register('chrononeo', {
        balance: { // docs/evo-pilot/chrononeo.md
            '1+3': { hp: 1.8, damage: 1.4 },
            '1+4': { hp: 1.25, damage: 1.1 },
            '2+3': { hp: 1.1 },
            '2+4': { hp: 1.4, damage: 1.15 },
            '3+4': { hp: 1.2, damage: 1.05 },
            '1+2+3+4': { hp: 0.4, damage: 0.5, taken: 1.4 },
        },
        setup(p) { Object.assign(p.evoPilot, { dual: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.dual > 0) d.dual--;
        },
        skill(p) {
            const d = p.evoPilot;
            d.dual = K.combo(p, '1+2+3+4') ? 300 : 180;
            K.fx(p, 'cnDual', d.dual, {});
            bodyEffects.push(new CnRing(EvoA.cx(p), EvoA.cy(p), p, CN_VIOLET, 70));
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), '⌛ SONG THỜI ĐẠI', '#ffd1f0', 13);
            cnSfx('switch');
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            EvoA.budget(p, 0.6);
            EvoA.cap(p, 320);
            const ammo = p.ammo;
            p.ammo = cnMaxC(p) + (K.combo(p, '2+4') ? 3 : 0);
            cnEmpowerChrono(p);
            p.ammo = ammo;
            cnNeoCone(p);
            bodyEffects.forEach(o => { if (o instanceof CnEcho && o.owner === p) o.active = false; });
            bodyEffects.push(new CnEcho(p, 300));
            K.fx(p, 'cnUlt', 150, {});
            triggerScreenShake(5, 12);
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) { return p.ammo >= 2 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 60; },
    });

    // ---------- Hình ảnh ----------
    function clock(x, y, r, col, ang, a) {
        ctx.save(); ctx.globalAlpha = a;
        EvoA.ring(x, y, r, col, 3, a, 14);
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
            const q = i / 12 * Math.PI * 2, r0 = r * (i % 3 ? 0.86 : 0.76);
            ctx.beginPath(); ctx.moveTo(x + Math.cos(q) * r0, y + Math.sin(q) * r0); ctx.lineTo(x + Math.cos(q) * r * 0.95, y + Math.sin(q) * r * 0.95); ctx.stroke();
        }
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * r * 0.75, y + Math.sin(ang) * r * 0.75); ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang / 12) * r * 0.5, y + Math.sin(ang / 12) * r * 0.5); ctx.stroke();
        ctx.restore();
    }
    // Dư Âm: bóng mờ thế cũ tan ra
    K.effects.cnEcho3 = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, col = f.from === 'chrono' ? CN_GOLD : CN_CYAN;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + k * 30, col, 2.5, 1 - k, 12);
        },
    };
    // Song Thời Đại: 2 kim đồng hồ đồng-bạc quay quanh xe
    K.effects.cnDual = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, t = (f.maxLife - f.life) / 60, a = Math.min(1, f.life / 15);
            if (!p.evoPilot || !(p.evoPilot.dual > 0)) return;
            const x = EvoA.cx(p), y = EvoA.cy(p);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.ring(x, y, p.w * 0.85, CN_GOLD, 2, 0.7 * a, 10);
            EvoA.ring(x, y, p.w * 0.85 + 5, CN_CYAN, 2, 0.7 * a, 10);
            for (const [col, s] of [[CN_GOLD, 1], [CN_CYAN, -1]]) {
                const q = t * 5 * s;
                ctx.fillStyle = col; ctx.globalAlpha = a;
                ctx.beginPath(); ctx.arc(x + Math.cos(q) * p.w * 0.9, y + Math.sin(q) * p.w * 0.9, 3.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    // HỘI TỤ THỜI KHÔNG: 2 mặt đồng hồ đồng-bạc chồng nhau quay ngược chiều ở mép phía người tung
    K.effects.cnUlt = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 30), t = age / 60;
            const W = canvas.width, H = canvas.height, y = p.id === 1 ? H - 170 : 170, cx = 78;
            ctx.save();
            EvoA.dim(0.25 * a, '20,10,4');
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(cx, y, 80, '245,185,66', 0.25 * a);
            clock(cx - 14, y, 38, CN_GOLD, t * 6, a);
            clock(cx + 14, y, 38, '#dfe9ff', -t * 6, a);
            ctx.globalCompositeOperation = 'source-over';
            EvoScene.text('HỘI TỤ THỜI KHÔNG', cx + 10, y + (p.id === 1 ? 52 : -50), 11, '#ffd1f0', a);
            ctx.restore();
        },
    };
})();

EvoFx.theme('chrononeo', {
    c1: '#f5b942', c2: '#22e3ff', dark: '#120c04', slogan: 'Hai thời đại — một dòng chảy hội tụ',
    sfx: [[0, 988, 'triangle', 0.15, 0.08], [150, 1318, 'triangle', 0.15, 0.08], [300, 659, 'sine', 0.3, 0.08], [300, 1976, 'sine', 0.3, 0.05], [520, 110, 'sawtooth', 0.4, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // 2 mặt đồng hồ chồng nhau
            g.lineWidth = 2;
            g.beginPath(); g.arc(-4, 0, 9, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(5, 0, 9, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(-4, 0); g.lineTo(-4, -6); g.moveTo(-4, 0); g.lineTo(0, 2); g.moveTo(5, 0); g.lineTo(5, 6); g.moveTo(5, 0); g.lineTo(1, -2); g.stroke();
        } else { // đạn đồng + 2 đạn neo
            g.beginPath(); g.arc(0, 2, 5, 0, Math.PI * 2); g.fill();
            g.fillRect(-10, -10, 3, 10); g.fillRect(7, -10, 3, 10);
            g.lineWidth = 1.5; g.beginPath(); g.arc(0, 2, 9, 0, Math.PI * 2); g.stroke();
        }
    },
});
