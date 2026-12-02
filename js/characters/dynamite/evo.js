// ==========================================
// Dynamite (dynamite) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 MÌN CHÔN: bó TNT nằm trên sân (không dính xe) quá 2s -> chui xuống đất thành MÌN: mất vòng cảnh báo,
//   chỉ còn ụ đất + đèn đỏ nhấp nháy, sống thêm 10s; xe địch chạm (≤ 26px) -> nổ sau 0.13s.
//   1+3 Kho Mở Rộng: +1 bó tối đa. 2+3 Nhiệt Nhôm: mìn nổ trúng gây choáng 0.5s.
// Evo 4 ĐÀO HẦM (CD 11s): chui xuống đất 1.2s (bất tử, không bắn, tốc x2.2) rồi trồi lên: nổ quanh xe 70px
//   (1.2 dame), xoá đạn địch trong 90px, ném miễn phí 1 bó Ném Cao vào X địch.
//   Nộ: +10 mỗi Nổ Lan, +4 mỗi lần đào được vàng.
// Tuyệt Kỹ SIÊU MỎ VÀNG: 8 bó TNT nối dây rơi thành hàng trên làn địch, cảnh báo 1s rồi nổ chuỗi trái -> phải;
//   mỗi bó trúng 12% Max HP & +$5 (trần 60% Max HP). 1234: 12 bó. Kết liễu SẬP MỎ: bó Siêu Mỏ trúng địch ≤ 20%.
// Thực thể: DynBomb / DynLob (đã có trong NET_CLASSES, thêm cờ thuần dynBuried / dynUlt) + EvoPilotFx kind dyn*.
// ==========================================
const DYN_BURY_T = 120, DYN_MINE_R = 26, DYN_DIG_T = 72;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    let ultBlast = null; // bó Siêu Mỏ đang nổ (đồng bộ trong 1 lời gọi dynExplode)

    // 1+3: thêm 1 bó tối đa
    const max0 = dynMax;
    dynMax = function (p) { return max0(p) + (p && p.evoPilot && K.combo(p, '1+3') ? 1 : 0); };

    // Nộ: +4 mỗi lần đào được vàng
    const gold0 = dynAddGold;
    dynAddGold = function (p, amt) {
        if (p && p.evoPilot && amt > 0) EvoSystem.gain(p, 'gold', 4);
        return gold0.apply(this, arguments);
    };

    // Siêu Mỏ Vàng: không bị nổ lan kích sớm (giữ nhịp chuỗi trái -> phải)
    const trig0 = dynTrigger;
    dynTrigger = function (b, cause) {
        if (b && b.dynUlt && cause === 'chain') return;
        return trig0.apply(this, arguments);
    };

    // Bó Siêu Mỏ: sát thương theo % Max HP qua EvoA.hit (trần ngân sách 60%)
    const hurt0 = dynHurtEnemy;
    dynHurtEnemy = function (p, e) {
        if (!ultBlast || !p || !p.evoPilot) return hurt0.apply(this, arguments);
        const got = EvoA.hit(p, e, Math.max(0.4, e.maxHp * 0.12));
        if (got > 0) {
            dynOnHit(p, e);
            dynAddGold(p, 5, e.x + e.w / 2, e.y + e.h / 2);
        }
        return got;
    };

    const exp0 = dynExplode;
    dynExplode = function (b) {
        const p = b && dynTeam(b.team), e = p && dynFoe(p);
        if (!p || !p.evoPilot || !b.active) return exp0.apply(this, arguments);
        const hp0 = e ? e.hp : 0, chainEarly = b.early && b.cause === 'chain';
        ultBlast = b.dynUlt ? b : null;
        let r;
        try { r = exp0.apply(this, arguments); } finally { ultBlast = null; }
        const hit = e && e.hp < hp0;
        if (chainEarly) EvoSystem.gain(p, 'chain', 10);
        if (b.dynBuried && hit && K.combo(p, '2+3') && e.hp > 0) {
            e.freezeTimer = Math.max(e.freezeTimer || 0, 30);
            addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -30 : e.h + 30), 'NHIỆT NHÔM! 💫', '#fde047', 12);
        }
        if (b.dynUlt && hit && e.hp > 0 && e.hp / e.maxHp <= 0.2) {
            addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -32 : e.h + 36), 'SẬP MỎ!', DYN_GOLD, 20);
            EvoA.hit(p, e, 0.01, 0.2);
        }
        return r;
    };

    // Mìn Chôn: chôn bó nằm lâu, kích khi xe địch chạm
    const up0 = DynBomb.prototype.update;
    DynBomb.prototype.update = function () {
        const p = dynTeam(this.team);
        if (p && p.evoPilot && K.has(p, 3) && this.active && this.fuse < 0 && !this.stuck && !this.dynUlt) {
            if (!this.dynBuried && this.t >= DYN_BURY_T) {
                this.dynBuried = 1; this.life = this.t + 600;
                if (typeof spawnSparkParticles === 'function') spawnSparkParticles(this.x, this.y, '#8b5a2b', 6);
            }
            const e = dynFoe(p);
            if (this.dynBuried && dynAlive(e) && dynRectDist(this.x, this.y, e) <= DYN_MINE_R) {
                trig0(this, 'mine', dynNewChain(p), 8);
                addFloatingText(this.x, this.y + (e.id === 1 ? -24 : 24), 'MÌN!', DYN_RED, 13);
                dynSfx('playClick');
            }
        }
        return up0.apply(this, arguments);
    };
    // Vẽ mìn: ụ đất + đèn đỏ, không vòng cảnh báo
    const draw0 = dynDrawBomb;
    dynDrawBomb = function (b) {
        if (!b.dynBuried || b.fuse >= 0) return draw0.apply(this, arguments);
        const t = Date.now() / 1000;
        ctx.save();
        ctx.fillStyle = '#4a2f18';
        ctx.beginPath(); ctx.ellipse(b.x, b.y + 2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b4423';
        ctx.beginPath(); ctx.ellipse(b.x, b.y, 10, 4.5, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#8b6a45';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(b.x - 8 + i * 5.3, b.y + 3 + (i % 2) * 2, 1.3, 0, Math.PI * 2); ctx.fill(); }
        if (Math.sin(t * 6 + b.uid) > 0.3) {
            ctx.fillStyle = DYN_RED; ctx.shadowColor = DYN_RED; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(b.x, b.y - 3, 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    };

    function surface(p) {
        const e = dynFoe(p), x = EvoA.cx(p), y = EvoA.cy(p);
        let n = 0;
        if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (b && Math.hypot(b.x + (b.w || 0) / 2 - x, b.y + (b.h || 0) / 2 - y) < 90) { e.bullets.splice(i, 1); n++; }
        }
        if (dynAlive(e) && dynRectDist(x, y, e) < 70) e.takeDamage(1.2 * dynScale(p), p, {});
        dynBlastStructures(p, x, y, 70, 1.2);
        explosions.push(new Explosion(x, y, 70, 'rgba(160, 100, 50,', 0, p));
        explosions.push(new Explosion(x, y, 40, 'rgba(255, 160, 60,', 0, p));
        if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(x, y, '#8b5a2b', 16); spawnSparkParticles(x, y, '#ffb347', 8); }
        triggerScreenShake(6, 10);
        dynSfx('playExplosion');
        if (e) bodyEffects.push(new DynLob(p.id, x, y, Math.max(10, Math.min(canvas.width - 10, EvoA.cx(e))), dynLobDur(p)));
        K.fx(p, 'dynSurface', 30, {});
        addFloatingText(x, p.y + (p.id === 1 ? -22 : p.h + 26), n ? `TRỒI LÊN! -${n} ĐẠN` : 'TRỒI LÊN!', '#d6a15a', 13);
    }

    K.register('dynamite', {
        balance: { // docs/evo-pilot/dynamite.md
            '1+3': { hp: 0.9 },
            '1+4': { hp: 0.6, damage: 0.85 },
            '3+4': { hp: 0.8 },
            '1+2+3+4': { hp: 0.25, damage: 0.45, taken: 1.6 },
        },
        setup(p) { Object.assign(p.evoPilot, { dig: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.dig > 0) {
                p.invincibleTimer = Math.max(p.invincibleTimer || 0, 2);
                if (--d.dig === 0) surface(p);
            }
        },
        shoot(p) {
            if (p.evoPilot.dig > 0) { p.dynHold = 0; return true; }
            return false;
        },
        skill(p) {
            p.evoPilot.dig = DYN_DIG_T;
            p.dynHold = 0;
            K.fx(p, 'dynDig', DYN_DIG_T, {});
            if (typeof spawnSparkParticles === 'function') spawnSparkParticles(EvoA.cx(p), EvoA.cy(p), '#8b5a2b', 14);
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), 'ĐÀO HẦM!', '#d6a15a', 13);
            dynSfx('playClick');
        },
        ultimate(p) {
            const e = dynFoe(p);
            if (!e) return;
            EvoA.budget(p, 0.6);
            const n = K.combo(p, '1+2+3+4') ? 12 : 8, W = canvas.width, y = e.y + e.h / 2;
            for (let i = 0; i < n; i++) {
                const b = new DynBomb(p.id, 18 + i * (W - 36) / (n - 1), y, 60 + i * 5, false, 0);
                b.dynUlt = 1; bodyEffects.push(b);
            }
            const life = 60 + n * 5 + 30;
            EvoA.cap(p, life);
            K.fx(p, 'dynGoldRush', life, { n, ly: y });
            triggerScreenShake(4, 8);
        },
        bot(p, e, aligned, inp) {},
        botSkill(p, e) {
            const x = EvoA.cx(p), y = EvoA.cy(p);
            return (e.bullets || []).some(b => Math.hypot(b.x - x, b.y - y) < 120) || (p.hp < p.maxHp * 0.4 && Math.random() < 0.2);
        },
    });
    const reg = CharHooks.registry.dynamite, sp = reg.speed;
    reg.speed = function (s) {
        const v = sp ? sp.call(this, s) : s;
        return this.evoPilot && this.evoPilot.dig > 0 ? v * 2.2 : v;
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.dynDig = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save();
            // vết hầm sau xe
            ctx.fillStyle = 'rgba(74,47,24,0.6)';
            ctx.beginPath(); ctx.ellipse(EvoA.cx(p), EvoA.cy(p), p.w * 0.75, p.h * 0.55, 0, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = '#6b4423';
            ctx.beginPath(); ctx.ellipse(EvoA.cx(p), EvoA.cy(p), p.w * 0.62, p.h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#8b6a45';
            for (let i = 0; i < 7; i++) {
                const a = i * 0.9 + k * 12, r = p.w * (0.3 + 0.25 * EvoA.R(f.side, i));
                ctx.beginPath(); ctx.arc(EvoA.cx(p) + Math.cos(a) * r, EvoA.cy(p) + Math.sin(a) * r * 0.6, 2.2, 0, Math.PI * 2); ctx.fill();
            }
            // mũ thợ mỏ loé đèn
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(EvoA.cx(p), EvoA.cy(p), 16 + 4 * Math.sin(k * 30), '255,211,77', 0.6);
            ctx.restore();
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), p.w * 0.7, '#d6a15a', 2, 0.6 + 0.4 * Math.sin(k * 20), 8);
        },
    };
    EvoBodyKit.effects.dynSurface = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 20 + k * 70, '#ffb347', 3, 1 - k, 14);
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 10 + k * 90, '#d6a15a', 1.5, (1 - k) * 0.6, 6);
            ctx.restore();
        },
    };
    // SIÊU MỎ VÀNG: tối sân, tia vàng từ mép, dây ngòi lửa chạy dọc hàng bó, chữ ở mép phía người tung
    EvoBodyKit.effects.dynGoldRush = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const W = canvas.width, H = canvas.height, y = f.ly, edgeY = p.id === 1 ? H : 0, inward = p.id === 1 ? -1 : 1;
            ctx.save();
            EvoA.dim(0.4 * a, '20,12,2');
            ctx.globalCompositeOperation = 'lighter';
            // tia vàng toả từ mép
            for (let i = 0; i < 6; i++) {
                const sx = W * (0.1 + i * 0.16), g = ctx.createLinearGradient(sx, edgeY, sx, edgeY + inward * 220);
                g.addColorStop(0, `rgba(255,211,77,${0.35 * a})`); g.addColorStop(1, 'rgba(255,211,77,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(sx - 6, edgeY); ctx.lineTo(sx + 6, edgeY); ctx.lineTo(sx + 26 + i * 3, edgeY + inward * 220); ctx.lineTo(sx - 26 - i * 3, edgeY + inward * 220); ctx.closePath(); ctx.fill();
            }
            // dây ngòi lửa chạy dọc hàng (từ trái sang theo nhịp nổ)
            const fuseX = Math.min(W, 18 + (W - 36) * Math.min(1, age / Math.max(1, 60 + f.n * 5)));
            ctx.strokeStyle = `rgba(255,170,60,${0.7 * a})`; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -age;
            ctx.beginPath(); ctx.moveTo(10, y + 14 * inward * -1); ctx.lineTo(W - 10, y + 14 * inward * -1); ctx.stroke(); ctx.setLineDash([]);
            EvoA.bloom(fuseX, y - 14 * inward, 10, '255,230,140', a);
            ctx.globalCompositeOperation = 'source-over';
            // vàng rơi lấp lánh ở mép
            const n = Math.round(18 * EvoA.pm());
            for (let i = 0; i < n; i++) {
                const x = (EvoA.R(7, i) * W), yy = edgeY + inward * ((age * 2 + EvoA.R(9, i) * 90) % 90);
                ctx.globalAlpha = a * 0.9; ctx.fillStyle = i % 3 ? DYN_GOLD : '#fff2b3';
                ctx.beginPath(); ctx.moveTo(x, yy - 3); ctx.lineTo(x + 3, yy); ctx.lineTo(x, yy + 3); ctx.lineTo(x - 3, yy); ctx.closePath(); ctx.fill();
            }
            ctx.globalAlpha = a;
            EvoScene.text('⛏ SIÊU MỎ VÀNG ⛏', W * 0.5, edgeY + inward * 100, 13, DYN_GOLD, a);
            ctx.restore();
        },
    };
})();

EvoFx.theme('dynamite', {
    c1: '#ff8a1f', c2: '#ffd34d', dark: '#1a0f04', slogan: 'Hầm càng sâu — vàng càng sáng',
    sfx: [[0, 880, 'square', 0.05, 0.05], [60, 880, 'square', 0.05, 0.05], [120, 880, 'square', 0.05, 0.05], [260, 60, 'sawtooth', 0.6, 0.14], [280, 1318, 'triangle', 0.3, 0.07]],
    icon(g, mode) {
        if (mode === 'ult') { // thỏi vàng + tia sáng
            g.beginPath(); g.moveTo(-10, 6); g.lineTo(10, 6); g.lineTo(6, -2); g.lineTo(-6, -2); g.closePath(); g.fill();
            g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, -12); g.moveTo(-6, -7); g.lineTo(-9, -11); g.moveTo(6, -7); g.lineTo(9, -11); g.stroke();
        } else { // cuốc chim
            g.lineWidth = 2.4; g.beginPath(); g.moveTo(-8, 10); g.lineTo(6, -6); g.stroke();
            g.lineWidth = 2.6; g.beginPath(); g.moveTo(-4, -10); g.quadraticCurveTo(6, -10, 12, -2); g.stroke();
        }
    },
});
