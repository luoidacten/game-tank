// ==========================================
// Phong Trảm (wind_slash) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TRA KIẾM VÀO VỎ: GIỮ Bắn = đứng yên tra kiếm, thanh tụ nhanh gấp 3; nhả = Bạt Đao chém ngay
//   (nhấp vẫn chém thường). Full 1+3: giữ ≥1s luôn Full Lực; 2+3: Bạt Đao phản cả đạn xuyên thấu.
// Evo 4 NHẤT THIỂM (Skill, CD 14s): tung ngay 1 kiếm khí lực tối đa, không tiêu thanh tụ / đạn đang có.
// Nộ: +2 mỗi đạn kiếm khí phá/phản (tối đa 4/tick), +15 mỗi nhát lực tối đa. Tuyệt Kỹ VẠN PHONG TRẢM: gió cuốn xoá mọi đạn địch,
//   8 kiếm khí full lực đan chéo từ hai biên (mỗi nhát 0.8, trần 60% Max HP); nhát cuối kết liễu địch ≤20%.
//   Full 2+4: kiếm khí Tuyệt Kỹ phản cả đạn xuyên; 1234: 12 nhát.
// ==========================================
function wsReflect(p, blade, enemy, pierceToo) {
    for (let j = enemy.bullets.length - 1; j >= 0; j--) {
        const eb = enemy.bullets[j];
        if (eb.isRaycast || !rectIntersect(blade.x, blade.y, blade.w, blade.h, eb.x, eb.y, eb.w, eb.h)) continue;
        if (!pierceToo && (eb.isPiercing || eb.bounceCount)) continue;
        eb.owner = p; eb.hitIds = [];
        const ang = Math.atan2(enemy.y + enemy.h / 2 - eb.y, enemy.x + enemy.w / 2 - eb.x);
        const sp = Math.max(3, Math.hypot(eb.vx || 0, eb.vy || 0));
        eb.vx = Math.cos(ang) * sp; eb.vy = Math.sin(ang) * sp;
        p.bullets.push(eb); enemy.bullets.splice(j, 1);
        spawnSparkParticles(eb.x, eb.y, '#e0f2fe', 4);
    }
}

EvoBodyKit.register('wind_slash', {
    // Hệ số lối ghép (docs/evo-pilot/wind_slash.md)
    balance: {
        '1+2': { hp: 0.6, taken: 2 },
        '1+3': { hp: 2.2 },
        '1+4': { hp: 0.35, damage: 0.55, taken: 2.2 },
        '2+3': { hp: 1.6 },
        '2+4': { hp: 0.6, damage: 0.7, taken: 1.4 },
        '3+4': { hp: 2.2 },
        '1+2+3+4': { hp: 0.3, damage: 0.5, taken: 2 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { hold: 0, ult: 0, spawned: 0, total: 8, side: 0, budget: undefined });
    },
    update(p) {
        const d = p.evoPilot;
        if (d.ult > 0) {
            d.ult--;
            const age = 150 - d.ult;
            if (age >= 18 && d.spawned < d.total && (age - 18) % Math.floor(96 / d.total) === 0) {
                const e = EvoBodyKit.enemy(p), i = d.spawned++;
                const left = i % 2 === 0, size = 60;
                const sx = left ? 4 : canvas.width - size - 4, sy = p.id === 1 ? p.y - size / 2 - 10 : p.y + p.h + 10;
                const tx = EvoA.cx(e) + (EvoA.R(i * 7 + 3, 1) - 0.5) * 40, ty = EvoA.cy(e);
                const ang = Math.atan2(ty - (sy + size / 4), tx - (sx + size / 2)), spd = 7.5;
                p.bullets.push({ x: sx, y: sy, w: size, h: size / 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, dmg: 0.8, owner: p,
                    isWindBlade: true, rotation: 0, hitIds: [], isPiercing: true, hook: 'wsUlt', wsUlt: true, wsLast: d.spawned === d.total });
                EvoA.fx(p, 'wsCut', 22, { x0: sx + size / 2, y0: sy, x1: tx, y1: ty, seed: i * 13 + 5 });
                EvoA.sfx('playDash');
            }
            // kiếm khí Tuyệt Kỹ đè tan / phản đạn
            if (EvoBodyKit.combo(p, '2+4')) {
                const e = EvoBodyKit.enemy(p);
                for (const b of p.bullets) if (b.wsUlt) wsReflect(p, b, e, true);
            }
        }
    },
    shoot(p, inp, now) {
        if (!EvoBodyKit.has(p, 3)) return false;
        const d = p.evoPilot;
        if (inp.s) {
            d.hold++;
            // tụ nhanh gấp 3: dồn thêm 2 khung thời gian mỗi tick
            if (p.ammo > 0 && now - p.lastShot < 8000) p.lastShot = Math.max(now - 8000, p.lastShot - 2000 / 60);
            p.shootWindSlash({ s: false }, now);
            return true;
        }
        if (d.hold > 0) {
            const held = d.hold;
            d.hold = 0;
            if (p.ammo > 0) {
                if (held >= 60 && EvoBodyKit.combo(p, '1+3')) p.lastShot = now - 8000;
                const n = p.bullets.length;
                p.shootWindSlash({ s: true }, now);
                if (held >= 12) {
                    for (let i = n; i < p.bullets.length; i++) p.bullets[i].wsIai = true;
                    EvoA.fx(p, 'wsIai', 20, { seed: (Math.random() * 999) | 0 });
                }
            }
            return true;
        }
        p.shootWindSlash(inp, now);
        return true;
    },
    skill(p) {
        const n = p.bullets.length;
        p.evoPilot.noRage = true;
        try { p.fireWindBlade(1, false); } finally { p.evoPilot.noRage = false; }
        for (let i = n; i < p.bullets.length; i++) p.bullets[i].wsFlash = true;
        EvoA.fx(p, 'wsFlash', 24, { seed: (Math.random() * 999) | 0 });
        EvoA.sfx('playDash');
    },
    ultimate(p) {
        const d = p.evoPilot, e = EvoBodyKit.enemy(p);
        EvoA.budget(p, 0.6); EvoA.cap(p, 260);
        d.ult = 150; d.spawned = 0; d.total = EvoBodyKit.combo(p, '1+2+3+4') ? 12 : 8;
        const n = e.bullets.filter(b => !b.isRaycast).length;
        e.bullets = e.bullets.filter(b => b.isRaycast);
        EvoA.fx(p, 'wsUltFx', 156, { seed: (Math.random() * 999) | 0, cleared: n });
        triggerScreenShake(4, 12);
        EvoA.sfx('playDash');
    },
    bot(p, e, aligned, inp) {
        if (!EvoBodyKit.has(p, 3)) return;
        const d = p.evoPilot;
        // tra kiếm khi địch lệch cột, nhả khi thẳng hàng hoặc đã đầy
        const full = (p.chargeLevel || 0) >= 6.9;
        if (p.ammo <= 0) { inp.s = false; return; }
        const near = Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50;
        inp.s = d.hold > 0 ? (!full && d.hold < 80 && near) : (near && (p.chargeLevel || 0) < 5);
    },
    botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 35; },
});
BulletHooks.register('wsUlt', {
    hit(b, p, e) {
        if (!p || !e || e.hp === undefined || e.hp <= 0) return;
        if (b.wsLast && e.hp / e.maxHp <= 0.2) EvoA.hit(p, e, 0.8, 0.2);
    },
});
// Nộ: kiếm khí phá / phản đạn; nhát lực tối đa. Full 2+3: Bạt Đao phản cả đạn xuyên.
(function () {
    const ub = Player.prototype.updateBullets;
    Player.prototype.updateBullets = function () {
        if (this.weapon !== 'wind_slash' || !this.evoPilot) return ub.apply(this, arguments);
        const e = this.id === 1 ? p2 : p1;
        if (EvoBodyKit.combo(this, '2+3')) for (const b of this.bullets) if (b.wsIai) wsReflect(this, b, e, true);
        const before = e.bullets.length;
        const r = ub.apply(this, arguments);
        const gone = before - e.bullets.length;
        if (gone > 0) EvoSystem.gain(this, 'cut', Math.min(4, gone * 2));
        return r;
    };
    const fwb = Player.prototype.fireWindBlade;
    Player.prototype.fireWindBlade = function (ratio, isAutoFull) {
        const r = fwb.apply(this, arguments);
        if (this.evoPilot && !this.evoPilot.noRage && (ratio >= 0.999 || isAutoFull)) {
            EvoSystem.gain(this, 'full', 15);
            if (EvoBodyKit.combo(this, '3+4') && this.skillCd > 0) this.skillCd = Math.max(0, this.skillCd - 240);
        }
        return r;
    };
})();
(function () {
    if (!FEATURE_EVO34) return;
    EvoA.hook('wind_slash', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && d.hold > 6 && EvoBodyKit.has(this, 3)) return 0;
        return orig ? orig.call(this, s) : s;
    });
    // Tra kiếm: vỏ kiếm ngang thân + gió hút vào
    EvoA.hook('wind_slash', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || !(d.hold > 6) || this.hp <= 0) return;
        const x = EvoA.cx(this), y = EvoA.cy(this), k = Math.min(1, (this.chargeLevel || 0) / 7), t = Date.now() / 1000;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const n = 6;
        for (let i = 0; i < n; i++) {
            const ph = (t * 1.6 + i / n) % 1, a = i / n * Math.PI * 2 + t;
            const r = 34 * (1 - ph) + 8;
            ctx.strokeStyle = `rgba(224,242,254,${0.5 * ph})`; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(x, y, r, a, a + 0.7); ctx.stroke();
        }
        EvoA.bloom(x, y, 22 + 14 * k, '186,230,253', 0.25 + 0.35 * k);
        ctx.globalCompositeOperation = 'source-over';
        // thanh kiếm trong vỏ: sáng dần
        ctx.translate(x, y); ctx.rotate(-0.25);
        ctx.fillStyle = '#1e293b'; TA.rr(-18, -2.5, 36, 5, 2); ctx.fill();
        ctx.fillStyle = k >= 1 ? '#ffffff' : '#7dd3fc'; EvoA.glow('#bae6fd', 6 + 10 * k);
        ctx.fillRect(-16, -1, 32 * k, 2);
        ctx.restore();
    });
})();

// ---------- Hiệu ứng ----------
// Bạt Đao: tia chớp trắng ngang người
EvoBodyKit.effects.wsIai = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const L = 70 * Math.min(1, age / 4);
        ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 3 * (1 - k) + 0.5; EvoA.glow('#e0f2fe', 14);
        ctx.beginPath(); ctx.moveTo(x - L, y + 8); ctx.lineTo(x + L, y - 8); ctx.stroke();
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 10, speed: 4, color: '#e0f2fe', size: 1.4, streak: 2 });
        ctx.restore();
    },
};
// Nhất Thiểm: dư ảnh lóe sáng + vết chém chéo
EvoBodyKit.effects.wsFlash = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        if (age < 3) { ctx.fillStyle = `rgba(240,249,255,${0.18 * (1 - age / 3)})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.globalCompositeOperation = 'lighter';
        for (const [dx, a] of [[-14, 0.25], [14, 0.25]]) { ctx.globalAlpha = a * (1 - k); ctx.fillStyle = '#bae6fd'; ctx.fillRect(p.x + dx, p.y, p.w, p.h); }
        ctx.globalAlpha = 1;
        const L = 110 * Math.min(1, age / 3);
        for (const s of [1, -1]) {
            ctx.strokeStyle = `rgba(255,255,255,${0.95 * (1 - k)})`; ctx.lineWidth = 4 * (1 - k) + 0.6; EvoA.glow('#7dd3fc', 18);
            ctx.beginPath(); ctx.moveTo(x - L, y - s * L * 0.35); ctx.lineTo(x + L, y + s * L * 0.35); ctx.stroke();
        }
        ctx.restore();
    },
};
// Vết chém trắng đọng trên màn khi tung từng kiếm khí
EvoBodyKit.effects.wsCut = {
    draw(f) {
        const age = f.maxLife - f.life, k = age / f.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const e = Math.min(1, age / 5);
        const x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e;
        ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - k)})`; ctx.lineWidth = 2.5 * (1 - k) + 0.5; EvoA.glow('#e0f2fe', 12);
        ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(x, y); ctx.stroke();
        ctx.strokeStyle = `rgba(167,243,208,${0.5 * (1 - k)})`; ctx.lineWidth = 8 * (1 - k);
        ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(x, y); ctx.stroke();
        ctx.restore();
    },
};
// Tuyệt Kỹ VẠN PHONG TRẢM
EvoBodyKit.effects.wsUltFx = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 24);
        const W = canvas.width, H = canvas.height;
        ctx.save();
        EvoA.dim(0.5 * a, '14,20,24');
        EvoA.edge(p.id, '167,243,208', 0.45 * a, 110);
        // gió xám cuộn ngang sân
        ctx.globalCompositeOperation = 'lighter';
        const n = EvoA.low() ? 5 : 10;
        for (let i = 0; i < n; i++) {
            const yy = (EvoA.R(f.seed, i) * 0.9 + 0.05) * H, sp = 3 + EvoA.R(f.seed, i + 20) * 4, dirx = i % 2 ? 1 : -1;
            const xx = ((age * sp * dirx + EvoA.R(f.seed, i + 40) * W * 2) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3;
            const L = 60 + EvoA.R(f.seed, i + 60) * 90;
            ctx.strokeStyle = `rgba(203,213,225,${0.22 * a})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + dirx * L * 0.5, yy - 10, xx + dirx * L, yy + Math.sin(age * 0.1 + i) * 6); ctx.stroke();
        }
        // lá bay (tất định)
        ctx.globalCompositeOperation = 'source-over';
        const nl = Math.round(16 * EvoA.pm());
        for (let i = 0; i < nl; i++) {
            const sp = 2 + EvoA.R(f.seed, i + 80) * 3;
            const xx = ((EvoA.R(f.seed, i + 100) * W + age * sp) % (W + 20)) - 10;
            const yy = (EvoA.R(f.seed, i + 120) * H + Math.sin(age * 0.05 + i) * 30);
            ctx.save(); ctx.translate(xx, yy); ctx.rotate(age * 0.1 + i);
            ctx.globalAlpha = 0.7 * a; ctx.fillStyle = i % 3 ? '#86efac' : '#fde68a';
            ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        // mở màn: một nhát chém ngang toàn sân xoá đạn
        if (age < 16) {
            const k = age / 16, y = H / 2;
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 5 * (1 - k) + 1; EvoA.glow('#e0f2fe', 20);
            ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.lineTo(W * Math.min(1, k * 3), y - 30); ctx.stroke();
        }
        ctx.restore();
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('wind_slash', {
    c1: '#7dd3fc', c2: '#e0f2fe', dark: '#06131f', slogan: 'Gió nổi — vạn lưỡi chém cùng rơi',
    sfx: [[0, 2400, 'sine', 0.12, 0.06], [60, 1800, 'sine', 0.12, 0.06], [120, 1200, 'triangle', 0.3, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') { // vạn lưỡi gió
            for (const [a, o] of [[-0.6, -5], [0.6, 5], [0, 0]]) { g.save(); g.rotate(a); g.translate(o, 0); g.beginPath(); g.moveTo(-1, -13); g.quadraticCurveTo(4, 0, -1, 13); g.quadraticCurveTo(1.5, 0, -1, -13); g.fill(); g.restore(); }
        } else { // nhất thiểm
            g.save(); g.rotate(0.75); g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(4, 0, 0, 14); g.quadraticCurveTo(1.5, 0, 0, -14); g.fill(); g.restore();
            g.lineWidth = 1.5; g.globalAlpha *= 0.7; for (const y of [-6, 0, 6]) { g.beginPath(); g.moveTo(-11, y + 4); g.lineTo(-5, y + 4); g.stroke(); }
        }
    },
});
