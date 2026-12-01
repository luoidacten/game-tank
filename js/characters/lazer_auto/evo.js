// ==========================================
// Lazer Pháo (lazer_auto) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 XẢ VAN: nhả nút khi Nhiệt ở 80–95% (vùng vàng quanh xe) -> phun sóng hơi nóng rộng 0.8 dame, Nhiệt về 0.
// Evo 4 QUÁ NHIỆT CÓ CHỦ ĐÍCH (Skill, CD 14s): Nhiệt 100% mà không khoá: 3s tia Nóng Trắng +70% dame,
//   hết giờ khoá 1.5s như Quá Nhiệt thường.
// Nộ: +1/tia bắn khi Nhiệt ≥ 60%, +15/lần Xả Van đúng vùng. Tuyệt Kỹ LÕI NÓNG CHẢY: 4s Nhiệt khoá 99%, giữ Bắn
//   xả tia đỏ dày xuyên mọi thứ, mỗi 1/3s để lại rãnh nham thạch trên làn địch (đứng trong bị bỏng + chậm).
//   Tổng sát thương ≤ 60% Max HP địch.
// ==========================================
const LA_ORIG_SHOOT = CharHooks.registry.lazer_auto && CharHooks.registry.lazer_auto.shoot;
function laVent(p, free) {
    const d = p.evoPilot, dir = EvoBodyKit.dir(p), w = 58;
    p.laHeat = 0; p.laOver = 0; p.laStreak = 0;
    p.bullets.push({ x: EvoA.cx(p) - w / 2, y: p.id === 1 ? p.y - 26 : p.y + p.h, w, h: 26, vx: 0, vy: dir * 6.5, dmg: 0.8, owner: p, hitIds: [], isPiercing: true, hook: 'laSteam', laSeed: (Math.random() * 999) | 0 });
    EvoA.fx(p, 'laVentFx', 26, { seed: (Math.random() * 999) | 0 });
    if (!free) {
        EvoSystem.gain(p, 'vent', 15);
        if (EvoBodyKit.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 180);
    }
    addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'XẢ VAN!', '#fde68a', 12);
    EvoA.sfx('playDash');
}
function laFire(p, now, mult, kind) {
    p.fireBullet(mult);
    const b = p.bullets[p.bullets.length - 1];
    if (b) { b.laHot = true; if (kind) { b[kind] = true; const g = kind === 'laCore' ? 10 : 5; b.x -= g / 2; b.w += g; if (kind === 'laCore') { b.h += 16; if (p.id === 1) b.y -= 16; } } }
    p.laStreak++;
    p.laCd = Math.max(p.hasUpgrade('evo_lazer_a_1') ? 8 : 10, 26 - p.laStreak * 3);
    if (kind === 'laCore') p.laCd = 7;
    p.lastShot = now;
}

EvoBodyKit.register('lazer_auto', {
    // Hệ số lối ghép (docs/evo-pilot/lazer_auto.md)
    balance: {
        '1+2': { taken: 1.3 },
        '1+3': { hp: 1.15 },
        '1+4': { hp: 0.6, damage: 0.75, taken: 1.3 },
        '2+4': { hp: 0.85, damage: 0.8 },
        '3+4': { damage: 0.92 },
        '1+2+3+4': { hp: 0.3, damage: 0.45, taken: 1.8 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { wasS: false, white: 0, ult: 0, lavaT: 0, budget: undefined });
    },
    update(p) {
        const d = p.evoPilot;
        if (d.white > 0 && --d.white === 0) {
            p.laOver = laOverTicks(p); p.laHeat = 100;
            addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 14 : p.y + p.h + 18, 'QUÁ NHIỆT!', '#ff3b30', 13);
        }
        if (d.ult > 0) {
            d.ult--; p.laHeat = 99; p.laOver = 0;
            if (d.ult === 0) { if (EvoBodyKit.combo(p, '1+2+3+4')) laVent(p, true); else p.laHeat = 60; }
        }
        // Full 1+3: sóng hơi xoá đạn địch chạm phải
        if (EvoBodyKit.combo(p, '1+3')) {
            const e = EvoBodyKit.enemy(p);
            for (const s of p.bullets) if (s.hook === 'laSteam')
                for (let i = e.bullets.length - 1; i >= 0; i--) { const b = e.bullets[i]; if (!b.isRaycast && rectIntersect(s.x, s.y, s.w, s.h, b.x, b.y, b.w, b.h)) e.bullets.splice(i, 1); }
        }
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (p.laCd > 0 && (d.white > 0 || d.ult > 0)) p.laCd--;
        if (d.ult > 0) {
            if (inp.s && !(p.laCd > 0)) laFire(p, now, 0.55 * 1.35, 'laCore');
            d.wasS = !!inp.s;
            return true;
        }
        if (d.white > 0) {
            p.laHeat = 100;
            if (inp.s && !(p.laCd > 0)) { laFire(p, now, 0.55 * 1.7, 'laWhite'); EvoSystem.gain(p, 'hot', 1); }
            d.wasS = !!inp.s;
            return true;
        }
        const released = !inp.s && d.wasS;
        d.wasS = !!inp.s;
        if (inp.s && !(p.laCd > 0) && !(p.laOver > 0) && p.laHeat >= 60) EvoSystem.gain(p, 'hot', 1);
        if (EvoBodyKit.has(p, 3) && released && !(p.laOver > 0) && p.laHeat >= 80 && p.laHeat <= 95) { laVent(p, false); return true; }
        return false;
    },
    skill(p) {
        const d = p.evoPilot;
        if (d.white > 0) return false;
        d.white = 180; p.laOver = 0; p.laHeat = 100; p.laCd = 0;
        EvoA.fx(p, 'laWhiteFx', 180, { seed: (Math.random() * 999) | 0 });
        addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'NÓNG TRẮNG!', '#ffffff', 13);
        triggerScreenShake(3, 8);
        EvoA.sfx('playPowerup');
    },
    ultimate(p) {
        const d = p.evoPilot;
        EvoA.budget(p, 0.6); EvoA.cap(p, 330);
        d.ult = 240; d.white = 0; d.lavaT = 0;
        p.laOver = 0; p.laHeat = 99; p.laCd = 0;
        EvoA.fx(p, 'laUlt', 246, { seed: (Math.random() * 999) | 0 });
        triggerScreenShake(5, 14);
        EvoA.sfx('playPowerup');
    },
    bot(p, e, aligned, inp) {
        const d = p.evoPilot;
        if (d.ult > 0 || d.white > 0) { inp.s = Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50; return; }
        if (!EvoBodyKit.has(p, 3)) return;
        // giữ tới vùng vàng rồi nhả
        if (inp.s && p.laHeat >= 82) inp.s = false;
    },
    botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 40 && p.laHeat < 70; },
});
// Tia Lõi Nóng Chảy: mỗi 20 tick tia chạm làn địch để lại rãnh nham thạch
(function () {
    const o = Player.prototype.updateBullets;
    Player.prototype.updateBullets = function () {
        const d = this.weapon === 'lazer_auto' && this.evoPilot;
        if (d && d.ult > 0) {
            const e = this.id === 1 ? p2 : p1, ly = EvoA.cy(e);
            for (const b of this.bullets) {
                if (!b.laCore || b.laLava) continue;
                if ((this.id === 1 ? b.y <= ly : b.y + b.h >= ly)) {
                    b.laLava = true;
                    if (d.t - (d.lavaT || -99) >= 20) { d.lavaT = d.t; EvoA.fx(this, 'laLava', 180, { x: b.x + b.w / 2, y: ly, n: 0, seed: (Math.random() * 999) | 0, w: EvoBodyKit.combo(this, '2+4') ? 70 : 44 }); }
                }
            }
        }
        return o.apply(this, arguments);
    };
})();
BulletHooks.register('laSteam', {
    hit(b, p, e) {
        if (!e || !p || e.hp === undefined) return;
        if (EvoBodyKit.combo(p, '1+3') && e.weapon !== 'juggernaut') e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + (EvoA.cx(e) < b.x + b.w / 2 ? -34 : 34)));
        if (EvoBodyKit.combo(p, '2+3')) EvoA.fx(p, 'laLava', 90, { x: b.x + b.w / 2, y: EvoA.cy(e), n: 0, seed: (Math.random() * 999) | 0, w: 50 });
    },
    draw(b) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2, t = Date.now() / 1000 + (b.laSeed || 0);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
            const ox = Math.sin(t * 5 + i * 1.7) * b.w * 0.4, oy = Math.cos(t * 4 + i) * 7;
            const r = 12 + (i % 3) * 6;
            const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
            g.addColorStop(0, i % 2 ? 'rgba(255,240,215,0.8)' : 'rgba(255,170,90,0.7)'); g.addColorStop(1, 'rgba(255,120,40,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,220,170,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y, b.w / 2, b.h / 2.4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    },
});
(function () {
    if (!FEATURE_EVO34) return;
    // Đồng hồ Nhiệt quanh xe với VÙNG VÀNG 80–95% (Evo 3)
    EvoA.hook('lazer_auto', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || this.hp <= 0 || !EvoBodyKit.has(this, 3) || d.ult > 0 || d.white > 0) return;
        const heat = this.laHeat || 0;
        if (heat < 25 && !(this.laOver > 0)) return;
        const x = EvoA.cx(this), y = EvoA.cy(this), R = this.w * 0.95, a0 = Math.PI * 0.75, span = Math.PI * 1.5;
        const ang = v => a0 + span * v / 100;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(15,23,42,0.75)';
        ctx.beginPath(); ctx.arc(x, y, R, ang(0), ang(100)); ctx.stroke();
        const inZone = heat >= 80 && heat <= 95 && !(this.laOver > 0);
        ctx.strokeStyle = inZone ? '#fde047' : 'rgba(253,224,71,0.45)'; if (inZone) EvoA.glow('#fde047', 12);
        ctx.beginPath(); ctx.arc(x, y, R + (inZone ? 1 : 0), ang(80), ang(95)); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2; ctx.strokeStyle = heat >= 95 ? '#ef4444' : heat >= 60 ? '#fb923c' : '#22d3ee';
        ctx.beginPath(); ctx.arc(x, y, R - 3.5, ang(0), ang(Math.min(100, heat))); ctx.stroke();
        if (inZone) { ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047'; if (typeof drawWorldText === 'function') drawWorldText(ctx, 'NHẢ!', x, this.id === 1 ? this.y - R + 4 : this.y + this.h + R); }
        ctx.restore();
    });
})();

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.laVentFx = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // hơi trắng phụt ra hai bên khe tản nhiệt
        for (const s of [-1, 1]) EvoA.burst({ seed: f.seed + s, x: x + s * 10, y, age, life: f.maxLife, n: 10, speed: 3.5, color: '#fff1d6', size: 3.2 * (1 - k) + 1, spread: 1.0, angle: s < 0 ? Math.PI : 0, drag: 0.85 });
        EvoA.ring(x, y, 14 + age * 2, '#fde68a', 2.5 * (1 - k) + 0.5, 1 - k, 10);
        ctx.restore();
    },
};
EvoBodyKit.effects.laWhiteFx = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 8, 20);
        const x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, y, 40 + Math.sin(age * 0.4) * 4, '255,255,255', 0.45 * a);
        // sóng nhiệt trắng bốc lên
        ctx.strokeStyle = `rgba(255,255,255,${0.4 * a})`; ctx.lineWidth = 1.4;
        const dir = EvoBodyKit.dir(p);
        for (let i = 0; i < 3; i++) {
            const ph = ((age * 0.03 + i / 3) % 1);
            ctx.globalAlpha = (1 - ph) * a;
            ctx.beginPath();
            for (let s = -16; s <= 16; s += 4) ctx.lineTo(x + s, y + dir * (10 + ph * 40) + Math.sin(s * 0.4 + age * 0.3) * 3);
            ctx.stroke();
        }
        ctx.restore();
    },
};
// Rãnh nham thạch trên làn địch
EvoBodyKit.effects.laLava = {
    update(f, p) {
        const e = EvoBodyKit.enemy(p);
        if (e.hp > 0 && Math.abs(EvoA.cx(e) - f.x) < f.w / 2 + e.w / 2) {
            addStatusSlow(e, 0.7);
            if (++f.n % 15 === 0) EvoA.hit(p, e, 0.12);
        }
    },
    draw(f) {
        const age = f.maxLife - f.life, a = Math.min(1, age / 8) * Math.min(1, f.life / 30), w = f.w, h = 22;
        ctx.save();
        const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, w * 0.6);
        g.addColorStop(0, `rgba(255,220,120,${0.9 * a})`); g.addColorStop(0.45, `rgba(255,90,20,${0.75 * a})`); g.addColorStop(1, 'rgba(120,20,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, w / 2 + 6, h / 2 + 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(60,10,0,${0.7 * a})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke();
        // bọt nham thạch (tất định)
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
            const ph = ((age * 0.04 + EvoA.R(f.seed, i)) % 1);
            const bx = f.x + (EvoA.R(f.seed, i + 9) - 0.5) * w * 0.7, by = f.y + (EvoA.R(f.seed, i + 19) - 0.5) * h * 0.6;
            ctx.fillStyle = `rgba(255,200,100,${(1 - ph) * a})`;
            ctx.beginPath(); ctx.arc(bx, by - ph * 6, 1.5 + ph * 2.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    },
};
// Tuyệt Kỹ LÕI NÓNG CHẢY
EvoBodyKit.effects.laUlt = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 22);
        ctx.save();
        EvoA.dim(0.5 * a, '40,4,0');
        EvoA.edge(p.id, '255,60,20', 0.6 * a, 120);
        // không khí méo vì nhiệt: dải sóng mờ bốc lên khắp sân
        ctx.globalCompositeOperation = 'lighter';
        const n = EvoA.low() ? 3 : 6, W = canvas.width, H = canvas.height, dir = EvoBodyKit.dir(p);
        ctx.lineWidth = 1.2;
        for (let i = 0; i < n; i++) {
            const ph = ((age * 0.008 + i / n) % 1);
            const yy = p.id === 1 ? H - ph * H : ph * H;
            ctx.strokeStyle = `rgba(255,120,60,${0.16 * a * Math.sin(ph * Math.PI)})`;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 12) ctx.lineTo(x, yy + Math.sin(x * 0.05 + age * 0.2 + i) * 5 * dir);
            ctx.stroke();
        }
        ctx.restore();
    },
    // nòng chảy đỏ
    over(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
        const x = EvoA.cx(p), y = EvoA.cy(p), my = EvoA.muzzle(p), dir = EvoBodyKit.dir(p);
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, y, 46, '255,70,20', 0.5);
        EvoA.bloom(x, my, 22 + Math.sin(age * 0.5) * 3, '255,200,120', 0.85);
        // giọt kim loại chảy
        for (let i = 0; i < 3; i++) {
            const ph = ((age * 0.025 + i / 3) % 1);
            ctx.fillStyle = `rgba(255,150,60,${1 - ph})`;
            ctx.beginPath(); ctx.arc(x + (i - 1) * 6, my - dir * (2 + ph * 14), 2 * (1 - ph * 0.5), 0, Math.PI * 2); ctx.fill();
        }
        if (age < 16) EvoA.ring(x, y, 18 + age * 6, '#fdba74', 4, 1 - age / 16, 18);
        // quầng đỏ nóng chảy bao các tia lõi
        ctx.lineCap = 'round';
        for (const b of p.bullets) {
            if (!b.laCore) continue;
            const bx = b.x + b.w / 2;
            ctx.strokeStyle = 'rgba(255,50,20,0.55)'; ctx.lineWidth = b.w + 10;
            ctx.beginPath(); ctx.moveTo(bx, b.y); ctx.lineTo(bx, b.y + b.h); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,190,120,0.7)'; ctx.lineWidth = b.w * 0.6;
            ctx.beginPath(); ctx.moveTo(bx, b.y); ctx.lineTo(bx, b.y + b.h); ctx.stroke();
        }
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('lazer_auto', {
    c1: '#fde047', c2: '#ff3b30', dark: '#1f1003', slogan: 'Lõi đỏ rực — thép chảy thành sông',
    sfx: [[0, 140, 'sawtooth', 0.8, 0.14], [100, 70, 'sine', 0.8, 0.18]],
    icon(g, mode) {
        if (mode === 'ult') { // lõi nóng chảy
            g.beginPath(); g.arc(0, 0, 6, 0, Math.PI * 2); g.fill();
            g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9.5, 0, Math.PI * 2); g.stroke();
            for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); g.lineTo(Math.cos(a) * 13.5, Math.sin(a) * 13.5); g.stroke(); }
        } else { // nhiệt kế quá nhiệt
            EvoFx.roundRect(g, -3, -11, 6, 15, 3); g.lineWidth = 2; g.stroke();
            g.beginPath(); g.arc(0, 7, 4.5, 0, Math.PI * 2); g.fill(); g.fillRect(-1.2, -6, 2.4, 10);
            g.lineWidth = 1.6; for (const y of [-7, -3, 1]) { g.beginPath(); g.moveTo(5, y); g.lineTo(8, y); g.stroke(); }
        }
    },
});
