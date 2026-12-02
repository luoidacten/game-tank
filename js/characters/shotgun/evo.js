// ==========================================
// Shotgun (shotgun) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 SONG PHÁT: giữ 0.4s nạp cả 2 đạn vào 1 phát: 10 viên (Full 1+3: 12) + lực giật trượt ngang 60px.
// Evo 4 BÃO ĐẠN TREO (CD 9s): 9 viên chì đỏ rực treo lơ lửng thành vòng cung trước mũi xe 1.2s — chặn đạn địch
//   chạm vào (mỗi viên chặn được +50% dame, tối đa 2 lần), hết giờ cả 9 viên lao hội tụ vào địch.
//   Nộ: +3/viên trúng, +6 nếu ≥3 viên của cùng loạt trúng, +2/đạn địch bị chặn; + sát thương nhận.
// Tuyệt Kỹ MIỆNG RỒNG: lao lên, đầu rồng há miệng phun nón chì-lửa 2s (30 nhịp), đẩy địch dạt vào tường;
//   kết liễu khi địch ≤25% máu đang bị ép sát tường. Sát thương thường có trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot; hiệu ứng EvoPilotFx kind sg*.
// ==========================================
const SG_HOLD = 24, SG_HANG = 72, SG_HANG_N = 9;
function sgPellets(p, angles, dmgMult = 1) {
    const dir = EvoBodyKit.dir(p), spd = C.bulletSpeed * 1.4, size = 5;
    const y = p.id === 1 ? p.y - size : p.y + p.h;
    for (const a of angles) p.bullets.push({ x: p.x + p.w / 2 - size / 2, y, w: size, h: size, vx: a * spd, vy: dir * spd, dmg: (p.damage + (p.dmgBuff || 0)) * dmgMult, owner: p, hitIds: [], sgVolley: p.evoPilot.volley });
}
// Đẩy xe theo trục dọc (lao lên / về làn) — không bao giờ quá giữa sân
function sgLungeY(p, d) {
    const L = d.lunge;
    if (!L) return;
    L.t++;
    const out = L.out, back = L.back, hold = L.hold || 0;
    let k;
    if (L.t <= out) k = 1 - Math.pow(1 - L.t / out, 3);
    else if (L.t <= out + hold) k = 1;
    else k = Math.max(0, 1 - (L.t - out - hold) / back);
    p.y = L.base + EvoBodyKit.dir(p) * L.dist * k;
    if (L.t === out && L.fire) {
        d.volley++;
        sgPellets(p, p.bulletCount >= 6 ? [-0.45, -0.27, -0.09, 0.09, 0.27, 0.45] : [-0.36, -0.18, 0, 0.18, 0.36]);
        EvoA.fx(p, 'sgMuzzle', 16, { seed: (Math.random() * 999) | 0, big: 0 });
        triggerScreenShake(3, 6);
        EvoA.sfx('playShoot', 'normal');
    }
    if (L.t >= out + hold + back) { p.y = L.base; d.lunge = null; }
}

// Chì treo: chặn đạn địch chạm vào (nung nóng viên đó), hết 1.2s lao hội tụ vào địch
function sgHangUpdate(p, d) {
    const h = d.hang, e = EvoBodyKit.enemy(p);
    h.t++;
    const k = Math.min(1, h.t / 10);
    for (const pt of h.pts) { pt.cx = pt.sx + (pt.x - pt.sx) * k; pt.cy = pt.sy + (pt.y - pt.sy) * k; }
    if (e && e.bullets && h.t > 4) {
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (b.isRaycast) continue;
            const bx = b.x + (b.w || 0) / 2, by = b.y + (b.h || 0) / 2, r = 10 + Math.max(b.w || 0, b.h || 0) / 2;
            const pt = h.pts.find(q => q.ch < 2 && Math.hypot(q.cx - bx, q.cy - by) < r);
            if (!pt) continue;
            e.bullets.splice(i, 1);
            pt.ch++; pt.hit = 8;
            EvoSystem.gain(p, 'block', 2);
        }
    }
    for (const pt of h.pts) if (pt.hit > 0) pt.hit--;
    if (h.t < SG_HANG || !e) return;
    // Hội tụ
    d.volley++;
    const tx = e.x + e.w / 2, ty = e.y + e.h / 2, spd = C.bulletSpeed * 1.5, base = (p.damage + (p.dmgBuff || 0)) * 0.3;
    for (const pt of h.pts) {
        const dx = tx - pt.cx, dy = ty - pt.cy, L = Math.hypot(dx, dy) || 1, sz = 6 + pt.ch * 2;
        p.bullets.push({ x: pt.cx - sz / 2, y: pt.cy - sz / 2, w: sz, h: sz, vx: dx / L * spd, vy: dy / L * spd, dmg: base * (1 + 0.5 * pt.ch), owner: p, hitIds: [], sgVolley: d.volley, color: pt.ch ? '#fff1c2' : '#fb923c' });
    }
    d.hang = null;
    triggerScreenShake(4, 8);
    EvoA.sfx('playShoot', 'normal');
}

EvoBodyKit.register('shotgun', {
    // Hệ số lối ghép (docs/evo-pilot/shotgun.md)
    balance: {
        '1+2': { taken: 1.2 },
        '1+3': { hp: 1.05 },
        '1+4': { hp: 0.7, damage: 0.8 },
        '2+3': { hp: 1.05 },
        '3+4': { hp: 1.1 },
        '1+2+3+4': { hp: 0.5, damage: 0.6, taken: 1.4 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { hold: 0, volley: 0, lunge: null, hang: null, slide: 0, slideDir: 0, hitVolley: -1, hitN: 0, ult: 0, aimX: 0, budget: undefined });
    },
    update(p, inp) {
        const d = p.evoPilot;
        sgLungeY(p, d);
        if (d.hang) sgHangUpdate(p, d);
        if (d.slide > 0) {
            d.slide--;
            p.x = Math.max(0, Math.min(canvas.width - p.w, p.x + d.slideDir * (60 / 10)));
        }
        if (d.ult > 0) {
            d.ult--;
            const e = EvoBodyKit.enemy(p);
            // tâm nón bám chậm theo địch
            d.aimX += Math.max(-0.9, Math.min(0.9, e.x + e.w / 2 - d.aimX));
        }
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (d.ult > 0 || (d.lunge && d.lunge.ult)) return true;
        if (!EvoBodyKit.has(p, 3)) return false;
        if (inp.s) { d.hold++; return true; }
        if (d.hold <= 0) return true;
        const held = d.hold;
        d.hold = 0;
        if (p.ammo <= 0 || now - p.lastShot < 500) return true;
        if (held >= SG_HOLD && p.ammo >= 2) {
            // SONG PHÁT
            d.volley++;
            const n = EvoBodyKit.combo(p, '1+3') ? 12 : 10, angles = [];
            for (let i = 0; i < n; i++) angles.push(-0.4 + 0.8 * i / (n - 1));
            sgPellets(p, angles);
            p.ammo -= 2; p.lastShot = now;
            const dirIn = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
            d.slideDir = dirIn || (p.x + p.w / 2 < canvas.width / 2 ? 1 : -1);
            d.slide = 10;
            EvoA.fx(p, 'sgMuzzle', 20, { seed: (Math.random() * 999) | 0, big: 1 });
            triggerScreenShake(4, 8);
            EvoA.sfx('playShoot', 'normal');
            if (EvoBodyKit.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 120);
        } else {
            d.volley++;
            p.fireBullet(1);
            p.ammo--; p.lastShot = now;
        }
        return true;
    },
    skill(p) {
        const d = p.evoPilot;
        if (d.hang || d.lunge || d.ult > 0) return false;
        // BÃO ĐẠN TREO: vòng cung 9 viên trước mũi xe (không vượt giữa sân)
        const dir = EvoBodyKit.dir(p), cx = EvoA.cx(p), my = EvoA.muzzle(p), pts = [];
        for (let i = 0; i < SG_HANG_N; i++) {
            const a = -1 + 2 * i / (SG_HANG_N - 1);
            pts.push({ x: Math.max(8, Math.min(canvas.width - 8, cx + a * 96)), y: my + dir * (34 + 46 * (1 - a * a)), sx: cx, sy: my, ch: 0 });
        }
        d.hang = { t: 0, pts };
        EvoA.fx(p, 'sgHang', SG_HANG + 34, { seed: (Math.random() * 999) | 0 });
        EvoA.fx(p, 'sgMuzzle', 18, { seed: (Math.random() * 999) | 0, big: 1 });
        if (EvoBodyKit.combo(p, '2+4')) { p.ammo = p.maxAmmo; addFloatingText(cx, p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'NẠP ĐẦY', '#fdba74', 11); }
        triggerScreenShake(3, 6);
        EvoA.sfx('playShoot', 'normal');
    },
    ultimate(p) {
        const d = p.evoPilot;
        if (d.lunge || d.hang || groundedBlock(p)) return false;
        const e = EvoBodyKit.enemy(p);
        EvoA.budget(p, 0.6);
        const dist = Math.abs(e.y - p.y) * 0.32;
        d.lunge = { t: 0, out: 20, hold: 122, back: 18, dist, base: p.y, fire: false, ult: true };
        d.ult = 160; d.aimX = e.x + e.w / 2;
        EvoA.fx(p, 'sgDragon', 162, { seed: (Math.random() * 999) | 0, pulses: 0, hitN: 0 });
        triggerScreenShake(5, 12);
        EvoA.sfx('playPowerup');
    },
    dealt(p, e, lost) {
        const d = p.evoPilot;
        if (!(lost > 0) || d.ult > 0) return;
        EvoSystem.gain(p, 'pellet', 3);
        if (d.hitVolley !== d.volley) { d.hitVolley = d.volley; d.hitN = 0; }
        if (++d.hitN === 3) EvoSystem.gain(p, 'pointBlank', 6);
    },
    bot(p, e, aligned, inp) {
        const d = p.evoPilot;
        if (!EvoBodyKit.has(p, 3)) return;
        // thẳng hàng & đủ 2 đạn -> giữ Song Phát; còn lại nhấp
        if (d.hold > 0) inp.s = p.ammo >= 2 && aligned ? d.hold < SG_HOLD + 2 : false;
        else inp.s = aligned && p.ammo > 0;
    },
    botSkill(p, e) { // dùng khi đạn địch đang lao tới hoặc địch thẳng hàng
        if (p.evoPilot.lunge || p.evoPilot.hang) return false;
        const H = canvas.height, incoming = (e.bullets || []).some(b => !b.isRaycast && Math.abs((b.y || 0) - p.y) < H * 0.45 && Math.abs((b.x || 0) - EvoA.cx(p)) < 110);
        return incoming || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 40;
    },
});
// Đứng yên khi đang phun lửa
(function () {
    if (!FEATURE_EVO34) return;
    EvoA.hook('shotgun', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && (d.ult > 0 || (d.lunge && d.lunge.ult))) return 0;
        return orig ? orig.call(this, s) : s;
    });
    // Song Phát: 2 vỏ đạn sáng dần quanh nòng khi giữ
    EvoA.hook('shotgun', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || !(d.hold > 3) || !EvoBodyKit.has(this, 3) || this.hp <= 0) return;
        const k = Math.min(1, d.hold / SG_HOLD), x = EvoA.cx(this), y = EvoA.cy(this), dir = EvoBodyKit.dir(this);
        ctx.save();
        for (let i = 0; i < 2; i++) {
            const on = k >= (i + 1) / 2 || (k >= 1);
            const sx = x + (i ? 9 : -9), sy = y + dir * 4;
            ctx.fillStyle = on ? '#f97316' : 'rgba(249,115,22,0.3)';
            if (on) EvoA.glow('#fb923c', 10);
            TA.rr(sx - 3, sy - 6, 6, 12, 2); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = on ? '#fde68a' : 'rgba(253,230,138,0.3)'; ctx.fillRect(sx - 3, sy + (dir < 0 ? 3 : -6), 6, 3);
        }
        if (k >= 1) EvoA.ring(x, y, this.w * 0.9 + Math.sin(Date.now() / 60) * 2, '#fb923c', 2, 0.9, 12);
        ctx.restore();
    });
})();

// ---------- Hiệu ứng ----------
// Lửa nòng (Song Phát / phát áp sát)
EvoBodyKit.effects.sgMuzzle = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, dir = EvoBodyKit.dir(p);
        const x = EvoA.cx(p), y = EvoA.muzzle(p) + dir * 4, s = f.big ? 1.5 : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const L = (40 + 30 * f.big) * (1 - k * 0.6), W = (26 + 14 * f.big) * (1 - k);
        const g = ctx.createRadialGradient(x, y, 0, x, y + dir * L, L);
        g.addColorStop(0, `rgba(255,240,200,${0.95 * (1 - k)})`); g.addColorStop(0.4, `rgba(255,140,40,${0.7 * (1 - k)})`); g.addColorStop(1, 'rgba(200,40,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x - W, y + dir * L * 0.6, x, y + dir * L); ctx.quadraticCurveTo(x + W, y + dir * L * 0.6, x + 4, y); ctx.fill();
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 10 * s, speed: 6 * s, color: '#fdba74', size: 1.6, streak: 2.2, spread: 1.4, angle: dir < 0 ? -Math.PI / 2 : Math.PI / 2 });
        // vỏ đạn văng ngang
        for (let i = 0; i < 2 + f.big; i++) {
            const side = i % 2 ? 1 : -1, vx = side * (2.2 + EvoA.R(f.seed, i) * 1.5), t = age;
            ctx.save();
            ctx.translate(x + side * 10 + vx * t, EvoA.cy(p) - dir * 2 + 0.12 * t * t * 0.5 * -dir);
            ctx.rotate(t * 0.5 * side);
            ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ef4444'; ctx.fillRect(-2, -4, 4, 8); ctx.fillStyle = '#fbbf24'; ctx.fillRect(-2, 2, 4, 2);
            ctx.restore();
        }
        ctx.restore();
    },
};
// Bắn ngược ra sau (Skill)
EvoBodyKit.effects.sgBack = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, dir = -EvoBodyKit.dir(p);
        const x = EvoA.cx(p), y = p.id === 1 ? p.y + p.h : p.y;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(x, y, x, y + dir * 60);
        g.addColorStop(0, `rgba(255,200,120,${0.9 * (1 - k)})`); g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x - 26 * (1 - k * 0.5), y + dir * 60); ctx.lineTo(x + 26 * (1 - k * 0.5), y + dir * 60); ctx.lineTo(x + 5, y); ctx.fill();
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 12, speed: 5, color: '#fb923c', size: 1.8, streak: 2, spread: 1.2, angle: dir < 0 ? -Math.PI / 2 : Math.PI / 2 });
        // vệt lao (bóng mờ phía sau xe)
        ctx.globalAlpha = 0.35 * (1 - k);
        ctx.fillStyle = '#fb923c';
        for (let i = 1; i <= 3; i++) ctx.fillRect(p.x + 4, p.y + p.h / 2 + dir * i * 14 - 4, p.w - 8, 6);
        ctx.restore();
    },
};
// Tuyệt Kỹ MIỆNG RỒNG
EvoBodyKit.effects.sgDragon = {
    update(f, p) {
        const age = f.maxLife - f.life, d = p.evoPilot, e = EvoBodyKit.enemy(p);
        if (age < 20 || age > 140 || (age - 20) % 4 !== 0 || e.hp <= 0) return;
        f.pulses++;
        const ox = EvoA.cx(p), oy = EvoA.muzzle(p), ex = EvoA.cx(e), ey = EvoA.cy(e);
        const ax = d.aimX, half = Math.abs(ey - oy) * 0.16 + 10; // nửa bề rộng nón ở làn địch
        const inCone = Math.abs(ex - ax) < half + e.w / 2;
        // đốt đạn địch trong nón
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i], t = (b.y - oy) / (ey - oy);
            if (t > 0 && t < 1 && Math.abs(b.x - (ox + (ax - ox) * t)) < 12 + half * t) e.bullets.splice(i, 1);
        }
        if (!inCone) return;
        f.hitN++;
        const wallGap = Math.min(e.x, canvas.width - e.x - e.w);
        const last = age >= 136;
        const pinned = wallGap < 30 && e.hp / e.maxHp <= 0.25;
        EvoA.hit(p, e, 0.16, last && pinned ? 0.25 : 0, { isPiercing: true });
        // đẩy địch: thường đẩy dạt ra mép nón -> vào tường; 1234 hút vào tâm rồi nhịp cuối thổi bay
        const pull = EvoBodyKit.combo(p, '1+2+3+4') && !last;
        const sgn = pull ? Math.sign(ax - ex) : (Math.sign(ex - ax) || (ex < canvas.width / 2 ? -1 : 1));
        const push = pull ? 2.2 : (last ? 26 : 3.2);
        if (e.weapon !== 'juggernaut') e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + sgn * push));
        if (f.hitN % 3 === 0) spawnSparkParticles(ex, ey, '#fb923c', 4);
    },
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 18, 22);
        const d = p.evoPilot, e = EvoBodyKit.enemy(p);
        const ox = EvoA.cx(p), oy = EvoA.muzzle(p) + EvoBodyKit.dir(p) * 10, ey = EvoA.cy(e);
        ctx.save();
        EvoA.dim(0.5 * a, '30,4,0');
        EvoA.edge(p.id, '255,90,20', 0.55 * a, 110);
        const breathing = age >= 18 && age <= 142;
        if (breathing) {
            const fl = Math.min(1, (age - 18) / 8) * Math.min(1, (142 - age) / 10);
            const ax = d.aimX, half = Math.abs(ey - oy) * 0.16 + 10;
            ctx.globalCompositeOperation = 'lighter';
            // nền nón lửa
            {
                const g = ctx.createLinearGradient(ox, oy, ax, ey);
                g.addColorStop(0, `rgba(255,210,120,${0.5 * fl})`); g.addColorStop(0.6, `rgba(240,80,20,${0.28 * fl})`); g.addColorStop(1, 'rgba(160,20,0,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(ox - 8, oy);
                ctx.quadraticCurveTo(ox + (ax - ox) * 0.45 - half * 0.75, oy + (ey - oy) * 0.5, ax - half * 1.1, ey);
                ctx.lineTo(ax + half * 1.1, ey);
                ctx.quadraticCurveTo(ox + (ax - ox) * 0.45 + half * 0.75, oy + (ey - oy) * 0.5, ox + 8, oy);
                ctx.fill();
            }
            // các cụm lửa cuộn (tất định theo seed), to dần theo quãng bay, đổi màu trắng -> cam -> đỏ sẫm
            const np = Math.round(30 * EvoA.pm());
            for (let i = 0; i < np; i++) {
                const t = ((age * 0.032 + EvoA.R(f.seed, i + 300)) % 1);
                const off = (EvoA.R(f.seed, i + 340) - 0.5) * 1.6 + Math.sin(age * 0.2 + i) * 0.15;
                const px = ox + (ax - ox) * t + off * half * t, py = oy + (ey - oy) * t;
                const r = 5 + t * half * 0.62;
                const c = t < 0.2 ? '255,245,210' : t < 0.55 ? '255,150,40' : '220,50,15';
                const g = ctx.createRadialGradient(px, py, 0, px, py, r);
                g.addColorStop(0, `rgba(${c},${0.55 * (1 - t) * fl})`); g.addColorStop(1, `rgba(${c},0)`);
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
            }
            // viên chì nóng bay trong nón
            const n = Math.round(22 * EvoA.pm());
            for (let i = 0; i < n; i++) {
                const ph = ((age * 0.05 + EvoA.R(f.seed, i)) % 1), off = (EvoA.R(f.seed, i + 40) - 0.5) * 2;
                const t = ph, px = ox + (ax - ox) * t + off * half * t, py = oy + (ey - oy) * t;
                ctx.globalAlpha = (1 - t * 0.7) * fl;
                ctx.strokeStyle = i % 3 ? '#fde68a' : '#fb923c'; ctx.lineWidth = 2;
                const vx = (ax - ox + off * half) * 0.035, vy = (ey - oy) * 0.035;
                ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - vx, py - vy); ctx.stroke();
            }
            ctx.globalAlpha = 1;
            // vùng cháy trên làn địch
            EvoA.bloom(ax, ey, half * 1.1, '255,110,30', 0.35 * fl);
        }
        ctx.restore();
    },
    // Đầu rồng ở nòng (vẽ trên xe)
    over(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 20);
        const dir = EvoBodyKit.dir(p), x = EvoA.cx(p), y = EvoA.muzzle(p) + dir * 4;
        const open = age < 18 ? age / 18 : Math.min(1, 0.75 + 0.25 * Math.sin(age * 0.5));
        ctx.globalAlpha = a;
        ctx.translate(x, y);
        if (dir > 0) ctx.scale(1, -1); // P2 quay đầu rồng xuống
        const s = 1 + 0.12 * Math.sin(age * 0.3);
        ctx.scale(s, s);
        ctx.scale(1.35, 1.35);
        EvoA.glow('#f97316', 16);
        // bờm gai hai bên
        for (const sd of [-1, 1]) {
            ctx.fillStyle = '#991b1b';
            for (let i = 0; i < 3; i++) {
                ctx.beginPath(); ctx.moveTo(sd * 8, 4 - i * 7); ctx.lineTo(sd * (19 + i * 2), 8 - i * 7 + Math.sin(age * 0.3 + i) * 1.5); ctx.lineTo(sd * 8, -2 - i * 7); ctx.fill();
            }
        }
        // hàm dưới (há ra phía trước)
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-5 - open * 3, -30 - open * 5); ctx.lineTo(5 + open * 3, -30 - open * 5); ctx.lineTo(7, -14); ctx.fill();
        ctx.fillStyle = '#fef3c7';
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 4 - 1.5, -29 - open * 5); ctx.lineTo(i * 4, -24 - open * 5); ctx.lineTo(i * 4 + 1.5, -29 - open * 5); ctx.fill(); }
        // đầu (mõm nhọn về trước)
        const g = ctx.createLinearGradient(0, 8, 0, -26);
        g.addColorStop(0, '#7f1d1d'); g.addColorStop(0.6, '#dc2626'); g.addColorStop(1, '#f87171');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 10); ctx.quadraticCurveTo(-13, 6, -11, -8); ctx.quadraticCurveTo(-9, -18, -5, -24 + open * 2);
        ctx.lineTo(5, -24 + open * 2); ctx.quadraticCurveTo(9, -18, 11, -8); ctx.quadraticCurveTo(13, 6, 0, 10); ctx.fill();
        ctx.shadowBlur = 0;
        // vảy sống lưng
        ctx.strokeStyle = 'rgba(254,202,202,0.6)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -14); ctx.stroke();
        // sừng vuốt ra sau
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 6, -2); ctx.quadraticCurveTo(sd * 14, 6, sd * 12, 18); ctx.stroke(); }
        // mắt
        ctx.fillStyle = '#fde047'; EvoA.glow('#facc15', 10);
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 6, -10, 2.6, 1.5, sd * 0.6, 0, Math.PI * 2); ctx.fill(); }
        // lỗ mũi phả lửa
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(0, -26 - open * 4, 14 + open * 12, '255,200,80', 0.9 * open);
    },
};

// Bão Đạn Treo: viên chì đỏ rực treo thành vòng cung, nối bằng dây nhiệt; viên đã chặn đạn nóng trắng
EvoBodyKit.effects.sgHang = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, h = p && p.evoPilot && p.evoPilot.hang, age = f.maxLife - f.life;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (h) {
            const pts = h.pts, warn = Math.max(0, (h.t - (SG_HANG - 18)) / 18);
            // dây nhiệt nối các viên
            ctx.strokeStyle = `rgba(251,146,60,${0.25 + 0.35 * warn})`; ctx.lineWidth = 1.4;
            ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.cx, q.cy) : ctx.moveTo(q.cx, q.cy)); ctx.stroke();
            for (let i = 0; i < pts.length; i++) {
                const q = pts[i], hot = q.ch / 2, bob = Math.sin(age * 0.3 + i) * 1.2, r = 4 + q.ch * 1.5 + (q.hit > 0 ? 3 : 0);
                const g = ctx.createRadialGradient(q.cx, q.cy + bob, 0, q.cx, q.cy + bob, r * 3.2);
                g.addColorStop(0, hot ? 'rgba(255,250,230,0.95)' : 'rgba(255,190,110,0.9)');
                g.addColorStop(0.35, `rgba(249,115,22,${0.55 + 0.3 * hot})`); g.addColorStop(1, 'rgba(180,30,0,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.cx, q.cy + bob, r * 3.2, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = hot ? '#fffbeb' : '#fed7aa'; ctx.beginPath(); ctx.arc(q.cx, q.cy + bob, r, 0, Math.PI * 2); ctx.fill();
                if (q.hit > 0) { ctx.strokeStyle = `rgba(255,255,255,${q.hit / 8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.cx, q.cy, r + 10 - q.hit, 0, Math.PI * 2); ctx.stroke(); }
                // vệt ngắm về địch khi sắp phóng
                if (warn > 0) {
                    const e = EvoBodyKit.enemy(p);
                    if (e) { ctx.strokeStyle = `rgba(254,215,170,${0.35 * warn})`; ctx.lineWidth = 1; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(q.cx, q.cy); ctx.lineTo(e.x + e.w / 2, e.y + e.h / 2); ctx.stroke(); ctx.setLineDash([]); }
                }
            }
        }
        ctx.restore();
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('shotgun', {
    c1: '#fb923c', c2: '#ef4444', dark: '#200a03', slogan: 'Chì nóng tuôn ra từ miệng rồng',
    sfx: [[0, 82, 'sawtooth', 0.6, 0.2], [120, 196, 'sawtooth', 0.35, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // đầu rồng há miệng
            g.beginPath(); g.moveTo(-10, 8); g.lineTo(-4, -2); g.lineTo(-11, -10); g.lineTo(2, -6); g.lineTo(11, -11); g.lineTo(6, 0); g.lineTo(11, 9); g.lineTo(0, 4); g.closePath(); g.fill();
            g.save(); g.fillStyle = '#200a03'; g.beginPath(); g.arc(1, -4, 1.6, 0, Math.PI * 2); g.fill(); g.restore();
        } else { // 9 viên chì treo vòng cung
            for (let i = 0; i < 9; i++) { const a = -1 + i / 4; g.beginPath(); g.arc(a * 10, 4 - 9 * (1 - a * a), 2.1, 0, Math.PI * 2); g.fill(); }
            g.lineWidth = 2; g.beginPath(); g.moveTo(0, 12); g.lineTo(0, 7); g.stroke();
        }
    },
});
