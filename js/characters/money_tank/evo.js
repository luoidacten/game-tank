// ==========================================
// Xe Tiền (money_tank) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 BẮN BẰNG VÀNG: giữ 0.5s bật/tắt đạn vàng (mỗi phát tốn $1, +40% dame, phá xe tiền rơi gấp đôi).
// Evo 4 MUA CHUỘC (Skill, CD 16s): tiêu $30 -> mọi đạn địch ở nửa sân mình hoá đồng xu bay về xe ($1/viên).
// Nộ: +1/$ tiêu, +0.5/$ nhặt (tối đa 12/lần), +1.5/dame gây. Tuyệt Kỹ THU MUA THÙ ĐỊCH:
//   4s trời trút bao tiền xuống làn địch (vòng cảnh báo 0.8s), mỗi bao 1 dame + cướp $5 (trần 60% Max HP địch).
// Trạng thái: p.evoPilot (số/chuỗi thuần) + EvoPilotFx (kind mt*) -> đồng bộ online.
// ==========================================
const MT_GOLD_HOLD = 30;
function mtGoldCost(p) { return EvoBodyKit.combo(p, '1+3') ? 0.5 : 1; }

EvoBodyKit.register('money_tank', {
    // Hệ số lối ghép (đo ở Cấp 1, xem docs/evo-pilot/money_tank.md)
    balance: {
        '1+2': { taken: 1.25 },
        '1+3': { damage: 0.8, taken: 1.3 },
        '1+4': { hp: 0.5, damage: 0.7, taken: 1.5 },
        '2+3': { hp: 1.9 },
        '2+4': { hp: 2.35 },
        '3+4': { hp: 1.9 },
        '1+2+3+4': { hp: 0.4, damage: 0.55, taken: 1.6 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { gold: false, hold: 0, coinPrev: EvoA.coins(p), goldDebt: 0, budget: undefined });
    },
    update(p) {
        const d = p.evoPilot, c = EvoA.coins(p), delta = c - d.coinPrev;
        // Nộ chữ ký: tiền ra/vào trong trận
        if (delta < 0) EvoSystem.gain(p, 'spend', Math.min(12, -delta));
        else if (delta > 0) EvoSystem.gain(p, 'loot', Math.min(12, delta * 0.5));
        d.coinPrev = c;
    },
    shoot(p, inp, now) {
        if (!EvoBodyKit.has(p, 3)) return false;
        const d = p.evoPilot;
        if (inp.s) {
            d.hold++;
            if (d.hold === MT_GOLD_HOLD) {
                const want = !d.gold;
                if (want && EvoA.coins(p) < Math.ceil(mtGoldCost(p))) {
                    addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'KHÔNG ĐỦ $', '#fca5a5', 12);
                } else {
                    d.gold = want;
                    EvoA.fx(p, 'mtToggle', 30, { on: want, seed: (Math.random() * 999) | 0 });
                    addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, want ? 'ĐẠN VÀNG: BẬT 💰' : 'ĐẠN VÀNG: TẮT', want ? '#ffd700' : '#cbd5e1', 12);
                    EvoA.sfx(want ? 'playCoin' : 'playClick');
                }
            }
            return true;
        }
        if (d.hold > 0) {
            const tap = d.hold < MT_GOLD_HOLD;
            d.hold = 0;
            if (tap && p.ammo > 0 && now - p.lastShot > 500) {
                const cost = mtGoldCost(p);
                const gold = d.gold && EvoA.coins(p) >= Math.ceil(d.goldDebt + cost);
                if (d.gold && !gold) {
                    d.gold = false;
                    addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'HẾT VÀNG', '#fca5a5', 12);
                }
                p.fireBullet(gold ? 1.4 : 1);
                if (gold) {
                    d.goldDebt += cost;
                    const pay = Math.floor(d.goldDebt);
                    if (pay > 0) { EvoA.addCoins(p, -pay); d.goldDebt -= pay; d.coinPrev -= pay; EvoSystem.gain(p, 'spend', pay); }
                    const b = p.bullets[p.bullets.length - 1];
                    if (b) { b.hook = 'mtGold'; b.mtSeed = (Math.random() * 999) | 0; b.w = Math.max(b.w, 9); b.h = Math.max(b.h, 9); }
                }
                p.ammo--; p.lastShot = now;
            }
        }
        return true;
    },
    skill(p) {
        const free = EvoBodyKit.combo(p, '2+4') && EvoA.coins(p) >= 300;
        if (!free && EvoA.coins(p) < 30) {
            addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'CẦN $30', '#fca5a5', 12);
            return false;
        }
        if (!free) { EvoA.addCoins(p, -30); }
        const e = EvoA.enemy(p), H = canvas.height;
        let n = 0;
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            const by = b.y + (b.h || 0) / 2;
            if (b.isRaycast || !(p.id === 1 ? by > H / 2 : by < H / 2)) continue;
            e.bullets.splice(i, 1);
            if (n < 24) EvoA.fx(p, 'mtCoin', 26 + (n % 7) * 3, { x: b.x + (b.w || 0) / 2, y: by, sx: b.x + (b.w || 0) / 2, sy: by, seed: n * 37 + 11, pay: 1 });
            else EvoA.addCoins(p, 1);
            n++;
        }
        EvoA.fx(p, 'mtBribe', 40, { seed: (Math.random() * 999) | 0, n, free });
        addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 18 : p.y + p.h + 22, free ? 'MUA CHUỘC (MIỄN PHÍ)' : `MUA CHUỘC −$30`, '#ffd700', 13);
        triggerScreenShake(3, 8);
        EvoA.sfx('playCoin');
    },
    ultimate(p) {
        EvoA.budget(p, 0.6);
        EvoA.fx(p, 'mtUlt', 250, { seed: (Math.random() * 999) | 0, drops: 0 });
        triggerScreenShake(5, 14);
        EvoA.sfx('playPowerup');
        if (EvoBodyKit.combo(p, '1+2+3+4')) { p.mtQueue = (p.mtQueue || 0) + 3; p.mtQueueT = 20; }
    },
    dealt(p, e, lost) { if (lost > 0) EvoSystem.gain(p, 'dealt', Math.min(6, lost * 1.5)); },
    bot(p, e, aligned, inp) {
        if (!EvoBodyKit.has(p, 3)) return;
        const d = p.evoPilot, c = EvoA.coins(p);
        const want = d.gold ? c >= 12 : c >= 60;
        // Đang giữ để đổi chế độ / cần đổi -> giữ đủ 0.5s; còn lại nhấp khi thẳng hàng
        if ((d.gold !== want && d.hold < MT_GOLD_HOLD + 2) || (d.hold > 0 && d.hold < MT_GOLD_HOLD + 2 && d.hold >= 3)) inp.s = true;
        else inp.s = d.hold > 0 ? false : (aligned && !(p.ammo <= 0));
        if (d.hold >= MT_GOLD_HOLD + 2) inp.s = false;
    },
    botSkill(p, e) {
        const H = canvas.height;
        return EvoA.coins(p) >= 30 && e.bullets.filter(b => (p.id === 1 ? b.y > H / 2 : b.y < H / 2)).length >= 2;
    },
});
// Đạn vàng: phá xe tiền -> thêm phần tiền như vậy nữa; Full Evo 3+4: trúng địch +4 Nộ
BulletHooks.register('mtGold', {
    hit(b, p, e) {
        if (!e || !p) return;
        spawnSparkParticles(b.x + b.w / 2, b.y + b.h / 2, '#ffd700', 8);
        if (EvoBodyKit.combo(p, '3+4')) EvoSystem.gain(p, 'gold', 4);
    },
    obstacle(b, p, t, kind) {
        if (kind === 'truck' && t && t.hp <= 0 && !t.mtGoldPaid) {
            t.mtGoldPaid = true;
            EvoA.addCoins(p, 60);
            addFloatingText(t.x + t.w / 2, t.y - 20, '+60$ VÀNG', '#ffd700', 13);
        }
    },
    draw(b) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2, t = (typeof gameState !== 'undefined' ? (Date.now() / 60) : 0) + (b.mtSeed || 0);
        const r = Math.max(4.5, b.w / 2 + 1), sq = Math.abs(Math.cos(t * 0.5));
        ctx.save();
        // vệt vàng
        const vy = b.vy || 0, L = 22;
        const g = ctx.createLinearGradient(x, y, x - (b.vx || 0) * 3, y - Math.sign(vy) * L);
        g.addColorStop(0, 'rgba(255,215,0,0.75)'); g.addColorStop(1, 'rgba(255,170,0,0)');
        ctx.strokeStyle = g; ctx.lineWidth = r * 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (b.vx || 0) * 3, y - Math.sign(vy) * L); ctx.stroke();
        // đồng xu xoay
        EvoA.glow('#facc15', 12);
        const cg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        cg.addColorStop(0, '#fff7c2'); cg.addColorStop(0.5, '#facc15'); cg.addColorStop(1, '#a16207');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(x, y, r * (0.35 + 0.65 * sq), r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 1.2; ctx.stroke();
        if (sq > 0.5) { ctx.fillStyle = '#7c4a03'; ctx.font = `bold ${Math.round(r * 1.3)}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', x, y + 0.5); }
        ctx.restore();
    },
});

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.mtToggle = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life;
        ctx.save();
        EvoA.ring(EvoA.cx(p), EvoA.cy(p), 14 + age * 1.6, f.on ? '#ffd700' : '#94a3b8', 3, 1 - age / f.maxLife, 14);
        EvoA.burst({ seed: f.seed, x: EvoA.cx(p), y: EvoA.cy(p), age, life: f.maxLife, n: 14, speed: 3.2, color: f.on ? '#fde047' : '#cbd5e1', size: 2 });
        ctx.restore();
    },
};
// Đồng xu bay về xe (Mua Chuộc)
EvoBodyKit.effects.mtCoin = {
    update(f, p) {
        const k = 1 - f.life / f.maxLife, tx = EvoA.cx(p), ty = EvoA.cy(p);
        // cung bay: nhô lên rồi rơi vào xe
        const e = k * k * (3 - 2 * k);
        f.x = f.sx + (tx - f.sx) * e + Math.sin(k * Math.PI) * (EvoA.R(f.seed, 1) - 0.5) * 80;
        f.y = f.sy + (ty - f.sy) * e - Math.sin(k * Math.PI) * 30 * EvoA.dir(p) * -1;
        if (f.life === 1 && f.pay) {
            EvoA.addCoins(p, f.pay);
            spawnSparkParticles(tx, ty, '#ffd700', 3);
        }
    },
    draw(f) {
        const k = 1 - f.life / f.maxLife, r = 5.5;
        ctx.save();
        EvoA.glow('#facc15', 10);
        const sq = Math.abs(Math.cos(k * 14 + f.seed));
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.ellipse(f.x, f.y, r * (0.3 + 0.7 * sq), r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
    },
};
// Sóng mua chuộc: vòng vàng quét nửa sân mình
EvoBodyKit.effects.mtBribe = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife;
        const W = canvas.width, H = canvas.height, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        // phủ vàng nửa sân mình
        ctx.globalAlpha = 0.22 * (1 - k);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(0, p.id === 1 ? H / 2 : 0, W, H / 2);
        ctx.globalAlpha = 1;
        const R = 30 + k * Math.max(W, H / 2) * 1.1;
        EvoA.ring(x, y, R, '#ffd700', 6 * (1 - k) + 1, 1 - k, 18);
        EvoA.ring(x, y, R * 0.8, '#fff7c2', 2, (1 - k) * 0.7, 6);
        EvoA.edge(p.id, '255,200,40', 0.45 * (1 - k), 70);
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 22, speed: 5, color: '#fde047', size: 2.4, streak: 2.5 });
        ctx.restore();
    },
};
// Tuyệt Kỹ: THU MUA THÙ ĐỊCH
EvoBodyKit.effects.mtUlt = {
    update(f, p) {
        const age = f.maxLife - f.life, e = EvoBodyKit.enemy(p);
        if (age >= 14 && age <= 220 && (age - 14) % 23 === 0 && e.hp > 0) {
            const i = f.drops++;
            const ex = e.x + e.w / 2 + (EvoA.R(f.seed, i) - 0.5) * 110 + (e._vx || 0) * 20;
            const x = Math.max(16, Math.min(canvas.width - 16, ex));
            EvoA.fx(p, 'mtDrop', 66, { x, y: e.y + e.h / 2, seed: f.seed + i * 13, truck: i % 3 === 2 });
        }
    },
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24);
        const e = EvoBodyKit.enemy(p), W = canvas.width;
        ctx.save();
        EvoA.dim(0.42 * a, '40,24,0');
        // màn vàng rực ở làn địch
        const ly = e.y + e.h / 2, g = ctx.createLinearGradient(0, ly - 90, 0, ly + 90);
        g.addColorStop(0, 'rgba(255,200,40,0)'); g.addColorStop(0.5, `rgba(255,200,40,${0.2 * a})`); g.addColorStop(1, 'rgba(255,200,40,0)');
        ctx.fillStyle = g; ctx.fillRect(0, ly - 90, W, 180);
        // mưa tiền lấp lánh (tất định theo seed)
        const n = Math.round(28 * EvoA.pm());
        for (let i = 0; i < n; i++) {
            const sx = EvoA.R(f.seed, i) * W, sp = 2 + EvoA.R(f.seed, i + 50) * 3;
            const yy = ((age * sp + EvoA.R(f.seed, i + 90) * 700) % (canvas.height + 40)) - 20;
            const sq = Math.abs(Math.cos(age * 0.15 + i));
            ctx.globalAlpha = 0.5 * a;
            ctx.fillStyle = i % 4 === 0 ? '#86efac' : '#facc15';
            if (i % 4 === 0) ctx.fillRect(sx - 5, yy - 2.5, 10, 5); // tờ tiền
            else { ctx.beginPath(); ctx.ellipse(sx, yy, 3.2 * (0.3 + 0.7 * sq), 3.2, 0, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.globalAlpha = 1;
        EvoA.edge(p.id, '255,190,30', 0.5 * a, 110);
        ctx.restore();
    },
    // ký hiệu $ xoay lớn trên xe + tia hào quang (vẽ trên xe)
    over(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 24);
        const x = EvoA.cx(p), y = EvoA.cy(p) + EvoA.dir(p) * 58, pop = age < 14 ? 0.6 + 0.4 * Math.sin(age / 14 * Math.PI / 2) * 1.15 : 1;
        // dây năng lượng nối xe với ký hiệu
        ctx.strokeStyle = `rgba(255,215,0,${0.5 * a})`; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -age;
        ctx.beginPath(); ctx.moveTo(EvoA.cx(p), EvoA.cy(p)); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) {
            const ang = i / 12 * Math.PI * 2 + age * 0.02;
            ctx.strokeStyle = i % 2 ? 'rgba(255,215,0,0.35)' : 'rgba(255,245,200,0.25)';
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * 22, y + Math.sin(ang) * 22); ctx.lineTo(x + Math.cos(ang) * 70 * pop, y + Math.sin(ang) * 70 * pop); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        EvoA.bloom(x, y, 48 * pop, '255,210,60', 0.55 * a);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(Math.cos(age * 0.12) * pop, pop);
        EvoA.glow('#fbbf24', 18);
        ctx.fillStyle = '#fff3b0'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
        ctx.font = '900 40px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeText('$', 0, 2); ctx.fillText('$', 0, 2);
        ctx.restore();
    },
};
// Một bao tiền rơi: 48 tick cảnh báo rồi đáp
EvoBodyKit.effects.mtDrop = {
    update(f, p) {
        const age = f.maxLife - f.life;
        if (age === 48) {
            const e = EvoBodyKit.enemy(p);
            triggerScreenShake(3, 6);
            EvoA.sfx('playCoin');
            if (e.hp > 0 && Math.abs(e.x + e.w / 2 - f.x) < 24 + e.w / 2) {
                const d = EvoA.hit(p, e, 1);
                const steal = Math.min(5, Math.max(0, EvoA.coins(e)));
                if (steal > 0) { EvoA.addCoins(e, -steal); EvoA.addCoins(p, steal); }
                addFloatingText(f.x, f.y - 22, steal > 0 ? `CƯỚP $${steal}` : (d > 0 ? 'TRÚNG!' : '$$$'), '#ffd700', 13);
                spawnSparkParticles(f.x, f.y, '#ffd700', 10);
            }
        }
    },
    draw(f) {
        const age = f.maxLife - f.life, R = 26;
        ctx.save();
        if (age < 48) {
            const k = age / 48;
            // cột sáng vàng từ trời đánh dấu điểm rơi
            const pg = ctx.createLinearGradient(0, f.y - 260, 0, f.y);
            pg.addColorStop(0, 'rgba(255,215,0,0)'); pg.addColorStop(1, `rgba(255,215,0,${0.1 + 0.18 * k})`);
            ctx.fillStyle = pg; ctx.fillRect(f.x - R * 0.7, f.y - 260, R * 1.4, 260);
            EvoA.warnCircle(f.x, f.y, R, k, k > 0.62, '#fbbf24', age);
            // bóng đổ lớn dần
            ctx.fillStyle = `rgba(0,0,0,${0.15 + 0.3 * k})`;
            ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, R * 0.5 * (0.4 + k), R * 0.22 * (0.4 + k), 0, 0, Math.PI * 2); ctx.fill();
            // bao tiền rơi từ trời xuống (nhìn từ trên: gần camera thì to, chạm đất thì đúng cỡ)
            const fall = 1 - k * k, s = 1.05 + fall * 1.4, by = f.y - 6 + (canvas.height / 2 - f.y) * 0.18 * fall;
            ctx.globalAlpha = Math.min(1, 0.25 + k * 1.2);
            ctx.translate(f.x, by); ctx.scale(s, s); ctx.rotate(Math.sin(age * 0.3) * 0.2);
            EvoA.glow('#fbbf24', 10);
            if (f.truck) {
                const g = ctx.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#a16207'); g.addColorStop(0.5, '#fde047'); g.addColorStop(1, '#a16207');
                ctx.fillStyle = g; TA.rr(-11, -16, 22, 32, 4); ctx.fill();
                ctx.fillStyle = '#7c2d12'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 1);
            } else {
                const g = ctx.createRadialGradient(-4, -2, 2, 0, 2, 16); g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#b45309');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-16, 2, -12, 12); ctx.quadraticCurveTo(0, 18, 12, 12); ctx.quadraticCurveTo(16, 2, 6, -12); ctx.closePath(); ctx.fill();
                ctx.shadowBlur = 0; ctx.fillStyle = '#78350f'; ctx.fillRect(-7, -14, 14, 4);
                ctx.fillStyle = '#78350f'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 3);
            }
        } else {
            const t = age - 48, k = t / (f.maxLife - 48);
            EvoA.bloom(f.x, f.y, 40 * (1 - k * 0.3), '255,214,80', 0.8 * (1 - k));
            EvoA.ring(f.x, f.y, 10 + t * 3.2, '#fde047', 4 * (1 - k) + 1, 1 - k, 14);
            EvoA.burst({ seed: f.seed, x: f.x, y: f.y, age: t, life: f.maxLife - 48, n: 16, speed: 4.5, color: '#facc15', size: 2.6, grav: 0.12 });
            EvoA.burst({ seed: f.seed + 7, x: f.x, y: f.y, age: t, life: f.maxLife - 48, n: 10, speed: 6, color: '#fff7c2', size: 1.6, streak: 2, spread: 1.6, angle: -Math.PI / 2 });
        }
        ctx.restore();
    },
};

// Hào quang chế độ đạn vàng: 6 đồng xu xoay quanh xe
(function () {
    if (!FEATURE_EVO34) return;
    EvoA.hook('money_tank', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || !d.gold || this.hp <= 0) return;
        const t = Date.now() / 1000, x = EvoA.cx(this), y = EvoA.cy(this), R = this.w * 0.85;
        ctx.save();
        EvoA.bloom(x, y, R * 1.25, '255,205,60', 0.22);
        for (let i = 0; i < 6; i++) {
            const a = t * 2.2 + i * Math.PI / 3, cx = x + Math.cos(a) * R, cy = y + Math.sin(a) * R * 0.75;
            const sq = Math.abs(Math.cos(t * 6 + i));
            ctx.fillStyle = '#facc15'; EvoA.glow('#facc15', 8);
            ctx.beginPath(); ctx.ellipse(cx, cy, 3.2 * (0.35 + 0.65 * sq), 3.2, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    });
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('money_tank', {
    c1: '#facc15', c2: '#22c55e', dark: '#1a1503', slogan: 'Tiền nói thay đạn — cả sân là của ta',
    sfx: [[0, 1568, 'square', 0.08, 0.06], [70, 2093, 'square', 0.1, 0.06], [140, 2637, 'sine', 0.2, 0.07]],
    icon(g, mode) {
        if (mode === 'ult') { // bao tiền
            g.beginPath(); g.moveTo(-4, -9); g.lineTo(4, -9); g.lineTo(2, -5); g.bezierCurveTo(12, -1, 12, 11, 0, 11); g.bezierCurveTo(-12, 11, -12, -1, -2, -5); g.closePath(); g.fill();
            g.save(); g.fillStyle = '#1a1503'; g.font = '900 11px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 3); g.restore();
            g.lineWidth = 2; g.beginPath(); g.moveTo(-5, -7); g.lineTo(5, -7); g.stroke();
        } else { // đồng xu
            g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.stroke();
            g.font = '900 14px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 1);
        }
    },
});
