// ==========================================
// Kiếm Trận (van_kiem) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TÂM KIẾM (buff Kiếm Thế có sẵn): vào Kiếm Thế sau 3s giữ (thay vì 6s; 2+3: 2s); chưa có Evo 2 thì nhả
//   từ Kiếm Thế vẫn phóng 1 Đại Kiếm cỡ nửa (dame x5). 1+3: Mưa Kiếm gọi nhanh gấp đôi khi đang Kiếm Thế.
// Evo 4 VẠN KIẾM QUY NHẤT (CD 12s): mọi kiếm đang treo/bay của bạn hợp thành 1 Đại Kiếm xuyên phóng thẳng,
//   dame x(1 + 0.3/kiếm), tối đa x4. Nộ: +1 mỗi kiếm trúng, +10 mỗi lần vào Kiếm Thế.
// Tuyệt Kỹ KIẾM THẾ VẠN TƯỢNG (4s): Kiếm Thế tối đa không cần giữ, đi lại tự do; kiếm phóng tốc x3 từ 3 cửa
//   trận sau lưng (trái/giữa/phải), kết thúc bằng 1 Đại Kiếm. Trần 60% Max HP địch (EvoA.cap). 1234: 5 cửa.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind vk*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, ULT_T = 240, CYAN = '#67e8f9', GOLD = '#fde68a';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function bigSword(p, mult, wMax, hMax, n) {
        const w = Math.min(wMax, 12 + n * 3), h = Math.min(hMax, 40 + n * 6), dir = K.dir(p);
        let y = p.y + (p.id === 1 ? 20 - h : p.h - 20);
        y = Math.max(4, Math.min(canvas.height - h - 4, y));
        floatingSwords.push(new FloatingSword(EvoA.cx(p) - w / 2, y, w, h, 0, dir * 20, 6, p.damage * mult, true, false, p, true));
    }
    K.register('van_kiem', {
        balance: { // docs/evo-pilot/van_kiem.md
            '1+3': { hp: 1.3, damage: 1.2 },
            '2+3': { hp: 1.5, damage: 1.25 },
            '2+4': { hp: 1.7, damage: 1.3 },
            '3+4': { hp: 1.3, damage: 1.2 },
            '1+2+3+4': { hp: 0.35, damage: 0.5, taken: 1.4 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, budget: undefined, stance: false, cdCut: 0 }); },
        update(p, inp) {
            const d = p.evoPilot;
            // Evo 3: Kiếm Thế sớm
            if (K.has(p, 3) && inp.s && !p.isInSwordStance && !(d.ult > 0)) {
                const need = K.combo(p, '2+3') ? 120 : 180;
                if (p.swordChargeTimer >= need) p.swordChargeTimer = 360;
            }
            if (p.isInSwordStance && !d.stance) { EvoSystem.gain(p, 'stance', 10); K.fx(p, 'vkStance', 30, {}); }
            // nhả từ Kiếm Thế khi chưa có Evo 2 -> Đại Kiếm cỡ nửa
            if (K.has(p, 3) && d.stance && !inp.s && !p.hasUpgrade('evo_vk_2') && !(d.ult > 0)) bigSword(p, 5, 30, 75, p.stanceSwordsAccumulated || 0);
            d.stance = !!p.isInSwordStance;
            if (p.isInSwordStance && K.combo(p, '1+3') && p.hasUpgrade('evo_vk_1')) p.autoSwordTimer++;
            if (d.cdCut && p.skillCd > 0) { p.skillCd = Math.round(p.skillCd * 0.67); d.cdCut = 0; }
            if (d.ult > 0) {
                d.ult--;
                p.swordChargeTimer = 0; p.isInSwordStance = false; p.stanceSwordsAccumulated = 0;
                const age = ULT_T - d.ult, gates = K.combo(p, '1+2+3+4') ? [-80, -40, 0, 40, 80] : [-50, 0, 50];
                if (age % 8 === 0 && d.ult > 20) {
                    const dir = K.dir(p);
                    for (const gx of gates) {
                        const x = Math.max(4, Math.min(canvas.width - 10, EvoA.cx(p) + gx - 3));
                        const y = Math.max(0, Math.min(canvas.height - 20, p.y + (p.id === 1 ? 26 : -26)));
                        floatingSwords.push(new FloatingSword(x, y, 6, 20, 0, dir * 36, 4, p.damage * 0.35, false, false, p));
                    }
                }
                if (d.ult === 10) { bigSword(p, 6, 50, 140, 30); txt(p, 'ĐẠI KIẾM!', GOLD, 15); triggerScreenShake(6, 10); }
            }
        },
        shoot(p) { return p.evoPilot.ult > 0; },
        skill(p) {
            let n = 0;
            for (const s of floatingSwords) if (s.active && s.owner === p && !s.isGreatSword) { s.active = false; n++; }
            for (let i = p.bullets.length - 1; i >= 0; i--) {
                const b = p.bullets[i];
                if (b.isFloatingSwordGraphic && !b.isGreatSword) { p.bullets.splice(i, 1); n++; }
            }
            bigSword(p, Math.min(4, 1 + n * 0.3), 46, 130, n);
            if (K.combo(p, '2+4')) p.evoPilot.cdCut = 1;
            K.fx(p, 'vkMerge', 28, { n });
            txt(p, n ? `QUY NHẤT ×${n}` : 'QUY NHẤT', GOLD, 13);
            if (soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot();
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = ULT_T;
            EvoA.cap(p, ULT_T + 60);
            K.fx(p, 'vkUlt', ULT_T, { gates: K.combo(p, '1+2+3+4') ? 5 : 3 });
            triggerScreenShake(4, 8);
        },
        dealt(p) { EvoSystem.gain(p, 'sword', 1); },
        botSkill(p, e) {
            const n = floatingSwords.filter(s => s.active && s.owner === p).length + p.bullets.filter(b => b.isFloatingSwordGraphic).length;
            return n >= 5 || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 25;
        },
    });

    // ---------- Hình ảnh ----------
    function sigil(x, y, r, rot, col, a) {
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1, 0.45); ctx.rotate(rot);
        EvoA.ring(0, 0, r, col, 2, 1, 10);
        EvoA.ring(0, 0, r * 0.68, col, 1.2, 0.8, 6);
        ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) { // 8 lưỡi kiếm nhỏ quanh trận
            const an = i * Math.PI / 4;
            ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7); ctx.lineTo(Math.cos(an) * r * 1.05, Math.sin(an) * r * 1.05); ctx.stroke();
        }
        ctx.restore();
    }
    EvoBodyKit.effects.vkUlt = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const gy = EvoA.cy(p) + K.dir(p) * 26; // cửa trận ngay trước mũi xe
            ctx.save();
            EvoA.dim(0.3 * a, '2,14,22');
            EvoA.edge(p.id, '103,232,249', 0.35 * a, 110);
            const offs = f.gates === 5 ? [-80, -40, 0, 40, 80] : [-50, 0, 50];
            offs.forEach((o, i) => {
                const x = EvoA.cx(p) + o;
                sigil(x, gy, i === (offs.length >> 1) ? 26 : 19, age * 0.06 * (i % 2 ? -1 : 1), i % 2 ? GOLD : CYAN, a);
                EvoA.bloom(x, gy, 26, '103,232,249', 0.3 * a);
            });
            ctx.restore();
        },
    };
    EvoBodyKit.effects.vkStance = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + k * 40, CYAN, 3 * (1 - k) + 1, 1 - k, 12);
        },
    };
    EvoBodyKit.effects.vkMerge = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, n = Math.min(12, Math.max(4, f.n));
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; EvoA.glow(GOLD, 10);
            for (let i = 0; i < n; i++) { // kiếm tụ về tâm
                const an = i / n * Math.PI * 2, r = 60 * (1 - k) + 6;
                const x = EvoA.cx(p) + Math.cos(an) * r, y = EvoA.cy(p) + Math.sin(an) * r * 0.6;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(an) * 10, y - Math.sin(an) * 6); ctx.stroke();
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('van_kiem', {
    c1: '#67e8f9', c2: '#fde68a', dark: '#031218', slogan: 'Vạn kiếm quy tông — trận mở ba cửa',
    sfx: [[0, 330, 'triangle', 0.25, 0.1], [90, 660, 'triangle', 0.2, 0.08], [180, 1320, 'sine', 0.25, 0.06], [400, 90, 'sawtooth', 0.4, 0.14]],
    icon(g, mode) {
        if (mode === 'ult') { // 3 cửa trận + kiếm
            g.lineWidth = 1.4;
            for (const x of [-8, 0, 8]) { g.beginPath(); g.ellipse(x, 7, 4, 1.8, 0, 0, Math.PI * 2); g.stroke(); g.fillRect(x - 0.8, -9, 1.6, 14); }
        } else { // nhiều kiếm hợp thành 1
            g.beginPath(); g.moveTo(0, -12); g.lineTo(4, -5); g.lineTo(2.5, 9); g.lineTo(-2.5, 9); g.lineTo(-4, -5); g.closePath(); g.fill();
            g.fillRect(-7, 9, 14, 2);
            g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 11, -8); g.lineTo(s * 6, -2); g.stroke(); }
        }
    },
});
