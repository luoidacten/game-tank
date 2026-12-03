// ==========================================
// Kẻ Mạnh Nhất (the_strongest) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 HẮC THIỂM LIÊN HOÀN (buff Hắc Thiểm có sẵn): Hắc Thiểm trúng -> 0.5s cửa sổ (vòng đỏ quanh xe),
//   NHẤP Bắn tung Hắc Thiểm nữa không hồi chiêu, không tốn Chú Lực (tối đa 2 lần nối). 1+3: mỗi lần nối hoàn 30 CL.
// Evo 4 VÔ HẠN (CD 12s): 1.5s không đòn nào chạm tới — đạn địch dừng cách xe ~34px rồi tan, mọi sát thương từ
//   địch bị vô hiệu; không tốn Chú Lực, không ngắt niệm. Nộ: +0.5 mỗi Chú Lực tiêu, +10 mỗi đòn bị Chú Lực đỡ.
// Tuyệt Kỹ LĨNH VỰC: VÔ LƯỢNG KHÔNG XỨ (cần Chú Lực ≥ 60%): sân chìm vào vũ trụ đen tím, đôi mắt xanh mở ở mép
//   màn phía bạn; địch "quá tải thông tin" 3s: không bắn, không di chuyển (Juggernaut chỉ chậm 50%). Không gây dame.
//   2+4: Lĩnh Vực hồi đầy Chú Lực. 1234: 4s.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind gj*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, BLUE = '#60a5fa', VIO = '#a855f7', RED = '#ff1f3d';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    // Hắc Thiểm nối: ép điều kiện nhấp đúp + bỏ hồi chiêu/Chú Lực
    const bf = Player.prototype.jjkTryBlackFlash;
    Player.prototype.jjkTryBlackFlash = function () {
        const d = this.weapon === 'the_strongest' && this.evoPilot;
        if (d && d.chainWin > 0 && K.has(this, 3)) {
            const cd = this.jjkBfCd;
            this.jjkBfCd = 0; this.gojoSinceRel = 0; this.gojoLastTapLen = 0; this.chuLuc += 20;
            const ok = bf.apply(this, arguments);
            if (ok) {
                d.chainWin = 0; d.chain++; this.jjkBfCd = cd;
                if (K.combo(this, '1+3')) this.chuLuc = Math.min(this.maxChuLuc, this.chuLuc + 30);
                if (K.combo(this, '2+3')) { const b = this.bullets[this.bullets.length - 1]; if (b && b.isBlackFlash) b.dmg *= 1.3; }
                txt(this, 'LIÊN HOÀN!', RED, 14);
            } else this.chuLuc -= 20;
            return ok;
        }
        return bf.apply(this, arguments);
    };
    K.register('the_strongest', {
        balance: { // docs/evo-pilot/the_strongest.md
            '1+2': { damage: 0.45, taken: 2 },
            '1+3': { hp: 2, damage: 1.5 },
            '1+4': { hp: 1.5, damage: 1.3 },
            '2+3': { damage: 0.6, taken: 1.5 },
            '2+4': { damage: 0.35, taken: 3 },
            '3+4': { hp: 2, damage: 1.25 },
            '1+2+3+4': { damage: 0.12, taken: 6 },
        },
        setup(p) { Object.assign(p.evoPilot, { inf: 0, chainWin: 0, chain: 0, lastCL: p.chuLuc || 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.chainWin > 0) d.chainWin--;
            if (d.inf > 0) {
                d.inf--;
                const eb = K.enemy(p).bullets || [];
                for (let i = eb.length - 1; i >= 0; i--) {
                    const b = eb[i];
                    if (Math.hypot((b.x || 0) + (b.w || 0) / 2 - EvoA.cx(p), (b.y || 0) + (b.h || 0) / 2 - EvoA.cy(p)) < 34 + (b.w || 0) / 2) {
                        spawnSparkParticles(b.x, b.y, BLUE, 3); eb.splice(i, 1);
                    }
                }
            }
            const cl = p.chuLuc || 0;
            if (cl < d.lastCL - 0.5) EvoSystem.gain(p, 'cl', (d.lastCL - cl) * 0.5);
            d.lastCL = cl;
        },
        skill(p) {
            p.evoPilot.inf = 90;
            K.fx(p, 'gjInf', 90, {});
            txt(p, 'VÔ HẠN', BLUE, 14);
            if (soundSystem && !soundSystem.muted && soundSystem.playPowerup) soundSystem.playPowerup();
        },
        ultimateReady(p) { return (p.chuLuc || 0) >= (p.maxChuLuc || 75) * 0.6; },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e || !this.ultimateReady(p)) return false;
            const T = K.combo(p, '1+2+3+4') ? 240 : 180;
            if (e.weapon !== 'juggernaut') e.freezeTimer = Math.max(e.freezeTimer || 0, T);
            if (K.combo(p, '2+4')) p.chuLuc = p.maxChuLuc;
            K.fx(p, 'gjDomain', T, { seed: (Math.random() * 999) | 0 });
            addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -20 : e.h + 24), 'QUÁ TẢI THÔNG TIN', '#e9d5ff', 14);
            triggerScreenShake(5, 10);
        },
        bot(p, e, aligned, inp) {
            if (K.has(p, 3) && p.evoPilot.chainWin > 0 && p.evoPilot.chainWin < 26) inp.s = p.evoPilot.chainWin % 4 < 2;
        },
        botSkill(p, e) {
            return (e.bullets || []).some(b => Math.hypot((b.x || 0) - EvoA.cx(p), (b.y || 0) - EvoA.cy(p)) < 110) && (p.chuLuc || 0) < 30;
        },
    });
    // Vô Hạn chặn mọi sát thương từ địch; Hắc Thiểm trúng mở cửa sổ nối; đòn bị Chú Lực đỡ -> Nộ
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker.owner || attacker);
        const d = this.weapon === 'the_strongest' && this.evoPilot;
        if (d && d.inf > 0 && src && src !== this && !(options && options.isEnvironmental)) {
            K.fx(this, 'gjBlock', 14, {});
            return 0;
        }
        const b = options && options.gearBullet;
        if (b && b.isBlackFlash && src && src.weapon === 'the_strongest' && src !== this && src.evoPilot && K.has(src, 3)) {
            const sd = src.evoPilot;
            if (sd.chainWin <= 0 && sd.chain < 2) sd.chainWin = 30; else if (sd.chain >= 2) sd.chain = 0;
        }
        const hp = this.hp, cl = this.chuLuc;
        const r = td.call(this, amount, attacker, options);
        if (d && src && src !== this && this.hp >= hp && this.chuLuc < cl) EvoSystem.gain(this, 'nullify', 10);
        return r;
    };
    // Hắc Thiểm thường (không phải nối) reset đếm nối
    const bf2 = Player.prototype.jjkTryBlackFlash;
    Player.prototype.jjkTryBlackFlash = function () {
        const d = this.weapon === 'the_strongest' && this.evoPilot;
        const wasChain = d && d.chainWin > 0;
        const ok = bf2.apply(this, arguments);
        if (ok && d && !wasChain) d.chain = 0;
        return ok;
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.gjInf = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = Math.min(1, age / 6, f.life / 10);
            ctx.save();
            ctx.globalAlpha = a;
            for (let i = 0; i < 3; i++) EvoA.ring(EvoA.cx(p), EvoA.cy(p), 30 + i * 4 + Math.sin(age * 0.2 + i) * 1.5, i === 1 ? '#e0f2fe' : BLUE, 1.2, 0.5, 10);
            EvoA.bloom(EvoA.cx(p), EvoA.cy(p), 40, '96,165,250', 0.25);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.gjBlock = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 34 + k * 8, '#e0f2fe', 3 * (1 - k), 1 - k, 14);
        },
    };
    EvoBodyKit.effects.gjDomain = {
        update(f, p) {
            const e = K.enemy(p);
            if (e && e.weapon === 'juggernaut' && e.hp > 0) addStatusSlow(e, 0.5);
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = K.enemy(p), age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 24);
            const W = canvas.width, H = canvas.height;
            ctx.save();
            // vũ trụ đen tím
            ctx.globalAlpha = 0.82 * a;
            const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * 0.7);
            g.addColorStop(0, '#2e1065'); g.addColorStop(0.5, '#0f0524'); g.addColorStop(1, '#000000');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            // sao + dải thông tin trắng chảy quanh địch
            ctx.globalAlpha = a;
            ctx.fillStyle = '#e9d5ff';
            for (let i = 0; i < 70; i++) {
                const x = EvoA.R(f.seed, i) * W, y = EvoA.R(f.seed, i + 100) * H, tw = 0.5 + 0.5 * Math.sin(age * 0.1 + i);
                ctx.globalAlpha = a * tw; ctx.fillRect(x, y, 1.5, 1.5);
            }
            if (e) {
                ctx.globalAlpha = a * 0.8;
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
                for (let i = 0; i < 10; i++) {
                    const an = i * 0.63 + age * 0.05, r = 26 + (i % 4) * 7;
                    ctx.beginPath(); ctx.arc(EvoA.cx(e), EvoA.cy(e), r, an, an + 0.8); ctx.stroke();
                }
                EvoA.bloom(EvoA.cx(e), EvoA.cy(e), 50, '255,255,255', 0.35 * a);
            }
            // đôi mắt xanh ở mép màn phía người tung
            const ey = p.id === 1 ? H - 70 : 70, open = Math.min(1, age / 24);
            ctx.globalAlpha = a;
            for (const s of [-1, 1]) {
                const x = W / 2 + s * 62;
                ctx.fillStyle = '#e0f2fe';
                ctx.beginPath(); ctx.ellipse(x, ey, 34, 11 * open, 0, 0, Math.PI * 2); ctx.fill();
                EvoA.glow('#38bdf8', 22);
                const ig = ctx.createRadialGradient(x, ey, 1, x, ey, 11);
                ig.addColorStop(0, '#ffffff'); ig.addColorStop(0.4, '#7dd3fc'); ig.addColorStop(1, '#1d4ed8');
                ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x, ey, 10 * open, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            }
            ctx.restore();
        },
    };
    EvoFx.body('the_strongest', {
        over(p) {
            const d = p.evoPilot;
            if (!d || !(d.chainWin > 0)) return;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 22, RED, 2.5, 0.5 + 0.5 * Math.sin(d.chainWin), 12);
        },
    });
})();

EvoFx.theme('the_strongest', {
    c1: '#60a5fa', c2: '#a855f7', dark: '#0b0420', slogan: 'Trong trời đất, chỉ ta độc tôn',
    need(p) { return 'cần CL 60% · ' + Math.floor((p.chuLuc || 0) / Math.max(1, p.maxChuLuc || 75) * 100) + '%'; },
    sfx: [[0, 55, 'sine', 0.9, 0.2], [200, 1975, 'sine', 0.3, 0.05], [420, 2637, 'sine', 0.3, 0.04]],
    icon(g, mode) {
        if (mode === 'ult') { // con mắt
            g.beginPath(); g.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.arc(0, 0, 4.5, 0, Math.PI * 2); g.fill();
        } else { // vòng vô hạn
            g.lineWidth = 2; g.beginPath();
            for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), k = 10 / (1 + s * s); g[i ? 'lineTo' : 'moveTo'](k * c, k * s * c); }
            g.stroke();
        }
    },
});
