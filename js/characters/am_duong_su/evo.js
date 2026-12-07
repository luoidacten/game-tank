// ==========================================
// Âm Dương Sư (am_duong_su) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐẢO CỰC (buff cặp bùa có sẵn):
//   - GIỮ Bắn 0.4s (hồi 1s): mọi bùa đang dán trên địch đảo Âm <-> Dương — trừ lá cũ nhất giữ nguyên cực, nên một
//     chồng ≥ 2 lá cùng cực thành cặp lệch -> kích nổ ngay; còn 1 lá thì đổi cực (đổi loại chồng bùa).
//   - Bùa tồn tại lâu gấp đôi.
//   - CHỒNG BÙA: 2 lá CÙNG CỰC dán chồng trên địch hoá thành ấn mạnh hơn (tiêu 2 lá):
//       2 Âm  = BĂNG PHONG ẤN: trói 1s + chậm 2s + vùng băng, 0.3 dame; vụ nổ gây CÂM LẶNG + EMP 2s.
//       2 Dương = LIỆT DƯƠNG THIÊU: nổ 1.5 dame xuyên khiên + CHOÁNG 0.8s + thiêu đốt 0.12 dame/0.5s trong 3s.
//   1+3: đảo cực gây choáng 0.3s.
// Evo 4 THÁI CỰC ĐỒ (CD 14s): đặt pháp đồ âm dương 3s quanh xe (bán kính 80): đạn địch vào nửa ÂM chậm 60%,
//   vào nửa DƯƠNG bị đảo ngược về chủ. 2+4: hết giờ để lại Pháp Trận. Nộ: +10 mỗi cặp bùa nổ.
// Tuyệt Kỹ CỬU VĨ THỨC THẦN (5s, buff): hồ ly trắng chín đuôi hiện sau xe; mỗi 0.5s một đuôi phóng 1 lá HỒ PHÙ
//   (Âm/Dương xen kẽ) TỰ ĐUỔI theo địch (bẻ lái, tăng tốc) và DÁN lên địch -> mỗi cặp Âm-Dương tự nổ như bùa thường
//   (nổ 1.25, choáng, câm) + thêm 7% Max HP "nổ liên hoàn". Lá thứ 9 dán khi địch ≤ 30% -> THỨC THẦN NUỐT HỒN
//   (kết liễu). Trần 60% Max HP. 1234: 12 đuôi.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind ads*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, INK = '#1e1b4b', SUN = '#facc15', RED = '#ef4444';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    // Cặp bùa nổ -> Nộ
    const comb = Talisman.prototype.combine;
    Talisman.prototype.combine = function (other) {
        const o = this.owner;
        if (o && o.weapon === 'am_duong_su' && o.evoPilot) {
            EvoSystem.gain(o, 'pair', 10);
            // Cửu Vĩ: mỗi cặp nổ liên hoàn thêm 7% Max HP
            const e = K.enemy(o);
            if (o.evoPilot.ult > 0 && e && e.hp > 0 && (this.target === e || other.target === e)) {
                EvoA.hit(o, e, e.maxHp * 0.07, 0, { isPiercing: true });
                addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -22 : e.h + 26), 'NỔ LIÊN HOÀN', '#f5f5f4', 13);
            }
        }
        return comb.apply(this, arguments);
    };
    function onEnemy(p, e) { return talismans.filter(t => t.active && t.owner === p && t.target === e); }
    // Đảo Cực: mọi bùa trên địch đổi cực, trừ lá cũ nhất -> chồng cùng cực thành cặp lệch (tự kích nổ)
    function adsFlip(p, e) {
        const on = onEnemy(p, e);
        if (!on.length) return;
        p.evoPilot.flipCd = 60;
        const list = on.length >= 2 ? on.slice(1) : on;
        for (const t of list) { t.type = t.type === 'am' ? 'duong' : 'am'; K.fx(p, 'adsFlip', 24, { x: t.x, y: t.y }); }
        if (K.combo(p, '1+3') && e.hp > 0) e.freezeTimer = Math.max(e.freezeTimer || 0, 18);
        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -18 : e.h + 22), 'ĐẢO CỰC', '#c4b5fd', 13);
    }
    // Chồng bùa cùng cực
    function adsStacks(p, e) {
        const d = p.evoPilot, on = onEnemy(p, e);
        if (!on.length || e.hp <= 0) return;
        const type = on[0].type, n = on.filter(t => t.type === type).length;
        if (n >= 2) {
            const used = on.filter(t => t.type === type).slice(0, 2);
            used.forEach(t => { t.active = false; });
            if (type === 'am') {
                e.rootTimer = Math.max(e.rootTimer || 0, 60); e.slowTimer = Math.max(e.slowTimer || 0, 120);
                iceZones.push(new IceZone(EvoA.cx(e), EvoA.cy(e), 50, 120, p));
                e.takeDamage(0.3, p);
                // vụ nổ hàn băng: câm lặng + EMP 2s
                if (typeof applyEMP === 'function') applyEMP(e, 120, p);
                e.silenceTimer = Math.max(e.silenceTimer || 0, 120);
                explosions.push(new Explosion(EvoA.cx(e), EvoA.cy(e), 54, 'rgba(129, 140, 248,', 0, p));
                K.fx(p, 'adsSeal', 60, { am: 1 });
                addFloatingText(EvoA.cx(e), EvoA.cy(e) - 26, 'BĂNG PHONG ẤN', '#a5b4fc', 15);
            } else {
                explosions.push(new Explosion(EvoA.cx(e), EvoA.cy(e), 64, 'rgba(255, 120, 0,', 0, p));
                // vụ nổ rất đau + choáng 0.8s
                e.takeDamage(1.5, p, { isPiercing: true });
                e.freezeTimer = Math.max(e.freezeTimer || 0, 48);
                K.fx(p, 'adsBurn', 180, {});
                K.fx(p, 'adsSeal', 60, { am: 0 });
                addFloatingText(EvoA.cx(e), EvoA.cy(e) - 26, 'LIỆT DƯƠNG THIÊU', SUN, 15);
            }
            triggerScreenShake(type === 'am' ? 5 : 8, 10);
        }
    }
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
        setup(p) { Object.assign(p.evoPilot, { budget: undefined, ult: 0, hold: 0, flipCd: 0, heatT: 0 }); },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p);
            if (K.has(p, 3) && e) {
                // bùa tồn tại lâu gấp đôi
                for (const t of talismans) if (t.active && t.owner === p && !t.adsLong) { t.adsLong = 1; t.lifeTime *= 2; }
                // Giữ Bắn 0.4s: Đảo Cực
                if (d.flipCd > 0) d.flipCd--;
                d.hold = inp && inp.s ? d.hold + 1 : 0;
                if (d.hold === 24 && !(d.flipCd > 0)) adsFlip(p, e);
                adsStacks(p, e);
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
            EvoA.cap(p, 360);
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
                const b = tailBase(p, f.n, f.tails), dir = K.dir(p);
                // [x, y, vx, vy, cực (1 = Dương), trạng thái (0 bay, 1 xong), tuổi, số thứ tự]
                f.shots.push([b.x, b.y, (b.x - EvoA.cx(p)) * 0.08, dir * 2.5, f.n % 2, 0, 0, f.n]);
                f.n++;
            }
            for (const s of f.shots) {
                if (s[5]) continue;
                s[6]++;
                const tx = EvoA.cx(e), ty = EvoA.cy(e), dx = tx - s[0], dy = ty - s[1], L = Math.hypot(dx, dy) || 1;
                const sp = Math.min(7.5, 3.5 + s[6] * 0.08), turn = 0.16;
                s[2] = s[2] * (1 - turn) + dx / L * sp * turn; s[3] = s[3] * (1 - turn) + dy / L * sp * turn;
                const v = Math.hypot(s[2], s[3]) || 1; s[2] = s[2] / v * sp; s[3] = s[3] / v * sp;
                s[0] += s[2]; s[1] += s[3];
                if (s[6] > 150) { s[5] = 1; continue; }
                if (e.hp > 0 && L < e.w / 2 + 8) {
                    s[5] = 1; f.hits++;
                    const last = s[7] === f.tails - 1;
                    spawnSparkParticles(tx, ty, s[4] ? SUN : '#818cf8', 8);
                    talismans.push(new Talisman(e.x, e.y, s[4] ? 'duong' : 'am', p, e));
                    if (last && e.hp / e.maxHp <= 0.3) {
                        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), 'THỨC THẦN NUỐT HỒN!', '#f5f5f4', 16);
                        EvoA.hit(p, e, 0, 0.3, {});
                    }
                }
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
            // hồ phù đang đuổi theo địch (vệt sáng phía sau)
            for (const s of f.shots) {
                if (s[5]) continue;
                ctx.save();
                ctx.strokeStyle = s[4] ? 'rgba(250,204,21,0.45)' : 'rgba(129,140,248,0.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[0] - s[2] * 4, s[1] - s[3] * 4); ctx.stroke();
                ctx.translate(s[0], s[1]); ctx.rotate(Math.atan2(s[3], s[2]) + Math.PI / 2);
                EvoA.glow(s[4] ? SUN : '#818cf8', 14);
                ctx.fillStyle = s[4] ? SUN : INK; ctx.fillRect(-5, -7, 10, 14);
                ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.strokeRect(-5, -7, 10, 14);
                ctx.fillStyle = RED; ctx.fillRect(-2, -3, 4, 6);
                ctx.restore();
            }
            ctx.restore();
        },
    };
    // Ấn chồng bùa (3 lá cùng cực)
    EvoBodyKit.effects.adsSeal = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), k = 1 - f.life / f.maxLife;
            if (!e) return;
            const x = EvoA.cx(e), y = EvoA.cy(e), c = f.am ? '#a5b4fc' : SUN;
            ctx.save(); ctx.globalAlpha = 1 - k;
            ctx.translate(x, y); ctx.rotate(k * 2 * (f.am ? -1 : 1));
            for (let i = 0; i < 3; i++) {
                const an = i * Math.PI * 2 / 3, r = 24 + 8 * k;
                ctx.save(); ctx.translate(Math.cos(an) * r, Math.sin(an) * r); ctx.rotate(an + Math.PI / 2);
                EvoA.glow(c, 12); ctx.fillStyle = f.am ? INK : SUN; ctx.fillRect(-5, -8, 10, 16);
                ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.strokeRect(-5, -8, 10, 16); ctx.restore();
            }
            ctx.restore();
            EvoA.ring(x, y, 18 + 30 * k, c, 3 * (1 - k) + 1, 1 - k, 14);
            if (f.am) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = '#c7d2fe'; ctx.lineWidth = 2;
                for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * 30, y + Math.sin(an) * 30); ctx.stroke(); }
                ctx.restore(); }
        },
    };
    // Liệt Dương Thiêu: lửa bám theo địch 3s
    EvoBodyKit.effects.adsBurn = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (e && e.hp > 0 && age % 30 === 29) e.takeDamage(0.12, p, { isDot: true });
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), t = f.maxLife - f.life, a = Math.min(1, f.life / 20);
            if (!e) return;
            const x = EvoA.cx(e), y = EvoA.cy(e);
            ctx.save(); ctx.globalAlpha = 0.75 * a;
            EvoA.bloom(x, y, 34, '255,120,0', 0.4);
            ctx.fillStyle = '#ff8a00';
            for (let i = 0; i < 6; i++) {
                const fx = x - 14 + i * 5.6, h = 8 + 6 * Math.abs(Math.sin(t * 0.25 + i));
                ctx.beginPath(); ctx.moveTo(fx - 3, y + 10); ctx.quadraticCurveTo(fx, y + 10 - h * 2, fx + 3, y + 10); ctx.fill();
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
