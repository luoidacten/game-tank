// ==========================================
// Mortar (mortar) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 NÃ BỒI: quả cối trúng Hồng Tâm (≤ 18px) -> 0.5s sau rơi bồi 1 quả mini (0.6) cùng chỗ.
//   1+3 Áp Suất Cao: bồi 2 quả.
// Evo 4 BẮN ĐÓN ĐẦU (CD 9s): bắn ngay 1 quả cối (không tốn đạn) vào VỊ TRÍ DỰ ĐOÁN của địch theo vận tốc
//   hiện tại (vòng cảnh báo vẫn hiện). Nộ: +12 mỗi Hồng Tâm, +3 mỗi quả trúng.
// Tuyệt Kỹ CÔNG THÀNH: làn địch chia lưới 9 ô, 3 đợt pháo (mỗi đợt 8 ô rơi lần lượt trái -> phải) trong 3s,
//   chừa 1 ô an toàn (viền xanh). 2+3: quả Nã Bồi để lại Hố Nóng Đỏ. 1234: ô an toàn đổi chỗ 1 lần trước đợt 3.
//   Trần 60% Max HP địch. Kết liễu SẬP THÀNH: pháo Công Thành trúng địch ≤ 15%.
// Thực thể: MrShell / MrCrater (đã có trong NET_CLASSES) + EvoPilotFx kind mr*; trạng thái thuần trên p.evoPilot.
// ==========================================
const MR_SIEGE_WAVES = [0, 66, 132], MR_SIEGE_WARN = 40, MR_SIEGE_STAG = 4;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const cellW = () => canvas.width / 9;
    const cellX = i => (i + 0.5) * cellW();

    // ---------- Nã Bồi + Nộ + kết liễu Công Thành ----------
    const land = MrShell.prototype.land;
    MrShell.prototype.land = function () {
        const p = this.owner, e = mrEnemy(p), d = p && p.evoPilot;
        if (!d || !e) return land.apply(this, arguments);
        const hp0 = e.hp, bull0 = p.mrBullFx;
        p.mrBullFx = 0;
        const r = land.apply(this, arguments);
        const hit = e.hp < hp0 || p.mrBullFx === 20;
        const bull = p.mrBullFx === 20;
        if (!hit) p.mrBullFx = bull0;
        if (hit) EvoSystem.gain(p, 'hit', 3);
        if (bull) {
            EvoSystem.gain(p, 'bull', 12);
            if (K.has(p, 3) && !this.mrBonus) {
                const n = K.combo(p, '1+3') ? 2 : 1;
                for (let i = 0; i < n; i++) {
                    const s = new MrShell(p, this.x + (n > 1 ? (i ? 14 : -14) : 0), this.y, 'frag', 30 + i * 10);
                    s.mrBonus = 1; bodyEffects.push(s);
                }
                K.fx(p, 'mrRebound', 30, { x: this.x, y: this.y });
                addFloatingText(this.x, this.y + (e.id === 1 ? -30 : 30), n > 1 ? 'NÃ BỒI x2!' : 'NÃ BỒI!', MR_ORANGE, 12);
            }
        }
        // 2+3 Nhiệt Nhôm: quả bồi để lại Hố Nóng Đỏ
        if (this.mrBonus && !this.mrSiege && K.combo(p, '2+3')) bodyEffects.push(new MrCrater(p, this.x, this.y));
        if (this.mrSiege) {
            if (hit && e.hp > 0 && e.hp / e.maxHp <= 0.15) {
                addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -30 : e.h + 34), 'SẬP THÀNH!', MR_RED, 20);
                EvoA.hit(p, e, 0.01, 0.15);
            }
        }
        return r;
    };

    function siegeWave(p, s, w) {
        const e = mrEnemy(p);
        if (!e) return;
        const y = e.y + e.h / 2, safe = s.safe[w];
        let k = 0;
        for (let i = 0; i < 9; i++) {
            if (i === safe) continue;
            const sh = new MrShell(p, cellX(i), y, 'main', MR_SIEGE_WARN + k * MR_SIEGE_STAG);
            sh.kind = 'siege'; sh.mrSiege = 1; sh.mrBonus = 1;
            sh.r = cellW() * 0.5 - 5; sh.dmg = s.dmg;
            bodyEffects.push(sh); k++;
        }
        s.y = y;
        triggerScreenShake(3, 6);
        mrSfx('playShoot');
    }

    K.register('mortar', {
        balance: { // docs/evo-pilot/mortar.md
            '1+3': { hp: 0.65 },
            '2+3': { hp: 0.85 },
            '1+4': { hp: 0.45, damage: 0.85 },
            '3+4': { hp: 0.35, damage: 0.7 },
            '1+2+3+4': { hp: 0.15, damage: 0.3, taken: 1.8 },
        },
        setup(p) { Object.assign(p.evoPilot, { siege: null, budget: undefined }); },
        update(p) {
            const d = p.evoPilot, s = d.siege;
            if (!s) return;
            s.t++;
            const w = MR_SIEGE_WAVES.indexOf(s.t);
            if (w >= 0) siegeWave(p, s, w);
            if (s.t === MR_SIEGE_WAVES[2] - 24 && s.safe[2] !== s.safe[1]) {
                addFloatingText(cellX(s.safe[2]), s.y + (p.id === 1 ? -26 : 26), 'Ô AN TOÀN ĐỔI!', '#4ade80', 13);
                mrSfx('playClick');
            }
            if (s.t > MR_SIEGE_WAVES[2] + MR_SIEGE_WARN + 9 * MR_SIEGE_STAG + 20) d.siege = null;
        },
        skill(p) {
            const e = mrEnemy(p);
            if (!e) return;
            const ex = e.x + e.w / 2, px = mrClampX(ex + (e._vx || 0) * mrWarn(p));
            bodyEffects.push(new MrShell(p, px, e.y + e.h / 2, 'main', mrWarn(p)));
            p.mrRecoil = 10;
            K.fx(p, 'mrLead', mrWarn(p), { x0: ex, x1: px, y: e.y + e.h / 2 });
            mrTxt(p, 'ĐÓN ĐẦU!', MR_GOLD, 13);
            mrSfx('playShoot');
        },
        ultimate(p) {
            const d = p.evoPilot, e = mrEnemy(p);
            EvoA.budget(p, 0.6);
            const s0 = (Math.random() * 9) | 0;
            let s2 = s0;
            if (K.combo(p, '1+2+3+4')) { s2 = (s0 + 3 + ((Math.random() * 3) | 0)) % 9; }
            d.siege = { t: -1, safe: [s0, s0, s2], dmg: Math.max(0.6, (e ? e.maxHp : 6) * 0.14), y: e ? e.y + e.h / 2 : 0 };
            const life = MR_SIEGE_WAVES[2] + MR_SIEGE_WARN + 9 * MR_SIEGE_STAG + 30;
            EvoA.cap(p, life + 10);
            K.fx(p, 'mrSiege', life, { safe: d.siege.safe, sw: MR_SIEGE_WAVES[2] - 24 });
            triggerScreenShake(5, 10);
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) { return Math.abs(e._vx || 0) > 1.2; },
    });

    // ---------- Hình ảnh ----------
    // Đón đầu: vệt nét đứt từ địch tới điểm dự đoán + mũi tên
    EvoBodyKit.effects.mrLead = {
        draw(f) {
            const k = 1 - f.life / f.maxLife, d = f, a = Math.min(1, f.life / 10);
            ctx.save(); ctx.globalAlpha = a;
            ctx.strokeStyle = MR_GOLD; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -k * 40;
            ctx.beginPath(); ctx.moveTo(d.x0, d.y); ctx.lineTo(d.x1, d.y); ctx.stroke(); ctx.setLineDash([]);
            const s = Math.sign(d.x1 - d.x0) || 1;
            ctx.fillStyle = MR_GOLD;
            ctx.beginPath(); ctx.moveTo(d.x1 + s * 2, d.y); ctx.lineTo(d.x1 - s * 8, d.y - 6); ctx.lineTo(d.x1 - s * 8, d.y + 6); ctx.closePath(); ctx.fill();
            EvoA.ring(d.x1, d.y, 10 + 6 * Math.sin(k * 20), MR_GOLD, 2, a, 10);
            ctx.restore();
        },
    };
    // Nã Bồi: chữ thập vàng loé tại điểm Hồng Tâm
    EvoBodyKit.effects.mrRebound = {
        draw(f) {
            const k = 1 - f.life / f.maxLife, d = f;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.ring(d.x, d.y, 8 + k * 30, MR_GOLD, 2.5, 1 - k, 12);
            ctx.strokeStyle = `rgba(253,224,71,${1 - k})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(d.x - 16, d.y); ctx.lineTo(d.x + 16, d.y); ctx.moveTo(d.x, d.y - 16); ctx.lineTo(d.x, d.y + 16); ctx.stroke();
            ctx.restore();
        },
    };
    // CÔNG THÀNH: lưới 9 ô trên làn địch, ô an toàn viền xanh; bóng đạn cối khổng lồ đổ xuống; bản đồ chiến thuật ở mép
    EvoBodyKit.effects.mrSiege = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = mrEnemy(p);
            if (!e) return;
            const age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 20), W = canvas.width, H = canvas.height;
            const cw = W / 9, y = e.y + e.h / 2, hh = e.h / 2 + 22;
            const safe = f.safe[age >= f.sw ? 2 : 0], swapSoon = f.safe[2] !== f.safe[0] && age >= f.sw - 30 && age < f.sw;
            ctx.save();
            EvoA.dim(0.35 * a, '20,6,4');
            // bóng đạn cối khổng lồ phủ lên làn địch
            const g = ctx.createRadialGradient(W / 2, y, 10, W / 2, y, W * 0.6);
            g.addColorStop(0, `rgba(0,0,0,${0.35 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, y - hh * 2.2, W, hh * 4.4);
            // lưới ô
            for (let i = 0; i < 9; i++) {
                const x0 = i * cw, isSafe = i === safe;
                ctx.globalAlpha = a;
                ctx.fillStyle = isSafe ? 'rgba(74,222,128,0.18)' : `rgba(255,59,59,${0.06 + 0.05 * Math.sin(age * 0.3 + i)})`;
                ctx.fillRect(x0 + 1, y - hh, cw - 2, hh * 2);
                ctx.strokeStyle = isSafe ? '#4ade80' : 'rgba(255,90,70,0.55)'; ctx.lineWidth = isSafe ? 2.5 : 1;
                if (isSafe) EvoA.glow('#4ade80', 12);
                ctx.strokeRect(x0 + 1, y - hh, cw - 2, hh * 2);
                ctx.shadowBlur = 0;
                if (isSafe) EvoScene.text('AN TOÀN', x0 + cw / 2, y + (p.id === 1 ? hh + 10 : -hh - 6), 8, '#4ade80', a);
            }
            if (swapSoon) { // ô an toàn mới nhấp nháy trước
                const x0 = f.safe[2] * cw;
                ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(age * 0.8));
                ctx.strokeStyle = '#4ade80'; ctx.setLineDash([4, 3]); ctx.lineWidth = 2; ctx.strokeRect(x0 + 3, y - hh + 2, cw - 6, hh * 2 - 4); ctx.setLineDash([]);
            }
            // bản đồ chiến thuật mini + chữ CÔNG THÀNH ở mép phía người tung
            const edgeY = p.id === 1 ? H - 30 : 30;
            ctx.globalAlpha = a;
            const mw = 9 * 9, mx = W - mw - 12;
            for (let i = 0; i < 9; i++) { ctx.fillStyle = i === safe ? '#4ade80' : MR_RED; ctx.fillRect(mx + i * 9, edgeY - 4, 7, 8); }
            EvoScene.text('CÔNG THÀNH', 70, edgeY, 13, MR_ORANGE, a);
            const wave = MR_SIEGE_WAVES.filter(t => age >= t).length;
            EvoScene.text(`ĐỢT ${Math.min(3, wave)}/3`, mx + mw / 2, edgeY + (p.id === 1 ? -14 : 16), 9, MR_GOLD, a);
            ctx.restore();
        },
    };
    EvoFx.body('mortar', {
        over(p) {
            const d = p.evoPilot;
            if (!d || !EvoBodyKit.has(p, 3) || !(p.mrBullFx > 0)) return;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), p.w * 0.8, MR_GOLD, 2, p.mrBullFx / 20, 10);
        },
    });
})();

EvoFx.theme('mortar', {
    c1: '#ff8a1f', c2: '#fde047', dark: '#1a0a04', slogan: 'Ngước nhìn bầu trời — thành trì sụp đổ',
    sfx: [[0, 1600, 'sine', 0.12, 0.05], [110, 1250, 'sine', 0.12, 0.05], [220, 950, 'sine', 0.12, 0.05], [330, 700, 'sine', 0.15, 0.05], [480, 70, 'sawtooth', 0.5, 0.12], [500, 140, 'square', 0.3, 0.06]],
    icon(g, mode) {
        if (mode === 'ult') { // lưới 3x3, 1 ô trống
            for (let i = 0; i < 9; i++) { if (i === 4) continue; g.fillRect(-11 + (i % 3) * 8, -11 + ((i / 3) | 0) * 8, 6, 6); }
            g.lineWidth = 1.5; g.strokeRect(-3, -3, 6, 6);
        } else { // tâm ngắm + mũi tên đón đầu
            g.lineWidth = 2; g.beginPath(); g.arc(4, 2, 7, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(4, -7); g.lineTo(4, 11); g.moveTo(-5, 2); g.lineTo(13, 2); g.stroke();
            g.setLineDash([2.5, 2]); g.beginPath(); g.moveTo(-13, 2); g.lineTo(-4, 2); g.stroke(); g.setLineDash([]);
        }
    },
});
