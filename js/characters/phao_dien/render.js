// ==========================================
// Pháo Điện (phao_dien) — Hình ảnh: cột điện, tia sét mờ -> rõ theo Điện Tích, chuỗi nảy, giáp điện
// ==========================================

// Đường sét gấp khúc tất định (theo tick) từ (x1,y1) tới (x2,y2)
function pdBolt(x1, y1, x2, y2, seed, amp, segs) {
    const pts = [[x1, y1]], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segs; i++) {
        const k = i / segs, r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
        const off = ((r - Math.floor(r)) - 0.5) * 2 * amp * Math.sin(Math.PI * k);
        pts.push([x1 + dx * k + nx * off, y1 + dy * k + ny * off]);
    }
    pts.push([x2, y2]);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
}

Object.assign(CharHooks.registry.phao_dien, {
    draw() {
        const n = pdNozzle(this), half = pdHalf(this), t = this.pdTick || 0;
        const c = Math.min(1.3, this.pdCharge || 0), e = pdEnemy(this);
        ctx.save();
        // Cột điện trước mũi xe
        if (this.pdOn) {
            const r = Math.max(10, this.pdReach || 0), y1 = n.y + n.dirY * r;
            const g = ctx.createLinearGradient(0, n.y, 0, y1);
            g.addColorStop(0, 'rgba(125,211,252,0.22)'); g.addColorStop(1, 'rgba(125,211,252,0.03)');
            ctx.fillStyle = g;
            ctx.fillRect(n.x - half, Math.min(n.y, y1), half * 2, r);
            ctx.strokeStyle = 'rgba(125,211,252,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([4, 8]);
            ctx.lineDashOffset = -t * 1.5;
            for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(n.x + sx * half, n.y); ctx.lineTo(n.x + sx * half, y1); ctx.stroke(); }
            ctx.setLineDash([]);
            // tia lẻ lăn tăn trong cột
            ctx.strokeStyle = 'rgba(186,230,253,0.35)'; ctx.lineWidth = 1;
            for (let i = 0; i < 3; i++) {
                const k = ((t * 0.04 + i * 0.33) % 1), yy = n.y + n.dirY * r * k;
                pdBolt(n.x - half * 0.8, yy, n.x + half * 0.8, yy + n.dirY * 10, t + i * 7, 6, 5);
            }
        }
        // Sét: nòng -> mọi thứ trong cột -> lan sang mục tiêu gần (mờ -> rõ theo Điện Tích)
        const links = this.pdOn ? (this.pdLinks || []) : [];
        if (links.length) {
            const k = Math.min(1, c), seed = Math.floor(t / 2);
            ctx.globalCompositeOperation = 'lighter';
            links.forEach(([x1, y1, x2, y2, toE], i) => {
                const kk = toE ? k : 0.45, main = toE && x1 === Math.round(n.x);
                ctx.strokeStyle = toE ? `rgba(56,189,248,${0.12 + 0.35 * kk})` : 'rgba(250,204,21,0.3)';
                ctx.lineWidth = (main ? 2 : 1.5) + (main ? 8 : 4) * kk;
                ctx.shadowColor = toE ? '#38bdf8' : '#facc15'; ctx.shadowBlur = 6 + 16 * kk;
                pdBolt(x1, y1, x2, y2, seed + i * 5, 8 + 6 * kk, Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 40)));
                ctx.strokeStyle = toE ? `rgba(240,249,255,${0.25 + 0.7 * kk})` : 'rgba(254,249,195,0.7)';
                ctx.lineWidth = 0.8 + 2 * kk;
                pdBolt(x1, y1, x2, y2, seed + i * 5, 8 + 6 * kk, Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 40)));
                // tia lửa ở điểm chạm
                ctx.fillStyle = toE ? 'rgba(224,242,254,0.8)' : 'rgba(254,240,138,0.7)';
                ctx.beginPath(); ctx.arc(x2, y2, 2 + 3 * kk, 0, Math.PI * 2); ctx.fill();
            });
            ctx.shadowBlur = 0;
            ctx.globalCompositeOperation = 'source-over';
        }
        if (this.pdLinked && e) {
            const ex = e.x + e.w / 2, ey = e.y + e.h / 2, k = Math.min(1, c);
            ctx.globalCompositeOperation = 'lighter';
            const rg = ctx.createRadialGradient(ex, ey, 2, ex, ey, 18 + 14 * k);
            rg.addColorStop(0, `rgba(224,242,254,${0.5 * k})`); rg.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(ex, ey, 18 + 14 * k, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = c >= 1 ? '#facc15' : '#7dd3fc'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
            const flip = typeof hudTextFlip === 'function' && hudTextFlip(this);
            ctx.save(); ctx.translate(ex, ey + (e.id === 1 ? -e.h / 2 - 10 : e.h / 2 + 16)); if (flip) ctx.rotate(Math.PI);
            ctx.fillText((this.pdViaChain ? '↯' : '⚡') + Math.round(c * 100) + '%', 0, 3); ctx.restore();
        }
        // Nhiễm Điện trên địch
        if (e && e.pdShockT > 0) {
            ctx.strokeStyle = 'rgba(250,204,21,0.8)'; ctx.lineWidth = 1.2;
            for (let i = 0; i < 3; i++) {
                const a = t * 0.3 + i * 2.1, x = e.x + e.w / 2 + Math.cos(a) * 14, y = e.y + e.h / 2 + Math.sin(a) * 14;
                pdBolt(x, y, x + Math.cos(a + 1) * 9, y + Math.sin(a + 1) * 9, t + i, 3, 3);
            }
        }
        // Giáp Điện Cao Thế: vòng lục giác quanh xe
        if (this.pdArmor > 0) {
            const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
            for (let i = 0; i < this.pdArmor; i++) {
                const R = 19 + i * 4;
                ctx.strokeStyle = this.pdArmorHit > 0 ? 'rgba(255,255,255,0.95)' : `rgba(165,243,252,${0.55 - i * 0.12})`;
                ctx.lineWidth = 1.5; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 8;
                ctx.beginPath();
                for (let j = 0; j <= 6; j++) { const a = j * Math.PI / 3 + t * 0.01 * (i % 2 ? -1 : 1); ctx[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
                ctx.stroke();
            }
            ctx.shadowBlur = 0;
        }
        // Thanh năng lượng
        const bw = 30, bx = this.x + this.w / 2 - bw / 2, by = this.id === 1 ? this.y + this.h + 4 : this.y - 7;
        ctx.fillStyle = 'rgba(15,23,42,0.8)'; ctx.fillRect(bx, by, bw, 3);
        ctx.fillStyle = this.pdOverload > 0 ? '#64748b' : (this.pdEnergy < 25 ? '#f97316' : '#38bdf8');
        ctx.fillRect(bx, by, bw * Math.max(0, this.pdEnergy) / 100, 3);
        ctx.restore();
    },
});

// Xe: tháp Tesla bọc thép — thân vát cạnh viền neon, 2 ống tụ điện thuỷ tinh phía sau,
//   cuộn đồng + vòng xuyến (toroid) giữa nóc, nòng chạc đôi phía trước kẹp quả cầu plasma.
registerTankArt('phao_dien', (p, k) => {
    const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
    const hullOutline = (color, lw) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; TA.glow(color, 6); ctx.stroke(); ctx.restore(); };
    const t = k.t, on = !!p.pdOn, c = Math.min(1, p.pdCharge || 0), en = Math.max(0, p.pdEnergy || 0) / 100;
    const ov = p.pdOverload > 0, glowC = ov ? '#64748b' : '#38bdf8';
    TA.treads(-16, 4.5, -11, 14, t, '#141a24', '#4b5563');
    // thân vát cạnh
    ctx.fillStyle = TA.metal(-12, 12, '#0f172a', '#475569');
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(12, -5); ctx.lineTo(12, 10); ctx.lineTo(8, 13.5); ctx.lineTo(-8, 13.5); ctx.lineTo(-12, 10); ctx.lineTo(-12, -5); ctx.closePath(); ctx.fill();
    hullOutline(k.team, 1.3);
    // đường dẫn điện phát sáng trên giáp
    ctx.strokeStyle = glowC; ctx.lineWidth = 0.9; TA.glow(glowC, on ? 8 : 3);
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-6, -4); ctx.lineTo(-4, -1); ctx.moveTo(10, -4); ctx.lineTo(6, -4); ctx.lineTo(4, -1);
    ctx.moveTo(-10, 8); ctx.lineTo(-7, 8); ctx.moveTo(10, 8); ctx.lineTo(7, 8); ctx.stroke(); TA.noGlow();
    // 2 ống tụ điện thuỷ tinh phía sau (mức = năng lượng)
    [-1, 1].forEach(sd => {
        const x = sd * 7.5 - 2.6;
        ctx.fillStyle = '#020617'; TA.rr(x - 0.6, 3.4, 6.4, 10, 2.4); ctx.fill();
        ctx.save(); TA.rr(x, 4, 5.2, 8.8, 2); ctx.clip();
        ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.fillRect(x, 4, 5.2, 8.8);
        ctx.fillStyle = TA.vgrad(4, 13, ov ? '#94a3b8' : '#e0f2fe', ov ? '#334155' : '#0284c7'); TA.glow(glowC, on ? 10 : 4);
        ctx.fillRect(x, 12.8 - 8.8 * en, 5.2, 8.8 * en);
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.6; // sét nhỏ trong ống
        if (on) { ctx.beginPath(); ctx.moveTo(x + 2.6, 4.5); ctx.lineTo(x + 1.4 + Math.sin(t * 20 + sd) * 1.2, 8); ctx.lineTo(x + 3.4, 12); ctx.stroke(); }
        TA.noGlow(); ctx.restore();
        ctx.strokeStyle = 'rgba(226,232,240,0.7)'; ctx.lineWidth = 0.7; TA.rr(x, 4, 5.2, 8.8, 2); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 0.6, 3, 4, 1.3); ctx.fillRect(x + 0.6, 12.6, 4, 1.2);
    });
    // cuộn đồng Tesla giữa nóc
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#92400e' : '#f59e0b';
        TA.rr(-3.6, 5 - i * 2.1, 7.2, 1.7, 0.8); ctx.fill();
    }
    // vòng xuyến (toroid)
    ctx.save(); ctx.translate(0, -4.5);
    ctx.fillStyle = TA.metal(-6, 6, '#64748b', '#f1f5f9');
    ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = glowC; ctx.lineWidth = 0.8; TA.glow(glowC, 6 + 10 * c);
    ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 3.4, 0, 0, Math.PI * 2); ctx.stroke();
    if (on) { // sét bò quanh vòng xuyến
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 0.8;
        for (let i = 0; i < 3; i++) {
            const a = t * (6 + i) + i * 2.1;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 3.4);
            ctx.lineTo(Math.cos(a) * (9 + c * 3), Math.sin(a) * (5 + c * 2) + Math.sin(t * 30 + i) * 1.2); ctx.stroke();
        }
    }
    TA.noGlow(); ctx.restore();
    // nòng chạc đôi + quả cầu plasma
    [-1, 1].forEach(sd => {
        ctx.fillStyle = TA.metal(-2, 2, '#334155', '#cbd5e1');
        ctx.beginPath(); ctx.moveTo(sd * 2.2, -8); ctx.lineTo(sd * 4.6, -8); ctx.lineTo(sd * 3.8, -17); ctx.lineTo(sd * 2.6, -17); ctx.closePath(); ctx.fill();
        ctx.fillStyle = glowC; ctx.fillRect(sd * 3.2 - 0.5, -16.5, 1, 2);
    });
    const gr = 2.4 + (on ? 1.2 + c * 1.6 : 0) + Math.sin(t * 8) * 0.3;
    TA.glow('#38bdf8', on ? 12 + 12 * c : 5);
    ctx.fillStyle = on ? '#f0f9ff' : '#7dd3fc'; circle(0, -15, gr); ctx.fill();
    if (on) { ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 0.7; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(sd * 1.8, -13.5 + Math.sin(t * 25 + sd) * 1.5); ctx.lineTo(sd * 3.2, -15); ctx.stroke(); }); }
    TA.noGlow();
    if (k.evo1) [-1, 1].forEach(sd => { ctx.fillStyle = '#22d3ee'; TA.glow('#22d3ee', 5); circle(sd * 10.5, -6.5, 1.4); ctx.fill(); TA.noGlow(); });
    if (k.evo2 && p.pdArmor > 0) { ctx.strokeStyle = 'rgba(165,243,252,0.6)'; ctx.lineWidth = 0.8; TA.rr(-12.5, -10.5, 25, 24.5, 5); ctx.stroke(); }
    ctx.fillStyle = k.team; TA.glow(k.team, 5); circle(0, 9.5, 1.1); ctx.fill(); TA.noGlow();
});

// HUD nút Bắn: Năng Lượng / Điện Tích / Quá Tải / Điện Nối Cao Thế sẵn sàng
function pdEmpowerState(p) {
    const en = Math.max(0, p.pdEnergy || 0) / 100;
    if (p.pdOverload > 0) return { pct: 1 - p.pdOverload / PD_OVERLOAD, ready: false, label: 'QUÁ TẢI', color: '#64748b', idle: true, btnIcon: '⚡', dim: true };
    const e3 = typeof EvoBodyKit !== 'undefined' && EvoBodyKit.has && EvoBodyKit.has(p, 3);
    if (p.pdLinked) return { pct: Math.min(1, p.pdCharge || 0), ready: (p.pdCharge || 0) >= 1, label: 'ĐIỆN TÍCH ' + Math.round((p.pdCharge || 0) * 100) + '%', color: (p.pdCharge || 0) >= 1 ? '#facc15' : '#38bdf8', idle: true, btnIcon: '⚡', segments: 10 };
    if (e3 && !(p.pdE3CD > 0) && p.pdEnergy >= 60) return { pct: en, ready: true, label: 'NHẤP: CAO THẾ', color: '#facc15', idle: true, btnIcon: '⚡' };
    return { pct: en, ready: false, label: 'NĂNG LƯỢNG ' + Math.round(en * 100), color: en < 0.25 ? '#f97316' : '#38bdf8', idle: true, btnIcon: '⚡', segments: 10 };
}
// empower-hud.js nạp sau file này -> đăng ký khi trang tải xong
window.addEventListener('load', () => { if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('phao_dien', pdEmpowerState); });
