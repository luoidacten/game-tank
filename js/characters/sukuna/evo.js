// ==========================================
// Vua Đầu Bếp (sukuna) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 GIẢI LƯỚI (buff nhát Giải có sẵn): chém Giải rồi GIỮ tiếp ~0.17s -> 3 nhát Giải tự cắt thành lưới chéo
//   (tốn 3× Chú Lực một nhát). 1+3 Fuga: nhát lưới trúng để lại lửa 2s (0.1 dame/0.5s).
// Evo 4 PHÁCH THÍCH ỨNG (CD 9s): nhát chém lớn 0.3 + 8% Max HP địch, xuyên khiên.
//   Nộ: +1 mỗi Chú Lực tiêu, +12 mỗi Hắc Thiểm.
// Tuyệt Kỹ PHỤC MA NGỰ TRÙ TỬ (cần Chú Lực ≥ 60): Lĩnh Vực 4s, miếu xương đỏ mọc ở mép làn địch, làn địch bị Giải
//   liên tục 0.15 dame/0.25s, không chặn/phản được (trần 60% Max HP). Địch ≤ 25% máu -> băm nát (kết liễu).
//   2+4: Lĩnh Vực xoá đạn thường của địch. 1234: 5s và kết thúc bằng 1 Fuga miễn phí.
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
        setup(p) { Object.assign(p.evoPilot, { ult: 0, ultMax: 0, budget: undefined, slashT: 0, lastCE: p.cursedEnergy || 0 }); },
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
                if (age % 15 === 0 && e && e.hp > 0) {
                    EvoA.hit(p, e, 0.15, 0.25, { bypassShield: true });
                    if (e.hp > 0 && typeof fxSlashHit === 'function') fxSlashHit(EvoA.cx(e) + (Math.random() - 0.5) * 30, EvoA.cy(e), '#ffffff', 16);
                }
                if (K.combo(p, '2+4') && e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
                    const b = e.bullets[i];
                    if (!b.hook && !b.isUltimate && !b.isFuga) { spawnSparkParticles(b.x, b.y, '#ffffff', 2); e.bullets.splice(i, 1); }
                }
                if (d.ult === 0 && K.combo(p, '1+2+3+4')) { // Fuga miễn phí kết thúc Lĩnh Vực
                    const s = 45;
                    p.bullets.push({ type: 'sukuna_fuga', x: EvoA.cx(p) - s / 2, y: p.id === 1 ? p.y - 10 : p.y + p.h, w: s, h: s, vx: 0, vy: dir * 7, dmg: 2.1, owner: p, hitIds: [], isFuga: true, skSeen: 1 });
                    txt(p, 'FUGA', FIRE, 16);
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
            EvoA.cap(p, d.ult + 90);
            const e = K.enemy(p); // miếu mọc ở góc làn địch, phía xa xe địch để không che
            K.fx(p, 'skShrine', d.ult, { seed: (Math.random() * 999) | 0, sx: canvas.width * (e && EvoA.cx(e) < canvas.width / 2 ? 0.72 : 0.28) });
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
    EvoBodyKit.effects.skShrine = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 22);
            const W = canvas.width, H = canvas.height, top = p.id === 1; // làn địch ở trên với P1
            const edge = top ? 0 : H, inward = top ? 1 : -1, rise = Math.min(1, age / 30);
            ctx.save();
            // màn đỏ phủ làn địch
            ctx.globalAlpha = 0.45 * a;
            const g = ctx.createLinearGradient(0, edge, 0, H / 2);
            g.addColorStop(0, '#5a0008'); g.addColorStop(1, 'rgba(40,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, top ? 0 : H / 2, W, H / 2);
            // miếu thờ xương ở mép làn địch
            ctx.globalAlpha = a;
            ctx.translate(f.sx || W / 2, edge); ctx.scale(1, inward);
            const sh = 90 * rise;
            ctx.fillStyle = '#1a0003'; ctx.strokeStyle = RED; ctx.lineWidth = 2; EvoA.glow(RED, 14);
            ctx.fillRect(-54, 0, 108, sh * 0.55);                              // thân miếu
            for (const x of [-46, -18, 18, 46]) ctx.fillRect(x - 3, 0, 6, sh * 0.75); // cột
            ctx.beginPath(); ctx.moveTo(-80, sh * 0.75); ctx.quadraticCurveTo(0, sh * 0.6, 80, sh * 0.75); // mái cong
            ctx.lineTo(60, sh * 0.95); ctx.quadraticCurveTo(0, sh * 0.82, -60, sh * 0.95); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.shadowBlur = 0; ctx.fillStyle = BONE;                          // đầu lâu & xương sườn
            for (let i = 0; i < 7; i++) {
                const x = -60 + i * 20, y = sh * (0.2 + 0.12 * (i % 2));
                ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1a0003'; ctx.fillRect(x - 2.5, y - 1, 2, 2); ctx.fillRect(x + 0.5, y - 1, 2, 2); ctx.fillStyle = BONE;
            }
            ctx.strokeStyle = BONE; ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, sh * 0.25, 14 + i * 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            // vết chém trắng khắp làn địch (giữ 10 tick mỗi vết)
            ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; EvoA.glow('#ffd0d6', 8);
            const n = Math.floor(age / 4);
            for (let j = Math.max(0, n - 9); j <= n; j++) {
                const life = 1 - (age - j * 4) / 40;
                if (life <= 0) continue;
                const x = EvoA.R(f.seed, j) * W, y = top ? EvoA.R(f.seed, j + 300) * H * 0.5 : H * 0.5 + EvoA.R(f.seed, j + 300) * H * 0.5;
                const an = EvoA.R(f.seed, j + 600) * Math.PI, L = 30 + EvoA.R(f.seed, j + 900) * 60;
                ctx.globalAlpha = a * life; ctx.lineWidth = 1 + 2 * life;
                ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * L, y - Math.sin(an) * L); ctx.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ctx.stroke();
            }
            // lưới chém quanh địch
            if (e && e.hp > 0) {
                ctx.globalAlpha = a * 0.8; ctx.lineWidth = 1.5;
                const ex = EvoA.cx(e), ey = EvoA.cy(e), r = 26, ph = (age % 15) / 15;
                ctx.beginPath();
                ctx.moveTo(ex - r, ey - r + ph * 10); ctx.lineTo(ex + r, ey + r - ph * 10);
                ctx.moveTo(ex + r, ey - r + ph * 10); ctx.lineTo(ex - r, ey + r - ph * 10);
                ctx.stroke();
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('sukuna', {
    c1: '#ff2a3d', c2: '#f5e6d3', dark: '#1a0003', slogan: 'Lĩnh Vực — Phục Ma Ngự Trù Tử',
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
