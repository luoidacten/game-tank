// ==========================================
// Lazer Xuyên Phá (lazer_charge) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TÁCH TIA: năng lượng đầy, GIỮ 0.4s rồi nhả -> lăng kính tách năng lượng thành 3 tia song song cách 64px
//   (mỗi tia cảnh báo riêng 0.3s, 35% dame = 7, trần 60% Max HP; Full 1+3: 50%). Khi đầy, giữ dùng để tách tia
//   (muốn tắt Tự Nạp thì giữ lúc chưa đầy).
// Evo 4 NẠP KHẨN CẤP (Skill, CD 18s): đổi 0.5 HP lấy năng lượng đầy ngay; tia kế tiếp có cảnh báo 0.5s; không dùng trong 5s đầu hiệp.
// Nộ: +25/Tia Xuyên Phá trúng, +10/tia tách trúng, nền +0.5/s. Tuyệt Kỹ ĐƯỜNG CHÂN TRỜI: màn tối sập xuống,
//   vạch chân trời cảnh báo 0.6s, rồi tia trắng quét ngang làn địch trái -> phải 1.2s (xe đứng yên).
//   2.2 dame (trần 60%); kết liễu khi địch ≤30% máu. Full 2+4: lưu ảnh 2s; 1234: quét đi + về.
// ==========================================
const LC_SPLIT_HOLD = 24, LC_SPLIT_GAP = 64;
function lcSplitFire(p) {
    const d = p.evoPilot, x0 = EvoA.cx(p), frac = EvoBodyKit.combo(p, '1+3') ? 0.5 : 0.35;
    p.lcEnergy = EvoBodyKit.combo(p, '2+3') ? 30 : 0;
    EvoA.fx(p, 'lcPrism', 26, { seed: (Math.random() * 999) | 0 });
    [-1, 0, 1].forEach((k, i) => {
        const lx = Math.max(6, Math.min(canvas.width - 6, x0 + k * LC_SPLIT_GAP));
        scheduleHitscan(p, 18 + i * 2, '#ff5577', 16, () => {
            if (p.hp <= 0 || gameState.phase !== 'playing') return;
            const e = EvoBodyKit.enemy(p), dir = EvoBodyKit.dir(p), from = EvoA.muzzle(p);
            const wall = sniperWallBlockY(p, lx, from, dir, 8, 7);
            const end = wall ? sniperWallStopY(wall, dir) : (dir < 0 ? 0 : canvas.height);
            EvoA.fx(p, 'lcBeamFx', 20, { x: lx, x0, y0: from, y1: end, w: 12, col: '255,85,119' });
            const ey = EvoA.cy(e);
            if (Math.abs(EvoA.cx(e) - lx) <= e.w / 2 + 8 && (!wall || (ey - end) * dir <= 0)) {
                EvoBodyKit.hit(p, e, 20 * frac, 0, { isPiercing: true });
                EvoSystem.gain(p, 'split', 10);
                if (EvoBodyKit.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 180);
            }
        }, lx);
    });
    EvoA.sfx('playLaser');
}

EvoBodyKit.register('lazer_charge', {
    // Hệ số lối ghép (docs/evo-pilot/lazer_charge.md): thân gốc hạ gục bằng 1 tia nên chỉnh độ bền
    balance: {
        '1+2': { taken: 2.3 },
        '1+3': { hp: 0.5, taken: 3.5 },
        '1+4': { hp: 0.5, taken: 4 },
        '2+3': { hp: 0.5, taken: 4 },
        '2+4': { taken: 2.6 },
        '3+4': { hp: 0.5, taken: 4 },
        '1+2+3+4': { hp: 0.3, taken: 3 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { hold: 0, warnNext: false, ult: 0, budget: undefined });
    },
    update(p) {
        const d = p.evoPilot;
        if (d.ult > 0) d.ult--;
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (d.ult > 0) return true;
        const full = p.lcAuto && p.lcEnergy >= 100;
        const split = EvoBodyKit.has(p, 3);
        if (!full || (!split && !d.warnNext)) { d.hold = 0; return false; }
        p.chargeLevel = 0;
        if (inp.s) {
            d.hold++;
            if (!split && d.hold === LC_TOGGLE_TICKS) { p.lcAuto = false; addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 14 : p.y + p.h + 18, 'TỰ NẠP: TẮT • ĐẠN THƯỜNG', '#94a3b8', 12); }
            if (split) p.chargeLevel = Math.min(7, d.hold / LC_SPLIT_HOLD * 7);
            return true;
        }
        if (d.hold <= 0) return true;
        const held = d.hold;
        d.hold = 0;
        if (split && held >= LC_SPLIT_HOLD) { lcSplitFire(p); d.warnNext = false; p.lastShot = now; return true; }
        if (held >= LC_TOGGLE_TICKS) return true;
        if (d.warnNext) {
            // tia sau Nạp Khẩn Cấp: cảnh báo 0.2s
            d.warnNext = false;
            p.lcEnergy = 0; p.lastShot = now;
            scheduleHitscan(p, 30, '#ff3355', p.hasUpgrade('evo_lazer_c_1') ? 30 : 12, () => { if (p.hp > 0 && gameState.phase === 'playing') p.fireBeam(); });
        } else { p.fireBeam(); p.lcEnergy = 0; p.lastShot = now; }
        return true;
    },
    skill(p) {
        if (p.hp <= 0.75 || (p.lcAuto && p.lcEnergy >= 100) || p.evoPilot.t < 300) return false;
        p.hp -= EvoBodyKit.combo(p, '1+4') ? 0.25 : 0.5;
        p.lcAuto = true; p.lcEnergy = 100;
        p.evoPilot.warnNext = true;
        EvoA.fx(p, 'lcCharge', 30, { seed: (Math.random() * 999) | 0 });
        addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'NẠP KHẨN CẤP −0.5 HP', '#ff5577', 12);
        EvoA.sfx('playPowerup');
    },
    ultimate(p) {
        const d = p.evoPilot;
        EvoA.budget(p, 0.6);
        const two = EvoBodyKit.combo(p, '1+2+3+4');
        d.ult = 36 + (two ? 144 : 72) + 6;
        const fx = EvoA.fx(p, 'lcHorizon', d.ult + 24, { seed: (Math.random() * 999) | 0, sweep: two ? 144 : 72, two, hits: 0, lastX: -1, hitX: -1 });
        // Cảnh báo chuẩn ở mép trái, người bắn đứng yên trong lúc cảnh báo
        scheduleHitscan(p, 36, '#ffffff', 10, () => {}, 6);
        triggerScreenShake(3, 10);
        EvoA.sfx('playPowerup');
        return fx ? undefined : false;
    },
    bot(p, e, aligned, inp) {
        if (!EvoBodyKit.has(p, 3)) return;
        const d = p.evoPilot;
        if (p.lcAuto && p.lcEnergy >= 100) {
            // địch chạy nhiều -> tách tia; đứng yên & thẳng hàng -> bắn tia chính
            const moving = Math.abs(e._vx || 0) > 0.5;
            if (d.hold > 0) inp.s = moving && d.hold < LC_SPLIT_HOLD + 1;
            else inp.s = Math.abs(EvoA.cx(p) - EvoA.cx(e)) < (moving ? 70 : 10);
        }
    },
    botSkill(p, e) { return p.hp > 1.5 && p.lcEnergy < 40; },
});
// Nộ khi Tia Xuyên Phá trúng
(function () {
    const fb = Player.prototype.fireBeam;
    Player.prototype.fireBeam = function () {
        const e = this.id === 1 ? p2 : p1, hp = e ? e.hp + (e.shield || 0) : 0;
        const r = fb.apply(this, arguments);
        if (this.weapon === 'lazer_charge' && e && e.hp + (e.shield || 0) < hp) EvoSystem.gain(this, 'beam', 25);
        if (this.weapon === 'lazer_charge' && this.evoPilot) EvoA.fx(this, 'lcBeamFx', 22, { x: EvoA.cx(this), x0: EvoA.cx(this), y0: EvoA.muzzle(this), y1: this.id === 1 ? 0 : canvas.height, w: this.hasUpgrade('evo_lazer_c_1') ? 30 : 12, col: '255,51,85' });
        return r;
    };
})();
(function () {
    if (!FEATURE_EVO34) return;
    EvoA.hook('lazer_charge', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && d.ult > 0) return 0;
        return orig ? orig.call(this, s) : s;
    });
    // Ba điểm ngắm khi giữ tách tia + quầng đỏ sau Nạp Khẩn Cấp
    EvoA.hook('lazer_charge', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || this.hp <= 0) return;
        const x = EvoA.cx(this), y = EvoA.muzzle(this), dir = EvoBodyKit.dir(this);
        ctx.save();
        if (d.hold > 3 && EvoBodyKit.has(this, 3) && this.lcEnergy >= 100) {
            const k = Math.min(1, d.hold / LC_SPLIT_HOLD);
            for (const s of [-1, 0, 1]) {
                const tx = x + s * LC_SPLIT_GAP * k;
                ctx.strokeStyle = `rgba(255,85,119,${0.25 + 0.5 * k})`; ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]);
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, y + dir * 90); ctx.stroke();
            }
            ctx.setLineDash([]);
            // lăng kính tam giác ở nòng
            ctx.translate(x, y + dir * 8); ctx.rotate(Date.now() / 200);
            ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 2; EvoA.glow('#ff5577', 12);
            ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.094; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 7 * (0.6 + k * 0.4), Math.sin(a) * 7 * (0.6 + k * 0.4)); } ctx.closePath(); ctx.stroke();
        } else if (d.warnNext) {
            EvoA.ring(x, EvoA.cy(this), this.w * 0.8 + Math.sin(Date.now() / 90) * 2, '#ff3355', 2, 0.8, 12);
        }
        ctx.restore();
    });
})();

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.lcPrism = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife;
        const x = EvoA.cx(p), y = EvoA.muzzle(p) + EvoBodyKit.dir(p) * 10;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, y, 34 * (1 - k * 0.5), '255,120,150', 0.8 * (1 - k));
        ctx.translate(x, y); ctx.rotate(age * 0.15);
        ctx.strokeStyle = `rgba(255,228,235,${1 - k})`; ctx.lineWidth = 2.5; EvoA.glow('#ff5577', 16);
        ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.094; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 14, Math.sin(a) * 14); } ctx.closePath(); ctx.stroke();
        ctx.restore();
    },
};
// Tia đẹp (lõi trắng + quầng màu) cho Tia Xuyên Phá / tia tách
EvoBodyKit.effects.lcBeamFx = {
    draw(f) {
        const age = f.maxLife - f.life, k = age / f.maxLife, w = f.w * (1 - k * 0.7);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const top = Math.min(f.y0, f.y1), h = Math.abs(f.y1 - f.y0);
        const g = ctx.createLinearGradient(f.x - w * 1.6, 0, f.x + w * 1.6, 0);
        g.addColorStop(0, `rgba(${f.col},0)`); g.addColorStop(0.5, `rgba(${f.col},${0.75 * (1 - k)})`); g.addColorStop(1, `rgba(${f.col},0)`);
        ctx.fillStyle = g; ctx.fillRect(f.x - w * 1.6, top, w * 3.2, h);
        ctx.fillStyle = `rgba(255,255,255,${0.95 * (1 - k)})`; ctx.fillRect(f.x - w * 0.22, top, w * 0.44, h);
        EvoA.bloom(f.x, f.y0, 24 * (1 - k * 0.5), f.col, 0.8 * (1 - k));
        // vòng xung dọc tia
        const n = 4;
        for (let i = 0; i < n; i++) {
            const yy = f.y0 + (f.y1 - f.y0) * ((i + age * 0.08) % n) / n;
            ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.ellipse(f.x, yy, w * 1.1, 3, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    },
};
EvoBodyKit.effects.lcCharge = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // hạt năng lượng hút vào xe
        const n = Math.round(16 * EvoA.pm());
        for (let i = 0; i < n; i++) {
            const a = EvoA.R(f.seed, i) * Math.PI * 2, r = (1 - k) * (40 + EvoA.R(f.seed, i + 30) * 40);
            ctx.fillStyle = i % 2 ? '#ff5577' : '#fecdd3';
            ctx.globalAlpha = 0.4 + 0.6 * k;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        EvoA.ring(x, y, 40 * (1 - k) + 8, '#ff5577', 2, k, 14);
        EvoA.bloom(x, y, 26, '255,60,90', 0.6 * k);
        ctx.restore();
    },
};
// Tuyệt Kỹ ĐƯỜNG CHÂN TRỜI
EvoBodyKit.effects.lcHorizon = {
    update(f, p) {
        const age = f.maxLife - f.life, e = EvoBodyKit.enemy(p), W = canvas.width;
        if (age < 36 || age >= 36 + f.sweep) return;
        const s = age - 36, half = f.two ? f.sweep / 2 : f.sweep;
        const leg = s < half ? s / half : 1 - (s - half) / half;
        const x = 4 + (W - 8) * leg;
        f.cur = x;
        if (f.lastX < 0) f.lastX = x;
        const ex = EvoA.cx(e), lo = Math.min(f.lastX, x) - e.w / 2 - 6, hi = Math.max(f.lastX, x) + e.w / 2 + 6;
        const pass = s < half ? 0 : 1;
        if (e.hp > 0 && ex >= lo && ex <= hi && !(f.hits & (1 << pass))) {
            f.hits |= 1 << pass;
            f.hitX = ex;
            EvoA.hit(p, e, f.two ? 1.4 : 2.2, 0.3, { isPiercing: true, bypassShield: false });
            spawnSparkParticles(ex, EvoA.cy(e), '#ffffff', 14);
            triggerScreenShake(6, 10);
            if (EvoBodyKit.combo(p, '2+4')) EvoA.fx(p, 'lcAfter', 120, { x: ex, n: 0 });
        }
        f.lastX = x;
        if (s % 6 === 0) EvoA.sfx('playLaser');
    },
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 10, 22);
        const e = EvoBodyKit.enemy(p), W = canvas.width, ly = EvoA.cy(e), ox = EvoA.cx(p), oy = EvoA.muzzle(p);
        ctx.save();
        EvoA.dim(0.72 * a, '0,2,10');
        EvoA.edge(p.id, '255,80,110', 0.45 * a, 100);
        // vạch chân trời
        const warn = age < 36, k = Math.min(1, age / 36);
        ctx.globalCompositeOperation = 'lighter';
        const lw = warn ? 1 + k * 2 : 3;
        const g = ctx.createLinearGradient(0, ly - 18, 0, ly + 18);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,240,245,${(warn ? 0.18 + 0.25 * k : 0.35) * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(0, ly - 18, W, 36);
        ctx.strokeStyle = `rgba(255,255,255,${(warn ? (Math.floor(age / 4) % 2 ? 0.5 : 0.95) : 0.9) * a})`; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
        if (warn) {
            ctx.font = "bold 11px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,255,255,${a})`;
            if (typeof drawWorldText === 'function') drawWorldText(ctx, '⚠ ĐƯỜNG CHÂN TRỜI', W / 2, ly + (p.id === 1 ? 30 : -22));
            // tụ năng lượng ở nòng
            EvoA.bloom(ox, oy, 14 + 26 * k, '255,200,215', 0.9 * k);
        } else if (f.cur !== undefined && age < 36 + f.sweep + 4) {
            const x = f.cur;
            // vệt cháy dọc chân trời phía sau điểm quét
            const from = f.two && age - 36 >= f.sweep / 2 ? W : 0;
            const tg = ctx.createLinearGradient(from, 0, x, 0);
            tg.addColorStop(0, 'rgba(255,90,120,0)'); tg.addColorStop(1, `rgba(255,170,190,${0.8 * a})`);
            ctx.strokeStyle = tg; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(from, ly); ctx.lineTo(x, ly); ctx.stroke();
            // tia chính từ nòng tới điểm quét (quầng + lõi)
            for (const [w, c] of [[22, 'rgba(255,60,100,0.35)'], [10, 'rgba(255,170,190,0.7)'], [3.5, 'rgba(255,255,255,1)']]) {
                ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, ly); ctx.lineTo(x + (x - ox) * 0.15, ly + (ly - oy) * 0.15); ctx.stroke();
            }
            EvoA.bloom(x, ly, 40, '255,220,230', 0.9);
            EvoA.bloom(ox, oy, 26, '255,120,150', 0.8);
            EvoA.burst({ seed: f.seed + (age >> 1), x, y: ly, age: age % 10, life: 10, n: 8, speed: 5, color: '#ffe4e6', size: 1.5, streak: 2.5 });
        }
        if (age >= 36 + f.sweep && age < 36 + f.sweep + 8) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - (age - 36 - f.sweep) / 8)})`; ctx.fillRect(0, 0, W, canvas.height); }
        ctx.restore();
    },
};
// Full 2+4: lưu ảnh tại cột trúng, đứng trong cột 0.5s -> 0.5 dame
EvoBodyKit.effects.lcAfter = {
    update(f, p) {
        const e = EvoBodyKit.enemy(p);
        if (e.hp > 0 && Math.abs(EvoA.cx(e) - f.x) < e.w / 2 + 14 && ++f.n % 30 === 0) EvoA.hit(p, e, 0.5);
    },
    draw(f) {
        const k = 1 - f.life / f.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(f.x - 16, 0, f.x + 16, 0);
        g.addColorStop(0, 'rgba(255,80,120,0)'); g.addColorStop(0.5, `rgba(255,190,205,${0.45 * (1 - k)})`); g.addColorStop(1, 'rgba(255,80,120,0)');
        ctx.fillStyle = g; ctx.fillRect(f.x - 16, 0, 32, canvas.height);
        ctx.restore();
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('lazer_charge', {
    c1: '#ff5577', c2: '#fecdd3', dark: '#22040c', slogan: 'Một vệt sáng chia đôi chân trời',
    sfx: [[0, 880, 'sine', 0.6, 0.08], [0, 1320, 'sine', 0.6, 0.05], [300, 110, 'sawtooth', 0.5, 0.16]],
    icon(g, mode) {
        if (mode === 'ult') { // mặt trời trên đường chân trời
            g.beginPath(); g.arc(0, 2, 7, Math.PI, 0); g.fill();
            g.fillRect(-12, 3, 24, 2.5);
            g.lineWidth = 1.8; for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 5; g.beginPath(); g.moveTo(Math.cos(a) * 9, 2 + Math.sin(a) * 9); g.lineTo(Math.cos(a) * 12, 2 + Math.sin(a) * 12); g.stroke(); }
            g.globalAlpha *= 0.6; g.fillRect(-9, 8, 18, 1.6);
        } else { // pin nạp khẩn
            EvoFx.roundRect(g, -6, -9, 12, 19, 2); g.lineWidth = 2.2; g.stroke(); g.fillRect(-3, -12, 6, 3);
            g.beginPath(); g.moveTo(1, -6); g.lineTo(-3, 1); g.lineTo(0, 1); g.lineTo(-1, 7); g.lineTo(3, 0); g.lineTo(0, 0); g.closePath(); g.fill();
        }
    },
});
