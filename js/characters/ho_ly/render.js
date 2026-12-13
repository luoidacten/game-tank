// ==========================================
// HỒ LY (ho_ly) — Hình ảnh: xe hồ ly (dạng Người / dạng Cáo), lửa cáo lam-tím, cánh hoa hồng,
// thanh MÊ HỒN trên đầu địch, vòng giữ Bắn, cảnh báo quất đuôi, vệt lửa, đạn.
// CHỈ ĐỌC state (không sửa trường mô phỏng).
// ==========================================
function hlyR(seed, i) { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); }

// Ngọn lửa cáo (kitsunebi) tại (x,y), kích thước s, lưỡi lửa hướng theo góc ang (mặc định lên trên)
function hlyFlame(x, y, s, t, seed, ang, a) {
    a = a === undefined ? 1 : a;
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((ang === undefined ? -Math.PI / 2 : ang) + Math.PI / 2);
    ctx.globalAlpha *= a;
    // quầng lam-tím
    ctx.globalCompositeOperation = 'lighter';
    const g0 = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.3);
    g0.addColorStop(0, 'rgba(129,140,248,0.45)'); g0.addColorStop(0.5, 'rgba(124,58,237,0.16)'); g0.addColorStop(1, 'rgba(76,29,149,0)');
    ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(0, 0, s * 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // thân lửa ngoài (tím) — giọt nước, lưỡi lửa uốn lượn
    const fl = Math.sin(t * 9 + seed * 3) * 0.2, fl2 = Math.sin(t * 13 + seed * 7) * 0.14;
    const h = s * (2.2 + fl);
    const body = (k, c0, c1) => {
        const g = ctx.createLinearGradient(0, s * k, 0, -h * k);
        g.addColorStop(0, c0); g.addColorStop(1, c1);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, s * k);
        ctx.bezierCurveTo(s * 1.15 * k, s * 0.8 * k, s * (1.0 + fl2) * k, -s * 0.4 * k, s * (0.3 + fl) * k, -h * k);
        ctx.bezierCurveTo(-s * 0.1 * k, -h * 0.55 * k, -s * (1.05 - fl2) * k, -s * 0.3 * k, -s * 1.1 * k, s * 0.4 * k);
        ctx.quadraticCurveTo(-s * 0.9 * k, s * 1.05 * k, 0, s * k);
        ctx.fill();
    };
    body(1, 'rgba(99,102,241,0.95)', 'rgba(168,85,247,0)');
    body(0.68, 'rgba(96,165,250,0.95)', 'rgba(167,139,250,0.2)');
    // lõi sáng nhỏ
    const g2 = ctx.createRadialGradient(0, s * 0.25, 0, 0, s * 0.25, s * 0.5);
    g2.addColorStop(0, 'rgba(236,240,255,0.95)'); g2.addColorStop(1, 'rgba(125,211,252,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, s * 0.25, s * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
// Cánh hoa hồng
function hlyPetal(x, y, s, rot, a, col) {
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
function hlyHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
    ctx.closePath();
}

// ---------- Đạn ----------
function hlyDrawBullet(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = (typeof Date !== 'undefined' ? Date.now() : 0) / 1000;
    const ang = Math.atan2(b.vy || 0, b.vx || 0), back = ang + Math.PI;
    if (b.hlyK === 'arrow') { // HỒ MỊ TIỄN: mũi tên lửa cáo hồng-tím, cánh hoa bay sau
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
            hlyPetal(cx + Math.cos(back) * d + Math.sin(t * 7 + i) * 4, cy + Math.sin(back) * d, 2.6, t * 5 + i, 0.75 - i * 0.15);
        }
        return;
    }
    if (b.hlyK === 'fire') { hlyFlame(cx, cy, b.hlyUlt ? 6.5 : 5.5, t, b.x * 0.1, back, 1); return; }
    if (b.hlyK === 'ember') { hlyFlame(cx, cy, 3, t, b.x * 0.1, back, 0.9); return; }
    // HỒ HỎA CHÂU: cầu lửa nhỏ + đuôi
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const L = 16, tx = cx + Math.cos(back) * L, ty = cy + Math.sin(back) * L;
    const g = ctx.createLinearGradient(cx, cy, tx, ty);
    g.addColorStop(0, 'rgba(167,139,250,0.8)'); g.addColorStop(1, 'rgba(99,102,241,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.restore();
    hlyFlame(cx, cy, 3.6, t, b.x * 0.07, back, 1);
}

// ---------- Vệt lửa cáo (Evo 2) ----------
function hlyDrawTrail(f) {
    const k = f.life / f.maxLife, t = (f.maxLife - f.life) / 60;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, f.y - 10, 0, f.y + 10);
    g.addColorStop(0, 'rgba(129,140,248,0)'); g.addColorStop(0.5, `rgba(129,140,248,${0.35 * k})`); g.addColorStop(1, 'rgba(129,140,248,0)');
    ctx.fillStyle = g; ctx.fillRect(f.x0 - 6, f.y - 10, f.x1 - f.x0 + 12, 20);
    const n = Math.max(3, Math.round((f.x1 - f.x0) / 14));
    for (let i = 0; i <= n; i++) {
        const x = f.x0 + (f.x1 - f.x0) * i / n;
        hlyFlame(x, f.y + 4, 3.2 + 1.3 * hlyR(f.x0, i), t, i, -Math.PI / 2, k * (0.6 + 0.4 * Math.sin(t * 8 + i)));
    }
    ctx.restore();
}

// ---------- Xe (registerTankArt) ----------
// Đuôi cáo bông xù: gốc (bx, by), hướng ang (0 = thẳng ra sau +y), dài len, rộng wid
function hlyArtTail(bx, by, ang, len, wid, t, i, tipA) {
    const sway = Math.sin(t * 2.6 + i * 1.3) * 0.22;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-ang);
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, '#3b1d8f'); g.addColorStop(0.5, '#7c3aed'); g.addColorStop(0.85, '#c4b5fd'); g.addColorStop(1, '#fbcfe8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wid * 0.45, 0);
    ctx.bezierCurveTo(-wid * 1.2, len * 0.35, -wid * (0.7 - sway * 2), len * 0.85, sway * len * 0.7, len);
    ctx.bezierCurveTo(wid * (0.9 + sway * 2), len * 0.8, wid * 1.2, len * 0.3, wid * 0.45, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(221,214,254,0.8)'; ctx.lineWidth = 0.7; ctx.stroke();
    // vân lông
    ctx.strokeStyle = 'rgba(46,16,101,0.55)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, len * 0.2); ctx.quadraticCurveTo(-wid * 0.3, len * 0.5, sway * len * 0.4, len * 0.75); ctx.stroke();
    if (tipA > 0) hlyFlame(sway * len * 0.7, len - 0.5, wid * 0.42, t, i * 2.1, Math.PI / 2, tipA);
    ctx.restore();
}
function hlyTailCount(k) { return Math.min(5, 1 + (k.evo1 ? 2 : 0) + (k.full ? 2 : 0)); }
function hlyArtHuman(p, k) {
    const t = k.t, n = hlyTailCount(k);
    // đuôi xoè phía sau (đuôi giữa dài nhất)
    for (let i = 0; i < n; i++) {
        const q = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2, ang = q * 1.4 + Math.sin(t * 1.7 + i) * 0.06;
        hlyArtTail(q * 3, 5, ang, 11.5 - Math.abs(q) * 1.5, 4, t, i, 0.9);
    }
    // thân: đầu cáo (mặt nạ) — gò má rộng, cằm nhọn về phía trước
    ctx.fillStyle = TA.metal(-10, 10, '#1e1b4b', '#4338ca');
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(6, -8); ctx.lineTo(10, -2); ctx.lineTo(9, 4); ctx.lineTo(4, 8); ctx.lineTo(-4, 8); ctx.lineTo(-9, 4); ctx.lineTo(-10, -2); ctx.lineTo(-6, -8); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.3; TA.glow(k.team, 7); ctx.stroke(); ctx.restore();
    // má trắng-tím
    ctx.fillStyle = 'rgba(221,214,254,0.85)';
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 9.5, -1); ctx.lineTo(sd * 4.5, 3); ctx.lineTo(sd * 8.4, 4); ctx.closePath(); ctx.fill(); });
    // vân đỏ hồng kiểu mặt nạ kitsune
    ctx.strokeStyle = HL_C.rose; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-7, -3); ctx.quadraticCurveTo(-5, 1, -2, 0); ctx.moveTo(7, -3); ctx.quadraticCurveTo(5, 1, 2, 0); ctx.stroke();
    // tai cáo
    [-1, 1].forEach(sd => {
        ctx.fillStyle = TA.vgrad(-16, -6, '#ddd6fe', '#3730a3');
        ctx.beginPath(); ctx.moveTo(sd * 3, -9.5); ctx.lineTo(sd * 10.5, -16); ctx.lineTo(sd * 10, -4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = k.team; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.fillStyle = 'rgba(244,114,182,0.9)';
        ctx.beginPath(); ctx.moveTo(sd * 5, -9.2); ctx.lineTo(sd * 9.3, -13.6); ctx.lineTo(sd * 9, -6.8); ctx.closePath(); ctx.fill();
    });
    // mõm cáo làm nòng
    ctx.fillStyle = TA.vgrad(-17, -6, '#f5f3ff', '#6366f1');
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(3, -10); ctx.lineTo(2.4, -6.5); ctx.lineTo(-2.4, -6.5); ctx.lineTo(-3, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = k.team; TA.glow(k.team, 6); ctx.beginPath(); ctx.arc(0, -16, 1.4, 0, Math.PI * 2); ctx.fill(); TA.noGlow();
    if ((p.hlyMuzzle || 0) > 0) hlyFlame(0, -16, 2.8, t, 1, -Math.PI / 2, 1);
    // mắt xếch phát sáng
    ctx.strokeStyle = k.team; ctx.lineWidth = 1.7; TA.glow(k.team, 8);
    ctx.beginPath(); ctx.moveTo(-7, -6.2); ctx.lineTo(-3, -4.2); ctx.moveTo(7, -6.2); ctx.lineTo(3, -4.2); ctx.stroke(); TA.noGlow();
    // ngọc lửa cáo trên trán
    hlyFlame(0, 3.5, 2.2, t, 0.5, -Math.PI / 2, 1);
}
function hlyArtFox(p, k) {
    const t = k.t, run = Math.sin(t * 14) * (Math.abs(p._vx || 0) > 0.3 ? 1 : 0.25), n = hlyTailCount(k);
    // đuôi lửa lớn xoè sau
    for (let i = 0; i < n; i++) {
        const q = n === 1 ? 0.4 : (i / (n - 1) - 0.5) * 2, ang = q * 1.15 + Math.sin(t * 3 + i) * 0.12;
        hlyArtTail(0, 6, ang, 10.5 - Math.abs(q) * 1.6, 4.4, t, i + 3, 1);
    }
    // 4 chân
    [[-6.5, -4, run], [6.5, -4, -run], [-6, 5, -run], [6, 5, run]].forEach(([x, y, r]) => {
        ctx.save(); ctx.translate(x, y + r * 1.3);
        ctx.fillStyle = '#1e1b4b'; TA.rr(-1.9, -2.6, 3.8, 5.2, 1.6); ctx.fill();
        ctx.fillStyle = k.team; ctx.fillRect(-1.9, 1.7, 3.8, 0.9);
        ctx.restore();
    });
    // thân: ngực hẹp, hông rộng
    const g = ctx.createLinearGradient(-8, 0, 8, 0);
    g.addColorStop(0, '#2e1065'); g.addColorStop(0.5, '#8b5cf6'); g.addColorStop(1, '#2e1065');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.bezierCurveTo(5, -7, 6.5, 2, 5.5, 7); ctx.quadraticCurveTo(0, 10.5, -5.5, 7); ctx.bezierCurveTo(-6.5, 2, -5, -7, 0, -8);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.1; TA.glow(k.team, 6); ctx.stroke(); ctx.restore();
    // ngực trắng + sọc hồng
    ctx.fillStyle = 'rgba(237,233,254,0.85)'; ctx.beginPath(); ctx.ellipse(0, -4, 2.6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = HL_C.rose; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-3.5, 1); ctx.lineTo(0, 3); ctx.lineTo(3.5, 1); ctx.moveTo(-3.5, 4); ctx.lineTo(0, 6); ctx.lineTo(3.5, 4); ctx.stroke();
    // đầu cáo nhọn
    ctx.fillStyle = TA.vgrad(-17, -7, '#ede9fe', '#5b21b6');
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(4.6, -10.5); ctx.lineTo(4, -7); ctx.lineTo(-4, -7); ctx.lineTo(-4.6, -10.5); ctx.closePath(); ctx.fill();
    [-1, 1].forEach(sd => {
        ctx.fillStyle = '#a78bfa';
        ctx.beginPath(); ctx.moveTo(sd * 2, -10.5); ctx.lineTo(sd * 7.5, -16); ctx.lineTo(sd * 5.8, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(244,114,182,0.9)';
        ctx.beginPath(); ctx.moveTo(sd * 3.4, -10.4); ctx.lineTo(sd * 6.6, -14); ctx.lineTo(sd * 5.4, -9.2); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = k.team; ctx.lineWidth = 1.4; TA.glow(k.team, 8);
    ctx.beginPath(); ctx.moveTo(-3.4, -11); ctx.lineTo(-1.2, -10); ctx.moveTo(3.4, -11); ctx.lineTo(1.2, -10); ctx.stroke(); TA.noGlow();
    ctx.fillStyle = k.team; ctx.beginPath(); ctx.arc(0, -16.2, 1.1, 0, Math.PI * 2); ctx.fill();
}
registerTankArt('ho_ly', (p, k) => {
    if (hlyIsFox(p)) hlyArtFox(p, k); else hlyArtHuman(p, k);
});

// ---------- Vẽ thêm trên sân ----------
Object.assign(CharHooks.registry.ho_ly, {
    draw() {
        const p = this, e = hlyEnemy(p), t = (p.hlyTick || 0) / 60, cx = hlyCx(p), cy = hlyCy(p);
        ctx.save();
        // 1) Bóng lướt Phi Hồ
        if (p.hlyTrail && p.hlyTrail.length) {
            p.hlyTrail.forEach((x, i) => {
                const a = 0.4 * (i + 1) / (p.hlyTrail.length + 1);
                ctx.globalAlpha = a;
                ctx.fillStyle = i % 2 ? HL_C.violet : HL_C.indigo;
                ctx.beginPath(); ctx.ellipse(x + p.w / 2, cy, p.w * 0.42, p.h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;
        }
        // HÚT HỒN: vệt sáng mờ cột trước mặt (dạng Người) — sáng hơn khi địch đang trong cột
        if (e && e.hp > 0 && typeof hlySuckOn === 'function' && hlySuckOn(p) && gameState.phase === 'playing') {
            const W = hlySuckW(p), on = p.hlySuckIn, y0 = p.id === 1 ? p.y : p.y + p.h, y1 = hlyCy(e);
            const pulse = 0.5 + 0.5 * Math.sin(t * 5);
            const g = ctx.createLinearGradient(0, y0, 0, y1);
            const a0 = on ? 0.16 + 0.06 * pulse : 0.05;
            g.addColorStop(0, `rgba(244,114,182,${a0})`); g.addColorStop(0.6, `rgba(167,139,250,${a0 * 0.6})`); g.addColorStop(1, `rgba(167,139,250,${on ? a0 * 1.2 : 0.01})`);
            ctx.fillStyle = g;
            ctx.fillRect(cx - W, Math.min(y0, y1), W * 2, Math.abs(y1 - y0));
            ctx.strokeStyle = `rgba(249,168,212,${on ? 0.35 : 0.1})`; ctx.lineWidth = 1; ctx.setLineDash([3, 7]); ctx.lineDashOffset = (p.id === 1 ? 1 : -1) * t * 30;
            ctx.beginPath(); ctx.moveTo(cx - W, y0); ctx.lineTo(cx - W, y1); ctx.moveTo(cx + W, y0); ctx.lineTo(cx + W, y1); ctx.stroke(); ctx.setLineDash([]);
            if (on) for (let i = 0; i < 3; i++) { // tim nhỏ trôi từ địch về Hồ Ly
                const q = (t * 0.8 + i / 3) % 1;
                ctx.fillStyle = `rgba(249,168,212,${0.7 * (1 - q)})`;
                hlyHeart(hlyCx(e) + Math.sin(q * 9 + i) * W * 0.4, y1 + (y0 - y1) * q, 2.4); ctx.fill();
            }
        }
        // HỎA KHIÊN (dạng Cáo): vòng lửa lam-tím quanh cáo, mỗi lớp 1 vòng + số lớp
        if (p.hlySh && p.hlySh.length) {
            const n = p.hlySh.length, tot = hlyShieldTotal(p), mx = Math.max(0.01, hlyShieldAmt(p) * n);
            const hit = (p.hlyShHit || 0) / 10, born = (p.hlyShFx || 0) / 24;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < n; i++) {
                const r = p.w * 0.78 + i * 6 + born * 6, k = Math.min(1, p.hlySh[i] / Math.max(0.01, p.hlyShM[i]));
                ctx.strokeStyle = `rgba(${i ? '167,139,250' : '125,211,252'},${0.35 + 0.45 * k + 0.3 * hit})`; ctx.lineWidth = 2 + hit * 2;
                ctx.shadowColor = i ? HL_C.violet : HL_C.blue; ctx.shadowBlur = 10;
                ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2 * k); ctx.stroke();
                const m = 6 + i * 2;
                for (let j = 0; j < m; j++) {
                    const ang = j / m * Math.PI * 2 + t * (i ? -2 : 2.4);
                    if (j / m > k) continue;
                    hlyFlame(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 2.2 + i * 0.4, t, j + i * 7, ang, 0.85);
                }
            }
            ctx.shadowBlur = 0;
            ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.fillStyle = HL_C.blue;
            const lx = cx - p.w * 0.8 - 14 < 40 ? cx + p.w * 0.8 + 14 : cx - p.w * 0.8 - 14;
            ctx.textAlign = lx < cx ? 'right' : 'left';
            ctx.fillText('🛡×' + n + ' ' + tot.toFixed(1), lx, cy - 4);
            ctx.restore();
        }
        if ((p.hlyShBoom || 0) > 0) { const q = 1 - p.hlyShBoom / 26; hlyRing(cx, cy, 10 + HL.SH_R * q, `rgba(129,140,248,${1 - q})`, 4 * (1 - q) + 1); }
        // Dạng Cáo: số Hỏa Hồ đang tích trữ (bậc hấp thu 3 / 6 / 9)
        if (hlyIsFox(p) && !(p.hlyUltFox > 0)) {
            const n = hlyOrbitCount(p);
            if (n > 0) {
                const col = n >= 9 ? '#fde047' : (n >= 6 ? HL_C.rose : (n >= 3 ? HL_C.violet : '#94a3b8'));
                ctx.save(); ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = n >= 3 ? 6 : 0;
                const rx = cx + p.w * 0.8 + 14 > canvas.width - 60 ? cx - p.w * 0.8 - 14 : cx + p.w * 0.8 + 14;
                ctx.textAlign = rx > cx ? 'left' : 'right';
                ctx.fillText('🔥' + n + (n >= 9 ? ' LIỆT HỎA' : (n >= 6 ? ' MIỄN ĐẠN' : (n >= 3 ? ' CƯỜNG' : ''))), rx, cy + 9);
                ctx.restore();
            }
        }
        // bất tử Phi Hồ: vòng mờ
        if (p.hlyInvT > 0) hlyRing(cx, cy, p.w * 0.75, `rgba(196,181,253,${0.4 + 0.4 * p.hlyInvT / HL.INV})`, 2);
        // Đốt Hồ Hỏa trên xe địch: lửa lam-tím liếm quanh thân
        if (e && e.hlyBurnT > 0 && e.hp > 0) {
            const n = 2 + Math.min(3, e.burnStacks || 1) * 2, ex = hlyCx(e), ey = hlyCy(e);
            const fade = Math.min(1, e.hlyBurnT / 30);
            for (let i = 0; i < n; i++) {
                const ph = i / n * Math.PI * 2 + t * 0.9, rx = e.w * 0.42, ry = e.h * 0.32;
                const fl = (t * 60 * 0.9 + i * 23) % 40 / 40; // ngọn lửa bốc lên rồi tắt
                hlyFlame(ex + Math.cos(ph) * rx, ey + Math.sin(ph) * ry - fl * 8, (2.4 + (i % 2)) * (1 - fl * 0.5), t, i, -Math.PI / 2, fade * (1 - fl * 0.6));
            }
        }
        // 2) Lửa Hồ Ly
        for (const f of p.hlyFires || []) {
            if (f.st === 0) {
                const [x, y] = hlyFirePos(p, f);
                const late = (f.nx || (f.k && f.t > HL.LIFE - 30)) ? 0.5 + 0.5 * Math.sin((p.hlyTick || 0) * 0.8) : 1;
                hlyFlame(x, y, 3.8 - (f.rr || 0) * 0.4, t, f.a, -Math.PI / 2, late);
            } else if (f.st === 1 && e) {
                const k = f.t / HL.AIM, ex = hlyCx(e), ey = hlyCy(e);
                // tia ngắm mảnh cảnh báo
                ctx.save();
                ctx.strokeStyle = `rgba(196,181,253,${0.25 + 0.55 * k})`; ctx.lineWidth = 0.8 + k;
                ctx.setLineDash([4, 5]); ctx.lineDashOffset = -f.t * 1.5;
                ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(ex, ey); ctx.stroke();
                ctx.setLineDash([]);
                ctx.strokeStyle = `rgba(244,114,182,${0.5 * k})`; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(ex, ey, 14 - 6 * k, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
                hlyFlame(f.x, f.y, 4.6 + 1.2 * k, t, f.a, Math.atan2(f.y - ey, f.x - ex), 1);
            }
        }
        // 3) Vòng giữ Bắn: 0.25s = Phi Hồ, 1s = Hồ Biến (Evo 3)
        if (p.hlyHoldT > 4 && !(p.hlyUltFox > 0)) {
            const H = p.hlyHoldT, r = p.w * 0.85;
            const evo3 = hlyHas(p, 3), full = evo3 ? HL.FORM : HL.HOLD_MAX;
            const k = Math.min(1, H / full), ok = H >= HL.TAP;
            ctx.lineWidth = 2.4; ctx.shadowBlur = 8;
            ctx.strokeStyle = 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            const col = H >= HL.FORM && evo3 ? HL_C.rose : (ok ? (p.hlyCd > 0 ? '#64748b' : HL_C.violet) : '#cbd5e1');
            ctx.strokeStyle = col; ctx.shadowColor = col;
            ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
            // vạch mốc 0.25s
            const m = -Math.PI / 2 + Math.PI * 2 * HL.TAP / full;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(m) * (r - 4), cy + Math.sin(m) * (r - 4)); ctx.lineTo(cx + Math.cos(m) * (r + 4), cy + Math.sin(m) * (r + 4)); ctx.stroke();
            ctx.shadowBlur = 0;
            if (ok) {
                ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
                ctx.fillText(evo3 && H > HL.TAP + 10 ? (p.hlyFox ? '→ NGƯỜI' : '→ CÁO') : 'PHI HỒ', cx, p.id === 1 ? p.y + p.h + 22 : p.y - 14);
            }
        }
        // 4) Cảnh báo quất đuôi (cả 2 bên đều thấy)
        const a = p.hlyAct;
        if (a && a.k === 'whip' && a.tier >= 2 && a.t <= a.warn + (a.o || HL.W_OUT) + HL.W_HOLD + HL.W_BACK) {
            // MIỄN ĐẠN: màn lửa chắn quanh cáo trong lúc đòn diễn ra
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(244,114,182,${0.5 + 0.3 * Math.sin(t * 20)})`; ctx.lineWidth = 2.5; ctx.shadowColor = HL_C.rose; ctx.shadowBlur = 12;
            ctx.beginPath(); ctx.ellipse(cx, cy, p.w * 0.95, p.h * 0.95, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
        if (a && a.k === 'whip' && a.t <= a.warn + (a.o || HL.W_OUT)) {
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
        if (p.hlyFormFx > 0) {
            const q = 1 - p.hlyFormFx / 34;
            ctx.globalCompositeOperation = 'lighter';
            hlyRing(cx, cy, p.w * (0.5 + q * 1.3), `rgba(196,181,253,${1 - q})`, 3 * (1 - q) + 1);
            for (let i = 0; i < 10; i++) {
                const ang = i * Math.PI / 5 + q * 5, r = p.w * (0.4 + q * 1.1);
                if (i % 2) hlyPetal(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3, ang + q * 8, 1 - q);
                else hlyFlame(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 2.8, t, i, ang, 1 - q);
            }
            if (q < 0.3) { ctx.fillStyle = `rgba(237,233,254,${0.6 * (1 - q / 0.3)})`; ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.8, 0, Math.PI * 2); ctx.fill(); }
            ctx.globalCompositeOperation = 'source-over';
        }
        ctx.restore();
    },
    drawUI() {
        const p = this, e = hlyEnemy(p);
        if (p.hp <= 0) return;
        // Thanh hồi Phi Hồ
        if (typeof hudExtraBar === 'function') {
            const cdm = hlyCdMax(p), cd = p.hlyCd || 0;
            hudExtraBar(p, 0, 1 - cd / cdm, cd > 0 ? '#64748b' : HL_C.violet, { h: 2.5 });
        }
        if (!e || e.hp <= 0) return;
        const t = (p.hlyTick || 0) / 60;
        // MÊ HỒN trên đầu địch (phía trước xe địch, hướng về Hồ Ly)
        const v = e.hlyCharm || 0, lead = e.hlyLeadT > 0, imm = e.hlyImm > 0 && !lead;
        if ((v > 0 || lead || imm) && typeof hudExtraBar === 'function' && typeof hudNearD === 'function') {
            const d = hudNearD(e, 7, 4), hot = v >= 70;
            const col = lead ? HL_C.rose : (imm ? '#64748b' : (hot ? (Math.sin(t * 14) > 0 ? HL_C.rose : HL_C.violet) : HL_C.violet));
            hudExtraBar(e, 0, lead ? e.hlyLeadT / Math.max(1, hlyLeadT(p)) : (imm ? 1 - e.hlyImm / (HL.IMM + hlyLeadT(p)) : v / 100), col, { d, h: 4, w: 46, marks: [0.5] });
            if (typeof hudFrame === 'function') {
                const F = hudFrame(e), bx = -23 - 7;
                ctx.save();
                ctx.fillStyle = lead ? HL_C.rose : HL_C.petal; ctx.shadowColor = HL_C.rose; ctx.shadowBlur = (e.hlyCharmFx || 0) > 0 || lead ? 10 : 4;
                const s = 3.2 * (1 + 0.25 * ((e.hlyCharmFx || 0) / 12));
                hlyHeart(F.X(bx), F.Y(d + 2), s); ctx.fill();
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
            const ex = hlyCx(e), ey = hlyCy(e), px = hlyCx(p), py = hlyCy(p);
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
                hlyHeart(ex + (px - ex) * q, ey + (py - ey) * q, 3); ctx.fill();
            }
            for (let i = 0; i < 4; i++) {
                const ang = t * 3 + i * Math.PI / 2;
                ctx.fillStyle = HL_C.rose;
                hlyHeart(ex + Math.cos(ang) * e.w * 0.85, ey + Math.sin(ang) * e.h * 0.6, 3.6); ctx.fill();
            }
            ctx.restore();
        }
    },
});
function hlyRing(x, y, r, col, lw) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

// HUD nút Bắn: Evo 3 -> bộ đếm 3 đòn (đòn thứ 4 cường hoá); thường -> hồi Phi Hồ + số lửa
function hlyEmpowerState(p) {
    const fires = hlyOrbitCount(p), mx = hlyFireCap(p);
    if (hlyHas(p, 3)) {
        const n = Math.min(3, p.hlyHits || 0), fox = hlyIsFox(p);
        return { pct: n / 3, ready: n >= 3, label: n >= 3 ? (fox ? 'CỬU VĨ TOÀN' : 'HỒ MỊ TIỄN') : `ĐÒN ${n}/3`, color: n >= 3 ? HL_C.rose : HL_C.violet,
            segments: 3, lit: n, btnIcon: fox ? '🦊' : '🔥', pips: fires, pipMax: mx, pipColor: HL_C.indigo };
    }
    const cd = p.hlyCd || 0, cdm = hlyCdMax(p);
    return { pct: 1 - cd / cdm, ready: cd <= 0, label: 'PHI HỒ', color: cd > 0 ? '#64748b' : HL_C.violet, idle: true, btnIcon: '🔥', pips: fires, pipMax: mx, pipColor: HL_C.indigo };
}
window.addEventListener('load', () => {
    if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('ho_ly', hlyEmpowerState);
    if (typeof registerFireStyle === 'function') registerFireStyle('ho_ly', { style: 'magic', color: HL_C.violet, muzzles: [[0, -16]] });
    if (typeof TANK_LOCOMOTION !== 'undefined') TANK_LOCOMOTION.ho_ly = 'hover';
});

// ---------- Vẽ: Vùng Lửa / Sóng Mê Hồn / Tàn Hồn Dẫn / Đại Hỏa Cầu ----------
function hlyDrawFireZone(z) {
    const t = z.t / 60, k = Math.min(1, z.t / 8) * Math.min(1, (z.life - z.t) / 20);
    ctx.save(); ctx.globalAlpha = k;
    const g = ctx.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.r);
    g.addColorStop(0, 'rgba(244,114,182,0.32)'); g.addColorStop(0.7, 'rgba(124,58,237,0.18)'); g.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(167,139,250,0.6)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -z.t * 0.6;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
        const ang = i * 0.698 + hlyR(3, i) * 2, rr = z.r * (0.2 + 0.7 * hlyR(5, i)), fl = (t * 1.4 + hlyR(7, i)) % 1;
        hlyFlame(z.x + Math.cos(ang) * rr, z.y + Math.sin(ang) * rr - fl * 8, 3.2 * (1 - fl * 0.5), t, i, -Math.PI / 2, 1 - fl * 0.6);
    }
    ctx.restore();
}
function hlyDrawWave(w) {
    const t = w.t / 60, dir = w.vy > 0 ? 1 : -1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // vệt sóng cong (lõm về phía người phóng)
    for (let L = 0; L < 3; L++) {
        const off = -dir * L * 9, a = 0.75 - L * 0.22;
        const g = ctx.createLinearGradient(w.x - w.hw, 0, w.x + w.hw, 0);
        g.addColorStop(0, 'rgba(167,139,250,0)'); g.addColorStop(0.5, `rgba(244,114,182,${a})`); g.addColorStop(1, 'rgba(167,139,250,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 6 - L * 1.5; ctx.shadowColor = HL_C.rose; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(w.x - w.hw, w.y + off - dir * 10); ctx.quadraticCurveTo(w.x, w.y + off + dir * 10, w.x + w.hw, w.y + off - dir * 10); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    for (let i = 0; i < 7; i++) {
        const q = i / 6 - 0.5, x = w.x + q * w.hw * 1.7, y = w.y + dir * (10 - 20 * q * q * 4 * 0.25) - dir * 4;
        if (i % 2) hlyPetal(x, y, 3, t * 6 + i, 0.85, HL_C.petal); else { ctx.fillStyle = 'rgba(249,168,212,0.8)'; hlyHeart(x, y, 2.4); ctx.fill(); }
    }
    ctx.restore();
}
function hlyDrawSoul(s) {
    const t = s.t / 60, cx = s.x + s.w / 2, cy = s.y + s.h / 2, fade = Math.min(1, s.t / 10) * Math.min(1, (s.life - s.t) / 20);
    const o = s.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
    ctx.save(); ctx.globalAlpha = fade;
    // sợi tơ hồn nối tới nạn nhân
    if (e && e.hp > 0) {
        ctx.strokeStyle = 'rgba(244,114,182,0.45)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.lineDashOffset = -s.t;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + hlyCx(e)) / 2 + Math.sin(t * 4) * 10, (cy + hlyCy(e)) / 2, hlyCx(e), hlyCy(e)); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.globalCompositeOperation = 'lighter';
    const bob = Math.sin(t * 4) * 2, hit = s.hitFx / 8;
    // thân hồn: ngọn lửa ma + tim
    hlyRing(cx, cy + bob, 13 + Math.sin(t * 6), `rgba(167,139,250,${0.6 + 0.3 * hit})`, 1.5);
    const g = ctx.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, 12);
    g.addColorStop(0, hit > 0 ? 'rgba(255,255,255,0.95)' : 'rgba(253,242,248,0.9)'); g.addColorStop(0.5, 'rgba(244,114,182,0.6)'); g.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + bob, 12, 0, Math.PI * 2); ctx.fill();
    hlyFlame(cx, cy + bob - 6, 5, t, 2, -Math.PI / 2, 0.9);
    ctx.fillStyle = HL_C.rose; hlyHeart(cx, cy + bob + 1, 3.4); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // thanh máu + thời gian còn lại
    const hw = 13, k = Math.max(0, s.hp / s.maxHp), by = cy + 16;
    ctx.fillStyle = 'rgba(4,8,18,0.8)'; ctx.fillRect(cx - hw, by, hw * 2, 3);
    ctx.fillStyle = HL_C.rose; ctx.fillRect(cx - hw, by, hw * 2 * k, 3);
    ctx.fillStyle = 'rgba(196,181,253,0.8)'; ctx.fillRect(cx - hw, by + 4, hw * 2 * (1 - s.t / s.life), 1.5);
    ctx.font = 'bold 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbcfe8';
    ctx.fillText('TÀN HỒN', cx, s.y - 6);
    ctx.restore();
}
// Vòng cảnh báo Đại Hỏa Cầu (k 0..1 = độ tụ)
function hlyDrawOrbWarn(x, y, r, k, tt) {
    k = Math.max(0, Math.min(1, k));
    ctx.save();
    ctx.fillStyle = `rgba(244,114,182,${0.08 + 0.16 * k})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(244,114,182,${0.55 + 0.4 * k})`; ctx.lineWidth = 2.2; ctx.setLineDash([8, 5]); ctx.lineDashOffset = -tt * 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * k})`; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, r * (1 - k) + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 11px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = HL_C.rose;
    ctx.fillText('⚠ HỎA CẦU', x, y + 4);
    ctx.restore();
}
function hlyDrawOrb(o) {
    const t = o.t / 60;
    if (!o.boom) {
        hlyDrawOrbWarn(o.tx, o.ty, o.r, o.t / o.n, o.t);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const R = 15 + 2 * Math.sin(t * 12);
        const ang = Math.atan2(o.ty - o.sy, o.tx - o.sx);
        for (let i = 1; i <= 5; i++) { // đuôi lửa
            const q = i * 7;
            hlyFlame(o.x - Math.cos(ang) * q, o.y - Math.sin(ang) * q, R * (0.6 - i * 0.08), t, i, ang + Math.PI, 0.7 - i * 0.1);
        }
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, R * 1.6);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(244,114,182,0.85)'); g.addColorStop(0.7, 'rgba(124,58,237,0.5)'); g.addColorStop(1, 'rgba(76,29,149,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, R * 1.6, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 6; i++) { const a = t * 5 + i * 1.047; hlyFlame(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R, 3.4, t, i, a, 0.9); }
        ctx.restore();
        return;
    }
    const q = o.boom / 22;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    hlyRing(o.tx, o.ty, o.r * (0.4 + 0.7 * q), `rgba(244,114,182,${1 - q})`, 6 * (1 - q) + 1);
    hlyRing(o.tx, o.ty, o.r * (0.2 + 0.9 * q), `rgba(196,181,253,${0.8 * (1 - q)})`, 3);
    for (let i = 0; i < 12; i++) {
        const a = i * 0.5236, r = o.r * (0.2 + 0.8 * q);
        if (i % 3 === 0) hlyPetal(o.tx + Math.cos(a) * r, o.ty + Math.sin(a) * r, 4, a + q * 6, 1 - q, HL_C.petal);
        else hlyFlame(o.tx + Math.cos(a) * r, o.ty + Math.sin(a) * r, 4.5 * (1 - q) + 1, t, i, a, 1 - q);
    }
    ctx.restore();
}
