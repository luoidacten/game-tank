// ==========================================
// ĐẾM NGƯỢC ĐẦU HIỆP: "HIỆP N" + tỉ số -> 3 · 2 · 1 · CHIẾN!  (+ cài đặt cảm giác chơi FeelOpts)
// ------------------------------------------
// Sau startRound(), mỗi máy tự đóng băng tickPhysics trong FREEZE ms (xe đứng yên, không bắn, không nhận sát
// thương), chỉ vẽ. Hết đếm thì dời các mốc thời gian của hiệp (bo, thùng, chướng ngại) đúng bằng FREEZE — giống
// cơ chế tạm dừng. Online: host & guest cùng đếm khi bắt đầu hiệp (guest nhận START_ROUND), host không mô phỏng
// gì trong lúc đếm nên không lệch; không thêm trường nào vào gameState / Player (gói đồng bộ không đổi).
// tools/sim.js gọi thẳng tickPhysics() nên không bị ảnh hưởng; tools/smoke.js đặt window.__noCountdown = true.
// Tắt: nút ⏱ trong menu (localStorage 'cy_countdown' = '0'); Phòng Tập luôn bỏ qua.
// ==========================================

// Cài đặt cảm giác chơi (dùng chung cho đếm ngược, chuyển cảnh, game-feel.js)
const FeelOpts = {
    countdown: true,
    reduceMotion: false, // giảm rung / phóng to / camera thở
    vibrate: true,       // rung điện thoại khi nhấn nút (js/game/input-feel.js)
    load() {
        try {
            if (localStorage.getItem('cy_countdown') === '0') this.countdown = false;
            if (localStorage.getItem('cy_vibrate') === '0') this.vibrate = false;
            const m = localStorage.getItem('cy_reduce_motion');
            if (m === '1') this.reduceMotion = true;
            else if (m === null && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.reduceMotion = true;
        } catch (e) { }
        document.body.classList.toggle('feel-reduce-motion', this.reduceMotion);
    },
    save() {
        try {
            localStorage.setItem('cy_countdown', this.countdown ? '1' : '0');
            localStorage.setItem('cy_reduce_motion', this.reduceMotion ? '1' : '0');
            localStorage.setItem('cy_vibrate', this.vibrate ? '1' : '0');
        } catch (e) { }
        document.body.classList.toggle('feel-reduce-motion', this.reduceMotion);
        this.updateButtons();
    },
    updateButtons() {
        document.querySelectorAll('.feel-countdown-toggle').forEach(b => { b.textContent = '⏱ ĐẾM NGƯỢC: ' + (this.countdown ? 'BẬT' : 'TẮT'); });
        document.querySelectorAll('.feel-motion-toggle').forEach(b => { b.textContent = '🌀 RUNG MÀN HÌNH: ' + (this.reduceMotion ? 'GIẢM' : 'ĐẦY ĐỦ'); });
        document.querySelectorAll('.feel-vibrate-toggle').forEach(b => { b.textContent = '📳 RUNG ĐIỆN THOẠI: ' + (this.vibrate ? 'BẬT' : 'TẮT'); });
    },
    online() { return typeof onlineManager !== 'undefined' && onlineManager && onlineManager.isOnline; },
    low() { return typeof Quality !== 'undefined' && Quality.level === 'low'; },
    motion() { return this.reduceMotion ? 0.35 : 1; },
    // 2 người cùng máy (P2 cầm máy ngược) -> chữ lớn vẽ 2 bản, bản của P2 xoay 180°
    dual() {
        if (typeof PcLayout !== 'undefined' && PcLayout.on) return false; // bố cục PC: 2 người ngồi cạnh nhau, cùng nhìn 1 phía
        if (this.online()) return false;
        if (typeof botAI !== 'undefined' && botAI.enabled) return false;
        if (typeof TrainMode !== 'undefined' && TrainMode.active && !TrainMode.coop) return false;
        return true;
    },
};

// ==========================================
// ĐẾM NGƯỢC ĐẦU HIỆP: "HIỆP N" + tỉ số -> 3 · 2 · 1 · CHIẾN!
// Đóng băng mô phỏng (xe đứng yên, không bắn, không nhận sát thương) trong FREEZE ms rồi dời các mốc thời gian
// của hiệp (bo, thùng, chướng ngại) đúng bằng khoảng đó, giống cơ chế tạm dừng.
// ==========================================
const RoundCountdown = {
    INTRO: 760, STEP: 620, FIGHT: 700,
    on: false, t0: 0, ended: true, beat: -2, info: null,
    get FREEZE() { return this.INTRO + this.STEP * 3; },

    enabled() {
        if (window.__noCountdown) return false;
        if (!FeelOpts.countdown) return false;
        if (typeof SandboxLab !== 'undefined' && SandboxLab.active && SandboxLab.active()) return false; // Phòng Tập: vào thẳng
        return true;
    },
    start() {
        this.on = false; this.ended = true;
        if (!this.enabled()) return;
        const train = typeof TrainMode !== 'undefined' && TrainMode.active;
        this.info = {
            round: gameState.round || 1, s1: gameState.p1Score || 0, s2: gameState.p2Score || 0,
            map: (document.getElementById('hudMapBadge') || {}).innerText || '',
            train,
        };
        this.on = true; this.ended = false; this.t0 = performance.now(); this.beat = -2;
        // Băng rôn HTML giữa sân (vòng + map) trùng nội dung -> ẩn trong lúc đếm
        const banner = document.getElementById('roundIntroBanner');
        if (banner) banner.classList.remove('show');
    },
    // Còn đóng băng mô phỏng không (gọi mỗi khung từ gameLoop)
    holding() {
        if (!this.on || this.ended) return false;
        const e = performance.now() - this.t0;
        this.sound(e);
        if (e < this.FREEZE) return true;
        this.finish();
        return false;
    },
    finish() {
        if (this.ended) return;
        this.ended = true;
        const d = this.FREEZE;
        if (typeof gameState !== 'undefined') {
            if (typeof gameState.roundStartTime === 'number') gameState.roundStartTime += d;
            if (typeof gameState.lastObstacleSpawn === 'number') gameState.lastObstacleSpawn += d;
            if (typeof gameState.lastArtillerySpawn === 'number' && gameState.lastArtillerySpawn) gameState.lastArtillerySpawn += d;
        }
        if (typeof lastCrateSpawn === 'number') lastCrateSpawn += d;
        if (typeof GameFeel !== 'undefined') GameFeel.punch(0.012);
    },
    // Tạm dừng giữa lúc đếm -> dời mốc
    shift(ms) { if (this.on && !this.ended) this.t0 += ms; },
    holdingNow() { return this.on && !this.ended; },

    sound(e) {
        const b = e < this.INTRO ? -1 : Math.min(3, Math.floor((e - this.INTRO) / this.STEP));
        if (b === this.beat) return;
        this.beat = b;
        if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted) return;
        // playTone không bị NetState ghi thành sự kiện -> guest tự phát, không bị phát đôi
        const tone = (f, type, dur, vol) => { try { soundSystem.playTone(f, type, dur, vol, 0.001); } catch (err) { } };
        if (b === -1) { tone(196, 'triangle', 0.35, 0.09); setTimeout(() => tone(294, 'triangle', 0.3, 0.07), 90); }
        else if (b < 3) tone([523, 587, 659][b], 'square', 0.1, 0.08);
        else { tone(1046, 'sawtooth', 0.28, 0.08); tone(1568, 'sine', 0.4, 0.09); tone(82, 'sawtooth', 0.45, 0.14); }
    },

    draw(now, W, H) {
        if (!this.on) return;
        const e = now - this.t0;
        if (e > this.FREEZE + this.FIGHT) { this.on = false; return; }
        const u = Math.max(0.62, Math.min(1.15, Math.min(W / 400, H / 640)));
        // Nền tối nhẹ trong lúc đóng băng, tan dần khi CHIẾN!
        const dimA = e < this.FREEZE ? Math.min(1, e / 200) * 0.42 : 0.42 * Math.max(0, 1 - (e - this.FREEZE) / 260);
        if (dimA > 0.01) { ctx.fillStyle = `rgba(3,6,14,${dimA.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
        if (FeelOpts.dual()) {
            const uu = u * 0.86;
            this.drawCopy(e, W / 2, H * 0.69, uu, false, W);
            this.drawCopy(e, W / 2, H * 0.31, uu, true, W);
        } else {
            this.drawCopy(e, W / 2, H * 0.5, u, false, W);
        }
        // Chớp sáng khi CHIẾN!
        if (e >= this.FREEZE && e < this.FREEZE + 180) {
            const k = (e - this.FREEZE) / 180;
            ctx.fillStyle = `rgba(255,250,230,${(0.3 * FeelOpts.motion() * (1 - k) * (1 - k)).toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
        }
    },

    drawCopy(e, x, y, u, flip, W) {
        ctx.save();
        ctx.translate(x, y);
        if (flip) ctx.rotate(Math.PI);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const I = this.info || { round: 1, s1: 0, s2: 0, map: '' };
        // --- Thẻ HIỆP N + tỉ số: giữa lúc intro, sau đó lùi xuống dưới số đếm ---
        if (!I.train && e < this.FREEZE + 120) {
            const kIn = Math.min(1, e / 260), easeIn = 1 - Math.pow(1 - kIn, 3);
            const kMove = Math.max(0, Math.min(1, (e - this.INTRO + 120) / 260)), em = kMove * kMove * (3 - 2 * kMove);
            const cy = em * 92 * u, sc = (1.15 - 0.15 * easeIn) * (1 - 0.3 * em);
            const a = easeIn * (e > this.FREEZE - 100 ? Math.max(0, 1 - (e - this.FREEZE + 100) / 220) : 1);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.translate(0, cy); ctx.scale(sc, sc);
            // dải sáng ngang quét qua
            const bw = Math.min(W * 0.92, 380 * u), bh = 70 * u;
            const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
            g.addColorStop(0, 'rgba(0,229,255,0)'); g.addColorStop(0.2, 'rgba(0,229,255,0.16)');
            g.addColorStop(0.5, 'rgba(10,14,30,0.82)'); g.addColorStop(0.8, 'rgba(255,45,107,0.16)'); g.addColorStop(1, 'rgba(255,45,107,0)');
            ctx.fillStyle = g;
            this.skewRect(-bw / 2 * easeIn, -bh / 2, bw * easeIn, bh, 10 * u);
            ctx.fill();
            ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,215,64,0.55)';
            ctx.beginPath(); ctx.moveTo(-bw * 0.32 * easeIn, -bh / 2); ctx.lineTo(bw * 0.32 * easeIn, -bh / 2); ctx.moveTo(-bw * 0.32 * easeIn, bh / 2); ctx.lineTo(bw * 0.32 * easeIn, bh / 2); ctx.stroke();
            // vệt sáng chạy ngang
            const sweep = ((e % 900) / 900) * bw - bw / 2;
            const sg = ctx.createLinearGradient(sweep - 30, 0, sweep + 30, 0);
            sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sg; ctx.fillRect(sweep - 30, -bh / 2, 60, bh);
            // chữ
            ctx.font = `900 ${Math.round(24 * u)}px 'Be Vietnam Pro', 'Orbitron', Arial, sans-serif`;
            this.neonText('HIỆP ' + I.round, 0, -13 * u, '#ffd740', 'rgba(255,190,40,0.35)', u);
            ctx.font = `900 ${Math.round(17 * u)}px 'Orbitron', Arial, sans-serif`;
            const sL = String(I.s1), sR = String(I.s2);
            // P1 (xanh) bên trái, P2 (đỏ) bên phải theo góc nhìn
            const left = flip ? { t: 'P2  ' + sR, c: '#ff5c8a' } : { t: 'P1  ' + sL, c: '#4fe6ff' };
            const right = flip ? { t: sL + '  P1', c: '#4fe6ff' } : { t: sR + '  P2', c: '#ff5c8a' };
            ctx.textAlign = 'right'; ctx.fillStyle = left.c; ctx.fillText(left.t, -14 * u, 16 * u);
            ctx.textAlign = 'left'; ctx.fillStyle = right.c; ctx.fillText(right.t, 14 * u, 16 * u);
            ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillText('–', 0, 16 * u);
            if (I.map) {
                ctx.font = `800 ${Math.round(10 * u)}px 'Be Vietnam Pro', Arial, sans-serif`;
                ctx.fillStyle = 'rgba(120,255,220,0.85)';
                ctx.fillText(I.map, 0, 46 * u);
            }
            ctx.restore();
        }
        // --- Số đếm 3 · 2 · 1 ---
        if (e >= this.INTRO && e < this.FREEZE) {
            const idx = Math.floor((e - this.INTRO) / this.STEP), be = (e - this.INTRO) - idx * this.STEP, k = be / this.STEP;
            const col = ['#00e5ff', '#ffd23f', '#ff2d6b'][idx], glow = ['rgba(0,229,255,', 'rgba(255,210,63,', 'rgba(255,45,107,'][idx];
            const m = FeelOpts.motion();
            // vòng xung kích nở ra
            const rk = Math.min(1, k / 0.7);
            ctx.strokeStyle = glow + (0.55 * (1 - rk)).toFixed(3) + ')';
            ctx.lineWidth = (6 - 4 * rk) * u;
            ctx.beginPath(); ctx.arc(0, -8 * u, (46 + 70 * (1 - Math.pow(1 - rk, 2))) * u, 0, Math.PI * 2); ctx.stroke();
            // vòng tĩnh + 2 cung xoay
            ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2 * u;
            ctx.beginPath(); ctx.arc(0, -8 * u, 58 * u, 0, Math.PI * 2); ctx.stroke();
            const rot = e / 260;
            ctx.strokeStyle = col; ctx.lineWidth = 3.2 * u; ctx.lineCap = 'round';
            ctx.globalAlpha = 0.9;
            ctx.beginPath(); ctx.arc(0, -8 * u, 58 * u, rot, rot + 1.1); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, -8 * u, 58 * u, rot + Math.PI, rot + Math.PI + 1.1); ctx.stroke();
            // cung tiến độ của nhịp hiện tại
            ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6 * u;
            ctx.beginPath(); ctx.arc(0, -8 * u, 66 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.stroke();
            ctx.globalAlpha = 1;
            // số: phóng to rồi co về, mờ dần cuối nhịp
            let sc = k < 0.22 ? 1 + 0.75 * Math.pow(1 - k / 0.22, 2) * m : 1 - 0.1 * (k - 0.22);
            if (k < 0.22) sc *= 1 + 0.06 * Math.sin(k / 0.22 * Math.PI) * m;
            const a = k < 0.08 ? k / 0.08 : (k > 0.82 ? Math.max(0, 1 - (k - 0.82) / 0.18) : 1);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.translate(0, -6 * u); ctx.scale(sc, sc);
            ctx.font = `900 ${Math.round(84 * u)}px 'Orbitron', Arial, sans-serif`;
            this.neonText(String(3 - idx), 0, 0, col, glow + '0.30)', u, true);
            ctx.restore();
        }
        // --- CHIẾN! ---
        if (e >= this.FREEZE) {
            const k = (e - this.FREEZE) / this.FIGHT;
            const m = FeelOpts.motion();
            const pop = k < 0.2 ? 1 + 1.1 * Math.pow(1 - k / 0.2, 3) * m : 1 + 0.06 * (k - 0.2);
            const a = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
            // vệt sáng ngang 2 bên
            const sw = Math.min(1, k / 0.35);
            ctx.globalAlpha = a * 0.85;
            const lg = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
            lg.addColorStop(0, 'rgba(255,215,64,0)'); lg.addColorStop(0.5, 'rgba(255,245,200,0.9)'); lg.addColorStop(1, 'rgba(255,215,64,0)');
            ctx.fillStyle = lg;
            ctx.fillRect(-W / 2 * sw, -1.5 * u, W * sw, 3 * u);
            ctx.globalAlpha = a * 0.5 * (1 - sw);
            ctx.fillRect(-W / 2 * sw, -16 * u, W * sw, 32 * u);
            // vòng xung kích
            ctx.globalAlpha = a * (1 - sw);
            ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 5 * u * (1 - sw) + 1;
            ctx.beginPath(); ctx.arc(0, 0, (40 + 160 * sw) * u, 0, Math.PI * 2); ctx.stroke();
            ctx.globalAlpha = a;
            ctx.save(); ctx.scale(pop, pop);
            ctx.font = `900 ${Math.round(54 * u)}px 'Be Vietnam Pro', 'Orbitron', Arial, sans-serif`;
            this.neonText('CHIẾN!', 0, 0, '#fff3b0', 'rgba(255,170,30,0.35)', u, true);
            ctx.restore();
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    },

    // Chữ neon không dùng shadowBlur: 2 lớp viền mờ + viền tối + ruột gradient
    neonText(s, x, y, col, glowCol, u, big) {
        ctx.lineJoin = 'round';
        if (!FeelOpts.low()) {
            ctx.strokeStyle = glowCol; ctx.lineWidth = (big ? 16 : 10) * u; ctx.strokeText(s, x, y);
            ctx.lineWidth = (big ? 8 : 5) * u; ctx.strokeText(s, x, y);
        }
        ctx.strokeStyle = 'rgba(4,8,18,0.92)'; ctx.lineWidth = (big ? 4.5 : 3.5) * u; ctx.strokeText(s, x, y);
        const fs = parseFloat(ctx.font.match(/(\d+)px/)[1]) || 20;
        const g = ctx.createLinearGradient(0, y - fs / 2, 0, y + fs / 2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, col); g.addColorStop(1, col);
        ctx.fillStyle = g; ctx.fillText(s, x, y);
    },
    skewRect(x, y, w, h, sk) {
        ctx.beginPath();
        ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sk, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    },
};

// Gắn vào game
(function () {
    FeelOpts.load();
    const sr = startRound;
    startRound = function () {
        const r = sr.apply(this, arguments);
        try { RoundCountdown.start(); } catch (e) { }
        return r;
    };
    // Băng rôn HTML vòng/map giữa sân: không chen vào lúc đang đếm (thẻ đếm ngược đã có hiệp + map)
    if (typeof triggerRoundIntroBanner === 'function') {
        const tb = triggerRoundIntroBanner;
        triggerRoundIntroBanner = function () { if (RoundCountdown.holdingNow()) return; return tb.apply(this, arguments); };
    }
    // Vẽ lớp đếm ngược sau cùng (trên HUD / nút Skill canvas), trong khung màn hình
    const rf = renderFrame;
    renderFrame = function () {
        const r = rf.apply(this, arguments);
        if (RoundCountdown.on && gameState.phase === 'playing') {
            const W = canvas.width, H = canvas.height;
            ctx.save();
            ctx.setTransform(canvasEl.width / W, 0, 0, canvasEl.height / H, 0, 0);
            try { RoundCountdown.draw(performance.now(), W, H); } catch (e) { }
            ctx.restore();
        }
        return r;
    };
    document.querySelectorAll('.feel-countdown-toggle').forEach(b => b.addEventListener('click', () => {
        if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted) soundSystem.playClick();
        FeelOpts.countdown = !FeelOpts.countdown; FeelOpts.save();
    }));
    document.querySelectorAll('.feel-motion-toggle').forEach(b => b.addEventListener('click', () => {
        if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted) soundSystem.playClick();
        FeelOpts.reduceMotion = !FeelOpts.reduceMotion; FeelOpts.save();
    }));
    document.querySelectorAll('.feel-vibrate-toggle').forEach(b => b.addEventListener('click', () => {
        FeelOpts.vibrate = !FeelOpts.vibrate; FeelOpts.save();
        if (FeelOpts.vibrate && typeof InputFeel !== 'undefined') InputFeel.buzz(25); // thử rung
    }));
    FeelOpts.updateButtons();
})();
