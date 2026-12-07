// ==========================================
// CHUYỂN CẢNH & BĂNG RÔN KẾT HIỆP
// ------------------------------------------
// * NeonWipe: dải neon quét ngang màn hình (~0.55s) khi vào trận / sang cửa hàng / bắt đầu hiệp.
//   Lớp DOM pointer-events: none -> KHÔNG chặn chạm; màn mới hiện ngay bên dưới (không trễ input).
// * Bảng cửa hàng / màn vô địch / menu: hoạt ảnh hiện ra bằng CSS (hub.css: feelIn / feelPop).
// * Băng rôn thắng hiệp vẽ canvas (thay drawVictoryBanner cũ): "P1 THẮNG HIỆP!" + tỉ số, dải xiên trượt vào,
//   vệt sáng quét; 2 người cùng máy -> thêm bản xoay 180° cho P2. Chớp sáng khi kết liễu bắt đầu.
// Chỉ vẽ / DOM, không đổi mô phỏng -> an toàn online.
// ==========================================
const NeonWipe = {
    el: null,
    ensure() {
        if (this.el) return this.el;
        const d = document.createElement('div');
        d.id = 'neonWipe';
        d.setAttribute('aria-hidden', 'true');
        d.innerHTML = '<i class="nw-tint"></i><i class="nw-band nw-a"></i><i class="nw-band nw-b"></i><i class="nw-line"></i>';
        document.body.appendChild(d);
        this.el = d;
        return d;
    },
    // kind: 'cyan' (vào trận) | 'shop' (sang cửa hàng) | 'in' (bắt đầu hiệp)
    play(kind) {
        if (window.__noWipe) return;
        const d = this.ensure();
        d.className = '';
        void d.offsetWidth; // khởi động lại hoạt ảnh CSS
        d.className = 'run ' + (kind || 'cyan');
        clearTimeout(this._t);
        this._t = setTimeout(() => { d.className = ''; }, 750);
    },
};

// Chớp sáng khi kết liễu bắt đầu (máy nào cũng thấy: chỉ đọc fatalCinematic.active)
const RoundEndFx = {
    seen: false, flashT: 0,
    frame() {
        const on = typeof fatalCinematic !== 'undefined' && fatalCinematic.active;
        if (on && !this.seen) this.flashT = performance.now();
        this.seen = on;
        if (!this.flashT) return;
        const k = (performance.now() - this.flashT) / 220;
        if (k >= 1) { this.flashT = 0; return; }
        const W = canvas.width, H = canvas.height;
        const m = typeof FeelOpts !== 'undefined' ? FeelOpts.motion() : 1;
        ctx.save();
        ctx.setTransform(canvasEl.width / W, 0, 0, canvasEl.height / H, 0, 0);
        ctx.globalAlpha = 0.55 * m * (1 - k) * (1 - k);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
    },
};

// Băng rôn thắng hiệp (gọi từ renderFrame, khung màn hình — ghi đè bản cũ trong js/core/effects.js)
function drawVictoryBanner(winnerId, timer, maxTimer) {
    const progress = Math.max(0, Math.min(1, 1 - (timer / Math.max(1, maxTimer))));
    const W = canvas.width, H = canvas.height;
    const isP1 = winnerId === 1, isP2 = winnerId === 2;
    const col = isP1 ? '#00e5ff' : (isP2 ? '#ff2d6b' : '#ffd740');
    const rgb = isP1 ? '0,229,255' : (isP2 ? '255,45,107' : '255,215,64');
    const title = isP1 ? 'P1 THẮNG HIỆP!' : (isP2 ? 'P2 THẮNG HIỆP!' : 'HÒA HIỆP!');
    // Tỉ số sau hiệp này (điểm được cộng trong endRound ngay sau băng rôn)
    const s1 = (gameState.p1Score || 0) + (isP1 ? 1 : 0), s2 = (gameState.p2Score || 0) + (isP2 ? 1 : 0);
    const dual = typeof FeelOpts !== 'undefined' ? FeelOpts.dual() : false;
    const u = Math.max(0.7, Math.min(1.2, W / 400));
    ctx.save();
    ctx.setTransform(canvasEl.width / W, 0, 0, canvasEl.height / H, 0, 0);
    // tối nền nhẹ để băng rôn nổi
    ctx.fillStyle = `rgba(3,6,14,${(0.35 * Math.min(1, progress * 5)).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    const one = (cy, flip, uu) => {
        ctx.save();
        ctx.translate(W / 2, cy);
        if (flip) ctx.rotate(Math.PI);
        victoryBannerCopy(progress, W, uu, col, rgb, title, flip ? `${s2} – ${s1}` : `${s1} – ${s2}`, flip);
        ctx.restore();
    };
    if (dual) { one(H / 2 + 50 * u, false, u * 0.9); one(H / 2 - 50 * u, true, u * 0.9); }
    else one(H / 2, false, u);
    ctx.restore();
}

function victoryBannerCopy(pr, W, u, col, rgb, title, score, flip) {
    const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    const kIn = ease(pr / 0.16);              // dải trượt vào
    const kTxt = ease((pr - 0.06) / 0.16);    // chữ bật ra
    const bw = W * 1.1, bh = 74 * u;
    // Dải xiên
    ctx.save();
    ctx.translate((1 - kIn) * -W * (flip ? -1 : 1), 0);
    const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.18, `rgba(${rgb},0.22)`);
    g.addColorStop(0.5, 'rgba(8,12,26,0.94)'); g.addColorStop(0.82, `rgba(${rgb},0.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-bw / 2 + 18 * u, -bh / 2); ctx.lineTo(bw / 2, -bh / 2); ctx.lineTo(bw / 2 - 18 * u, bh / 2); ctx.lineTo(-bw / 2, bh / 2); ctx.closePath();
    ctx.fill();
    // viền trên/dưới màu đội
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(-W * 0.42, -bh / 2 - 1, W * 0.84, 2);
    ctx.fillRect(-W * 0.42, bh / 2 - 1, W * 0.84, 2);
    ctx.globalAlpha = 1;
    // vệt sáng quét qua
    const sx = ((pr * 2.2) % 1) * bw - bw / 2;
    const sg = ctx.createLinearGradient(sx - 40, 0, sx + 40, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.18)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(sx - 40, -bh / 2, 80, bh);
    ctx.restore();
    if (kTxt <= 0) return;
    // Chữ chính: bật từ to -> vừa
    ctx.save();
    ctx.globalAlpha = kTxt;
    const sc = 1 + 0.45 * (1 - kTxt);
    ctx.translate(0, -10 * u); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = `900 ${Math.round(26 * u)}px 'Be Vietnam Pro', 'Orbitron', Arial, sans-serif`;
    const lowQ = typeof Quality !== 'undefined' && Quality.level === 'low';
    if (!lowQ) { ctx.strokeStyle = `rgba(${rgb},0.3)`; ctx.lineWidth = 10 * u; ctx.strokeText(title, 0, 0); }
    ctx.strokeStyle = 'rgba(3,6,14,0.95)'; ctx.lineWidth = 4 * u; ctx.strokeText(title, 0, 0);
    const tg = ctx.createLinearGradient(0, -14 * u, 0, 14 * u);
    tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.5, col); tg.addColorStop(1, col);
    ctx.fillStyle = tg; ctx.fillText(title, 0, 0);
    ctx.restore();
    // Tỉ số + dòng phụ
    ctx.save();
    ctx.globalAlpha = ease((pr - 0.14) / 0.14);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(12 * u)}px 'Be Vietnam Pro', 'Orbitron', Arial, sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`★ TỈ SỐ ${score} ★`, 0, 21 * u);
    ctx.restore();
}

(function () {
    // Chớp sáng kết liễu: vẽ sau cùng mỗi khung
    const rf = renderFrame;
    renderFrame = function () {
        const r = rf.apply(this, arguments);
        try { RoundEndFx.frame(); } catch (e) { }
        return r;
    };
    // Quét neon khi chuyển màn
    const hook = (name, kind) => {
        const f = window[name];
        if (typeof f !== 'function') return;
        window[name] = function () { try { NeonWipe.play(kind); } catch (e) { } return f.apply(this, arguments); };
    };
    hook('startBattle', 'cyan');
    hook('showUpgradeScreen', 'shop');
    hook('startRound', 'in');
    // Màn vô địch: điền tỉ số chung cuộc thật (trước đây luôn là "3 - 1"); giải đấu tự ghi nội dung riêng
    const end = document.getElementById('endScreen');
    if (end && typeof MutationObserver !== 'undefined') {
        let shown = false;
        new MutationObserver(() => {
            const vis = end.style.display === 'block' || end.style.display === 'flex';
            if (vis && !shown) {
                const tour = (typeof TOURNEY !== 'undefined' && TOURNEY.active) || (typeof TourneyNet !== 'undefined' && TourneyNet.cur);
                const fs = document.getElementById('finalScoreSummary');
                if (fs && !tour && typeof gameState !== 'undefined') fs.textContent = `Tỉ số chung cuộc: ${gameState.p1Score} - ${gameState.p2Score}`;
            }
            shown = vis;
        }).observe(end, { attributes: true, attributeFilter: ['style'] });
    }
})();
