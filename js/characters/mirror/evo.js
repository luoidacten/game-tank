// ==========================================
// Mirror (mirror) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ẢNH KÉP (buff Đổi + Bắn Nhanh có sẵn): trong 1.5s bắn nhanh sau khi Đổi, mỗi viên kèm 1 viên ẢNH bắn ra
//   từ vị trí đối xứng (60% dame; 1+3: 100%).
// Evo 4 VỠ GƯƠNG (CD 10s): Đổi ngay không cần giữ 1s (không tốn hồi chiêu Đổi) và chỗ cũ vỡ thành 6 mảnh kính
//   bay về địch (35% dame/mảnh). 2+4: kèm Ảnh chiếu địch như Evo 2.
//   Nộ: +8 mỗi viên Ảnh trúng, +6 mỗi lần Đổi.
// Tuyệt Kỹ MÊ CUNG GƯƠNG (5s, làm lại): 2 vách gương dựng hai bên địch thành XÀ LIM GƯƠNG rộng 104px — địch không
//   ra khỏi được và bị chậm 30%. Đạn của bạn bay vào làn địch chạm vách gương thì DỘI lại (tối đa 3 lần, mỗi lần +15% dame).
//   3 bóng gương ở các vị trí đối xứng mỗi 0.33s bắn quạt 3 viên 55% dame phủ kín xà lim; đạn địch chạm bóng gương bị phản (50%).
//   0.3s cuối: GƯƠNG VỠ — vách nổ thành mảnh kính dồn vào giữa: 0.5 + 6% Max HP. Trần 60% Max HP địch.
//   1234: 6s, bóng gương bắn 70% dame.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind mr*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, CY = '#67e8f9', WH = '#f0fdff', MR_CELL = 52;
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function aimed(p, x, y, dmg, extra) {
        const e = K.enemy(p), a = Math.atan2(EvoA.cy(e) - y, EvoA.cx(e) - x), sp = C.bulletSpeed * 1.3;
        return spawnBullet(p, { x: x - 3, y: y - 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg, ...extra });
    }
    // Bóng gương của Mê Cung (tâm), theo vị trí hiện tại của xe
    function ghosts(p) {
        const W = canvas.width, H = canvas.height, cx = EvoA.cx(p), cy = EvoA.cy(p);
        const my = H / 2 + (cy - H / 2) * 0.45, c0 = (p.evoPilot && p.evoPilot.cx0) || W / 2;
        // bóng đối xứng của bạn + 2 bóng ở hai bên xà lim (bắn chéo vào)
        return [[c0 - 140 < 20 ? c0 + 175 : c0 - 140, my], [W - cx, cy], [c0 + 140 > W - 20 ? c0 - 175 : c0 + 140, my]];
    }
    function swap(p) {
        const old = { x: EvoA.cx(p), y: EvoA.cy(p) }, e1 = p.hasUpgrade('evo_mirror_1');
        p.x = canvas.width - (p.x + p.w);
        p.mirrorQuickShot = 90; p.lastShot = 0; p.speedBuffActive = true;
        if (e1) { if (!(p.mirrorBuffTimer > 0)) p.dmgBuff += 1; p.invincibleTimer = Math.max(p.invincibleTimer || 0, 30); }
        p.mirrorBuffTimer = 60;
        explosions.push(new Explosion(old.x, old.y, 50, 'cyan', 0, p));
        explosions.push(new Explosion(EvoA.cx(p), EvoA.cy(p), 50, 'white', 0, p));
        EvoSystem.gain(p, 'swap', 6);
        return old;
    }
    K.register('mirror', {
        balance: { // docs/evo-pilot/mirror.md
            '1+2': { hp: 0.55, damage: 0.7 },
            '1+3': { hp: 1.6, damage: 1.35 },
            '1+4': { hp: 0.6, damage: 0.7 },
            '2+3': { hp: 1.4, damage: 1.25 },
            '3+4': { hp: 0.7, damage: 0.8 },
            '1+2+3+4': { hp: 0.15, damage: 0.15, taken: 4 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, ultMax: 300, cx0: 0, budget: undefined, cdWas: 0 }); },
        update(p) {
            const d = p.evoPilot;
            // Đổi bằng giữ 1s -> Nộ
            if ((p.mirrorCD || 0) > d.cdWas + 30) EvoSystem.gain(p, 'swap', 6);
            d.cdWas = p.mirrorCD || 0;
            // Ảnh Kép: viên mới trong cửa sổ bắn nhanh -> viên ảnh đối xứng
            if (K.has(p, 3) && p.mirrorQuickShot > 0) {
                const mul = K.combo(p, '1+3') ? 1 : 0.6, n = p.bullets.length;
                for (let i = 0; i < n; i++) {
                    const b = p.bullets[i];
                    if (b.mrSeen || b.mrTwin || b.mrShard) continue;
                    b.mrSeen = 1;
                    spawnBullet(p, { x: canvas.width - b.x - b.w, y: b.y, w: b.w, h: b.h, vx: -(b.vx || 0), vy: b.vy, dmg: (b.dmg || p.damage) * mul, mrTwin: 1, tint: CY });
                }
            } else for (const b of p.bullets) b.mrSeen = 1;
            if (d.ult > 0) {
                d.ult--;
                const age = d.ultMax - d.ult, e = K.enemy(p), mul = K.combo(p, '1+2+3+4') ? 0.7 : 0.55;
                const L = d.cx0 - MR_CELL, R = d.cx0 + MR_CELL, top = e.id === 2;
                // xà lim gương: giữ địch giữa 2 vách
                if (e && e.hp > 0 && d.ult > 18) {
                    if (e.x < L) e.x = L;
                    if (e.x + e.w > R) e.x = R - e.w;
                    addStatusSlow(e, 0.7); // lạc trong gương: chậm 30%
                }
                if (age % 20 === 10 && d.ult > 24 && e && e.hp > 0) ghosts(p).forEach(([gx, gy0], i) => {
                    // 3 bóng bắn quạt phủ kín xà lim (trái / giữa / phải)
                    const gy = gy0 + K.dir(p) * 16, sp = C.bulletSpeed * 1.3, ey = EvoA.cy(e);
                    const tx = d.cx0 + (i - 1) * 30, an = Math.atan2(ey - gy, tx - gx);
                    spawnBullet(p, { x: gx - 3, y: gy - 3, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, dmg: p.damage * mul, mrShard: 1, tint: CY });
                });
                // đạn của bạn trong làn địch dội vách gương
                if (d.ult > 18) for (const b of p.bullets) {
                    const by = (b.y || 0) + (b.h || 0) / 2;
                    if (top ? by > canvas.height / 2 : by < canvas.height / 2) continue;
                    if ((b.mrBounce || 0) >= 3 || !b.vx) continue;
                    const bx = (b.x || 0) + (b.w || 0) / 2, nx = bx + b.vx;
                    if (bx <= L || bx >= R) continue; // chỉ dội đạn đang ở TRONG xà lim (đạn từ ngoài bay xuyên vào)
                    for (const wx of [L, R]) {
                        if ((bx - wx) * (nx - wx) <= 0) {
                            b.vx = -b.vx; b.mrBounce = (b.mrBounce || 0) + 1; b.dmg = (b.dmg || p.damage) * 1.15;
                            spawnSparkParticles(wx, by, WH, 3);
                            break;
                        }
                    }
                }
                // đạn địch chạm bóng gương -> phản
                const eb = e.bullets || [];
                for (let i = eb.length - 1; i >= 0; i--) {
                    const b = eb[i];
                    for (const [gx, gy] of ghosts(p)) {
                        if (Math.abs((b.x || 0) - gx) < 18 && Math.abs((b.y || 0) - gy) < 18) {
                            eb.splice(i, 1);
                            aimed(p, gx, gy, (b.dmg || 1) * 0.5, { mrShard: 1, tint: WH });
                            spawnSparkParticles(gx, gy, WH, 5);
                            break;
                        }
                    }
                }
                // Gương vỡ: mảnh kính dồn vào giữa xà lim
                if (d.ult === 18 && e && e.hp > 0) {
                    K.fx(p, 'mrBreak', 30, { cx0: d.cx0, ey: EvoA.cy(e), seed: (Math.random() * 999) | 0 });
                    if (EvoA.cx(e) > L - 4 && EvoA.cx(e) < R + 4) EvoA.hit(p, e, 0.5 + e.maxHp * 0.06, 0, { isPiercing: true });
                    addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -22 : e.h + 26), 'GƯƠNG VỠ!', WH, 16);
                    triggerScreenShake(7, 12);
                    EvoA.sfx('playExplosion');
                }
            }
        },
        skill(p) {
            const old = swap(p), e = K.enemy(p);
            for (let i = 0; i < 6; i++) {
                const b = aimed(p, old.x + (i - 2.5) * 6, old.y, p.damage * 0.35, { mrShard: 1, w: 5, h: 8, tint: WH });
                const a = (i - 2.5) * 0.09, c = Math.cos(a), s = Math.sin(a);
                const vx = b.vx * c - b.vy * s, vy = b.vx * s + b.vy * c; b.vx = vx; b.vy = vy;
            }
            if (K.combo(p, '2+4') && e) p.enemyClone = { x: e.x, y: e.y, w: e.w, h: e.h, active: true };
            K.fx(p, 'mrShatter', 26, { x: old.x, y: old.y, seed: (Math.random() * 999) | 0 });
            txt(p, 'VỠ GƯƠNG!', CY, 13);
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            const e = K.enemy(p);
            d.ult = d.ultMax = K.combo(p, '1+2+3+4') ? 360 : 300;
            d.cx0 = Math.max(MR_CELL, Math.min(canvas.width - MR_CELL, e ? EvoA.cx(e) : canvas.width / 2));
            EvoA.cap(p, d.ult + 60);
            K.fx(p, 'mrMaze', d.ult, { cx0: d.cx0 });
            if (e) addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -18 : e.h + 22), 'XÀ LIM GƯƠNG', CY, 14);
            triggerScreenShake(3, 8);
        },
        dealt(p, e) { if (p.evoPilot.twinHit) { p.evoPilot.twinHit = 0; EvoSystem.gain(p, 'twin', 8); } },
        botSkill(p, e) {
            return (e.bullets || []).some(b => Math.abs((b.x || 0) - EvoA.cx(p)) < 26 && Math.abs((b.y || 0) - EvoA.cy(p)) < 140);
        },
    });
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.mrTwin && attacker && attacker.weapon === 'mirror' && attacker.evoPilot && attacker !== this) attacker.evoPilot.twinHit = 1;
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.mrMaze = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 22);
            const W = canvas.width, H = canvas.height, open = Math.min(1, age / 20);
            ctx.save();
            // 4 ô gương: vạch kính dọc + ngang qua tâm, ánh phản chiếu chéo
            ctx.globalAlpha = 0.18 * a; ctx.fillStyle = '#a5f3fc';
            ctx.fillRect(0, 0, W / 2, H / 2); ctx.fillRect(W / 2, H / 2, W / 2, H / 2);
            ctx.globalAlpha = a;
            ctx.strokeStyle = WH; ctx.lineWidth = 3; EvoA.glow(CY, 16);
            ctx.beginPath(); ctx.moveTo(W / 2, H / 2 - H / 2 * open); ctx.lineTo(W / 2, H / 2 + H / 2 * open);
            ctx.moveTo(W / 2 - W / 2 * open, H / 2); ctx.lineTo(W / 2 + W / 2 * open, H / 2); ctx.stroke();
            ctx.shadowBlur = 0; ctx.globalAlpha = 0.25 * a; ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff';
            const sh = (age * 6) % (W + H);
            ctx.beginPath(); ctx.moveTo(sh - H, 0); ctx.lineTo(sh, H); ctx.stroke();
            // xà lim gương hai bên địch (nửa sân địch)
            if (f.cx0) {
                const top = p.id === 1, y0 = top ? 0 : H / 2, hh = H / 2, gl = Math.min(1, age / 16) * Math.min(1, (f.life - 18) / 4 + 0.001);
                if (gl > 0) for (const wx of [f.cx0 - MR_CELL, f.cx0 + MR_CELL]) {
                    ctx.globalAlpha = a * gl;
                    const g = ctx.createLinearGradient(wx - 7, 0, wx + 7, 0);
                    g.addColorStop(0, 'rgba(165,243,252,0)'); g.addColorStop(0.5, 'rgba(224,250,255,0.55)'); g.addColorStop(1, 'rgba(165,243,252,0)');
                    ctx.fillStyle = g; ctx.fillRect(wx - 7, y0, 14, hh);
                    ctx.strokeStyle = WH; ctx.lineWidth = 2; EvoA.glow(CY, 14);
                    ctx.beginPath(); ctx.moveTo(wx, y0); ctx.lineTo(wx, y0 + hh); ctx.stroke();
                    ctx.shadowBlur = 0; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
                    const sy = y0 + ((age * 5) % (hh + 60)) - 30;
                    ctx.beginPath(); ctx.moveTo(wx, sy); ctx.lineTo(wx, sy + 30); ctx.stroke();
                }
            }
            // bóng gương
            ctx.globalAlpha = a;
            for (const [gx, gy] of ghosts(p)) {
                ctx.save(); ctx.translate(gx, gy);
                EvoA.glow(CY, 14);
                ctx.fillStyle = 'rgba(165,243,252,0.35)'; ctx.strokeStyle = WH; ctx.lineWidth = 1.5;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.fillStyle = WH; ctx.fillRect(-2, K.dir(p) < 0 ? -p.h / 2 - 8 : p.h / 2, 4, 8);
                ctx.beginPath(); ctx.arc(0, 0, p.w * 0.25, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
            }
            ctx.restore();
        },
    };
    // Gương vỡ: mảnh kính từ 2 vách dồn vào giữa
    EvoBodyKit.effects.mrBreak = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.strokeStyle = WH; ctx.fillStyle = 'rgba(224,250,255,0.6)'; ctx.lineWidth = 1.4; EvoA.glow(CY, 12);
            ctx.globalAlpha = 1 - k * 0.8;
            for (let i = 0; i < 16; i++) {
                const side = i % 2 ? 1 : -1, sx = f.cx0 + side * MR_CELL, sy = f.ey + (EvoA.R(f.seed, i) - 0.5) * 140;
                const x = sx + (f.cx0 - sx) * Math.min(1, k * 1.6), y = sy + (f.ey - sy) * Math.min(1, k * 1.6), s = 4 + EvoA.R(f.seed, i + 30) * 5;
                ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s); ctx.lineTo(x - s * 0.6, y + s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
            if (k > 0.5) EvoA.ring(f.cx0, f.ey, 10 + (k - 0.5) * 120, WH, 3 * (1 - k) + 1, 1 - k, 16);
        },
    };
    EvoBodyKit.effects.mrShatter = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = WH; ctx.lineWidth = 1.5; EvoA.glow(CY, 10);
            for (let i = 0; i < 10; i++) { // mảnh kính tam giác toả ra
                const an = EvoA.R(f.seed, i) * Math.PI * 2, r = 6 + k * 40 * (0.5 + EvoA.R(f.seed, i + 9));
                const x = f.x + Math.cos(an) * r, y = f.y + Math.sin(an) * r, s = 5;
                ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s); ctx.lineTo(x - s * 0.6, y + s * 0.4); ctx.closePath(); ctx.stroke();
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('mirror', {
    c1: '#67e8f9', c2: '#f0fdff', dark: '#03161a', slogan: 'Bốn tấm gương — một kẻ thật',
    sfx: [[0, 1568, 'sine', 0.15, 0.06], [80, 2093, 'sine', 0.15, 0.05], [160, 2637, 'sine', 0.2, 0.05], [400, 110, 'triangle', 0.4, 0.12]],
    icon(g, mode) {
        if (mode === 'ult') { // 4 ô gương
            g.lineWidth = 1.6; g.strokeRect(-11, -11, 22, 22);
            g.beginPath(); g.moveTo(0, -11); g.lineTo(0, 11); g.moveTo(-11, 0); g.lineTo(11, 0); g.stroke();
            for (const [x, y] of [[-5.5, -5.5], [5.5, 5.5]]) g.fillRect(x - 2.5, y - 2.5, 5, 5);
        } else { // gương vỡ
            g.lineWidth = 1.6; g.strokeRect(-8, -11, 16, 22);
            g.beginPath(); g.moveTo(-8, -3); g.lineTo(-1, 1); g.lineTo(3, -6); g.moveTo(-1, 1); g.lineTo(2, 11); g.moveTo(-1, 1); g.lineTo(8, 4); g.stroke();
        }
    },
});
