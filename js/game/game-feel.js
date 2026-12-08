// ==========================================
// GAME FEEL ("juice"): hit-stop, slow-mo khi kết liễu, rung camera mượt, camera "thở" / giật zoom, giật nòng
// khi bắn, nháy sáng xe khi trúng, xe nghiêng theo hướng chạy, vệt sáng đạn nhanh, hạt vụn khi đạn chạm mép
// sân, viền đỏ nhấp nháy khi máu thấp.
// ------------------------------------------
// AN TOÀN ONLINE: mọi thứ chỉ ĐỌC trạng thái để vẽ; riêng hit-stop / slow-mo (GameFeel.timeScale trong
// gameLoop) CHỈ chạy offline — online luôn trả 1 nên host/guest không lệch nhịp. tools/sim.js gọi thẳng
// tickPhysics() nên không bị ảnh hưởng. Giảm rung: nút 🌀 trong menu (FeelOpts.reduceMotion).
// Hiệu năng: không dùng shadowBlur; vệt đạn tắt ở đồ hoạ THẤP; hạt vụn nhân Quality.particleMult.
// ==========================================
const GameFeel = {
    hitStopMs: 0,
    slowT0: 0, slowMs: 0,
    punchT: 0, punchK: 0,
    ps: {},                 // trạng thái vẽ theo id xe (1/2): hp trước, nháy, giật nòng, nghiêng...
    lastFrameT: 0, fdt: 16.7,
    wasFatal: false,
    trails: new WeakMap(),  // đạn -> {x, y, hx:[], hy:[]}
    seenBullets: [],        // đạn khung trước (để biết đạn nào vừa biến mất ở mép sân)

    online() { return typeof onlineManager !== 'undefined' && onlineManager && onlineManager.isOnline; },
    guest() { return this.online() && onlineManager.role === 'guest'; },
    low() { return typeof Quality !== 'undefined' && Quality.level === 'low'; },
    motion() { return FeelOpts.motion(); },
    P(id) { const s = this.ps[id] || (this.ps[id] = { hp: null, sh: null, flashT: 0, hitT: 0, shot: null, nb: 0, recoilT: 0, lastX: null, vx: 0, tilt: 0, cdWas: 0, readyT: 0, dispHp: null, ghost: null }); return s; },

    // ---------- Vòng lặp: hit-stop / slow-mo (chỉ offline) ----------
    hitStop(ms) {
        if (this.online()) return;
        this.hitStopMs = Math.max(this.hitStopMs, ms * (FeelOpts.reduceMotion ? 0.5 : 1));
    },
    timeScale(dt) {
        if (this.online()) { this.hitStopMs = 0; return 1; }
        const fatal = typeof fatalCinematic !== 'undefined' && fatalCinematic.active;
        if (fatal && !this.wasFatal) { this.hitStopMs = Math.max(this.hitStopMs, 50); this.slowT0 = performance.now() + 50; this.slowMs = FeelOpts.reduceMotion ? 220 : 420; }
        this.wasFatal = fatal;
        if (this.hitStopMs > 0) { this.hitStopMs -= dt; return 0; }
        if (this.slowMs > 0) {
            const k = Math.max(0, (performance.now() - this.slowT0) / this.slowMs);
            if (k >= 1) { this.slowMs = 0; return 1; }
            return 0.3 + 0.7 * k * k; // chậm lại rồi nhanh dần về bình thường
        }
        return 1;
    },

    // Rung camera (gọi trong renderFrame thay cho rung ngẫu nhiên cũ): nhiễu sin mượt, biên độ giảm dần
    applyCamera(c, hasFinisherCam) {
        const now = performance.now(), m = this.motion();
        let sx = 0, sy = 0;
        if (screenShake.duration > 0) {
            const env = Math.min(1.5, screenShake.duration / 10);
            const amp = screenShake.intensity * env * 0.55 * m;
            const t = now;
            sx = amp * (0.62 * Math.sin(t * 0.071 + 1.3) + 0.38 * Math.sin(t * 0.153));
            sy = amp * (0.62 * Math.sin(t * 0.083) + 0.38 * Math.sin(t * 0.139 + 2.1));
        }
        screenShake.x = sx; screenShake.y = sy;
        // Camera "thở" + giật nhẹ (zoom) khi trúng đòn mạnh; tắt khi đang có camera kết liễu
        let z = 1;
        if (!hasFinisherCam && !FeelOpts.reduceMotion) {
            z += 0.0022 * (1 + Math.sin(now / 2100));
            if (this.punchT) {
                const k = (now - this.punchT) / 260;
                if (k >= 1) this.punchT = 0; else z += this.punchK * (1 - k) * (1 - k);
            }
        }
        if (z !== 1) {
            const W = canvas.width, H = canvas.height;
            c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
        }
        if (sx || sy) c.translate(sx, sy);
    },
    punch(k) { if (FeelOpts.reduceMotion) return; this.punchT = performance.now(); this.punchK = Math.min(0.03, k); },

    // ---------- Đầu mỗi khung hình: phát hiện trúng đòn / bắn / di chuyển (chỉ đọc state) ----------
    preFrame() {
        const now = performance.now();
        this.fdt = this.lastFrameT ? Math.max(1, Math.min(50, now - this.lastFrameT)) : 16.7;
        this.lastFrameT = now;
        const fr = this.fdt / 16.67;
        for (const p of [p1, p2]) {
            if (!p) continue;
            const s = this.P(p.id);
            if (s.ref !== p) { s.ref = p; s.hp = p.hp; s.sh = p.shield || 0; s.shot = p.lastShot; s.nb = p.bullets ? p.bullets.length : 0; s.lastX = p.x; s.vx = 0; s.tilt = 0; s.dispHp = p.hp; s.ghost = p.hp; s.cdWas = p.skillCd || 0; }
            // Trúng đòn: máu hoặc khiên giảm
            const lost = Math.max(0, (s.hp - p.hp)) + Math.max(0, (s.sh - (p.shield || 0))) * 0.5;
            if (lost > 0.001 && p.hp > 0) {
                s.flashT = now;
                if (p.hp < s.hp) s.hitT = now;
                const big = lost / Math.max(1, p.maxHp);
                if (big >= 0.12) this.punch(0.008 + big * 0.04);
                // Guest không chạy tickPhysics -> không có rung màn hình từ takeDamage: rung nhẹ tại chỗ
                if (this.guest()) triggerScreenShake(Math.min(7, 2 + lost * 1.5), 8);
            }
            s.hp = p.hp; s.sh = p.shield || 0;
            // Bắn: mốc lastShot đổi hoặc số đạn tăng -> giật nòng
            const nb = p.bullets ? p.bullets.length : 0;
            if ((p.lastShot !== s.shot && s.shot !== null) || nb > s.nb) s.recoilT = now;
            s.shot = p.lastShot; s.nb = nb;
            // Nghiêng theo vận tốc ngang (làm mượt)
            const vx = s.lastX === null ? 0 : (p.x - s.lastX) / fr;
            s.lastX = p.x;
            s.vx += (Math.max(-8, Math.min(8, vx)) - s.vx) * Math.min(1, 0.25 * fr);
            // Lò xo nhẹ: nghiêng theo tốc, dừng đột ngột thì lắc lại một nhịp (xe bay nghiêng mạnh hơn)
            const tm = this.tiltMult ? this.tiltMult(p) : 1;
            const target = Math.max(-0.085 * tm, Math.min(0.085 * tm, s.vx * 0.028 * tm)) * this.motion();
            s.tiltV = ((s.tiltV || 0) + (target - s.tilt) * Math.min(1, 0.16 * fr)) * Math.pow(0.7, fr);
            s.tilt += s.tiltV * fr;
            if (Math.abs(s.tilt) > 0.2) s.tilt = Math.sign(s.tilt) * 0.2;
        }
    },

    // Độ lệch vẽ của xe (giật nòng, nghiêng) + độ sáng nháy trắng 0..1
    tankFx(p) {
        const s = this.ps[p.id];
        if (!s) return null;
        const now = performance.now(), m = this.motion();
        let dy = 0;
        if (s.recoilT) {
            // Biên độ / thời gian giật lùi theo kiểu vũ khí (js/render/tank-fx.js)
            const rp = this.recoilProfile ? this.recoilProfile(p) : { amp: 2.4, dur: 120 };
            const k = (now - s.recoilT) / Math.max(1, rp.dur);
            if (k >= 1) s.recoilT = 0;
            else { const e = k < 0.2 ? k / 0.2 : (1 - (k - 0.2) / 0.8) * (1 - (k - 0.2) / 0.8); dy = (p.id === 1 ? 1 : -1) * rp.amp * e * m * (p.h / 30); }
        }
        let flash = 0;
        if (s.flashT) { const k = (now - s.flashT) / 110; if (k >= 1) s.flashT = 0; else flash = 1 - k; }
        const rot = (p.id === 1 ? 1 : -1) * s.tilt;
        // Đẩy lùi hình ảnh khi trúng đòn (js/render/impact-fx.js) — không đổi vị trí logic
        let dx = 0;
        const kb = typeof ImpactFx !== 'undefined' ? ImpactFx.kick(p) : null;
        if (kb) { dx = kb.dx; dy += kb.dy; }
        if (!dy && !dx && !flash && Math.abs(rot) < 0.002) return null;
        return { dx, dy, rot, flash };
    },

    // ---------- Dưới xe: vệt sáng đạn nhanh + hạt vụn đạn chạm mép sân ----------
    drawUnder() {
        const lowQ = this.low();
        const now = [];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const p of [p1, p2]) {
            if (!p || !Array.isArray(p.bullets)) continue;
            const team = p.id === 1 ? '120,220,255' : '255,110,140';
            for (const b of p.bullets) {
                if (!b || typeof b.x !== 'number' || typeof b.y !== 'number') continue;
                const bw = b.w || b.size || 5, bh = b.h || bw;
                const cx = b.x + bw / 2, cy = b.y + bh / 2;
                now.push({ b, cx, cy, team, owner: p });
                if (lowQ || bw > 14) continue;
                let tr = this.trails.get(b);
                if (!tr) { tr = { hx: [cx], hy: [cy] }; this.trails.set(b, tr); continue; }
                const lx = tr.hx[tr.hx.length - 1], ly = tr.hy[tr.hy.length - 1];
                const d = Math.hypot(cx - lx, cy - ly);
                if (d > 60) { tr.hx = [cx]; tr.hy = [cy]; continue; } // dịch chuyển tức thời (cổng, phản đạn...)
                tr.hx.push(cx); tr.hy.push(cy);
                if (tr.hx.length > 5) { tr.hx.shift(); tr.hy.shift(); }
                if (d < 5.5 || tr.hx.length < 3) continue; // chỉ đạn nhanh
                const n = tr.hx.length, w = Math.max(1.2, Math.min(4, bw * 0.55));
                for (let i = 1; i < n; i++) {
                    const a = (i / n) * 0.45;
                    ctx.strokeStyle = `rgba(${team},${a.toFixed(3)})`;
                    ctx.lineWidth = w * (0.4 + 0.6 * i / n);
                    ctx.beginPath(); ctx.moveTo(tr.hx[i - 1], tr.hy[i - 1]); ctx.lineTo(tr.hx[i], tr.hy[i]); ctx.stroke();
                }
            }
        }
        ctx.restore();
        // Đạn biến mất sát mép sân (chạm tường) -> tia lửa vụn. Guest bỏ qua (đạn có thể được dựng lại mỗi gói).
        if (!this.guest()) {
            const W = canvas.width, H = canvas.height, set = new Set(now.map(o => o.b));
            for (const o of this.seenBullets) {
                if (set.has(o.b)) continue;
                const edge = o.cy < 16 || o.cy > H - 16 || o.cx < 10 || o.cx > W - 10;
                if (edge) this.debris(Math.max(2, Math.min(W - 2, o.cx)), Math.max(2, Math.min(H - 2, o.cy)), o.team, o.cy < 16 ? 1 : (o.cy > H - 16 ? -1 : 0));
            }
        }
        this.seenBullets = now;
    },
    // Hạt vụn (thêm thẳng vào particles: không ghi thành sự kiện mạng)
    debris(x, y, team, dirY) {
        if (typeof particles === 'undefined') return;
        const qm = typeof Quality !== 'undefined' ? Quality.particleMult : 1;
        const n = Math.max(1, Math.round(5 * qm));
        if (particles.length > 380 * qm) return;
        for (let i = 0; i < n; i++) {
            const a = dirY ? (dirY > 0 ? Math.PI / 2 : -Math.PI / 2) + (Math.random() - 0.5) * 2.2 : Math.random() * Math.PI * 2;
            const sp = 1.2 + Math.random() * 2.6;
            particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: i % 2 ? `rgb(${team})` : '#ffe9b0', r: 1.2 + Math.random() * 1.4, life: 12 + Math.random() * 10, maxLife: 22 });
        }
    },

    // ---------- Lớp phủ màn hình (sau renderFrame): đếm ngược, chớp, viền máu thấp, vòng Skill sẵn sàng ----------
    overlay() {
        if (typeof gameState === 'undefined' || gameState.phase !== 'playing') return;
        if (typeof fatalCinematic !== 'undefined' && fatalCinematic.active) return;
        const W = canvas.width, H = canvas.height;
        ctx.save();
        // khung thế giới gốc (sân ngang: mép dưới = trái màn hình -> viền đỏ đúng phía xe)
        PcLayout.base();
        this.lowHpEdge(performance.now(), W, H);
        ctx.restore();
    },
    lowHpEdge(now, W, H) {
        const guest = this.guest(), online = this.online();
        for (const p of [p1, p2]) {
            if (!p || p.hp <= 0) continue;
            if (online && (guest ? p.id !== 2 : p.id !== 1)) continue;          // online: chỉ xe của mình
            if (!online && typeof botAI !== 'undefined' && botAI.enabled && p.id !== 1) continue;
            const k = p.hp / Math.max(0.01, p.maxHp);
            if (k > 0.3) continue;
            const beat = 0.5 + 0.5 * Math.sin(now / (k < 0.15 ? 110 : 170));
            const a = (0.16 + 0.22 * beat) * (1 - k / 0.3 * 0.5);
            // màn hình guest bị xoay: xe của guest (P2) nằm ở dưới màn hình
            const bottom = guest ? p.id === 2 : p.id === 1;
            const h = 46;
            const g = ctx.createLinearGradient(0, bottom ? H : 0, 0, bottom ? H - h : h);
            g.addColorStop(0, `rgba(255,30,60,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,30,60,0)');
            ctx.fillStyle = g; ctx.fillRect(0, bottom ? H - h : 0, W, h);
        }
    },
};


(function () {
    const rf = renderFrame;
    renderFrame = function () {
        try { GameFeel.preFrame(); } catch (e) { }
        const r = rf.apply(this, arguments);
        try { GameFeel.overlay(); } catch (e) { }
        return r;
    };
    // Xe: giật nòng, nghiêng, nháy sáng khi trúng đạn (vẽ lại hình xe cộng sáng 1 lần, chỉ ~6 khung)
    // + móc TankFx (js/render/tank-fx.js): vệt bánh/bụi (đất), lửa phản lực (dưới), Evo + chớp đầu nòng (trên), khói (không)
    if (typeof drawTankArt === 'function') {
        const dta = drawTankArt;
        const gridTf = (p) => { const s = p.w / 32; ctx.translate(p.x + p.w / 2, p.y + p.h / 2); ctx.scale(s, p.id === 1 ? s : -s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; };
        drawTankArt = function (p, statusColor) {
            if (typeof TANK_ART === 'undefined' || !TANK_ART[p.weapon]) return dta(p, statusColor);
            const H = GameFeel.tankHooks, real = !!H && H.real(p);
            const fx = real ? GameFeel.tankFx(p) : null;
            const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
            const kk = Object.assign({ t: Date.now() / 1000, s: p.w / 32 }, TEAM_COLORS[p.id] || TEAM_COLORS[1]);
            if (real) { try { H.ground(p); } catch (e) { } }
            ctx.save();
            if (fx) { ctx.translate(cx + (fx.dx || 0), cy + fx.dy); if (fx.rot) ctx.rotate(fx.rot); ctx.translate(-cx, -cy); }
            if (real) { ctx.save(); gridTf(p); try { H.under(p, kk); } catch (e) { } ctx.restore(); }
            // xích chạy theo quãng đường đã đi (đứng yên thì xích đứng yên)
            const st = real && H.st[p.id];
            TA.treadT = st ? st.dist / 20 : null;
            let ok;
            try { ok = dta(p, statusColor); } finally { TA.treadT = null; }
            if (ok && fx && fx.flash > 0) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha *= 0.85 * fx.flash;
                gridTf(p);
                try { TANK_ART[p.weapon](p, Object.assign({}, kk, tankArtEvoState(p))); } catch (e) { }
                ctx.restore();
                // lõi trắng mờ giữa xe
                ctx.save();
                ctx.globalAlpha *= 0.35 * fx.flash;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.42, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
            if (ok && H) { ctx.save(); gridTf(p); try { H.over(p, kk); } catch (e) { } ctx.restore(); }
            ctx.restore();
            if (real) { try { H.air(p); } catch (e) { } }
            return ok;
        };
    }

    // Hit-stop khi trúng đòn mạnh (chỉ offline; online timeScale luôn = 1)
    if (typeof Player !== 'undefined' && Player.prototype.takeDamage) {
        const td = Player.prototype.takeDamage;
        Player.prototype.takeDamage = function () {
            const hp = this.hp, sh = this.shield || 0;
            const r = td.apply(this, arguments);
            try {
                const lost = Math.max(0, hp - this.hp) + Math.max(0, sh - (this.shield || 0)) * 0.5;
                const mx = Math.max(1, this.maxHp || 1);
                if (lost > 0 && this.hp > 0) {
                    if (lost >= mx * 0.22) GameFeel.hitStop(55);
                    else if (lost >= Math.max(2, mx * 0.1)) GameFeel.hitStop(32);
                }
            } catch (e) { }
            return r;
        };
    }

})();
