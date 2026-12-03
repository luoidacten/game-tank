// ==========================================
// Nam Châm (magnet) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LÁ CHẮN TỪ (buff Cột Từ Trường có sẵn): đạn địch đi trong vùng Cột Từ CÙNG CỰC với bạn bị bẻ lệch ngang khỏi
//   xe. 1+3: đạn bị đẩy NGƯỢC về địch (thành đạn của bạn, 60% dame).
// Evo 4 ĐẢO CỰC TOÀN SÂN (CD 7s): mọi Cột Từ của bạn và Ấn Từ / Nhiễm Từ trên địch đảo cực ngay; cột mạnh lại 1s.
//   Nộ: +10 mỗi Lướt Cực Tính, +6 mỗi Ấn Từ gắn.
// Tuyệt Kỹ SIÊU HỐ TỪ (3s): tâm làn địch thành hố từ hút địch, đạn địch và thùng đồ; rồi nổ 0.5 dame đẩy văng
//   địch, va tường +1 dame (trần 60% Max HP). 1234: 2 hố liên tiếp.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind mn*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, RED = '#ff4400', BLU = '#00aaff';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    const myNodes = p => (typeof magnetNodes !== 'undefined' ? magnetNodes : []).filter(n => n.active && n.owner === p);
    // Ấn Từ -> Nộ
    const seal = magnetApplySeal;
    magnetApplySeal = function (victim, attacker, pol) {
        const r = seal.apply(this, arguments);
        if (attacker && attacker.weapon === 'magnet' && attacker.evoPilot && victim !== attacker && K.has(attacker, 4)) EvoSystem.gain(attacker, 'seal', 6);
        return r;
    };
    // 2+3: đảo cực thường cũng giật điện địch đang trong vùng cột
    const tog = Player.prototype.toggleMagnetPolarity;
    Player.prototype.toggleMagnetPolarity = function () {
        const r = tog.apply(this, arguments);
        if (this.evoPilot && K.combo(this, '2+3')) zap(this);
        return r;
    };
    function zap(p) {
        const e = K.enemy(p);
        if (!e || e.hp <= 0) return;
        if (myNodes(p).some(n => Math.abs(EvoA.cx(e) - n.x) <= n.radius)) {
            e.takeDamage(0.3, p);
            spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), '#00e5ff', 10);
        }
    }
    K.register('magnet', {
        balance: { // docs/evo-pilot/magnet.md
            '1+3': { hp: 0.65, damage: 0.65 },
            '3+4': { hp: 0.9, damage: 0.9 },
            '1+2+3+4': { hp: 0.35, damage: 0.35, taken: 1.7 },
        },
        setup(p) { Object.assign(p.evoPilot, { dash: false, ult: 0, holes: 0, post: 0, wall: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p), W = canvas.width;
            if (p.isPolarDashing && !d.dash) EvoSystem.gain(p, 'dash', 10);
            d.dash = !!p.isPolarDashing;
            // Lá Chắn Từ
            if (K.has(p, 3) && e && e.bullets) {
                const ns = myNodes(p).filter(n => n.polarity === (p.magnetPolarity || 1)), cx = EvoA.cx(p);
                if (ns.length) for (let i = e.bullets.length - 1; i >= 0; i--) {
                    const b = e.bullets[i];
                    if (b.isUltimate || b.mnBent) continue;
                    const bx = (b.x || 0) + (b.w || 0) / 2, by = (b.y || 0) + (b.h || 0) / 2;
                    if (!ns.some(n => Math.hypot(bx - n.x, by - n.y) <= n.radius)) continue;
                    if (K.combo(p, '1+3')) { // phản ngược về địch
                        e.bullets.splice(i, 1);
                        const sp = Math.max(4, Math.hypot(b.vx || 0, b.vy || 0));
                        spawnBullet(p, { x: b.x, y: b.y, w: b.w || 6, h: b.h || 6, vx: 0, vy: K.dir(p) * sp, dmg: (b.dmg || 1) * 0.6, mnBent: 1 });
                        spawnSparkParticles(bx, by, BLU, 5);
                    } else if (Math.abs(bx - cx) < 70) {
                        b.vx = Math.max(-5, Math.min(5, (b.vx || 0) + (bx >= cx ? 1 : -1) * (K.combo(p, '3+4') ? 1.4 : 0.7)));
                    }
                }
            }
            // Siêu Hố Từ
            if (d.ult > 0) {
                d.ult--;
                const hx = W / 2, hy = e ? EvoA.cy(e) : canvas.height / 2;
                if (e && e.hp > 0) {
                    const f = e.weapon === 'juggernaut' ? 1.5 : 3, dx = hx - EvoA.cx(e);
                    e.x = Math.max(0, Math.min(W - e.w, e.x + Math.sign(dx) * Math.min(Math.abs(dx), f)));
                    if (e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
                        const b = e.bullets[i];
                        if (b.isUltimate) continue;
                        const ddx = hx - b.x, ddy = hy - b.y, dd = Math.hypot(ddx, ddy);
                        if (dd < 16) { e.bullets.splice(i, 1); continue; }
                        if (dd < 160) { b.vx = (b.vx || 0) * 0.9 + ddx / dd * 1.2; b.vy = (b.vy || 0) * 0.9 + ddy / dd * 1.2; }
                    }
                    if (typeof crates !== 'undefined') for (const c of crates) if (c.active && Math.abs((c.y + (c.h || 30) / 2) - hy) < 120) c.x += Math.sign(hx - c.x - (c.w || 30) / 2) * 1.5;
                }
                if (d.ult === 0) { // nổ đẩy văng
                    if (e && e.hp > 0) {
                        const dir = EvoA.cx(e) >= hx ? 1 : -1;
                        if (Math.hypot(EvoA.cx(e) - hx, EvoA.cy(e) - hy) < 90) EvoA.hit(p, e, 0.5, 0);
                        if (e.weapon !== 'juggernaut') { e.kbX = dir * 22; d.post = 30; d.wall = 0; }
                    }
                    explosions.push(new Explosion(hx, hy, 110, 'rgba(0, 200, 255,', 0, p));
                    triggerScreenShake(7, 12);
                    if (--d.holes > 0) { d.ult = 150; K.fx(p, 'mnHole', 150, { seed: (Math.random() * 999) | 0 }); }
                }
            }
            if (d.post > 0) {
                d.post--;
                if (!d.wall && e && e.hp > 0 && (e.x <= 0.5 || e.x >= W - e.w - 0.5)) {
                    d.wall = 1; e.kbX = 0;
                    EvoA.hit(p, e, 1, 0);
                    explosions.push(new Explosion(EvoA.cx(e), EvoA.cy(e), 50, 'rgba(255, 80, 0,', 0, p));
                    addFloatingText(EvoA.cx(e), e.y - 14, 'VA TƯỜNG!', RED, 14);
                }
            }
        },
        skill(p) {
            const e = K.enemy(p);
            for (const n of myNodes(p)) { n.polarity = -n.polarity; n.age = Math.min(n.age || 0, 60); }
            if (e) {
                if (e.magSealPol) e.magSealPol = -e.magSealPol;
                if (e.infectedPolarity) e.infectedPolarity = -e.infectedPolarity;
            }
            if (K.combo(p, '2+3') || K.combo(p, '2+4')) zap(p);
            if (K.combo(p, '1+4')) p.polarDashCd = 0;
            K.fx(p, 'mnFlip', 26, {});
            txt(p, 'ĐẢO CỰC TOÀN SÂN', BLU, 13);
            if (soundSystem && !soundSystem.muted) soundSystem.playPowerup();
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = 180; d.holes = K.combo(p, '1+2+3+4') ? 2 : 1;
            K.fx(p, 'mnHole', 180, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(4, 8);
        },
        botSkill(p, e) { return myNodes(p).length >= 2; },
    });

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.mnFlip = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = 1 - k;
            for (const n of myNodes(p)) {
                EvoA.ring(n.x, n.y, 12 + k * 40, n.polarity === 1 ? RED : BLU, 3, 1 - k, 12);
                EvoA.ring(n.x, n.y, 8 + k * 24, n.polarity === 1 ? BLU : RED, 2, 1 - k, 8);
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.mnHole = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 14);
            const W = canvas.width, H = canvas.height, hx = W / 2, hy = e ? EvoA.cy(e) : H / 2;
            ctx.save();
            // đường sức từ xanh-đỏ cong khắp sân, cuộn vào hố
            ctx.globalAlpha = 0.45 * a; ctx.lineWidth = 1.4;
            for (let i = 0; i < 12; i++) {
                const side = i % 2 ? 1 : -1, r0 = 40 + (i >> 1) * 38, ph = age * 0.04;
                ctx.strokeStyle = i % 2 ? RED : BLU;
                ctx.beginPath(); ctx.ellipse(hx, hy, r0 * 1.6, r0 * 0.6, side * 0.15 + Math.sin(ph + i) * 0.05, 0, Math.PI * 2); ctx.stroke();
            }
            // hố đen từ trường
            ctx.globalAlpha = a;
            const R = 22 + 6 * Math.sin(age * 0.3);
            const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, R * 2.4);
            g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.4, 'rgba(10,20,40,0.55)'); g.addColorStop(0.7, 'rgba(0,170,255,0.45)'); g.addColorStop(1, 'rgba(255,68,0,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, R * 2.4, 0, Math.PI * 2); ctx.fill();
            EvoA.ring(hx, hy, R, '#ffffff', 2, a, 16);
            // mạt sắt bay xoắn vào tâm
            ctx.fillStyle = '#cbd5e1';
            for (let i = 0; i < 40; i++) {
                const t = ((EvoA.R(f.seed, i) + age * 0.012) % 1), an = EvoA.R(f.seed, i + 50) * Math.PI * 2 + t * 6, rr = (1 - t) * 190 + 10;
                ctx.globalAlpha = a * t;
                ctx.fillRect(hx + Math.cos(an) * rr * 1.4, hy + Math.sin(an) * rr * 0.55, 2, 2);
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('magnet', {
    c1: '#00aaff', c2: '#ff4400', dark: '#020b16', slogan: 'Hút — rồi đẩy văng',
    sfx: [[0, 80, 'sine', 0.6, 0.16], [0, 160, 'sawtooth', 0.6, 0.04], [500, 220, 'square', 0.1, 0.08], [620, 50, 'sawtooth', 0.5, 0.18]],
    icon(g, mode) {
        if (mode === 'ult') { // hố xoắn
            g.lineWidth = 1.6;
            for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, 11 - i * 3.5, 5 - i * 1.5, 0.2, 0, Math.PI * 2); g.stroke(); }
            g.beginPath(); g.arc(0, 0, 2.5, 0, Math.PI * 2); g.fill();
        } else { // nam châm chữ U + mũi tên đảo
            g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 7, Math.PI, 0, true); g.stroke();
            g.fillRect(-8.5, -6, 3, 4); g.fillRect(5.5, -6, 3, 4);
            g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, -10); g.lineTo(6, -10); g.stroke();
            g.beginPath(); g.moveTo(6, -10); g.lineTo(3, -12); g.moveTo(-6, -10); g.lineTo(-3, -8); g.stroke();
        }
    },
});
