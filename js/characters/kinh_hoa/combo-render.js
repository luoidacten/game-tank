// ==========================================
// KÍNH HOA — hình ảnh chém lướt (Evo 3A), ảnh chém KhBlade, Kính Tâm, kiếm khí KHAI. Chỉ ĐỌC state.
// ==========================================
function khGhostTank(x, y, w, h, id, alpha, tint, weapon) {
    const fake = { x: x - w / 2, y: y - h / 2, w, h, id, weapon: weapon || 'kinh_hoa', hp: 1, upgrades: [], hasUpgrade: () => false };
    ctx.save(); ctx.globalAlpha *= alpha;
    try { if (typeof TANK_ART !== 'undefined' && TANK_ART[fake.weapon]) drawTankArt(fake, null); else { ctx.fillStyle = tint; ctx.fillRect(fake.x, fake.y, w, h); } } catch (e) { }
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= alpha * 0.9; ctx.strokeStyle = tint; ctx.lineWidth = 1.3; khGlowOn(tint, 10);
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.72, h * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// Dấu cảnh báo điểm chém: vòng co lại + chữ thập + kiếm gương nhỏ
function khWarnMark(x, y, r, k, col) {
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col; khGlowOn(col, 10);
    ctx.globalAlpha *= 0.35 + 0.55 * k; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha *= 0.25; ctx.beginPath(); ctx.arc(x, y, r * k, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 4); ctx.lineWidth = 1.4;
    const s = r * 0.55;
    ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
    ctx.restore();
}
const KH_BLADE_TINT = { img: KH_SILVER, twin: KH_WATER, clone: KH_PINK, ult: KH_MOON };
function khDrawBlade(b) {
    const col = KH_BLADE_TINT[b.kind] || KH_SILVER, own = b.team === 1 ? p1 : p2;
    const w = own ? own.w : 28, h = own ? own.h : 28;
    let a = b.kind === 'ult' ? 0.5 : 0.6;
    if (b.ph === 'wait') a *= Math.min(1, b.t / 8);
    if (b.ph === 'fade') a *= Math.max(0, 1 - b.t / 14);
    // đường bay + điểm chém (cảnh báo cho địch)
    if ((b.ph === 'warn' || b.ph === 'go') && b.st < 3) {
        const k = b.ph === 'warn' ? Math.min(1, b.t / b.W) : 1;
        ctx.save(); ctx.globalAlpha *= 0.45; ctx.strokeStyle = col; ctx.setLineDash([3, 5]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(b.sx, b.sy); ctx.quadraticCurveTo(b.qx, b.qy, b.tx, b.ty); ctx.stroke(); ctx.restore();
        khWarnMark(b.tx, b.ty, 24, k, b.kind === 'clone' || b.kind === 'ult' ? '#fb7185' : col);
    }
    const hidden = b.ph === 'warn' && b.st === 2; // đòn sau lưng: ảnh đã biến mất
    if (!hidden) {
        khGhostTank(b.x, b.y, w, h, b.team, a, col);
        // kiếm gương trên tay ảnh
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate((b.ph === 'go' ? 0.6 : -0.4) * b.side + (b.team === 1 ? 0 : Math.PI));
        ctx.globalAlpha *= a + 0.2; khDrawMirrorBladeSmall(col); ctx.restore();
    } else {
        ctx.save(); ctx.globalAlpha *= 0.6; khGlowOn(KH_MOON, 10); ctx.fillStyle = KH_MOON;
        ctx.translate(b.sx, b.sy); khMoonShape(9, b.team === 1 ? -Math.PI / 2 : Math.PI / 2, KH_MOON); ctx.restore();
    }
}
function khDrawMirrorBladeSmall(col) {
    const g = ctx.createLinearGradient(-2, 0, 2, 0); g.addColorStop(0, '#94a3b8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, col);
    ctx.fillStyle = g; khGlowOn(col, 8);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2.4, -20); ctx.quadraticCurveTo(0, -27, -2.4, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = KH_PINK; ctx.fillRect(-4, -1, 8, 2);
}
function khDrawCore(c) {
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, t = c.t, k = c.maxHp > 0 ? c.hp / c.maxHp : 0;
    ctx.save();
    khGlowOn(c.hitFx > 0 ? '#ffffff' : KH_WATER, 18);
    // gương tròn xoay + 6 cánh sen
    ctx.translate(cx, cy);
    ctx.save(); ctx.rotate(t * 0.03);
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.translate(0, -15); khPetal(10, 4, i % 2 ? '#fbcfe8' : KH_PINK); ctx.restore(); }
    ctx.restore();
    const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 15); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, KH_WATER); g.addColorStop(1, '#4c1d95');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = KH_SILVER; ctx.lineWidth = 2; ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1;
    const cracks = Math.round((1 - k) * 8);
    for (let i = 0; i < cracks; i++) { const a = i * 2.39; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 7 + 2, Math.sin(a) * 7); ctx.lineTo(Math.cos(a + 0.3) * 14, Math.sin(a + 0.3) * 14); ctx.stroke(); }
    ctx.restore();
    // thanh máu + chữ
    ctx.save();
    ctx.fillStyle = 'rgba(2,6,23,0.75)'; ctx.fillRect(cx - 22, c.y - 9, 44, 5);
    ctx.fillStyle = TA.metal(cx - 22, cx + 22, KH_WATER, '#ffffff'); ctx.fillRect(cx - 22, c.y - 9, 44 * k, 5);
    ctx.font = 'bold 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ecfeff';
    ctx.fillText('KÍNH TÂM', cx, c.y + c.h + 10);
    ctx.restore();
}

// ---------- Cảnh báo / hình ảnh của đòn chém lướt (vẽ trước xe) ----------
function khDrawAct(p) {
    const a = p.khAct, e = khEnemy(p);
    if (!a || !e) return;
    const col = a.khai ? KH_MOON : '#fb7185';
    if (a.k === 'dash') {
        const W = a.w1, k = Math.min(1, a.t / W);
        if (a.t <= W) {
            ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha *= 0.3 + 0.5 * k; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(a.x0, p.y + p.h / 2); ctx.lineTo(a.x, a.sy); ctx.stroke(); ctx.restore();
            if (a.circ) khWarnMark(a.x, a.sy, a.r, k, col);
            else {
                const hw = (a.hw || 22) + e.w / 2;
                ctx.save(); ctx.globalAlpha *= 0.15 + 0.3 * k; ctx.fillStyle = col; ctx.fillRect(a.x - hw, a.sy - 26, hw * 2, 52);
                ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 2.5); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(a.x - hw, a.sy - 26, hw * 2, 52); ctx.restore();
            }
        } else if (a.t <= W + KHC.OUT + KHC.HOLD) {
            // vệt lướt
            ctx.save(); ctx.globalAlpha *= 0.5; khGlowOn(KH_SILVER, 14);
            const g = ctx.createLinearGradient(0, a.y0 + p.h / 2, 0, p.y + p.h / 2); g.addColorStop(0, 'rgba(226,232,240,0)'); g.addColorStop(1, 'rgba(255,255,255,0.8)');
            ctx.strokeStyle = g; ctx.lineWidth = p.w * 0.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(a.x0, a.y0 + p.h / 2); ctx.lineTo(khCx(p), p.y + p.h / 2); ctx.stroke(); ctx.restore();
        }
    } else if (a.k === 'bloom') {
        const A = KHC.BLOOM_A, S = KHC.STEALTH, BW = KHC.BW;
        if (a.t >= A + S && a.t <= A + S + BW) {
            const k = (a.t - A - S) / BW, hw = KHC_BIG_HW + e.w / 2, y0 = Math.min(p.y + p.h / 2, a.sy) - 26, y1 = Math.max(p.y + p.h / 2, a.sy) + 26;
            ctx.save(); ctx.globalAlpha *= 0.12 + 0.3 * k; ctx.fillStyle = '#fb7185'; ctx.fillRect(a.x - hw, y0, hw * 2, y1 - y0);
            ctx.globalAlpha = 0.5 + 0.5 * k; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2; khGlowOn('#fb7185', 12); ctx.strokeRect(a.x - hw, y0, hw * 2, y1 - y0);
            ctx.font = 'bold 11px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1f2';
            ctx.fillText('MÃN KHAI NHẤT TRẢM', a.x, (y0 + y1) / 2); ctx.restore();
        }
    }
}
// Bóng mờ khi tàng hình (chỉ một vệt gợn nước)
function khDrawVanish(p) {
    const cx = khCx(p), cy = p.y + p.h / 2, t = (p.khTick || 0);
    ctx.save(); ctx.globalAlpha *= 0.35; ctx.strokeStyle = KH_WATER; ctx.lineWidth = 1;
    for (let i = 0; i < 2; i++) { const r = ((t * 0.6 + i * 10) % 20) + 6; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
}
// HUD combo (thay 5 chấm hoa khi có Evo 3A)
function khDrawComboHud(p) {
    const cx = khCx(p), y = p.id === 1 ? p.y + p.h + 7 : p.y - 7, step = p.khCbStep || 0, n = p.khCbN || 0;
    ctx.save();
    if (n >= 3) {
        ctx.translate(cx, y); ctx.rotate((p.khTick || 0) * 0.05); khGlowOn(KH_PINK, 12);
        for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 5); khPetal(6, 2.6, KH_PINK); ctx.restore(); }
        ctx.restore(); return;
    }
    for (let i = 0; i < 3; i++) {
        const x = cx + (i - 1) * 8, on = i === step;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = on ? '#ffffff' : 'rgba(148,163,184,0.4)';
        if (on) khGlowOn(KH_SILVER, 8); const s = on ? 3.2 : 2.2; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(cx + 16 + i * 5, y); ctx.fillStyle = i < n ? KH_PINK : 'rgba(148,163,184,0.3)';
        khPetal(5, 2, ctx.fillStyle); ctx.restore();
    }
    ctx.restore();
}

// ---------- Hiệu ứng nhát chém / chém tròn ----------
window.addEventListener('load', () => {
    if (typeof EvoBodyKit === 'undefined') return;
    EvoBodyKit.effects.khSlash = {
        draw(f) {
            const k = 1 - f.life / f.maxLife, r = f.r * (0.6 + 0.6 * k);
            ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot + (f.seed % 7) * 0.2 - 0.6);
            ctx.globalAlpha *= 1 - k; khGlowOn(f.big ? KH_PINK : KH_SILVER, 20);
            const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(196,181,253,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.7, r, 0); ctx.quadraticCurveTo(0, -r * 0.35, -r, 0); ctx.fill();
            if (f.big) {
                ctx.strokeStyle = KH_PINK; ctx.lineWidth = 2;
                for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-r * (1 - i * 0.2), i * 6); ctx.quadraticCurveTo(0, -r * 0.6 + i * 6, r * (1 - i * 0.2), i * 6); ctx.stroke(); }
                for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4 + k * 2); ctx.translate(0, -r * 0.8 * k); khPetal(8, 3, KH_PINK); ctx.restore(); }
            }
            ctx.restore();
        },
    };
    // Cảnh báo SAU LƯNG địch (Hồi Ảnh Trảm) — vẽ trên xe để không bị che
    EvoBodyKit.effects.khBackMark = {
        draw() { },
        over(f) {
            const k = 1 - f.life / f.maxLife, p = f.side === 1 ? p1 : p2, up = f.side === 1 ? 1 : -1;
            const y0 = Math.min(f.y, f.sy) - 20, y1 = Math.max(f.y, f.sy) + 30;
            ctx.globalAlpha = 0.18 + 0.3 * k; ctx.fillStyle = '#fb7185'; ctx.fillRect(f.x - f.hw, y0, f.hw * 2, y1 - y0);
            ctx.globalAlpha = 0.6 + 0.4 * k; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2; ctx.strokeRect(f.x - f.hw, y0, f.hw * 2, y1 - y0);
            khWarnMark(f.x, f.y, 20, k, '#fb7185');
            ctx.save(); ctx.translate(f.x, f.y); khGlowOn(KH_MOON, 14); ctx.globalAlpha = 0.5 + 0.5 * k;
            khMoonShape(12 + 5 * k, up > 0 ? Math.PI / 2 : -Math.PI / 2, KH_MOON); ctx.restore();
            ctx.globalAlpha = 0.7 + 0.3 * k; ctx.font = 'bold 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1f2';
            ctx.save(); ctx.translate(f.x, f.side === 1 ? y1 + 12 : y0 - 6); if (f.side === 1 && !(typeof PcLayout !== 'undefined' && PcLayout.on)) ctx.rotate(Math.PI); // PC 2 người: chữ xuôi
            ctx.fillText('⚠ SAU LƯNG', 0, 0); ctx.restore();
        },
    };
    EvoBodyKit.effects.khRound = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha *= 1 - k * 0.8; khGlowOn(KH_MOON, 22);
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * (1 - k) + 1;
            ctx.beginPath(); ctx.arc(0, 0, f.r * (0.7 + 0.3 * k), -Math.PI * 0.5 + k * 6, Math.PI * 1.5 + k * 6 - (1 - k) * 2); ctx.stroke();
            ctx.strokeStyle = KH_MOON; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.6, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3 + k * 4); ctx.translate(0, -f.r * (0.7 + 0.3 * k)); khMoonShape(5, 0, '#ede9fe'); ctx.restore(); }
            ctx.restore();
        },
    };
});

// ---------- Đạn kiếm khí KHAI ----------
(function () {
    const H = BulletHooks.registry.kinh_hoa, base = H.draw;
    H.draw = function (b) {
        if (b.khF !== 8 && b.khF !== 9) return base.apply(this, arguments);
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dir = b.vy > 0 ? 1 : -1, age = b.khAge || 0;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, -dir);
        if (b.khF === 8) { // KÍNH HOA TRẢM: lưỡi kiếm gương dọc, mũi trăng khuyết, vệt ảnh gương phía sau
            const L = b.h * 0.6;
            for (let i = 2; i >= 0; i--) {
                ctx.save(); ctx.translate(0, -i * 9); ctx.globalAlpha *= i ? 0.25 : 1; khGlowOn(KH_MOON, 16);
                const g = ctx.createLinearGradient(-b.w / 2, 0, b.w / 2, 0); g.addColorStop(0, '#a78bfa'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, KH_WATER);
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, L); ctx.lineTo(b.w * 0.32, -L * 0.6); ctx.lineTo(0, -L * 0.9); ctx.lineTo(-b.w * 0.32, -L * 0.6); ctx.closePath(); ctx.fill();
                ctx.restore();
            }
            ctx.save(); ctx.translate(0, b.h * 0.5); khMoonShape(6, Math.PI / 2 + Math.sin(age * 0.3) * 0.2, '#f5f3ff'); ctx.restore();
        } else { // MÃN NGUYỆT HOÀNH: trăng khuyết lớn nằm ngang + mảnh gương lấp lánh
            const W = b.w / 2;
            khGlowOn(KH_MOON, 20);
            const g = ctx.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, 'rgba(196,181,253,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(103,232,249,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(-W, -2); ctx.quadraticCurveTo(0, 18, W, -2); ctx.quadraticCurveTo(0, 6, -W, -2); ctx.fill();
            ctx.strokeStyle = KH_PINK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-W * 0.8, 0); ctx.quadraticCurveTo(0, 13, W * 0.8, 0); ctx.stroke();
            ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(236,254,255,0.85)';
            for (let i = 0; i < 6; i++) { const x = (khR(b.khAge >> 2, i) - 0.5) * W * 1.6, y = -4 - khR(i, 3) * 8; ctx.fillRect(x, y, 2, 2); }
        }
        ctx.restore();
    };
})();
