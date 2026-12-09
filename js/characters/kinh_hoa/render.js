// ==========================================
// KÍNH HOA THỦY NGUYỆT (kinh_hoa) — Hình ảnh
// Xe gương có hoa sen + vầng trăng, đạn 5 dạng hoa, mảnh gương, Liên Hoa, vật gương, ảo ảnh,
// lớp phủ khi là bản sao (viền bạc + vết nứt theo kính máu), hiệu ứng vỡ gương. Chỉ ĐỌC state.
// ==========================================
function khR(seed, i) { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); }
function khGlowOn(c, b) { ctx.shadowColor = c; ctx.shadowBlur = typeof Quality !== 'undefined' && Quality.cfg ? b * (Quality.cfg.glow || 1) : b; }

// Cánh hoa (hướng lên -y) tại gốc
function khPetal(len, wid, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(wid, -len * 0.55, 0, -len);
    ctx.quadraticCurveTo(-wid, -len * 0.55, 0, 0); ctx.fill();
}
// Trăng khuyết tâm (0,0) bán kính r, xoay rot
function khMoonShape(r, rot, fill) {
    ctx.save(); ctx.rotate(rot); ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.15, Math.PI * 1.85, false);
    ctx.arc(r * 0.45, 0, r * 0.82, Math.PI * 1.72, Math.PI * 0.28, true); ctx.closePath(); ctx.fill();
    ctx.restore();
}

// ---------- Xe ----------
registerTankArt('kinh_hoa', (p, k) => {
    const t = k.t, copyReady = !(p.khCd > 0) && !(p.khLock > 0);
    TA.treads(-15, 4, -11, 13, t, '#1e1b2e', '#6b6b8a');
    // thân lục giác gương bạc
    ctx.fillStyle = TA.metal(-12, 12, '#64748b', '#f1f5f9');
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -6); ctx.lineTo(11, 8); ctx.lineTo(0, 14); ctx.lineTo(-11, 8); ctx.lineTo(-11, -6); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.4; TA.glow(k.team, 7); ctx.stroke(); ctx.restore();
    // vệt phản chiếu chéo
    ctx.save(); ctx.globalAlpha *= 0.45; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
    const sh = ((t * 0.6) % 1) * 26 - 13;
    ctx.beginPath(); ctx.moveTo(sh - 4, -10); ctx.lineTo(sh + 4, 10); ctx.stroke(); ctx.restore();
    // cánh sen 4 góc
    for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate(Math.PI / 4 + i * Math.PI / 2); ctx.translate(0, -5);
        khPetal(9 + (k.evo1 ? 2 : 0), 4.2, TA.vgrad(-10, 0, '#fdf2f8', KH_PINK)); ctx.restore();
    }
    // mặt gương tròn: nước + trăng
    const g = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8);
    g.addColorStop(0, '#ecfeff'); g.addColorStop(0.55, KH_WATER); g.addColorStop(1, '#4c1d95');
    ctx.fillStyle = g; khGlowOn(KH_WATER, copyReady ? 10 : 3);
    ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill(); TA.noGlow();
    ctx.strokeStyle = KH_SILVER; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.stroke();
    // gợn nước
    ctx.strokeStyle = 'rgba(236,254,255,0.55)'; ctx.lineWidth = 0.7;
    const rp = (t * 1.2) % 1;
    ctx.beginPath(); ctx.ellipse(0, 3, 2 + rp * 5, 0.8 + rp * 1.6, 0, 0, Math.PI * 2); ctx.stroke();
    // trăng khuyết
    khGlowOn(KH_MOON, 8); khMoonShape(4, -0.6, '#f5f3ff'); TA.noGlow();
    // nòng: cuống sen + nụ hoa
    ctx.fillStyle = TA.metal(-1.6, 1.6, '#475569', '#e2e8f0'); TA.rr(-1.6, -17, 3.2, 9, 1.2); ctx.fill();
    const mz = (p.khMuzzle || 0) / 10;
    ctx.save(); ctx.translate(0, -17); khGlowOn(KH_PINK, 6 + mz * 10);
    khPetal(5 + mz * 2, 2.6 + mz, KH_PINK); ctx.rotate(0.5); khPetal(4, 2, '#fbcfe8'); ctx.rotate(-1); khPetal(4, 2, '#fbcfe8');
    ctx.restore();
    // Full Evo: vành trăng bạc
    if (k.full) {
        ctx.save(); ctx.strokeStyle = KH_MOON; ctx.lineWidth = 1; ctx.globalAlpha *= 0.8; khGlowOn(KH_MOON, 8);
        ctx.beginPath(); ctx.arc(0, 0, 11, -Math.PI * 0.9 + t, -Math.PI * 0.2 + t); ctx.stroke(); ctx.restore();
    }
});

// ---------- Đạn ----------
BulletHooks.registry.kinh_hoa.draw = function (b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, ang = Math.atan2(b.vy || 0, b.vx || 0), age = b.khAge || 0;
    ctx.save();
    ctx.translate(cx, cy);
    let alpha = 1;
    if (b.khF === 3) {
        // Tàn: ẩn/hiện theo nhịp tuổi viên đạn (cả 2 bên giống nhau); Sắc Hoa Nở Rộ: vô hình hẳn
        alpha = b.khHide ? 0.06 : (Math.floor(age / 8) % 3 === 0 ? 0.95 : 0.13);
    }
    ctx.globalAlpha *= alpha;
    if (b.khEmpK) { khGlowOn('#ffffff', 16); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, Math.max(b.w, b.h) * 0.75, 0, Math.PI * 2); ctx.stroke(); }
    switch (b.khF) {
        case 0: { // Mầm: sao chổi trắng xanh
            ctx.rotate(ang + Math.PI / 2);
            const g = ctx.createLinearGradient(0, -6, 0, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, KH_WATER); g.addColorStop(1, 'rgba(103,232,249,0)');
            ctx.fillStyle = g; khGlowOn(KH_WATER, 10);
            ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(4, 2, 0, 16); ctx.quadraticCurveTo(-4, 2, 0, -7); ctx.fill();
            ctx.fillStyle = '#86efac'; ctx.beginPath(); ctx.ellipse(2.5, 2, 2.4, 1.1, 0.6, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 1: { // Nụ: nụ hồng
            ctx.rotate(ang + Math.PI / 2); khGlowOn(KH_PINK, 12);
            ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.moveTo(-4, 3); ctx.quadraticCurveTo(0, 8, 4, 3); ctx.fill();
            const g = ctx.createRadialGradient(-1, -2, 1, 0, 0, 7); g.addColorStop(0, '#fff1f2'); g.addColorStop(1, '#ec4899');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(6, -2, 0, 4); ctx.quadraticCurveTo(-6, -2, 0, -8); ctx.fill();
            break;
        }
        case 2: { // Nở (chưa bung): hoa sen xoay
            ctx.rotate(age * 0.12); khGlowOn(KH_PINK, 12);
            for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 5); khPetal(8, 3.6, i % 2 ? '#fbcfe8' : KH_PINK); ctx.restore(); }
            ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case -1: { // cánh hoa bay
            ctx.rotate(ang + Math.PI / 2 + Math.sin(age * 0.3 + (b.khRot || 0)) * 0.6); khGlowOn(KH_PINK, 8);
            khPetal(9, 3.4, TA ? TA.vgrad(-9, 0, '#fdf2f8', KH_PINK) : KH_PINK);
            break;
        }
        case 3: { // Tàn: hoa héo tím, rơi cánh
            ctx.rotate(ang + Math.PI / 2); khGlowOn(KH_MOON, 10);
            for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(-0.7 + i * 0.7 + Math.sin(age * 0.1) * 0.2); khPetal(8, 3, i === 1 ? KH_MOON : '#7c3aed'); ctx.restore(); }
            ctx.fillStyle = 'rgba(196,181,253,0.5)';
            for (let i = 0; i < 3; i++) { const yy = 6 + ((age * 0.8 + i * 7) % 16); ctx.beginPath(); ctx.ellipse(Math.sin(age * 0.2 + i) * 4, yy, 1.6, 0.8, i, 0, Math.PI * 2); ctx.fill(); }
            break;
        }
        case 4: { // Bóng Hoa: kiếm khí trăng khuyết
            const dir = b.vy > 0 ? 1 : -1, W = b.w * 0.85 * (b.khEmpK === 'moon' ? 1 : 1);
            ctx.scale(1, dir);
            khGlowOn(KH_MOON, 18);
            const g = ctx.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, 'rgba(196,181,253,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(196,181,253,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(-W, 4); ctx.quadraticCurveTo(0, -16, W, 4); ctx.quadraticCurveTo(0, -6, -W, 4); ctx.fill();
            ctx.strokeStyle = KH_PINK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-W * 0.7, 2); ctx.quadraticCurveTo(0, -10, W * 0.7, 2); ctx.stroke();
            // cánh hoa kéo đuôi
            ctx.globalAlpha *= 0.6;
            for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate((i - 1) * W * 0.5, 8 + i % 2 * 4); ctx.rotate(Math.PI + Math.sin(age * 0.3 + i)); khPetal(6, 2.4, KH_PINK); ctx.restore(); }
            break;
        }
        case 5: case 7: { // đạn Liên Hoa / vật gương
            const c = b.khF === 5 ? KH_PINK : KH_SILVER;
            khGlowOn(c, 10);
            const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 5); g.addColorStop(0, '#ffffff'); g.addColorStop(1, c);
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
            break;
        }
        case 6: { // mảnh gương bay
            ctx.rotate(age * 0.25 + (b.khRot || 0)); khGlowOn(KH_SILVER, 10);
            ctx.fillStyle = 'rgba(226,232,240,0.9)'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 3); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = KH_WATER; ctx.lineWidth = 0.8; ctx.stroke();
            break;
        }
        default: {
            ctx.fillStyle = KH_SILVER; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        }
    }
    ctx.restore();
};

// ---------- Mảnh gương trên sân ----------
function khDrawShard(s) {
    const k = Math.min(1, s.life / 30), cx = s.x + s.w / 2, cy = s.y + s.h / 2, t = Date.now() / 1000;
    ctx.save(); ctx.globalAlpha *= 0.85 * k;
    ctx.translate(cx, cy); ctx.rotate(s.ang);
    khGlowOn(s.reflect ? KH_WATER : KH_SILVER, 10);
    const g = ctx.createLinearGradient(-9, -5, 9, 5); g.addColorStop(0, '#94a3b8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-9, 3); ctx.lineTo(-4, -5); ctx.lineTo(8, -3); ctx.lineTo(9, 4); ctx.lineTo(-2, 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = s.reflect ? KH_WATER : KH_MOON; ctx.lineWidth = 1; ctx.stroke();
    // lấp lánh
    ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.4 * Math.sin(t * 6 + s.seed)) + ')';
    ctx.fillRect(-1 + Math.sin(t * 2 + s.seed) * 4, -2, 2, 2);
    ctx.restore();
}

// ---------- Liên Hoa Kính ----------
function khDrawLily(l) {
    const cx = l.x + l.w / 2, cy = l.y + l.h / 2, stage = l.age >= 600 ? 2 : (l.age >= 300 ? 1 : 0);
    const team = l.team === 1 ? '#3498db' : '#e74c3c';
    ctx.save(); ctx.translate(cx, cy);
    // lá sen (mặt nước)
    ctx.fillStyle = 'rgba(16,185,129,0.55)'; ctx.beginPath(); ctx.ellipse(0, 6, 13, 5, 0, 0.3, Math.PI * 2 - 0.3); ctx.lineTo(0, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(103,232,249,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 7, 15 + Math.sin(l.age * 0.08) * 2, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    const n = 5 + stage * 2, len = 7 + stage * 2.5;
    khGlowOn(l.hitFx > 0 ? '#ffffff' : KH_PINK, 8 + stage * 4);
    ctx.rotate(Math.sin(l.age * 0.03) * 0.2);
    for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / n); khPetal(len, 3.4, l.hitFx > 0 ? '#ffffff' : (i % 2 ? '#fbcfe8' : KH_PINK)); ctx.restore(); }
    // tâm gương
    ctx.fillStyle = KH_SILVER; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = team; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    // thanh máu nhỏ
    if (l.hp < l.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(cx - 10, l.y - 5, 20, 2.5); ctx.fillStyle = KH_PINK; ctx.fillRect(cx - 10, l.y - 5, 20 * Math.max(0, l.hp / l.maxHp), 2.5); }
}

// ---------- Vật triệu hồi gương ----------
function khDrawSummon(s) {
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2, k = Math.min(1, s.life / 30, s.t / 10 + 0.1);
    const team = s.team === 1 ? '#3498db' : '#e74c3c', c = s.kind === 'phao' ? KH_WATER : (s.kind === 'thuan' ? KH_SILVER : KH_MOON);
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(cx, cy);
    khGlowOn(s.hitFx > 0 ? '#ffffff' : c, 12);
    const g = ctx.createLinearGradient(-10, -10, 10, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, c); g.addColorStop(1, '#475569');
    ctx.fillStyle = g;
    if (s.kind === 'thuan') { // khiên gương cong
        ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(0, s.team === 1 ? -10 : 18, 14, 4); ctx.lineTo(14, 7); ctx.quadraticCurveTo(0, s.team === 1 ? -6 : 14, -14, 7); ctx.closePath(); ctx.fill();
    } else if (s.kind === 'phao') { // kính lục giác có nòng
        ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 9, Math.sin(a) * 9); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-1.5, s.team === 1 ? -14 : 5, 3, 9);
    } else { // hoa sen gương trôi
        for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3 + s.t * 0.05); khPetal(10, 3.6, i % 2 ? '#ede9fe' : KH_MOON); ctx.restore(); }
    }
    ctx.strokeStyle = team; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(cx - 10, s.y - 6, 20, 2.5);
    ctx.fillStyle = c; ctx.fillRect(cx - 10, s.y - 6, 20 * Math.max(0, s.life / s.maxLife), 2.5);
}

// ---------- Ảo ảnh (Evo 3B) ----------
function khDrawPhantom(f) {
    ctx.save();
    ctx.globalAlpha *= 0.4 + 0.1 * Math.sin(f.t * 0.15);
    const fake = { x: f.x, y: f.y, w: f.w, h: f.h, id: f.team, weapon: f.weapon || 'kinh_hoa', hp: 1, upgrades: [], hasUpgrade: () => false };
    try { if (TANK_ART[fake.weapon]) drawTankArt(fake, null); else { ctx.fillStyle = KH_MOON; ctx.fillRect(f.x, f.y, f.w, f.h); } } catch (e) { }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = f.hitFx > 0 ? '#ffffff' : KH_MOON; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); khGlowOn(KH_MOON, 8);
    TA.rr(f.x - 3, f.y - 3, f.w + 6, f.h + 6, 5); ctx.stroke(); ctx.restore();
}

// ---------- Vòng vỡ gương ----------
function khDrawBreak(cx, cy, k, kind, seed) {
    // k: 1 -> 0
    const r = 14 + (1 - k) * 46, col = kind === 'in' ? KH_WATER : (kind === 'out' ? KH_PINK : KH_SILVER);
    ctx.save(); ctx.globalAlpha *= k;
    ctx.strokeStyle = col; ctx.lineWidth = 2; khGlowOn(col, 12);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(226,232,240,0.85)';
    for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + seed, d = r * (0.7 + 0.4 * khR(seed, i));
        ctx.save(); ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.rotate(a * 3);
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(3, 3); ctx.lineTo(-3, 2); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
}

// ---------- Lớp phủ bản sao: viền bạc + vết nứt + kính máu ----------
function khDrawCopyOverlay(p) {
    const cx = khCx(p), cy = p.y + p.h / 2, t = Date.now() / 1000, gk = p.khGlassMax > 0 ? Math.max(0, p.khGlass / p.khGlassMax) : 0;
    ctx.save();
    // viền bạc gương lấp lánh
    const pad = 5, x0 = p.x - pad, y0 = p.y - pad, w = p.w + pad * 2, h = p.h + pad * 2;
    const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
    const s = (t * 0.7) % 1;
    g.addColorStop(0, '#94a3b8'); g.addColorStop(Math.max(0, s - 0.1), '#e2e8f0'); g.addColorStop(s, '#ffffff'); g.addColorStop(Math.min(1, s + 0.1), '#e2e8f0'); g.addColorStop(1, '#94a3b8');
    ctx.strokeStyle = g; ctx.lineWidth = 2.5; khGlowOn(p.khGlassHitT > 0 ? '#ffffff' : KH_WATER, p.khGlassHitT > 0 ? 18 : 10);
    TA.rr(x0, y0, w, h, 6); ctx.stroke();
    // lớp kính mờ
    ctx.fillStyle = `rgba(103,232,249,${0.06 + 0.06 * gk})`; TA.rr(x0, y0, w, h, 6); ctx.fill();
    // vết nứt theo kính máu đã mất
    const cracks = Math.round((1 - gk) * 7);
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1;
    for (let i = 0; i < cracks; i++) {
        const a = i * 2.39 + 0.4, L = 10 + khR(7, i) * 12;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        const mx = cx + Math.cos(a) * L * 0.5 + (khR(3, i) - 0.5) * 6, my = cy + Math.sin(a) * L * 0.5 + (khR(5, i) - 0.5) * 6;
        ctx.lineTo(mx, my); ctx.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L);
        ctx.lineTo(cx + Math.cos(a + 0.5) * L * 0.8, cy + Math.sin(a + 0.5) * L * 0.8);
        ctx.stroke();
    }
    // thanh kính máu + thời gian
    const by = p.id === 1 ? p.y + p.h + 9 : p.y - 12;
    ctx.fillStyle = 'rgba(2,6,23,0.7)'; ctx.fillRect(cx - 18, by, 36, 4);
    ctx.fillStyle = TA.metal(cx - 18, cx + 18, '#67e8f9', '#ffffff'); ctx.fillRect(cx - 18, by, 36 * gk, 4);
    if (!khPermanent(p)) {
        const tk = 1 - (p.khCopyT || 0) / KH_COPY_MAX;
        ctx.fillStyle = KH_MOON; ctx.fillRect(cx - 18, by + 5, 36 * Math.max(0, tk), 1.5);
    } else { ctx.fillStyle = KH_WATER; ctx.font = 'bold 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('∞', cx + 24, by + 5); }
    ctx.restore();
}

// ---------- Ảnh gương (Evo 4A) ----------
function khDrawImages(p) {
    if (!(p.khImgT > 0)) return;
    const k = Math.min(1, p.khImgT / 20);
    [-1, 1].forEach(sd => {
        const x = khImgX(p, sd) - p.w / 2;
        const fake = { x, y: p.y, w: p.w, h: p.h, id: p.id, weapon: p.khSave ? p.weapon : 'kinh_hoa', hp: 1, upgrades: [], hasUpgrade: () => false, khMuzzle: p.khMuzzle };
        ctx.save(); ctx.globalAlpha *= 0.45 * k; try { if (TANK_ART[fake.weapon]) drawTankArt(fake, null); } catch (e) { } ctx.restore();
        ctx.save(); ctx.globalAlpha *= 0.6 * k; ctx.strokeStyle = KH_SILVER; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); khGlowOn(KH_SILVER, 6);
        TA.rr(x - 3, p.y - 3, p.w + 6, p.h + 6, 5); ctx.stroke(); ctx.restore();
    });
}

Object.assign(CharHooks.registry.kinh_hoa, {
    // HUD trên xe: 5 chấm vòng đời hoa (chấm sáng = dạng của phát KẾ TIẾP) + vòng giữ Trăng Trong Nước
    draw() {
        const p = this, cx = khCx(p), dir = khDir(p);
        const y = p.id === 1 ? p.y + p.h + 7 : p.y - 7, next = p.khBloomT > 0 ? 2 : (p.khStage || 0);
        if (p.khVanishT > 0) return;
        const combo = khBr(p, 3) === 'a' && typeof khDrawComboHud === 'function';
        if (combo) khDrawComboHud(p);
        ctx.save();
        const cols = ['#86efac', '#f472b6', KH_PINK, KH_MOON, '#ffffff'];
        for (let i = 0; i < (combo ? 0 : 5); i++) {
            const x = cx + (i - 2) * 7, on = i === next;
            ctx.fillStyle = on ? cols[i] : 'rgba(148,163,184,0.35)';
            if (on) khGlowOn(cols[i], 8);
            ctx.beginPath();
            if (i === 4) { ctx.save(); ctx.translate(x, y); khMoonShape(on ? 3.4 : 2.4, -0.6, ctx.fillStyle); ctx.restore(); }
            else { ctx.arc(x, y, on ? 3 : 2, 0, Math.PI * 2); ctx.fill(); }
            ctx.shadowBlur = 0;
        }
        if (p.khBloomT > 0) { ctx.font = 'bold 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = KH_PINK; ctx.fillText('NỞ RỘ', cx, y + dir * -10 + (p.id === 1 ? 14 : -8)); }
        // giữ Bắn: vòng nạp Trăng Trong Nước
        const need = khHoldNeed(p), h = p.khHoldT || 0;
        if (h > 6 && !p.khHoldUsed) {
            const ready = khCopyReady(p), k = Math.min(1, h / need);
            ctx.strokeStyle = ready ? KH_WATER : '#64748b'; ctx.lineWidth = 2.5; khGlowOn(KH_WATER, ready ? 12 : 0);
            ctx.beginPath(); ctx.arc(cx, p.y + p.h / 2, p.w * 0.85, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
            if (ready && k > 0.3) { // mặt gương hiện dần
                ctx.globalAlpha = 0.25 * k; ctx.fillStyle = KH_SILVER; ctx.beginPath(); ctx.arc(cx, p.y + p.h / 2, p.w * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
            }
        }
        // hồi chiêu Trăng Trong Nước
        const cdMax = p.khLock > 0 ? KH_BLOCK_LOCK : (p.khCd > KH_FAIL_CD ? KH_CD : KH_FAIL_CD), cd = Math.max(p.khCd || 0, p.khLock || 0);
        if (cd > 0) {
            ctx.strokeStyle = 'rgba(196,181,253,0.55)'; ctx.lineWidth = 1.5; ctx.shadowBlur = 0;
            ctx.beginPath(); ctx.arc(cx + p.w / 2 + 6, p.y + p.h / 2, 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cd / cdMax)); ctx.stroke();
        } else {
            ctx.save(); ctx.translate(cx + p.w / 2 + 6, p.y + p.h / 2); khGlowOn(KH_MOON, 6); khMoonShape(3.6, -0.6, KH_MOON); ctx.restore();
        }
        ctx.restore();
    },
});

// Lớp phủ chạy cả khi là bản sao (vẽ sau xe) + tàng hình
(function () {
    const P = Player.prototype, draw = P.draw;
    P.draw = function () {
        const me = khIsMe(this);
        if (!me || this.hp <= 0) return draw.apply(this, arguments);
        const st = this.khStealthT > 0;
        khDrawImages(this);
        if (typeof khDrawAct === 'function') khDrawAct(this);
        // Biến mất / tàng hình (đòn chém lướt, Tuyệt Kỹ): chỉ còn gợn nước
        if (this.khVanishT > 0) { if (typeof khDrawVanish === 'function') khDrawVanish(this); return; }
        if (st) { ctx.save(); ctx.globalAlpha = 0.2; }
        try { draw.apply(this, arguments); } finally { if (st) ctx.restore(); }
        if (this.khSave) khDrawCopyOverlay(this);
        if (this.khFx > 0) khDrawBreak(khCx(this), this.y + this.h / 2, this.khFx / 30, this.khFxKind, (this.khTick || 0) % 50);
    };
})();

// HUD cường hoá ở nút Bắn: dạng hoa kế tiếp + tiến độ giữ
function khEmpowerState(p) {
    const next = p.khBloomT > 0 ? 2 : (p.khStage || 0), need = khHoldNeed(p), h = p.khHoldUsed ? 0 : (p.khHoldT || 0);
    if (h > 6 && khCopyReady(p)) return { pct: Math.min(1, h / need), ready: h >= need, label: 'TRĂNG TRONG NƯỚC', color: KH_WATER, idle: true, btnIcon: '🌙' };
    if (p.khKhaiT > 0) return { pct: 1, ready: true, label: KH_KHAI_NAMES[p.khKhaiStep || 0], color: KH_MOON, idle: true, btnIcon: '⚔' };
    if (khBr(p, 3) === 'a' && !p.khSave) {
        const n = p.khCbN || 0, st = p.khCbStep || 0;
        if (n >= 3) return { pct: 1, ready: true, label: 'VẠN HOA NỞ', color: KH_PINK, idle: true, btnIcon: '🌸' };
        return { pct: (st + 1) / 3, ready: st === 2, label: KHC_NAMES[st], color: st === 2 ? KH_MOON : KH_SILVER, idle: true, btnIcon: ['🗡', '🪞', '🌙'][st], segments: 3, lit: st + 1 };
    }
    return { pct: (next + 1) / 5, ready: next === 4, label: KH_FORMS[next], color: next === 4 ? KH_MOON : KH_PINK, idle: true, btnIcon: KH_FORM_ICON[next], segments: 5, lit: next + 1 };
}
window.addEventListener('load', () => { if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('kinh_hoa', khEmpowerState); });
