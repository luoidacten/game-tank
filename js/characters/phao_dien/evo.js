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
// Tuyệt Kỹ SIÊU TỤ ĐIỆN (4s): cột điện rộng 160px, không tốn năng lượng, Điện Tích đầy ngay, EMP liên tục địch trong cột,
//   thêm sét giáng 3% Max HP mỗi 0.2s (trần 60% Max HP). Kết liễu: địch ≤ 20% trong cột -> CHÁY ĐEN.
// Combo 3+4: Cầu Sét DẪN ĐIỆN — chiếu cột điện vào cầu thì cầu nở to (tới 105px) và phóng điện vào địch trong cầu
//   bằng 50% sát thương cơ bản / giây.
// ==========================================
const PD_E3_COST = 60, PD_E3_CD = 480, PD_BALL_R = 70, PD_BALL_STAY = 300, PD_ULT_T = 240;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function balls(p) { return bodyEffects.filter(f => f instanceof EvoPilotFx && f.active && f.kind === 'pdBall' && f.side === p.id); }
    const PD_CHARGE_T = 720; // 1+4: hồi 1 lượt Cầu Sét mỗi 12s, tích tối đa 2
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
        update(p) {
            const d = p.evoPilot;
            if (p.pdE3CD > 0) p.pdE3CD--;
            if (K.combo(p, '1+4')) { // tích 2 lượt Cầu Sét
                if (d.ch < 2 && ++d.rc >= PD_CHARGE_T) { d.ch++; d.rc = 0; }
                p.skillCd = d.ch > 0 ? 0 : PD_CHARGE_T - d.rc;
            }
            if (p.pdLinked && p.pdCharge >= 1 && d.t % 10 === 0) EvoSystem.gain(p, 'shock', 1);
            // Tuyệt Kỹ
            if (p.pdUltT > 0) {
                p.pdUltT--;
                const e = K.enemy(p);
                if (p.pdLinked && e && e.hp > 0) {
                    applyEMP(e, 20, p);
                    if (p.pdUltT % 12 === 0) {
                        if (e.hp / e.maxHp <= 0.2) addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -24 : e.h + 30), 'CHÁY ĐEN!', '#facc15', 17);
                        EvoA.hit(p, e, e.maxHp * 0.03, 0.2, { isPiercing: true });
                        spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#e0f2fe', 6);
                    }
                }
                if (p.pdUltT <= 0) p.pdOn = false;
            }
        },
        skill(p) {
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
            K.fx(p, 'pdUlt', p.pdUltT, {});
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
                applyEMP(e, 20, p);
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
    // Tuyệt Kỹ: viền điện hai mép màn + cột rộng đã do logic vẽ
    EvoBodyKit.effects.pdUlt = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            ctx.save();
            EvoA.dim(0.35 * a, '2,10,24');
            ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(125,211,252,0.6)'; ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) {
                const x = (i % 2) ? canvas.width - 4 : 4, s = Math.floor(age / 3) + i * 5;
                pdBolt(x, canvas.height * (i < 2 ? 0 : 0.5), x, canvas.height * (i < 2 ? 0.5 : 1), s, 10, 10);
            }
            EvoA.bloom(EvoA.cx(p), EvoA.muzzle(p), 40, '125,211,252', 0.7);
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
