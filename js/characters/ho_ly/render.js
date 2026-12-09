// ==========================================
// HỒ LY (ho_ly) — Hình ảnh: xe hồ ly (dạng Người / dạng Cáo), lửa cáo lam-tím, cánh hoa hồng,
// thanh MÊ HỒN trên đầu địch, vòng giữ Bắn, cảnh báo quất đuôi, vệt lửa, đạn.
// CHỈ ĐỌC state (không sửa trường mô phỏng).
// ==========================================
function hlR(seed, i) { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); }

// Ngọn lửa cáo (kitsunebi) tại (x,y), kích thước s, lưỡi lửa hướng theo góc ang (mặc định lên trên)
function hlFlame(x, y, s, t, seed, ang, a) {
    a = a === undefined ? 1 : a;
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((ang === undefined ? -Math.PI / 2 : ang) + Math.PI / 2);
    ctx.globalAlpha *= a;
    ctx.globalCompositeOperation = 'lighter';
    // quầng
    const g0 = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.2);
    g0.addColorStop(0, 'rgba(167,139,250,0.55)'); g0.addColorStop(0.45, 'rgba(99,102,241,0.18)'); g0.addColorStop(1, 'rgba(76,29,149,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, 0, s * 2.2, 0, Math.PI * 2); ctx.fill();
    // thân lửa (giọt nước, lưỡi lửa uốn lượn)
    const fl = Math.sin(t * 9 + seed * 3) * 0.18, fl2 = Math.sin(t * 13 + seed * 7) * 0.12;
    const h = s * (2.1 + fl);
    const g = ctx.createLinearGradient(0, s, 0, -h);
    g.addColorStop(0, 'rgba(129,140,248,0.95)'); g.addColorStop(0.45, 'rgba(167,139,250,0.85)'); g.addColorStop(1, 'rgba(192,132,252,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(s * 1.15, s * 0.8, s * (1.0 + fl2), -s * 0.4, s * (0.25 + fl), -h);
    ctx.bezierCurveTo(-s * 0.1, -h * 0.55, -s * (1.05 - fl2), -s * 0.3, -s * 1.1, s * 0.4);
    ctx.quadraticCurveTo(-s * 0.9, s * 1.05, 0, s);
    ctx.fill();
    // lõi trắng-lam
    const g2 = ctx.createRadialGradient(0, s * 0.15, 0, 0, s * 0.15, s * 0.8);
    g2.addColorStop(0, 'rgba(255,255,255,0.95)'); g2.addColorStop(0.5, 'rgba(125,211,252,0.8)'); g2.addColorStop(1, 'rgba(129,140,248,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
// Cánh hoa hồng
function hlPetal(x, y, s, rot, a, col) {
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.globalAlpha *= a;
    ctx.fillStyle = col || HL_C.petal;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(0, -s * 0.25, s * 0.18, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
function hlHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
    ctx.closePath();
}

// ---------- Đạn ----------
function hlDrawBullet(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = (typeof Date !== 'undefined' ? Date.now() : 0) / 1000;
    const ang = Math.atan2(b.vy || 0, b.vx || 0), back = ang + Math.PI;
    if (b.hlK === 'arrow') { // HỒ MỊ TIỄN: mũi tên lửa cáo hồng-tím, cánh hoa bay sau
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = HL_C.rose; ctx.shadowBlur = 16;
        const g = ctx.createLinearGradient(-30, 0, 14, 0);
        g.addColorStop(0, 'rgba(244,114,182,0)'); g.addColorStop(0.5, 'rgba(167,139,250,0.85)'); g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(2, -5); ctx.lineTo(-28, -1.6); ctx.lineTo(-28, 1.6); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = HL_C.rose; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-26, -6); ctx.lineTo(-22, 0); ctx.lineTo(-26, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        for (let i = 0; i < 4; i++) {
            const d = 12 + i * 9 + (t * 60 % 9);
            hlPetal(cx + Math.cos(back) * d + Math.sin(t * 7 + i) * 4, cy + Math.sin(back) * d, 2.6, t * 5 + i, 0.75 - i * 0.15);
        }
        return;
    }
    if (b.hlK === 'fire') { hlFlame(cx, cy, b.hlUlt ? 6.5 : 5.5, t, b.x * 0.1, back, 1); return; }
    if (b.hlK === 'ember') { hlFlame(cx, cy, 3, t, b.x * 0.1, back, 0.9); return; }
    // HỒ HỎA CHÂU: cầu lửa nhỏ + đuôi
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const L = 16, tx = cx + Math.cos(back) * L, ty = cy + Math.sin(back) * L;
    const g = ctx.createLinearGradient(cx, cy, tx, ty);
    g.addColorStop(0, 'rgba(167,139,250,0.8)'); g.addColorStop(1, 'rgba(99,102,241,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.restore();
    hlFlame(cx, cy, 3.6, t, b.x * 0.07, back, 1);
}

// ---------- Vệt lửa cáo (Evo 2) ----------
function hlDrawTrail(f) {
    const k = f.life / f.maxLife, t = (f.maxLife - f.life) / 60;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, f.y - 10, 0, f.y + 10);
    g.addColorStop(0, 'rgba(129,140,248,0)'); g.addColorStop(0.5, `rgba(129,140,248,${0.35 * k})`); g.addColorStop(1, 'rgba(129,140,248,0)');
    ctx.fillStyle = g; ctx.fillRect(f.x0 - 6, f.y - 10, f.x1 - f.x0 + 12, 20);
    const n = Math.max(3, Math.round((f.x1 - f.x0) / 14));
    for (let i = 0; i <= n; i++) {
        const x = f.x0 + (f.x1 - f.x0) * i / n;
        hlFlame(x, f.y + 4, 3.2 + 1.3 * hlR(f.x0, i), t, i, -Math.PI / 2, k * (0.6 + 0.4 * Math.sin(t * 8 + i)));
    }
    ctx.restore();
}

// ---------- Xe (registerTankArt) ----------
function hlArtTail(ang, len, wid, t, i, tipA) {
    // Đuôi cáo bông xù: gốc ở (0, 7), uốn cong theo góc ang
    ctx.save();
    ctx.translate(0, 7);
    ctx.rotate(ang);
    const sway = Math.sin(t * 2.6 + i * 1.3) * 0.25;
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, '#312e81'); g.addColorStop(0.55, '#6d28d9'); g.addColorStop(1, '#c4b5fd');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wid * 0.35, 0);
    ctx.bezierCurveTo(-wid * 1.1, len * 0.35, -wid * (0.6 - sway * 2), len * 0.8, sway * len * 0.6, len);
    ctx.bezierCurveTo(wid * (0.9 + sway * 2), len * 0.75, wid * 1.1, len * 0.3, wid * 0.35, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(196,181,253,0.55)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
    // lửa đầu đuôi
    const tipX = Math.sin(ang) * -len + Math.cos(ang) * sway * len * 0.6, tipY = 7 + Math.cos(ang) * len + Math.sin(ang) * sway * len * 0.6;
    hlFlame(tipX, tipY, wid * 0.45, t, i * 2.1, ang + Math.PI / 2, tipA);
}
function hlArtHuman(p, k) {
    const t = k.t, tails = Math.min(5, 1 + (k.evo1 ? 2 : 0) + (k.full ? 2 : 0));
    // đuôi xoè phía sau
    for (let i = 0; i < tails; i++) {
        const spread = tails === 1 ? 0 : (i / (tails - 1) - 0.5) * 1.5;
        hlArtTail(spread + Math.sin(t * 1.7 + i) * 0.08, 8.5 - Math.abs(spread) * 1.4, 4.6, t, i, 0.75);
    }
    // thân: khiên lục giác bo tròn, kim loại chàm
    ctx.fillStyle = TA.metal(-10, 10, '#13112e', '#3730a3');
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(9, -5); ctx.lineTo(10, 5); ctx.lineTo(5, 11); ctx.lineTo(-5, 11); ctx.lineTo(-10, 5); ctx.lineTo(-9, -5); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.3; TA.glow(k.team, 7); ctx.stroke(); ctx.restore();
    // vân lửa trên giáp
    ctx.strokeStyle = 'rgba(167,139,250,0.55)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-6, 7); ctx.quadraticCurveTo(-3, 2, -6, -2); ctx.moveTo(6, 7); ctx.quadraticCurveTo(3, 2, 6, -2); ctx.stroke();
    // tai cáo
    [-1, 1].forEach(s => {
        ctx.fillStyle = TA.vgrad(-16, -6, '#c4b5fd', '#312e81');
        ctx.beginPath(); ctx.moveTo(s * 3, -9); ctx.lineTo(s * 9.5, -15.5); ctx.lineTo(s * 9.5, -5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(244,114,182,0.75)';
        ctx.beginPath(); ctx.moveTo(s * 5, -9); ctx.lineTo(s * 8.6, -13); ctx.lineTo(s * 8.6, -7.2); ctx.closePath(); ctx.fill();
    });
    // mõm cáo làm nòng (sáng khi vừa bắn)
    const mz = (p.hlMuzzle || 0) > 0;
    ctx.fillStyle = TA.vgrad(-16, -6, '#e0e7ff', '#4338ca');
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4, -8); ctx.lineTo(0, -6); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill();
    if (mz) hlFlame(0, -15, 2.8, t, 1, -Math.PI / 2, 1);
    ctx.fillStyle = k.team; ctx.beginPath(); ctx.arc(0, -15, 1.3, 0, Math.PI * 2); ctx.fill();
    // mắt xếch
    ctx.strokeStyle = k.team; ctx.lineWidth = 1.6; TA.glow(k.team, 6);
    ctx.beginPath(); ctx.moveTo(-6.5, -6.5); ctx.lineTo(-2.6, -4.6); ctx.moveTo(6.5, -6.5); ctx.lineTo(2.6, -4.6); ctx.stroke(); TA.noGlow();
    // ấn lửa cáo giữa trán
    hlFlame(0, 1, 2.4, t, 0.5, -Math.PI / 2, 0.95);
}
function hlArtFox(p, k) {
    const t = k.t, run = Math.sin(t * 14) * (Math.abs(p._vx || 0) > 0.3 ? 1 : 0.25);
    // đuôi lửa lớn uốn sang bên
    const nT = Math.min(5, 1 + (k.evo1 ? 2 : 0) + (k.full ? 2 : 0));
    for (let i = 0; i < nT; i++) {
        const sp = nT === 1 ? 0.35 : (i / (nT - 1) - 0.5) * 1.6;
        hlArtTail(sp + Math.sin(t * 3 + i) * 0.15, 9.5 - Math.abs(sp), 5.4, t, i + 3, 1);
    }
    // 4 chân
    ctx.fillStyle = '#1e1b4b';
    [[-7, -5, run], [7, -5, -run], [-6.5, 6, -run], [6.5, 6, run]].forEach(([x, y, r]) => {
        ctx.save(); ctx.translate(x, y + r * 1.2);
        TA.rr(-1.8, -2.5, 3.6, 5, 1.5); ctx.fill();
        ctx.fillStyle = k.team; ctx.fillRect(-1.8, 1.6, 3.6, 0.9); ctx.fillStyle = '#1e1b4b';
        ctx.restore();
    });
    // thân thon dài
    const g = ctx.createLinearGradient(-8, 0, 8, 0);
    g.addColorStop(0, '#2e1065'); g.addColorStop(0.5, '#7c3aed'); g.addColorStop(1, '#2e1065');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 1.5, 6.8, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.1; TA.glow(k.team, 6); ctx.stroke(); ctx.restore();
    // bờm lửa sống lưng
    for (let i = 0; i < 3; i++) hlFlame(0, 6 - i * 4.5, 1.8, t, i + 9, Math.PI / 2, 0.7);
    // đầu cáo
    ctx.fillStyle = TA.vgrad(-16, -6, '#ddd6fe', '#4c1d95');
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(5.5, -9); ctx.lineTo(4.5, -5.5); ctx.lineTo(-4.5, -5.5); ctx.lineTo(-5.5, -9); ctx.closePath(); ctx.fill();
    [-1, 1].forEach(s => {
        ctx.fillStyle = '#a78bfa';
        ctx.beginPath(); ctx.moveTo(s * 2.5, -9.5); ctx.lineTo(s * 7.5, -15.5); ctx.lineTo(s * 6.5, -7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(244,114,182,0.85)';
        ctx.beginPath(); ctx.moveTo(s * 3.8, -9.5); ctx.lineTo(s * 6.6, -13.2); ctx.lineTo(s * 6, -8.5); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; TA.glow(k.team, 8);
    ctx.beginPath(); ctx.moveTo(-3.6, -9.6); ctx.lineTo(-1.4, -8.6); ctx.moveTo(3.6, -9.6); ctx.lineTo(1.4, -8.6); ctx.stroke(); TA.noGlow();
    ctx.fillStyle = k.team; ctx.beginPath(); ctx.arc(0, -15.4, 1.1, 0, Math.PI * 2); ctx.fill();
}
registerTankArt('ho_ly', (p, k) => {
    if (hlIsFox(p)) hlArtFox(p, k); else hlArtHuman(p, k);
});

// ---------- Vẽ thêm trên sân ----------
Object.assign(CharHooks.registry.ho_ly, {
    draw() {
        const p = this, e = hlEnemy(p), t = (p.hlTick || 0) / 60, cx = hlCx(p), cy = hlCy(p);
        ctx.save();
        // 1) Bóng lướt Phi Hồ
        if (p.hlTrail && p.hlTrail.length) {
            p.hlTrail.forEach((x, i) => {
                const a = 0.4 * (i + 1) / (p.hlTrail.length + 1);
                ctx.globalAlpha = a;
                ctx.fillStyle = i % 2 ? HL_C.violet : HL_C.indigo;
                ctx.beginPath(); ctx.ellipse(x + p.w / 2, cy, p.w * 0.42, p.h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
        }
        // bất tử Phi Hồ: vòng mờ
        if (p.hlInvT > 0) hlRing(cx, cy, p.w * 0.75, `rgba(196,181,253,${0.4 + 0.4 * p.hlInvT / HL.INV})`, 2);
        // 2) Lửa Hồ Ly
        for (const f of p.hlFires || []) {
            if (f.st === 0) {
                const [x, y] = hlFirePos(p, f);
                const late = f.t > HL.LIFE - 30 ? 0.5 + 0.5 * Math.sin(f.t * 0.8) : 1;
                hlFlame(x, y, 3.8, t, f.a, -Math.PI / 2, late);
            } else if (f.st === 1 && e) {
                const k = f.t / HL.AIM, ex = hlCx(e), ey = hlCy(e);
                // tia ngắm mảnh cảnh báo
                ctx.save();
                ctx.strokeStyle = `rgba(196,181,253,${0.25 + 0.55 * k})`; ctx.lineWidth = 0.8 + k;
                ctx.setLineDash([4, 5]); ctx.lineDashOffset = -f.t * 1.5;
                ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
                ctx.setLineDash([]);
                ctx.strokeStyle = `rgba(244,114,182,${0.5 * k})`; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(ex, ey, 14 - 6 * k, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
                hlFlame(f.x, f.y, 4.6 + 1.2 * k, t, f.a, Math.atan2(f.y - ey, f.x - ex), 1);
            }
        }
        // 3) Vòng giữ Bắn: 0.25s = Phi Hồ, 1s = Hồ Biến (Evo 3)
        if (p.hlHoldT > 4 && !(p.hlUltFox > 0)) {
            const H = p.hlHoldT, r = p.w * 0.85;
            const evo3 = hlHas(p, 3), full = evo3 ? HL.FORM : HL.HOLD_MAX;
            const k = Math.min(1, H / full), ok = H >= HL.TAP;
            ctx.lineWidth = 2.4; ctx.shadowBlur = 8;
            ctx.strokeStyle = 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            const col = H >= HL.FORM && evo3 ? HL_C.rose : (ok ? (p.hlCd > 0 ? '#64748b' : HL_C.violet) : '#cbd5e1');
            ctx.strokeStyle = col; ctx.shadowColor = col;
            ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
            // vạch mốc 0.25s
            const m = -Math.PI / 2 + Math.PI * 2 * HL.TAP / full;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(m) * (r - 4), cy + Math.sin(m) * (r - 4)); ctx.lineTo(cx + Math.cos(m) * (r + 4), cy + Math.sin(m) * (r + 4)); ctx.stroke();
            ctx.shadowBlur = 0;
            if (ok) {
                ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
                ctx.fillText(evo3 && H > HL.TAP + 10 ? (p.hlFox ? '→ NGƯỜI' : '→ CÁO') : 'PHI HỒ', cx, p.id === 1 ? p.y + p.h + 22 : p.y - 14);
            }
        }
        // 4) Cảnh báo quất đuôi (cả 2 bên đều thấy)
        const a = p.hlAct;
        if (a && a.k === 'whip' && a.t <= a.warn + HL.W_OUT) {
            const k = Math.min(1, a.t / a.warn), col = a.pow || a.ult ? '244,114,182' : '167,139,250';
            ctx.fillStyle = `rgba(${col},${0.1 + 0.18 * k})`;
            ctx.beginPath(); ctx.arc(a.x, a.sy, a.r, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = `rgba(${col},${0.55 + 0.4 * k})`; ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]); ctx.lineDashOffset = -a.t;
            ctx.beginPath(); ctx.arc(a.x, a.sy, a.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(255,255,255,${0.6 * k})`;
            ctx.beginPath(); ctx.arc(a.x, a.sy, a.r * (1 - k) + 4, 0, Math.PI * 2); ctx.stroke();
            // đường lao
            ctx.strokeStyle = `rgba(${col},0.35)`; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x0, a.y0 + p.h / 2); ctx.lineTo(a.x, a.sy); ctx.stroke();
        }
        // 5) Hiệu ứng biến hình: xoáy cánh hoa + lửa
        if (p.hlFormFx > 0) {
            const q = 1 - p.hlFormFx / 34;
            ctx.globalCompositeOperation = 'lighter';
            hlRing(cx, cy, p.w * (0.5 + q * 1.3), `rgba(196,181,253,${1 - q})`, 3 * (1 - q) + 1);
            for (let i = 0; i < 10; i++) {
                const ang = i * Math.PI / 5 + q * 5, r = p.w * (0.4 + q * 1.1);
                if (i % 2) hlPetal(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3, ang + q * 8, 1 - q);
                else hlFlame(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 2.8, t, i, ang, 1 - q);
            }
            if (q < 0.3) { ctx.fillStyle = `rgba(237,233,254,${0.6 * (1 - q / 0.3)})`; ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.8, 0, Math.PI * 2); ctx.fill(); }
            ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
    },
    drawUI() {
        const p = this, e = hlEnemy(p);
        if (p.hp <= 0) return;
        // Thanh hồi Phi Hồ
        if (typeof hudExtraBar === 'function') {
            const cdm = hlCdMax(p), cd = p.hlCd || 0;
            hudExtraBar(p, 0, 1 - cd / cdm, cd > 0 ? '#64748b' : HL_C.violet, { h: 2.5 });
        }
        if (!e || e.hp <= 0) return;
        const t = (p.hlTick || 0) / 60;
        // MÊ HỒN trên đầu địch (phía trước xe địch, hướng về Hồ Ly)
        const v = e.hlCharm || 0, lead = e.hlLeadT > 0, imm = e.hlImm > 0 && !lead;
        if ((v > 0 || lead || imm) && typeof hudExtraBar === 'function' && typeof hudNearD === 'function') {
            const d = hudNearD(e, 7, 4), hot = v >= 70;
            const col = lead ? HL_C.rose : (imm ? '#64748b' : (hot ? (Math.sin(t * 14) > 0 ? HL_C.rose : HL_C.violet) : HL_C.violet));
            hudExtraBar(e, 0, lead ? e.hlLeadT / Math.max(1, hlLeadT(p)) : (imm ? 1 - e.hlImm / (HL.IMM + hlLeadT(p)) : v / 100), col, { d, h: 4, w: 46, marks: [0.5] });
            if (typeof hudFrame === 'function') {
                const F = hudFrame(e), bx = -23 - 7;
                ctx.save();
                ctx.fillStyle = lead ? HL_C.rose : HL_C.petal; ctx.shadowColor = HL_C.rose; ctx.shadowBlur = (e.hlCharmFx || 0) > 0 || lead ? 10 : 4;
                const s = 3.2 * (1 + 0.25 * ((e.hlCharmFx || 0) / 12));
                hlHeart(F.X(bx), F.Y(d + 2), s); ctx.fill();
                ctx.shadowBlur = 0;
                ctx.font = "700 8px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(4,8,18,0.9)';
                const label = lead ? 'MÊ HỒN DẪN' : (imm ? 'MIỄN' : Math.round(v) + '%');
                const tx = F.X(23 + 16), ty = F.Y(d + 2);
                ctx.translate(tx, ty); if (F.flip) ctx.rotate(Math.PI);
                ctx.strokeText(label, 0, 0); ctx.fillStyle = col; ctx.fillText(label, 0, 0);
                ctx.restore();
            }
        }
        // MÊ HỒN DẪN: sợi tơ lửa nối địch về Hồ Ly + tim xoay
        if (lead) {
            const ex = hlCx(e), ey = hlCy(e), px = hlCx(p), py = hlCy(p);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(244,114,182,0.45)'; ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let i = 0; i <= 20; i++) {
                const q = i / 20, x = ex + (px - ex) * q + Math.sin(q * 12 + t * 8) * 6 * Math.sin(q * Math.PI), y = ey + (py - ey) * q;
                if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
            }
            ctx.stroke();
            for (let i = 0; i < 3; i++) {
                const q = ((t * 0.9 + i / 3) % 1);
                ctx.fillStyle = `rgba(249,168,212,${0.9 * (1 - q)})`;
                hlHeart(ex + (px - ex) * q, ey + (py - ey) * q, 3); ctx.fill();
            }
            for (let i = 0; i < 4; i++) {
                const ang = t * 3 + i * Math.PI / 2;
                ctx.fillStyle = HL_C.rose;
                hlHeart(ex + Math.cos(ang) * e.w * 0.85, ey + Math.sin(ang) * e.h * 0.6, 3.6); ctx.fill();
            }
            ctx.restore();
        }
    },
});
function hlRing(x, y, r, col, lw) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

// HUD nút Bắn: Evo 3 -> bộ đếm 3 đòn (đòn thứ 4 cường hoá); thường -> hồi Phi Hồ + số lửa
function hlEmpowerState(p) {
    const fires = hlOrbitCount(p), mx = hlFireMax(p);
    if (hlHas(p, 3)) {
        const n = Math.min(3, p.hlHits || 0), fox = hlIsFox(p);
        return { pct: n / 3, ready: n >= 3, label: n >= 3 ? (fox ? 'CỬU VĨ TOÀN' : 'HỒ MỊ TIỄN') : `ĐÒN ${n}/3`, color: n >= 3 ? HL_C.rose : HL_C.violet,
            segments: 3, lit: n, btnIcon: fox ? '🦊' : '🔥', pips: fires, pipMax: mx, pipColor: HL_C.indigo };
    }
    const cd = p.hlCd || 0, cdm = hlCdMax(p);
    return { pct: 1 - cd / cdm, ready: cd <= 0, label: 'PHI HỒ', color: cd > 0 ? '#64748b' : HL_C.violet, idle: true, btnIcon: '🔥', pips: fires, pipMax: mx, pipColor: HL_C.indigo };
}
window.addEventListener('load', () => {
    if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('ho_ly', hlEmpowerState);
    if (typeof registerFireStyle === 'function') registerFireStyle('ho_ly', { style: 'magic', color: HL_C.violet, muzzles: [[0, -16]] });
    if (typeof TANK_LOCOMOTION !== 'undefined') TANK_LOCOMOTION.ho_ly = 'hover';
});
