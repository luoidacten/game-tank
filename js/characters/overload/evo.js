// ==========================================
// Cuộn Quá Tải (overload) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TRỮ ÁP: thanh chính đầy, GIỮ Bắn để đẩy điện áp 100% -> 200% (1.5s; Full 1+3: 0.75s), nhả bắn Đạn Sạc
//   quá áp: to hơn, nổ thêm vòng xung kích theo điện áp. Trên 150%: xe tự giật 0.2 HP/s (không tự hạ dưới 0.6 HP).
// Evo 4 ĐOẢN MẠCH (Skill, CD 10s): xả toàn bộ năng lượng đang có thành vòng điện quanh xe (xoá đạn địch trong
//   130px) rồi 0.4s sau sét giáng cột địch (cảnh báo HitscanWarning), dame 0.4 + 1.1 × % năng lượng.
// Nộ: +12/Đạn Sạc trúng, +6/s khi quá áp > 150%. Tuyệt Kỹ SIÊU TÂN TINH ĐIỆN: 4s thanh luôn đầy, giữ Bắn xả
//   Đạn Sạc liên tục không tốn đạn, các vụ nổ nối nhau bằng tia sét; tổng sát thương ≤ 60% Max HP địch.
// ==========================================
const OV_ORIG_SHOOT = CharHooks.registry.overload && CharHooks.registry.overload.shoot;
function ovPumpTicks(p) { return EvoBodyKit.combo(p, '1+3') ? 45 : 90; }
// Gọi logic bắn gốc như một lần "nhấn" (giữ nguyên thanh phụ / chuỗi 2 phát)
function ovPress(p, now) {
    p.ovPrevS = false;
    OV_ORIG_SHOOT.call(p, { s: true, l: false, r: false }, now);
    p.ovPrevS = true;
}
function ovEnergy(p) {
    const aux = (p.ovAux || []).reduce((s, v) => s + (v >= 1 ? 1 : v * 0.5), 0);
    return Math.min(1.3, (p.ovMain || 0) * 0.55 + aux * 0.2 + Math.max(0, (p.evoPilot.over || 1) - 1) * 0.45);
}

EvoBodyKit.register('overload', {
    // Hệ số lối ghép (docs/evo-pilot/overload.md)
    balance: {
        '1+4': { hp: 0.7, damage: 0.8 },
        '2+3': { hp: 0.75, damage: 0.85 },
        '3+4': { hp: 1.2 },
        '1+2+3+4': { hp: 0.55, damage: 0.65, taken: 1.35 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { over: 1, pump: false, ult: 0, budget: undefined, chain: [], fired: 0 });
    },
    update(p, inp) {
        const d = p.evoPilot;
        if (d.pump && d.over > 1.5) {
            if (d.t % 6 === 0 && p.hp > 0.6) p.hp = Math.max(0.6, p.hp - 0.02);
            if (d.t % 10 === 0) EvoSystem.gain(p, 'overvolt', 1);
            if (EvoBodyKit.combo(p, '3+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 1);
        }
        if (d.ult > 0) {
            d.ult--;
            // thanh luôn đầy
            p.ovMain = 1;
            if (p.ovCd > 12) p.ovCd = 12;
        }
    },
    shoot(p, inp, now) {
        const d = p.evoPilot;
        if (d.ult > 0) {
            // Siêu Tân Tinh: giữ/nhấp Bắn -> Đạn Sạc liên tục, không tốn đạn
            if (inp.s && !(p.ovCd > 0)) {
                const ammo = p.ammo;
                p.ammo = Math.max(1, ammo);
                const n = p.bullets.length;
                ovPress(p, now);
                p.ammo = ammo;
                for (let i = n; i < p.bullets.length; i++) { const b = p.bullets[i]; b.ovStar = true; b.w *= 1.15; b.h *= 1.15; }
                p.ovMain = 1; p.ovCd = 14;
            }
            p.ovPrevS = !!inp.s;
            return true;
        }
        if (!EvoBodyKit.has(p, 3)) return false;
        const pressed = inp.s && !p.ovPrevS;
        if (d.pump) {
            if (inp.s) {
                d.over = Math.min(2, d.over + 1 / ovPumpTicks(p));
                p.ovPrevS = true;
                return true;
            }
            // nhả: Đạn Sạc quá áp
            d.pump = false;
            const over = d.over;
            d.over = 1;
            if (p.ammo <= 0 || p.ovMain < 1) { p.ovPrevS = false; return true; }
            const n = p.bullets.length;
            ovPress(p, now);
            p.ovPrevS = false;
            for (let i = n; i < p.bullets.length; i++) {
                const b = p.bullets[i];
                if (!b.isFullCharge) continue;
                b.ovOver = over;
                const g = 1 + (over - 1) * 0.8;
                b.x -= b.w * (g - 1) / 2; b.w *= g; b.h *= g;
            }
            if (over > 1.05) {
                EvoA.fx(p, 'ovRelease', 22, { seed: (Math.random() * 999) | 0, over });
                triggerScreenShake(2 + over * 2, 8);
            }
            return true;
        }
        if (pressed && p.ovMain >= 1 && p.ammo > 0 && !(p.ovCd > 0)) {
            d.pump = true; d.over = 1;
            p.ovPrevS = true;
            return true;
        }
        return OV_ORIG_SHOOT.call(p, inp, now);
    },
    skill(p) {
        const d = p.evoPilot, energy = ovEnergy(p);
        if (energy < 0.12) {
            addFloatingText(EvoA.cx(p), p.id === 1 ? p.y - 16 : p.y + p.h + 20, 'CHƯA CÓ ĐIỆN', '#a5b4fc', 11);
            return false;
        }
        p.ovMain = 0; p.ovAux = (p.ovAux || []).map(() => 0); d.over = 1; d.pump = false; p.ovCd = 18;
        const x = EvoA.cx(p), y = EvoA.cy(p), e = EvoBodyKit.enemy(p);
        let n = 0;
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y) < 130 && !b.isRaycast) { e.bullets.splice(i, 1); n++; }
        }
        EvoA.fx(p, 'ovShort', 30, { seed: (Math.random() * 999) | 0, energy });
        const dmg = 0.4 + 1.1 * Math.min(1, energy);
        const lockX = EvoA.cx(e);
        scheduleHitscan(p, 24, '#a78bfa', 26, () => {
            if (p.hp <= 0 || gameState.phase !== 'playing') return;
            const ee = EvoBodyKit.enemy(p);
            EvoA.fx(p, 'ovBolt', 22, { seed: (Math.random() * 999) | 0, x: lockX, x0: EvoA.cx(p), y0: EvoA.muzzle(p), y1: EvoA.cy(ee) });
            if (Math.abs(EvoA.cx(ee) - lockX) < ee.w / 2 + 13) {
                EvoBodyKit.hit(p, ee, dmg, 0, { isPiercing: true });
                if (EvoBodyKit.combo(p, '2+4')) ee.silenceTimer = Math.max(ee.silenceTimer || 0, 60);
            }
            triggerScreenShake(4, 8);
        }, lockX);
        triggerScreenShake(3, 8);
        EvoA.sfx('playExplosion');
    },
    ultimate(p) {
        const d = p.evoPilot;
        EvoA.budget(p, 0.6); EvoA.cap(p, 300);
        d.ult = 240; d.pump = false; d.over = 1; d.chain = [];
        p.ovMain = 1; p.ovCd = 0;
        EvoA.fx(p, 'ovUlt', 246, { seed: (Math.random() * 999) | 0 });
        triggerScreenShake(6, 14);
        EvoA.sfx('playPowerup');
    },
    bot(p, e, aligned, inp) {
        const d = p.evoPilot;
        if (d.ult > 0) { inp.s = true; return; }
        if (!EvoBodyKit.has(p, 3)) return;
        if (d.pump) inp.s = d.over < (aligned ? 1.55 : 1.95);
    },
    botSkill(p, e) { return ovEnergy(p) >= 0.5 && Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 70; },
});

// Đạn Sạc: Nộ khi trúng; quá áp -> thêm vòng xung kích; 1234 -> nổ dây chuyền thêm 1 lần
(function () {
    const h = BulletHooks.registry.overload;
    if (h && h.hit) {
        const hit = h.hit;
        h.hit = function (b, attacker, victim) {
            if (attacker && victim && victim !== attacker && victim.hp !== undefined) EvoSystem.gain(attacker, 'charged', 12);
            return hit.apply(this, arguments);
        };
    }
    const burst = ovBurst;
    ovBurst = function (b, owner) {
        const first = b && !b.ovBurst;
        const r = burst.apply(this, arguments);
        if (!first || !owner || !owner.evoPilot) return r;
        const x = b.x + b.w / 2, y = Math.max(4, Math.min(canvas.height - 4, b.y + b.h / 2));
        if (b.ovOver > 1.05) {
            explosions.push(new Explosion(x, y, ovBlastR(owner) * (0.6 + b.ovOver * 0.5), 'rgba(167, 139, 250,', 0.5 * (b.ovOver - 1) * 1.6, owner));
            EvoA.fx(owner, 'ovShock', 24, { x, y, r: ovBlastR(owner) * b.ovOver, seed: (Math.random() * 999) | 0 });
        }
        const d = owner.evoPilot;
        if (b.ovStar && d.ult > 0) {
            d.chain.push(Math.round(x), Math.round(y));
            if (d.chain.length > 8) d.chain.splice(0, d.chain.length - 8);
            const uf = bodyEffects.find(f => f instanceof EvoPilotFx && f.kind === 'ovUlt' && f.side === owner.id && f.active);
            if (uf) { uf.chain = d.chain.slice(); uf.flash = 10; }
        }
        if (EvoBodyKit.combo(owner, '1+2+3+4') && b.isFullCharge && !b.ovEcho) {
            const e = EvoBodyKit.enemy(owner);
            const tx = x + Math.max(-50, Math.min(50, EvoA.cx(e) - x));
            EvoA.fx(owner, 'ovEcho', 14, { x: tx, y, sx: x });
        }
        return r;
    };
})();
(function () {
    if (!FEATURE_EVO34) return;
    // Đồng hồ điện áp quanh xe khi Trữ Áp
    EvoA.hook('overload', 'draw', orig => function () {
        if (orig) orig.call(this);
        const d = this.evoPilot;
        if (!d || this.hp <= 0) return;
        const x = EvoA.cx(this), y = EvoA.cy(this), t = Date.now() / 1000;
        if (d.pump) {
            const k = d.over - 1, hot = d.over > 1.5, R = this.w * 0.95;
            const col = hot ? (Math.floor(t * 12) % 2 ? '#f0abfc' : '#ffffff') : '#67e8f9';
            ctx.save();
            EvoA.bloom(x, y, R * (1.3 + k), hot ? '217,70,239' : '34,211,238', 0.25 + k * 0.25);
            ctx.lineWidth = 4; ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(15,23,42,0.7)';
            ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = col; EvoA.glow(col, 12);
            ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
            // vạch 150%
            ctx.shadowBlur = 0; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x, y + R - 4); ctx.lineTo(x, y + R + 4); ctx.stroke();
            // tia điện quanh xe
            const n = 2 + Math.round(k * 4);
            const seed = Math.floor(t * 20);
            for (let i = 0; i < n; i++) {
                const a1 = EvoA.R(seed, i) * Math.PI * 2, a2 = a1 + 0.6 + EvoA.R(seed, i + 9);
                EvoA.bolt(x + Math.cos(a1) * R * 0.5, y + Math.sin(a1) * R * 0.5, x + Math.cos(a2) * R * 1.25, y + Math.sin(a2) * R * 1.25, seed + i, hot ? '#e879f9' : '#67e8f9', 1.4, 5, 4);
            }
            ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = col;
            if (typeof drawWorldText === 'function') drawWorldText(ctx, Math.round(d.over * 100) + '%', x, this.id === 1 ? this.y - R + 2 : this.y + this.h + R + 6);
            ctx.restore();
        }
    });
    EvoA.hook('overload', 'speed', orig => function (s) {
        const d = this.evoPilot;
        if (d && d.pump) s *= 0.55; // tụ áp nặng tay
        return orig ? orig.call(this, s) : s;
    });
})();

// ---------- Hiệu ứng ----------
EvoBodyKit.effects.ovRelease = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife;
        const x = EvoA.cx(p), y = EvoA.muzzle(p);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, y, 30 + 30 * f.over * (1 - k), '196,181,253', 0.8 * (1 - k));
        EvoA.ring(x, y, 10 + age * 3 * f.over, '#c4b5fd', 3 * (1 - k) + 1, 1 - k, 14);
        EvoA.burst({ seed: f.seed, x, y, age, life: f.maxLife, n: 14, speed: 5 * f.over, color: '#e9d5ff', size: 1.6, streak: 2 });
        ctx.restore();
    },
};
EvoBodyKit.effects.ovShock = {
    draw(f) {
        const age = f.maxLife - f.life, k = age / f.maxLife, r = f.r * (0.3 + 0.7 * (1 - Math.pow(1 - k, 3)));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        EvoA.ring(f.x, f.y, r, '#d8b4fe', 4 * (1 - k) + 1, 1 - k, 18);
        const n = Math.round(6 * EvoA.pm()) + 2;
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2 + f.seed;
            EvoA.bolt(f.x + Math.cos(a) * r * 0.3, f.y + Math.sin(a) * r * 0.3, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, f.seed + i + age, '#a78bfa', 1.6 * (1 - k) + 0.4, 8, 5);
        }
        ctx.restore();
    },
};
// Đoản Mạch: vòng điện nổ quanh xe
EvoBodyKit.effects.ovShort = {
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, k = age / f.maxLife;
        const x = EvoA.cx(p), y = EvoA.cy(p), R = 130 * (1 - Math.pow(1 - Math.min(1, k * 1.8), 3));
        ctx.save();
        if (age < 4) { ctx.fillStyle = `rgba(224,231,255,${0.25 * (1 - age / 4)})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, R * 0.4, x, y, R);
        g.addColorStop(0, 'rgba(99,102,241,0)'); g.addColorStop(1, `rgba(129,140,248,${0.35 * (1 - k)})`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
        EvoA.ring(x, y, R, '#c7d2fe', 4 * (1 - k) + 1, 1 - k, 20);
        const n = Math.round(10 * EvoA.pm()) + 3;
        for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2 + age * 0.05;
            EvoA.bolt(x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a + 0.2) * R, y + Math.sin(a + 0.2) * R, f.seed + i + (age >> 1), i % 2 ? '#a5f3fc' : '#c4b5fd', 2 * (1 - k) + 0.5, 12, 6);
        }
        ctx.restore();
    },
};
// Sét giáng của Đoản Mạch
EvoBodyKit.effects.ovBolt = {
    draw(f) {
        const age = f.maxLife - f.life, k = age / f.maxLife, w = 5 * (1 - k) + 1;
        ctx.save();
        EvoA.bolt(f.x0, f.y0, f.x, f.y1, f.seed + (age >> 2), '#c4b5fd', w, 22, 10);
        EvoA.bolt(f.x0, f.y0, f.x, f.y1, f.seed + 50 + (age >> 2), '#67e8f9', w * 0.6, 30, 9);
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(f.x, f.y1, 46 * (1 - k * 0.5), '196,181,253', 0.9 * (1 - k));
        EvoA.burst({ seed: f.seed, x: f.x, y: f.y1, age, life: f.maxLife, n: 14, speed: 4, color: '#e0e7ff', size: 1.6, streak: 2 });
        ctx.restore();
    },
};
// 1234: vụ nổ dây chuyền
EvoBodyKit.effects.ovEcho = {
    update(f, p) {
        if (f.life === 1) {
            explosions.push(new Explosion(f.x, f.y, ovBlastR(p) * 0.8, 'rgba(0, 240, 255,', 0.4, p));
            spawnSparkParticles(f.x, f.y, '#67e8f9', 8);
        }
    },
    draw(f) {
        const k = 1 - f.life / f.maxLife;
        EvoA.bolt(f.sx, f.y, f.sx + (f.x - f.sx) * k, f.y, f.life, '#67e8f9', 2, 8, 5);
    },
};
// Tuyệt Kỹ SIÊU TÂN TINH ĐIỆN
EvoBodyKit.effects.ovUlt = {
    update(f) { if (f.flash > 0) f.flash--; },
    draw(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 20);
        const W = canvas.width, H = canvas.height;
        ctx.save();
        EvoA.dim(0.5 * a, '18,6,40');
        if (f.flash > 0) { ctx.fillStyle = `rgba(196,181,253,${0.06 * f.flash / 10})`; ctx.fillRect(0, 0, W, H); }
        EvoA.edge(p.id, '168,85,247', 0.55 * a, 120);
        // sét chạy dọc viền sân
        const seg = Math.floor(age / 3);
        const n = EvoA.low() ? 2 : 4;
        for (let i = 0; i < n; i++) {
            const t = ((age * 0.012 + i / n) % 1), left = i % 2 === 0;
            const xx = left ? 3 : W - 3, y1 = t * H, y2 = Math.min(H, y1 + 90);
            ctx.globalAlpha = a;
            EvoA.bolt(xx, y1, xx + (left ? 4 : -4), y2, seg + i * 31, i % 2 ? '#c084fc' : '#67e8f9', 2, 7, 6);
        }
        ctx.globalAlpha = a;
        // tia sét nối các vụ nổ Đạn Sạc
        const c = f.chain || [];
        for (let i = 2; i < c.length; i += 2)
            EvoA.bolt(c[i - 2], c[i - 1], c[i], c[i + 1], seg + i, '#e9d5ff', 2.2, 18, 9);
        ctx.restore();
    },
    // cuộn dây rực tím quanh xe
    over(f) {
        const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
        const x = EvoA.cx(p), y = EvoA.cy(p), pop = age < 14 ? 1.6 - 0.6 * age / 14 : 1;
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter';
        EvoA.bloom(x, y, 52 * pop, '192,132,252', 0.55);
        for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(age * (0.05 + i * 0.03) * (i % 2 ? -1 : 1));
            ctx.scale(1, 0.38 + i * 0.12);
            ctx.strokeStyle = i === 1 ? '#67e8f9' : '#d8b4fe'; ctx.lineWidth = 2.4;
            EvoA.glow(ctx.strokeStyle, 14);
            ctx.beginPath(); ctx.arc(0, 0, (26 + i * 9) * pop, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
        if (age < 18) EvoA.ring(x, y, 20 + age * 8, '#f5d0fe', 4, 1 - age / 18, 20);
    },
};

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('overload', {
    c1: '#a78bfa', c2: '#67e8f9', dark: '#120a24', slogan: 'Quá áp — sấm sét nổ thành sao',
    sfx: [[0, 1200, 'square', 0.05, 0.05], [40, 600, 'sawtooth', 0.3, 0.12], [90, 2400, 'square', 0.05, 0.04]],
    icon(g, mode) {
        if (mode === 'ult') { // ngôi sao điện
            g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 4 : 12, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
            g.save(); g.fillStyle = '#120a24'; g.beginPath(); g.moveTo(1, -6); g.lineTo(-3, 1); g.lineTo(0, 1); g.lineTo(-1, 6); g.lineTo(3, -1); g.lineTo(0, -1); g.closePath(); g.fill(); g.restore();
        } else { // vòng điện + sét
            g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
            g.beginPath(); g.moveTo(2, -9); g.lineTo(-5, 1); g.lineTo(0, 1); g.lineTo(-2, 9); g.lineTo(5, -1); g.lineTo(0, -1); g.closePath(); g.fill();
        }
    },
});
