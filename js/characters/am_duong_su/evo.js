// ==========================================
// Âm Dương Sư (am_duong_su) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐẢO CỰC (buff cặp bùa có sẵn, tự động): địch đang mang ≥ 2 lá bùa CÙNG loại mà không có lá ngược
//   -> lá mới nhất tự đảo cực (Âm <-> Dương) và kích nổ cặp ngay. Hai phát trúng bất kỳ = 1 vụ nổ.
//   1+3: đảo cực gây choáng 0.3s.
// Evo 4 THÁI CỰC ĐỒ (CD 14s): đặt pháp đồ âm dương 3s quanh xe (bán kính 80): đạn địch vào nửa ÂM chậm 60%,
//   vào nửa DƯƠNG bị đảo ngược về chủ. 2+4: hết giờ để lại Pháp Trận. Nộ: +10 mỗi cặp bùa nổ.
// Tuyệt Kỹ CỬU VĨ THỨC THẦN (5s): hồ ly trắng chín đuôi hiện sau xe, mỗi 0.5s một đuôi phóng lá bùa
//   (Âm/Dương xen kẽ) vào vị trí địch lúc phóng (né được); mỗi cặp trúng nổ 12% Max HP; lá thứ 9 trúng khi
//   địch ≤ 30% -> kết liễu. Trần 60% Max HP. 1234: 12 đuôi.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind ads*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, INK = '#1e1b4b', SUN = '#facc15', RED = '#ef4444';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    // Cặp bùa nổ -> Nộ
    const comb = Talisman.prototype.combine;
    Talisman.prototype.combine = function (other) {
        const o = this.owner;
        if (o && o.weapon === 'am_duong_su' && o.evoPilot) EvoSystem.gain(o, 'pair', 10);
        return comb.apply(this, arguments);
    };
    K.register('am_duong_su', {
        balance: { // docs/evo-pilot/am_duong_su.md
            '1+2': { hp: 0.6, damage: 0.7 },
            '1+3': { hp: 1.6, damage: 1.35 },
            '1+4': { hp: 0.5, damage: 0.55 },
            '2+3': { hp: 1.6, damage: 1.35 },
            '2+4': { hp: 1.6, damage: 1.35 },
            '3+4': { hp: 1.5, damage: 1.3 },
            '1+2+3+4': { hp: 0.2, damage: 0.25, taken: 2.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { budget: undefined, ult: 0 }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (K.has(p, 3) && e) {
                const on = talismans.filter(t => t.active && t.owner === p && t.target === e);
                const am = on.filter(t => t.type === 'am'), du = on.filter(t => t.type === 'duong');
                const same = !am.length ? du : !du.length ? am : null;
                if (same && same.length >= 2) {
                    const t = same[same.length - 1];
                    t.type = t.type === 'am' ? 'duong' : 'am';
                    K.fx(p, 'adsFlip', 24, { x: t.x, y: t.y });
                    if (K.combo(p, '1+3') && e.hp > 0) e.freezeTimer = Math.max(e.freezeTimer || 0, 18);
                    addFloatingText(t.x, t.y - 22, 'ĐẢO CỰC', '#c4b5fd', 12);
                }
            }
            if (d.ult > 0) d.ult--;
        },
        skill(p) {
            K.fx(p, 'adsTaiji', 180, { x: EvoA.cx(p), y: EvoA.cy(p) + K.dir(p) * 30, r: 80 });
            txt(p, 'THÁI CỰC ĐỒ', '#e5e7eb', 13);
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = 300;
            K.fx(p, 'adsFox', 300, { tails: K.combo(p, '1+2+3+4') ? 12 : 9, n: 0, hits: 0, shots: [] });
            triggerScreenShake(3, 8);
        },
        botSkill(p, e) {
            return (e.bullets || []).filter(b => Math.abs((b.y || 0) - EvoA.cy(p)) < 220).length >= 2;
        },
    });

    // ---------- Thái Cực Đồ ----------
    EvoBodyKit.effects.adsTaiji = {
        update(f, p) {
            const e = K.enemy(p);
            if (!e) return;
            const eb = e.bullets || [];
            for (let i = eb.length - 1; i >= 0; i--) {
                const b = eb[i], dx = (b.x || 0) - f.x, dy = (b.y || 0) - f.y;
                if (dx * dx + dy * dy > f.r * f.r) continue;
                if (dx < 0) { // nửa Âm: chậm 60% (một lần)
                    if (!b.adsSlow) { b.adsSlow = 1; b.vx = (b.vx || 0) * 0.4; b.vy = (b.vy || 0) * 0.4; }
                } else if (rfCanReflect(b)) { // nửa Dương: đảo ngược về chủ
                    eb.splice(i, 1);
                    reflectBulletClone(b, p, { from: e, tint: SUN });
                    spawnSparkParticles(b.x, b.y, SUN, 4);
                }
            }
            if (f.life === 1 && K.combo(p, '2+4')) spellZones.push(new SpellZone(f.x, f.y, 60, 180, p, false));
        },
        draw(f) {
            const age = f.maxLife - f.life, a = Math.min(1, age / 12, f.life / 18), rot = age * 0.02;
            ctx.save();
            ctx.globalAlpha = 0.55 * a;
            ctx.translate(f.x, f.y); ctx.scale(1, 0.62); ctx.rotate(rot);
            const r = f.r;
            ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.fill();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
            ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(0, -r / 2, r / 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, r / 2, r / 2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -r / 2, r / 7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = SUN; ctx.beginPath(); ctx.arc(0, r / 2, r / 7, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = a;
            EvoA.ring(0, 0, r, '#e5e7eb', 2, 1, 12);
            ctx.restore();
        },
    };

    // ---------- Cửu Vĩ ----------
    function tailBase(p, i, n) {
        const spread = Math.PI * 0.9, an = -Math.PI / 2 - spread / 2 + spread * (i + 0.5) / n;
        const back = K.dir(p); // quạt đuôi xoè về phía trước (sau lưng xe là mép màn)
        return { x: EvoA.cx(p) + Math.cos(an) * 46, y: EvoA.cy(p) + back * (18 + Math.abs(Math.sin(an)) * 30) * 1 };
    }
    EvoBodyKit.effects.adsFox = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e) return;
            if (age >= 20 && (age - 20) % 30 === 0 && f.n < f.tails) {
                const b = tailBase(p, f.n, f.tails);
                f.shots.push([b.x, b.y, EvoA.cx(e), EvoA.cy(e), age, f.n % 2]);
                f.n++;
            }
            for (const s of f.shots) {
                if (s[4] < 0 || age - s[4] !== 18) continue;
                s[4] = -1 - s[4];
                const idx = f.shots.indexOf(s) + 1, last = idx === f.tails;
                const hit = Math.abs(EvoA.cx(e) - s[2]) < 26 + e.w / 2 && e.hp > 0;
                explosions.push(new Explosion(s[2], s[3], hit ? 34 : 18, s[5] ? 'rgba(250, 204, 21,' : 'rgba(99, 102, 241,', 0, p));
                if (!hit) continue;
                f.hits++;
                if (last && e.hp / e.maxHp <= 0.3) addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), 'THỨC THẦN NUỐT HỒN!', '#f5f5f4', 16);
                if (f.hits % 2 === 0 || last) EvoA.hit(p, e, e.maxHp * 0.12, last ? 0.3 : 0);
                if (f.hits % 2 === 0) { triggerScreenShake(4, 6); if (soundSystem && !soundSystem.muted) soundSystem.playExplosion(); }
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24), t = age * 0.08;
            ctx.save();
            EvoA.dim(0.35 * a, '10,8,24');
            ctx.globalAlpha = a;
            // đuôi xoè quạt sau lưng xe
            for (let i = 0; i < f.tails; i++) {
                const b = tailBase(p, i, f.tails), used = i < f.n;
                ctx.strokeStyle = used ? 'rgba(245,245,244,0.35)' : '#f5f5f4'; ctx.lineWidth = 7;
                EvoA.glow('#c4b5fd', 12);
                ctx.beginPath(); ctx.moveTo(EvoA.cx(p), EvoA.cy(p));
                ctx.quadraticCurveTo((EvoA.cx(p) + b.x) / 2 + Math.sin(t + i) * 8, (EvoA.cy(p) + b.y) / 2, b.x, b.y); ctx.stroke();
                if (!used) { // lá bùa trên chóp đuôi
                    ctx.fillStyle = i % 2 ? SUN : INK; ctx.fillRect(b.x - 4, b.y - 6, 8, 12);
                    ctx.strokeStyle = RED; ctx.lineWidth = 1; ctx.strokeRect(b.x - 4, b.y - 6, 8, 12);
                }
            }
            // đầu cáo (tam giác + 2 tai) trên xe
            ctx.shadowBlur = 0; ctx.fillStyle = '#fafaf9';
            const hx = EvoA.cx(p), hy = EvoA.cy(p) - K.dir(p) * 4;
            ctx.beginPath(); ctx.moveTo(hx - 11, hy - 5); ctx.lineTo(hx - 7, hy - 15); ctx.lineTo(hx - 2, hy - 7); ctx.lineTo(hx + 2, hy - 7); ctx.lineTo(hx + 7, hy - 15); ctx.lineTo(hx + 11, hy - 5); ctx.lineTo(hx, hy + 8); ctx.closePath(); ctx.fill();
            ctx.fillStyle = RED; ctx.fillRect(hx - 6, hy - 3, 3, 1.5); ctx.fillRect(hx + 3, hy - 3, 3, 1.5);
            // lá bùa đang bay
            for (const s of f.shots) {
                if (s[4] < 0) continue;
                const k = (age - s[4]) / 18, x = s[0] + (s[2] - s[0]) * k, y = s[1] + (s[3] - s[1]) * k;
                ctx.save(); ctx.translate(x, y); ctx.rotate(k * 8);
                EvoA.glow(s[5] ? SUN : '#818cf8', 12);
                ctx.fillStyle = s[5] ? SUN : INK; ctx.fillRect(-5, -7, 10, 14);
                ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.strokeRect(-5, -7, 10, 14);
                ctx.restore();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.adsFlip = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            EvoA.ring(f.x, f.y, 8 + k * 26, '#c4b5fd', 2.5 * (1 - k) + 1, 1 - k, 10);
        },
    };
})();

EvoFx.theme('am_duong_su', {
    c1: '#f5f5f4', c2: '#facc15', dark: '#0c0a1d', slogan: 'Chín đuôi khai mở — âm dương hợp nhất',
    sfx: [[0, 523, 'sine', 0.3, 0.08], [120, 784, 'sine', 0.3, 0.07], [260, 1046, 'sine', 0.4, 0.06], [500, 80, 'sawtooth', 0.4, 0.12]],
    icon(g, mode) {
        if (mode === 'ult') { // quạt 9 đuôi
            g.lineWidth = 2;
            for (let i = 0; i < 9; i++) { const an = Math.PI * (1.08 + i * 0.105); g.beginPath(); g.moveTo(0, 8); g.lineTo(Math.cos(an) * 12, 8 + Math.sin(an) * 14); g.stroke(); }
            g.beginPath(); g.arc(0, 8, 3, 0, Math.PI * 2); g.fill();
        } else { // thái cực
            g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(0, 0, 10, -Math.PI / 2, Math.PI / 2); g.arc(0, 5, 5, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -5, 5, Math.PI / 2, Math.PI * 1.5); g.fill();
        }
    },
});
