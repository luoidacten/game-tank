// ==========================================
// Pháo Lửa (fire_cannon) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Hoả Cầu Chủ Động: GIỮ 0.5s rồi nhả -> bắn ngay Hoả Cầu (bỏ đếm phát thứ 3), bộ đếm về 0.
//          Nhấp: bắn thường khi nhả. Giữ quá 1s tự bắn.
//   Skill Tường Lửa Phòng Thủ (CD 12s): dựng tường lửa ngang trước làn mình 2s, đạn thường của địch bay qua bị thiêu.
//   Nộ: +1 mỗi giây địch đang cháy, +4 mỗi Hoả Cầu trúng, +8 nếu Hoả Cầu kích nổ tầng (Bạo Viêm).
//   Tuyệt Kỹ HOẢ NGỤC TRẬN 4s: mỗi 0.5s một thiên thạch lửa rơi dưới chân địch (vòng cảnh báo 0.5s)
//          để lại vùng Đại Hoả 1.5s.
// ==========================================
if (FEATURE_EVO34) (function () {
    const HOLD = 30, AUTO = 60;
    const S = EvoScene, K = EvoBodyKit;
    const FIRE = '#ff7a1a', GOLD = '#ffd166', RED = '#ef4444';
    const combo = (p, k) => K.combo(p, k);

    // Bắn 1 phát (big = Hoả Cầu) theo đúng luật đạn Pháo Lửa gốc
    function fire(p, big, now) {
        const n0 = p.bullets.length, foe = K.enemy(p);
        const hot = p.hasUpgrade('evo_fc_2') && foe && foe.fcBurnT > 0 && foe.burnTimer > 0;
        p.fireBullet(1);
        for (let i = n0; i < p.bullets.length; i++) {
            const b = p.bullets[i];
            b.hook = 'fire_cannon';
            if (hot) { b.dmg *= 1.4; b.fcHot = 1; }
            if (big) {
                b.fcBig = 1; b.fcEvoBig = 1;
                const g = p.hasUpgrade('evo_fc_1') ? 14 : 10;
                b.x -= g / 2; b.w += g; b.h += g; b.vx *= 1.4; b.vy *= 1.4;
            }
        }
        p.fcShots = big ? 0 : (p.fcShots || 0) + 1;
        p.ammo--; p.lastShot = now;
    }

    K.register('fire_cannon', {
        balance: {
            '1+2': { damage: 0.7, taken: 1.2 },
            '2+3': { damage: 0.75 },
            '2+4': { damage: 0.7, taken: 1.2 },
            '3+4': { damage: 0.7, taken: 1.2 },
            '1+2+3+4': { hp: 0.5, damage: 0.35, taken: 2.1 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { hold: 0, burnT: 0, ult: 0, wall: 0 });
        },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (e.fcBurnT > 0 && e.burnTimer > 0 && e.fcBurnOwner === p.id) { if (++d.burnT % 60 === 0) EvoSystem.gain(p, 'burn', 1); }
        },
        shoot(p, inp, now) {
            if (!K.has(p, 3)) return false;
            const d = p.evoPilot;
            const ready = p.ammo > 0 && now - p.lastShot > 500;
            if (inp.s) {
                d.hold++;
                if (d.hold === AUTO && ready) { fire(p, true, now); d.hold = -999; }
            } else {
                if (d.hold >= HOLD && ready) fire(p, true, now);
                else if (d.hold > 0 && ready) {
                    const big = (p.fcShots || 0) % 3 === 2;
                    fire(p, big, now);
                }
                d.hold = 0;
            }
            return true;
        },
        skill(p) {
            K.fx(p, 'fcWall', 120, { y: p.id === 1 ? p.y - 30 : p.y + p.h + 30, burned: 0 });
            if (soundSystem && !soundSystem.muted && soundSystem.playExplosion) soundSystem.playExplosion();
            triggerScreenShake(3, 8);
        },
        ultimate(p) {
            K.fx(p, 'fcHell', 252, { n: 0 });
            triggerScreenShake(6, 16);
        },
        bot(p, e, aligned, inp, t) {
            if (!K.has(p, 3)) return;
            const d = p.evoPilot;
            if (d.hold > 0) inp.s = d.hold < HOLD + 2 && d.hold >= 0;
            else inp.s = p.ammo > 0 && (aligned || Math.abs(e.x - p.x) < 50) && t % 40 < 2;
        },
        botSkill(p, e) {
            const cx = p.x + p.w / 2;
            return e.bullets.filter(b => Math.abs(b.y - (p.y + p.h / 2)) < 220 && (p.id === 1 ? b.vy > 0 : b.vy < 0) && Math.abs(b.x - cx) < 90).length >= 2;
        },
    });

    // Nộ từ Hoả Cầu + tổ hợp Evo 3
    (function () {
        const h = BulletHooks.registry.fire_cannon, hit = h.hit, edge = h.edge;
        h.hit = function (b, attacker, victim, dealt) {
            if (b.fcBig && attacker && attacker.evoPilot && victim && victim.hp !== undefined) {
                const burning = victim.fcBurnT > 0 && victim.burnTimer > 0;
                if (b.fcEvoBig && combo(attacker, '1+3')) attacker.fcZoneCount = 1;
                if (b.fcEvoBig && combo(attacker, '2+3') && burning) victim.fcBurnSt = Math.min(3, (victim.fcBurnSt || 0) + 1);
                EvoSystem.gain(attacker, 'fireball', burning && attacker.hasUpgrade('evo_fc_2') ? 8 : 4);
            }
            return hit.apply(this, arguments);
        };
        h.edge = function (b, owner) {
            if (b.fcEvoBig && owner && combo(owner, '1+3')) owner.fcZoneCount = 1;
            return edge.apply(this, arguments);
        };
        // Hoả cầu đang tụ ở miệng nòng (Evo 3)
        const reg = CharHooks.registry.fire_cannon, draw = reg.draw;
        reg.draw = function () {
            if (draw) draw.call(this);
            const d = this.evoPilot;
            if (!d || !(d.hold > 4) || this.hp <= 0 || !K.has(this, 3)) return;
            const k = Math.min(1, d.hold / HOLD), x = this.x + this.w / 2, y = this.id === 1 ? this.y - 6 : this.y + this.h + 6;
            const r = 3 + 8 * k + (k >= 1 ? Math.sin(d.hold * 0.6) * 1.5 : 0);
            S.glow(x, y, r * 2.6, 'rgba(255,122,26,0.9)', 0.9);
            ctx.save();
            const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
            g.addColorStop(0, '#fffbe6'); g.addColorStop(0.5, GOLD); g.addColorStop(1, '#ea580c');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
            if (k >= 1) { ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r + 4, d.hold * 0.3, d.hold * 0.3 + 4); ctx.stroke(); }
            ctx.restore();
        };
    })();

    function flameTongue(x, base, h, dir, t, alpha, w) {
        const g = ctx.createLinearGradient(x, base, x, base + dir * h);
        g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(0.4, 'rgba(255,122,26,0.85)'); g.addColorStop(1, 'rgba(200,30,30,0)');
        ctx.globalAlpha = alpha; ctx.fillStyle = g;
        const sway = Math.sin(t) * w * 0.5;
        ctx.beginPath(); ctx.moveTo(x - w / 2, base);
        ctx.quadraticCurveTo(x - w * 0.5, base + dir * h * 0.55, x + sway, base + dir * h);
        ctx.quadraticCurveTo(x + w * 0.5, base + dir * h * 0.55, x + w / 2, base);
        ctx.closePath(); ctx.fill();
    }

    // ---------- Skill: Tường Lửa ----------
    K.effects.fcWall = {
        update(f, p) {
            const e = K.enemy(p);
            for (let i = e.bullets.length - 1; i >= 0; i--) {
                const b = e.bullets[i];
                if (!b || b.w > 24 || b.h > 40) continue;
                if (Math.abs(b.y + b.h / 2 - f.y) < 12) {
                    e.bullets.splice(i, 1); f.burned++;
                    K.fx(p, 'fcPuff', 16, { x: b.x + b.w / 2, y: f.y });
                }
            }
        },
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = S.env(f, 8, 16), W = canvas.width;
            const dir = p.id === 1 ? -1 : 1; // lửa bốc về phía địch
            const g = ctx.createLinearGradient(0, f.y + 10 * -dir, 0, f.y + dir * 34);
            g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(0.3, 'rgba(255,120,30,0.35)'); g.addColorStop(1, 'rgba(255,60,20,0)');
            ctx.save();
            ctx.globalAlpha = env; ctx.fillStyle = g; ctx.fillRect(0, Math.min(f.y - 10 * -dir, f.y + dir * 34), W, 44);
            ctx.globalCompositeOperation = 'lighter';
            const rise = S.easeOut(Math.min(1, a / 8));
            const n = S.n(26);
            for (let i = 0; i < n; i++) {
                const x = (i + 0.5) / n * W + Math.sin(a * 0.1 + i) * 3;
                const h = (16 + 14 * (0.5 + 0.5 * Math.sin(a * 0.35 + i * 1.9))) * rise;
                flameTongue(x, f.y + 6 * -dir, h, dir, a * 0.3 + i, env * 0.85, 14);
            }
            ctx.restore();
            ctx.save(); ctx.globalAlpha = env * 0.9; ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(0, f.y + 6 * -dir); ctx.lineTo(W, f.y + 6 * -dir); ctx.stroke(); ctx.restore();
            if (f.burned && a % 40 < 30) S.text(`THIÊU ${f.burned}`, W - 44, f.y + dir * 26, 10, GOLD, env);
        },
    };
    K.effects.fcPuff = {
        draw() { },
        over(f) {
            const a = S.age(f), env = 1 - a / f.maxLife;
            S.glow(f.x, f.y, 10 + a * 1.4, 'rgba(255,190,90,0.95)', env);
            ctx.save(); ctx.globalAlpha = env * 0.5; ctx.fillStyle = '#57534e';
            ctx.beginPath(); ctx.arc(f.x + Math.sin(a) * 2, f.y - a * 0.8, 3 + a * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        },
    };
    // ---------- Tuyệt Kỹ: HOẢ NGỤC TRẬN ----------
    K.effects.fcHell = {
        update(f, p) {
            const e = K.enemy(p), a = S.age(f);
            if (a >= 6 && a <= 216 && (a - 6) % 30 === 0 && e.hp > 0) {
                const x = Math.max(30, Math.min(canvas.width - 30, e.x + e.w / 2 + (e._vx || 0) * 10));
                K.fx(p, 'fcMeteor', 30, { tx: x, ty: e.y + e.h / 2, sx: x + (Math.random() - 0.5) * 120 });
            }
            if (a === 240 && combo(p, '1+2+3+4') && typeof FcZone !== 'undefined') {
                const z = new FcZone(p, canvas.width / 2, e.y + e.h / 2, canvas.width / 2, 22, 150, 1, true);
                z.grow = 0.6; bodyEffects.push(z);
                addFloatingText(canvas.width / 2, e.y + (e.id === 1 ? -34 : e.h + 34), 'TƯỜNG LỬA!', GOLD, 15);
            }
        },
        draw() { },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 20, 24), W = canvas.width, H = canvas.height;
            // trời đỏ cam
            const g = ctx.createLinearGradient(0, e.id === 2 ? 0 : H, 0, H / 2);
            g.addColorStop(0, 'rgba(200,40,10,0.45)'); g.addColorStop(1, 'rgba(60,10,0,0.15)');
            ctx.save(); ctx.globalAlpha = env; ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.restore();
            S.edgeGlow(f.side, 'rgba(255,122,26,0.6)', env, 100);
            // tro bay ngược lên (về phía mép địch)
            ctx.save();
            const up = e.id === 2 ? -1 : 1;
            for (let i = 0; i < S.n(30); i++) {
                const ph = ((a * 0.006) + S.R(i * 3.9)) % 1;
                const x = S.R(i * 7.1) * W + Math.sin(a * 0.03 + i) * 12;
                const y = up < 0 ? H - ph * H : ph * H;
                ctx.globalAlpha = env * Math.sin(ph * Math.PI) * 0.8;
                ctx.fillStyle = i % 4 ? '#fb923c' : '#fde68a';
                ctx.fillRect(x, y, 1.6, 1.6 + S.R(i) * 2);
            }
            ctx.restore();
            void p;
        },
    };
    K.effects.fcMeteor = {
        update(f, p) {
            if (f.life !== 1) return;
            const e = K.enemy(p);
            if (typeof FcZone !== 'undefined') bodyEffects.push(new FcZone(p, f.tx, e.y + e.h / 2, 50, 22, 90, 1.5, false));
            const ex = e.x + e.w / 2;
            if (Math.abs(ex - f.tx) < 40 + e.w / 2 && e.hp > 0) {
                if (typeof fcIgnite === 'function') fcIgnite(p, e, 1);
                K.hit(p, e, 0.35, 0, { isEnvironmental: true });
            }
            K.fx(p, 'fcImpact', 26, { x: f.tx, y: f.ty });
            triggerScreenShake(4, 8);
        },
        draw(f) {
            // vòng cảnh báo 0.5s trên làn địch
            const k = 1 - f.life / f.maxLife;
            ctx.save();
            ctx.globalAlpha = 0.5 + 0.4 * k;
            ctx.strokeStyle = k > 0.7 ? '#fff7ed' : RED; ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 4]); ctx.lineDashOffset = -S.age(f) * 2;
            ctx.beginPath(); ctx.ellipse(f.tx, f.ty, 50 * (1.25 - 0.25 * k), 22, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = `rgba(239,68,68,${0.12 + 0.2 * k})`;
            ctx.beginPath(); ctx.ellipse(f.tx, f.ty, 50 * k, 22 * k, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        },
        over(f) {
            // thiên thạch lao xuống từ mép màn phía địch, kéo vệt lửa
            const k = S.easeOut(1 - f.life / f.maxLife), e = S.foe(f);
            const sy = e.id === 2 ? -30 : canvas.height + 30;
            const x = f.sx + (f.tx - f.sx) * k, y = sy + (f.ty - sy) * k;
            const dx = f.tx - f.sx, dy = f.ty - sy, L = Math.hypot(dx, dy) || 1;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            for (const [w, c] of [[14, 'rgba(234,88,12,0.35)'], [7, 'rgba(251,146,60,0.7)'], [2.5, 'rgba(255,247,220,0.95)']]) {
                ctx.strokeStyle = c; ctx.lineWidth = w;
                ctx.beginPath(); ctx.moveTo(x - dx / L * 60, y - dy / L * 60); ctx.lineTo(x, y); ctx.stroke();
            }
            ctx.restore();
            S.glow(x, y, 18, 'rgba(255,200,120,0.95)', 1);
            ctx.save(); ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        },
    };
    K.effects.fcImpact = {
        draw() { },
        over(f) {
            const a = S.age(f), env = 1 - a / f.maxLife;
            S.glow(f.x, f.y, 26 + a * 2.5, 'rgba(255,170,80,0.95)', env);
            S.ring(f.x, f.y, 10 + a * 2.6, FIRE, 4 * env + 1, env);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < S.n(7); i++) flameTongue(f.x + (i - 3) * 12, f.y + 6, (24 - Math.abs(i - 3) * 5) * env + 4, -1, a * 0.4 + i, env, 11);
            ctx.restore();
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('fire_cannon', {
    c1: '#f97316', c2: '#ef4444', dark: '#200803', slogan: 'Trời đỏ lửa — không chốn dung thân',
    sfx: [[0, 70, 'sawtooth', 0.9, 0.18], [0, 105, 'sawtooth', 0.7, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // hoả cầu rơi
            for (const [x, y, r] of [[-5, 3, 5], [6, -5, 4]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.lineWidth = r * 0.8; g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.6); g.lineTo(x - r * 2, y - r * 2.1); g.stroke(); }
            g.fillRect(-12, 10, 24, 2);
        } else { // tường lửa
            for (const x of [-8, 0, 8]) { g.beginPath(); g.moveTo(x, -9); g.bezierCurveTo(x + 5, -2, x + 4, 4, x, 6); g.bezierCurveTo(x - 4, 4, x - 5, -2, x, -9); g.fill(); }
            g.fillRect(-12, 7, 24, 4);
        }
    },
});
