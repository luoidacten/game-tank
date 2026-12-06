// ==========================================
// Cổng Không Gian (portal) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 ĐẠN XUYÊN BIÊN (buff xuyên biên có sẵn): đạn chạm biên trái/phải chui ra biên đối diện (như xe), +20% dame
//   mỗi lần xuyên (tối đa 3). Sau khi xe xuyên biên, 1s đầu đạn bắn chéo 14° về phía biên vừa đi qua.
//   1+3: đạn Cổng Bắn cũng xuyên biên.
// Evo 4 GẤP KHÔNG GIAN (CD 7s): dịch chuyển tức thì sang vị trí đối xứng (X -> W−X), kích hoạt luôn hiệu ứng xuyên biên
//   (Evo 1/2). 2+3: hồi đầy đạn. Nộ: +8 mỗi lần xe xuyên biên, +6 mỗi đạn đã xuyên biên trúng địch.
// Tuyệt Kỹ KHÔNG GIAN GẤP KHÚC (6s): sân nứt thành ô kính tím; 5 cổng mở thành dãy SAU LƯNG BẠN (làn của bạn).
//   Mỗi 0.23s một cổng khoá vị trí địch (vạch ngắm đỏ 0.33s, né được) rồi bắn đạn chéo về đó (55% dame, nhanh x1.35);
//   nửa sau 2 cổng/lượt; 0.5s cuối MỌI cổng cùng khai hoả. Trần 60% Max HP. 1234: 7 cổng, đạn cổng nổ.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind pt*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, VIO = '#c084fc', CYA = '#22d3ee';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    K.register('portal', {
        balance: { // docs/evo-pilot/portal.md
            '1+2': { hp: 0.5, damage: 0.6 },
            '1+3': { hp: 0.5, damage: 0.5 },
            '1+4': { hp: 0.5, damage: 0.55 },
            '2+3': { hp: 1.6, damage: 1.5 },
            '3+4': { hp: 1.4, damage: 1.35 },
            '1+2+3+4': { hp: 0.15, damage: 0.15, taken: 4 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, ultMax: 0, budget: undefined, wraps: p.portalWrapCount || 0, tilt: 0, tiltDir: 0, q: [] }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p), W = canvas.width, H = canvas.height;
            // xe xuyên biên -> Nộ + mở cửa sổ bắn chéo
            const wc = p.portalWrapCount || 0;
            if (wc > d.wraps) {
                EvoSystem.gain(p, 'wrap', 8 * (wc - d.wraps));
                d.tilt = 60; d.tiltDir = EvoA.cx(p) < W / 2 ? -1 : 1; // vừa ra ở biên trái -> bắn chéo về trái
            }
            d.wraps = wc;
            if (d.tilt > 0) d.tilt--;
            if (K.has(p, 3)) {
                const gate = K.combo(p, '1+3');
                for (const b of p.bullets) {
                    if (!b.ptSeen) { // đạn mới
                        b.ptSeen = 1;
                        if (d.tilt > 0 && !b.isPortalShot && !b.ptRear && Math.abs(b.vx || 0) < 0.5) {
                            const sp = Math.hypot(b.vx || 0, b.vy || 0), a = 0.245;
                            b.vx = d.tiltDir * Math.sin(a) * sp; b.vy = Math.sign(b.vy || K.dir(p)) * Math.cos(a) * sp;
                        }
                    }
                    if ((b.isPortalShot && !gate) || b.ptRear || (b.ptWraps || 0) >= 3) continue;
                    const nx = b.x + (b.vx || 0);
                    if (nx <= 0 && b.vx < 0) b.x = W - (b.w || 5) - 2;
                    else if (nx + (b.w || 5) >= W && b.vx > 0) b.x = 2;
                    else continue;
                    b.ptWraps = (b.ptWraps || 0) + 1; b.dmg = (b.dmg || p.damage) * 1.2;
                    spawnSparkParticles(b.x, b.y, VIO, 4);
                }
            }
            // Không Gian Gấp Khúc: dãy cổng sau lưng bạn, lần lượt khoá mục tiêu (báo trước 0.3s) rồi bắn về phía địch
            if (d.ult > 0) {
                d.ult--;
                const age = d.ultMax - d.ult, n = d.gx.length, big = K.combo(p, '1+2+3+4');
                const shoot = (i, delay) => {
                    if (!e || e.hp <= 0) return;
                    const gx = d.gx[i], gy = d.gy, tx = EvoA.cx(e) + (EvoA.R(age, i) - 0.5) * 30, ty = EvoA.cy(e);
                    d.q.push({ i, x: gx, y: gy, tx, ty, t: delay });
                    K.fx(p, 'ptAim', delay + 6, { x: gx, y: gy, tx, ty, warn: delay });
                };
                if (age > 24 && d.ult > 30 && age % 14 === 0) {
                    // xoay vòng cổng theo thứ tự xáo trộn tất định; càng về cuối càng dồn dập (2 cổng/lượt)
                    const k = Math.floor(age / 14), pick = (k * 3 + (d.seed % n)) % n;
                    shoot(pick, 20);
                    if (age > d.ultMax * 0.5) shoot((pick + Math.floor(n / 2)) % n, 24);
                }
                if (d.ult === 28) { // loạt kết: mọi cổng cùng khai hoả
                    for (let i = 0; i < n; i++) shoot(i, 22 + i * 2);
                    triggerScreenShake(3, 6);
                }
                for (let i = d.q.length - 1; i >= 0; i--) {
                    const s = d.q[i];
                    if (--s.t > 0) continue;
                    d.q.splice(i, 1);
                    const dx = s.tx - s.x, dy = s.ty - s.y, L = Math.hypot(dx, dy) || 1, sp = C.bulletSpeed * 1.35;
                    spawnBullet(p, { x: s.x - 4, y: s.y - 4, w: 8, h: 8, vx: dx / L * sp, vy: dy / L * sp, dmg: p.damage * 0.55, ptRear: 1, ptSeen: 1, ptGate: 1, isExplosive: big });
                    spawnSparkParticles(s.x, s.y, CYA, 5);
                }
            } else d.q.length = 0;
        },
        skill(p) {
            const old = EvoA.cx(p);
            explosions.push(new Explosion(old, EvoA.cy(p), 45, 'rgba(192, 132, 252,', 0, p));
            p.x = canvas.width - (p.x + p.w);
            p.portalWrapCount = (p.portalWrapCount || 0) + 1;
            p.triggerPortalEffect();
            if (K.combo(p, '2+3')) p.ammo = p.maxAmmo;
            if (K.combo(p, '1+4')) p.nextShotExplosive = true;
            const d = p.evoPilot;
            d.wraps = p.portalWrapCount; EvoSystem.gain(p, 'wrap', 8);
            d.tiltDir = EvoA.cx(p) < canvas.width / 2 ? -1 : 1;
            d.tilt = K.combo(p, '3+4') ? 90 : (K.has(p, 3) ? 60 : 0);
            K.fx(p, 'ptFold', 22, { ox: old });
            explosions.push(new Explosion(EvoA.cx(p), EvoA.cy(p), 45, 'rgba(34, 211, 238,', 0, p));
            txt(p, 'GẤP KHÔNG GIAN', VIO, 13);
        },
        ultimate(p) {
            const d = p.evoPilot, W = canvas.width, big = K.combo(p, '1+2+3+4');
            EvoA.budget(p, 0.6);
            d.ult = d.ultMax = 360;
            EvoA.cap(p, d.ult + 90);
            // cổng mở ở làn của bạn, ngay sau lưng xe (P1: phía dưới, P2: phía trên)
            const n = big ? 7 : 5;
            d.gx = []; d.seed = (Math.random() * 999) | 0;
            for (let i = 0; i < n; i++) d.gx.push(Math.round(W * (i + 0.5) / n));
            d.gy = p.id === 1 ? Math.min(canvas.height - 14, p.y + p.h + 22) : Math.max(14, p.y - 22);
            d.q = [];
            K.fx(p, 'ptWarp', d.ult, { seed: d.seed, gx: d.gx.slice(), gy: d.gy });
            triggerScreenShake(4, 8);
            txt(p, 'KHÔNG GIAN GẤP KHÚC', VIO, 15);
        },
        botSkill(p, e) {
            return (e.bullets || []).some(b => Math.abs((b.x || 0) - EvoA.cx(p)) < 26 && Math.abs((b.y || 0) - EvoA.cy(p)) < 150);
        },
    });
    // đạn đã xuyên biên trúng -> Nộ
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.ptWraps && attacker && attacker.weapon === 'portal' && attacker !== this && attacker.evoPilot) EvoSystem.gain(attacker, 'wrapHit', 6);
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh ----------
    function gate(x, y, r, a, t) {
        if (!(r > 5)) return; // lúc mở/đóng cổng bán kính có thể quá nhỏ/âm
        ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
        g.addColorStop(0, 'rgba(10,0,30,0.95)'); g.addColorStop(0.6, 'rgba(126,34,206,0.8)'); g.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; EvoA.glow(VIO, 10);
        for (let i = 0; i < 2; i++) { ctx.strokeStyle = i ? CYA : VIO; ctx.beginPath(); ctx.ellipse(0, 0, r - i * 4, (r - i * 4) * 0.5, 0, t + i * 2, t + i * 2 + 3.8); ctx.stroke(); }
        ctx.restore();
    }
    EvoBodyKit.effects.ptRift = {
        draw(f) {
            const age = f.maxLife - f.life, open = Math.min(1, age / 10, f.life / 6);
            gate(f.x, f.y, 6 + 12 * open, open, age * 0.3);
            if (age < 20) { // cảnh báo: vạch đỏ ngắn hướng vào sân
                ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(age * 0.8); ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 2;
                const dir = f.y < canvas.height / 2 ? 1 : -1;
                ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x, f.y + dir * 70); ctx.stroke(); ctx.restore();
            }
        },
    };
    EvoBodyKit.effects.ptFold = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, y = EvoA.cy(p);
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = VIO; ctx.lineWidth = 2; EvoA.glow(VIO, 12);
            ctx.setLineDash([6, 6]); ctx.lineDashOffset = -k * 40;
            ctx.beginPath(); ctx.moveTo(f.ox, y); ctx.quadraticCurveTo(canvas.width / 2, y + K.dir(p) * 60 * (1 - k), EvoA.cx(p), y); ctx.stroke();
            ctx.restore();
            gate(f.ox, y, 20 * (1 - k), 1 - k, k * 6);
            gate(EvoA.cx(p), y, 20 * (1 - k), 1 - k, -k * 6);
        },
    };
    EvoBodyKit.effects.ptWarp = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 22);
            const W = canvas.width, H = canvas.height, spread = Math.min(1, age / 24);
            ctx.save();
            ctx.globalAlpha = 0.22 * a; ctx.fillStyle = '#2e1065'; ctx.fillRect(0, 0, W, H);
            // ô kính tím: vết nứt toả từ các tâm ngẫu nhiên
            ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = VIO; ctx.lineWidth = 1.2; EvoA.glow(VIO, 6);
            for (let c = 0; c < 4; c++) {
                const cx = EvoA.R(f.seed, c) * W, cy = EvoA.R(f.seed, c + 20) * H;
                ctx.beginPath();
                for (let i = 0; i < 7; i++) {
                    const an = EvoA.R(f.seed, c * 10 + i + 40) * Math.PI * 2, L = (60 + EvoA.R(f.seed, c * 10 + i + 90) * 140) * spread;
                    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * L * 0.5 + 8, cy + Math.sin(an) * L * 0.5 - 6); ctx.lineTo(cx + Math.cos(an) * L, cy + Math.sin(an) * L);
                }
                ctx.stroke();
            }
            // viền biên nhấp nháy cổng
            ctx.shadowBlur = 0;
            const fl = 0.5 + 0.5 * Math.sin(age * 0.35);
            for (const [x, c] of [[0, VIO], [W - 6, CYA]]) {
                ctx.globalAlpha = a * (0.4 + 0.5 * fl); ctx.fillStyle = c; ctx.fillRect(x, 0, 6, H);
            }
            // dãy cổng sau lưng người tung
            if (f.gx) {
                const open = Math.min(1, age / 20, f.life / 14);
                ctx.globalAlpha = a * 0.35; ctx.fillStyle = VIO;
                ctx.fillRect(0, f.gy - 3, W, 6);
                ctx.globalAlpha = 1;
                for (let i = 0; i < f.gx.length; i++) {
                    const pulse = 0.85 + 0.15 * Math.sin(age * 0.2 + i);
                    gate(f.gx[i], f.gy, 20 * open * pulse, 0.95 * open, age * 0.12 + i * 1.3);
                }
            }
            ctx.restore();
        },
    };
    // Cổng khoá mục tiêu: cổng sáng dần + vạch ngắm đỏ nhấp nháy tới điểm khoá (né bằng cách rời điểm đó)
    EvoBodyKit.effects.ptAim = {
        draw(f) {
            const age = f.maxLife - f.life, k = Math.min(1, age / f.warn);
            ctx.save();
            const dx = f.tx - f.x, dy = f.ty - f.y, L = Math.hypot(dx, dy) || 1, len = Math.min(L, 90 + 260 * k);
            if (age <= f.warn) {
                ctx.globalAlpha = 0.35 + 0.5 * k * (0.6 + 0.4 * Math.sin(age * 1.1));
                ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 1 + 2 * k; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -age * 1.5;
                ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + dx / L * len, f.y + dy / L * len); ctx.stroke();
                ctx.setLineDash([]);
                EvoA.ring(f.tx, f.ty, 16 * (1.4 - k * 0.6), '#ff2d55', 2, 0.4 + 0.5 * k, 8);
            }
            EvoA.bloom(f.x, f.y, 16 + 14 * k, '192,132,252', 0.35 + 0.45 * k);
            EvoA.ring(f.x, f.y, 26 * (1 - k) + 8, CYA, 2, k, 10);
            ctx.restore();
        },
    };
})();

EvoFx.theme('portal', {
    c1: '#c084fc', c2: '#22d3ee', dark: '#0d0420', slogan: 'Không gian gập lại — đạn đến từ sau lưng',
    sfx: [[0, 220, 'sine', 0.3, 0.1], [100, 440, 'sine', 0.2, 0.06], [200, 880, 'triangle', 0.2, 0.05], [450, 70, 'sawtooth', 0.5, 0.14]],
    icon(g, mode) {
        if (mode === 'ult') { // ô kính nứt + đạn đi ngược
            g.lineWidth = 1.4; g.strokeRect(-11, -11, 22, 22);
            g.beginPath(); g.moveTo(-11, -2); g.lineTo(-2, 0); g.lineTo(3, -11); g.moveTo(-2, 0); g.lineTo(11, 6); g.moveTo(-2, 0); g.lineTo(-5, 11); g.stroke();
            g.beginPath(); g.moveTo(6, -6); g.lineTo(9, -1); g.lineTo(3, -1); g.closePath(); g.fill();
        } else { // hai cổng nối bằng vòng cung
            g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(-8, 4, 3.5, 7, 0, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.ellipse(8, 4, 3.5, 7, 0, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(0, -14, 8, -4); g.stroke();
        }
    },
});
