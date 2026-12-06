// ==========================================
// Nhà Ảo Thuật (magician) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LÁ BÀI GIẤU TAY (buff Bẫy Nổ của phân ảnh có sẵn): phân ảnh bị địch phá -> nổ thành 2 lá bài bay về địch
//   (50% dame, trúng choáng 0.5s). 1+3: 3 lá, 100% dame.
// Evo 4 MÀN NHUNG (CD 13s): rèm đỏ phủ làn mình 1.5s — bạn & phân ảnh tàng hình; rèm mở, bạn và mọi phân ảnh
//   XÁO vị trí. 2+4: rèm sinh thêm 1 Ảo Ảnh Hoàn Hảo.
//   Nộ: +10 mỗi lần địch bắn trúng/phá phân ảnh, +15 khi Thoát Chết.
// Tuyệt Kỹ ĐẠI DIỄN: MÀN BIẾN MẤT (4s, làm lại thay Cưa Người): sân khấu dựng lên — rèm đỏ hai bên, đèn
//   chiếu quét làn địch, bóng đèn viền sân. 2.5s đầu MƯA MŨ: mỗi 0.3s 1 chiếc mũ ảo thuật rơi vào làn địch (vòng báo
//   0.45s, đón đầu nhẹ, né được) — trúng 0.4 dame; mỗi mũ chạm đất thả 2 bồ câu tự đuổi (25% dame).
//   1.5s cuối HỘP BIẾN MẤT: hộp sọc rơi nhốt địch (không đi, không bắn; Juggernaut chậm 50%), trống dồn, rồi
//   "TA-DA!": hộp nổ 1 + 8% Max HP xuyên khiên; địch ≤ 25% máu -> BIẾN MẤT (kết liễu). Trần 60% Max HP.
//   1234: hộp nhốt 3s.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind mg*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, MAG = '#e056fd', GOLD = '#ffd166', VEL = '#9f1239', MG_RAIN = 150, MG_FALL = 27;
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
        setup(p) { Object.assign(p.evoPilot, { prev: [], seq: 0, curtain: 0, box: 0, boxMax: 0, show: 0, showMax: 0, hats: [], hatN: 0, budget: undefined }); },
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
            // Đại Diễn: Màn Biến Mất
            if (d.show > 0) {
                d.show--;
                const age = d.showMax - d.show;
                if (e && e.hp > 0) {
                    // mưa mũ: rơi vào làn địch, đón đầu nhẹ
                    if (age < MG_RAIN && age % 18 === 6) {
                        const lead = (e._vx || 0) * 20, jit = ((d.hatN++ % 3) - 1) * 18;
                        const x = Math.max(16, Math.min(canvas.width - 16, EvoA.cx(e) + lead + jit));
                        d.hats.push([Math.round(x), Math.round(EvoA.cy(e)), MG_FALL]);
                    }
                    for (let i = d.hats.length - 1; i >= 0; i--) {
                        const h = d.hats[i];
                        if (--h[2] > 0) continue;
                        d.hats.splice(i, 1);
                        if (Math.abs(EvoA.cx(e) - h[0]) < e.w / 2 + 16) {
                            EvoA.hit(p, e, 0.4, 0);
                            spawnSparkParticles(h[0], h[1], GOLD, 8);
                        }
                        for (const sx of [-1, 1]) spawnBullet(p, { x: h[0] - 5, y: h[1] - K.dir(p) * 30, w: 10, h: 8, vx: sx * 2.2, vy: K.dir(p) * -1.5, dmg: p.damage * 0.25, isHoming: true, hook: 'mg_dove', magNoStack: true });
                        K.fx(p, 'mgPuff', 18, { x: h[0], y: h[1] });
                    }
                    // hộp biến mất
                    if (age === MG_RAIN) {
                        d.box = d.boxMax = K.combo(p, '1+2+3+4') ? 180 : 90;
                        d.hats.length = 0;
                        K.fx(p, 'mgVanish', d.box + 24, { seed: (Math.random() * 999) | 0 });
                        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -20 : e.h + 24), 'HỘP BIẾN MẤT!', GOLD, 15);
                    }
                }
            }
            if (d.box > 0) {
                d.box--;
                if (e && e.hp > 0) {
                    if (e.weapon === 'juggernaut') addStatusSlow(e, 0.5);
                    else { e.freezeTimer = Math.max(e.freezeTimer || 0, 2); e.silenceTimer = Math.max(e.silenceTimer || 0, 2); }
                    if (d.box === 0) {
                        EvoA.hit(p, e, 1 + e.maxHp * 0.08, 0.25, { bypassShield: true });
                        magHatRain(p, EvoA.cx(e), 4, 34, true);
                        triggerScreenShake(6, 10);
                        EvoA.sfx('playExplosion');
                        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), e.hp <= 0 ? 'BIẾN MẤT!' : 'TA-DA!', e.hp <= 0 ? MAG : GOLD, 18);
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
            d.show = d.showMax = MG_RAIN + (K.combo(p, '1+2+3+4') ? 180 : 90);
            d.hats = []; d.hatN = 0; d.box = 0;
            EvoA.cap(p, d.show + 60);
            K.fx(p, 'mgShow', d.show, { seed: (Math.random() * 999) | 0 });
            txt(p, 'KÍNH THƯA QUÝ VỊ...', GOLD, 15);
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
    // mũ ảo thuật (vẽ dùng chung)
    function hat(x, y, sc, a) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = a;
        ctx.fillStyle = '#111111'; ctx.fillRect(-11, 0, 22, 3); ctx.fillRect(-7, -14, 14, 14);
        ctx.fillStyle = '#e11d48'; ctx.fillRect(-7, -5, 14, 3);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.strokeRect(-7, -14, 14, 14);
        ctx.restore();
    }
    function dove(x, y, ang, flap, a) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
        ctx.fillStyle = '#ffffff'; EvoA.glow('#ffffff', 6);
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -1, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-5, -5 - flap); ctx.lineTo(3, -1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-5, 5 + flap); ctx.lineTo(3, 1); ctx.fill();
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(7, -1.5, 2.5, 1.5);
        ctx.restore();
    }
    BulletHooks.register('mg_dove', {
        draw(b) { dove(b.x + b.w / 2, b.y + b.h / 2, Math.atan2(b.vy || 0, b.vx || 1), Math.sin(Date.now() / 60) * 2.5, 1); },
    });
    EvoBodyKit.effects.mgPuff = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#f5f3ff';
            for (let i = 0; i < 7; i++) { const an = i * 0.9, r = 6 + k * 22; ctx.beginPath(); ctx.arc(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.6, 6 * (1 - k) + 2, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
            hat(f.x, f.y + 4, 1, 1 - k);
        },
    };
    // Sân khấu: rèm hai bên, đèn chiếu, bóng đèn viền, mũ rơi có vòng báo
    EvoBodyKit.effects.mgShow = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), d = p.evoPilot || {}, age = f.maxLife - f.life;
            const a = EvoA.cine(age, f.maxLife, 14, 18), W = canvas.width, H = canvas.height;
            if (!e) return;
            const top = e.id === 2, ly0 = top ? 0 : H / 2, ex = EvoA.cx(e), ey = EvoA.cy(e);
            ctx.save();
            EvoA.dim(0.75 * a, '20,4,30');
            // rèm nhung hai mép màn hình + diềm vàng
            const cw = 34 * Math.min(1, age / 16);
            for (const sx of [0, 1]) {
                const x = sx ? W - cw : 0, g = ctx.createLinearGradient(x, 0, x + cw, 0);
                g.addColorStop(0, '#4c0519'); g.addColorStop(0.5, VEL); g.addColorStop(1, '#4c0519');
                ctx.globalAlpha = 0.9 * a; ctx.fillStyle = g; ctx.fillRect(x, 0, cw, H);
                ctx.globalAlpha = 0.3 * a; ctx.fillStyle = '#000';
                for (let fx = x + 6; fx < x + cw; fx += 11) ctx.fillRect(fx, 0, 3, H);
            }
            ctx.globalAlpha = a; ctx.fillStyle = GOLD;
            for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 12, 12); ctx.closePath(); ctx.fill(); }
            // dãy bóng đèn viền làn địch (nhấp nháy chạy)
            const by = top ? H / 2 - 6 : H / 2 + 6;
            for (let x = 10, i = 0; x < W; x += 20, i++) {
                const on = ((i + (age >> 2)) % 3) === 0;
                ctx.globalAlpha = a * (on ? 1 : 0.35); ctx.fillStyle = on ? '#fff7d6' : GOLD; EvoA.glow(GOLD, on ? 10 : 0);
                ctx.beginPath(); ctx.arc(x, by, 3, 0, Math.PI * 2); ctx.fill();
            }
            ctx.shadowBlur = 0;
            // 3 đèn chiếu từ phía bạn quét làn địch, đèn giữa bám địch
            const sy = top ? H : 0;
            for (let i = 0; i < 3; i++) {
                const tx = i === 1 ? ex : W * (0.2 + 0.6 * (i / 2)) + Math.sin(age * 0.05 + i * 2) * W * 0.18;
                ctx.globalAlpha = a * (i === 1 ? 0.26 : 0.14); ctx.fillStyle = '#fff7d6';
                ctx.beginPath(); ctx.moveTo(W * (0.25 + 0.25 * i) - 6, sy); ctx.lineTo(W * (0.25 + 0.25 * i) + 6, sy); ctx.lineTo(tx + 34, ey); ctx.lineTo(tx - 34, ey); ctx.closePath(); ctx.fill();
                ctx.beginPath(); ctx.ellipse(tx, ey, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
            }
            // mũ đang rơi: vòng báo + mũ lộn ngược hạ xuống
            for (const h of d.hats || []) {
                const k = 1 - h[2] / MG_FALL;
                ctx.globalAlpha = a; EvoA.warnCircle(h[0], h[1], 22, k, h[2] < 9, GOLD, age);
                const hy = h[1] + (top ? -1 : 1) * 0 - (1 - k) * 120 * (top ? 1 : 1);
                hat(h[0], hy, 1.3, a);
            }
            // giấy hoa
            for (let i = 0; i < 18; i++) {
                const x = EvoA.R(f.seed, i) * W, y = (EvoA.R(f.seed, i + 40) * H + age * (1.2 + EvoA.R(f.seed, i + 80) * 1.5)) % H;
                ctx.globalAlpha = a * 0.8; ctx.fillStyle = ['#ffd166', '#e056fd', '#f43f5e', '#67e8f9'][i % 4];
                ctx.save(); ctx.translate(x, y); ctx.rotate(age * 0.1 + i); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore();
            }
            // bồ câu bay ngang trời vài con trang trí
            for (let i = 0; i < 3; i++) {
                const x = ((EvoA.R(f.seed, i + 120) * W + age * (2 + i * 0.6)) % (W + 40)) - 20, y = H * (0.3 + 0.2 * i);
                dove(x, y, 0, Math.sin(age * 0.4 + i) * 2.5, a * 0.6);
            }
            // tiêu đề màn diễn
            if (age < 70) {
                ctx.globalAlpha = a * Math.min(1, (70 - age) / 20); ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.font = 'bold 18px sans-serif'; EvoA.glow(MAG, 14);
                ctx.fillText('✦ ĐẠI DIỄN ẢO THUẬT ✦', W / 2, H / 2);
            }
            ctx.restore();
        },
    };
    // Hộp Biến Mất: hộp rơi, trống dồn, nổ TA-DA
    EvoBodyKit.effects.mgVanish = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, W = canvas.width;
            if (!e) return;
            const boxT = f.maxLife - 24, ex = EvoA.cx(e), ey = EvoA.cy(e), bw = e.w + 26, bh = e.h + 26;
            ctx.save();
            if (age < boxT) {
                const drop = Math.min(1, age / 10), shake = age > boxT - 30 ? Math.sin(age * 2.2) * 2.5 : 0;
                ctx.translate(ex + shake, ey - (1 - drop) * 70);
                ctx.fillStyle = '#7f1d1d'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
                ctx.fillStyle = GOLD;
                for (let i = 0; i < 4; i++) ctx.fillRect(-bw / 2 + i * bw / 4 + bw / 8 - 3, -bh / 2, 6, bh);
                ctx.strokeStyle = GOLD; ctx.lineWidth = 3; EvoA.glow(GOLD, 12); ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
                ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('?', 0, 0);
                hat(0, -bh / 2 - 1, 1.1, 1);
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                // đếm ngược trống dồn
                const left = Math.ceil((boxT - age) / 30);
                ctx.fillStyle = '#fff7d6'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
                ctx.fillText('♪ ' + '•'.repeat(Math.max(0, Math.min(6, left))), ex, ey + (e.id === 1 ? -bh / 2 - 22 : bh / 2 + 26));
            } else {
                const k = (age - boxT) / 24;
                EvoA.ring(ex, ey, 14 + k * 70, GOLD, 4 * (1 - k) + 1, 1 - k, 18);
                ctx.globalAlpha = 1 - k;
                for (let i = 0; i < 10; i++) { // mảnh hộp + lá bài văng ra
                    const an = i * Math.PI / 5 + 0.3, r = 10 + k * 60;
                    ctx.save(); ctx.translate(ex + Math.cos(an) * r, ey + Math.sin(an) * r); ctx.rotate(an + k * 8);
                    ctx.fillStyle = i % 2 ? '#7f1d1d' : '#ffffff'; ctx.fillRect(-4, -6, 8, 12);
                    ctx.restore();
                }
                for (let i = 0; i < 4; i++) dove(ex + Math.cos(i * 1.6) * k * 70, ey - k * 50 - i * 6, -0.6 + i * 0.4, Math.sin(age + i) * 3, 1 - k);
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('magician', {
    c1: '#e056fd', c2: '#ffd166', dark: '#16021a', slogan: 'Màn diễn, không phải trận đấu',
    sfx: [[0, 523, 'triangle', 0.15, 0.07], [120, 659, 'triangle', 0.15, 0.07], [240, 784, 'triangle', 0.15, 0.07], [360, 1047, 'triangle', 0.3, 0.08], [700, 180, 'sawtooth', 0.4, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') { // mũ ảo thuật + đũa phép + sao
            g.fillRect(-11, 6, 22, 3); g.fillRect(-7, -8, 14, 14);
            g.lineWidth = 2; g.beginPath(); g.moveTo(4, -2); g.lineTo(12, -11); g.stroke();
            g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.6 : 4, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(-6 + Math.cos(a) * r, -13 + Math.sin(a) * r); } g.closePath(); g.fill();
        } else { // rèm
            g.fillRect(-11, -11, 22, 3);
            g.beginPath(); g.moveTo(-11, -8); g.quadraticCurveTo(-4, 0, -9, 11); g.lineTo(-11, 11); g.closePath(); g.fill();
            g.beginPath(); g.moveTo(11, -8); g.quadraticCurveTo(4, 0, 9, 11); g.lineTo(11, 11); g.closePath(); g.fill();
        }
    },
});
