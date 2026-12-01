// ==========================================
// Lò Nung (furnace) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Than Hồng: mỗi vụ NỔ (đủ tầng Đốt) để lại bãi than 3s trên làn địch; đứng trên than
//          +1 tầng Đốt mỗi giây (tối đa 2 tầng — vẫn cần 1 phát trúng để nổ).
//   Skill Mở Cửa Lò (CD 10s): địch có ≥ 2 tầng Đốt -> kích nổ ngay, 1 dame mỗi tầng, xoá tầng.
//   Nộ: +10 mỗi vụ Nổ, +1 mỗi tầng Đốt đặt lên.
//   Tuyệt Kỹ LÒ LUYỆN NGỤC 5s: xe hoá lò đỏ — nội năng vô hạn, mỗi đòn +2 tầng, địch trong 200px bị kéo
//          về trục X của bạn; vụ Nổ trong Tuyệt Kỹ 3 dame (trần 60% Max HP địch); Nổ lên địch ≤ 25% -> kết liễu.
// ==========================================
if (FEATURE_EVO34) (function () {
    const S = EvoScene, K = EvoBodyKit;
    const FIRE = '#f97316', EMBER = '#fbbf24', RED = '#ef4444';
    const combo = (p, k) => K.combo(p, k);

    function coal(p, x) {
        const e = K.enemy(p);
        const big = combo(p, '2+3');
        K.fx(p, 'furnaceCoal', combo(p, '1+3') ? 300 : (big ? 240 : 180), { x: Math.max(30, Math.min(canvas.width - 30, x)), y: e.y + e.h / 2, r: big ? 56 : 40, tick: 0 });
    }

    K.register('furnace', {
        balance: {
            '1+2': { hp: 0.8, taken: 1.25 },
            '1+3': { hp: 0.85, taken: 1.2 },
            '1+4': { hp: 0.65, taken: 1.45 },
            '2+3': { hp: 1.5 },
            '2+4': { hp: 1.15 },
            '3+4': { hp: 1.45 },
            '1+2+3+4': { hp: 0.45, taken: 2 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { boom: 0, boomX: 0, lastSt: 0, ultExtend: 0, budget: 0 });
        },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.ultExtend > 0 && p.ultActiveTicks > 0) { p.ultActiveTicks += d.ultExtend; d.ultExtend = 0; }
            const st = e.burnStacks || 0;
            if (st > d.lastSt) EvoSystem.gain(p, 'stack', st - d.lastSt);
            // Tuyệt Kỹ: mọi đòn +2 tầng
            if (p.ultActiveTicks > 0 && st > d.lastSt && st < 3 && !d.boom) e.burnStacks = Math.min(2, st + 1);
            d.lastSt = e.burnStacks || 0;
            if (d.boom) {
                d.boom = 0;
                EvoSystem.gain(p, 'boom', 10);
                if (K.has(p, 3)) coal(p, d.boomX);
                K.fx(p, 'furnaceBlast', 30, { x: d.boomX, y: e.y + e.h / 2 });
            }
        },
        skill(p) {
            const e = K.enemy(p), st = e.burnStacks || 0;
            if (st < 2 || e.hp <= 0) return false;
            e.burnStacks = 0; p.evoPilot.lastSt = 0;
            K.fx(p, 'furnaceDoor', 34, { ex: e.x + e.w / 2, ey: e.y + e.h / 2, st });
            K.hit(p, e, st * 1.0, 0, { isPiercing: true });
            EvoSystem.gain(p, 'boom', 10);
            if (combo(p, '3+4')) coal(p, e.x + e.w / 2);
            triggerScreenShake(6, 12);
            if (soundSystem && !soundSystem.muted && soundSystem.playExplosion) soundSystem.playExplosion();
        },
        ultimate(p) {
            const d = p.evoPilot;
            const life = combo(p, '1+2+3+4') ? 420 : 300;
            d.budget = 0; d.ultExtend = life - 300;
            K.fx(p, 'furnaceHell', life, {});
            triggerScreenShake(6, 16);
        },
        bot(p, e, aligned, inp, t) { },
        botSkill(p, e) { return (e.burnStacks || 0) >= 2; },
    });

    // Phát hiện vụ NỔ (combat.js gây đúng 5 dame cho địch đủ tầng); trong Tuyệt Kỹ: 3 dame có trần, kết liễu ≤ 25%
    (function () {
        const take = Player.prototype.takeDamage;
        Player.prototype.takeDamage = function (amount, attacker, options) {
            if (attacker && attacker.weapon === 'furnace' && attacker !== this && amount === 5 && !options && attacker.evoPilot && FEATURE_EVO34) {
                const d = attacker.evoPilot;
                d.boom = 1; d.boomX = this.x + this.w / 2;
                if (attacker.ultActiveTicks > 0 && EvoSystem.config(attacker)) {
                    if (this.hp / this.maxHp <= 0.25 + gearExecBonus(attacker)) {
                        K.fx(attacker, 'furnaceBlast', 40, { x: d.boomX, y: this.y + this.h / 2, big: 1 });
                        if (gearAmuletSave(this, attacker)) return 0; // G.E.A.R Bùa Hộ Mệnh
                        return take.call(this, this.hp + (this.shield || 0) + 10, attacker, { unavoidable: true, bypassShield: true, ignoreInvincible: true });
                    }
                    const cap = this.maxHp * 0.6;
                    amount = Math.max(0, Math.min(3, cap - d.budget));
                    d.budget += amount;
                    if (amount <= 0) return 0;
                }
            }
            return take.call(this, amount, attacker, options);
        };
    })();

    // ---------- Hiệu ứng ----------
    function flame(x, y, w, h, t, alpha) {
        // ngọn lửa hình giọt: lõi vàng, viền cam
        const g = ctx.createLinearGradient(x, y, x, y - h);
        g.addColorStop(0, 'rgba(255,237,160,0.95)'); g.addColorStop(0.45, 'rgba(249,115,22,0.85)'); g.addColorStop(1, 'rgba(220,38,38,0)');
        ctx.globalAlpha = alpha; ctx.fillStyle = g;
        const sway = Math.sin(t) * w * 0.35;
        ctx.beginPath(); ctx.moveTo(x - w / 2, y);
        ctx.quadraticCurveTo(x - w * 0.6, y - h * 0.5, x + sway, y - h);
        ctx.quadraticCurveTo(x + w * 0.6, y - h * 0.5, x + w / 2, y);
        ctx.closePath(); ctx.fill();
    }
    K.effects.furnaceCoal = {
        update(f, p) {
            const e = K.enemy(p);
            f.tick++;
            if (e.hp <= 0 || f.life < 6) return;
            if (zoneDist(f.x - (e.x + e.w / 2), f.y - (e.y + e.h / 2)) < f.r && f.tick % 60 === 0 && (e.burnStacks || 0) < 2) {
                e.burnStacks = (e.burnStacks || 0) + 1;
                e.burnTimer = Math.max(e.burnTimer || 0, 120);
                spawnSparkParticles(e.x + e.w / 2, e.y + e.h, EMBER, 6);
            }
        },
        draw(f) {
            const a = S.age(f), env = S.env(f, 8, 30), hw = f.r * ZONE_AX, hh = f.r * ZONE_AY;
            ctx.save();
            // nền than: hố đen viền đỏ, khe nứt dung nham phát sáng
            const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, hw);
            g.addColorStop(0, 'rgba(127,29,29,0.7)'); g.addColorStop(0.6, 'rgba(41,12,6,0.65)'); g.addColorStop(1, 'rgba(20,6,2,0)');
            ctx.globalAlpha = env; ctx.fillStyle = g;
            ctx.beginPath(); ctx.ellipse(f.x, f.y, hw, hh, 0, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'lighter';
            const n = S.n(9);
            for (let i = 0; i < n; i++) {
                const cx = f.x + (S.R(i * 3.7 + f.x) - 0.5) * hw * 1.4, cy = f.y + (S.R(i * 5.3 + f.y) - 0.5) * hh * 1.2;
                const glow = 0.5 + 0.5 * Math.sin(a * 0.15 + i * 1.3);
                ctx.globalAlpha = env * (0.45 + 0.5 * glow);
                ctx.fillStyle = i % 3 ? '#ea580c' : '#fde047';
                ctx.beginPath(); ctx.ellipse(cx, cy, 4 + S.R(i) * 4, 2.5 + S.R(i * 2) * 2, S.R(i * 9) * 3, 0, Math.PI * 2); ctx.fill();
            }
            // tàn lửa bay lên
            for (let i = 0; i < S.n(6); i++) {
                const ph = ((a * 0.02) + S.R(i * 11.1)) % 1;
                ctx.globalAlpha = env * (1 - ph); ctx.fillStyle = EMBER;
                ctx.beginPath(); ctx.arc(f.x + (S.R(i * 6.6) - 0.5) * hw * 1.4 + Math.sin(a * 0.1 + i) * 3, f.y - ph * 26, 1.4, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    K.effects.furnaceBlast = {
        draw() { },
        over(f) {
            const a = S.age(f), k = a / f.maxLife, env = 1 - k, big = f.big ? 1.6 : 1;
            S.glow(f.x, f.y, (30 + a * 3) * big, 'rgba(253,186,116,0.95)', env);
            S.ring(f.x, f.y, (10 + a * 3.4) * big, FIRE, 4 * env + 1, env);
            S.rays(f.x, f.y, 10, (40 + a * 2) * big, 10, a * 0.03, 'rgba(254,215,170,0.85)', env * 0.7);
        },
    };
    // Skill: cửa lò bật mở, cột lửa phun về địch
    K.effects.furnaceDoor = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = S.env(f, 4, 14);
            const x = p.x + p.w / 2, y = p.id === 1 ? p.y : p.y + p.h, dir = p.id === 1 ? -1 : 1;
            const reach = Math.min(1, a / 8);
            const ty = f.ey, len = Math.abs(ty - y) * reach;
            // cửa lò: khung sáng trắng trên xe
            S.glow(x, p.y + p.h / 2, 34, 'rgba(255,237,160,0.95)', env);
            ctx.save();
            ctx.globalAlpha = env; ctx.fillStyle = '#fff7ed';
            ctx.fillRect(x - 7, p.y + p.h / 2 - 5, 14, 10);
            // cột lửa: 3 lớp rộng -> hẹp
            ctx.globalCompositeOperation = 'lighter';
            for (const [w, c, al] of [[34, 'rgba(220,38,38,', 0.35], [20, 'rgba(249,115,22,', 0.6], [8, 'rgba(255,247,200,', 0.95]]) {
                const g = ctx.createLinearGradient(x, y, x, y + dir * len);
                g.addColorStop(0, c + al + ')'); g.addColorStop(1, c + (al * 0.6) + ')');
                ctx.fillStyle = g; ctx.globalAlpha = env;
                const wob = Math.sin(a * 0.9) * 3;
                ctx.beginPath();
                ctx.moveTo(x - w * 0.3, y);
                ctx.quadraticCurveTo(x - w / 2 + wob, y + dir * len * 0.5, (f.ex + x) / 2 - w / 2, y + dir * len);
                ctx.lineTo((f.ex + x) / 2 + w / 2, y + dir * len);
                ctx.quadraticCurveTo(x + w / 2 - wob, y + dir * len * 0.5, x + w * 0.3, y);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();
            if (reach >= 1) {
                const b = a - 8;
                S.glow(f.ex, f.ey, 30 + b * 3, 'rgba(253,186,116,0.95)', env);
                S.ring(f.ex, f.ey, 12 + b * 3.2, FIRE, 4, env);
                S.rays(f.ex, f.ey, 10, 50 + b * 2, 12, b * 0.04, 'rgba(254,240,138,0.8)', env * 0.8);
                if (b < 18) S.text(`MỞ CỬA LÒ ×${f.st}`, f.ex, f.ey + (S.foe(f).id === 2 ? 46 : -36), 12, EMBER, env);
            }
        },
    };
    // Tuyệt Kỹ: LÒ LUYỆN NGỤC
    K.effects.furnaceHell = {
        update(f, p) {
            const e = K.enemy(p);
            if (p.hp <= 0) return;
            p.energy = p.maxEnergy || 100;
            const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
            if (Math.abs(dx) < 200 && e.weapon !== 'juggernaut' && e.hp > 0) e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + Math.sign(dx) * Math.min(0.7, Math.abs(dx))));
            if (S.age(f) % 20 === 0) spawnSparkParticles(p.x + p.w / 2, p.y + p.h / 2, EMBER, 4);
        },
        draw(f) {
            // vòng lửa quanh xe (dưới xe)
            const p = S.owner(f), a = S.age(f), env = S.env(f, 20, 24);
            const x = p.x + p.w / 2, y = p.y + p.h / 2, R = 46 + 4 * Math.sin(a * 0.1);
            S.glow(x, y, R * 1.6, 'rgba(234,88,12,0.7)', env * 0.8);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const n = S.n(16);
            for (let i = 0; i < n; i++) {
                const t = i / n * Math.PI * 2 + a * 0.02;
                const fx = x + Math.cos(t) * R, fy = y + Math.sin(t) * R * 0.55;
                flame(fx, fy + 6, 9, 16 + 8 * Math.sin(a * 0.3 + i * 1.7), a * 0.25 + i, env * 0.8);
            }
            ctx.restore();
        },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 20, 24);
            const x = p.x + p.w / 2, y = p.y + p.h / 2, W = canvas.width;
            // màn đỏ cam, mép người tung rực lửa
            S.tint('#2a0802', 0.3 * env);
            S.edgeGlow(f.side, 'rgba(234,88,12,0.7)', env, 120);
            // nắp lò bật mở: cột tia lửa phun lên trời (mở màn mạnh, sau đó nhịp đều)
            const burst = a < 30 ? 1.6 - a / 30 * 0.6 : 1;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const dir = p.id === 1 ? -1 : 1;
            for (let i = 0; i < S.n(24); i++) {
                const ph = ((a * 0.03) + S.R(i * 4.4)) % 1;
                const spread = (S.R(i * 2.2) - 0.5) * 70 * ph;
                const sx = x + spread, sy = y + dir * ph * 150 * burst;
                ctx.globalAlpha = env * (1 - ph); ctx.fillStyle = i % 3 ? EMBER : '#fff7ed';
                ctx.beginPath(); ctx.arc(sx, sy, 2.2 * (1 - ph) + 0.6, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            // xe nung đỏ
            S.glow(x, y, p.w * 1.2, 'rgba(255,90,40,0.9)', env * (0.55 + 0.25 * Math.sin(a * 0.4)));
            // xích nhiệt kéo địch
            const dx = x - (e.x + e.w / 2);
            if (Math.abs(dx) < 200 && e.hp > 0) {
                const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
                ctx.save(); ctx.globalAlpha = env * 0.55; ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = a * (dx > 0 ? -1 : 1);
                ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x, ey); ctx.stroke(); ctx.restore();
                S.glow(ex, ey, 22, 'rgba(239,68,68,0.8)', env * 0.5);
            }
            // sóng nhiệt mờ lăn ngang
            ctx.save(); ctx.globalAlpha = env * 0.12; ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 1;
            for (let j = 0; j < 4; j++) {
                const yy = y + dir * (30 + j * 22 + (a % 22));
                ctx.beginPath();
                for (let xx = 0; xx <= W; xx += 20) ctx.lineTo(xx, yy + Math.sin(xx * 0.05 + a * 0.2 + j) * 3);
                ctx.stroke();
            }
            ctx.restore();
            if (a < 40) S.text('NẮP LÒ MỞ!', x, p.id === 1 ? p.y - 30 : p.y + p.h + 38, 13, EMBER, Math.min(1, (40 - a) / 10));
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('furnace', {
    c1: '#ea580c', c2: '#fbbf24', dark: '#1f0c03', slogan: 'Nắp lò mở — năm tầng lửa, một vụ nổ',
    sfx: [[0, 90, 'sawtooth', 0.7, 0.16], [150, 60, 'sawtooth', 0.6, 0.14]],
    icon(g, mode) {
        g.lineWidth = 2.2; EvoFx.roundRect(g, -10, -9, 20, 20, 4); g.stroke();
        if (mode === 'ult') { // lò luyện ngục: lửa bùng khỏi cửa
            g.beginPath(); g.moveTo(0, -13); g.bezierCurveTo(7, -5, 8, 4, 0, 8); g.bezierCurveTo(-8, 4, -7, -5, -2, -9); g.bezierCurveTo(-2, -4, 2, -4, 0, -13); g.fill();
        } else { // cửa lò hé mở
            g.fillRect(-6, -2, 12, 2); g.beginPath(); g.arc(0, 5, 4, Math.PI, 0); g.fill();
            for (const x of [-5, 0, 5]) g.fillRect(x - 1, -7, 2, 3);
        }
    },
});
