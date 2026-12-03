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
        // Tia sét nối tới địch: mờ -> rõ theo Điện Tích
        if (this.pdLinked && e) {
            const ex = e.x + e.w / 2, ey = e.y + e.h / 2, k = Math.min(1, c);
            const seed = Math.floor(t / 2);
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(56,189,248,${0.12 + 0.35 * k})`; ctx.lineWidth = 2 + 8 * k;
            ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 6 + 18 * k;
            pdBolt(n.x, n.y, ex, ey, seed, 10 + 6 * k, 9);
            ctx.strokeStyle = `rgba(240,249,255,${0.25 + 0.7 * k})`; ctx.lineWidth = 0.8 + 2.2 * k;
            pdBolt(n.x, n.y, ex, ey, seed, 10 + 6 * k, 9);
            if (k > 0.5) { ctx.strokeStyle = `rgba(165,243,252,${(k - 0.5)})`; ctx.lineWidth = 1; pdBolt(n.x, n.y, ex, ey, seed + 3, 18, 7); }
            // chuỗi nảy sang mục tiêu phụ
            (this.pdChain || []).forEach(([x, y], i) => {
                ctx.strokeStyle = `rgba(250,204,21,${0.3 + 0.5 * k})`; ctx.lineWidth = 1 + 1.5 * k;
                pdBolt(ex, ey, x, y, seed + 11 + i, 8, 6);
            });
            // quầng điện trên địch
            ctx.shadowBlur = 0;
            const rg = ctx.createRadialGradient(ex, ey, 2, ex, ey, 18 + 14 * k);
            rg.addColorStop(0, `rgba(224,242,254,${0.5 * k})`); rg.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(ex, ey, 18 + 14 * k, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
            // nhãn Điện Tích
            ctx.fillStyle = c >= 1 ? '#facc15' : '#7dd3fc'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
            const flip = typeof hudTextFlip === 'function' && hudTextFlip(this);
            ctx.save(); ctx.translate(ex, ey + (e.id === 1 ? -e.h / 2 - 10 : e.h / 2 + 16)); if (flip) ctx.rotate(Math.PI);
            ctx.fillText('⚡' + Math.round(c * 100) + '%', 0, 3); ctx.restore();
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

// Xe: thân dày, cuộn Tesla trên nóc, nòng dạng điện cực
registerTankArt('phao_dien', (p, k) => {
    const t = k.t, on = !!p.pdOn, c = Math.min(1, p.pdCharge || 0);
    TA.treads(-16, 4.5, -11, 14, t, '#1e2028', '#5a606e');
    ctx.fillStyle = TA.metal(-12, 12, '#1f2937', '#7b8798');
    TA.rr(-12, -8, 24, 21, 4); ctx.fill();
    hullOutline(k.team, 1.3);
    // tụ điện hai bên
    [-1, 1].forEach(sd => {
        ctx.fillStyle = '#0f172a'; TA.rr(sd * 8 - 2.5, 2, 5, 9, 1.5); ctx.fill();
        ctx.fillStyle = on ? '#38bdf8' : '#0e7490'; TA.glow('#38bdf8', on ? 8 : 2);
        ctx.fillRect(sd * 8 - 1.5, 10 - 7 * (p.pdEnergy || 0) / 100, 3, 7 * (p.pdEnergy || 0) / 100);
        TA.noGlow();
    });
    // cuộn Tesla (các vòng đồng)
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#b45309' : '#f59e0b';
        TA.rr(-4.5 + i * 0.4, 4 - i * 3, 9 - i * 0.8, 2.2, 1); ctx.fill();
    }
    // nòng điện cực
    ctx.fillStyle = TA.metal(-3, 3, '#334155', '#e2e8f0');
    TA.rr(-2.2, -16, 4.4, 9, 1.5); ctx.fill();
    [-1, 1].forEach(sd => { ctx.fillStyle = '#94a3b8'; TA.rr(sd * 4.2 - 1, -15, 2, 6, 0.8); ctx.fill(); });
    // quả cầu đầu nòng
    const gr = 3 + (on ? 1.5 + c * 1.5 : 0);
    ctx.fillStyle = on ? '#e0f2fe' : '#7dd3fc'; TA.glow('#38bdf8', on ? 10 + 10 * c : 4);
    circle(0, -17, gr); ctx.fill(); TA.noGlow();
    if (on) { // tia lửa nhỏ quanh cầu
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 0.8;
        for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * gr, -17 + Math.sin(a) * gr); ctx.lineTo(Math.cos(a) * (gr + 4), -17 + Math.sin(a) * (gr + 4)); ctx.stroke(); }
    }
    if (k.evo1) [-1, 1].forEach(sd => { ctx.fillStyle = '#22d3ee'; circle(sd * 10, -6, 1.6); ctx.fill(); });
    ctx.fillStyle = k.team; TA.glow(k.team, 5); circle(0, -6, 1.2); ctx.fill(); TA.noGlow();
});
