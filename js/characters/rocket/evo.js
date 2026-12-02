// ==========================================
// Pháo Tên Lửa (rocket) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐẦU DÒ LÁI TAY: giữ Bắn sau khi phóng -> lái tên lửa vừa phóng bằng ←/→ (xe đứng yên khi lái);
//   nhả là tên lửa bay thẳng tiếp. Full 1+3: tên lửa đang lái +50% dame.
// Evo 4 KÍCH NỔ TỪ XA (Skill, CD 6s): mọi tên lửa đang bay nổ ngay tại chỗ, bán kính ×1.3 (Full 3+4: tên lửa
//   đang lái ×1.6). Không có tên lửa thì không tốn CD.
// Nộ: +12 mỗi vụ nổ trúng địch. Tuyệt Kỹ TÊN LỬA LIÊN LỤC ĐỊA: phóng tên lửa khổng lồ khỏi màn, 2s lái điểm rơi
//   bằng ←/→ (vòng cảnh báo co dần, địch thấy), khoá đỏ 0.5s (Luật 11) rồi rơi: 3 dame ở tâm, giảm dần ra mép
//   (trần 60% Max HP). Full 2+4: tâm nổ để lại phóng xạ; 1234: tách 3 đầu đạn.
// ==========================================
const RK_STEER_AFTER = 8;
function rkRange(p) { return hasFullEvo(p, 'rocket') ? 140 : (p.hasUpgrade('evo_rocket_1') ? 100 : 60); }
function rkBoom(p, b, mult) {
    const x = b.x + b.w / 2, y = b.y + b.h / 2;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const color = p.hasUpgrade('evo_rocket_1') ? 'rgba(0, 255, 0,' : 'rgba(255, 100, 0,';
    explosions.push(new Explosion(x, y, rkRange(p) * mult, color, p.hasUpgrade('evo_rocket_2') ? 2 : 1, p));
    if (p.hasUpgrade('evo_rocket_1')) radiationZones.push(new RadiationZone(x, y));
    EvoA.fx(p, 'rkDet', 22, { x, y, r: rkRange(p) * mult, seed: (Math.random() * 999) | 0 });
}

EvoBodyKit.register('rocket', {
    // Hệ số lối ghép (docs/evo-pilot/rocket.md): Evo 1 (hạt nhân + phóng xạ) là nguồn sát thương chính
    balance: {
        '1+2': { hp: 0.5, damage: 0.6, taken: 1.8 },
        '1+3': { hp: 0.7, damage: 0.65, taken: 1.3 },
        '1+4': { hp: 0.45, damage: 0.6, taken: 1.7 },
        '2+3': { hp: 0.6, damage: 0.7, taken: 1.4 },
        '2+4': { hp: 0.65, damage: 0.75, taken: 1.3 },
        '1+2+3+4': { hp: 0.3, damage: 0.5, taken: 2 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { hold: 0, steer: false, ult: 0, tx: 0, budget: undefined, lastRage: -99 });
    },
    update(p, inp) {
        const d = p.evoPilot;
        if (d.ult > 0) {
            d.ult--;
            const age = 180 - d.ult;
            // 20..140: lái điểm rơi; 140..170: khoá
            if (age >= 20 && age < 140) {
                const mv = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
                d.tx = Math.max(20, Math.min(canvas.width - 20, d.tx + mv * 3.4));
            }
            return;
        }
        if (d.steer) {
            const b = p.bullets.find(x => x.rkSteer);
            if (!b || !inp.s) {
                if (b) { b.rkSteer = false; b.vx *= 0.3; }
                d.steer = false;
            } else {
                const mv = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
                b.vx = Math.max(-3.4, Math.min(3.4, b.vx * 0.9 + mv * 0.55));
                if (b.x < 0 || b.x + b.w > canvas.width) b.vx = -b.vx * 0.5;
                if (d.t % 3 === 0) EvoA.fx(p, 'rkTrail', 26, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
            }
        }
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (d.ult > 0) return true;
        if (!EvoBodyKit.has(p, 3)) return false;
        if (d.steer) return true;
        if (inp.s) {
            if (!d.fired) {
                // phóng ngay khi nhấn (như bản gốc), rồi đếm thời gian giữ để vào chế độ lái
                if (p.ammo > 0 && now - p.lastShot > 800) { p.fireBullet(1); p.ammo--; p.lastShot = now; d.fired = true; d.hold = 0; }
                return true;
            }
            d.hold++;
            if (d.hold === RK_STEER_AFTER) {
                const b = p.bullets.filter(x => x.isRocket && !x.rkSteered).pop();
                if (b) {
                    b.rkSteer = true; b.rkSteered = true; d.steer = true;
                    if (EvoBodyKit.combo(p, '1+3')) b.dmg *= 1.5;
                    EvoA.fx(p, 'rkLock', 20, {});
                }
            }
            return true;
        }
        d.hold = 0; d.fired = false;
        return true;
    },
    skill(p) {
        const list = p.bullets.filter(b => b.isRocket);
        if (!list.length) return false;
        for (const b of list) rkBoom(p, b, b.rkSteer && EvoBodyKit.combo(p, '3+4') ? 1.6 : 1.3);
        p.bullets = p.bullets.filter(b => !b.isRocket);
        p.evoPilot.steer = false;
        triggerScreenShake(5, 10);
        EvoA.sfx('playExplosion');
    },
    ultimate(p) {
        const d = p.evoPilot;
        if (d.steer) { const b = p.bullets.find(x => x.rkSteer); if (b) b.rkSteer = false; d.steer = false; }
        const e = EvoBodyKit.enemy(p);
        EvoA.budget(p, 0.6);
        d.ult = 180; d.tx = EvoA.cx(e);
        EvoA.fx(p, 'rkIcbm', 214, { seed: (Math.random() * 999) | 0, ox: EvoA.cx(p), oy: EvoA.cy(p), x: d.tx, y: EvoA.cy(e), multi: EvoBodyKit.combo(p, '1+2+3+4') });
        triggerScreenShake(4, 12);
        EvoA.sfx('playDash');
    },
    dealt(p) {
        const d = p.evoPilot;
        if (d.t - d.lastRage > 20) { d.lastRage = d.t; EvoSystem.gain(p, 'boom', 12); }
    },
    bot(p, e, aligned, inp) {
        const d = p.evoPilot;
        if (d.ult > 0) {
            const dx = EvoA.cx(e) - d.tx;
            inp.l = dx < -4; inp.r = dx > 4; inp.s = false;
            return;
        }
        if (!EvoBodyKit.has(p, 3)) return;
        if (d.steer) {
            const b = p.bullets.find(x => x.rkSteer);
            if (b) { const dx = EvoA.cx(e) - (b.x + b.w / 2); inp.l = dx < -6; inp.r = dx > 6; inp.s = true; }
        } else if (d.fired && d.hold < RK_STEER_AFTER + 1) inp.s = true;
    },
    botSkill(p, e) {
        return p.bullets.some(b => b.isRocket && Math.abs(b.x + b.w / 2 - EvoA.cx(e)) < rkRange(p) * 1.1 && Math.abs(b.y - EvoA.cy(e)) < rkRange(p) * 1.1);
    },
});
(function () {
    if (!FEATURE_EVO34) return;
    EvoA.hook('rocket', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && (d.steer || d.ult > 0)) return 0;
        return orig ? orig.call(this, s) : s;
    });
    // Tên lửa đang lái: vòng khoá đỏ quanh đầu đạn + dây dẫn
    EvoA.hook('rocket', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || !d.steer) return;
        const b = this.bullets.find(x => x.rkSteer);
        if (!b) return;
        const x = b.x + b.w / 2, y = b.y + b.h / 2, t = Date.now() / 1000;
        ctx.save();
        ctx.strokeStyle = 'rgba(248,113,113,0.5)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(EvoA.cx(this), EvoA.muzzle(this)); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.translate(x, y); ctx.rotate(t * 3);
        ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; EvoA.glow('#ef4444', 10);
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.arc(0, 0, 13, -0.4, 0.4); ctx.stroke(); }
        ctx.restore();
        ctx.save(); ctx.fillStyle = '#fecaca'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center';
        if (typeof drawWorldText === 'function') drawWorldText(ctx, '◀ LÁI ▶', EvoA.cx(this), this.id === 1 ? this.y + this.h + 12 : this.y - 6);
        ctx.restore();
    });
})();

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.rkTrail = {
    draw(f) {
        const k = 1 - f.life / f.maxLife;
        ctx.save();
        ctx.fillStyle = `rgba(226,232,240,${0.35 * (1 - k)})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, 3 + k * 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    },
};
EvoBodyKit.effects.rkLock = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
        EvoA.ring(EvoA.cx(p), EvoA.cy(p), 10 + k * 24, '#f87171', 2, 1 - k, 10);
    },
};
EvoBodyKit.effects.rkDet = {
    draw(f) {
        const age = f.maxLife - f.life, k = age / f.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.ring(f.x, f.y, f.r * (0.4 + 0.6 * k), '#fdba74', 4 * (1 - k) + 1, 1 - k, 16);
        EvoA.burst({ seed: f.seed, x: f.x, y: f.y, age, life: f.maxLife, n: 14, speed: 6, color: '#fed7aa', size: 1.6, streak: 2.4 });
        ctx.restore();
    },
};
// Tuyệt Kỹ TÊN LỬA LIÊN LỤC ĐỊA
function rkIcbmImpact(f, p) {
    const e = EvoBodyKit.enemy(p), heads = f.multi ? [[0, 110, 3], [-82, 62, 1], [82, 62, 1]] : [[0, 110, 3]];
    let total = 0;
    for (const [ox, R, dmg] of heads) {
        const x = Math.max(10, Math.min(canvas.width - 10, f.x + ox));
        explosions.push(new Explosion(x, f.y, R, 'rgba(255, 140, 40,', 0, p));
        const dist = Math.abs(EvoA.cx(e) - x);
        if (e.hp > 0 && dist < R + e.w / 2 && total < 3.2) {
            const a = Math.max(1, dmg * (1 - Math.max(0, dist - e.w / 2) / R));
            total += EvoA.hit(p, e, dmg > 1 ? a : dmg);
        }
        if (EvoBodyKit.combo(p, '2+4')) radiationZones.push(new RadiationZone(x, f.y));
    }
    triggerScreenShake(12, 22);
    EvoA.sfx('playExplosion');
}
EvoBodyKit.effects.rkIcbm = {
    update(f, p) {
        const age = f.maxLife - f.life, d = p.evoPilot;
        if (age < 170) f.x = d.tx;
        if (age === 170) rkIcbmImpact(f, p);
    },
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 30);
        const W = canvas.width;
        ctx.save();
        EvoA.dim((age < 170 ? 0.45 : 0.25) * a, '10,8,4');
        EvoA.edge(p.id, '255,140,40', 0.45 * a, 100);
        // cột khói trắng thẳng đứng tại bệ phóng
        if (age < 120) {
            const k = Math.min(1, age / 20), fade = 1 - Math.max(0, (age - 40) / 80);
            const g = ctx.createRadialGradient(f.ox, f.oy, 4, f.ox, f.oy, 46 * k + 10);
            g.addColorStop(0, `rgba(241,245,249,${0.7 * fade})`); g.addColorStop(1, 'rgba(241,245,249,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.ox, f.oy, 46 * k + 10, 0, Math.PI * 2); ctx.fill();
            EvoA.burst({ seed: f.seed, x: f.ox, y: f.oy, age: Math.min(age, 40), life: 60, n: 18, speed: 3, color: '#e2e8f0', size: 4, drag: 0.92 });
        }
        if (age >= 20 && age < 176) {
            const locked = age >= 140, k = locked ? (age - 140) / 30 : (age - 20) / 120;
            const R = locked ? 110 : 150 - 40 * k;
            const heads = f.multi ? [[0, R], [-82, R * 0.56], [82, R * 0.56]] : [[0, R]];
            for (const [ox, r] of heads) {
                const x = Math.max(10, Math.min(W - 10, f.x + ox));
                EvoA.warnCircle(x, f.y, r, locked ? k : k * 0.6, locked, '#fb923c', age);
            }
            // bóng tên lửa đang rơi phủ dần
            ctx.fillStyle = `rgba(0,0,0,${0.12 + 0.25 * Math.min(1, (age - 20) / 150)})`;
            ctx.beginPath(); ctx.ellipse(f.x, f.y, 20 + 40 * Math.min(1, (age - 20) / 150), 10 + 18 * Math.min(1, (age - 20) / 150), 0, 0, Math.PI * 2); ctx.fill();
            // còi đếm ngược
            ctx.font = "bold 13px 'Orbitron', Arial"; ctx.textAlign = 'center';
            ctx.fillStyle = locked ? '#fecaca' : '#fed7aa';
            if (typeof drawWorldText === 'function') drawWorldText(ctx, locked ? '☢ KHOÁ MỤC TIÊU' : `☢ ${((170 - age) / 60).toFixed(1)}s`, f.x, f.y + (p.id === 1 ? 70 : -60) * (f.y < canvas.height / 2 ? 1 : -1));
        }
        if (age >= 170) {
            const t = age - 170, k = t / (f.maxLife - 170);
            if (t < 5) { ctx.fillStyle = `rgba(255,247,237,${0.55 * (1 - t / 5)})`; ctx.fillRect(0, 0, W, canvas.height); }
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(f.x, f.y, 140 * (0.6 + 0.4 * k), '255,150,50', 0.9 * (1 - k));
            EvoA.bloom(f.x, f.y, 60 * (1 - k), '255,250,220', 1 - k);
            EvoA.ring(f.x, f.y, 20 + t * 9, '#fed7aa', 6 * (1 - k) + 1, 1 - k, 20);
            EvoA.ring(f.x, f.y, 10 + t * 5, '#ffffff', 3 * (1 - k), 1 - k, 10);
            EvoA.burst({ seed: f.seed + 3, x: f.x, y: f.y, age: t, life: f.maxLife - 170, n: 30, speed: 8, color: '#fdba74', size: 2.4, streak: 2.2 });
            EvoA.burst({ seed: f.seed + 9, x: f.x, y: f.y, age: t, life: f.maxLife - 170, n: 16, speed: 4, color: '#78716c', size: 5, drag: 0.86 });
        }
        ctx.restore();
    },
    // Tên lửa khổng lồ: bay lên khỏi bệ (to dần, mờ đi) rồi lao xuống điểm rơi (nhỏ dần đúng cỡ)
    over(f) {
        const age = f.maxLife - f.life;
        const drawMissile = (x, y, s, rot, alpha) => {
            ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
            // lửa đuôi
            ctx.globalCompositeOperation = 'lighter';
            const fg = ctx.createRadialGradient(0, 22, 1, 0, 26, 16); fg.addColorStop(0, 'rgba(255,240,200,0.95)'); fg.addColorStop(1, 'rgba(255,100,20,0)');
            ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(0, 28, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            const g = ctx.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, '#64748b'); g.addColorStop(0.5, '#f1f5f9'); g.addColorStop(1, '#475569');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(8, -16, 7, -6); ctx.lineTo(7, 18); ctx.lineTo(-7, 18); ctx.lineTo(-7, -6); ctx.quadraticCurveTo(-8, -16, 0, -26); ctx.fill();
            ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(6, -19, 6.5, -14); ctx.lineTo(-6.5, -14); ctx.quadraticCurveTo(-6, -19, 0, -26); ctx.fill();
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(-13, 20); ctx.lineTo(-7, 18); ctx.fill();
            ctx.beginPath(); ctx.moveTo(7, 10); ctx.lineTo(13, 20); ctx.lineTo(7, 18); ctx.fill();
            ctx.fillStyle = '#facc15'; ctx.font = 'bold 8px Arial'; ctx.textAlign = 'center'; ctx.fillText('☢', 0, 4);
            ctx.restore();
        };
        const p = f.side === 1 ? p1 : p2, dir = EvoBodyKit.dir(p);
        if (age < 26) {
            const k = age / 26;
            drawMissile(f.ox, f.oy + dir * k * 40, 1 + k * 2.4, dir > 0 ? Math.PI : 0, 1 - k * k);
        }
        if (age >= 150 && age < 171) {
            const k = (age - 150) / 20;
            drawMissile(f.x, f.y - 8 * (1 - k), 3.2 - 2.2 * k, Math.PI, Math.min(1, k * 2));
        }
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('rocket', {
    c1: '#f87171', c2: '#fdba74', dark: '#1f0707', slogan: 'Từ bên kia lục địa — một cú là đủ',
    sfx: [[0, 220, 'sawtooth', 0.9, 0.1], [0, 330, 'triangle', 0.9, 0.06], [600, 60, 'sawtooth', 0.6, 0.2]],
    icon(g, mode) {
        if (mode === 'ult') { // tên lửa liên lục địa
            g.save(); g.rotate(0.6);
            g.beginPath(); g.moveTo(0, -13); g.quadraticCurveTo(5, -7, 4, 6); g.lineTo(-4, 6); g.quadraticCurveTo(-5, -7, 0, -13); g.fill();
            g.beginPath(); g.moveTo(-4, 1); g.lineTo(-8, 8); g.lineTo(-4, 6); g.moveTo(4, 1); g.lineTo(8, 8); g.lineTo(4, 6); g.fill();
            g.globalAlpha *= 0.7; g.beginPath(); g.moveTo(-3, 8); g.lineTo(0, 13); g.lineTo(3, 8); g.fill(); g.restore();
        } else { // nút kích nổ
            g.lineWidth = 2.2; g.beginPath(); g.arc(0, 2, 9, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(0, 2, 5, 0, Math.PI * 2); g.fill();
            g.lineWidth = 1.8; for (const a of [-2.2, -1.57, -0.9]) { g.beginPath(); g.moveTo(Math.cos(a) * 11, 2 + Math.sin(a) * 11); g.lineTo(Math.cos(a) * 14, 2 + Math.sin(a) * 14); g.stroke(); }
        }
    },
});
