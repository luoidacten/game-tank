// ==========================================
// Pháo Điện (phao_dien) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐIỆN NỐI CAO THẾ: NHẤP nhanh khi Năng Lượng ≥ 60 -> tốn 60, vạch cảnh báo 0.3s dọc cột rồi
//   phóng luồng điện cực mạnh: 1.5 dame + EMP địch 3s (Câm Lặng + tắt mọi nội tại / Skill / Nộ). Hồi 8s.
// Evo 4 CẦU SÉT (Skill, CD 12s): quả cầu điện bay chậm xuyên tường tới làn địch tại trục X của bạn rồi đứng yên 5s
//   (bán kính 70px). KHÔNG gây sát thương: địch trong cầu bị giật liên tục -> EMP (Câm Lặng, ngắt tụ lực, tắt nội tại);
//   vật triệu hồi trong cầu bị vô hiệu. Đạn địch bay qua cầu bị TẨY thành đạn thường không hiệu ứng;
//   đạn nổ thì phát nổ ngay tại chỗ chạm.
// Nộ: +6/giây khi tia đang nối với Điện Tích đầy, +10 mỗi lần Điện Nối Cao Thế trúng.
// Tuyệt Kỹ LÔI ĐÌNH VẠN QUÂN (xem effects.pdUlt bên dưới).
//   thêm sét giáng 3% Max HP mỗi 0.2s (trần 60% Max HP). Kết liễu: địch ≤ 20% trong cột -> CHÁY ĐEN.
// Combo 3+4: Cầu Sét DẪN ĐIỆN — chiếu cột điện vào cầu thì cầu nở to (tới 105px) và phóng điện vào địch trong cầu
//   bằng 50% sát thương cơ bản / giây.
// ==========================================
const PD_E3_COST = 60, PD_E3_CD = 480, PD_BALL_R = 70, PD_BALL_STAY = 300, PD_ULT_T = 240;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function balls(p) { return bodyEffects.filter(f => f instanceof EvoPilotFx && f.active && f.kind === 'pdBall' && f.side === p.id); }
    const PD_CHARGE_T = 720, PD_STOP_MIN = 18;
    function stopBall(p) {
        // chỉ dừng khi cầu đã bay ≥ 0.3s: tránh nút cảm ứng nảy 2 lần làm cầu dừng ngay khi vừa bấm
        const f = balls(p).filter(b => { const a = b.maxLife - b.life; return a < b.travel && a >= PD_STOP_MIN; }).pop();
        if (!f) return false;
        const age = f.maxLife - f.life;
        f.life = PD_BALL_STAY; f.maxLife = age + PD_BALL_STAY; f.travel = age; f.ty = f.y;
        addFloatingText(f.x, f.y - 14, '⏸ DỪNG', '#7dd3fc', 12);
        spawnSparkParticles(f.x, f.y, '#bae6fd', 10);
        return true;
    } // 1+4: hồi 1 lượt Cầu Sét mỗi 12s, tích tối đa 2
    function inCircle(o, x, y, r) {
        const nx = Math.max(o.x, Math.min(x, o.x + (o.w || 0))), ny = Math.max(o.y, Math.min(y, o.y + (o.h || 0)));
        return Math.hypot(x - nx, y - ny) <= r;
    }

    // ---------- Evo 3: Điện Nối Cao Thế ----------
    PdEvo3.onTap = function (p) {
        if (!K.has(p, 3) || p.pdE3CD > 0 || p.pdEnergy < PD_E3_COST || p.pdOverload > 0 || EvoSystem.blocked(p)) return;
        p.pdEnergy -= PD_E3_COST;
        p.pdE3CD = PD_E3_CD - (K.combo(p, '1+3') ? 120 : 0);
        const half = pdHalf(p) * (K.combo(p, '1+3') ? 1.5 : 1);
        scheduleHitscan(p, 18, '#facc15', half * 2, () => {
            const e = K.enemy(p), x = EvoA.cx(p);
            K.fx(p, 'pdArc', 22, { x, half });
            triggerScreenShake(5, 10);
            EvoA.sfx('playExplosion');
            if (!e || e.hp <= 0 || Math.abs(EvoA.cx(e) - x) > half + e.w / 2) return;
            const n = pdNozzle(p);
            if (pdReach(p, n) + e.h < Math.abs(EvoA.cy(e) - n.y)) return; // tường chặn
            e.takeDamage(1.5 * p.damage, p, { isPiercing: true });
            applyEMP(e, 180, p);
            EvoSystem.gain(p, 'emp', 10);
            if (K.combo(p, '2+3')) { // Hồi Lưu: +2 lớp Giáp Điện, hoàn 30 Năng Lượng
                p.pdArmor = Math.min(3, (p.pdArmor || 0) + 2); p.pdEnergy = Math.min(100, p.pdEnergy + 30);
                addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? p.h + 16 : -10), '🛡 HỒI LƯU', '#a5f3fc', 12);
            }
            addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -20 : e.h + 26), '⚡ EMP 3s', '#facc15', 15);
            spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#facc15', 16);
        }, EvoA.cx(p));
        p.pdOn = false;
    };

    K.register('phao_dien', {
        balance: { // docs/evo-pilot/phao_dien.md
            '1+3': {}, '1+4': {}, '2+3': {}, '2+4': {}, '3+4': {}, '1+2+3+4': {},
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, ch: 2, rc: 0 }); p.pdUltT = 0; p.pdE3CD = 0; },
        update(p, inp) {
            const d = p.evoPilot;
            // Bấm Skill lần 2 khi cầu đang bay -> cầu dừng lại tại chỗ
            const kp = !!(inp && inp.k) && !d.kWas; d.kWas = !!(inp && inp.k);
            if (kp && p.skillCd > 0) stopBall(p);
            if (p.pdE3CD > 0) p.pdE3CD--;
            if (K.combo(p, '1+4')) { // tích 2 lượt Cầu Sét
                if (d.ch < 2 && ++d.rc >= PD_CHARGE_T) { d.ch++; d.rc = 0; }
                p.skillCd = d.ch > 0 ? 0 : PD_CHARGE_T - d.rc;
            }
            if (p.pdLinked && p.pdCharge >= 1 && d.t % 10 === 0) EvoSystem.gain(p, 'shock', 1);
            // Tuyệt Kỹ
            if (p.pdUltT > 0) {
                p.pdUltT--;
                if (p.pdUltT <= 0) p.pdOn = false;
            }
        },
        skill(p) {
            if (stopBall(p)) return false;
            if (balls(p).some(b => b.maxLife - b.life < PD_STOP_MIN)) return false; // chống nảy nút
            const two = K.combo(p, '1+4'), d = p.evoPilot;
            if (groundedBlock(p) || balls(p).length >= (two ? 2 : 1) || (two && d.ch <= 0)) return false;
            if (two) d.ch--;
            const e = K.enemy(p), x = EvoA.cx(p), y0 = EvoA.muzzle(p), ty = e ? EvoA.cy(e) : (p.id === 1 ? 60 : canvas.height - 60);
            const travel = Math.max(20, Math.ceil(Math.abs(ty - y0) / 4));
            const r0 = two ? 90 : PD_BALL_R;
            K.fx(p, 'pdBall', travel + PD_BALL_STAY, { x, y: y0, ty, r: r0, r0, travel, fed: 0, zap: 0 });
            if (K.combo(p, '2+4')) { // cầu điện cho giáp khi dùng skill
                p.pdArmor = Math.min(3, (p.pdArmor || 0) + 2); p.pdIdleT = 0;
                addFloatingText(x, p.y + (p.id === 1 ? p.h + 16 : -10), '🛡 GIÁP ĐIỆN +2', '#a5f3fc', 12);
            }
            addFloatingText(x, p.y + (p.id === 1 ? -18 : p.h + 22), '🔮 CẦU SÉT', '#7dd3fc', 13);
            EvoA.sfx('playPowerup');
        },
        ultimate(p) {
            EvoA.budget(p, 0.6);
            EvoA.cap(p, PD_ULT_T * (K.combo(p, '1+2+3+4') ? 1.5 : 1));
            p.pdUltT = Math.round(PD_ULT_T * (K.combo(p, '1+2+3+4') ? 1.5 : 1));
            p.pdOn = true; p.pdOverload = 0; p.pdEnergy = 100;
            const e = K.enemy(p);
            K.fx(p, 'pdUlt', p.pdUltT, { y: e ? EvoA.cy(e) : 0, strikes: [], hits: [], n: 0, seed: (p.pdTick || 0) % 97 });
            triggerScreenShake(4, 10);
        },
        bot(p, e, aligned, inp, t) {
            if (!K.has(p, 3) || p.pdUltT > 0) return;
            const d = p.evoPilot;
            if (d.botTap > 0) { inp.s = --d.botTap > 0; return; }
            if (aligned && !(p.pdE3CD > 0) && p.pdEnergy >= PD_E3_COST + 5 && t % 30 === 0) { d.botTap = 5; inp.s = true; }
        },
        botSkill(p, e) {
            const incoming = (e.bullets || []).some(b => Math.abs((b.x || 0) - EvoA.cx(p)) < 60);
            return incoming || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50;
        },
    });

    // ---------- Cầu Sét ----------
    EvoBodyKit.effects.pdBall = {
        update(f, p) {
            const age = f.maxLife - f.life, e = K.enemy(p);
            if (age < f.travel) f.y += (f.ty - f.y) / Math.max(1, f.travel - age);
            const arrived = age >= f.travel;
            // 1+4: hai cầu gần nhau hút vào nhau rồi PHÁT NỔ (sát thương lớn + EMP)
            if (arrived && !f.boom) {
                const o = balls(p).find(g => g !== f && !g.boom && g.maxLife - g.life >= g.travel && Math.hypot(g.x - f.x, g.y - f.y) < 240);
                if (o) {
                    const dist = Math.hypot(o.x - f.x, o.y - f.y);
                    if (dist < 24) {
                        f.boom = o.boom = 1; f.life = o.life = 1;
                        const mx = (f.x + o.x) / 2, my = (f.y + o.y) / 2;
                        explosions.push(new Explosion(mx, my, 130, 'rgba(125, 211, 252,', 2 * p.damage, p));
                        if (e && e.hp > 0 && inCircle(e, mx, my, 130)) { applyEMP(e, 180, p); addFloatingText(mx, my, '💥 SIÊU NỔ ĐIỆN', '#facc15', 16); }
                        triggerScreenShake(9, 16); EvoA.sfx('playExplosion');
                        spawnSparkParticles(mx, my, '#e0f2fe', 26);
                        return;
                    }
                    const step = Math.min(dist / 2, 0.4 + 60 / Math.max(30, dist)); // càng gần hút càng mạnh
                    f.x += (o.x - f.x) / dist * step; f.y += (o.y - f.y) / dist * step;
                    f.pull = 1;
                } else f.pull = 0;
            }
            // Combo 3+4: dẫn điện khi cột điện chiếu vào cầu
            f.fed = 0;
            if (K.combo(p, '3+4') && p.pdOn && Math.abs(f.x - EvoA.cx(p)) <= pdHalf(p) + f.r * 0.5) {
                f.fed = 1; f.r = Math.min((f.r0 || PD_BALL_R) * 1.5, f.r + 1);
            } else if (f.r > (f.r0 || PD_BALL_R)) f.r = Math.max(f.r0 || PD_BALL_R, f.r - 0.5);
            // Địch trong cầu: giật liên tục -> EMP
            if (arrived && e && e.hp > 0 && inCircle(e, f.x, f.y, f.r)) {
                applyEMP(e, 20, p, { noSilence: true }); // Cầu Sét: không Câm Lặng, chỉ tắt nội tại
                if (++f.zap % 15 === 0) spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#7dd3fc', 5);
                if (f.fed && f.zap % 30 === 0) e.takeDamage(0.25 * p.damage, p, { isDot: true });
            }
            // Vật triệu hồi trong cầu bị vô hiệu
            if (arrived && e && typeof ovEnemySummons === 'function') {
                for (const o of ovEnemySummons(e)) if (inCircle(o, f.x, f.y, f.r)) o.empDisabled = Math.max(o.empDisabled || 0, 20);
            }
            // Đạn địch qua cầu: đạn nổ -> nổ tại chỗ; đạn khác -> tẩy thành đạn thường
            if (!e || !e.bullets) return;
            for (let i = e.bullets.length - 1; i >= 0; i--) {
                const b = e.bullets[i];
                if (!b || b.pdStripped || b.isRaycast) continue;
                const bx = b.x + (b.w || 0) / 2, by = b.y + (b.h || 0) / 2;
                if (Math.hypot(bx - f.x, by - f.y) > f.r) continue;
                e.bullets.splice(i, 1);
                spawnSparkParticles(bx, by, '#bae6fd', 5);
                if (b.isExplosive || b.isRocket || b.explosionRadius) {
                    explosions.push(new Explosion(bx, by, Math.max(30, b.explosionRadius || 45), 'rgba(255, 140, 40,', Math.max(0, b.dmg || 1), e));
                    continue;
                }
                const w = Math.min(b.w || 6, 8), h = Math.min(b.h || 8, 12);
                const v = Math.max(2, Math.hypot(b.vx || 0, b.vy || 0));
                const k = Math.min(1, C.bulletSpeed / v);
                spawnBullet(e, { x: bx - w / 2, y: by - h / 2, w, h, vx: (b.vx || 0) * k, vy: (b.vy || 0) * k || (e.id === 1 ? -1 : 1) * C.bulletSpeed, dmg: Math.min(b.dmg || 1, e.damage || 1), pdStripped: true });
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, t = age;
            const a = Math.min(1, f.life / 20, age / 6), r = f.r, arrived = age >= f.travel;
            ctx.save(); ctx.globalAlpha = a;
            ctx.globalCompositeOperation = 'lighter';
            // quầng
            const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, r);
            g.addColorStop(0, 'rgba(224,242,254,0.55)'); g.addColorStop(0.35, 'rgba(56,189,248,0.25)'); g.addColorStop(1, 'rgba(14,116,144,0.04)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.fill();
            // lõi
            ctx.fillStyle = '#f0f9ff'; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 22;
            ctx.beginPath(); ctx.arc(f.x, f.y, 9 + Math.sin(t * 0.4) * 2, 0, Math.PI * 2); ctx.fill();
            // tia sét toả trong cầu
            ctx.strokeStyle = f.fed ? 'rgba(250,204,21,0.9)' : 'rgba(186,230,253,0.85)'; ctx.lineWidth = 1.4;
            const seed = Math.floor(t / 3);
            for (let i = 0; i < 6; i++) {
                const an = EvoA.R(seed, i) * Math.PI * 2, rr = r * (0.55 + 0.4 * EvoA.R(seed, i + 9));
                pdBolt(f.x, f.y, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr, seed + i, 6, 5);
            }
            // vành
            ctx.shadowBlur = 10; ctx.strokeStyle = arrived ? 'rgba(125,211,252,0.7)' : 'rgba(125,211,252,0.35)'; ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t;
            ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            // dẫn điện (3+4): sét nối từ nòng tới cầu
            if (f.fed) {
                const n = pdNozzle(p);
                ctx.strokeStyle = 'rgba(250,204,21,0.8)'; ctx.lineWidth = 2.5;
                pdBolt(n.x, n.y, f.x, f.y, seed + 40, 12, 8);
            }
            // tia giật vào địch trong cầu
            const e = K.enemy(p);
            if (arrived && e && inCircle(e, f.x, f.y, r)) {
                ctx.strokeStyle = 'rgba(224,242,254,0.95)'; ctx.lineWidth = 1.8;
                pdBolt(f.x, f.y, EvoA.cx(e), EvoA.cy(e), seed + 77, 8, 6);
            }
            ctx.restore();
        },
    };
    // Vệt luồng điện cực mạnh (Evo 3)
    EvoBodyKit.effects.pdArc = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = f.life / f.maxLife, n = pdNozzle(p);
            const yEnd = p.id === 1 ? 0 : canvas.height;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = `rgba(250,204,21,${0.25 * k})`;
            ctx.fillRect(f.x - f.half, Math.min(n.y, yEnd), f.half * 2, Math.abs(yEnd - n.y));
            ctx.shadowColor = '#facc15'; ctx.shadowBlur = 24;
            for (let i = 0; i < 3; i++) {
                ctx.strokeStyle = i ? `rgba(254,240,138,${k})` : `rgba(255,255,255,${k})`; ctx.lineWidth = i ? 3 : 6 * k + 1;
                pdBolt(f.x + (i - 1) * f.half * 0.4, n.y, f.x + (i - 1) * f.half * 0.3, yEnd, f.life + i * 13, 14, 12);
            }
            ctx.restore();
        },
    };
    // Tuyệt Kỹ LÔI ĐÌNH VẠN QUÂN: mây giông phủ sau lưng địch, sét đánh liên tục xuống làn địch (vòng cảnh báo 0.5s,
    //   né được), mỗi đòn 7% Max HP + EMP 0.7s và giật mọi vật quanh đó; cuối cùng THIÊN LÔI khổng lồ bám địch rồi
    //   khoá 0.5s: 20% Max HP, địch ≤ 20% -> CHÁY ĐEN. Trần 60% Max HP (EvoA.budget + cap).
    function ultStrike(p, f, s) {
        const e = K.enemy(p), [x, , r, big] = s;
        f.hits.push([Math.round(x), f.maxLife - f.life, r, big]);
        if (f.hits.length > 8) f.hits.shift();
        if (e && e.hp > 0 && Math.abs(EvoA.cx(e) - x) <= r + e.w * 0.35) {
            if (big && e.hp / e.maxHp <= 0.2) addFloatingText(x, f.y + (e.id === 1 ? -28 : 34), 'CHÁY ĐEN!', '#facc15', 18);
            EvoA.hit(p, e, e.maxHp * (big ? 0.2 : 0.07), big ? 0.2 : 0, { isPiercing: true });
            applyEMP(e, big ? 120 : 40, p);
            spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#e0f2fe', big ? 20 : 8);
        }
        [turrets, creatorTurrets, creatorDrones, creatorRobots, necroMinions, ghostDecoys, moneyTrucks, crates].forEach(L => L.forEach(o => {
            if (o && o.active && o.owner !== p && Math.hypot(o.x + (o.w || 0) / 2 - x, o.y + (o.h || 0) / 2 - f.y) < r + 30)
                pdHitSecondary(p, { o, kind: L === crates ? 'crate' : 'obj' }, big ? 3 : 1);
        }));
        explosions.push(new Explosion(x, f.y, r + 10, 'rgba(125, 211, 252,', 0, p));
        triggerScreenShake(big ? 12 : 4, big ? 18 : 8);
        EvoA.sfx('playExplosion');
    }
    EvoBodyKit.effects.pdUlt = {
        update(f, p) {
            const age = f.maxLife - f.life, e = K.enemy(p), endBig = f.maxLife - 10;
            if (e) f.y = EvoA.cy(e);
            const step = f.maxLife > 300 ? 13 : 18;
            if (age >= 12 && age < endBig - 70 && (age - 12) % step === 0 && e) {
                const off = (EvoA.R(f.seed, f.n++) - 0.5) * 110;
                f.strikes.push([Math.max(10, Math.min(canvas.width - 10, EvoA.cx(e) + off * (f.n % 3 === 0 ? 0 : 1))), age, 44, 0]);
            }
            if (age === endBig - 60 && e) f.strikes.push([EvoA.cx(e), age, 72, 1]);
            for (let i = f.strikes.length - 1; i >= 0; i--) {
                const s = f.strikes[i], warn = s[3] ? 60 : 30;
                if (s[3] && age - s[1] < 30 && e) s[0] += Math.max(-3, Math.min(3, (EvoA.cx(e) - s[0]) * 0.2)); // Thiên Lôi bám địch
                if (age - s[1] >= warn) { ultStrike(p, f, s); f.strikes.splice(i, 1); }
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const skyY = p.id === 1 ? 0 : canvas.height, H = canvas.height, W = canvas.width;
            ctx.save();
            EvoA.dim(0.42 * a, '2,8,22');
            ctx.globalAlpha = a;
            // dải mây giông phía sau lưng địch
            const band = H * 0.16, by = p.id === 1 ? 0 : H - band;
            const g = ctx.createLinearGradient(0, skyY, 0, p.id === 1 ? band : H - band);
            g.addColorStop(0, 'rgba(15,23,42,0.95)'); g.addColorStop(1, 'rgba(15,23,42,0)');
            ctx.fillStyle = g; ctx.fillRect(0, by, W, band);
            ctx.fillStyle = 'rgba(30,41,59,0.7)';
            for (let i = 0; i < 9; i++) {
                const cx = (i / 8) * W + Math.sin(age * 0.02 + i) * 10, cy = skyY + (p.id === 1 ? 1 : -1) * (10 + (i % 3) * 8);
                ctx.beginPath(); ctx.ellipse(cx, cy, 34, 14, 0, 0, Math.PI * 2); ctx.fill();
            }
            // mây loé sáng khi có sét
            const last = f.hits[f.hits.length - 1], since = last ? age - last[1] : 99;
            if (since < 10) { ctx.fillStyle = `rgba(186,230,253,${0.35 * (1 - since / 10) * (last[3] ? 2 : 1)})`; ctx.fillRect(0, by, W, band); }
            if (last && last[3] && since < 8) { ctx.fillStyle = `rgba(224,242,254,${0.3 * (1 - since / 8)})`; ctx.fillRect(0, 0, W, H); }
            // vòng cảnh báo
            f.strikes.forEach(s => {
                const warn = s[3] ? 60 : 30, k = Math.min(1, (age - s[1]) / warn), locked = s[3] ? age - s[1] >= 30 : true;
                ctx.save(); ctx.translate(s[0], f.y); ctx.scale(1, 0.6);
                EvoA.warnCircle(0, 0, s[2], k, locked, s[3] ? '#facc15' : '#7dd3fc', age);
                ctx.restore();
                if (s[3]) { ctx.strokeStyle = 'rgba(250,204,21,0.35)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(s[0], skyY); ctx.lineTo(s[0], f.y); ctx.stroke(); ctx.setLineDash([]); }
            });
            // sét vừa đánh
            ctx.globalCompositeOperation = 'lighter';
            f.hits.forEach(([x, t0, r, big], i) => {
                const k = (age - t0) / (big ? 22 : 14);
                if (k < 0 || k >= 1) return;
                ctx.shadowColor = big ? '#facc15' : '#38bdf8'; ctx.shadowBlur = 24;
                ctx.strokeStyle = big ? `rgba(254,240,138,${1 - k})` : `rgba(125,211,252,${1 - k})`; ctx.lineWidth = (big ? 14 : 6) * (1 - k) + 2;
                pdBolt(x, skyY, x, f.y, t0 + i, big ? 22 : 14, 10);
                ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = (big ? 5 : 2) * (1 - k) + 1;
                pdBolt(x, skyY, x, f.y, t0 + i, big ? 22 : 14, 10);
                for (let j = 0; j < (big ? 6 : 3); j++) { // nhánh toả ở điểm đánh
                    const an = EvoA.R(t0, j) * Math.PI * 2;
                    pdBolt(x, f.y, x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.6, t0 + j, 6, 4);
                }
            });
            ctx.restore();
        },
    };
})();

EvoFx.theme('phao_dien', {
    c1: '#7dd3fc', c2: '#facc15', dark: '#04121f', slogan: 'Đứng trong cột điện — cháy đen',
    sfx: [[0, 110, 'sawtooth', 0.4, 0.12], [0, 880, 'square', 0.2, 0.04], [250, 1760, 'sine', 0.15, 0.05], [600, 60, 'sawtooth', 0.5, 0.15]],
    icon(g, mode) {
        if (mode === 'ult') { // tia sét lớn
            g.beginPath(); g.moveTo(3, -13); g.lineTo(-6, 1); g.lineTo(0, 1); g.lineTo(-3, 13); g.lineTo(7, -3); g.lineTo(1, -3); g.closePath(); g.fill();
        } else { // quả cầu sét
            g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(0, 0, 3.5, 0, Math.PI * 2); g.fill();
            g.lineWidth = 1.2;
            for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); g.lineTo(Math.cos(a + 0.3) * 7, Math.sin(a + 0.3) * 7); g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); g.stroke(); }
        }
    },
});
