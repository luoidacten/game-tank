// ==========================================
// Vua Đầu Bếp (sukuna) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 GIẢI LƯỚI (buff nhát Giải có sẵn): chém Giải rồi GIỮ tiếp ~0.17s -> 3 nhát Giải tự cắt thành lưới chéo
//   (tốn 3× Chú Lực một nhát). 1+3 Fuga: nhát lưới trúng để lại lửa 2s (0.1 dame/0.5s).
// Evo 4 PHÁCH THÍCH ỨNG (CD 9s): nhát chém lớn 0.3 + 8% Max HP địch, xuyên khiên.
//   Nộ: +1 mỗi Chú Lực tiêu, +12 mỗi Hắc Thiểm.
// Tuyệt Kỹ CHÂN THÂN: TỨ THỦ LƯỠNG DIỆN (cần Chú Lực ≥ 60; KHÁC Lãnh Địa/Nhát Chém Thế Giới của Full Evo):
//   4s hiện chân thân 4 tay. Mỗi 0.33s một bàn tay vạch 1 ĐƯỜNG CẮT dốc (50°–130°) xuyên qua vị trí địch trên làn địch
//   (vạch đỏ báo trước 0.4s — lách ngang là né), rồi Giải cắt dọc đường: 0.35 dame + khắc 1 VẾT CHÉM (tối đa 6).
//   Hết chiêu, mặt thứ hai mở mắt: LƯỠNG DIỆN · PHÁCH nổ mọi Vết Chém 0.25 dame/vết, xuyên khiên; địch ≤ 25% sau đó
//   bị băm nát (kết liễu). Trần 60% Max HP.
//   2+4: đường cắt xoá đạn thường của địch nằm trên nó. 1234: 5s và kết thúc bằng 1 Fuga miễn phí.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind sk*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, RED = '#ff2a3d', BONE = '#f5e6d3', FIRE = '#ff8a00';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    function slash(p, x, vx, vy, extra) {
        const e2 = p.hasUpgrade('evo_sukuna_2'), w = (extra && extra.w) || (e2 ? 60 : 30);
        const b = {
            type: 'sukuna_dismantle', x: x - w / 2, y: p.id === 1 ? p.y - 15 : p.y + p.h, w, h: 6,
            vx, vy, dmg: 0.3, owner: p, hitIds: [], isSukunaSlash: true, skSeen: 1, ...extra,
        };
        p.bullets.push(b);
        return b;
    }
    // Hắc Thiểm của Vua Đầu Bếp -> Nộ
    const bf = Player.prototype.jjkTryBlackFlash;
    Player.prototype.jjkTryBlackFlash = function () {
        const ok = bf.apply(this, arguments);
        if (ok && this.weapon === 'sukuna' && this.evoPilot && K.has(this, 4)) EvoSystem.gain(this, 'bf', 12);
        return ok;
    };
    K.register('sukuna', {
        balance: { // docs/evo-pilot/sukuna.md
            '1+2': { hp: 0.45, damage: 0.55 },
            '1+3': { hp: 0.7, damage: 0.7 },
            '1+4': { hp: 0.65, damage: 0.65 },
            '2+3': { hp: 0.45, damage: 0.5 },
            '2+4': { hp: 0.25, damage: 0.3, taken: 1.3 },
            '3+4': { hp: 0.65, damage: 0.65 },
            '1+2+3+4': { hp: 0.2, damage: 0.2, taken: 3 },
        },
        setup(p) { Object.assign(p.evoPilot, { ult: 0, ultMax: 0, budget: undefined, slashT: 0, lastCE: p.cursedEnergy || 0, marks: 0, lines: [], seed: 0 }); },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p), dir = K.dir(p), e2 = p.hasUpgrade('evo_sukuna_2');
            // Nộ: Chú Lực tiêu
            const ce = p.cursedEnergy || 0;
            if (ce < d.lastCE - 0.5) EvoSystem.gain(p, 'ce', d.lastCE - ce);
            d.lastCE = ce;
            // Giải Lưới: phát hiện nhát Giải vừa chém (thẳng, vx 0)
            for (const b of p.bullets) {
                if (b.type !== 'sukuna_dismantle' || b.skSeen) continue;
                b.skSeen = 1;
                if (!b.vx && !p.domainActive) d.slashT = 1;
            }
            if (d.slashT > 0) {
                if (!inp || !inp.s) d.slashT = 0;
                else if (++d.slashT === 11 && K.has(p, 3)) {
                    d.slashT = 0;
                    const cost = 3 * (e2 ? 7 : 9);
                    if (ce >= cost) {
                        p.cursedEnergy -= cost;
                        const cx = EvoA.cx(p), fuga = K.combo(p, '1+3') ? { skFuga: 1 } : {};
                        if (K.combo(p, '2+3')) { const w = e2 ? 120 : 60; fuga.w = w; }
                        slash(p, cx - 46, 5, dir * 17, fuga);
                        slash(p, cx, 0, dir * 19, fuga);
                        slash(p, cx + 46, -5, dir * 17, fuga);
                        K.fx(p, 'skNet', 18, {});
                        txt(p, 'GIẢI LƯỚI', RED, 12);
                    }
                }
            }
            if (d.ult > 0) {
                d.ult--;
                const age = d.ultMax - d.ult;
                // vạch đường cắt mới (khoá qua vị trí địch lúc vạch)
                if (age % 20 === 6 && d.ult > 30 && e && e.hp > 0) {
                    const sgn = (Math.floor(age / 20) % 2) ? 1 : -1, ang = Math.PI / 2 + sgn * (0.12 + EvoA.R(d.seed, age) * 0.55);
                    const ln = { x: EvoA.cx(e) + (EvoA.R(d.seed, age + 7) - 0.5) * 16, y: EvoA.cy(e), ang, t: 24, arm: Math.floor(age / 20) % 4 };
                    d.lines.push(ln);
                    K.fx(p, 'skLine', 38, { lx: ln.x, ly: ln.y, ang, warn: 24, arm: ln.arm });
                }
                for (let i = d.lines.length - 1; i >= 0; i--) {
                    const ln = d.lines[i];
                    if (--ln.t > 0) continue;
                    d.lines.splice(i, 1);
                    const cx = Math.cos(ln.ang), cy = Math.sin(ln.ang);
                    const dist = (q) => Math.abs((q.x + (q.w || 0) / 2 - ln.x) * cy - (q.y + (q.h || 0) / 2 - ln.y) * cx);
                    if (e && e.hp > 0 && dist(e) < e.w / 2 + 7) {
                        EvoA.hit(p, e, 0.35, 0, { isPiercing: true });
                        d.marks = Math.min(6, d.marks + 1);
                        if (typeof fxSlashHit === 'function') fxSlashHit(EvoA.cx(e), EvoA.cy(e), '#ffffff', 18);
                        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -14 : e.h + 18), 'VẾT CHÉM ×' + d.marks, RED, 12);
                    }
                    if (K.combo(p, '2+4') && e && e.bullets) for (let j = e.bullets.length - 1; j >= 0; j--) {
                        const bb = e.bullets[j];
                        if (!bb.hook && !bb.isUltimate && !bb.isFuga && dist(bb) < 10) { spawnSparkParticles(bb.x, bb.y, '#ffffff', 2); e.bullets.splice(j, 1); }
                    }
                    triggerScreenShake(2, 4);
                }
                if (d.ult === 0) {
                    d.lines.length = 0;
                    // Lưỡng Diện · Phách: nổ mọi Vết Chém
                    if (e && e.hp > 0) {
                        const m = d.marks;
                        K.fx(p, 'skTwin', 50, { marks: m });
                        if (m > 0) EvoA.hit(p, e, 0.25 * m, 0, { bypassShield: true, isPiercing: true });
                        if (e.hp > 0 && e.hp / e.maxHp <= 0.25) EvoA.hit(p, e, 0, 0.25, {});
                        addFloatingText(EvoA.cx(e), EvoA.cy(e) - 28, 'LƯỠNG DIỆN · PHÁCH', RED, 17);
                        triggerScreenShake(8, 14);
                    }
                    d.marks = 0;
                    if (K.combo(p, '1+2+3+4')) { // Fuga miễn phí kết thúc chân thân
                        const s = 45;
                        p.bullets.push({ type: 'sukuna_fuga', x: EvoA.cx(p) - s / 2, y: p.id === 1 ? p.y - 10 : p.y + p.h, w: s, h: s, vx: 0, vy: dir * 7, dmg: 2.1, owner: p, hitIds: [], isFuga: true, skSeen: 1 });
                        txt(p, 'FUGA', FIRE, 16);
                    }
                }
            }
        },
        skill(p) {
            const e = K.enemy(p), dmg = 0.3 + 0.08 * ((e && e.maxHp) || 5);
            const b = slash(p, EvoA.cx(p), 0, K.dir(p) * 21, { dmg, skCleave: 1 });
            b.w = 96; b.h = 10; b.x = EvoA.cx(p) - 48;
            if (K.combo(p, '1+4')) b.skRefund = 1;
            if (K.combo(p, '3+4')) { slash(p, EvoA.cx(p) - 40, 5, K.dir(p) * 18); slash(p, EvoA.cx(p) + 40, -5, K.dir(p) * 18); }
            K.fx(p, 'skCleave', 20, {});
            txt(p, 'PHÁCH!', RED, 15);
            triggerScreenShake(3, 6);
            if (soundSystem && !soundSystem.muted && soundSystem.playLaser) soundSystem.playLaser();
        },
        ultimateReady(p) { return (p.cursedEnergy || 0) >= 60; },
        ultimate(p) {
            if (!this.ultimateReady(p)) return false;
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = d.ultMax = K.combo(p, '1+2+3+4') ? 300 : 240;
            d.marks = 0; d.lines = []; d.seed = (Math.random() * 999) | 0;
            EvoA.cap(p, d.ult + 90);
            K.fx(p, 'skArms', d.ult + 10, { seed: d.seed });
            txt(p, 'CHÂN THÂN · TỨ THỦ', RED, 15);
            triggerScreenShake(6, 12);
        },
        bot(p, e, aligned, inp) {
            if (K.has(p, 3) && p.evoPilot.slashT > 0 && (p.cursedEnergy || 0) >= 30) inp.s = true;
        },
        botSkill(p, e) { return Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 50; },
    });
    // Phách xuyên khiên; lưới Fuga để lại lửa
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.skCleave) options = { ...options, bypassShield: true };
        if (b && b.skRefund && !b._skRef && attacker && attacker !== this) { b._skRef = 1; attacker.cursedEnergy = Math.min(100, (attacker.cursedEnergy || 0) + 15); }
        if (b && b.skFuga && !b._skFire && attacker && attacker.weapon === 'sukuna' && attacker !== this) {
            b._skFire = 1;
            K.fx(attacker, 'skFire', 120, { x: this.x + this.w / 2, y: this.y + this.h / 2 });
        }
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.skFire = {
        update(f, p) {
            const e = K.enemy(p);
            if ((f.maxLife - f.life) % 30 === 29 && e && e.hp > 0 && Math.hypot(EvoA.cx(e) - f.x, EvoA.cy(e) - f.y) < 45) e.takeDamage(0.1, p);
        },
        draw(f) {
            const a = Math.min(1, f.life / 20), t = f.maxLife - f.life;
            ctx.save(); ctx.globalAlpha = 0.6 * a;
            EvoA.bloom(f.x, f.y, 40, '255,120,0', 0.35);
            ctx.fillStyle = FIRE;
            for (let i = 0; i < 7; i++) {
                const x = f.x + Math.sin(i * 2.1 + t * 0.07) * 28, h = 8 + 6 * Math.abs(Math.sin(t * 0.2 + i));
                ctx.beginPath(); ctx.moveTo(x - 4, f.y + 8); ctx.quadraticCurveTo(x, f.y + 8 - h * 2, x + 4, f.y + 8); ctx.fill();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.skNet = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, dir = K.dir(p), x = EvoA.cx(p), y = EvoA.cy(p) + dir * 30;
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; EvoA.glow(RED, 10);
            ctx.beginPath();
            ctx.moveTo(x - 46, y); ctx.lineTo(x + 46, y + dir * 70 * (0.3 + k));
            ctx.moveTo(x + 46, y); ctx.lineTo(x - 46, y + dir * 70 * (0.3 + k));
            ctx.stroke(); ctx.restore();
        },
    };
    EvoBodyKit.effects.skCleave = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p) + K.dir(p) * 34;
            ctx.save(); ctx.globalAlpha = 1 - k; EvoA.glow(RED, 18);
            ctx.strokeStyle = RED; ctx.lineWidth = 8 * (1 - k) + 1;
            ctx.beginPath(); ctx.arc(x, y + K.dir(p) * 30, 60, Math.PI * 1.15, Math.PI * 1.85, false); ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x - 60 - k * 20, y); ctx.lineTo(x + 60 + k * 20, y); ctx.stroke();
            ctx.restore();
        },
    };
    // Chân thân: 4 cánh tay hư ảnh quanh xe + hoa văn mặt đỏ, màn đỏ thẫm làn địch
    EvoBodyKit.effects.skArms = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 18);
            const W = canvas.width, H = canvas.height, top = p.id === 1;
            ctx.save();
            ctx.globalAlpha = 0.4 * a;
            const g = ctx.createLinearGradient(0, top ? 0 : H, 0, H / 2);
            g.addColorStop(0, '#4a0008'); g.addColorStop(1, 'rgba(40,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, top ? 0 : H / 2, W, H / 2);
            EvoA.edge(p.id, '255,42,61', 0.4 * a, 110);
            // 4 cánh tay: 2 trên vai, 2 dưới — vung theo nhịp chém
            const x = EvoA.cx(p), y = EvoA.cy(p), dir = K.dir(p);
            ctx.globalAlpha = a; ctx.lineCap = 'round';
            for (let i = 0; i < 4; i++) {
                const side = i % 2 ? 1 : -1, low = i >= 2, phase = ((age - 6 - i * 20) % 80 + 80) % 80, swing = phase < 14 ? Math.sin(phase / 14 * Math.PI) : 0;
                const sx = x + side * 14, sy = y + (low ? -dir * 4 : dir * 6);
                const ex = sx + side * (28 + 12 * swing), ey = sy + dir * (low ? 6 : 26) + dir * 22 * swing;
                const hx = ex + side * 6 - side * 20 * swing, hy = ey + dir * (14 + 18 * swing);
                ctx.strokeStyle = 'rgba(26,0,3,0.85)'; ctx.lineWidth = 7;
                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
                ctx.strokeStyle = swing > 0.1 ? '#ffffff' : RED; ctx.lineWidth = 2; EvoA.glow(RED, 10 + 10 * swing);
                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
                ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(hx, hy, 3.5, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            }
            ctx.restore();
        },
        over(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 18);
            const x = EvoA.cx(p), y = EvoA.cy(p);
            ctx.globalAlpha = a; ctx.strokeStyle = RED; ctx.lineWidth = 1.6; EvoA.glow(RED, 8);
            // vằn mặt (hoa văn Sukuna) trên nóc xe
            for (const s of [-1, 1]) {
                ctx.beginPath(); ctx.moveTo(x + s * 4, y - 9); ctx.lineTo(x + s * 11, y - 6); ctx.moveTo(x + s * 4, y - 4); ctx.lineTo(x + s * 12, y - 1); ctx.stroke();
                ctx.beginPath(); ctx.arc(x + s * 6, y + 5, 1.6, 0, Math.PI * 2); ctx.fillStyle = RED; ctx.fill();
            }
        },
    };
    // Đường cắt: vạch đỏ đứt báo trước rồi nhát Giải trắng cắt dọc đường
    EvoBodyKit.effects.skLine = {
        draw(f) {
            const age = f.maxLife - f.life, L = 520, cx = Math.cos(f.ang), cy = Math.sin(f.ang);
            const x1 = f.lx - cx * L, y1 = f.ly - cy * L, x2 = f.lx + cx * L, y2 = f.ly + cy * L;
            ctx.save(); ctx.lineCap = 'round';
            if (age < f.warn) {
                const k = age / f.warn;
                ctx.globalAlpha = 0.35 + 0.55 * k; ctx.strokeStyle = '#ff2a3d'; ctx.lineWidth = 1 + 2 * k;
                ctx.setLineDash([10, 7]); ctx.lineDashOffset = -age * 2; EvoA.glow('#ff2a3d', 6 + 8 * k);
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                ctx.setLineDash([]);
            } else {
                const k = (age - f.warn) / (f.maxLife - f.warn);
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ff2a3d'; ctx.lineWidth = 12 * (1 - k) + 2; EvoA.glow('#ff2a3d', 22);
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - k) + 1;
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            }
            ctx.restore();
        },
    };
    // Lưỡng Diện: mặt thứ hai mở 4 mắt trên địch, chữ thập Phách nổ
    EvoBodyKit.effects.skTwin = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, k = age / f.maxLife;
            if (!e) return;
            const x = EvoA.cx(e), y = EvoA.cy(e), open = Math.min(1, age / 10);
            ctx.save();
            ctx.globalAlpha = (1 - k) * 0.9;
            ctx.fillStyle = 'rgba(30,0,4,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, 70, 48, 0, 0, Math.PI * 2); ctx.fill();
            for (const [dx, dy, r] of [[-22, -12, 9], [22, -12, 9], [-14, 6, 6], [14, 6, 6]]) {
                ctx.fillStyle = '#fff1f2'; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r * 1.6, r * 0.6 * open, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = RED; EvoA.glow(RED, 12); ctx.beginPath(); ctx.arc(x + dx, y + dy, r * 0.45 * open, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
            }
            if (age > 8) {
                const c = Math.min(1, (age - 8) / 8), R = 40 + 60 * c;
                ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6 * (1 - k) + 1; EvoA.glow(RED, 24);
                ctx.beginPath(); ctx.moveTo(x - R, y - R); ctx.lineTo(x + R, y + R); ctx.moveTo(x + R, y - R); ctx.lineTo(x - R, y + R); ctx.stroke();
                for (let i = 0; i < (f.marks || 0); i++) {
                    const an = i / Math.max(1, f.marks) * Math.PI * 2 + 0.3;
                    ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * 12, y + Math.sin(an) * 12); ctx.lineTo(x + Math.cos(an) * R * 0.8, y + Math.sin(an) * R * 0.8); ctx.stroke();
                }
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('sukuna', {
    c1: '#ff2a3d', c2: '#f5e6d3', dark: '#1a0003', slogan: 'Chân thân — bốn tay, hai mặt',
    need(p) { return 'cần Chú Lực ≥ 60 · ' + Math.floor(p.cursedEnergy || 0); },
    sfx: [[0, 98, 'sawtooth', 0.5, 0.16], [150, 2200, 'square', 0.05, 0.04], [230, 1900, 'square', 0.05, 0.04], [310, 2500, 'square', 0.05, 0.04], [600, 65, 'sawtooth', 0.6, 0.18]],
    icon(g, mode) {
        if (mode === 'ult') { // miếu thờ
            g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(0, -9, 12, -4); g.lineTo(9, -1); g.quadraticCurveTo(0, -5, -9, -1); g.closePath(); g.fill();
            for (const x of [-7, -2.5, 2.5, 7]) g.fillRect(x - 1, -1, 2, 10);
            g.fillRect(-10, 9, 20, 2);
            g.beginPath(); g.arc(0, -9, 2.5, 0, Math.PI * 2); g.fill();
        } else { // nhát chém cong
            g.lineWidth = 2.4; g.beginPath(); g.arc(0, 8, 13, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
            g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, 6); g.lineTo(10, -8); g.stroke();
        }
    },
});
