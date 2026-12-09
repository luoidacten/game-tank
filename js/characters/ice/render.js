// ==========================================
// Pháo Băng (ice) — Vẽ nội tại HÀN BĂNG trên xe địch (chỉ đọc state, không sửa)
// Huy hiệu bông tuyết + số tầng · viền băng khi ≥5 tầng · vòng đếm đóng băng khi đứng trong vùng
// CHOÁNG BĂNG: tinh thể xoay trên đầu · ĐÓNG BĂNG: khối băng lục giác bọc xe, vết nứt lan dần
// ==========================================
function hbFlake(g, r, arms) {
    for (let i = 0; i < arms; i++) {
        g.save(); g.rotate(i * Math.PI * 2 / arms);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r);
        g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.3, -r * 0.82); g.moveTo(0, -r * 0.55); g.lineTo(r * 0.3, -r * 0.82);
        g.stroke(); g.restore();
    }
}
function hbDrawVictim(v) {
    const st = v.hbSt || 0, stun = v.hbStunV > 0, frz = v.hbFrzV > 0;
    if (!(v.hp > 0) || (!st && !stun && !frz)) return;
    const t = Date.now() / 1000, cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    const full = st >= HB.CC_AT, mx = v.hbMax || HB.MAX;
    ctx.save();
    // 1) Viền băng (≥5 tầng): khung tinh thể quanh xe, gai ở 4 góc, nhịp sáng
    if (full && !frz) {
        const pad = 6, x0 = v.x - pad, y0 = v.y - pad, w = v.w + pad * 2, h = v.h + pad * 2, pul = 0.6 + 0.4 * Math.sin(t * 6);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 10 + 6 * pul;
        ctx.strokeStyle = `rgba(165,243,252,${0.55 + 0.4 * pul})`; ctx.lineWidth = 2;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, 6); else ctx.rect(x0, y0, w, h); ctx.stroke();
        ctx.fillStyle = 'rgba(224,242,254,.9)';
        for (const [px, py, sx, sy] of [[x0, y0, -1, -1], [x0 + w, y0, 1, -1], [x0, y0 + h, -1, 1], [x0 + w, y0 + h, 1, 1]]) {
            ctx.beginPath(); ctx.moveTo(px, py - sy * 4); ctx.lineTo(px + sx * 7, py + sy * 7); ctx.lineTo(px - sx * 4, py); ctx.closePath(); ctx.fill();
        }
        ctx.shadowBlur = 0;
        // vòng đếm ĐÓNG BĂNG khi đang đứng trong vùng (1.5s)
        if (v.hbFrzAcc > 0) {
            const k = Math.min(1, v.hbFrzAcc / HB.FRZ_STAND), R = Math.max(v.w, v.h) * 0.85;
            ctx.strokeStyle = 'rgba(14,165,233,.35)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = k > 0.7 ? '#f0f9ff' : '#67e8f9'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }
    // 2) ĐÓNG BĂNG: khối băng lục giác bọc xe
    if (frz) {
        const k = 1 - v.hbFrzV / HB.FRZ, s = Math.max(v.w, v.h) * 0.78 + (k < 0.15 ? (1 - k / 0.15) * 10 : 0);
        ctx.save(); ctx.translate(cx, cy);
        ctx.shadowColor = '#bae6fd'; ctx.shadowBlur = 16;
        const ig = ctx.createLinearGradient(-s, -s, s, s);
        ig.addColorStop(0, 'rgba(240,253,255,.62)'); ig.addColorStop(0.5, 'rgba(125,211,252,.34)'); ig.addColorStop(1, 'rgba(14,165,233,.5)');
        ctx.fillStyle = ig;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s, Math.sin(a) * s * 1.05); }
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.6); ctx.lineTo(-s * 0.1, -s * 0.78); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        const cr = 2 + Math.floor(k * 6);
        for (let i = 0; i < cr; i++) {
            const a = i * 2.1 + 0.4;
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45 + 3);
            ctx.lineTo(Math.cos(a + 0.3) * s * 0.95, Math.sin(a + 0.3) * s * 0.95);
            ctx.stroke();
        }
        ctx.restore();
    }
    ctx.restore();
    ctx.save();
    // 3) CHOÁNG BĂNG: 3 tinh thể xoay trên đầu + chớp sáng
    if (stun) {
        const k = 1 - v.hbStunV / HB.STUN, hy = v.id === 1 ? v.y - 10 : v.y + v.h + 10;
        if (k < 0.3) { ctx.globalAlpha = 1 - k / 0.3; ctx.fillStyle = '#f0f9ff'; ctx.beginPath(); ctx.arc(cx, cy, 14 + k * 50, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 10;
        for (let i = 0; i < 3; i++) {
            const a = t * 7 + i * Math.PI * 2 / 3, px = cx + Math.cos(a) * 15, py = hy + Math.sin(a) * 5;
            ctx.save(); ctx.translate(px, py); ctx.rotate(a);
            ctx.fillStyle = i === 0 ? '#f0f9ff' : '#7dd3fc';
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(3, 0); ctx.lineTo(0, 6); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        ctx.shadowBlur = 0;
    }
    // 4) Huy hiệu tầng: bông tuyết + số, cạnh xe (bên phải)
    if (st > 0) {
        const bx = Math.min(canvas.width - 12, v.x + v.w + 12), by = cy, pop = v.hbFx > 0 ? 1 + 0.35 * (v.hbFx / 16) : 1;
        const lvl = st / mx;
        ctx.translate(bx, by); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(6,34,46,.82)';
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = full ? '#f0f9ff' : '#38bdf8'; ctx.lineWidth = 1.5;
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = full ? 12 : 6;
        ctx.stroke();
        // vòng tiến độ tầng
        ctx.strokeStyle = full ? '#a5f3fc' : '#0ea5e9'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 12.5, -Math.PI / 2, -Math.PI / 2 + lvl * Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.rotate(t * (full ? 2 : 0.6)); ctx.globalAlpha = 0.55; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.2; hbFlake(ctx, 7.5, 6); ctx.restore();
        ctx.shadowBlur = 0;
        const flip = typeof hudTextFlip === 'function' && hudTextFlip(v);
        if (flip) ctx.rotate(Math.PI);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(st), 0, 0.5);
    }
    ctx.restore();
}
(function () {
    const old = CharHooks.registry.ice || {};
    CharHooks.register('ice', {
        ...old,
        drawUI() {
            if (old.drawUI) old.drawUI.call(this);
            const e = this === p1 ? p2 : (this === p2 ? p1 : null);
            if (e) hbDrawVictim(e);
        },
    });
})();
// HUD_STATUS khai báo ở js/render/tank-hud.js (nạp sau) -> đăng ký lúc 'load'
window.addEventListener('load', () => { if (typeof HUD_STATUS !== 'undefined') HUD_STATUS.push(p => p.hbSt > 0 ? { g: 'freeze', c: p.hbSt >= HB.CC_AT ? '#e0f2fe' : '#7dd3fc', l: 'HÀN BĂNG×' + p.hbSt, t: '-' + Math.round(HB.SLOW * p.hbSt * 100) + '%' } : null); });
