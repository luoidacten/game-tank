// ==========================================
// Sấm Chớp (thunder) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LƯỚI DẪN LÔI (buff thương cắm có sẵn): các thương cắm trên sân nối sét với cây gần nhất; đạn thường của địch
//   đi qua dây sét bị phá, địch chạm dây 0.2 dame (mỗi 0.5s). 1+3: chạm dây choáng 0.3s.
// Evo 4 TRIỆU THƯƠNG (CD 9s): mọi thương trên sân bay về tay ngay (chém trên đường về) + 1 Lôi Minh.
//   Nộ: +10 mỗi Lôi Minh, +5 mỗi thương trúng.
// Tuyệt Kỹ LÔI ĐỘN VẠN DẶM (3s, bất tử): hoá sét nhảy qua lại giữa các cây thương và làn địch; mỗi đường nhảy
//   báo trước 0.25s rồi cắt qua, trúng địch 0.6 dame (trần 60% Max HP; kết liễu ≤ 25%). Kết thúc bằng Thiên Lôi Giáng.
//   1234: vào Thiên Kiếp ngay sau Tuyệt Kỹ (Thiên Lôi Giáng ở cuối Thiên Kiếp).
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind th*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, Y = '#ffeb3b', W2 = '#fffde7';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function segDist(px, py, ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
        return Math.hypot(px - ax - t * dx, py - ay - t * dy);
    }
    // dây sét: mỗi thương nối với thương gần nhất (không trùng cặp), tối đa 6 dây
    function wires(p) {
        const s = thunderMyPlanted(p), out = [];
        for (let i = 0; i < s.length && out.length < 6; i++) {
            let best = -1, bd = 1e9;
            for (let j = 0; j < s.length; j++) {
                if (j === i) continue;
                const dd = Math.hypot(s[i].x - s[j].x, s[i].y - s[j].y);
                if (dd < bd) { bd = dd; best = j; }
            }
            if (best < 0 || bd > 420) continue;
            const a = Math.min(i, best), b = Math.max(i, best);
            if (!out.some(w => w.a === a && w.b === b)) out.push({ a, b, x1: s[a].x, y1: s[a].y, x2: s[b].x, y2: s[b].y });
        }
        return out;
    }
    // Lôi Minh -> Nộ
    const gl = Player.prototype.thunderGainLoiMinh;
    Player.prototype.thunderGainLoiMinh = function () {
        const before = this.thunderLoiMinhStacks || 0, kiep = (this.thunderLoiMinhTimer || 0) > 0;
        const r = gl.apply(this, arguments);
        if (this.evoPilot && K.has(this, 4) && !kiep && ((this.thunderLoiMinhStacks || 0) !== before || (this.thunderLoiMinhTimer || 0) > 0)) EvoSystem.gain(this, 'loiminh', 10);
        return r;
    };
    K.register('thunder', {
        balance: { // docs/evo-pilot/thunder.md
            '1+3': { hp: 1.4, damage: 1.3 },
            '1+4': { hp: 1.15, damage: 1.1 },
            '2+4': { hp: 0.8, damage: 0.8 },
            '3+4': { hp: 1.5, damage: 1.4 },
            '1+2+3+4': { hp: 0.3, damage: 0.3, taken: 2 },
        },
        setup(p) { Object.assign(p.evoPilot, { wireCd: 0, ult: 0, ultMax: 0, from: null, to: null, warn: 0, jumps: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            // Lưới Dẫn Lôi
            if (d.wireCd > 0) d.wireCd--;
            if (K.has(p, 3)) {
                const ws = wires(p);
                if (ws.length) {
                    if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
                        const b = e.bullets[i];
                        if (b.isUltimate || (b.hook && !K.combo(p, '3+4'))) continue;
                        const bx = (b.x || 0) + (b.w || 0) / 2, by = (b.y || 0) + (b.h || 0) / 2;
                        if (ws.some(w => segDist(bx, by, w.x1, w.y1, w.x2, w.y2) < 7)) { spawnSparkParticles(bx, by, Y, 4); e.bullets.splice(i, 1); }
                    }
                    if (e && e.hp > 0 && d.wireCd <= 0 && ws.some(w => segDist(EvoA.cx(e), EvoA.cy(e), w.x1, w.y1, w.x2, w.y2) < e.w / 2)) {
                        d.wireCd = 30;
                        e.takeDamage(thunderDmg(p, K.combo(p, '2+3') ? 0.3 : 0.2), p);
                        if (K.combo(p, '1+3') && e.weapon !== 'juggernaut') e.freezeTimer = Math.max(e.freezeTimer || 0, 18);
                        spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), Y, 8);
                    }
                }
            }
            // Lôi Độn Vạn Dặm
            if (d.ult > 0) {
                d.ult--;
                p.invincibleTimer = Math.max(p.invincibleTimer || 0, 2);
                if (d.warn > 0 && --d.warn === 0 && d.to) {
                    if (e && e.hp > 0 && segDist(EvoA.cx(e), EvoA.cy(e), d.from.x, d.from.y, d.to.x, d.to.y) < e.w / 2 + 10) {
                        EvoA.hit(p, e, thunderDmg(p, K.combo(p, '2+4') ? 0.8 : 0.6), 0.25);
                        spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), W2, 14);
                    }
                    K.fx(p, 'thJump', 12, { x1: d.from.x, y1: d.from.y, x2: d.to.x, y2: d.to.y, seed: d.jumps });
                    triggerScreenShake(3, 4);
                    d.from = d.to; d.to = null;
                }
                if (!d.to && d.ult > 20 && e) { // chọn đường nhảy kế tiếp (xen kẽ thương <-> làn địch)
                    d.jumps++;
                    const s = thunderMyPlanted(p);
                    let to;
                    if (d.jumps % 2 && s.length) { const sp = s[d.jumps % s.length]; to = { x: sp.x, y: sp.y }; }
                    else if (d.jumps % 2) to = { x: d.jumps % 4 === 1 ? 20 : canvas.width - 20, y: EvoA.cy(p) + K.dir(p) * 60 };
                    else to = { x: Math.max(10, Math.min(canvas.width - 10, EvoA.cx(e) + (EvoA.R(d.jumps, 3) - 0.5) * 120)), y: EvoA.cy(e) + (EvoA.cy(e) < canvas.height / 2 ? -30 : 30) };
                    d.to = to; d.warn = 15;
                    K.fx(p, 'thWarn', 15, { x1: d.from.x, y1: d.from.y, x2: to.x, y2: to.y });
                }
                if (d.ult === 0) {
                    if (K.combo(p, '1+2+3+4')) p.activateThienKiep();
                    else if (!p.thunderSky) p.startThunderSky();
                }
            }
        },
        skill(p) {
            if (p.thunderIsSlashing || p.thunderSky) return false;
            const n = thunderMyPlanted(p).length;
            if (n) p.executeThunderRecall();
            p.thunderGainLoiMinh();
            if (K.combo(p, '1+4')) p.invincibleTimer = Math.max(p.invincibleTimer || 0, 30);
            K.fx(p, 'thCall', 24, {});
            txt(p, 'TRIỆU THƯƠNG', Y, 14);
        },
        ultimate(p) {
            if (p.thunderIsSlashing || p.thunderSky) return false;
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = d.ultMax = 180; d.jumps = 0; d.to = null; d.warn = 0;
            d.from = { x: EvoA.cx(p), y: EvoA.cy(p) };
            K.fx(p, 'thStorm', 180, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(5, 10);
        },
        botSkill(p, e) { return thunderMyPlanted(p).length >= 2; },
    });
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.isThunderSpear && !b._thRage && attacker && attacker.weapon === 'thunder' && attacker !== this && attacker.evoPilot && K.has(attacker, 4)) { b._thRage = 1; EvoSystem.gain(attacker, 'spear', 5); }
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh ----------
    // dây sét vẽ mỗi khung theo thương đang cắm (không tạo thực thể)
    EvoFx.body('thunder', {
        over(p) {
            if (!K.has(p, 3)) return;
            const t = Math.floor(Date.now() / 60);
            ctx.save(); ctx.globalAlpha = 0.75;
            for (const w of wires(p)) EvoA.bolt(w.x1, w.y1, w.x2, w.y2, t + w.a * 7, Y, 1.6, 10, 10);
            ctx.restore();
        },
    });
    EvoBodyKit.effects.thWarn = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 0.3 + 0.5 * k; ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 1 + 3 * k; ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.restore();
        },
    };
    EvoBodyKit.effects.thJump = {
        draw(f) {
            const a = f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = a;
            EvoA.bolt(f.x1, f.y1, f.x2, f.y2, f.seed * 3, Y, 6 * a + 1, 18, 12);
            EvoA.bolt(f.x1, f.y1, f.x2, f.y2, f.seed * 3 + 1, W2, 2, 10, 12);
            EvoA.bloom(f.x2, f.y2, 30, '255,235,59', 0.5 * a);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.thCall = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 50 * (1 - k) + 14, Y, 3, 1 - k * 0.6, 14);
        },
    };
    EvoBodyKit.effects.thStorm = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 18);
            const W = canvas.width, H = canvas.height;
            ctx.save();
            ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#0b0a1f'; ctx.fillRect(0, 0, W, H);
            // chớp loé toàn sân
            if (age % 23 < 2) { ctx.globalAlpha = 0.25 * a; ctx.fillStyle = W2; ctx.fillRect(0, 0, W, H); }
            // các thương nối nhau bằng sét chữ chi
            const s = thunderMyPlanted(p);
            ctx.globalAlpha = 0.6 * a;
            for (let i = 1; i < s.length; i++) EvoA.bolt(s[i - 1].x, s[i - 1].y, s[i].x, s[i].y, (age >> 2) + i, Y, 1.5, 12, 10);
            // xe hoá sét: vòng điện quanh xe
            ctx.globalAlpha = a;
            for (let i = 0; i < 3; i++) EvoA.ring(EvoA.cx(p), EvoA.cy(p), 20 + i * 5 + Math.sin(age * 0.4 + i) * 2, i % 2 ? W2 : Y, 1.4, 0.7, 12);
            ctx.restore();
        },
    };
})();

EvoFx.theme('thunder', {
    c1: '#ffeb3b', c2: '#fffde7', dark: '#0b0a1f', slogan: 'Một tia sét — vạn dặm',
    sfx: [[0, 60, 'sawtooth', 0.6, 0.18], [60, 1800, 'square', 0.05, 0.05], [200, 1200, 'square', 0.05, 0.05], [380, 2400, 'square', 0.05, 0.05], [500, 45, 'sawtooth', 0.7, 0.2]],
    icon(g, mode) {
        if (mode === 'ult') { // tia sét chữ chi qua 3 điểm
            g.lineWidth = 2; g.beginPath(); g.moveTo(-11, 9); g.lineTo(-3, -6); g.lineTo(2, 4); g.lineTo(11, -10); g.stroke();
            for (const [x, y] of [[-11, 9], [2, 4], [11, -10]]) { g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill(); }
        } else { // 3 thương bay về
            for (const x of [-7, 0, 7]) { g.fillRect(x - 1, -6, 2, 14); g.beginPath(); g.moveTo(x - 3, 8); g.lineTo(x, 12); g.lineTo(x + 3, 8); g.fill(); }
        }
    },
});
