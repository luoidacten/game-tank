// ==========================================
// Idol — vẽ xe, đạn, Sân Khấu nhuộm nền sân, HUD, kết liễu GRAND FINALE
// ==========================================
function idolT() { return Date.now() / 1000; }
function idolRgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function idolRand(s) { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function idolHeartPath(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
    ctx.closePath();
}
function idolStar(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
}

// Chữ thế giới đọc xuôi cho máy khách online (sân bị xoay 180°)
function idolGuest() { return typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest'; }
function idolUpText(s, x, y) { ctx.save(); ctx.translate(x, y); if (idolGuest()) ctx.rotate(Math.PI); ctx.fillText(s, 0, 0); ctx.restore(); }
function idolNote(x, y, sz, kind) {   // nốt nhạc vẽ tay (đơn ♪ / đôi ♫)
    ctx.beginPath(); ctx.ellipse(x, y, sz * 0.55, sz * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + sz * 0.42, y - sz * 1.5, sz * 0.18, sz * 1.5);
    if (kind) {
        ctx.beginPath(); ctx.ellipse(x + sz * 1.1, y - sz * 0.25, sz * 0.55, sz * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + sz * 1.52, y - sz * 1.75, sz * 0.18, sz * 1.5);
        ctx.beginPath(); ctx.moveTo(x + sz * 0.42, y - sz * 1.5); ctx.lineTo(x + sz * 1.7, y - sz * 1.75); ctx.lineTo(x + sz * 1.7, y - sz * 1.45); ctx.lineTo(x + sz * 0.42, y - sz * 1.2); ctx.fill();
    } else { ctx.beginPath(); ctx.moveTo(x + sz * 0.6, y - sz * 1.5); ctx.quadraticCurveTo(x + sz * 1.3, y - sz * 1.1, x + sz * 1.0, y - sz * 0.6); ctx.lineTo(x + sz * 0.6, y - sz * 1.1); ctx.fill(); }
}
function idolDiamond(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.7, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.7, y); ctx.closePath(); }
function idolFlame(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.6, y - h * 0.6, x, y - h); ctx.quadraticCurveTo(x + w * 0.6, y - h * 0.6, x + w, y); ctx.closePath(); }
function idolGleam(x, y, r) {   // lấp lánh chữ thập
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.18, y - r * 0.18); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.18, y + r * 0.18);
    ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.18, y + r * 0.18); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.18, y - r * 0.18); ctx.closePath();
}
function idolMoon(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.25, Math.PI * 1.75); ctx.arc(x + r * 0.45, y, r * 0.78, Math.PI * 1.62, Math.PI * 0.38, true); ctx.closePath(); }
// Màu chủ đạo hiện tại của Idol: Sân Khấu > Idol Tối > hồng
function idolAcc(p) {
    const st = p && p.idolStage >= 0 && p.idolStageT > 0 ? IDOL_STAGES[p.idolStage] : null;
    return st ? st.c : (typeof idolDarkOn === 'function' && idolDarkOn(p) ? '#c026d3' : IDOL_PINK);
}

// ---------- Xe: xe sân khấu hồng-trắng, nòng micro, loa hai bên, ngôi sao LED (Idol Tối: thân tím đen, cánh dơi, trăng khuyết) ----------
registerTankArt('idol', (p, k) => {
    const t = k.t, st = p.idolStage >= 0 && p.idolStageT > 0 ? p.idolStage : -1, dark = typeof idolDarkOn === 'function' && idolDarkOn(p), acc = idolAcc(p);
    const beat = 1 - ((t * 2.2) % 1);   // nhịp 132 BPM
    // xích = tháp loa: thân tối + đèn LED nhảy theo nhịp
    TA.treads(-14, 4.5, -12, 13, t, dark ? '#12001c' : '#2a0f2a', dark ? '#581c87' : '#7e2a6e');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const on = (Math.floor(t * 6) + i) % 4 < 2;
        ctx.fillStyle = on ? (i % 2 ? acc : IDOL_GOLD) : 'rgba(255,255,255,0.15)';
        ctx.fillRect(s * 11.75 - 0.8, -9.5 + i * 6, 1.6, 1.6);
    }
    // Idol Tối: cánh dơi lởm chởm phía sau (silhouette riêng)
    if (dark) {
        ctx.fillStyle = TA.vgrad(2, 15, '#3b0764', '#0b0014');
        for (const s of [-1, 1]) {
            ctx.beginPath(); ctx.moveTo(s * 8, 2); ctx.lineTo(s * 15.5, 4); ctx.lineTo(s * 13, 8); ctx.lineTo(s * 15.5, 11); ctx.lineTo(s * 11, 11.5); ctx.lineTo(s * 12.5, 15); ctx.lineTo(s * 6, 11); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(232,121,249,0.7)'; ctx.lineWidth = 0.6;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 8, 3); ctx.lineTo(s * 13, 8); ctx.moveTo(s * 8, 5); ctx.lineTo(s * 11.5, 11.2); ctx.stroke(); }
    }
    // thân sân khấu (bát giác bo góc)
    ctx.fillStyle = dark ? TA.vgrad(-10, 12, '#4a1d5e', '#14001f') : TA.vgrad(-10, 12, '#fff0fa', '#c0268f');
    ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(6, -9); ctx.lineTo(10, -5); ctx.lineTo(10, 9); ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.lineTo(-10, 9); ctx.lineTo(-10, -5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = k.team; ctx.lineWidth = 1.2; ctx.stroke();
    // vạt bóng (highlight) trên thân
    ctx.fillStyle = dark ? 'rgba(232,121,249,0.18)' : 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(-5.5, -8); ctx.lineTo(1, -8); ctx.lineTo(-8.6, 1); ctx.lineTo(-8.6, -4.5); ctx.closePath(); ctx.fill();
    // trang trí theo Sân Khấu
    if (st === 0) {   // Rock: decal lửa hai hông
        ctx.fillStyle = '#ff5a1f';
        for (const s of [-1, 1]) { idolFlame(s * 7.6, 10.5, 2, 6 + Math.sin(t * 18 + s) * 1.2); ctx.fill(); }
        ctx.fillStyle = '#ffd08a'; for (const s of [-1, 1]) { idolFlame(s * 7.6, 10.5, 1, 3.4); ctx.fill(); }
    } else if (st === 1) {   // Pop: mặt kim cương lấp lánh
        ctx.fillStyle = 'rgba(165,243,252,0.85)';
        for (const s of [-1, 1]) { idolDiamond(s * 7, 7, 2.6); ctx.fill(); }
        const g = (t * 1.5) % 1; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - Math.abs(g - 0.5) * 4)})`; idolGleam(-7 + g * 14, -5, 2.2); ctx.fill();
    } else if (st === 2) {   // Ballad: ruy băng mềm
        ctx.strokeStyle = 'rgba(233,213,255,0.85)'; ctx.lineWidth = 1;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 4, 9); ctx.quadraticCurveTo(s * 9, 6 + Math.sin(t * 3 + s) * 2, s * 8, 11.5); ctx.stroke(); }
    }
    // loa tròn phía sau, đập theo nhịp
    for (const s of [-1, 1]) {
        ctx.fillStyle = dark ? '#1a0026' : '#3b0a33'; ctx.beginPath(); ctx.arc(s * 5.2, 8.2, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(s * 5.2, 8.2, 1.1 + beat * 0.7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(s * 5.2, 8.2, 2.4, 0, Math.PI * 2); ctx.stroke();
    }
    // micro (nòng) — chân + đầu lưới, loé sáng khi tung chiêu
    const rc = (p.idolRecoil || 0) * 0.3, cf = Math.max(0, (p.idolCastFx || 0) / 18);
    ctx.fillStyle = TA.metal(-1.6, 1.6, '#475569', '#f1f5f9'); ctx.fillRect(-1.3, -11 + rc, 2.6, 4.5);
    ctx.fillStyle = acc; ctx.fillRect(-1.8, -9.6 + rc, 3.6, 1.4);
    TA.glow(acc, 8 + cf * 14);
    const mg = ctx.createRadialGradient(-1, -13.6 + rc, 0.5, 0, -12.6 + rc, 3.4);
    mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.6, dark ? '#a78bfa' : '#e2e8f0'); mg.addColorStop(1, dark ? '#4c1d95' : '#94a3b8');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, -12.6 + rc, 3.2, 0, Math.PI * 2); ctx.fill();
    TA.noGlow();
    ctx.strokeStyle = dark ? 'rgba(15,0,25,0.7)' : 'rgba(71,85,105,0.75)'; ctx.lineWidth = 0.45;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-2.7, -12.6 + rc + i * 1.05); ctx.lineTo(2.7, -12.6 + rc + i * 1.05); ctx.stroke(); }
    if (cf > 0) { ctx.fillStyle = `rgba(255,255,255,${cf})`; idolGleam(0, -12.6 + rc, 3 + cf * 5); ctx.fill(); }
    // lõi: ngôi sao (Sáng) / trăng khuyết + mắt đỏ (Tối)
    TA.glow(acc, 10);
    if (dark) {
        ctx.fillStyle = '#e879f9'; idolMoon(-0.5, 1.5, 5.2); ctx.fill();
        ctx.fillStyle = '#ff2d55'; ctx.beginPath(); ctx.arc(2.2, 1.2, 1.1 + 0.3 * Math.sin(t * 6), 0, Math.PI * 2); ctx.fill();
    } else {
        ctx.fillStyle = acc; idolStar(0, 1.5, 5.4 + beat * 0.6, t * 0.8); ctx.fill();
        ctx.fillStyle = '#fff'; idolStar(0, 1.5, 2.2, t * 0.8); ctx.fill();
    }
    TA.noGlow();
    // dải LED chạy viền đuôi (màu đội xen vàng)
    for (let i = 0; i < 5; i++) {
        const on = Math.floor(t * 8 + i) % 3 === 0;
        ctx.fillStyle = on ? IDOL_GOLD : k.team;
        ctx.fillRect(-6 + i * 2.6, 10.2, 1.6, 1.3);
    }
    if (k.evo1) { ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 1.5, 8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    if (k.evo2) { ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 1.5, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
});

// ---------- Đạn ----------
const IDOL_WAVE_COL = { '-1': [IDOL_PINK, '#ffd1f3'], 0: ['#ff5a1f', '#ffd08a'], 1: ['#22d3ee', '#cffafe'], 2: ['#a855f7', '#e9d5ff'], 3: ['#a21caf', '#f0abfc'] };
function idolDrawWave(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT(), d = b.vy < 0 ? -1 : 1;
    const [c1, c2] = IDOL_WAVE_COL[b.idolWS === undefined ? -1 : b.idolWS] || IDOL_WAVE_COL[-1];
    const beat = 1 - ((t * 4.4) % 1), pz = 1 + 0.12 * beat;   // nhịp: sóng phồng lên theo phách
    ctx.save();
    if (b.vx) { ctx.translate(cx, cy); ctx.rotate(Math.atan2(b.vx, Math.abs(b.vy)) * -d); ctx.translate(-cx, -cy); }
    if (b.idolWB) { ctx.fillStyle = 'rgba(255,90,31,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, b.w * 0.8 + Math.sin(t * 20) * 2, 0, Math.PI * 2); ctx.fill(); }
    // khuông nhạc mờ kéo phía sau
    ctx.globalAlpha = 0.28; ctx.strokeStyle = c1; ctx.lineWidth = 0.7;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 3.2, cy - d * 4); ctx.lineTo(cx + i * 3.2, cy - d * 22); ctx.stroke(); }
    ctx.shadowBlur = 10; ctx.shadowColor = c1; ctx.strokeStyle = c2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 1 - i * 0.28; ctx.lineWidth = 2.4 - i * 0.6;
        ctx.beginPath(); ctx.arc(cx, cy - d * (i * 5 - 6), (b.w / 2 + i * 2) * pz, d < 0 ? Math.PI * 1.15 : Math.PI * 0.15, d < 0 ? Math.PI * 1.85 : Math.PI * 0.85); ctx.stroke();
    }
    // nốt nhạc nhún theo nhịp
    ctx.globalAlpha = 1; ctx.fillStyle = IDOL_GOLD; ctx.shadowColor = c1; ctx.shadowBlur = 6;
    idolNote(cx - 2.5 + Math.sin(t * 9) * 2.5, cy + 3 - beat * 2, 3.1 * pz, Math.floor(t * 4) % 2);
    ctx.restore();
}
function idolDrawHeart(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT(), r = b.w * 0.55 * (1 + 0.1 * Math.sin(t * 14));
    ctx.save();
    const dark = b.idolDark, rock = b.idolRock, bal = b.idolBal, pop = b.idolPop;
    const cMid = dark ? '#7e22ce' : (rock ? '#ff8a3d' : (bal ? '#c084fc' : (pop ? '#67e8f9' : '#ff9de6'))), cEnd = dark ? '#1e0030' : (rock ? '#dc2626' : (bal ? '#7c3aed' : '#e11d74'));
    const glow = dark ? '#a21caf' : (rock ? '#ff5a1f' : (bal ? '#a855f7' : '#ff4f9a'));
    // vệt tim nhỏ mờ dần phía sau (suy từ vận tốc)
    const vx = b.vx || 0, vy = b.vy || 0, sp = Math.hypot(vx, vy) || 1;
    ctx.fillStyle = glow;
    for (let i = 1; i <= 4; i++) {
        ctx.globalAlpha = 0.6 - i * 0.12;
        const q = i * Math.max(5, r * 0.9) / sp;
        idolHeartPath(cx - vx * q + Math.sin(t * 10 + i) * 2, cy - vy * q, r * (0.62 - i * 0.1)); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 16; ctx.shadowColor = glow;
    if (b.idolBounce) { ctx.globalAlpha = 0.5; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - vx * 3, cy - vy * 3); ctx.stroke(); ctx.globalAlpha = 1; }
    if (bal && !b.idolMini) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#e9d5ff'; ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r * 1.4);
    g.addColorStop(0, dark ? '#f0abfc' : '#fff'); g.addColorStop(0.35, cMid); g.addColorStop(1, cEnd);
    ctx.fillStyle = g; idolHeartPath(cx, cy, r); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.8; ctx.strokeStyle = dark ? '#f0abfc' : '#fff4fd'; ctx.lineWidth = 0.9; idolHeartPath(cx, cy, r); ctx.stroke();
    if (dark) { ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - r * 0.1, cy - r * 0.5); ctx.lineTo(cx + r * 0.15, cy - r * 0.1); ctx.lineTo(cx - r * 0.1, cy + r * 0.2); ctx.lineTo(cx + r * 0.1, cy + r * 0.6); ctx.stroke(); }
    if (rock && !b.idolMini) { ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffd08a'; for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; ctx.fillRect(cx + Math.cos(a) * r * 1.3 - 1, cy + Math.sin(a) * r * 1.3 - 1, 2, 2); } }
    if (pop) { ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; idolGleam(cx + Math.cos(t * 7) * r, cy + Math.sin(t * 7) * r * 0.8, 3); ctx.fill(); }
    // lấp lánh chữ thập trên mặt tim
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 12); ctx.fillStyle = '#fff'; idolGleam(cx - r * 0.35, cy - r * 0.3, r * 0.45); ctx.fill();
    ctx.restore();
}

// ---------- Thực thể ----------
// Lazer Tâm Điểm = cột ĐÈN RỌI: nón sáng loe dần, lõi trắng rực, loé ống kính ở gốc, khói sân khấu, bụi sáng & nốt nhạc trôi
function idolDrawBeam(o) {
    const k = 1 - o.t / o.dur, top = Math.min(o.y0, o.y1), h = Math.abs(o.y1 - o.y0), dir = o.y1 < o.y0 ? -1 : 1;
    const col = o.kind === 1 ? '#ff2d55' : (o.kind === 2 ? '#c084fc' : (o.kind === 3 ? '#f5f5f5' : IDOL_GOLD));
    const big = o.w >= 20, w = o.w * (0.4 + 0.6 * k), ks = Math.min(1, o.t / 3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (big) {   // nón đèn rọi loe ra phía xa
        const cg = ctx.createLinearGradient(0, o.y0, 0, o.y1);
        cg.addColorStop(0, idolRgba(col, 0.32 * k)); cg.addColorStop(1, idolRgba(col, 0.05 * k));
        ctx.fillStyle = cg; ctx.beginPath();
        ctx.moveTo(o.x - w * 0.6, o.y0); ctx.lineTo(o.x - w * 2.6, o.y1); ctx.lineTo(o.x + w * 2.6, o.y1); ctx.lineTo(o.x + w * 0.6, o.y0); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 0.35 * k; ctx.fillStyle = col; ctx.fillRect(o.x - w, top, w * 2, h);
    ctx.globalAlpha = 0.95 * k * ks; ctx.shadowBlur = 24; ctx.shadowColor = col; ctx.fillStyle = '#fff';
    ctx.fillRect(o.x - w * 0.25, top, w * 0.5, h);
    ctx.shadowBlur = 0;
    if (big) {
        // loé ống kính ở gốc
        ctx.globalAlpha = k;
        const fg = ctx.createRadialGradient(o.x, o.y0, 0, o.x, o.y0, w * 2.2);
        fg.addColorStop(0, 'rgba(255,255,255,0.95)'); fg.addColorStop(0.4, idolRgba(col, 0.5)); fg.addColorStop(1, idolRgba(col, 0));
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(o.x, o.y0, w * 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; idolGleam(o.x, o.y0, w * 1.6 * (0.7 + 0.3 * k)); ctx.fill();
        // bụi sáng lơ lửng trong cột
        ctx.fillStyle = idolRgba(col, 0.9 * k);
        for (let i = 0; i < 10; i++) {
            const yy = o.y0 + dir * ((idolRand(i + o.x) * h + o.t * 6 * (0.5 + idolRand(i))) % h), xx = o.x + (idolRand(i + 7) - 0.5) * w * 3;
            ctx.fillRect(xx - 0.8, yy - 0.8, 1.6, 1.6);
        }
    }
    // nốt nhạc trôi dọc tia
    ctx.globalAlpha = k; ctx.fillStyle = col;
    for (let i = 0; i < (big ? 6 : 3); i++) { const yy = top + ((i * 97 + o.t * 9) % Math.max(1, h)); idolNote(o.x + Math.sin(i * 2 + o.t * 0.4) * w * 1.2, yy, 2.4, i % 2); }
    ctx.globalCompositeOperation = 'source-over';
    // khói sân khấu cuộn quanh gốc (và đầu xa)
    if (big) for (let i = 0; i < 7; i++) {
        const end = i > 4, yb = end ? o.y1 : o.y0, side = i % 2 ? 1 : -1, q = o.t / o.dur;
        const r = 9 + idolRand(i * 3 + 1) * 8 + q * 14, xx = o.x + side * (w * 0.8 + 6 + q * 22 + idolRand(i) * 10), yy = yb - dir * (end ? -1 : 1) * (4 + idolRand(i + 2) * 10 + q * 8);
        const sg = ctx.createRadialGradient(xx, yy, 0, xx, yy, r);
        sg.addColorStop(0, `rgba(226,214,240,${0.32 * k})`); sg.addColorStop(1, 'rgba(226,214,240,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
function idolDrawTrail(o) {
    const k = Math.min(1, (o.dur - o.t) / 30);
    ctx.save();
    ctx.globalAlpha = 0.45 * k;
    const g = ctx.createLinearGradient(o.x - 30, 0, o.x + 30, 0);
    g.addColorStop(0, 'rgba(168,85,247,0)'); g.addColorStop(0.5, 'rgba(216,180,254,0.9)'); g.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = g; ctx.fillRect(o.x - 30, o.y - 26, 60, 52);
    ctx.globalAlpha = 0.8 * k; ctx.fillStyle = '#f5d0fe';
    for (let i = 0; i < 5; i++) { idolStar(o.x - 20 + i * 10, o.y + Math.sin(o.t * 0.1 + i) * 14, 2.2, o.t * 0.05); ctx.fill(); }
    ctx.restore();
}
function idolDrawRing(o) {
    const k = o.t / o.dur;
    ctx.save();
    if (o.r2) {
        // Vũ Đạo: SÀN ĐÈN LED bật sáng trong vùng 1 (sát thương) + viền đậm; vùng 2 (Quyến Rũ) vòng ngoài đứt nét hồng nhạt + tim
        const a = Math.max(0, 1 - k), e = Math.min(1, o.t / 8);
        ctx.globalAlpha = 0.18 * a; ctx.fillStyle = o.color;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
        // sàn LED: ô vuông sáng theo nhịp (cắt theo vòng)
        ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.clip();
        const T = 13, n = Math.ceil(o.r / T), ph = Math.floor(o.t / 3), cols = [o.color, IDOL_GOLD, '#ff9de6'];
        ctx.globalCompositeOperation = 'lighter';
        for (let ix = -n; ix < n; ix++) for (let iy = -n; iy < n; iy++) {
            const m = ((ix + iy + ph) % 3 + 3) % 3;
            if (m) continue;
            ctx.globalAlpha = 0.42 * a; ctx.fillStyle = cols[((ix - iy + ph) % 3 + 3) % 3];
            ctx.fillRect(o.x + ix * T + 1, o.y + iy * T + 1, T - 2, T - 2);
        }
        ctx.restore();
        ctx.globalAlpha = 0.12 * a; ctx.fillStyle = '#ff9de6';
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r2 * e, 0, Math.PI * 2); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2, true); ctx.fill();
        // tia sáng toả từ tâm (đầu vụ nổ)
        if (o.t < 12) {
            const q = o.t / 12; ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + 0.2; ctx.beginPath(); ctx.moveTo(o.x + Math.cos(an) * o.r * 0.2, o.y + Math.sin(an) * o.r * 0.2); ctx.lineTo(o.x + Math.cos(an) * o.r * (0.4 + 0.6 * q), o.y + Math.sin(an) * o.r * (0.4 + 0.6 * q)); ctx.stroke(); }
        }
        ctx.globalAlpha = a; ctx.shadowBlur = 14; ctx.shadowColor = o.color; ctx.strokeStyle = o.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(o.x, o.y, o.r - 2, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = o.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (0.3 + k * 0.7), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffc2ef'; ctx.shadowColor = '#ff7ad9'; ctx.lineWidth = 2.2; ctx.setLineDash([10, 6]); ctx.lineDashOffset = -o.t * 1.5;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r2 * e, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#ff7ad9';
        for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + o.t * 0.04; idolHeartPath(o.x + Math.cos(an) * o.r2 * e, o.y + Math.sin(an) * o.r2 * e, 3.5); ctx.fill(); }
        ctx.restore();
        return;
    }
    const a = Math.max(0, 1 - k);
    if (o.color === '#ff4f9a' || o.color === '#a21caf') {
        // TIM NỔ: sóng hình trái tim + tim nhỏ bắn toả
        const dk = o.color === '#a21caf';
        ctx.globalAlpha = 0.18 * a; ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (0.4 + 0.6 * Math.min(1, k * 2)), 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = a; ctx.shadowBlur = 16; ctx.shadowColor = o.color; ctx.strokeStyle = dk ? '#e879f9' : '#ffd1ec';
        for (let i = 0; i < 2; i++) { ctx.lineWidth = 3.5 - i * 1.5; idolHeartPath(o.x, o.y + o.r * 0.1, Math.max(1, o.r * (0.25 + k * 0.75) - i * 10)); ctx.stroke(); }
        ctx.fillStyle = dk ? '#c026d3' : '#ff7ad9';
        for (let i = 0; i < 10; i++) {
            const an = i / 10 * Math.PI * 2 + 0.3, rr = o.r * (0.2 + 0.85 * Math.sqrt(k));
            idolHeartPath(o.x + Math.cos(an) * rr, o.y + Math.sin(an) * rr + k * k * 10, 3.6 * (1 - k * 0.5)); ctx.fill();
        }
        if (o.t < 8) { ctx.globalAlpha = 1 - o.t / 8; ctx.fillStyle = '#fff'; idolGleam(o.x, o.y, 16); ctx.fill(); }
        ctx.restore();
        return;
    }
    // vòng nhịp (DROP / MEGA): 3 vòng + nốt nhạc toả
    ctx.globalAlpha = a; ctx.strokeStyle = o.color; ctx.shadowBlur = 14; ctx.shadowColor = o.color;
    for (let i = 0; i < 3; i++) { ctx.lineWidth = 3 - i; ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(0.5, o.r * (0.3 + k * 0.8) - i * 8), 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = o.color; ctx.shadowBlur = 6;
    for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + 0.5, rr = o.r * (0.35 + k * 0.9); idolNote(o.x + Math.cos(an) * rr, o.y + Math.sin(an) * rr, 2.6, i % 2); }
    ctx.restore();
}
// Sóng Mê: dải sóng âm mỏng, cong về phía bay (hồng = Trái Tim, vàng = Tâm Điểm / DROP / MEGA, tím = Moonwalk Idol Tối)
// kind 0 Sóng Mê: tim mờ lan · 1 Tâm Điểm: sao vàng · 2 DROP: cột equalizer + chữ · 3 MEGA: cầu vồng · 4 Moonwalk Tối: trăng khuyết
function idolDrawSoundWave(o) {
    const d = o.vy < 0 ? -1 : 1, col = o.kind === 4 ? '#d946ef' : (o.kind ? IDOL_GOLD : '#ff7ad9'), fade = o.hit ? 0.55 : 1;
    const a = Math.min(1, o.t / 4) * Math.max(0, Math.min(1, (o.life - o.t) / 12)) * fade, t = idolT();
    const yAt = (x) => { const q = (x - o.x) / o.hw; return o.y - d * 8 + d * 16 * (1 - q * q) * 0.5 + 0; };   // xấp xỉ đường cong
    ctx.save();
    ctx.lineCap = 'round';
    if (o.kind === 2 || o.kind === 3) {   // cột equalizer nhảy dọc sóng
        const n = o.kind === 3 ? 18 : 9, cols = ['#ff4fd8', '#22d3ee', IDOL_GOLD, '#a855f7'];
        for (let i = 0; i < n; i++) {
            const x = o.x - o.hw + (i + 0.5) * (o.hw * 2 / n), hh = 4 + 9 * Math.abs(Math.sin(o.t * 0.35 + i * 1.7));
            ctx.globalAlpha = a * 0.75; ctx.fillStyle = o.kind === 3 ? cols[i % 4] : (i % 2 ? IDOL_GOLD : '#ff8a00');
            ctx.fillRect(x - 2, yAt(x) - (d < 0 ? hh : 0) + d * 3, 4, hh);
        }
    }
    ctx.shadowBlur = 12; ctx.shadowColor = col;
    for (let i = 0; i < 3; i++) {
        const yy = o.y - d * i * 7, hw = o.hw * (1 - i * 0.12);
        ctx.globalAlpha = a * (1 - i * 0.3); ctx.strokeStyle = i ? (o.kind === 3 ? ['#22d3ee', '#ff4fd8'][i - 1] : col) : '#fff4fd'; ctx.lineWidth = (o.kind === 2 || o.kind === 3 ? 3.4 : 2.6) - i * 0.7;
        ctx.beginPath(); ctx.moveTo(o.x - hw, yy - d * 8);
        ctx.quadraticCurveTo(o.x, yy + d * 8, o.x + hw, yy - d * 8); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    if (o.kind === 0) {   // tim mờ lan rộng
        ctx.fillStyle = '#ff9de6';
        const sp = Math.min(1, o.t / 30);
        for (let i = 0; i < 6; i++) {
            const q = (i + 0.5) / 6 * 2 - 1, x = o.x + q * o.hw * (0.85 + 0.25 * sp);
            ctx.globalAlpha = a * (0.55 - 0.3 * sp); idolHeartPath(x, yAt(x) - d * (4 + sp * 10) + Math.sin(t * 6 + i) * 2, 2.6 + sp * 3); ctx.fill();
        }
    } else if (o.kind === 4) {
        ctx.fillStyle = '#f0abfc';
        for (const q of [-0.6, 0, 0.6]) { const x = o.x + q * o.hw; ctx.globalAlpha = a; idolMoon(x, yAt(x) - d * 2, 3.4); ctx.fill(); }
    } else {
        ctx.fillStyle = col;
        for (const q of [-0.55, 0.55]) { const x = o.x + q * o.hw; ctx.globalAlpha = a; idolNote(x, yAt(x) + 2, 2.6, q > 0 ? 1 : 0); }
        ctx.fillStyle = '#fff'; idolStar(o.x, o.y + d * 5, 3.6, t * 3); ctx.fill();
    }
    if (o.kind === 2 && a > 0.2) {
        ctx.globalAlpha = a; ctx.font = "900 9px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#3b1d00'; ctx.lineWidth = 2.5; ctx.fillStyle = IDOL_GOLD;
        ctx.save(); ctx.translate(o.x, o.y + d * 14); if (idolGuest()) ctx.rotate(Math.PI); ctx.strokeText('DROP!', 0, 0); ctx.fillText('DROP!', 0, 0); ctx.restore();
    }
    ctx.restore();
}
function idolDrawGift(o) {
    const bob = o.t >= o.land ? Math.sin(o.t * 0.12) * 1.5 : 0, x = o.x, y = o.y + bob;
    ctx.save();
    ctx.shadowBlur = 12; ctx.shadowColor = IDOL_PINK;
    ctx.fillStyle = '#ff7ad9'; ctx.fillRect(x - 7, y - 5, 14, 11);
    ctx.fillStyle = IDOL_GOLD; ctx.fillRect(x - 1.5, y - 5, 3, 11); ctx.fillRect(x - 8, y - 7, 16, 3);
    ctx.beginPath(); ctx.ellipse(x - 3, y - 9, 3, 2, -0.5, 0, Math.PI * 2); ctx.ellipse(x + 3, y - 9, 3, 2, 0.5, 0, Math.PI * 2); ctx.fill();
    if (o.life - o.t < 90 && Math.floor(o.t / 6) % 2) { ctx.globalAlpha = 0.4; ctx.fillStyle = '#fff'; ctx.fillRect(x - 7, y - 7, 14, 13); }
    ctx.restore();
}
function idolDrawStick(o) {
    ctx.save();
    if (o.t < o.warn) {
        const k = o.t / o.warn, enc = o.kind === 1, c = enc ? IDOL_GOLD : IDOL_PINK, t = idolT();
        ctx.strokeStyle = c; ctx.lineWidth = enc ? 2.2 : 1.5; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -o.t; ctx.shadowBlur = 8; ctx.shadowColor = c;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = idolRgba(c, 0.12 + 0.15 * k); ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.arc(o.x, o.y, o.r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fill();
        // vòng thu hẹp báo thời điểm rơi
        ctx.globalAlpha = 0.5 + 0.5 * k; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (1 - k) + 6, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
        if (enc) {   // ENCORE: sao xoay quanh vòng + chữ
            ctx.fillStyle = '#fff';
            for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + t * 2; idolStar(o.x + Math.cos(an) * o.r, o.y + Math.sin(an) * o.r, 4, t * 3); ctx.fill(); }
            ctx.font = "900 11px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#3b0a33'; ctx.fillStyle = IDOL_GOLD;
            ctx.save(); ctx.translate(o.x, o.y + (o.y < canvas.height / 2 ? o.r + 12 : -o.r - 10)); if (idolGuest()) ctx.rotate(Math.PI);
            ctx.strokeText('★ ENCORE ★', 0, 0); ctx.fillText('★ ENCORE ★', 0, 0); ctx.restore();
        }
        // Lightstick rơi xuống (vệt sáng phía sau)
        const fall = 160, sy = o.y - (1 - k) * fall, sc = enc ? 1.6 : 1;
        const tg = ctx.createLinearGradient(o.x, sy - 50, o.x, sy);
        tg.addColorStop(0, idolRgba(c, 0)); tg.addColorStop(1, idolRgba(c, 0.6));
        ctx.fillStyle = tg; ctx.fillRect(o.x - 2.5 * sc, sy - 50, 5 * sc, 50);
        ctx.save(); ctx.translate(o.x, sy); ctx.rotate(o.t * 0.3); ctx.scale(sc, sc);
        ctx.fillStyle = '#334155'; ctx.fillRect(-1.5, 2, 3, 8);
        ctx.fillStyle = enc ? IDOL_GOLD : '#ff9de6'; ctx.shadowBlur = 14; ctx.shadowColor = c; ctx.beginPath(); ctx.arc(0, -2, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; idolStar(0, -2, 2.4, 0); ctx.fill();
        ctx.restore();
    }
    ctx.restore();
}

// Vùng: vòng lửa / vệt lửa (Rock), Vùng Lãng Mạn (Ballad), Ảo Ảnh + tia ngoài màn hình (Pop)
function idolDrawZone(o) {
    const t = o.t, a = Math.min(1, t / 8) * Math.min(1, (o.life - t) / 20);
    ctx.save();
    if (o.kind === 'fire' || o.kind === 'flame') {
        const fl = o.kind === 'flame';
        ctx.globalCompositeOperation = 'lighter';
        const g = fl ? ctx.createLinearGradient(o.x - o.hw, 0, o.x + o.hw, 0) : ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        if (fl) { g.addColorStop(0, 'rgba(255,90,31,0)'); g.addColorStop(0.5, `rgba(255,120,40,${0.45 * a})`); g.addColorStop(1, 'rgba(255,90,31,0)'); }
        else { g.addColorStop(0, `rgba(255,200,80,${0.12 * a})`); g.addColorStop(0.7, `rgba(255,90,31,${0.2 * a})`); g.addColorStop(1, `rgba(220,38,38,${0.35 * a})`); }
        ctx.fillStyle = g;
        if (fl) ctx.fillRect(o.x - o.hw, o.y - o.r, o.hw * 2, o.r * 2); else { ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); }
        // lưỡi lửa
        const n = fl ? 9 : 14;
        for (let i = 0; i < n; i++) {
            const ph = idolRand(i + o.x) * 6.28, hh = 8 + 6 * Math.sin(t * 0.3 + ph);
            const x = fl ? o.x - o.hw + (i + 0.5) * (o.hw * 2 / n) : o.x + Math.cos(i / n * 6.28) * o.r * 0.92;
            const y = fl ? o.y + 4 : o.y + Math.sin(i / n * 6.28) * o.r * 0.92;
            const fg = ctx.createLinearGradient(x, y, x, y - hh);
            fg.addColorStop(0, `rgba(255,90,31,${0.8 * a})`); fg.addColorStop(1, 'rgba(255,220,120,0)');
            ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - hh * 1.4, x + 4, y); ctx.fill();
        }
        if (!fl) { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(255,138,0,${0.7 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke(); }
    } else if (o.kind === 'romance') {
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, `rgba(244,114,182,${0.28 * a})`); g.addColorStop(1, `rgba(168,85,247,${0.12 * a})`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(232,121,249,${0.8 * a})`; ctx.lineWidth = 1.6; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -t * 0.6;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = `rgba(255,157,230,${0.85 * a})`;
        for (let i = 0; i < 7; i++) {
            const ph = i * 0.9, rr = o.r * (0.25 + 0.6 * idolRand(i + 3)), an = ph + t * 0.02;
            const yy = o.y + Math.sin(an) * rr - ((t * 0.6 + i * 13) % 30);
            idolHeartPath(o.x + Math.cos(an) * rr, yy, 3); ctx.fill();
        }
        ctx.font = "bold 8px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,209,243,${0.7 * a})`;
        ctx.fillText('LÃNG MẠN', o.x, o.y + 3);
    } else if (o.kind === 'ghost') {
        ctx.globalAlpha = 0.45 * a * (0.8 + 0.2 * Math.sin(t * 0.6));
        ctx.fillStyle = '#67e8f9'; ctx.shadowBlur = 14; ctx.shadowColor = '#22d3ee';
        if (typeof TA !== 'undefined' && TA.rr) { TA.rr(o.x - 10, o.y - 10, 20, 20, 5); ctx.fill(); } else ctx.fillRect(o.x - 10, o.y - 10, 20, 20);
        ctx.fillStyle = '#fff'; idolStar(o.x, o.y, 5, t * 0.1); ctx.fill();
        ctx.font = "bold 7px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillText('ẢO ẢNH', o.x, o.y + 22);
    } else if (o.kind === 'xbeam') {
        const dx = o.x2 - o.x, dy = o.y2 - o.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, far = 1400;
        if (t < o.fire) {
            const k = t / o.fire;
            ctx.strokeStyle = `rgba(34,211,238,${0.25 + 0.5 * k})`; ctx.lineWidth = 1 + 3 * k; ctx.setLineDash([10, 6]); ctx.lineDashOffset = -t * 2;
            ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + ux * far, o.y + uy * far); ctx.stroke(); ctx.setLineDash([]);
        } else {
            const k = 1 - (t - o.fire) / Math.max(1, o.life - o.fire);
            ctx.globalCompositeOperation = 'lighter'; ctx.shadowBlur = 20; ctx.shadowColor = '#22d3ee';
            ctx.strokeStyle = `rgba(34,211,238,${0.6 * k})`; ctx.lineWidth = 14 * k + 2;
            ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + ux * far, o.y + uy * far); ctx.stroke();
            ctx.strokeStyle = `rgba(255,255,255,${0.9 * k})`; ctx.lineWidth = 4 * k + 1; ctx.stroke();
        }
    }
    ctx.restore();
}

// ---------- Nền sân: Sân Khấu nhuộm màu + đèn spotlight (vẽ ngay sau sàn) ----------
function idolFxUnder() {
    if (typeof p1 === 'undefined' || !p1 || !p2) return;
    const W = canvas.width, H = canvas.height, t = idolT();
    for (const p of [p1, p2]) {
        if (!idolIs(p) || !(p.hp > 0)) continue;
        idolDrawPlatform(p, t);
        if (!(p.idolStageT > 0) || !(p.idolStage >= 0)) continue;
        const fade = Math.min(1, p.idolStageT / 40, (p.idolStageMax - p.idolStageT + 1) / 30);
        const list = [[p.idolStage, 1]];
        if (idolFull(p)) for (let s = 0; s < 3; s++) if (s !== p.idolStage) list.push([s, 0.5]);
        ctx.save();
        for (const [s, k] of list) {
            const S = IDOL_STAGES[s], a = fade * k;
            // màu phủ toàn sân
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, idolRgba(S.c, 0.10 * a)); g.addColorStop(0.5, idolRgba(S.c2, 0.05 * a)); g.addColorStop(1, idolRgba(S.c, 0.10 * a));
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        ctx.globalCompositeOperation = 'lighter';
        // spotlight quét từ làn Idol
        const base = p.id === 1 ? H : 0, dir = p.id === 1 ? -1 : 1;
        list.forEach(([s, k], li) => {
            const S = IDOL_STAGES[s];
            for (let i = 0; i < 2; i++) {
                const ox = W * (0.15 + 0.7 * i) + Math.sin(t * 0.7 + i * 3 + li) * 20;
                const tx = W / 2 + Math.sin(t * (0.9 + 0.2 * li) + i * Math.PI + li * 2) * W * 0.42, ty = base + dir * H * 0.95;
                const cg = ctx.createLinearGradient(ox, base, tx, ty);
                cg.addColorStop(0, idolRgba(i ? S.c2 : S.c, 0.16 * fade * k)); cg.addColorStop(1, idolRgba(S.c, 0));
                ctx.fillStyle = cg;
                ctx.beginPath(); ctx.moveTo(ox - 6, base); ctx.lineTo(tx - 70, ty); ctx.lineTo(tx + 70, ty); ctx.lineTo(ox + 6, base); ctx.closePath(); ctx.fill();
            }
        });
        // hạt lấp lánh
        const S0 = IDOL_STAGES[p.idolStage];
        ctx.fillStyle = idolRgba(s0c(S0), 0.5 * fade);
        for (let i = 0; i < 18; i++) {
            const x = idolRand(i) * W, y = (idolRand(i + 50) * H + t * 30 * (p.idolStage === 0 ? -1 : 1) * (0.5 + idolRand(i + 9))) % H;
            ctx.fillRect(x, (y + H) % H, 1.6, 1.6);
        }
        ctx.globalCompositeOperation = 'source-over';
        idolDrawConfetti(p, t, fade);
        ctx.restore();
    }
}
// Bục sân khấu tròn dưới xe Idol: vũng đèn rọi (luôn có) / sàn LED + hào quang theo Sân Khấu / khói tím (Idol Tối)
function idolDrawPlatform(p, t) {
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, R = p.w * 0.95, dark = typeof idolDarkOn === 'function' && idolDarkOn(p);
    const on = p.idolStageT > 0 && p.idolStage >= 0, S = on ? IDOL_STAGES[p.idolStage] : null;
    const fade = on ? Math.min(1, (p.idolStageMax - p.idolStageT + 1) / 12, p.idolStageT / 30) : 0;
    ctx.save();
    // vũng đèn rọi mềm
    const pg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
    const pc = dark ? '#7e22ce' : (S ? S.c : IDOL_PINK);
    pg.addColorStop(0, idolRgba(pc, 0.28)); pg.addColorStop(0.6, idolRgba(pc, 0.1)); pg.addColorStop(1, idolRgba(pc, 0));
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2); ctx.fill();
    if (dark) {   // khói tím đen cuộn quanh
        for (let i = 0; i < 6; i++) {
            const an = t * 0.8 + i * 1.05, rr = R * (0.8 + 0.2 * Math.sin(t * 2 + i)), x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr;
            const sg = ctx.createRadialGradient(x, y, 0, x, y, 10);
            sg.addColorStop(0, 'rgba(46,16,101,0.55)'); sg.addColorStop(1, 'rgba(46,16,101,0)');
            ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
        }
    }
    if (fade > 0) {
        // bục: đĩa tối + vòng LED chạy
        ctx.globalAlpha = fade;
        ctx.fillStyle = 'rgba(12,4,22,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = idolRgba(S.c, 0.8); ctx.lineWidth = 1.5; ctx.shadowBlur = 10; ctx.shadowColor = S.c;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
        const n = 16, run = Math.floor(t * 10);
        for (let i = 0; i < n; i++) {
            const an = i / n * Math.PI * 2, lit = (i + run) % 4 === 0;
            ctx.fillStyle = lit ? '#fff' : (i % 2 ? S.c : S.c2);
            ctx.beginPath(); ctx.arc(cx + Math.cos(an) * (R - 3.5), cy + Math.sin(an) * (R - 3.5), lit ? 1.8 : 1.2, 0, Math.PI * 2); ctx.fill();
        }
        // hào quang theo Sân Khấu
        ctx.globalCompositeOperation = 'lighter';
        if (p.idolStage === 0) {   // Rock: lưỡi lửa liếm quanh bục
            for (let i = 0; i < 10; i++) {
                const an = i / 10 * Math.PI * 2 + t * 0.6, hh = 9 + 5 * Math.sin(t * 11 + i * 2.3);
                ctx.save(); ctx.translate(cx + Math.cos(an) * R * 0.92, cy + Math.sin(an) * R * 0.92); ctx.rotate(an + Math.PI / 2);
                const fg = ctx.createLinearGradient(0, 0, 0, -hh);
                fg.addColorStop(0, 'rgba(255,90,31,0.75)'); fg.addColorStop(1, 'rgba(255,210,110,0)');
                ctx.fillStyle = fg; idolFlame(0, 0, 4, hh); ctx.fill(); ctx.restore();
            }
        } else if (p.idolStage === 1) {   // Pop: kim cương bay quanh + lấp lánh
            for (let i = 0; i < 6; i++) {
                const an = i / 6 * Math.PI * 2 + t * 1.6, x = cx + Math.cos(an) * R * 1.1, y = cy + Math.sin(an) * R * 1.1;
                ctx.fillStyle = i % 2 ? 'rgba(103,232,249,0.85)' : 'rgba(255,106,213,0.8)'; idolDiamond(x, y, 3.6); ctx.fill();
                const tw = Math.max(0, Math.sin(t * 5 + i * 1.7));
                if (tw > 0.6) { ctx.fillStyle = `rgba(255,255,255,${tw})`; idolGleam(x, y, 5 * tw); ctx.fill(); }
            }
        } else {   // Ballad: sương tím hồng + lông vũ / tim trôi lên
            const hg = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 1.6);
            hg.addColorStop(0, 'rgba(232,121,249,0.18)'); hg.addColorStop(1, 'rgba(99,102,241,0)');
            ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, Math.PI * 2); ctx.fill();
            for (let i = 0; i < 5; i++) {
                const q = ((t * 0.5 + i / 5) % 1), x = cx + Math.sin(i * 2.4 + t) * R * 0.9, y = cy + R * 0.6 - q * R * 2;
                ctx.globalAlpha = fade * Math.sin(q * Math.PI) * 0.8; ctx.fillStyle = i % 2 ? '#f5d0fe' : '#ff9de6';
                if (i % 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.6); ctx.beginPath(); ctx.ellipse(0, 0, 1.6, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
                else { idolHeartPath(x, y, 2.6); ctx.fill(); }
            }
        }
    }
    // Mở Sân Khấu: sóng LED loang ra + đèn quét xoay
    if (p.idolStageFx > 0 && S) {
        const k = 1 - p.idolStageFx / 40;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 4; i++) {
            const an = k * 3 + i * Math.PI / 2, L = 60 + k * 120;
            const bg = ctx.createLinearGradient(cx, cy, cx + Math.cos(an) * L, cy + Math.sin(an) * L);
            bg.addColorStop(0, idolRgba(i % 2 ? S.c2 : S.c, 0.5)); bg.addColorStop(1, idolRgba(S.c, 0));
            ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(an - 0.22) * L, cy + Math.sin(an - 0.22) * L); ctx.lineTo(cx + Math.cos(an + 0.22) * L, cy + Math.sin(an + 0.22) * L); ctx.closePath(); ctx.fill();
        }
    }
    ctx.restore();
}
// Pháo giấy theo màu Sân Khấu: bùng ra lúc mở, rồi rơi lác đác quanh làn Idol
function idolDrawConfetti(p, t, fade) {
    const S = IDOL_STAGES[p.idolStage], cx = p.x + p.w / 2, cy = p.y + p.h / 2, W = canvas.width, d = idolDir(p);
    const cols = p.idolStage === 0 ? ['#ff2d55', '#ff8a00', '#ffd08a', '#ffffff'] : (p.idolStage === 1 ? ['#22d3ee', '#ff6ad5', '#a5f3fc', '#ffffff'] : ['#a855f7', '#f0abfc', '#6366f1', '#ffffff']);
    ctx.save();
    if (p.idolStageFx > 0) {   // bùng ra
        const k = 1 - p.idolStageFx / 40;
        for (let i = 0; i < 26; i++) {
            const an = idolRand(i) * Math.PI * 2, sp = 50 + idolRand(i + 3) * 90, ek = 1 - (1 - k) * (1 - k);
            const x = cx + Math.cos(an) * sp * ek, y = cy + Math.sin(an) * sp * ek + 40 * k * k;
            ctx.globalAlpha = Math.min(1, (1 - k) * 2);
            ctx.save(); ctx.translate(x, y); ctx.rotate(i + k * 9); ctx.fillStyle = cols[i % 4];
            if (p.idolStage === 1 && i % 3 === 0) { idolDiamond(0, 0, 3.2); ctx.fill(); } else ctx.fillRect(-2.6, -1.2, 5.2, 2.4);
            ctx.restore();
        }
    }
    // rơi lác đác (tất định theo thời gian, ít hạt)
    for (let i = 0; i < 10; i++) {
        const q = (t * (0.18 + idolRand(i + 20) * 0.12) + idolRand(i + 40)) % 1, x = (idolRand(i + 60) * W + Math.sin(t * 2 + i) * 12 + W) % W;
        const y = cy - d * 150 + d * q * 190;
        ctx.globalAlpha = fade * Math.sin(q * Math.PI) * 0.85;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.scale(1, Math.abs(Math.cos(t * 4 + i)) + 0.2); ctx.fillStyle = cols[i % 4];
        ctx.fillRect(-2.4, -1.1, 4.8, 2.2); ctx.restore();
    }
    ctx.restore();
    void S;
}
function s0c(S) { return S.id === 'rock' ? '#ffb347' : (S.id === 'pop' ? '#a5f3fc' : '#e9d5ff'); }

// ---------- Vẽ quanh xe ----------
CharHooks.register('idol', Object.assign(CharHooks.registry.idol || {}, {
    draw() {
        const p = this;
        if (p.hp <= 0) return;
        const cx = p.x + p.w / 2, cy = p.y + p.h / 2, t = idolT(), d = idolDir(p);
        ctx.save();
        const acc = idolAcc(p), dark = typeof idolDarkOn === 'function' && idolDarkOn(p);
        // Đèn rọi Tâm Điểm lúc cảnh báo: nón sáng từ giàn đèn + khói sân khấu dưới xe
        if (typeof HitscanWarning !== 'undefined' && typeof bodyEffects !== 'undefined') for (const w of bodyEffects) {
            if (!(w instanceof HitscanWarning) || !(w.delay > 0) || !(w.owner === p || (w.owner && w.owner.owner === p))) continue;
            const k = 1 - w.delay / w.maxDelay, y0 = w.fromY, y1 = w.dirY < 0 ? 0 : canvas.height, ww = w.width;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const cg = ctx.createLinearGradient(0, y0, 0, y1);
            cg.addColorStop(0, idolRgba(w.color, 0.05 + 0.22 * k)); cg.addColorStop(1, idolRgba(w.color, 0.02));
            ctx.fillStyle = cg; ctx.beginPath();
            ctx.moveTo(w.x - ww * 0.3, y0); ctx.lineTo(w.x - ww * (1.2 + k), y1); ctx.lineTo(w.x + ww * (1.2 + k), y1); ctx.lineTo(w.x + ww * 0.3, y0); ctx.closePath(); ctx.fill();
            // giàn đèn (đèn pha) nhấp nháy ở gốc
            ctx.fillStyle = idolRgba(w.color, 0.5 + 0.5 * k); ctx.shadowBlur = 12 + 10 * k; ctx.shadowColor = w.color;
            ctx.beginPath(); ctx.arc(w.x, y0 + w.dirY * 3, 3 + 2 * k, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            for (let i = 0; i < 5; i++) {   // khói
                const side = i % 2 ? 1 : -1, r = 8 + idolRand(i + 5) * 6 + k * 6, x = cx + side * (10 + i * 5 + k * 10), y = cy - w.dirY * (2 + idolRand(i) * 8) + Math.sin(t * 2 + i) * 2;
                const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
                sg.addColorStop(0, `rgba(230,220,245,${0.22 + 0.15 * k})`); sg.addColorStop(1, 'rgba(230,220,245,0)');
                ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
            }
        }
        // Lướt Vũ Đạo: SÀN ĐÈN LED dọc đường lướt + bóng nhảy (dư ảnh xe)
        if (p.idolLM) {
            const st = p.idolDashSt, col = st === 0 ? '#ff5a1f' : (st === 1 ? '#22d3ee' : (st === 2 ? '#a855f7' : IDOL_PINK));
            const hy = typeof p.idolHomeY === 'number' ? p.idolHomeY + p.h / 2 : cy;
            // sàn LED: dải ô vuông sau lưng xe (tối đa 150px), sáng theo nhịp, mờ dần về phía sau
            const L = Math.min(150, Math.abs(hy - cy)), T = 10, ph = Math.floor(t * 14), cols2 = [col, IDOL_GOLD, '#ff9de6'], sgn = hy >= cy ? 1 : -1;
            for (let j = 0; j * T < L; j++) for (let ix = -1; ix <= 1; ix++) {
                const yy = cy + sgn * (j * T + p.h * 0.3), lit = ((ix + j + ph) % 3 + 3) % 3 === 0, f = 1 - j * T / 150;
                ctx.globalAlpha = (lit ? 0.6 : 0.16) * f; ctx.fillStyle = lit ? cols2[((j - ix) % 3 + 3) % 3] : '#1e1033';
                ctx.fillRect(cx + ix * T - T / 2 + 1, yy - T / 2 + 1, T - 2, T - 2);
            }
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 10; ctx.shadowColor = col;
            const n = 4;
            for (let i = 1; i <= n; i++) {
                const yy = cy + (p.idolLM === 'go' ? sgn : -sgn) * i * 11;
                ctx.globalAlpha = 0.5 - i * 0.09; ctx.fillStyle = col;
                if (typeof TA !== 'undefined') { TA.rr(cx - p.w / 2 + 2, yy - p.h / 2, p.w - 4, p.h, 6); ctx.fill(); } else ctx.fillRect(cx - p.w / 2 + 2, yy - p.h / 2, p.w - 4, p.h);
                ctx.fillStyle = '#fff'; idolStar(cx, yy, 4, t * 4 + i); ctx.fill();
            }
            if (st === 0 && p.idolLM === 'go') {   // Rock: bóng nhảy đập — vệt lửa
                ctx.globalAlpha = 0.6;
                for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ffb347' : '#ff5a1f'; idolFlame(cx + Math.sin(t * 30 + i) * 8, cy - d * (10 + i * 7) + 4, 4 - i * 0.4, 9 - i); ctx.fill(); }
            }
            if (st === 1) {
                ctx.globalAlpha = 0.75; ctx.strokeStyle = '#cffafe'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.85, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#a5f3fc'; for (let i = 0; i < 4; i++) { const an = t * 6 + i * Math.PI / 2; idolDiamond(cx + Math.cos(an) * p.w * 0.85, cy + Math.sin(an) * p.w * 0.85, 3); ctx.fill(); }
                ctx.font = "bold 7px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = '#cffafe'; idolUpText('BẤT TỬ', cx, cy - d * -(p.h));
            }
            if (st === 2) { ctx.globalAlpha = 0.7; ctx.fillStyle = '#f0abfc'; for (let i = 0; i < 4; i++) { idolHeartPath(cx + Math.sin(t * 5 + i * 1.6) * 12, cy - d * (8 + i * 9), 3); ctx.fill(); } }
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }
        // Nốt nhạc bay lên từ micro (Idol Tối: trăng khuyết tím)
        for (let i = 0; i < 3; i++) {
            const q = (t * 0.55 + i / 3) % 1, x = cx + Math.sin(q * 6 + i * 2) * (8 + q * 6) + (i - 1) * 6, y = cy + d * (p.h * 0.5 + q * 26);
            ctx.globalAlpha = Math.sin(q * Math.PI) * 0.85; ctx.fillStyle = dark ? '#e879f9' : (i === 1 ? IDOL_GOLD : acc); ctx.shadowBlur = 6; ctx.shadowColor = ctx.fillStyle;
            if (dark && i === 1) { idolMoon(x, y, 3); ctx.fill(); } else idolNote(x, y, 2.3, i % 2);
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        // Tung chiêu: nốt nhạc bung tròn quanh xe
        if (p.idolCastFx > 0) {
            const k = 1 - p.idolCastFx / 18, sc = IDOL_STYLES[p.idolStyle || 0].c;
            ctx.globalAlpha = 1 - k; ctx.fillStyle = dark ? '#e879f9' : sc; ctx.shadowBlur = 8; ctx.shadowColor = ctx.fillStyle;
            for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + 0.4, rr = p.w * (0.6 + k * 1.1); idolNote(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 2.4, i % 2); }
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }
        // Mở Sân Khấu / đổi Phong Cách
        if (p.idolStageFx > 0 && p.idolStage >= 0) { const k = 1 - p.idolStageFx / 40; ctx.globalAlpha = 1 - k; ctx.strokeStyle = IDOL_STAGES[p.idolStage].c; ctx.lineWidth = 4; ctx.shadowBlur = 16; ctx.shadowColor = ctx.strokeStyle; ctx.beginPath(); ctx.arc(cx, cy, 20 + k * 120, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 14 + k * 90, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; ctx.shadowBlur = 0; }
        if (p.idolSwapFx > 0) {
            // vòng 3 Phong Cách xoay tới ô mới: chấm sáng + vệt cung màu Phong Cách
            const k = 1 - p.idolSwapFx / 20, cur = p.idolStyle || 0, R = p.w * (0.95 + 0.25 * k), base = -Math.PI / 2 - (1 - Math.min(1, k * 2.5)) * (Math.PI * 2 / 3);
            ctx.globalAlpha = 1 - k * k; ctx.lineWidth = 2.5; ctx.shadowBlur = 10;
            for (let i = 0; i < 3; i++) {
                const S = IDOL_STYLES[i], an = base + (i - cur) * Math.PI * 2 / 3, on = i === cur;
                ctx.strokeStyle = S.c; ctx.shadowColor = S.c; ctx.globalAlpha = (1 - k * k) * (on ? 1 : 0.4);
                ctx.beginPath(); ctx.arc(cx, cy, R, an - 0.7, an + 0.7); ctx.stroke();
                ctx.fillStyle = on ? '#fff' : S.c; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * R, cy + Math.sin(an) * R, on ? 3.6 : 2.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        }
        // Vòng giữ nút: hồng = nhả để đổi Phong Cách; vàng = sắp mở Sân Khấu
        const h = p.idolHold || 0;
        if (h > 6 && !p.idolHoldUsed) {
            const sw = idolHoldSwap(p), sg = idolHoldStage(p), canStage = !(p.idolStageCd > 0) && !(p.idolStageT > 0);
            ctx.lineWidth = 2.2; ctx.shadowBlur = 10;
            ctx.strokeStyle = h >= sw ? (canStage ? IDOL_GOLD : IDOL_STYLES[((p.idolStyle || 0) + 1) % 3].c) : 'rgba(255,79,216,0.45)';
            ctx.shadowColor = ctx.strokeStyle;
            ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.95, -Math.PI / 2, -Math.PI / 2 + Math.min(1, h / (canStage ? sg : sw)) * Math.PI * 2); ctx.stroke();
            ctx.shadowBlur = 0;
        }
        // Chọn Sân Khấu: 3 biểu tượng xoay vòng trên đầu xe
        if (p.idolSel) {
            const n = typeof idolSelN === 'function' ? idolSelN(p) : 3, idx = Math.floor(p.idolSelT / IDOL_SEL_CYCLE) % n, oy = cy + d * (p.h + 20);
            for (let i = 0; i < n; i++) {
                const S = i < 3 ? IDOL_STAGES[i] : { c: '#c026d3', icon: '🌗' }, on = i === idx, x = cx + (i - (n - 1) / 2) * 24;
                ctx.globalAlpha = on ? 1 : 0.4;
                ctx.fillStyle = 'rgba(10,4,18,0.85)'; ctx.strokeStyle = S.c; ctx.lineWidth = on ? 2.5 : 1; ctx.shadowBlur = on ? 14 : 0; ctx.shadowColor = S.c;
                ctx.beginPath(); ctx.arc(x, oy, on ? 11 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.shadowBlur = 0; ctx.font = `${on ? 12 : 9}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(S.icon, x, oy + 1);
            }
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    },
    drawUI() {
        const p = this;
        if (p.hp <= 0 || typeof hudExtraBar !== 'function') return;
        const e = idolEnemy(p), t = idolT();
        // Thanh Náo Nhiệt (vạch 80 = mốc tích Fan)
        hudExtraBar(p, 0, p.ammo / (p.maxAmmo || 100), p.ammo >= 80 ? IDOL_GOLD : IDOL_PINK, { h: 2.5, marks: [0.2, 0.8] });
        // Thanh Sân Khấu (đang mở) hoặc CD Sân Khấu
        if (p.idolStageT > 0 && p.idolStage >= 0) hudExtraBar(p, 1, p.idolStageT / (p.idolStageMax || 900), IDOL_STAGES[p.idolStage].c, { h: 2 });
        else hudExtraBar(p, 1, 1 - (p.idolStageCd || 0) / (p.idolStageCdMax || 1800), p.idolStageCd > 0 ? '#64748b' : IDOL_GOLD, { h: 2 });
        // Bảng Phong Cách + Fan trước mũi xe
        const F = hudFrame(p), dI = hudNearD(p, 3, 10);
        ctx.save();
        const locked = idolEvoLocked(p);
        const W = 74;
        ctx.fillStyle = 'rgba(14,4,20,0.86)'; ctx.strokeStyle = IDOL_PINK; ctx.lineWidth = 1;
        hudRRect(F, -W / 2, dI, W, 10, 5); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 3; i++) {
            const S = IDOL_STYLES[i], cur = i === (p.idolStyle || 0), cd = (p.idolCd && p.idolCd[i]) || 0, mx = (p.idolCdMax && p.idolCdMax[i]) || S.cd;
            const lx = -W / 2 + 8 + i * 11, x = F.X(lx), y = F.Y(dI + 5);
            ctx.globalAlpha = cur ? 1 : 0.45;
            ctx.fillStyle = cd > 0 || p.ammo < S.cost ? '#475569' : S.c;
            ctx.beginPath(); ctx.arc(x, y, cur ? 3.6 : 2.8, 0, Math.PI * 2); ctx.fill();
            if (cd > 0) { ctx.strokeStyle = S.c; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 4.4, -Math.PI / 2, -Math.PI / 2 + (1 - cd / mx) * Math.PI * 2); ctx.stroke(); }
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ff9de6'; ctx.font = "800 7px 'Orbitron', Arial";
        hudText(F, `♥${idolFans(p)}`, W / 2 - 14, dI + 5.2, 'center');
        if (locked.length) {
            ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 4);
            ctx.fillStyle = '#94a3b8'; ctx.font = "800 6.5px 'Orbitron', Arial";
            hudText(F, '🔒 EVO TẠM KHÓA', 0, dI - 5, 'center');
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    },
}));

// HUD_STATUS khai báo ở js/render/tank-hud.js (nạp sau) -> đăng ký lúc 'load'
window.addEventListener('load', () => {
    if (typeof HUD_STATUS !== 'undefined') HUD_STATUS.push(p => p.idolCharmT > 0 ? { g: 'heart', c: '#ff7ad9', l: (p.idolPressT > 0 ? '📸 HỌP BÁO ' : 'MÊ HOẶC ') + charmFmt(p.charmMult), t: (p.idolCharmT / 60).toFixed(1) } : null);
    if (typeof HUD_STATUS !== 'undefined') HUD_STATUS.push(p => p.idolRumT > 0 ? { g: 'heart', c: '#facc15', l: '📰 TIN ĐỒN ' + (p.idolRumAcc || 0).toFixed(1), t: (p.idolRumT / 60).toFixed(1) } : null);
});

// ---------- Trên xe địch: MÊ HOẶC (tim quay 3D, mắt tim, sương hồng) · TIN ĐỒN (dấu ? bay, bong bóng !?) ----------
// Vẽ sau xe nạn nhân (bọc Player.draw) để không bị thân xe che. CHỈ ĐỌC trạng thái.
function idolDrawVictimFx(v) {
    if (!v || !(v.hp > 0)) return;
    const t = idolT(), cx = v.x + v.w / 2, cy = v.y + v.h / 2, fw = v.id === 1 ? -1 : 1;
    const by = v.charmBy === 1 ? p1 : (v.charmBy === 2 ? p2 : null);
    ctx.save();
    if (v.idolCharmT > 0 && idolIs(by)) {
        const long = v.idolCharmT > 20, a = Math.min(1, v.idolCharmT / 8);
        const hg = ctx.createRadialGradient(cx, cy, v.w * 0.2, cx, cy, v.w * 1.2);
        hg.addColorStop(0, `rgba(255,79,154,${0.4 * a})`); hg.addColorStop(1, 'rgba(255,79,154,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, v.w * 1.2, 0, Math.PI * 2); ctx.fill();
        // tim quay quanh (nghiêng như vòng 3D: tim phía sau nhỏ & mờ hơn)
        const n = long ? 5 : 3;
        for (let i = 0; i < n; i++) {
            const an = t * 3 + i * Math.PI * 2 / n, z = Math.sin(an), sz = (4.2 + z * 1.4) * (long ? 1 : 0.8);
            ctx.globalAlpha = a * (0.7 + 0.3 * (z + 1) / 2); ctx.fillStyle = z > 0 ? '#ff7ad9' : '#c0268f'; ctx.shadowBlur = z > 0 ? 10 : 0; ctx.shadowColor = '#ff4f9a';
            idolHeartPath(cx + Math.cos(an) * v.w * 0.85, cy + z * v.h * 0.32 - fw * v.h * 0.1, sz); ctx.fill();
        }
        ctx.shadowBlur = 0;
        // mắt tim hồng phía mũi xe
        if (long) {
            const pz = 1 + 0.18 * Math.sin(t * 10);
            for (const s of [-1, 1]) {
                ctx.globalAlpha = a; ctx.fillStyle = '#ff2d7a'; ctx.shadowBlur = 8; ctx.shadowColor = '#ff4f9a'; idolHeartPath(cx + s * v.w * 0.2, cy + fw * v.h * 0.3, 3.8 * pz); ctx.fill();
                ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
            }
        }
    }
    if (v.charmEcho > 0 && !(v.idolCharmT > 0) && typeof CHARM_ECHO !== 'undefined') {
        // DƯ ÂM: vòng tim mờ dần nở rộng quanh xe (còn Phá Mê được thêm 0.75s)
        const k = v.charmEcho / CHARM_ECHO, R = v.w * (0.7 + 0.35 * (1 - k)), n = 6;
        ctx.globalAlpha = 0.25 * k; ctx.strokeStyle = '#ff7ad9'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#ff9de6'; ctx.shadowBlur = 8; ctx.shadowColor = '#ff4f9a';
        for (let i = 0; i < n; i++) {
            const an = -t * 1.5 + i * Math.PI * 2 / n;
            ctx.globalAlpha = 0.75 * k * (0.6 + 0.4 * Math.sin(t * 6 + i));
            idolHeartPath(cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.55, 3.4); ctx.fill();
        }
        ctx.shadowBlur = 0;
    }
    if (v.idolRumT > 0) {
        // dấu ? / ! bay quanh + bong bóng tin
        ctx.font = "900 10px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let i = 0; i < 3; i++) {
            const q = (t * 0.6 + i / 3) % 1, x = cx + (i === 1 ? -1 : 1) * v.w * (0.75 + 0.2 * Math.sin(t * 2 + i)), y = cy + fw * (q * 22 - 10) + (i === 2 ? -6 : 0);
            ctx.globalAlpha = Math.sin(q * Math.PI); ctx.fillStyle = i === 1 ? '#fef08a' : '#facc15'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
            ctx.save(); ctx.translate(x, y); if (idolGuest()) ctx.rotate(Math.PI); ctx.rotate(Math.sin(t * 4 + i) * 0.3); ctx.strokeText(i === 1 ? '!' : '?', 0, 0); ctx.fillText(i === 1 ? '!' : '?', 0, 0); ctx.restore();
        }
        const bx = cx - v.w * 1.45, byy = cy - fw * v.h * 0.15 + Math.sin(t * 3) * 1.5;
        ctx.globalAlpha = 0.92; ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(bx + 6, byy, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 13, byy + 2); ctx.lineTo(bx + 18, byy + 6); ctx.lineTo(bx + 10, byy + 4.5); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.font = "900 7px Arial"; ctx.save(); ctx.translate(bx + 6, byy + 0.5); if (idolGuest()) ctx.rotate(Math.PI); ctx.fillText('!?', 0, 0); ctx.restore();
    }
    ctx.restore();
}
(function () {
    const base = Player.prototype.draw;
    Player.prototype.draw = function () {
        const r = base.apply(this, arguments);
        if ((this.idolCharmT > 0 || this.charmEcho > 0 || this.idolRumT > 0) && typeof gameState !== 'undefined') { try { idolDrawVictimFx(this); } catch (err) { console.error(err); } }
        return r;
    };
})();
// Vỡ Mê: thêm loé sáng + tim nhỏ bay + lấp lánh quanh hiệu ứng vỡ tim gốc (logic.js)
(function () {
    if (typeof CharmShatter === 'undefined') return;
    const base = CharmShatter.prototype.draw;
    CharmShatter.prototype.draw = function () {
        const k = this.t / this.dur, x = this.x, y = this.y;
        ctx.save();
        if (this.t < 10) {   // loé trắng-hồng
            const q = this.t / 10, g = ctx.createRadialGradient(x, y, 0, x, y, 40);
            g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - q)})`); g.addColorStop(0.5, `rgba(255,79,154,${0.5 * (1 - q)})`); g.addColorStop(1, 'rgba(255,79,154,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        base.call(this);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - k);
        for (let i = 0; i < 6; i++) {
            const an = i / 6 * Math.PI * 2 + this.seed, rr = 14 + 40 * k;
            ctx.fillStyle = i % 2 ? '#fff' : '#ffd1ec';
            if (i % 2) { idolGleam(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 4 * (1 - k) + 1); ctx.fill(); }
            else { idolHeartPath(x + Math.cos(an) * rr * 1.2, y + Math.sin(an) * rr * 1.2 - 10 * k, 2.6); ctx.fill(); }
        }
        ctx.restore();
    };
})();

// ---------- Kết liễu GRAND FINALE ----------
function idolDrawFinisherOver(o) {
    const W = canvas.width, H = canvas.height, t = o.t, x = o.x, y = o.y;
    ctx.save();
    // 1) Spotlight từ 4 góc hội tụ vào xe địch (0..70)
    const conv = Math.min(1, t / 50), fadeS = t > 150 ? Math.max(0, 1 - (t - 150) / 30) : 1;
    ctx.fillStyle = `rgba(4,0,10,${0.45 * conv * fadeS})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const srcs = [[0, 0], [W, 0], [0, H], [W, H], [W / 2, 0], [W / 2, H]];
    srcs.forEach(([sx, sy], i) => {
        const tx = sx + (x - sx) * (0.4 + 0.6 * conv), ty = sy + (y - sy) * (0.4 + 0.6 * conv) + Math.sin(t * 0.1 + i) * (1 - conv) * 80;
        const ang = Math.atan2(ty - sy, tx - sx), L = Math.hypot(tx - sx, ty - sy), spread = 34;
        const g = ctx.createLinearGradient(sx, sy, tx, ty);
        const col = i % 3 === 0 ? '#ff4fd8' : (i % 3 === 1 ? '#ffe066' : '#22d3ee');
        g.addColorStop(0, idolRgba(col, 0.05)); g.addColorStop(1, idolRgba(col, 0.32 * fadeS));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.lineTo(tx + Math.cos(ang + Math.PI / 2) * spread, ty + Math.sin(ang + Math.PI / 2) * spread);
        ctx.lineTo(tx - Math.cos(ang + Math.PI / 2) * spread, ty - Math.sin(ang + Math.PI / 2) * spread);
        ctx.closePath(); ctx.fill();
        void L;
    });
    ctx.fillStyle = idolRgba('#fff4fd', 0.35 * conv * fadeS); ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // 2) Pháo giấy & lightstick bùng nổ (62..170)
    if (t >= 62) {
        const k = t - 62;
        for (let i = 0; i < 70; i++) {
            const a = idolRand(i) * Math.PI * 2, sp = 2 + idolRand(i + 7) * 5;
            const px = x + Math.cos(a) * sp * k * 0.9, py = y + Math.sin(a) * sp * k * 0.9 + 0.02 * k * k;
            if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
            ctx.save(); ctx.translate(px, py); ctx.rotate(k * 0.2 + i);
            ctx.globalAlpha = Math.max(0, 1 - k / 120);
            ctx.fillStyle = ['#ff4fd8', '#ffe066', '#22d3ee', '#a855f7', '#fff'][i % 5];
            ctx.fillRect(-2.5, -1.2, 5, 2.4);
            ctx.restore();
        }
        // Lightstick đám đông vẫy hai bên mép sân
        ctx.globalAlpha = Math.min(1, k / 20) * fadeS;
        for (let i = 0; i < 24; i++) {
            const side = i % 2, lx = side ? W - 10 - idolRand(i) * 40 : 10 + idolRand(i) * 40, ly = 40 + (i / 24) * (H - 80);
            const sw = Math.sin(t * 0.25 + i) * 0.5;
            ctx.save(); ctx.translate(lx, ly); ctx.rotate(sw + (side ? -0.3 : 0.3));
            ctx.fillStyle = '#1e293b'; ctx.fillRect(-1.2, 0, 2.4, 10);
            const c = ['#ff4fd8', '#ffe066', '#22d3ee'][i % 3];
            ctx.fillStyle = c; ctx.shadowBlur = 12; ctx.shadowColor = c; ctx.beginPath(); ctx.arc(0, -2, 4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }
    // 3) Rèm nhung đỏ khép lại (120..170) + chữ SOLD OUT!
    if (t >= 120) {
        const c = fcamEase((t - 120) / 45), half = W / 2 * c;
        for (const side of [0, 1]) {
            const x0 = side ? W - half : 0;
            const g = ctx.createLinearGradient(x0, 0, x0 + half, 0);
            for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#7f0d1f' : '#c0122e');
            ctx.fillStyle = g; ctx.fillRect(x0, 0, half, H);
            // viền vàng mép rèm
            ctx.fillStyle = '#facc15'; ctx.fillRect(side ? x0 : x0 + half - 3, 0, 3, H);
        }
        // diềm trên
        ctx.fillStyle = '#8b0a1d'; ctx.fillRect(0, 0, W, 26);
        ctx.fillStyle = '#facc15';
        for (let i = 0; i < W; i += 18) { ctx.beginPath(); ctx.arc(i + 9, 26, 9, 0, Math.PI); ctx.fill(); }
        if (t >= 160) {
            const k = Math.min(1, (t - 160) / 14), s = 1 + (1 - k) * 0.8;
            ctx.save();
            ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.globalAlpha = k;
            ctx.font = "900 40px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.shadowBlur = 24; ctx.shadowColor = '#ff4fd8'; ctx.lineWidth = 5; ctx.strokeStyle = '#3b0010';
            const guest = typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest';
            if (guest) ctx.rotate(Math.PI);   // chữ đọc xuôi cho máy khách (sân bị xoay 180°)
            const drawT = (s2, yy) => { ctx.strokeText(s2, 0, yy); ctx.fillText(s2, 0, yy); };
            ctx.fillStyle = '#ffe066'; drawT('SOLD OUT!', 0);
            ctx.font = "800 12px 'Orbitron', Arial"; ctx.shadowBlur = 10; ctx.fillStyle = '#ffd1f3'; ctx.lineWidth = 3;
            drawT('★ GRAND FINALE ★', 36);
            ctx.restore();
        }
    }
    ctx.restore();
}
