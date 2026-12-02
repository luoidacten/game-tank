// ==========================================
// Tiểu Liên (smg) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 THAY BĂNG CHIẾN THUẬT: nhấp đúp để thay băng sớm; thay khi còn ≤3 viên = "ĐÚNG LÚC" -> băng mới có
//   6 viên đầu đạn nổ nhỏ (Full 2+3: 10), +10 Nộ (Full 1+3: +20% tốc bắn 3s; 3+4: Skill hồi nhanh 2s).
// Evo 4 NÉM BĂNG RỖNG (Skill, CD 9s): ném băng đang dùng như lựu đạn về cột địch (vòng cảnh báo khi bay 0.6s):
//   1.2 dame + choáng 0.4s, và nạp đầy băng tức thì.
// Nộ: +1 mỗi 3 viên trúng, +10 mỗi lần thay đúng lúc. Tuyệt Kỹ SẤY KHÔNG NGHỈ: 5s băng vô hạn, không lắc, tốc bắn
//   tăng dần tới x2.5, đạn xuyên; tổng sát thương ≤ 60% Max HP địch (cap). 1234: kết thúc tự ném 3 băng rỗng.
// ==========================================
const SMG_DTAP = 10, SMG_TAP = 6;
function smgThrow(p, x, delay = 0) {
    const e = EvoBodyKit.enemy(p);
    EvoA.fx(p, 'smgMag', 36 + delay, { sx: EvoA.cx(p), sy: EvoA.cy(p), x, y: EvoA.cy(e), delay, seed: (Math.random() * 999) | 0 });
}

EvoBodyKit.register('smg', {
    // Hệ số lối ghép (docs/evo-pilot/smg.md)
    balance: {
        '1+3': { hp: 1.1 },
        '1+4': { hp: 0.6, damage: 0.8 },
        '2+3': { hp: 1.6 },
        '3+4': { hp: 1.2 },
        '2+4': { hp: 0.8, damage: 0.85 },
        '1+2+3+4': { hp: 0.4, damage: 0.5, taken: 1.6 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { lastTap: -99, down: 0, tips: 0, rapid: 0, hits: 0, ult: 0, ramp: 0, budget: undefined });
    },
    update(p) {
        const d = p.evoPilot;
        if (d.rapid > 0) d.rapid--;
        if (d.ult > 0) {
            d.ult--;
            d.ramp = Math.min(1, d.ramp + 1 / 120);
            p.ammo = p.maxAmmo; p.smgReloading = false;
            if (d.ult === 0) {
                if (EvoBodyKit.combo(p, '1+2+3+4')) { const ex = EvoA.cx(EvoBodyKit.enemy(p)); smgThrow(p, ex - 55, 0); smgThrow(p, ex, 8); smgThrow(p, ex + 55, 16); }
            }
        }
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (d.ult > 0) {
            // băng vô hạn, không lắc, tốc bắn 100ms -> 40ms
            const cd = 100 - 60 * d.ramp;
            if (inp.s && now - p.lastShot > cd) {
                p.smgSprayCount = 0;
                p.fireBullet(1);
                const b = p.bullets[p.bullets.length - 1];
                if (b) { b.vx = 0; b.isPiercing = true; b.smgUlt = true; }
                p.lastShot = now;
                EvoA.fx(p, 'smgCase', 40, { seed: (Math.random() * 999) | 0 });
            }
            return true;
        }
        if (!EvoBodyKit.has(p, 3)) return false;
        const press = inp.s && !d.wasS, release = !inp.s && d.wasS;
        d.wasS = !!inp.s;
        if (inp.s) d.down = (d.down || 0) + 1;
        if (release) { if (d.down > SMG_TAP) d.lastTap = -99; else d.lastTap = d.t; d.down = 0; }
        if (press) {
            if (d.t - (d.lastTap ?? -99) <= SMG_DTAP && !p.smgReloading && p.ammo < p.maxAmmo) {
                const perfect = p.ammo <= 3;
                smgStartReload(p);
                if (perfect) {
                    d.tips = EvoBodyKit.combo(p, '2+3') ? 10 : 6;
                    EvoSystem.gain(p, 'perfect', 10);
                    if (EvoBodyKit.combo(p, '1+3')) d.rapid = 180;
                    if (EvoBodyKit.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 120);
                    EvoA.fx(p, 'smgPerfect', 30, { seed: (Math.random() * 999) | 0 });
                    addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 18 : p.y + p.h + 22, 'THAY BĂNG ĐÚNG LÚC!', '#fbbf24', 12);
                    EvoA.sfx('playPowerup');
                }
                d.lastTap = -99;
                return true;
            }
        }
        return false;
    },
    skill(p) {
        const e = EvoBodyKit.enemy(p);
        smgThrow(p, EvoA.cx(e), 0);
        p.ammo = p.maxAmmo; p.smgReloading = false; p.smgMagShots = 0;
        addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 18 : p.y + p.h + 22, 'NẠP ĐẦY!', '#7CFC00', 11);
        EvoA.sfx('playClick');
    },
    ultimate(p) {
        const d = p.evoPilot;
        EvoA.budget(p, 0.6); EvoA.cap(p, 340);
        d.ult = 300; d.ramp = 0;
        p.ammo = p.maxAmmo; p.smgReloading = false;
        EvoA.fx(p, 'smgUlt', 306, { seed: (Math.random() * 999) | 0 });
        triggerScreenShake(4, 10);
        EvoA.sfx('playPowerup');
    },
    dealt(p, e, lost) {
        const d = p.evoPilot;
        if (!(lost > 0)) return;
        if (++d.hits % 2 === 0) EvoSystem.gain(p, 'hits', 1);
    },
    bot(p, e, aligned, inp, t) {
        const d = p.evoPilot;
        if (d.ult > 0) { inp.s = Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 60; return; }
        if (!EvoBodyKit.has(p, 3)) return;
        // sấy khi thẳng hàng; còn ≤3 viên mà lệch cột -> nhấp đúp thay băng đúng lúc
        if (p.ammo > 0 && p.ammo <= 3 && !p.smgReloading && !aligned) {
            const ph = t % 12;
            inp.s = ph < 2 || (ph >= 5 && ph < 7);
        } else inp.s = Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 60 && !p.smgReloading;
    },
    botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 45 || (p.ammo <= 2 && !p.smgReloading); },
});
// Đầu đạn nổ của băng "đúng lúc" + tốc bắn tăng (Full 1+3)
(function () {
    const o = Player.prototype.shootSmg;
    Player.prototype.shootSmg = function (inp, now) {
        const n = this.bullets.length;
        const r = o.call(this, inp, now);
        const d = this.weapon === 'smg' && this.evoPilot;
        if (d && this.bullets.length > n) {
            if (d.rapid > 0) this.lastShot -= 20;
            for (let i = n; i < this.bullets.length && d.tips > 0; i++) { this.bullets[i].hook = 'smgTip'; this.bullets[i].w += 1; this.bullets[i].h += 1; d.tips--; }
        }
        return r;
    };
})();
function smgTipBoom(b, p) {
    if (b.smgBoom || !p) return;
    b.smgBoom = true;
    explosions.push(new Explosion(b.x + b.w / 2, b.y + b.h / 2, 22, 'rgba(251, 191, 36,', 0.3, p));
}
BulletHooks.register('smgTip', {
    hit(b, p) { smgTipBoom(b, p); },
    edge(b, p) { smgTipBoom(b, p); },
    obstacle(b, p) { smgTipBoom(b, p); },
    draw(b) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2, dir = Math.sign(b.vy || -1);
        ctx.save();
        EvoA.glow('#f59e0b', 10);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.ellipse(x, y, b.w / 2, b.h / 2 + 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(x, y + dir * (b.h / 2), 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(251,191,36,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - dir * 14); ctx.stroke();
        ctx.restore();
    },
});
(function () {
    if (!FEATURE_EVO34) return;
    // Số viên đầu nổ còn lại + nòng đỏ khi sấy Tuyệt Kỹ
    EvoA.hook('smg', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || this.hp <= 0) return;
        if (d.tips > 0) {
            const x = EvoA.cx(this), y = this.id === 1 ? this.y + this.h + 6 : this.y - 6;
            ctx.save();
            for (let i = 0; i < d.tips; i++) {
                ctx.fillStyle = '#fbbf24'; EvoA.glow('#f59e0b', 6);
                ctx.fillRect(x - d.tips * 2.5 + i * 5, y - 2, 3, 4);
            }
            ctx.restore();
        }
    });
})();

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.smgPerfect = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.ring(x, y, 12 + age * 1.8, '#fbbf24', 3 * (1 - k) + 1, 1 - k, 14);
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 12, speed: 3.5, color: '#fde68a', size: 1.8 });
        // băng đạn mới trượt vào
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#d97706'; EvoA.glow('#fbbf24', 8);
        const off = (1 - Math.min(1, age / 8)) * 18;
        ctx.fillRect(x - 3, y + 6 + off * -EvoBodyKit.dir(p), 6, 12);
        ctx.restore();
    },
};
// Băng đạn bay như lựu đạn
EvoBodyKit.effects.smgMag = {
    update(f, p) {
        const age = f.maxLife - f.life - f.delay;
        if (age === 36 - 1) {
            const e = EvoBodyKit.enemy(p);
            explosions.push(new Explosion(f.x, f.y, 34, 'rgba(251, 146, 60,', 0, p));
            triggerScreenShake(3, 6);
            EvoA.sfx('playExplosion');
            if (e.hp > 0 && Math.abs(EvoA.cx(e) - f.x) < 34 + e.w / 2) {
                EvoBodyKit.hit(p, e, 1.2);
                if (e.weapon !== 'juggernaut') e.freezeTimer = Math.max(e.freezeTimer || 0, 24);
                addFloatingText(f.x, f.y - 20, 'CHOÁNG!', '#fdba74', 12);
            }
        }
    },
    draw(f) {
        const age = f.maxLife - f.life - f.delay;
        if (age < 0) return;
        const k = Math.min(1, age / 36);
        ctx.save();
        if (k < 1) {
            EvoA.warnCircle(f.x, f.y, 34, k, k > 0.6, '#fb923c', age);
            const x = f.sx + (f.x - f.sx) * k, y = f.sy + (f.y - f.sy) * k;
            const s = 1 + Math.sin(k * Math.PI) * 0.9; // cung bay: to dần ở đỉnh
            ctx.translate(x, y); ctx.rotate(age * 0.45); ctx.scale(s, s);
            EvoA.glow('#fb923c', 10);
            ctx.fillStyle = '#44403c'; TA.rr(-4, -8, 8, 16, 2); ctx.fill();
            ctx.fillStyle = '#fbbf24'; ctx.fillRect(-3, -9, 6, 3);
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 5, 1.6 + (age % 6 < 3 ? 1 : 0), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    },
};
// Vỏ đạn vàng văng ra (Tuyệt Kỹ)
EvoBodyKit.effects.smgCase = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife;
        const side = EvoA.R(f.seed, 1) < 0.5 ? -1 : 1, vx = side * (1.6 + EvoA.R(f.seed, 2) * 2.4), vy = -EvoBodyKit.dir(p) * (1 + EvoA.R(f.seed, 3) * 1.6);
        const t = Math.min(age, 22);
        const x = EvoA.cx(p) + side * 6 + vx * t, y = EvoA.cy(p) + vy * t + EvoBodyKit.dir(p) * 0.06 * t * t;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1 - k) * 2);
        ctx.translate(x, y); ctx.rotate(age < 22 ? age * 0.6 * side : 0.3);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(-1.3, -3, 2.6, 6);
        ctx.fillStyle = '#b45309'; ctx.fillRect(-1.3, 2, 2.6, 1.2);
        ctx.restore();
    },
};
// Tuyệt Kỹ SẤY KHÔNG NGHỈ
EvoBodyKit.effects.smgUlt = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 20);
        ctx.save();
        EvoA.dim(0.38 * a, '30,12,0');
        EvoA.edge(p.id, '251,146,60', 0.5 * a, 110);
        // làn mình phủ ánh đồng
        const y = EvoA.cy(p), g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
        g.addColorStop(0, 'rgba(251,191,36,0)'); g.addColorStop(0.5, `rgba(251,191,36,${0.16 * a})`); g.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = g; ctx.fillRect(0, y - 40, canvas.width, 80);
        // vỏ đạn đã rơi đầy làn (tất định, tăng dần)
        const n = Math.min(Math.round(60 * EvoA.pm()), Math.floor(age / 4));
        for (let i = 0; i < n; i++) {
            const cx = EvoA.R(f.seed, i) * canvas.width, cy = y + (EvoA.R(f.seed, i + 70) - 0.5) * 34;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(EvoA.R(f.seed, i + 140) * Math.PI);
            ctx.globalAlpha = 0.75 * a; ctx.fillStyle = i % 5 ? '#d97706' : '#fde68a'; ctx.fillRect(-1.3, -3, 2.6, 6);
            ctx.restore();
        }
        ctx.restore();
    },
    // nòng đỏ rực + chớp lửa liên tục + sóng nhiệt
    over(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 10, 18);
        const d = p.evoPilot, x = EvoA.cx(p), my = EvoA.muzzle(p), dir = EvoBodyKit.dir(p);
        const heat = Math.min(1, age / 120);
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, my, 16 + heat * 16, '255,80,30', 0.55 + heat * 0.35);
        if (inputs[p.id === 1 ? 'p1' : 'p2'].s || (p.lastShot && Date.now() - p.lastShot < 120)) {
            const fl = (age % 3) / 3;
            ctx.fillStyle = `rgba(255,220,120,${0.9 - fl * 0.5})`;
            ctx.beginPath(); ctx.moveTo(x - 5, my); ctx.lineTo(x, my + dir * (16 + fl * 12)); ctx.lineTo(x + 5, my); ctx.fill();
            ctx.beginPath(); ctx.moveTo(x - 9, my + dir * 3); ctx.lineTo(x, my + dir * 6); ctx.lineTo(x + 9, my + dir * 3); ctx.fill();
        }
        // vạch đếm tốc bắn
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(15,23,42,0.6)'; ctx.fillRect(x - 18, p.id === 1 ? p.y + p.h + 4 : p.y - 8, 36, 4);
        ctx.fillStyle = d.ramp >= 1 ? '#ef4444' : '#fbbf24'; ctx.fillRect(x - 18, p.id === 1 ? p.y + p.h + 4 : p.y - 8, 36 * (d.ramp || 0), 4);
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('smg', {
    c1: '#fbbf24', c2: '#ef4444', dark: '#1c1203', slogan: 'Không nghỉ, không lắc, không tha',
    sfx: [[0, 300, 'square', 0.04, 0.06], [50, 300, 'square', 0.04, 0.06], [100, 300, 'square', 0.04, 0.06], [150, 330, 'square', 0.04, 0.07]],
    icon(g, mode) {
        if (mode === 'ult') { // ba viên đạn lao
            for (const y of [-7, 0, 7]) { g.beginPath(); g.moveTo(-12, y - 1); g.lineTo(2, y - 2); g.quadraticCurveTo(11, y, 2, y + 2); g.lineTo(-12, y + 1); g.closePath(); g.fill(); }
        } else { // băng đạn ném văng
            g.save(); g.rotate(-0.35); EvoFx.roundRect(g, -5, -10, 10, 20, 2); g.lineWidth = 2.4; g.stroke();
            for (const y of [-5, 0, 5]) { g.beginPath(); g.arc(0, y, 1.8, 0, Math.PI * 2); g.fill(); } g.restore();
            g.lineWidth = 1.6; for (const a of [0.5, 1.1]) { g.beginPath(); g.moveTo(Math.cos(a) * 9 + 3, -Math.sin(a) * 9 - 3); g.lineTo(Math.cos(a) * 13 + 3, -Math.sin(a) * 13 - 3); g.stroke(); }
        }
    },
});
