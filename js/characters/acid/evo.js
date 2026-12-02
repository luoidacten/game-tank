// ==========================================
// Axit Hóa (acid) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Hũ Axit: giữ Bắn 0.5s -> ném hũ vòng cung (bay qua vật cản) vỡ thành vũng ăn mòn 3s (hồi hũ 4s).
//   Skill Rút Tinh Chất: hút 75% Max HP địch bị ăn mòn trong 6s gần nhất thành Max HP tạm (tối đa 1.5).
//   Nộ: +3 mỗi 0.25 Max HP ăn mòn được (+0.5/s, nhận dame).
//   Tuyệt Kỹ MƯA AXIT 4s: mây axit phủ làn địch, −0.2 Max HP/s, khiên tan, chậm nhẹ;
//   cần Độc Hại (Evo 2): Max HP địch ≤ 2 (tổ hợp 2+4: 2.5) -> TAN CHẢY (kết liễu).
// Trạng thái: số thuần trên p.evoPilot; hiệu ứng là EvoPilotFx (NET_CLASSES) -> chạy online.
// ==========================================
if (FEATURE_EVO34) (function () {
    const JAR_HOLD = 30, JAR_CD = 240, JAR_FLIGHT = 34, BUCKET = 15, BUCKETS = 24;
    const GREEN = '#a3e635', PURPLE = '#c026d3';
    const S = EvoScene, K = EvoBodyKit;
    const combo = (p, k) => K.combo(p, k);

    // Ghi Max HP bị ăn mòn theo ô 0.25s (24 ô = 6s gần nhất)
    function logErosion(d, amount) {
        const i = Math.floor(d.t / BUCKET);
        if (d.logAt !== i) {
            const steps = Math.min(BUCKETS, d.logAt === undefined ? BUCKETS : i - d.logAt);
            for (let k = 0; k < steps; k++) { d.log.shift(); d.log.push(0); }
            d.logAt = i;
        }
        d.log[BUCKETS - 1] += amount;
    }
    function eroded(d) { logErosion(d, 0); return d.log.reduce((a, b) => a + b, 0); }

    function throwJar(p) {
        const e = K.enemy(p), d = p.evoPilot;
        const lead = Math.max(-40, Math.min(40, (e._vx || 0) * 18));
        const tx = Math.max(24, Math.min(canvas.width - 24, e.x + e.w / 2 + lead));
        K.fx(p, 'acidJar', JAR_FLIGHT, {
            sx: p.x + p.w / 2, sy: p.id === 1 ? p.y : p.y + p.h,
            tx, ty: e.y + e.h / 2, spin: (Math.random() - 0.5) * 0.6,
        });
        d.jarCd = JAR_CD;
        addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? -16 : p.h + 20), 'HŨ AXIT!', GREEN, 12);
        if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
    }

    function poolSize(p) { return combo(p, '1+3') ? 58 : 36; }

    K.register('acid', {
        balance: {
            '1+2': { hp: 0.7, taken: 1.3 },
            '1+3': { hp: 0.75, taken: 1.3 },
            '1+4': { hp: 0.45, taken: 1.8 },
            '2+3': { hp: 0.65, taken: 1.4 },
            '1+2+3+4': { hp: 0.2, taken: 3.5 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { hold: 0, jarCd: 0, log: new Array(BUCKETS).fill(0), logAt: undefined, lastMax: 0, ultExtend: 0, rageAcc: 0 });
        },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p);
            // Theo dõi Max HP địch bị ăn mòn (đạn, Vùng Ăn Mòn, vũng hũ, mưa axit)
            if (d.lastMax && e.maxHp < d.lastMax && e.hp > 0) {
                const dm = d.lastMax - e.maxHp;
                logErosion(d, dm);
                d.rageAcc += dm;
                if (d.rageAcc >= 0.25) {
                    const n = Math.floor(d.rageAcc / 0.25);
                    d.rageAcc -= n * 0.25;
                    EvoSystem.gain(p, 'erode', Math.min(15, n * 3));
                }
            }
            d.lastMax = e.maxHp;
            if (d.ultExtend > 0 && p.ultActiveTicks > 0) { p.ultActiveTicks += d.ultExtend; d.ultExtend = 0; }
            if (d.jarCd > 0) d.jarCd--;
            if (K.has(p, 3)) {
                d.hold = inp.s ? d.hold + 1 : 0;
                if (d.hold === JAR_HOLD && d.jarCd <= 0) throwJar(p);
            }
        },
        skill(p) {
            const d = p.evoPilot, e = K.enemy(p);
            const amount = Math.min(1.5, eroded(d) * 0.75);
            if (amount < 0.25) return false;
            d.log.fill(0);
            p.maxHp += amount;
            p.hp = Math.min(p.maxHp, p.hp + amount * 0.25);
            K.fx(p, 'acidDrain', 54, { amount: Math.round(amount * 100) / 100 });
            addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? -22 : p.h + 26), `+${amount.toFixed(2)} MAX HP TẠM`, GREEN, 13);
            spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, PURPLE, 12);
            if (soundSystem && !soundSystem.muted && soundSystem.playPowerup) soundSystem.playPowerup();
        },
        ultimate(p) {
            const e = K.enemy(p);
            const life = combo(p, '1+2+3+4') ? 360 : 240;
            K.fx(p, 'acidRain', life + 30, { ly: e.y + e.h / 2, melt: combo(p, '2+4') ? 2.5 : (p.hasUpgrade('evo_acid_2') ? 2 : 0), killed: 0 });
            p.evoPilot.ultExtend = life + 30 - 240;
            triggerScreenShake(5, 18);
        },
        bot(p, e, aligned, inp, t) {
            const d = p.evoPilot;
            if (K.has(p, 3) && d.jarCd <= 0 && Math.abs(e.x - p.x) < 140) inp.s = d.hold < JAR_HOLD + 2;
        },
        botSkill(p) { return eroded(p.evoPilot) >= 0.75; },
    });

    // ---------- Hũ Axit: bay vòng cung, bóng đổ dưới đất, vỡ thành vũng ----------
    K.effects.acidJar = {
        update(f, p) {
            if (f.life !== 1) return;
            const e = K.enemy(p);
            const r = poolSize(p);
            K.fx(p, 'acidPool', 180, { x: f.tx, y: f.ty, r, strong: combo(p, '1+3') ? 1 : 0 });
            K.fx(p, 'acidSplash', 26, { x: f.tx, y: f.ty, r });
            if (zoneDist(f.tx - (e.x + e.w / 2), f.ty - (e.y + e.h / 2)) < r && combo(p, '3+4'))
                p.skillCd = Math.max(0, (p.skillCd || 0) - 240);
            triggerScreenShake(3, 8);
            spawnSparkParticles(f.tx, f.ty, GREEN, 14);
        },
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            const x = f.sx + (f.tx - f.sx) * k, gy = f.sy + (f.ty - f.sy) * k;
            const lift = Math.sin(k * Math.PI) * 120;
            // vòng đích + bóng
            const pulse = 0.5 + 0.5 * Math.sin(S.age(f) * 0.5);
            ctx.save();
            ctx.globalAlpha = 0.35 + 0.4 * k;
            ctx.strokeStyle = GREEN; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -S.age(f);
            ctx.lineWidth = 2; zoneRectPath(f.tx, f.ty, 20 + 10 * pulse); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath(); ctx.ellipse(x, gy, 8 - lift / 40, 4 - lift / 80, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            // hũ thuỷ tinh (bay "lên" về phía người xem: phóng to theo độ cao)
            const s = 1 + lift / 140, y = gy - lift * 0.35;
            ctx.save();
            ctx.translate(x, y); ctx.rotate(S.age(f) * f.spin * 0.6 + k * 4); ctx.scale(s, s);
            S.glow(0, 0, 16, 'rgba(163,230,53,0.55)', 0.8);
            ctx.fillStyle = 'rgba(190,242,100,0.25)'; ctx.strokeStyle = '#ecfccb'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(3, -9); ctx.lineTo(3, -6); ctx.quadraticCurveTo(8, -4, 7, 3);
            ctx.quadraticCurveTo(6, 9, 0, 9); ctx.quadraticCurveTo(-6, 9, -7, 3); ctx.quadraticCurveTo(-8, -4, -3, -6); ctx.closePath();
            ctx.fill(); ctx.stroke();
            const lg = ctx.createLinearGradient(0, -2, 0, 9); lg.addColorStop(0, '#d9f99d'); lg.addColorStop(1, '#65a30d');
            ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-6.6, 0); ctx.lineTo(6.6, 0); ctx.quadraticCurveTo(6, 8.4, 0, 8.4); ctx.quadraticCurveTo(-6, 8.4, -6.6, 0); ctx.fill();
            ctx.fillStyle = '#a16207'; ctx.fillRect(-2.5, -11, 5, 2.5);
            ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.7; ctx.fillRect(-4.5, -3, 1.2, 5);
            ctx.restore();
            // vệt giọt rơi phía sau
            ctx.save(); ctx.fillStyle = GREEN;
            for (let i = 1; i <= 4; i++) {
                const kk = Math.max(0, k - i * 0.05), xx = f.sx + (f.tx - f.sx) * kk, yy = f.sy + (f.ty - f.sy) * kk - Math.sin(kk * Math.PI) * 42;
                ctx.globalAlpha = 0.5 - i * 0.1; ctx.beginPath(); ctx.arc(xx, yy, 2.4 - i * 0.4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    K.effects.acidSplash = {
        draw(f) {
            const a = S.age(f), k = a / f.maxLife;
            ctx.save();
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = '#ecfccb'; ctx.lineWidth = 2;
            zoneRectPath(f.x, f.y, f.r * (0.4 + k * 0.9)); ctx.stroke();
            const n = S.n(14);
            for (let i = 0; i < n; i++) {
                const ang = S.R(i + f.x) * Math.PI * 2, sp = 1.2 + S.R(i * 3 + f.y) * 2.6;
                const xx = f.x + Math.cos(ang) * sp * a * 1.4, yy = f.y + Math.sin(ang) * sp * a * 0.8 - Math.sin(k * Math.PI) * 14;
                ctx.fillStyle = i % 3 ? GREEN : '#e879f9';
                ctx.beginPath(); ctx.arc(xx, yy, 2.6 * (1 - k) + 0.6, 0, Math.PI * 2); ctx.fill();
            }
            // mảnh thuỷ tinh
            ctx.fillStyle = 'rgba(236,252,203,0.85)';
            for (let i = 0; i < 6; i++) {
                const ang = i * 1.05 + 0.3, dist = a * 2.2;
                ctx.save(); ctx.translate(f.x + Math.cos(ang) * dist, f.y + Math.sin(ang) * dist * 0.6); ctx.rotate(a * 0.3 + i);
                ctx.fillRect(-2, -1, 4, 2); ctx.restore();
            }
            ctx.restore();
        },
    };
    // Vũng ăn mòn của hũ: nhỏ, yếu hơn Vùng Ăn Mòn của viên thứ 5
    K.effects.acidPool = {
        update(f, p) {
            const e = K.enemy(p);
            const rate = f.strong ? 2 : 1;
            if (e.hp > 0 && zoneDist(f.x - (e.x + e.w / 2), f.y - (e.y + e.h / 2)) < f.r) {
                e.acidZoneSlow = 10;
                addStatusSlow(e, 0.75);
                if (e.weapon === 'the_strongest') {
                    if (f.life % 30 === 0) e.takeDamage(0.05 * rate, p, { isEnvironmental: true });
                } else if (e.shield > 0) {
                    if (f.life % 30 === 0) e.shield--;
                } else {
                    e.maxHp = Math.max(1, e.maxHp - (0.25 * rate) / 60);
                    if (e.hp > e.maxHp) e.hp = e.maxHp;
                    if (e.hp > 1) e.hp = Math.max(1, e.hp - (0.1 * rate) / 60);
                }
            }
            if (typeof acidZoneTickObjects === 'function')
                acidZoneTickObjects(p, (o) => zoneDist(f.x - (o.x + o.w / 2), f.y - (o.y + o.h / 2)) < f.r + Math.max(o.w, o.h) / 2, 0.1 / 60, f.life % 60 === 0, 0.5);
        },
        draw(f) {
            const a = S.age(f), fade = Math.min(1, f.life / 20) * Math.min(1, a / 6);
            const hw = f.r * ZONE_AX, hh = f.r * ZONE_AY;
            ctx.save();
            ctx.globalAlpha = fade;
            // vũng lỏng: vài elip chồng nhau lượn sóng
            const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, hw);
            g.addColorStop(0, 'rgba(190,242,100,0.55)'); g.addColorStop(0.6, 'rgba(132,204,22,0.35)'); g.addColorStop(1, 'rgba(147,51,234,0.12)');
            ctx.fillStyle = g;
            ctx.beginPath();
            const pts = [];
            for (let i = 0; i < 24; i++) {
                const t = (i / 24) * Math.PI * 2;
                const wob = 1 + 0.08 * Math.sin(t * 3 + a * 0.08) + 0.05 * Math.sin(t * 5 - a * 0.05);
                pts.push([f.x + Math.cos(t) * hw * wob, f.y + Math.sin(t) * hh * wob]);
            }
            for (let i = 0; i < 24; i++) {
                const q = pts[i], n = pts[(i + 1) % 24], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2;
                if (i) ctx.quadraticCurveTo(q[0], q[1], mx, my); else ctx.moveTo(mx, my);
            }
            ctx.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(217,249,157,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
            // bọt sủi
            const n = S.n(f.strong ? 10 : 7);
            for (let i = 0; i < n; i++) {
                const ph = ((a * 0.025) + S.R(i * 7.3 + f.x)) % 1;
                const xx = f.x + (S.R(i * 3.1 + f.y) - 0.5) * hw * 1.5, yy = f.y + (S.R(i * 5.7) - 0.5) * hh * 1.3;
                ctx.globalAlpha = fade * (1 - ph);
                ctx.strokeStyle = i % 2 ? '#ecfccb' : '#f0abfc'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(xx, yy - ph * 6, 1 + ph * 3.5, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
        },
    };
    // ---------- Skill: dải tinh chất chảy từ địch về xe ----------
    K.effects.acidDrain = {
        draw() { },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 6, 14);
            const sx = e.x + e.w / 2, sy = e.y + e.h / 2, tx = p.x + p.w / 2, ty = p.y + p.h / 2;
            // xoáy hút quanh địch
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) {
                ctx.globalAlpha = env * (0.5 - i * 0.12); ctx.strokeStyle = i % 2 ? PURPLE : GREEN; ctx.lineWidth = 3 - i * 0.6;
                ctx.beginPath(); ctx.arc(sx, sy, 34 - i * 9 - (a % 20) * 0.6, a * 0.2 + i * 2, a * 0.2 + i * 2 + 4.2); ctx.stroke();
            }
            for (let s = -1; s <= 1; s++) {
                const bend = s * 64 + Math.sin(a * 0.12 + s * 2) * 18, mx = (sx + tx) / 2 + bend, my = (sy + ty) / 2;
                const lg = ctx.createLinearGradient(sx, sy, tx, ty);
                lg.addColorStop(0, '#a21caf'); lg.addColorStop(1, '#a3e635');
                // dải rộng mờ + lõi sáng
                for (const [lw, al] of [[11, 0.16], [5, 0.35], [1.6, 0.95]]) {
                    ctx.globalAlpha = al * env; ctx.strokeStyle = al > 0.9 ? '#f7fee7' : lg; ctx.lineWidth = s ? lw * 0.7 : lw;
                    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
                }
                const n = S.n(12);
                for (let i = 0; i < n; i++) {
                    const k = ((a * 0.035) + i / n + (s + 1) * 0.29) % 1, u = 1 - k;
                    const xx = u * u * sx + 2 * u * k * mx + k * k * tx, yy = u * u * sy + 2 * u * k * my + k * k * ty;
                    const rr = 2.2 + 2.6 * Math.sin(k * Math.PI);
                    ctx.globalAlpha = env * 0.35; ctx.fillStyle = i % 2 ? '#e879f9' : GREEN;
                    ctx.beginPath(); ctx.arc(xx, yy, rr * 2.2, 0, Math.PI * 2); ctx.fill();
                    ctx.globalAlpha = env; ctx.fillStyle = '#f7fee7';
                    ctx.beginPath(); ctx.arc(xx, yy, rr * 0.7, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
            S.glow(sx, sy, 30, 'rgba(192,38,211,0.8)', env * 0.6);
            S.glow(tx, ty, 30 + 6 * Math.sin(a * 0.3), 'rgba(163,230,53,0.85)', env * 0.8);
            if (a > 30) {
                S.ring(tx, ty, 16 + (a - 30) * 1.6, GREEN, 3, (1 - (a - 30) / 24) * env);
                S.rays(tx, ty, 12, 30 + (a - 30) * 1.2, 8, a * 0.05, 'rgba(217,249,157,0.7)', (1 - (a - 30) / 24) * env * 0.7);
            }
        },
    };
    // ---------- Tuyệt Kỹ: MƯA AXIT ----------
    function rainLaneBox(f) {
        const e = S.foe(f);
        const top = e.id === 2;
        const y0 = top ? -10 : e.y - 46, y1 = top ? e.y + e.h + 46 : canvas.height + 10;
        return { y0, y1, ly: e.y + e.h / 2 };
    }
    K.effects.acidRain = {
        update(f, p) {
            const e = K.enemy(p), a = S.age(f);
            if (a < 30 || f.life < 12 || e.hp <= 0) return;
            if (f.life % 4 === 0 && typeof acidZoneTickObjects === 'function') {
                const box = rainLaneBox(f);
                acidZoneTickObjects(p, (o) => o.y + o.h > box.y0 && o.y < box.y1, 0.4 / 15, a % 60 === 0, 0.5);
            }
            addStatusSlow(e, 0.88);
            if (e.weapon === 'the_strongest') { if (a % 30 === 0) e.takeDamage(0.08, p, { isEnvironmental: true }); return; }
            if (e.shield > 0) { if (a % 60 === 0) { e.shield--; spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, GREEN, 6); } return; }
            // Không có Độc Hại: mưa không ăn mòn Max HP xuống dưới 2
            e.maxHp = Math.max(f.melt ? 1 : Math.min(e.maxHp, 2), e.maxHp - 0.2 / 60);
            if (e.hp > e.maxHp) e.hp = e.maxHp;
            // Không có Độc Hại: Max HP ≤ 2 thì axit chỉ thiêu máu nhanh hơn (không kết liễu)
            const deep = !f.melt && e.maxHp <= 2;
            if (e.hp > 1) e.hp = Math.max(1, e.hp - (deep ? 0.25 : 0.12) / 60);
            if (f.melt && e.maxHp <= f.melt + 1e-6 && !f.killed) {
                f.killed = 1;
                K.fx(p, 'acidMelt', 60, { x: e.x + e.w / 2, y: e.y + e.h / 2 });
                addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -26 : e.h + 30), 'TAN CHẢY!', GREEN, 16);
                e.takeDamage(e.hp + (e.shield || 0) + 10, p, { unavoidable: true, bypassShield: true, ignoreInvincible: true });
                triggerScreenShake(10, 20);
            }
        },
        draw(f) {
            // mặt sàn sủi bọt dưới mưa (lớp dưới xe)
            const a = S.age(f), env = S.env(f, 30, 30), box = rainLaneBox(f);
            ctx.save();
            const g = ctx.createLinearGradient(0, box.y0, 0, box.y1);
            g.addColorStop(0, 'rgba(88,28,135,0.0)'); g.addColorStop(0.5, 'rgba(101,163,13,0.22)'); g.addColorStop(1, 'rgba(88,28,135,0.0)');
            ctx.globalAlpha = env; ctx.fillStyle = g; ctx.fillRect(0, box.y0, canvas.width, box.y1 - box.y0);
            const n = S.n(26);
            for (let i = 0; i < n; i++) {
                const ph = ((a * 0.03) + S.R(i * 9.1)) % 1;
                const xx = S.R(i * 4.7 + Math.floor(a * 0.03 + S.R(i * 9.1))) * canvas.width;
                const yy = box.ly + (S.R(i * 2.3) - 0.5) * 70;
                ctx.globalAlpha = env * (1 - ph) * 0.8;
                ctx.strokeStyle = i % 3 ? '#bef264' : '#e879f9'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.ellipse(xx, yy, 2 + ph * 9, 1 + ph * 4, 0, 0, Math.PI * 2); ctx.stroke();
            }
            ctx.restore();
        },
        over(f) {
            const a = S.age(f), env = S.env(f, 30, 30), box = rainLaneBox(f), e = S.foe(f), W = canvas.width;
            const top = e.id === 2;
            const intro = S.clamp01(a / 30);
            // khung cảnh: tím lục bao trùm, mép người tung sáng tím
            S.tint('#1a0b2e', 0.28 * env);
            S.edgeGlow(f.side, 'rgba(192,38,211,0.55)', env);
            // mây axit trôi ngang trên làn địch (từ hai mép kéo vào lúc mở màn)
            const cy = top ? e.y - 2 : e.y + e.h + 2;
            ctx.save();
            const nc = 9;
            for (let i = 0; i < nc; i++) {
                const side = i % 2 ? 1 : -1;
                const home = (i + 0.5) / nc * W + Math.sin(a * 0.02 + i) * 14;
                const xx = home + side * (1 - S.easeOut(intro)) * W * 0.7;
                const yy = cy + Math.sin(i * 1.7 + a * 0.03) * 8;
                const r = 34 + S.R(i) * 22;
                const cg = ctx.createRadialGradient(xx, yy, 2, xx, yy, r);
                cg.addColorStop(0, 'rgba(76,29,149,0.75)'); cg.addColorStop(0.55, 'rgba(59,7,100,0.5)'); cg.addColorStop(1, 'rgba(30,6,50,0)');
                ctx.globalAlpha = env * 0.85; ctx.fillStyle = cg;
                ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill();
                // lõi mây hắt sáng tím hồng
                const hg = ctx.createRadialGradient(xx, yy + (top ? 6 : -6), 0, xx, yy + (top ? 6 : -6), r * 0.55);
                hg.addColorStop(0, 'rgba(232,121,249,0.35)'); hg.addColorStop(1, 'rgba(232,121,249,0)');
                ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(xx, yy + (top ? 6 : -6), r * 0.55, 0, Math.PI * 2); ctx.fill();
            }
            // tia sét lục giáng xuống làn địch
            const bolt = Math.floor(a / 38), bt = a % 38;
            if (bt < 7 && env > 0.6 && a > 30) {
                let bx = 30 + S.R(bolt * 3.7) * (W - 60), by = cy;
                ctx.globalAlpha = (1 - bt / 7) * env; ctx.strokeStyle = '#ecfccb'; ctx.lineWidth = 2;
                ctx.shadowColor = '#a3e635'; ctx.shadowBlur = 14;
                ctx.beginPath(); ctx.moveTo(bx, by);
                for (let j = 1; j <= 5; j++) { bx += (S.R(bolt * 11 + j) - 0.5) * 22; by = cy + (top ? 1 : -1) * j * 12; ctx.lineTo(bx, by); }
                ctx.stroke(); ctx.shadowBlur = 0;
                S.glow(bx, by, 26, 'rgba(190,242,100,0.9)', (1 - bt / 7) * env);
            }
            // chớp lục trong mây
            if (a % 47 < 4 && env > 0.5) S.glow(W * S.R(Math.floor(a / 47)), cy, 70, 'rgba(190,242,100,0.9)', 0.6);
            // mưa: vệt chéo rơi từ mây xuống làn địch
            if (a > 18) {
                const dropN = S.n(70);
                ctx.lineCap = 'round';
                for (let i = 0; i < dropN; i++) {
                    const sp = 7 + S.R(i * 1.3) * 5, len = 10 + S.R(i * 2.9) * 10;
                    const span = box.y1 - box.y0;
                    const ph = ((a * sp) + S.R(i * 7.7) * span) % span;
                    const yy = top ? box.y0 + ph : box.y1 - ph;
                    const xx = (S.R(i * 3.3) * (W + 60) - 30 + ph * 0.25) % (W + 20);
                    ctx.globalAlpha = env * (0.35 + 0.5 * S.R(i * 5.1));
                    ctx.strokeStyle = i % 4 ? '#bef264' : '#f0abfc'; ctx.lineWidth = 1.4;
                    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - len * 0.25, yy - (top ? len : -len)); ctx.stroke();
                }
            }
            ctx.restore();
            // xe địch rỉ axit
            if (e.hp > 0 && a > 30) {
                const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
                S.glow(ex, ey, e.w, 'rgba(163,230,53,0.6)', 0.45 * env);
                for (let i = 0; i < S.n(6); i++) {
                    const ph = ((a * 0.04) + i / 6) % 1;
                    ctx.globalAlpha = env * (1 - ph); ctx.fillStyle = i % 2 ? GREEN : '#e879f9';
                    ctx.beginPath(); ctx.arc(e.x + S.R(i * 4.1) * e.w, e.y + e.h * (top ? 1 : 0) + (top ? 1 : -1) * ph * 14, 1.8, 0, Math.PI * 2); ctx.fill();
                }
                ctx.globalAlpha = 1;
                S.text(f.melt ? `☣ ${e.maxHp.toFixed(1)}/${f.melt}` : `☣ ${e.maxHp.toFixed(1)}`, ex + (ex > canvas.width - 70 ? -44 : 44), ey + 4, 10, '#d9f99d', env);
            }
            // kết: chớp lục khi mây tan
            if (f.life < 14) S.tint('#bef264', (f.life / 14) * 0.08);
        },
    };
    K.effects.acidMelt = {
        draw() { },
        over(f) {
            const a = S.age(f), k = a / f.maxLife;
            S.glow(f.x, f.y, 30 + a * 2, 'rgba(190,242,100,0.9)', 1 - k);
            S.rays(f.x, f.y, 10, 60 + a * 2, 10, a * 0.02, 'rgba(232,121,249,0.8)', (1 - k) * 0.7);
            S.ring(f.x, f.y, 10 + a * 2.6, GREEN, 4, 1 - k);
        },
    };

    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)

    // Biểu tượng hũ đang hồi trên xe (Evo 3) — chỉ đọc trạng thái
    const reg = CharHooks.registry.acid, oldUI = reg.drawUI;
    reg.drawUI = function () {
        if (oldUI) oldUI.call(this);
        if (!K.has(this, 3) || !this.evoPilot || this.hp <= 0) return;
        const k = 1 - (this.evoPilot.jarCd || 0) / JAR_CD, x = this.x - 8, y = this.y + this.h / 2;
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = k >= 1 ? '#ecfccb' : 'rgba(236,252,203,0.5)'; ctx.lineWidth = 1;
        ctx.strokeRect(x - 3, y - 6, 6, 11);
        ctx.fillStyle = k >= 1 ? GREEN : 'rgba(132,204,22,0.6)';
        ctx.fillRect(x - 2.5, y + 5 - 10 * k, 5, 10 * k);
        if (k >= 1) { ctx.shadowColor = GREEN; ctx.shadowBlur = 8; ctx.fillRect(x - 2.5, y - 5, 5, 1); }
        ctx.restore();
    };
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('acid', {
    c1: '#a3e635', c2: '#a855f7', dark: '#130a1f', slogan: 'Mây độc phủ trời — thép cũng phải tan',
    sfx: [[0, 180, 'sine', 0.4, 0.1], [80, 140, 'sine', 0.5, 0.1], [160, 90, 'sawtooth', 0.4, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') { // mây mưa axit
            g.beginPath(); g.arc(-5, -3, 5, 0, Math.PI * 2); g.arc(2, -6, 6, 0, Math.PI * 2); g.arc(7, -2, 4.5, 0, Math.PI * 2); g.rect(-9, -3, 18, 4); g.fill();
            g.lineWidth = 2; for (const x of [-6, 0, 6]) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x - 2, 11); g.stroke(); }
        } else { // giọt tinh chất
            g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(7, -3, 8, 3, 0, 9); g.bezierCurveTo(-8, 3, -7, -3, 0, -12); g.lineWidth = 2.2; g.stroke();
            g.beginPath(); g.arc(0, 3, 3.5, 0, Math.PI * 2); g.fill();
            g.fillRect(-7, 11, 14, 1.8);
        }
    },
});
