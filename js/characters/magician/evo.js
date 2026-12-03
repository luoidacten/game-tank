// ==========================================
// Nhà Ảo Thuật (magician) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LÁ BÀI GIẤU TAY (buff Bẫy Nổ của phân ảnh có sẵn): phân ảnh bị địch phá -> nổ thành 2 lá bài bay về địch
//   (50% dame, trúng choáng 0.5s). 1+3: 3 lá, 100% dame.
// Evo 4 MÀN NHUNG (CD 13s): rèm đỏ phủ làn mình 1.5s — bạn & phân ảnh tàng hình; rèm mở, bạn và mọi phân ảnh
//   XÁO vị trí. 2+4: rèm sinh thêm 1 Ảo Ảnh Hoàn Hảo.
//   Nộ: +10 mỗi lần địch bắn trúng/phá phân ảnh, +15 khi Thoát Chết.
// Tuyệt Kỹ CƯA NGƯỜI: hộp ảo thuật nhốt địch 2s (không đi, không bắn; Juggernaut chỉ chậm 50%), 3 lưỡi cưa xuyên
//   hộp, mỗi lưỡi 0.8 dame (trần 60% Max HP). Lưỡi cuối: địch ≤ 25% -> "Biến mất!" (kết liễu). 1234: nhốt 3s.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind mg*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, MAG = '#e056fd', GOLD = '#ffd166', VEL = '#9f1239';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function cards(p, x, y, n, mul) {
        const e = K.enemy(p);
        for (let i = 0; i < n; i++) {
            const a = Math.atan2(EvoA.cy(e) - y, EvoA.cx(e) - x) + (i - (n - 1) / 2) * 0.12, sp = C.bulletSpeed * 1.2;
            spawnBullet(p, { x: x - 3.5, y: y - 3.5, w: 7, h: 7, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: p.damage * mul, isCard: true, suit: i % 4, magStun: 1, magNoStack: true });
        }
    }
    // Thoát Chết -> Nộ
    const esc = magTryEscape;
    magTryEscape = function (p) {
        const ok = esc(p);
        if (ok && p.evoPilot && K.has(p, 4)) EvoSystem.gain(p, 'escape', 15);
        return ok;
    };
    // Rèm mở: xáo vị trí ngang của bản thể và mọi phân ảnh
    function shuffle(p) {
        const list = [p, ...(p.illusions || [])], xs = list.map(o => o.x);
        for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
        if (xs.length > 1 && xs[0] === p.x) [xs[0], xs[1]] = [xs[1], xs[0]];
        list.forEach((o, i) => { o.x = Math.max(0, Math.min(canvas.width - o.w, xs[i])); });
        for (const o of list) magHatRain(p, o.x + o.w / 2, 2, 18);
    }
    K.register('magician', {
        balance: { // docs/evo-pilot/magician.md
            '1+2': { hp: 0.6, damage: 0.7 },
            '1+3': { hp: 1.1, damage: 1.1 },
            '2+4': { hp: 0.5, damage: 0.4, taken: 2 },
            '1+2+3+4': { hp: 0.1, damage: 0.08, taken: 8 },
        },
        setup(p) { Object.assign(p.evoPilot, { prev: [], seq: 0, curtain: 0, box: 0, boxMax: 0, budget: undefined }); },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p), now = Date.now();
            // phân ảnh bị phá (biến mất trước hạn khi địch vừa dính Bẫy Nổ) / Ảo Ảnh Hoàn Hảo mất máu
            const cur = p.illusions || [];
            for (const ill of cur) if (!ill.mgId) ill.mgId = ++d.seq;
            for (const ill of d.prev) {
                if (cur.some(o => o.mgId === ill.id) || now - ill.spawnTime >= ill.lifeTime) continue;
                if (!e || (e.freezeTimer || 0) < 50) continue;
                EvoSystem.gain(p, 'illusion', 10);
                if (K.has(p, 3)) {
                    const full = K.combo(p, '1+3');
                    cards(p, ill.x + ill.w / 2, ill.y + ill.h / 2, full ? 3 : 2, full ? 1 : 0.5);
                    K.fx(p, 'mgBurst', 20, { x: ill.x + ill.w / 2, y: ill.y + ill.h / 2 });
                }
            }
            for (const ill of cur) if (ill.perfect) {
                if (ill.mgHp !== undefined && ill.hp < ill.mgHp - 0.01) EvoSystem.gain(p, 'illusion', 5);
                ill.mgHp = ill.hp;
            }
            d.prev = cur.map(o => ({ id: o.mgId, x: o.x, y: o.y, w: o.w, h: o.h, spawnTime: o.spawnTime, lifeTime: o.lifeTime }));
            // Màn Nhung
            if (d.curtain > 0) {
                d.curtain--;
                p.invisTimer = Math.max(p.invisTimer || 0, 2);
                for (const ill of cur) ill.invisTimer = Math.max(ill.invisTimer || 0, 2);
                if (d.curtain === 0) {
                    shuffle(p);
                    txt(p, 'TA-DA!', GOLD, 14);
                }
            }
            // Cưa Người
            if (d.box > 0) {
                d.box--;
                const age = d.boxMax - d.box, gap = Math.floor(d.boxMax / 4);
                if (e && e.hp > 0) {
                    if (e.weapon === 'juggernaut') addStatusSlow(e, 0.5);
                    else e.freezeTimer = Math.max(e.freezeTimer || 0, 2);
                    for (let k = 1; k <= 3; k++) if (age === gap * k) {
                        const last = k === 3;
                        EvoA.hit(p, e, 0.8, last ? 0.25 : 0, { bypassShield: true });
                        spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), GOLD, 12);
                        triggerScreenShake(3, 5);
                        if (last && e.hp <= 0) addFloatingText(EvoA.cx(e), EvoA.cy(e) - 20, 'BIẾN MẤT!', MAG, 18);
                    }
                }
            }
        },
        skill(p) {
            if (window.__noSkill) return false;
            const d = p.evoPilot;
            d.curtain = 90;
            if (K.combo(p, '2+4') && typeof magSpawnPerfect === 'function' && (p.illusions || []).filter(i => i.perfect).length < (hasFullEvo(p, 'magician') ? 3 : 2)) magSpawnPerfect(p, Date.now());
            if (K.combo(p, '1+4')) p.ammo = p.maxAmmo || p.ammo;
            if (K.combo(p, '3+4')) p.magCloneCd = Math.max(0, (p.magCloneCd || 0) - 180);
            K.fx(p, 'mgCurtain', 90, {});
            txt(p, 'MÀN NHUNG', VEL, 14);
        },
        ultimate(p) {
            if (window.__noUlt) return false;
            const d = p.evoPilot, e = K.enemy(p);
            if (!e || e.hp <= 0) return false;
            EvoA.budget(p, 0.6);
            d.box = d.boxMax = K.combo(p, '1+2+3+4') ? 180 : 120;
            K.fx(p, 'mgBox', d.box, { seed: (Math.random() * 999) | 0 });
            addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -20 : e.h + 24), 'CƯA NGƯỜI!', GOLD, 15);
        },
        botSkill(p, e) {
            return (e.bullets || []).some(b => Math.abs((b.x || 0) - EvoA.cx(p)) < 30 && Math.abs((b.y || 0) - EvoA.cy(p)) < 160);
        },
    });
    // lá bài Evo 3 choáng 0.5s; 2+3: +1 Suy Yếu
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        const r = td.call(this, amount, attacker, options);
        if (b && b.magStun && attacker && attacker.weapon === 'magician' && attacker !== this && this.hp > 0) {
            if (this.weapon !== 'juggernaut') this.freezeTimer = Math.max(this.freezeTimer || 0, 30);
            if (K.combo(attacker, '2+3')) this.vulnerableStacks = (this.vulnerableStacks || 0) + 1;
        }
        return r;
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.mgBurst = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; EvoA.glow(MAG, 12);
            for (let i = 0; i < 8; i++) { // lá bài toả ra
                const an = i * Math.PI / 4 + k, r = 8 + k * 40, x = f.x + Math.cos(an) * r, y = f.y + Math.sin(an) * r;
                ctx.save(); ctx.translate(x, y); ctx.rotate(an + k * 6);
                ctx.fillStyle = '#ffffff'; ctx.fillRect(-4, -6, 8, 12);
                ctx.fillStyle = i % 2 ? '#e11d48' : '#111111'; ctx.fillRect(-1.5, -1.5, 3, 3);
                ctx.restore();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.mgCurtain = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, W = canvas.width, H = canvas.height;
            const close = Math.min(1, age / 12), open = Math.min(1, f.life / 12), c = Math.min(close, open);
            const top = p.id === 1 ? H / 2 : 0, h = H / 2;
            ctx.save();
            for (const side of [0, 1]) { // hai cánh rèm kéo vào giữa
                const w = W / 2 * c, x = side ? W - w : 0;
                const g = ctx.createLinearGradient(x, 0, x + w, 0);
                g.addColorStop(0, '#4c0519'); g.addColorStop(0.5, VEL); g.addColorStop(1, '#4c0519');
                ctx.globalAlpha = 0.93; ctx.fillStyle = g; ctx.fillRect(x, top, w, h);
                ctx.globalAlpha = 0.35; ctx.fillStyle = '#000000'; // nếp gấp
                for (let fx = x + 10; fx < x + w; fx += 22) ctx.fillRect(fx, top, 5, h);
            }
            ctx.globalAlpha = c; ctx.fillStyle = GOLD; // thanh treo + tua vàng
            ctx.fillRect(0, p.id === 1 ? top : top + h - 8, W, 8);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.mgBox = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 18);
            if (!e) return;
            const W = canvas.width, H = canvas.height, ex = EvoA.cx(e), ey = EvoA.cy(e), bw = e.w + 26, bh = e.h + 26;
            ctx.save();
            // tối sân + đèn sân khấu chiếu xuống hộp
            ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
            ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#fff7d6';
            for (const sx of [W * 0.15, W * 0.85]) {
                const sy = e.id === 2 ? H : 0;
                ctx.beginPath(); ctx.moveTo(sx - 8, sy); ctx.lineTo(sx + 8, sy); ctx.lineTo(ex + bw * 0.7, ey); ctx.lineTo(ex - bw * 0.7, ey); ctx.closePath(); ctx.fill();
            }
            // hộp sọc đỏ-vàng
            ctx.globalAlpha = a; const drop = Math.min(1, age / 10);
            ctx.translate(ex, ey - (1 - drop) * 60);
            ctx.fillStyle = '#7f1d1d'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
            ctx.fillStyle = GOLD;
            for (let i = 0; i < 4; i++) ctx.fillRect(-bw / 2 + i * bw / 4 + bw / 8 - 3, -bh / 2, 6, bh);
            ctx.strokeStyle = GOLD; ctx.lineWidth = 3; EvoA.glow(GOLD, 12); ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
            ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('?', 0, 0);
            // 3 lưỡi cưa trượt ngang xuyên hộp
            const gap = Math.floor(f.maxLife / 4);
            for (let k = 1; k <= 3; k++) {
                const t = (age - gap * k + 14) / 28;
                if (t < 0 || t > 1.4) continue;
                const y = (k - 2) * bh * 0.28, x = -bw * 1.2 + Math.min(1, t) * bw * 2.4 * (k % 2 ? 1 : -1) + (k % 2 ? 0 : bw * 2.4);
                ctx.save(); ctx.translate(x, y); ctx.rotate(age * 0.5);
                ctx.globalAlpha = a * Math.min(1, 1.4 - t + 0.2);
                ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 1;
                ctx.beginPath();
                for (let i = 0; i < 24; i++) { const r = i % 2 ? 13 : 17, an = i * Math.PI / 12; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
                ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#374151'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            // mưa mũ & bồ câu trắng
            ctx.globalAlpha = a * 0.9;
            for (let i = 0; i < 10; i++) {
                const x = EvoA.R(f.seed, i) * W, y = ((EvoA.R(f.seed, i + 50) * H + age * (1.5 + EvoA.R(f.seed, i + 90))) % H);
                if (i % 2) { ctx.fillStyle = '#111'; ctx.fillRect(x - 6, y, 12, 2); ctx.fillRect(x - 4, y - 8, 8, 8); ctx.fillStyle = '#e11d48'; ctx.fillRect(x - 4, y - 3, 8, 2); }
                else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 5, 3, 0, 0, Math.PI * 2); ctx.fill(); const fl = Math.sin(age * 0.4 + i) * 4; ctx.beginPath(); ctx.moveTo(x - 1, y); ctx.lineTo(x - 7, y - 3 - fl); ctx.lineTo(x + 2, y - 1); ctx.fill(); }
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('magician', {
    c1: '#e056fd', c2: '#ffd166', dark: '#16021a', slogan: 'Màn diễn, không phải trận đấu',
    sfx: [[0, 523, 'triangle', 0.15, 0.07], [120, 659, 'triangle', 0.15, 0.07], [240, 784, 'triangle', 0.15, 0.07], [360, 1047, 'triangle', 0.3, 0.08], [700, 180, 'sawtooth', 0.4, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') { // hộp + lưỡi cưa
            g.lineWidth = 1.6; g.strokeRect(-10, -7, 20, 14);
            g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 4 : 6, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, -9 + Math.sin(a) * r); } g.closePath(); g.fill();
        } else { // rèm
            g.fillRect(-11, -11, 22, 3);
            g.beginPath(); g.moveTo(-11, -8); g.quadraticCurveTo(-4, 0, -9, 11); g.lineTo(-11, 11); g.closePath(); g.fill();
            g.beginPath(); g.moveTo(11, -8); g.quadraticCurveTo(4, 0, 9, 11); g.lineTo(11, 11); g.closePath(); g.fill();
        }
    },
});
