// ==========================================
// Kẻ Mạnh Nhất (the_strongest) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 HẮC THIỂM LIÊN HOÀN (buff Hắc Thiểm có sẵn): Hắc Thiểm trúng -> 0.5s cửa sổ (vòng đỏ quanh xe),
//   NHẤP Bắn tung Hắc Thiểm nữa không hồi chiêu, không tốn Chú Lực (tối đa 2 lần nối). 1+3: mỗi lần nối hoàn 30 CL.
// Evo 4 DỊCH CHUYỂN (CD 5s, Skill cơ động): biến mất & hiện ra tức thì, không tốn Chú Lực, không ngắt niệm.
//   Giữ ←/→: dịch chuyển 150px theo hướng đó. Không giữ: có đạn địch sát xe -> né sang phía an toàn;
//   không có -> hiện ra ĐÚNG CỘT địch (canh Hắc Thiểm / Hư Thức). Vô Hạn 0.3s khi hiện ra; chỗ cũ để lại
//   tàn ảnh Lam 0.5s nuốt đạn địch bay vào. Bắn trong 1s sau dịch chuyển: đạn +25% dame.
//   Nộ: +0.5 mỗi Chú Lực tiêu, +10 mỗi đòn bị Chú Lực đỡ, +4 mỗi lần dịch chuyển né được đạn.
// Tuyệt Kỹ HƯ THỨC: TỬ — CỰC ĐẠI (cần Chú Lực ≥ 60%, tốn 60%; KHÁC Hư Thức: Tử của Evo 1 = cầu tím bay chậm):
//   Gojo đứng yên niệm, Vô Hạn tự duy trì suốt chiêu (2.5s).
//   0–1.15s LAM CỰC ĐẠI: điểm kỳ dị xanh khổng lồ mở trên làn địch (khoá cột địch lúc tung) — kéo địch về tâm
//     (1.8px/tick + chậm 40%), hút & nghiền mọi đạn của địch trên sân.
//   1.15s HÁCH CỰC ĐẠI: quả cầu đỏ nổ ra ở nòng, lao gặp Lam -> cột tím rộng 100px khoá cột Lam (báo trước 0.6s,
//     né được nếu chạy kịp khỏi tâm hút). TỬ: tia tím xuyên cả sân 2.4 dame, xoá đạn/phá hòm trên đường; sượt mép
//     (≤ 30px ngoài cột) 0.8 dame. Kết liễu địch ≤ 20%. Trần 60% Max HP.
//   2+4: hồi đầy Chú Lực sau chiêu. 1234: bắn thêm tia Tử thứ 2 khoá theo vị trí mới.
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
    const GJ_HP_TICKS = 150, GJ_HP_PULL = 70, GJ_HP_W = 100;
    // Hách gặp Lam -> cột tím khoá tại x (báo trước warn tick) rồi TỬ xuyên cả sân
    function gjFire(p, x, warn) {
        addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -24 : p.h + 28), 'THUẬT THỨC ĐẢO NGHỊCH · HÁCH', RED, 14);
        K.fx(p, 'gjRed', warn, { tx: x });
        scheduleHitscan(p, warn, '#a855f7', GJ_HP_W, () => {
            if (p.hp <= 0 || gameState.phase !== 'playing') return;
            const e = K.enemy(p), dir = K.dir(p), from = EvoA.muzzle(p), end = dir < 0 ? 0 : canvas.height;
            K.fx(p, 'gjBeam', 34, { x, y: from, end });
            triggerScreenShake(12, 22);
            EvoA.sfx('playExplosion');
            // xoá đạn địch & phá hòm trên đường tia
            const eb = e.bullets || [];
            for (let i = eb.length - 1; i >= 0; i--) if (Math.abs((eb[i].x || 0) + (eb[i].w || 0) / 2 - x) < GJ_HP_W / 2 + 6) eb.splice(i, 1);
            for (const c of (typeof crates !== 'undefined' ? crates : [])) if (c.active && Math.abs(c.x + c.w / 2 - x) < GJ_HP_W / 2) { c.active = false; if (typeof crateOnBreak === 'function') crateOnBreak(c, p); }
            if (!e || e.hp <= 0) return;
            const off = Math.abs(EvoA.cx(e) - x) - e.w / 2;
            if (off <= GJ_HP_W / 2) {
                EvoA.hit(p, e, 2.4, 0.2, { isPiercing: true });
                if (typeof GjPurpleBlast === 'function') bodyEffects.push(new GjPurpleBlast(EvoA.cx(e), EvoA.cy(e), 120));
                addFloatingText(EvoA.cx(e), EvoA.cy(e) - 26, 'HƯ THỨC · TỬ', '#e9d5ff', 18);
            } else if (off <= GJ_HP_W / 2 + 30) {
                EvoA.hit(p, e, 0.8, 0, { isPiercing: true });
                addFloatingText(EvoA.cx(e), EvoA.cy(e) - 22, 'SƯỢT TỬ', '#c4b5fd', 13);
            }
        }, x);
    }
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
        setup(p) { Object.assign(p.evoPilot, { inf: 0, chainWin: 0, chain: 0, lastCL: p.chuLuc || 0, budget: undefined, hp: 0, ux: 0, uy: 0 }); },
        update(p) {
            const d = p.evoPilot;
            if (d.chainWin > 0) d.chainWin--;
            if (d.tpBuff > 0) {
                d.tpBuff--;
                for (const b of p.bullets) if (!b.gjTpSeen) { b.gjTpSeen = 1; b.dmg *= 1.25; }
            }
            // tàn ảnh Lam ở chỗ cũ nuốt đạn địch
            if (d.tpOld && d.tpOld.t > 0) {
                d.tpOld.t--;
                const eb = K.enemy(p).bullets || [];
                for (let i = eb.length - 1; i >= 0; i--) {
                    const b = eb[i];
                    if (!b.isHitscan && Math.hypot((b.x || 0) + (b.w || 0) / 2 - d.tpOld.x, (b.y || 0) + (b.h || 0) / 2 - d.tpOld.y) < 34) { spawnSparkParticles(b.x, b.y, BLUE, 3); eb.splice(i, 1); }
                }
            }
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
            if (d.hp > 0) {
                d.hp--;
                const age = GJ_HP_TICKS - d.hp, e = K.enemy(p);
                if (age < GJ_HP_PULL && e && e.hp > 0) {
                    // Lam cực đại: kéo địch về tâm + nghiền đạn địch
                    const dx = d.ux - EvoA.cx(e);
                    if (Math.abs(dx) > 1) e.x += Math.sign(dx) * Math.min(Math.abs(dx), e.weapon === 'juggernaut' ? 0.9 : 1.8);
                    e.x = Math.max(0, Math.min(canvas.width - e.w, e.x));
                    addStatusSlow(e, 0.6);
                    const eb = e.bullets || [];
                    for (let i = eb.length - 1; i >= 0; i--) {
                        const b = eb[i], bx = (b.x || 0) + (b.w || 0) / 2, by = (b.y || 0) + (b.h || 0) / 2, L = Math.hypot(d.ux - bx, d.uy - by);
                        if (L < 26 || b.isRaycast) { if (L < 26) spawnSparkParticles(bx, by, BLUE, 3); eb.splice(i, 1); continue; }
                        const pull = Math.min(L, 4 + age * 0.08);
                        b.x += (d.ux - bx) / L * pull; b.y += (d.uy - by) / L * pull;
                    }
                }
                if (age === GJ_HP_PULL) gjFire(p, d.ux, 36);
                if (age === GJ_HP_PULL + 42 && K.combo(p, '1+2+3+4') && e && e.hp > 0) gjFire(p, Math.max(50, Math.min(canvas.width - 50, EvoA.cx(e))), 24);
                if (d.hp === 0 && K.combo(p, '2+4')) p.chuLuc = p.maxChuLuc;
            }
            const cl = p.chuLuc || 0;
            if (cl < d.lastCL - 0.5) EvoSystem.gain(p, 'cl', (d.lastCL - cl) * 0.5);
            d.lastCL = cl;
        },
        skill(p) {
            const d = p.evoPilot, e = K.enemy(p), W = canvas.width, inp = typeof inputs !== 'undefined' ? inputs['p' + p.id] : null;
            const cx = EvoA.cx(p), cy = EvoA.cy(p);
            const eb = e ? (e.bullets || []) : [];
            const near = eb.filter(b => Math.hypot((b.x || 0) + (b.w || 0) / 2 - cx, (b.y || 0) + (b.h || 0) / 2 - cy) < 120);
            let tx;
            if (inp && inp.l && !inp.r) tx = cx - 150;
            else if (inp && inp.r && !inp.l) tx = cx + 150;
            else if (near.length) {
                // né: chọn phía có ít đạn hơn
                const left = near.filter(b => (b.x || 0) + (b.w || 0) / 2 < cx).length, right = near.length - left;
                let dir = left > right ? 1 : (right > left ? -1 : (cx < W / 2 ? 1 : -1));
                if ((dir < 0 && cx < 90) || (dir > 0 && cx > W - 90)) dir = -dir;
                tx = cx + dir * 150;
            } else tx = e ? EvoA.cx(e) : cx;
            tx = Math.max(p.w / 2, Math.min(W - p.w / 2, tx));
            if (Math.abs(tx - cx) < 4) tx = Math.max(p.w / 2, Math.min(W - p.w / 2, cx + (cx < W / 2 ? 120 : -120)));
            K.fx(p, 'gjTp', 30, { x0: cx, x1: tx, y: cy });
            p.x = tx - p.w / 2;
            d.tpOld = { x: cx, y: cy, t: 30 };
            d.inf = Math.max(d.inf, 18);
            d.tpBuff = 60;
            for (const b of p.bullets) b.gjTpSeen = 1;
            if (near.length) EvoSystem.gain(p, 'tp', 4);
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(cx, cy, BLUE, 10); spawnSparkParticles(tx, cy, '#e0f2fe', 10); }
            txt(p, 'DỊCH CHUYỂN', BLUE, 13);
            EvoA.sfx('playPowerup');
        },
        ultimateReady(p) { return (p.chuLuc || 0) >= (p.maxChuLuc || 75) * 0.6; },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e || !this.ultimateReady(p)) return false;
            const d = p.evoPilot, W = canvas.width;
            p.chuLuc -= (p.maxChuLuc || 75) * 0.6; d.lastCL = p.chuLuc;
            EvoA.budget(p, 0.6);
            d.hp = GJ_HP_TICKS; d.ux = Math.max(50, Math.min(W - 50, EvoA.cx(e))); d.uy = EvoA.cy(e);
            d.inf = Math.max(d.inf, GJ_HP_TICKS);
            K.fx(p, 'gjHollow', GJ_HP_TICKS, { seed: (Math.random() * 999) | 0, ux: d.ux, uy: d.uy });
            addFloatingText(d.ux, d.uy + (e.id === 1 ? -30 : 34), 'THUẬT THỨC THUẬN · LAM', BLUE, 14);
            triggerScreenShake(4, 20);
        },
        bot(p, e, aligned, inp) {
            if (K.has(p, 3) && p.evoPilot.chainWin > 0 && p.evoPilot.chainWin < 26) inp.s = p.evoPilot.chainWin % 4 < 2;
        },
        botSkill(p, e) {
            // né đạn sát xe, hoặc áp cột địch khi đủ Chú Lực
            return (e.bullets || []).some(b => Math.hypot((b.x || 0) - EvoA.cx(p), (b.y || 0) - EvoA.cy(p)) < 90)
                || ((p.chuLuc || 0) > 40 && Math.abs(EvoA.cx(e) - EvoA.cx(p)) > 120);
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
    // Dịch chuyển: vệt mờ xanh nối 2 vị trí + tàn ảnh Lam ở chỗ cũ + vòng hiện ra ở chỗ mới
    EvoBodyKit.effects.gjTp = {
        draw(f) {
            const age = f.maxLife - f.life, k = f.life / f.maxLife, d = f.data || f;
            const x0 = d.x0, x1 = d.x1, y = d.y;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(147,197,253,${0.5 * k})`; ctx.lineWidth = 2;
            ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
            EvoA.ring(x0, y, 10 + age * 0.9, BLUE, 2, 0.8 * k, 12);
            EvoA.bloom(x0, y, 26, '96,165,250', 0.5 * k);
            EvoA.ring(x1, y, 26 - Math.min(16, age * 1.2), '#e0f2fe', 2, 0.9 * k, 14);
            ctx.restore();
        },
    };
    EvoBodyKit.effects.gjBlock = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 34 + k * 8, '#e0f2fe', 3 * (1 - k), 1 - k, 14);
        },
    };
    // Lam cực đại trên làn địch + màn tím
    EvoBodyKit.effects.gjHollow = {
        draw(f) {
            const age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const W = canvas.width, H = canvas.height;
            ctx.save();
            EvoA.dim(0.55 * a, '12,4,32');
            const pull = age < GJ_HP_PULL, k = Math.min(1, age / 30), R = pull ? 30 + 34 * k : Math.max(0, 64 * (1 - (age - GJ_HP_PULL) / 16));
            // vệt sao bị hút về tâm Lam
            if (pull) {
                ctx.globalAlpha = a;
                ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 1.2;
                for (let i = 0; i < 26; i++) {
                    const an = EvoA.R(f.seed, i) * Math.PI * 2 + age * 0.04, d0 = 60 + ((EvoA.R(f.seed, i + 40) * 300 - age * 6) % 300 + 300) % 300;
                    ctx.beginPath(); ctx.moveTo(f.ux + Math.cos(an) * d0, f.uy + Math.sin(an) * d0 * 0.7);
                    ctx.lineTo(f.ux + Math.cos(an + 0.15) * (d0 - 18), f.uy + Math.sin(an + 0.15) * (d0 - 18) * 0.7); ctx.stroke();
                }
            }
            if (R > 2) {
                ctx.globalAlpha = a;
                ctx.globalCompositeOperation = 'lighter';
                EvoA.bloom(f.ux, f.uy, R * 2.4, '59,130,246', 0.8);
                for (let i = 0; i < 4; i++) {
                    ctx.save(); ctx.translate(f.ux, f.uy); ctx.rotate(age * 0.09 * (i % 2 ? -1 : 1) + i);
                    ctx.scale(1, 0.32 + i * 0.12);
                    ctx.strokeStyle = i % 2 ? '#93c5fd' : '#1d4ed8'; ctx.lineWidth = 3; EvoA.glow('#60a5fa', 16);
                    ctx.beginPath(); ctx.arc(0, 0, R * (1 + i * 0.22), 0, Math.PI * 1.6); ctx.stroke(); ctx.restore();
                }
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(f.ux, f.uy, R * 0.42, 0, Math.PI * 2); ctx.fill();
                EvoA.ring(f.ux, f.uy, R * 0.42, '#dbeafe', 2, 0.9, 14);
            }
            // chữ 茈 mờ giữa sân
            ctx.globalAlpha = 0.18 * a; ctx.fillStyle = '#c084fc'; ctx.font = 'bold 150px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('茈', W / 2, H / 2);
            ctx.restore();
        },
    };
    // Hách cực đại: cầu đỏ ở nòng phóng tới gặp Lam
    EvoBodyKit.effects.gjRed = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, mx = EvoA.cx(p), my = EvoA.muzzle(p) + K.dir(p) * 26;
            const x = mx + (f.tx - mx) * k * 0.5, y = my + K.dir(p) * 60 * k, r = 14 + 14 * k;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(x, y, r * 2.6, '239,68,68', 0.85);
            ctx.fillStyle = '#fff1f2'; EvoA.glow(RED, 20); ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill();
            EvoA.ring(x, y, r, RED, 3, 0.9, 16);
            ctx.restore();
        },
    };
    // Tia Tử cực đại
    EvoBodyKit.effects.gjBeam = {
        draw(f) {
            const k = 1 - f.life / f.maxLife, w = GJ_HP_W * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) * 0.9);
            const y0 = Math.min(f.y, f.end), h = Math.max(1, Math.abs(f.end - f.y));
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            if (k < 0.12) { ctx.fillStyle = `rgba(233,213,255,${0.5 * (1 - k / 0.12)})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
            if (w > 1) {
                const g = ctx.createLinearGradient(f.x - w, 0, f.x + w, 0);
                g.addColorStop(0, 'rgba(126,34,206,0)'); g.addColorStop(0.3, 'rgba(168,85,247,0.75)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
                g.addColorStop(0.7, 'rgba(168,85,247,0.75)'); g.addColorStop(1, 'rgba(126,34,206,0)');
                ctx.fillStyle = g; ctx.fillRect(f.x - w, y0, w * 2, h);
            }
            for (let i = 0; i < 6; i++) {
                const yy = y0 + ((EvoA.R(i, 3) * h + k * 900 * (i % 2 ? 1 : -1)) % h + h) % h;
                EvoA.ring(f.x + (EvoA.R(i, 5) - 0.5) * w, yy, 6 + w * 0.2, i % 2 ? '#60a5fa' : '#f87171', 2, 1 - k, 10);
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
