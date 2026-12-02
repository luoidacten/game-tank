// ==========================================
// Juggernaut (juggernaut) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 BÁ KHÍ CHỒNG CHẤT: Bá Khí tối đa 5 (gốc 3). Đạn Bá Khí bắn khi đang có ≥ 3 tầng xuyên tường/vật cản.
// Evo 4 GẦM UY (CD 12s): sóng chấn động ngắt mọi đòn tụ lực / cảnh báo tia địch đang chuẩn bị (câm 0.5s,
//   huỷ cảnh báo), hất ngược đạn địch trong 170px, +1 Bá Khí.  Nộ: +15 mỗi lần MIỄN NHIỄM hấp thụ khống chế
//   (+ sát thương nhận).
// Tuyệt Kỹ BÁ THỂ GIÁNG LÂM 4s: hoá khổng lồ (hào quang x1.5), mọi phát là Đạn Bá Khí tối đa và xuyên vật cản,
//   sát thương nhận −60%. Đạn Bá Khí trúng địch ≤ 20% -> PHÁ XIỀNG (kết liễu). Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot; hiệu ứng EvoPilotFx kind jg*.
// ==========================================
function jgMaxStacks(p) { return EvoBodyKit.has(p, 3) ? 5 : 3; }

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    // Hấp thụ khống chế: Nộ + tầng 4/5 (Evo 3)
    const absorb = jgAbsorb;
    jgAbsorb = function (p, kind) {
        const s0 = p.jgStacks || 0, icd0 = p.jgIcd;
        const r = absorb.apply(this, arguments);
        if (p.evoPilot && !(icd0 > 0) && p.jgIcd === JG_ICD) {
            EvoSystem.gain(p, 'absorb', 15);
            if (s0 >= 3 && s0 < jgMaxStacks(p)) { p.jgStacks = s0 + 1; p.jgStore.push(jgE2(p) ? kind : ''); }
        }
        return r;
    };
    // Đạn Bá Khí từ tầng 3 xuyên vật cản; Tuyệt Kỹ: mọi phát tối đa + xuyên
    const fire = jgFire;
    jgFire = function (p) {
        const s0 = p.jgStacks || 0, n = p.bullets.length, d = p.evoPilot;
        const r = fire.apply(this, arguments);
        if (d && ((K.has(p, 3) && s0 >= 3) || d.ult > 0)) for (const b of p.bullets.slice(n)) if (b.jgEmp) { b.isPiercing = true; b.jgWall = 1; if (d.ult > 0) { b.w = 16; b.h = 24; } }
        return r;
    };
    K.register('juggernaut', {
        balance: { // docs/evo-pilot/juggernaut.md
            '1+2': { hp: 0.45, damage: 0.65 },
            '1+3': { hp: 1.25 },
            '2+3': { hp: 1.3 },
            '3+4': { hp: 1.05 },
            '1+2+3+4': { hp: 0.3, damage: 0.4, taken: 1.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, roar: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.roar > 0) d.roar--;
            if (d.ult > 0) {
                d.ult--;
                p.jgStacks = jgMaxStacks(p);
                while (p.jgStore.length < p.jgStacks) p.jgStore.push('');
                if (p.jgGCD > 10) p.jgGCD = 10;
                if (d.ult === 0) p.jgStacks = Math.min(p.jgStacks, 1);
            }
        },
        skill(p) {
            const d = p.evoPilot, e = K.enemy(p);
            // ngắt tụ lực / cảnh báo của địch
            for (const w of bodyEffects) if (w instanceof HitscanWarning && w.active && (w.owner === e || (w.owner && w.owner.owner === e))) w.active = false;
            if (e && e.hp > 0 && !jgIs(e)) e.silenceTimer = Math.max(e.silenceTimer || 0, 30);
            // hất ngược đạn địch gần
            const cx = EvoA.cx(p), cy = EvoA.cy(p);
            if (e) for (const b of e.bullets) {
                if (b.isRaycast) continue;
                if (Math.hypot((b.x || 0) - cx, (b.y || 0) - cy) < 170) { b.vy = -(b.vy || 0) * 0.8 || EvoBodyKit.dir(p) * 4; b.vx = (b.vx || 0) * 0.5; }
            }
            if ((p.jgStacks || 0) < jgMaxStacks(p)) { p.jgStacks = (p.jgStacks || 0) + 1; p.jgStore.push(''); }
            // Gậy Ông (2+3): trả ngược khống chế đã lưu
            if (K.combo(p, '2+3') && e && e.hp > 0) {
                const kind = p.jgStore.find(k => k) || 'stun';
                jgReflectCC(p, e, kind);
            }
            d.roar = 40;
            K.fx(p, 'jgRoar', 40, {});
            jgTxt(p, 'GẦM UY!', JG_GOLD, 15);
            triggerScreenShake(6, 12);
            jgSfx('playExplosion');
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = K.combo(p, '1+2+3+4') ? 360 : 240;
            EvoA.cap(p, d.ult + 30);
            K.fx(p, 'jgGiant', d.ult + 10, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(9, 16);
        },
        dealt(p, e) {
            const d = p.evoPilot;
            if (d.ult > 0 && e.hp > 0 && e.hp / e.maxHp <= 0.2) {
                addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), 'PHÁ XIỀNG!', JG_GOLD, 18);
                EvoA.hit(p, e, 0.01, 0.2);
            }
        },
        bot(p, e, aligned, inp, t) {
            if (p.evoPilot.ult > 0) inp.s = aligned ? t % 14 < 4 : false;
        },
        botSkill(p, e) {
            const warn = bodyEffects.some(w => w instanceof HitscanWarning && w.active && w.owner === e);
            const close = (e.bullets || []).filter(b => Math.hypot((b.x || 0) - EvoA.cx(p), (b.y || 0) - EvoA.cy(p)) < 170).length >= 2;
            return warn || close;
        },
    });
    // Bá Thể: sát thương nhận −60% (1234: kéo dài 6s)
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        if (this.weapon === 'juggernaut' && this.evoPilot && this.evoPilot.ult > 0 && typeof amount === 'number' && !(options && options.unavoidable && amount >= this.hp)) amount *= 0.4;
        return td.call(this, amount, attacker, options);
    };
    // Kháng Thể (1+3): đủ 5 tầng Bá Khí -> miễn DoT
    const upd = Player.prototype.update;
    Player.prototype.update = function () {
        if (this.weapon === 'juggernaut' && this.evoPilot && K.combo(this, '1+3') && (this.jgStacks || 0) >= 5)
            for (const f of JG_DOT_FIELDS) if (this[f] > 0) this[f] = 0;
        return upd.apply(this, arguments);
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.jgRoar = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, cx = EvoA.cx(p), cy = EvoA.cy(p);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) {
                const kk = Math.max(0, k - i * 0.12);
                EvoA.ring(cx, cy, 20 + EvoFx.ease(kk) * 170, i ? '#fde047' : '#fb923c', 6 * (1 - kk) + 1, (1 - kk) * 0.9, 18);
            }
            // vạch sóng âm hình nón về phía trước
            const dir = EvoBodyKit.dir(p);
            ctx.strokeStyle = `rgba(253,224,71,${0.7 * (1 - k)})`; ctx.lineWidth = 3;
            for (let i = 0; i < 4; i++) { const r = 30 + k * 140 + i * 16; ctx.beginPath(); ctx.arc(cx, cy, r, dir < 0 ? Math.PI * 1.2 : Math.PI * 0.2, dir < 0 ? Math.PI * 1.8 : Math.PI * 0.8); ctx.stroke(); }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.jgGiant = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24);
            ctx.save();
            EvoA.dim(0.35 * a, '30,12,0');
            EvoA.edge(p.id, '251,146,60', 0.45 * a, 110);
            // mặt đất lún: vết nứt toả quanh xe
            const cx = EvoA.cx(p), cy = EvoA.cy(p);
            ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(251,146,60,0.75)'; ctx.lineWidth = 2; EvoA.glow('#f59e0b', 10);
            for (let i = 0; i < 9; i++) {
                const an = i * 0.7 + EvoA.R(f.seed, i), L = 40 + EvoA.R(f.seed, i + 20) * 50;
                ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * 20, cy + Math.sin(an) * 12);
                ctx.lineTo(cx + Math.cos(an + 0.2) * L * 0.6, cy + Math.sin(an + 0.2) * L * 0.35);
                ctx.lineTo(cx + Math.cos(an - 0.1) * L, cy + Math.sin(an - 0.1) * L * 0.55); ctx.stroke();
            }
            // xiềng xích vỡ tung lúc mở màn
            if (age < 40) {
                const k = age / 40;
                ctx.shadowBlur = 0;
                for (let i = 0; i < 8; i++) {
                    const an = i * Math.PI / 4 + 0.3, d = 18 + EvoFx.ease(k) * 90;
                    ctx.save(); ctx.translate(cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.8); ctx.rotate(an + k * 6);
                    ctx.globalAlpha = a * (1 - k); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
                    ctx.beginPath(); ctx.ellipse(8, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
                    ctx.restore();
                }
            }
            ctx.restore();
        },
    };
    // Hào quang khổng lồ x1.5 + tầng Bá Khí 4/5
    EvoFx.body('juggernaut', {
        under(p) {
            const d = p.evoPilot;
            if (!d || !(d.ult > 0)) return;
            const t = Date.now() / 1000, cx = EvoA.cx(p), cy = EvoA.cy(p), s = Math.max(p.w, p.h) * 0.75;
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(cx, cy, s * 2.4, '251,146,60', 0.55 + 0.15 * Math.sin(t * 8));
            ctx.globalCompositeOperation = 'source-over';
            // bóng thân khổng lồ (x1.5) mờ
            ctx.globalAlpha = 0.35; ctx.fillStyle = '#7c2d12';
            TA.rr(cx - s, cy - s, s * 2, s * 2, 8); ctx.fill();
            ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; EvoA.glow('#f59e0b', 16);
            TA.rr(cx - s, cy - s, s * 2, s * 2, 8); ctx.stroke();
        },
        over(p) {
            if (!EvoBodyKit.has(p, 3) || !((p.jgStacks || 0) > 3)) return;
            const cx = EvoA.cx(p), y = p.y + (p.id === 1 ? p.h + 8 : -8);
            for (let i = 3; i < p.jgStacks; i++) {
                ctx.fillStyle = '#fde047'; EvoA.glow('#f59e0b', 10);
                ctx.beginPath(); ctx.arc(cx + (i - 3.5) * 9, y, 3, 0, Math.PI * 2); ctx.fill();
            }
        },
    });
})();

EvoFx.theme('juggernaut', {
    c1: '#fb923c', c2: '#fde047', dark: '#1c0d03', slogan: 'Không xiềng nào giữ nổi ta',
    sfx: [[0, 55, 'sawtooth', 1.0, 0.24], [0, 82, 'square', 0.8, 0.08], [250, 41, 'sawtooth', 0.8, 0.18]],
    icon(g, mode) {
        if (mode === 'ult') { // xiềng gãy + nắm đấm
            g.lineWidth = 2.4;
            g.beginPath(); g.ellipse(-8, 6, 4, 2.5, 0.5, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.ellipse(8, 6, 4, 2.5, -0.5, 0, Math.PI * 2); g.stroke();
            EvoFx.roundRect(g, -6, -12, 12, 13, 3); g.fill();
            g.save(); g.fillStyle = '#1c0d03'; for (const x of [-3, 0, 3]) g.fillRect(x - 0.6, -11, 1.2, 5); g.restore();
            g.beginPath(); g.moveTo(-3, 4); g.lineTo(0, 8); g.lineTo(3, 4); g.stroke();
        } else { // sóng gầm
            g.beginPath(); g.arc(0, 4, 4, 0, Math.PI * 2); g.fill();
            g.lineWidth = 2.2; for (const r of [8, 12]) { g.beginPath(); g.arc(0, 4, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        }
    },
});
