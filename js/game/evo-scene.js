// ==========================================
// EvoScene — tiện ích dàn cảnh cho Evo 3 / Skill / Tuyệt Kỹ (lô B: acid, ghost, aaa, furnace,
// six_barrel, fire_cannon, twin_gun, revolver).
// - Mọi hiệu ứng là EvoPilotFx (đã có trong NET_CLASSES) mang dữ liệu thuần; hàm vẽ tra theo `kind`
//   trong EvoBodyKit.effects -> host và guest vẽ giống nhau.
// - effects[kind].over(f): lớp phủ TRÊN xe (vẽ ngay trước hạt/chữ nổi, trong khung nhìn thế giới).
// - Hạt trang trí tính bằng hàm băm theo tick (không lưu trạng thái), số hạt nhân Quality.particleMult.
// - Băng tên chiêu: màu riêng + khẩu hiệu nhỏ theo body, vẫn ở mép màn phía người tung.
// ==========================================
const EvoScene = {
    banners: {},
    // Hệ số hạt theo chất lượng đồ hoạ (js/core/quality.js)
    q() { return typeof Quality !== 'undefined' ? Quality.particleMult : 1; },
    n(count) { return Math.max(1, Math.round(count * this.q())); },
    // Băm ổn định 0..1
    R(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); },
    // Tick đã trôi qua của hiệu ứng
    age(f) { return f.maxLife - f.life; },
    clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; },
    easeOut(v) { v = this.clamp01(v); return 1 - (1 - v) * (1 - v); },
    // Độ mở màn / kết thúc: 0 -> 1 trong `inT` tick đầu, 1 -> 0 trong `outT` tick cuối
    env(f, inT = 12, outT = 14) { return Math.min(this.clamp01(this.age(f) / inT), this.clamp01(f.life / outT)); },
    owner(f) { return f.side === 1 ? p1 : p2; },
    foe(f) { return f.side === 1 ? p2 : p1; },
    // Phủ màu toàn sân (toạ độ thế giới, chừa lề cho rung màn)
    tint(color, a) {
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color;
        ctx.fillRect(-40, -40, canvas.width + 80, canvas.height + 80); ctx.restore();
    },
    // Tối viền màn (điện ảnh)
    vignette(color, a) {
        if (a <= 0) return;
        const W = canvas.width, H = canvas.height;
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, color);
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.restore();
    },
    // Dải sáng ở mép màn phía người tung (P1: đáy, P2: đỉnh) — "khung" của Tuyệt Kỹ, không che giữa sân
    edgeGlow(side, color, a, h = 90) {
        if (a <= 0) return;
        const H = canvas.height, y0 = side === 1 ? H : 0, y1 = side === 1 ? H - h : h;
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g;
        ctx.fillRect(-40, Math.min(y0, y1), canvas.width + 80, h); ctx.restore();
    },
    // Thanh điện ảnh (letterbox) mỏng hai mép trên/dưới
    letterbox(a, h = 26) {
        if (a <= 0) return;
        const W = canvas.width, H = canvas.height, k = h * this.easeOut(a);
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.78)';
        ctx.fillRect(-40, -40, W + 80, 40 + k); ctx.fillRect(-40, H - k, W + 80, k + 40); ctx.restore();
    },
    ring(x, y, r, color, lw, a, blur = 10) {
        if (a <= 0 || r <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
        ctx.shadowColor = color; ctx.shadowBlur = blur;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    },
    // Quầng sáng tròn (gradient, không dùng shadowBlur -> rẻ)
    glow(x, y, r, color, a) {
        if (a <= 0 || r <= 0) return;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    },
    // Tia sáng toả (sunburst) quanh điểm
    rays(x, y, r0, r1, n, rot, color, a, w = 0.08) {
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = color;
        for (let i = 0; i < n; i++) {
            const t = rot + (i / n) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(t - w) * r0, y + Math.sin(t - w) * r0);
            ctx.lineTo(x + Math.cos(t) * r1, y + Math.sin(t) * r1);
            ctx.lineTo(x + Math.cos(t + w) * r0, y + Math.sin(t + w) * r0);
            ctx.closePath(); ctx.fill();
        }
        ctx.restore();
    },
    // Chữ thế giới (tự xoay cho guest)
    text(str, x, y, size, color, a = 1, stroke = 'rgba(0,0,0,0.8)') {
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px Orbitron, Arial`; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = stroke;
        if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest') {
            ctx.translate(x, y); ctx.rotate(Math.PI); ctx.strokeText(str, 0, 0); ctx.fillStyle = color; ctx.fillText(str, 0, 0);
        } else { ctx.strokeText(str, x, y); ctx.fillStyle = color; ctx.fillText(str, x, y); }
        ctx.restore();
    },
    // Đăng ký băng tên chiêu theo body
    banner(body, slogan, c1, c2) { this.banners[body] = { slogan, c1, c2 }; },
    drawOver() {
        if (typeof bodyEffects === 'undefined' || typeof EvoPilotFx === 'undefined') return;
        for (const f of bodyEffects) {
            if (!(f instanceof EvoPilotFx) || !f.active) continue;
            const def = EvoBodyKit.effects[f.kind];
            if (def && def.over) { ctx.save(); try { def.over(f); } finally { ctx.restore(); } }
        }
    },
    // Ngân sách sát thương của một Tuyệt Kỹ (tránh vượt trần 60% Max HP)
    spend(p, key, want, enemy) {
        const d = p.evoPilot || (p.evoPilot = {});
        const cap = (enemy ? enemy.maxHp : 5) * 0.6;
        const left = Math.max(0, cap - (d[key] || 0));
        const v = Math.min(want, left);
        d[key] = (d[key] || 0) + v;
        return v;
    },
};

if (typeof FEATURE_EVO34 === 'undefined' || FEATURE_EVO34) window.addEventListener('load', () => {
    // Lớp phủ trên xe: chèn ngay trước hạt & chữ nổi trong renderFrame
    if (typeof updateAndDrawParticles === 'function') {
        const particles = updateAndDrawParticles;
        updateAndDrawParticles = function () { EvoScene.drawOver(); return particles.apply(this, arguments); };
    }
    // Băng tên: màu riêng + khẩu hiệu (chỉ đổi class/chữ khi khác -> không ghi DOM mỗi khung hình)
    if (typeof EvoSystem !== 'undefined') {
        const ui = EvoSystem.ui;
        EvoSystem.ui = function () {
            const r = ui.apply(this, arguments);
            for (const side of [1, 2]) {
                const banner = document.getElementById(`evo-banner-${side}`);
                if (!banner) continue;
                const online = onlineManager.isOnline;
                const p = online && onlineManager.role === 'guest' ? (side === 1 ? p2 : p1) : (side === 1 ? p1 : p2);
                const cfg = p && !banner.hidden && EvoScene.banners[p.weapon];
                const key = cfg ? p.weapon : '';
                let sub = document.getElementById(`evo-slogan-${side}`);
                if (!sub && cfg) {
                    sub = document.createElement('div');
                    sub.id = `evo-slogan-${side}`; sub.className = `evo-slogan evo-slogan-${side}`; sub.hidden = true;
                    document.getElementById('gameContainer').appendChild(sub);
                }
                if (banner.dataset.evoScene !== key) {
                    if (banner.dataset.evoScene) banner.classList.remove('evo-bb', 'evo-bb-' + banner.dataset.evoScene);
                    if (cfg) {
                        banner.classList.add('evo-bb', 'evo-bb-' + key);
                        banner.style.setProperty('--bb1', cfg.c1); banner.style.setProperty('--bb2', cfg.c2);
                    }
                    banner.dataset.evoScene = key;
                }
                if (sub) {
                    const want = cfg ? cfg.slogan : '';
                    if (sub.textContent !== want) sub.textContent = want;
                    if (sub.hidden !== !cfg) sub.hidden = !cfg;
                    if (cfg) sub.style.setProperty('--bb1', cfg.c1);
                }
            }
            return r;
        };
    }
});
