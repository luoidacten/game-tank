// ==========================================
// Kiếm Tôn (blade_god) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 KIẾM Ý (buff bộ đếm Phá Thiên có sẵn): mỗi nhát kiếm trúng địch +1 bộ đếm (tối đa 1 lần/0.5s,
//   không bao giờ nhảy qua nhát thứ 10); Phá Thiên Kiếm +25% dame. 1+3: Phá Thiên kéo theo 2 Quang Kiếm hai bên.
// Evo 4 KIẾM QUANG ÁM (Skill, CD 10s): gọi 1 Quang Kiếm (trái) + 1 Ám Kiếm (phải) lơ lửng trước xe 1.5s.
//   - Trong 1.5s NHẤP Bắn -> HỢP KIẾM: 2 kiếm hoà thành Kiếm Quang Ám ngắm địch bay ra, mang CẢ 2 hiệu ứng:
//     sát thương Quang (0.5×Dame+1.1) + Ám (0.85×Dame) + nổ Ám (0.5) + vùng câm lặng (+ hố đen nếu có Evo 2)
//     + cột sáng Quang toả lên ở điểm trúng.
//   - Không bấm -> 2 kiếm tự phóng riêng: Quang Kiếm khoá cột địch, 0.5s sau phóng tia; Ám Kiếm ngắm địch rồi bay.
//   Nộ: +4 mỗi nhát trúng, +12 mỗi Phá Thiên, +10 mỗi Hợp Kiếm trúng.
// Tuyệt Kỹ VẠN KIẾM QUY TÔNG · PHÁ THIÊN (3.5s): Kiếm Tôn đứng yên niệm kiếm và BẤT TỬ (giáp kiếm vàng-tím quanh xe).
//   5 Kiếm Quang Ám lần lượt hiện thành quạt trên đầu, TỰ AIM địch (vạch ngắm, khoá 0.25s trước khi phóng) rồi bay
//   (0.6 dame + nổ Ám + câm lặng mỗi thanh); sau đó gọi PHÁ THIÊN KIẾM khổng lồ bám địch, khoá 0.5s rồi giáng:
//   35% Max HP + câm lặng 2s. Địch ≤ 30% -> CHÉM ĐÔI (kết liễu). Trần 60% Max HP. Bộ đếm về 0 (1234: về 5).
// Phá Thiên Kiếm thường (logic.js) đã buff: nạp 0.9s thay 2s, bám cột địch rồi khoá 0.35s, to hơn, 4× dame.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind bg*); kiếm hợp = đạn hook 'bg_dual'.
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const GOLD = '#ffd84d', VIO = '#d946ef';
    const PAIR_T = 90, ULT_T = 210, ULT_PT = 92; // Phá Thiên của Tuyệt Kỹ bắt đầu ở tick 92
    function cnt(p) { return (p.bladeShotCount || 0) % 10; }
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function lightAt(p, x, delay) {
        const y = p.id === 1 ? p.y - 30 : p.y + p.h + 30;
        const s = new BgLightSword(p, Math.max(16, Math.min(canvas.width - 16, x)), y, p.damage * 0.5 + 1.1, delay);
        bodyEffects.push(s);
        return s;
    }
    // vị trí 2 kiếm của Kiếm Quang Ám (trái = Quang, phải = Ám)
    function pairPos(p, i) { return { x: EvoA.cx(p) + (i ? 34 : -34), y: EvoA.muzzle(p) + K.dir(p) * 34 }; }
    function killPairFx(p) { for (const f of bodyEffects) if (f instanceof EvoPilotFx && f.kind === 'bgPair' && f.side === p.id) f.active = false; }
    // Kiếm Quang Ám bay: đạn hook 'bg_dual' mang cả 2 hiệu ứng
    function dual(p, x, y, dmg, ult) {
        const e = K.enemy(p), v = aimVelocity(x, y, e, 8.5, false);
        // tự aim: bẻ lái theo luật đạn tự tìm chung (gần mục tiêu thì thôi bẻ -> lách được)
        return spawnBullet(p, { x: x - 7, y: y - 17, w: 14, h: 34, vx: v.vx, vy: v.vy, dmg, hook: 'bg_dual', isHoming: true, bgQ: ult ? 0 : 1, bgUlt: ult ? 1 : 0 });
    }
    K.register('blade_god', {
        balance: { // docs/evo-pilot/blade_god.md
            '1+2': { hp: 0.5, damage: 0.6 },
            '1+3': { hp: 0.75 },
            '1+4': { hp: 0.55, damage: 0.75 },
            '2+3': { hp: 0.95 },
            '2+4': { hp: 0.6, damage: 0.8 },
            '3+4': { hp: 0.8 },
            '1+2+3+4': { hp: 0.2, damage: 0.15, taken: 3 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, budget: undefined, hitCd: 0, last: 0, pair: 0 }); },
        update(p) {
            const d = p.evoPilot;
            if (d.hitCd > 0) d.hitCd--;
            // Phá Thiên vừa tung (bộ đếm chạm bội 10)
            const n = p.bladeShotCount || 0;
            if (n !== d.last) {
                if (n > 0 && n % 10 === 0) {
                    EvoSystem.gain(p, 'phaThien', 12);
                    if (K.has(p, 3)) {
                        for (let i = floatingSwords.length - 1; i >= 0; i--) {
                            const s = floatingSwords[i];
                            if (s.owner === p && s.isGreatSword && !s.bgEvo) { s.bgEvo = 1; s.dmg *= 1.25; break; }
                        }
                    }
                    if (K.combo(p, '1+3')) { lightAt(p, EvoA.cx(p) - 46, 50); lightAt(p, EvoA.cx(p) + 46, 50); }
                }
                d.last = n;
            }
            // Song kiếm hết giờ chờ -> phóng riêng từng thanh
            if (d.pair > 0 && --d.pair === 0) {
                killPairFx(p);
                const e = K.enemy(p), q = pairPos(p, 0), a = pairPos(p, 1);
                bodyEffects.push(new BgLightSword(p, Math.max(16, Math.min(canvas.width - 16, e ? EvoA.cx(e) : q.x)), q.y, p.damage * 0.5 + 1.1, 30));
                bodyEffects.push(new BgDarkHover(p, a.x, a.y, p.damage * 0.85, 40));
            }
            if (d.ult > 0) {
                d.ult--;
                const age = ULT_T - d.ult, e = K.enemy(p);
                // 5 Kiếm Quang Ám: hiện mỗi 10 tick, phóng sau 36 tick
                for (let i = 0; i < 5; i++) {
                    if (age === 14 + i * 12) K.fx(p, 'bgAim', 36, { i });
                    if (age === 50 + i * 12 && e && e.hp > 0) {
                        const s = bgFanPos(p, i);
                        dual(p, s.x, s.y, 0.6, true);
                        spawnSparkParticles(s.x, s.y, GOLD, 6);
                        if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
                    }
                }
                if (age === ULT_PT && e) {
                    K.fx(p, 'bgUlt', 118, { x: EvoA.cx(e), y: EvoA.cy(e), seed: (Math.random() * 999) | 0 });
                    if (K.combo(p, '2+4')) for (let i = 0; i < 4; i++) bodyEffects.push(new BgSkySword(p, 20 + i * 12, 45, false));
                    txt(p, 'PHÁ THIÊN KIẾM', GOLD, 16);
                }
            }
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (d.ult > 0) return true; // đang niệm kiếm: không bắn thường
            if (d.pair > 0 && d.press) {
                // HỢP KIẾM: 2 kiếm hoà làm một, mang cả 2 hiệu ứng
                d.pair = 0; killPairFx(p);
                const q = pairPos(p, 0), a = pairPos(p, 1), x = (q.x + a.x) / 2, y = q.y;
                dual(p, x, y, p.damage * 1.35 + 1.1, false);
                K.fx(p, 'bgFuse', 22, { x, y });
                txt(p, 'HỢP KIẾM · QUANG ÁM', GOLD, 14);
                triggerScreenShake(3, 6);
                inp.s = false;
                return true;
            }
            return false;
        },
        skill(p) {
            const d = p.evoPilot;
            if (d.ult > 0) return false;
            d.pair = PAIR_T;
            K.fx(p, 'bgPair', PAIR_T, {});
            txt(p, 'KIẾM QUANG ÁM', GOLD, 13);
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            const d = p.evoPilot;
            EvoA.budget(p, 0.6); EvoA.cap(p, ULT_T + 60);
            d.ult = ULT_T; d.pair = 0; killPairFx(p);
            p.bladeShotCount = K.combo(p, '1+2+3+4') ? 5 : 0; d.last = p.bladeShotCount;
            K.fx(p, 'bgAegis', ULT_T, { seed: (Math.random() * 999) | 0 });
            txt(p, 'VẠN KIẾM QUY TÔNG', GOLD, 15);
            triggerScreenShake(4, 10);
        },
        dealt(p, e) {
            const d = p.evoPilot;
            if (d.hitCd > 0) return;
            d.hitCd = 30;
            EvoSystem.gain(p, 'hit', 4);
            if (K.has(p, 3) && cnt(p) !== 9 && !(d.ult > 0)) { p.bladeShotCount++; d.last = p.bladeShotCount; }
        },
        bot(p, e, aligned, inp) {
            const d = p.evoPilot;
            if (d.pair > 0 && d.pair < PAIR_T - 12) inp.s = d.pair % 6 < 3 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 110;
        },
        botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 90; },
    });
    // quạt 5 kiếm trên đầu Kiếm Tôn
    function bgFanPos(p, i) {
        const a = (i - 2) * 0.42, R = 62;
        return { x: EvoA.cx(p) + Math.sin(a) * R, y: EvoA.cy(p) + K.dir(p) * Math.cos(a) * R };
    }
    // Kiếm Tôn niệm Tuyệt Kỹ: đứng yên + bất tử
    EvoA.hook('blade_god', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && d.ult > 0) return 0;
        return orig ? orig.call(this, s) : s;
    });
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const d = this.weapon === 'blade_god' && this.evoPilot;
        if (d && d.ult > 0 && this.hp > 0) {
            if (!(d.blkT > 0)) { K.fx(this, 'bgBlock', 14, {}); d.blkT = 8; }
            return 0;
        }
        return td.call(this, amount, attacker, options);
    };
    const up = Player.prototype.update;
    Player.prototype.update = function () {
        const d = this.weapon === 'blade_god' && this.evoPilot;
        if (d && d.blkT > 0) d.blkT--;
        return up.apply(this, arguments);
    };
    // Kiếm Quang Ám: nổ Ám (câm lặng, hố đen) + cột sáng Quang ở điểm trúng
    function dualImpact(b, owner, x, y, victim) {
        if (!owner || owner.weapon !== 'blade_god') return;
        bgDarkImpact(b, owner, x, y);
        K.fx(owner, 'bgPillar', 26, { x, y });
        spawnSparkParticles(x, y, GOLD, 12);
        if (victim && victim !== owner && b.bgQ) EvoSystem.gain(owner, 'dual', 10);
        if (b.bgQ && K.combo(owner, '2+4') && typeof BgBlackHole === 'function') bodyEffects.push(new BgBlackHole(x, y, owner, true));
    }
    BulletHooks.register('bg_dual', {
        hit(b, owner, victim) { dualImpact(b, owner, victim.x + victim.w / 2, victim.y + victim.h / 2, victim); },
        edge(b, owner) {
            const e = bgEnemy(owner), x = Math.max(10, Math.min(canvas.width - 10, b.x + b.w / 2));
            dualImpact(b, owner, x, e ? e.y + e.h / 2 : b.y, null);
        },
        obstacle(b, owner) { dualImpact(b, owner, b.x + b.w / 2, b.y + b.h / 2, null); },
        draw(b) {
            const ang = Math.atan2(b.vy, b.vx), cx = b.x + b.w / 2, cy = b.y + b.h / 2, sp = Math.hypot(b.vx, b.vy) || 1;
            ctx.save();
            ctx.lineCap = 'round'; ctx.lineWidth = 9;
            ctx.strokeStyle = 'rgba(255,216,77,0.35)';
            ctx.beginPath(); ctx.moveTo(cx - b.vx / sp * 12 - b.vy / sp * 4, cy - b.vy / sp * 12 + b.vx / sp * 4); ctx.lineTo(cx - b.vx / sp * 38 - b.vy / sp * 4, cy - b.vy / sp * 38 + b.vx / sp * 4); ctx.stroke();
            ctx.strokeStyle = 'rgba(168,85,247,0.4)';
            ctx.beginPath(); ctx.moveTo(cx - b.vx / sp * 12 + b.vy / sp * 4, cy - b.vy / sp * 12 - b.vx / sp * 4); ctx.lineTo(cx - b.vx / sp * 38 + b.vy / sp * 4, cy - b.vy / sp * 38 - b.vx / sp * 4); ctx.stroke();
            EvoA.bloom(cx, cy, 22, '255,236,170', 0.45);
            ctx.restore();
            bgDrawSword(cx, cy, ang - 0.12, 40, 9, 'dark');
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            bgDrawSword(cx, cy, ang + 0.12, 40, 8, 'light');
            ctx.restore();
        },
    });
    // ---------- Hình ảnh Kiếm Quang Ám ----------
    EvoBodyKit.effects.bgPair = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, ang = p.id === 1 ? -Math.PI / 2 : Math.PI / 2;
            const late = f.life < 24, blink = late && (f.life >> 2) % 2;
            ctx.save();
            for (let i = 0; i < 2; i++) {
                const s = pairPos(p, i), bob = Math.sin(age * 0.16 + i * 2) * 2.5;
                bgChargeRing(s.x, s.y + bob, 16, 1 - f.life / f.maxLife, i ? '#c026d3' : GOLD);
                bgDrawSword(s.x, s.y + bob, ang + (i ? 0.18 : -0.18), 38, 8, i ? 'dark' : 'light', blink ? 0.6 : 1);
            }
            // dây nối Quang–Ám: gợi ý "nhấp Bắn để hợp kiếm"
            const q = pairPos(p, 0), a = pairPos(p, 1);
            ctx.globalAlpha = 0.5 + 0.3 * Math.sin(age * 0.3);
            const g = ctx.createLinearGradient(q.x, 0, a.x, 0); g.addColorStop(0, GOLD); g.addColorStop(1, VIO);
            ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.lineDashOffset = -age;
            ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(a.x, a.y); ctx.stroke(); ctx.setLineDash([]);
            ctx.globalAlpha = 1; ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff7d6';
            if (typeof drawWorldText === 'function') drawWorldText(ctx, 'BẮN = HỢP KIẾM', (q.x + a.x) / 2, q.y + K.dir(p) * 26);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.bgFuse = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(f.x, f.y, 40 * (1 - k) + 10, '255,236,170', 0.8 * (1 - k));
            EvoA.ring(f.x, f.y, 10 + 40 * k, GOLD, 3 * (1 - k) + 1, 1 - k, 14);
            EvoA.ring(f.x, f.y, 6 + 30 * k, VIO, 2 * (1 - k) + 1, 1 - k, 14);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.bgPillar = {
        draw(f) {
            const k = 1 - f.life / f.maxLife, w = 26 * (1 - k) + 4;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const g = ctx.createLinearGradient(f.x - w, 0, f.x + w, 0);
            g.addColorStop(0, 'rgba(255,216,77,0)'); g.addColorStop(0.5, `rgba(255,246,200,${0.85 * (1 - k)})`); g.addColorStop(1, 'rgba(255,216,77,0)');
            ctx.fillStyle = g; ctx.fillRect(f.x - w, f.y - 140, w * 2, 280);
            EvoA.ring(f.x, f.y, 14 + 50 * k, '#c026d3', 3 * (1 - k) + 1, 1 - k, 14);
            ctx.restore();
        },
    };
    // Kiếm Quang Ám của Tuyệt Kỹ: hiện ở quạt, xoay theo địch, vạch ngắm; 9 tick cuối khoá (đỏ)
    EvoBodyKit.effects.bgAim = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), s = bgFanPos(p, f.i), age = f.maxLife - f.life;
            if (!e) return;
            const v = aimVelocity(s.x, s.y, e, 8.5, false), late = f.life < 15, k = Math.min(1, age / 10);
            ctx.save();
            ctx.globalAlpha = 0.35 + 0.5 * k; ctx.strokeStyle = late ? '#ff4d4d' : 'rgba(255,216,77,0.8)'; ctx.lineWidth = late ? 2 : 1.2;
            ctx.setLineDash([6, 5]); ctx.lineDashOffset = -age;
            ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(v.angle) * 240, s.y + Math.sin(v.angle) * 240); ctx.stroke();
            ctx.setLineDash([]); ctx.globalAlpha = k;
            bgChargeRing(s.x, s.y, 16, age / f.maxLife, late ? '#ff5252' : GOLD);
            bgDrawSword(s.x, s.y, v.angle - 0.1, 38 * (0.6 + 0.4 * k), 8, 'dark');
            ctx.globalCompositeOperation = 'lighter';
            bgDrawSword(s.x, s.y, v.angle + 0.1, 38 * (0.6 + 0.4 * k), 7, 'light');
            ctx.restore();
        },
    };
    // Giáp kiếm bất tử khi niệm Tuyệt Kỹ
    EvoBodyKit.effects.bgAegis = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 16);
            ctx.save();
            EvoA.dim(0.35 * a, '14,8,2');
            EvoA.edge(p.id, '255,216,77', 0.45 * a, 120);
            ctx.restore();
        },
        over(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 10, 14);
            const x = EvoA.cx(p), y = EvoA.cy(p);
            ctx.globalAlpha = a;
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(x, y, 48, '255,216,77', 0.4);
            // 8 kiếm nhỏ xoay quanh xe = giáp bất tử
            for (let i = 0; i < 8; i++) {
                const an = age * 0.05 + i * Math.PI / 4, R = 30;
                ctx.save(); ctx.globalCompositeOperation = 'source-over';
                bgDrawSword(x + Math.cos(an) * R, y + Math.sin(an) * R, an + Math.PI / 2, 18, 4, i % 2 ? 'dark' : 'light', a);
                ctx.restore();
            }
            EvoA.ring(x, y, 36 + Math.sin(age * 0.2) * 1.5, '#fff1b0', 2, 0.8, 16);
            ctx.globalCompositeOperation = 'source-over';
            ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1b0';
            if (typeof drawWorldText === 'function') drawWorldText(ctx, 'BẤT TỬ', x, p.id === 1 ? p.y + p.h + 18 : p.y - 10);
        },
    };
    EvoBodyKit.effects.bgBlock = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 36 + k * 10, '#ffffff', 3 * (1 - k), 1 - k, 16);
        },
    };

    // ---------- Tuyệt Kỹ ----------
    const ULT_LOCK = 48, ULT_HIT = 78;
    EvoBodyKit.effects.bgUlt = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life;
            if (!e) return;
            if (age < ULT_LOCK) { f.x += Math.max(-3.2, Math.min(3.2, (EvoA.cx(e) - f.x) * 0.2)); f.y = EvoA.cy(e); }
            if (age === ULT_HIT) {
                const hit = Math.abs(EvoA.cx(e) - f.x) < 38 + e.w / 2 && e.hp > 0;
                if (hit) {
                    if (e.hp / e.maxHp <= 0.3) addFloatingText(f.x, f.y + (e.id === 1 ? -26 : 30), 'CHÉM ĐÔI!', GOLD, 19);
                    EvoA.hit(p, e, e.maxHp * 0.35 * Math.max(1, p.damage / 1.5), 0.3, { isPiercing: true });
                    if (e.hp > 0) { e.silenceTimer = Math.max(e.silenceTimer || 0, 120); addFloatingText(EvoA.cx(e), e.y - 14, 'CÂM LẶNG', VIO, 12); }
                }
                explosions.push(new Explosion(f.x, f.y, 70, 'rgba(255, 216, 77,', 0, p));
                spawnSparkParticles(f.x, f.y, GOLD, 18);
                triggerScreenShake(12, 16);
                if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 22);
            const H = canvas.height, sky = p.id === 1 ? 0 : H, sg = p.id === 1 ? 1 : -1;
            ctx.save();
            EvoA.dim(0.5 * a, '14,8,2');
            // vết nứt trời (sau lưng địch) mở dần
            const open = Math.min(1, age / 30);
            ctx.globalAlpha = a;
            ctx.strokeStyle = GOLD; ctx.lineWidth = 3; EvoA.glow(GOLD, 18);
            ctx.beginPath(); ctx.moveTo(f.x - 120 * open, sky + sg * 6);
            for (let i = 0; i <= 8; i++) { const x = f.x - 120 * open + (240 * open) * i / 8; ctx.lineTo(x, sky + sg * (6 + (EvoA.R(f.seed, i) * 18) * open)); }
            ctx.stroke();
            EvoA.bloom(f.x, sky + sg * 10, 110 * open, '255,216,77', 0.55);
            // vùng giáng: theo dõi (vàng) -> khoá (đỏ)
            const locked = age >= ULT_LOCK, k = Math.max(0, Math.min(1, (age - ULT_LOCK) / (ULT_HIT - ULT_LOCK)));
            if (age < ULT_HIT) {
                ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.55);
                EvoA.warnCircle(0, 0, 46, k, locked, GOLD, age);
                ctx.restore();
            }
            // thanh kiếm khổng lồ treo phía giữa sân, mũi chĩa vào địch, khoá xong thì giáng
            const L = 190, kf = age < ULT_LOCK ? 0 : Math.min(1, (age - ULT_LOCK) / (ULT_HIT - ULT_LOCK));
            const dist = 40 + 200 * (1 - kf * kf * kf) + Math.sin(age * 0.2) * (1 - kf) * 4, tipY = f.y + sg * dist;
            ctx.save();
            ctx.globalAlpha = a * Math.min(1, age / 10);
            EvoA.glow(age >= ULT_HIT ? '#ffffff' : VIO, 24);
            const ang = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
            bgDrawSword(f.x, tipY + sg * L / 2, ang, L, 34, 'dark', 1);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = a * 0.55;
            bgDrawSword(f.x, tipY + sg * L / 2, ang, L * 0.9, 16, 'light', 1);
            ctx.restore();
            // khe chém sau khi giáng
            const k2 = (age - ULT_HIT) / 30;
            if (k2 >= 0 && k2 < 1) {
                ctx.globalAlpha = 1 - k2;
                ctx.fillStyle = '#fff6c8'; EvoA.glow(GOLD, 20);
                ctx.fillRect(f.x - 3 - 8 * (1 - k2), 0, 6 + 16 * (1 - k2), H);
                EvoA.ring(f.x, f.y, 40 + k2 * 80, GOLD, 4 * (1 - k2) + 1, 1 - k2, 16);
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.bgCall = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + k * 34, GOLD, 3 * (1 - k) + 1, 1 - k, 14);
        },
    };
    // Đếm Phá Thiên: chấm vàng trên xe khi ≥ 5/10 (sẵn điều kiện Tuyệt Kỹ)
    EvoFx.body('blade_god', {
        over(p) {
            if (!K.has(p, 4)) return;
            const c = cnt(p), up = p.id === 1 ? -1 : 1, y = EvoA.cy(p) + up * (p.h / 2 + 8);
            ctx.save();
            for (let i = 0; i < 10; i++) {
                ctx.fillStyle = i < c ? (c >= 5 ? GOLD : '#c084fc') : 'rgba(255,255,255,0.15)';
                ctx.fillRect(EvoA.cx(p) - 15 + i * 3, y, 2, 3);
            }
            ctx.restore();
        },
    });
})();

EvoFx.theme('blade_god', {
    c1: '#ffd84d', c2: '#d946ef', dark: '#140a02', slogan: 'Vạn kiếm quy tông — một kiếm định càn khôn',
    sfx: [[0, 110, 'sawtooth', 0.5, 0.16], [200, 1760, 'sine', 0.2, 0.06], [650, 55, 'sawtooth', 0.6, 0.2]],
    icon(g, mode) {
        if (mode === 'ult') { // kiếm lớn chúc xuống + vết nứt
            g.fillRect(-2, -10, 4, 16); g.beginPath(); g.moveTo(-2, 6); g.lineTo(0, 12); g.lineTo(2, 6); g.fill();
            g.fillRect(-7, -6, 14, 2.5);
            g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, -11); g.lineTo(-6, -9); g.lineTo(-3, -12); g.moveTo(3, -12); g.lineTo(7, -9); g.lineTo(12, -11); g.stroke();
        } else { // 2 kiếm Quang – Ám bắt chéo
            for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.5); g.fillRect(-1, -9, 2, 15); g.beginPath(); g.moveTo(-2.5, -9); g.lineTo(0, -13); g.lineTo(2.5, -9); g.fill(); g.fillRect(-4, 5, 8, 2); g.restore(); }
        }
    },
});
