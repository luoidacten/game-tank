// ==========================================
// Ghost (ghost) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Nhập Hồn: mỗi lần Vô Ảnh bật/tắt để lại 1 Ấn Hồn (tàn ảnh câm 2.5s); NHẤP ĐÚP -> đổi chỗ với
//          tàn ảnh gần nhất (hồi 3s), chỗ cũ thành tàn ảnh.
//   Skill Vô Ảnh Tức Thì (CD 9s): vào Vô Ảnh ngay 1.5s bất kể chu kỳ; phát kế tiếp xuyên & +30% dame.
//   Nộ: +10 mỗi phát trúng khi vô hình, +5 mỗi viên đạn địch sượt qua trong 30px khi vô hình.
//   Tuyệt Kỹ QUỶ NHẬP TRÀNG 2.5s: hồn Ghost nhập vào bóng xe địch -> địch bị đảo trái/phải (Juggernaut miễn),
//          mất 0.4 dame mỗi 0.5s; thoát ra nổ đẩy lùi, kết liễu nếu địch ≤ 20%. Xác Ghost đứng yên,
//          chỉ Vô Ảnh 1.5s đầu (miễn nhiễm ≤ 1.5s).
// ==========================================
if (FEATURE_EVO34) (function () {
    const SWAP_CD = 180, DTAP = 14;
    const S = EvoScene, K = EvoBodyKit;
    const PALE = '#c7d2fe', BLUE = '#818cf8', ICE = '#e0e7ff';
    const combo = (p, k) => K.combo(p, k);

    function myDecoys(p) { return ghostDecoys.filter(d => d.active && d.owner === p); }
    function dropMark(p) {
        const g = new GhostDecoy(p.x, p.y, p.w, p.h, p);
        g.lifeTime = g.maxLife = 150; g.mute = true; g.evoMark = true;
        ghostDecoys.push(g);
    }
    function swap(p) {
        const d = p.evoPilot;
        const list = myDecoys(p);
        if (!list.length || d.swapCd > 0 || groundedBlock(p)) return false;
        let best = list[0];
        for (const g of list) if (Math.abs(g.x - p.x) < Math.abs(best.x - p.x)) best = g;
        const ox = p.x;
        K.fx(p, 'ghostSwap', 26, { ax: ox + p.w / 2, bx: best.x + best.w / 2, y: p.y + p.h / 2 });
        p.x = Math.max(0, Math.min(canvas.width - p.w, best.x));
        best.x = ox; best.lifeTime = Math.max(best.lifeTime, 90);
        d.swapCd = SWAP_CD;
        if (combo(p, '3+4')) EvoSystem.gain(p, 'swap', 12);
        { p.isGhostActive = true; p.ghostActiveTimer = Math.max(p.ghostActiveTimer || 0, combo(p, '1+3') ? 60 : 30); }
        if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        return true;
    }

    K.register('ghost', {
        balance: {
            '1+3': { hp: 2, damage: 1.3 },
            '1+4': { hp: 1 },
            '2+3': { hp: 0.7, damage: 0.55, taken: 1.5 },
            '2+4': { damage: 0.7, taken: 1.3 },
            '3+4': { hp: 1.4, damage: 1.15 },
            '1+2+3+4': { hp: 0.35, damage: 0.35, taken: 2 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { ultExtend: 0, swapCd: 0, lastPress: -99, wasActive: false, pierce: 0, nb: 0, poss: 0, bot: 0 });
        },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.swapCd > 0) d.swapCd--;
            if (d.ultExtend > 0 && p.ultActiveTicks > 0) { p.ultActiveTicks += d.ultExtend; d.ultExtend = 0; }
            // Ấn Hồn: Vô Ảnh bật/tắt để lại tàn ảnh câm
            if (K.has(p, 3) && !!p.isGhostActive !== d.wasActive && !d.poss) dropMark(p);
            d.wasActive = !!p.isGhostActive;
            // Phát kế tiếp sau Skill: xuyên + 30% dame
            if (d.pierce && p.bullets.length > d.nb) {
                const b = p.bullets[p.bullets.length - 1];
                if (b && !b.evoSoul) { b.isPiercing = true; b.dmg *= 1.3; b.evoSoul = 1; b.w += 2; d.pierce = 0; }
            }
            d.nb = p.bullets.length;
            // Nộ: đạn địch sượt qua khi vô hình
            if (p.isGhostActive) {
                const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
                for (const b of e.bullets) if (!b.evoGhostNear && Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy) < 30) {
                    b.evoGhostNear = 1; EvoSystem.gain(p, 'dodge', 5);
                }
            }
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (d.poss > 0) return true; // hồn đang nhập: xác không bắn
            if (!K.has(p, 3) || !d.press) return false;
            const doubleTap = d.t - d.lastPress <= DTAP;
            d.lastPress = d.t;
            if (doubleTap && swap(p)) { d.lastPress = -99; return true; }
            return false;
        },
        skill(p) {
            const d = p.evoPilot;
            if (d.poss > 0) return false;
            p.isGhostActive = true;
            p.ghostActiveTimer = Math.max(p.ghostActiveTimer || 0, 90);
            d.pierce = 1; d.nb = p.bullets.length;
            K.fx(p, 'ghostVanish', 30, {});
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        },
        ultimate(p) {
            const e = K.enemy(p), d = p.evoPilot;
            const life = combo(p, '1+2+3+4') ? 210 : 150;
            d.poss = life + 18;
            d.ultExtend = life - 150;
            p.isGhostActive = true; p.ghostActiveTimer = Math.max(p.ghostActiveTimer || 0, 90);
            K.fx(p, 'ghostPossess', life + 18, { ox: p.x + p.w / 2, oy: p.y + p.h / 2, dealt: 0, tick: 0 });
            if (combo(p, '2+4')) for (const off of [-26, 26]) {
                const g = new GhostDecoy(Math.max(0, Math.min(canvas.width - p.w, e.x + e.w / 2 - p.w / 2 + off)), p.y, p.w, p.h, p);
                g.lifeTime = g.maxLife = 90; ghostDecoys.push(g);
            }
            triggerScreenShake(4, 14);
        },
        bot(p, e, aligned, inp, t) {
            const d = p.evoPilot;
            if (K.has(p, 3) && d.swapCd <= 0 && myDecoys(p).length) {
                const cx = p.x + p.w / 2;
                const danger = e.bullets.some(b => Math.abs(b.x - cx) < p.w && Math.abs(b.y - (p.y + p.h / 2)) < 90 && (p.id === 1 ? b.vy > 0 : b.vy < 0));
                if (danger && !d.bot) d.bot = 4;
            }
            if (d.bot > 0) { inp.s = d.bot === 4 || d.bot === 2; d.bot--; }
        },
        botSkill(p, e) {
            const cx = p.x + p.w / 2;
            return !p.isGhostActive && e.bullets.some(b => Math.abs(b.x - cx) < p.w * 1.2 && Math.abs(b.y - (p.y + p.h / 2)) < 110);
        },
        dealt(p) { if (p.isGhostActive) EvoSystem.gain(p, 'phase', 10); },
    });
    // Hồn nhập: xác đứng yên
    const reg = CharHooks.registry.ghost;
    const oldSpeed = reg.speed;
    reg.speed = function (s) {
        if (this.evoPilot && this.evoPilot.poss > 0) return 0;
        return oldSpeed ? oldSpeed.call(this, s) : s;
    };
    // Bị nhập: đảo trái/phải (Juggernaut miễn)
    (function () {
        const update = Player.prototype.update;
        Player.prototype.update = function () {
            if (this.evoPossessed > 0 && this.weapon !== 'juggernaut' && this.hp > 0) {
                const inp = inputs[this.id === 1 ? 'p1' : 'p2'], l = inp.l;
                inp.l = inp.r; inp.r = l;
                try { return update.apply(this, arguments); } finally { inp.r = inp.l; inp.l = l; }
            }
            return update.apply(this, arguments);
        };
    })();

    // ---------- Hiệu ứng ----------
    function wisp(x, y, r, a, alpha) {
        S.glow(x, y, r * 2.2, 'rgba(165,180,252,0.9)', alpha * 0.6);
        ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = ICE;
        ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    K.effects.ghostSwap = {
        draw() { },
        over(f) {
            const a = S.age(f), k = a / f.maxLife, env = 1 - k;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            // dải hồn nối hai điểm (hai làn khói xoắn)
            for (let s = -1; s <= 1; s += 2) {
                ctx.globalAlpha = 0.6 * env; ctx.strokeStyle = s > 0 ? PALE : BLUE; ctx.lineWidth = 3;
                ctx.beginPath();
                for (let i = 0; i <= 16; i++) {
                    const u = i / 16, x = f.ax + (f.bx - f.ax) * u, y = f.y + Math.sin(u * Math.PI * 2 + a * 0.4) * 8 * s * Math.sin(u * Math.PI);
                    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
                }
                ctx.stroke();
            }
            ctx.restore();
            S.ring(f.ax, f.y, 6 + a * 1.4, PALE, 2.5, env);
            S.ring(f.bx, f.y, 26 - a * 0.8, ICE, 2.5, env);
            wisp(f.bx, f.y, 10, a, env);
        },
    };
    K.effects.ghostVanish = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife;
            const x = p.x + p.w / 2, y = p.y + p.h / 2;
            S.ring(x, y, 8 + a * 1.6, ICE, 3, env);
            S.ring(x, y, 4 + a * 2.4, BLUE, 1.5, env * 0.7);
            ctx.save();
            for (let i = 0; i < S.n(10); i++) {
                const ang = S.R(i * 3.3) * Math.PI * 2, dist = a * (1 + S.R(i) * 1.6);
                ctx.globalAlpha = env * 0.8; ctx.fillStyle = i % 2 ? ICE : BLUE;
                ctx.beginPath(); ctx.arc(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist - a * 0.4, 2.2 * env + 0.5, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    // Tuyệt Kỹ: hồn bay sang (18 tick), nhập, thoát nổ
    K.effects.ghostPossess = {
        update(f, p) {
            const e = K.enemy(p), d = p.evoPilot, a = S.age(f);
            d.poss = f.life;
            if (a < 18 || e.hp <= 0) { if (f.life === 1) d.poss = 0; return; }
            e.evoPossessed = f.life > 1 ? 2 : 0;
            if (f.life > 1 && (a - 18) % 30 === 29) {
                const v = S.spend(p, 'possDealt', 0.4, e);
                if (v > 0) K.hit(p, e, v, 0, { unavoidable: true, isEnvironmental: true });
                spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, PALE, 6);
            }
            if (f.life === 1) {
                d.poss = 0; p.evoPilot.possDealt = 0; e.evoPossessed = 0;
                const away = Math.sign((e.x + e.w / 2) - (p.x + p.w / 2)) || 1;
                if (e.weapon !== 'juggernaut') e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + away * 46));
                K.hit(p, e, 0.5, 0.2, { unavoidable: true });
                K.fx(p, 'ghostBurst', 34, { x: e.x + e.w / 2, y: e.y + e.h / 2 });
                triggerScreenShake(8, 16);
            }
        },
        draw() { },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 14, 12);
            const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
            // màn ngả xanh lam lạnh + tối viền
            S.tint('#0b1240', 0.42 * env);
            S.vignette('rgba(10,12,40,0.95)', 0.65 * env);
            S.edgeGlow(f.side, 'rgba(129,140,248,0.55)', env);
            if (a < 18) {
                // hồn rời xác bay sang địch theo đường cong
                const k = S.easeOut(a / 18), ox = f.ox, oy = f.oy;
                const mx = (ox + ex) / 2 + (ox < ex ? -70 : 70), my = (oy + ey) / 2;
                for (let i = 0; i < 6; i++) {
                    const u = Math.max(0, k - i * 0.05), w = 1 - u;
                    wisp(w * w * ox + 2 * w * u * mx + u * u * ex, w * w * oy + 2 * w * u * my + u * u * ey, 9 - i, a, 1 - i * 0.14);
                }
                return;
            }
            // QUỶ: bóng trùm khổng lồ phủ lên xe địch, tay bóng siết thân xe, đôi mắt trắng
            const pulse = 0.5 + 0.5 * Math.sin(a * 0.25);
            const R = e.w * 1.55 + 4 * Math.sin(a * 0.08);
            ctx.save();
            ctx.globalAlpha = env;
            // quầng lạnh
            S.glow(ex, ey, R * 1.9, 'rgba(99,102,241,0.55)', env * 0.7);
            // thân áo choàng: đầu tròn, vạt dưới gợn sóng
            const hy = ey - R * 0.25;
            const cg = ctx.createRadialGradient(ex, hy - R * 0.3, 2, ex, hy, R * 1.4);
            cg.addColorStop(0, 'rgba(30,27,75,0.92)'); cg.addColorStop(0.6, 'rgba(10,10,35,0.9)'); cg.addColorStop(1, 'rgba(10,10,35,0.15)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(ex, hy, R, Math.PI, 0);
            const n = 7;
            for (let i = 0; i <= n; i++) {
                const u = i / n, x = ex + R - u * 2 * R;
                const y = hy + R * 1.05 + Math.sin(u * Math.PI * 3 + a * 0.25) * 5 + (i % 2 ? -7 : 3);
                ctx.lineTo(x, y);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(199,210,254,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
            // tay bóng siết hai bên xe
            ctx.strokeStyle = 'rgba(15,15,45,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
            for (const sd of [-1, 1]) {
                const grip = Math.sin(a * 0.15 + sd) * 3;
                ctx.beginPath(); ctx.moveTo(ex + sd * R * 0.8, hy + R * 0.2);
                ctx.quadraticCurveTo(ex + sd * (R + 6), ey + grip, ex + sd * e.w * 0.45, ey + e.h * 0.35);
                ctx.stroke();
                ctx.lineWidth = 2;
                for (let fgr = -1; fgr <= 1; fgr++) { ctx.beginPath(); ctx.moveTo(ex + sd * e.w * 0.45, ey + e.h * 0.35); ctx.lineTo(ex + sd * (e.w * 0.3), ey + e.h * 0.35 + 5 + fgr * 3); ctx.stroke(); }
                ctx.lineWidth = 4;
            }
            // mắt + miệng
            const blink = (a % 70) < 4 ? 0.15 : 1;
            for (const sd of [-1, 1]) {
                S.glow(ex + sd * R * 0.36, hy - R * 0.1, 12, 'rgba(255,255,255,0.95)', env * 0.85);
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.ellipse(ex + sd * R * 0.36, hy - R * 0.1, 4.2, 3.6 * blink, sd * 0.35, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = 'rgba(224,231,255,0.75)';
            ctx.beginPath(); ctx.ellipse(ex, hy + R * 0.32, 5 + 2 * pulse, 2.5 + 3 * pulse, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            // thì thầm: ký tự hồn xoay quanh
            const glyphs = ['…', '⇆', '☾', '…', '⇆'];
            for (let i = 0; i < 5; i++) {
                const t = a * 0.04 + i * 1.26, r = 34 + 6 * Math.sin(a * 0.1 + i);
                S.text(glyphs[i], ex + Math.cos(t) * r, ey + Math.sin(t) * r * 0.7, 11, ICE, env * (0.4 + 0.4 * pulse), 'rgba(0,0,0,0)');
            }
            // dây hồn nối từ xác Ghost
            const ox = p.x + p.w / 2, oy = p.y + p.h / 2;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([3, 7]); ctx.lineDashOffset = -a;
            ctx.globalAlpha = 0.35 * env; ctx.strokeStyle = PALE; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.restore();
            S.text('ĐẢO CHIỀU!', ex, e.id === 2 ? e.y + e.h + 26 : e.y - 18, 10, PALE, env * pulse);
        },
    };
    K.effects.ghostBurst = {
        draw() { },
        over(f) {
            const a = S.age(f), k = a / f.maxLife, env = 1 - k;
            S.tint('#e0e7ff', Math.max(0, 0.25 - a * 0.03));
            S.ring(f.x, f.y, 10 + a * 3.2, ICE, 5 * env + 1, env);
            S.ring(f.x, f.y, 6 + a * 2, BLUE, 2, env);
            S.rays(f.x, f.y, 8, 40 + a * 2.5, 12, 0.3, 'rgba(199,210,254,0.8)', env * 0.8, 0.05);
            for (let i = 0; i < S.n(12); i++) {
                const ang = i / 12 * Math.PI * 2 + 0.2, dist = a * (2 + S.R(i) * 1.5);
                wisp(f.x + Math.cos(ang) * dist, f.y + Math.sin(ang) * dist, 5 * env + 1, a, env);
            }
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)

    // Ấn Hồn câm: vẽ dạng hồn xanh (không phải tàn ảnh bắn của Evo 2)
    const draw = GhostDecoy.prototype.draw;
    GhostDecoy.prototype.draw = function () {
        if (!this.evoMark || !this.active) return draw.apply(this, arguments);
        const a = this.lifeTime / this.maxLife, x = this.x + this.w / 2, y = this.y + this.h / 2, t = this.lifeTime;
        ctx.save();
        ctx.globalAlpha = 0.5 * a;
        if (!((typeof coreSmallArtAt === 'function') && coreSmallArtAt(this.owner, this.x, this.y, 0.35 * a, '#a5b4fc'))) {
            ctx.fillStyle = '#a5b4fc'; ctx.fillRect(this.x, this.y, this.w, this.h);
        }
        ctx.restore();
        S.ring(x, y, this.w * 0.75 + Math.sin(t * 0.2) * 2, PALE, 1.5, 0.6 * a, 6);
        S.text('☾', x, y - this.h * 0.8, 9, ICE, 0.7 * a, 'rgba(0,0,0,0)');
    };
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('ghost', {
    c1: '#818cf8', c2: '#e0e7ff', dark: '#0c0a24', slogan: 'Bóng ta trong bóng ngươi — trái thành phải',
    sfx: [[0, 330, 'sine', 0.6, 0.08], [0, 349, 'sine', 0.6, 0.08], [200, 165, 'triangle', 0.6, 0.08]],
    icon(g, mode) {
        const body = () => { g.beginPath(); g.moveTo(-8, 11); g.lineTo(-8, -2); g.arc(0, -2, 8, Math.PI, 0); g.lineTo(8, 11); g.lineTo(5, 8); g.lineTo(2, 11); g.lineTo(-1, 8); g.lineTo(-4, 11); g.closePath(); };
        if (mode === 'ult') { // hồn quỷ nhập tràng
            g.save(); g.scale(1.15, 1.15); body(); g.fill();
            g.fillStyle = '#0c0a24'; g.beginPath(); g.ellipse(-3, -2, 1.8, 2.8, 0, 0, Math.PI * 2); g.ellipse(3, -2, 1.8, 2.8, 0, 0, Math.PI * 2); g.fill(); g.restore();
        } else { // vô ảnh
            g.setLineDash([3, 2.5]); g.lineWidth = 2; body(); g.stroke(); g.setLineDash([]);
            g.beginPath(); g.arc(-3, -2, 1.5, 0, Math.PI * 2); g.arc(3, -2, 1.5, 0, Math.PI * 2); g.fill();
        }
    },
});
