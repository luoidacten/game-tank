// ==========================================
// RÚT KIẾM RA! (ninja) — Hình ảnh: xe cyber-ninja lục neon & bạc, phi tiêu xoay, tia chém, khói, phân thân, rồng.
// Chỉ ĐỌC trạng thái (không sửa state mô phỏng). Hạt vẽ tất định theo (seed, tuổi).
// ==========================================
function njaR(seed, i) { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); }
function njaNow() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }

// Phi tiêu 4 cánh (tâm 0,0)
function njaStar(x, y, r, rot, a, core) {
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#f8fafc'); g.addColorStop(0.5, '#9aa7b6'); g.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
        const a0 = i * Math.PI / 2;
        ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
        ctx.lineTo(Math.cos(a0 + Math.PI / 4 + 0.25) * r * 0.3, Math.sin(a0 + Math.PI / 4 + 0.25) * r * 0.3);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(57,255,136,0.85)'; ctx.lineWidth = Math.max(0.6, r * 0.12); ctx.stroke();
    ctx.fillStyle = core || NJA_C.neon;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

// ---------- Xe (registerTankArt) ----------
function njaArtScarf(t, len, side, a) {
    ctx.save();
    ctx.globalAlpha *= a;
    const x0 = side * 3, y0 = 9;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + len);
    g.addColorStop(0, 'rgba(57,255,136,0.95)'); g.addColorStop(1, 'rgba(57,255,136,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let i = 1; i <= 6; i++) {
        const q = i / 6;
        ctx.lineTo(x0 + side * q * 3 + Math.sin(t * 9 + q * 4 + side) * 2.2 * q, y0 + q * len);
    }
    ctx.stroke();
    ctx.restore();
}
function njaArtKatana(x0, y0, x1, y1, drawn, glow) {
    const ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    ctx.save();
    ctx.translate(x0, y0); ctx.rotate(ang);
    if (!drawn) { // vỏ kiếm đen bóng + chuôi bạc
        ctx.fillStyle = TA.vgrad(-1.6, 1.6, '#2b3631', '#07100c'); TA.rr(L * 0.3, -1.6, L * 0.7, 3.2, 1.4); ctx.fill();
        ctx.strokeStyle = 'rgba(57,255,136,0.6)'; ctx.lineWidth = 0.6; ctx.stroke();
    } else { // lưỡi kiếm bạc, sống lưng lục neon
        if (glow) TA.glow(NJA_C.neon, 8);
        const g = ctx.createLinearGradient(0, -1.4, 0, 1.4);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cbd5e1'); g.addColorStop(1, '#64748b');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(L * 0.3, -1.3); ctx.lineTo(L - 2.5, -1.1); ctx.lineTo(L, 0.4); ctx.lineTo(L * 0.3, 1.2); ctx.closePath(); ctx.fill();
        TA.noGlow();
        ctx.strokeStyle = NJA_C.neon; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(L * 0.32, -1.1); ctx.lineTo(L - 2.5, -0.9); ctx.stroke();
    }
    // tsuba (vòng chắn) + chuôi quấn
    ctx.fillStyle = NJA_C.neon; ctx.beginPath(); ctx.ellipse(L * 0.29, 0, 0.9, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827'; TA.rr(0, -1.2, L * 0.27, 2.4, 1); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.5;
    for (let i = 1; i < 4; i++) { const x = L * 0.27 * i / 4; ctx.beginPath(); ctx.moveTo(x - 0.8, -1.2); ctx.lineTo(x + 0.8, 1.2); ctx.stroke(); }
    ctx.restore();
}
function njaArt(p, k) {
    const t = k.t, foc = njaFocused(p), cdo = p.njaCdo > 0;
    if (p.njaVanish > 0) ctx.globalAlpha *= 0.28 + 0.12 * Math.sin(t * 30);
    // bánh xích mảnh
    TA.treads(9.5, 4.5, -11, 12, t, '#0c1410', '#2f4038');
    // khăn choàng tung bay phía sau
    const sl = 6 + (k.evo1 ? 2 : 0) + (foc ? 1.5 : 0);
    njaArtScarf(t, sl, -1, 0.9); njaArtScarf(t, sl - 1, 1, 0.9);
    // thân giáp lục giác vát
    ctx.fillStyle = TA.metal(-9, 9, '#0d1512', '#2d3a34');
    ctx.beginPath(); ctx.moveTo(0, -12.5); ctx.lineTo(7.5, -8.5); ctx.lineTo(9, 5); ctx.lineTo(5, 11); ctx.lineTo(-5, 11); ctx.lineTo(-9, 5); ctx.lineTo(-7.5, -8.5); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.2; TA.glow(k.team, 7); ctx.stroke(); ctx.restore();
    // tấm giáp vai bạc
    [-1, 1].forEach(sd => {
        ctx.fillStyle = TA.vgrad(-6, 6, '#f1f5f9', '#7b8794');
        ctx.beginPath(); ctx.moveTo(sd * 3.5, -3); ctx.lineTo(sd * 8.6, -1); ctx.lineTo(sd * 8.8, 5); ctx.lineTo(sd * 4.5, 7.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(57,255,136,0.7)'; ctx.lineWidth = 0.6; ctx.stroke();
        if (k.evo1) { ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(sd * 8.6, -1); ctx.lineTo(sd * 11.5, -3.5); ctx.lineTo(sd * 9, 2); ctx.closePath(); ctx.fill(); }
    });
    // đầu mũ trùm + khe mắt neon
    ctx.fillStyle = TA.vgrad(-12, -2, '#33433b', '#0a120e');
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(5.6, -8.5); ctx.lineTo(5, -3); ctx.lineTo(-5, -3); ctx.lineTo(-5.6, -8.5); ctx.closePath(); ctx.fill();
    ctx.save(); TA.glow(NJA_C.neon, 9);
    ctx.strokeStyle = foc ? '#eafff2' : NJA_C.neon; ctx.lineWidth = foc ? 1.8 : 1.4;
    ctx.beginPath(); ctx.moveTo(-4.6, -6.6); ctx.lineTo(-1, -5.6); ctx.lineTo(1, -5.6); ctx.lineTo(4.6, -6.6); ctx.stroke();
    ctx.restore();
    // lõi năng lượng (màu đội) giữa ngực
    ctx.fillStyle = k.team; TA.glow(k.team, 6); ctx.beginPath(); ctx.arc(0, 3, 1.7, 0, Math.PI * 2); ctx.fill(); TA.noGlow();
    // mạch neon Full Evo
    if (k.full || cdo) {
        ctx.strokeStyle = `rgba(57,255,136,${0.5 + 0.4 * Math.sin(t * 6)})`; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(-6.5, 8); ctx.lineTo(-2.5, 5); ctx.lineTo(-2.5, 1); ctx.moveTo(6.5, 8); ctx.lineTo(2.5, 5); ctx.lineTo(2.5, 1); ctx.stroke();
    }
    // bệ phóng phi tiêu ở mũi (phi tiêu xoay)
    ctx.fillStyle = '#1f2a25'; TA.rr(-2.2, -15, 4.4, 4, 1.2); ctx.fill();
    njaStar(0, -14, (p.njaMuzzle || 0) > 0 ? 3.8 : 3.0, t * ((p.njaMuzzle || 0) > 0 ? 30 : 6), 1);
    // kiếm: vỏ chéo sau lưng / rút ra trước mũi khi Tập Trung
    if (foc || cdo || p.njaUltA > 0) {
        njaArtKatana(4.5, 6, 6.5, -16, true, true);
        njaArtKatana(-6, 10, 8, -6, false, false); // vỏ rỗng
    } else {
        njaArtKatana(-8.5, 10, 8.5, -7, false, false);
        if (k.evo2) njaArtKatana(8.5, 10, -8.5, -7, false, false); // Tâm Kiếm: song kiếm
    }
}
registerTankArt('ninja', (p, k) => njaArt(p, k));

// Bóng phân thân (Nộ Bách Ảnh) — vẽ lại art của xe ở toạ độ khác, mờ
function njaGhost(p, x, a) {
    if (typeof TANK_ART === 'undefined' || !TANK_ART.ninja) return;
    const s = p.w / 32, tc = (typeof TEAM_COLORS !== 'undefined' && TEAM_COLORS[p.id]) || { team: '#3498db' };
    const k = Object.assign({ t: njaNow(), s, evo1: njaE1(p), evo2: njaE2(p), full: false }, tc);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(x, njaCy(p));
    ctx.scale(s, p.id === 1 ? s : -s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    try { TANK_ART.ninja(p, k); } catch (e) { }
    ctx.restore();
}

// ---------- Vẽ trên sân (hook draw) ----------
Object.assign(CharHooks.registry.ninja, {
    draw() {
        const p = this, t = (p.njaTk || 0) / 60, cx = njaCx(p), cy = njaCy(p), d = njaDir(p);
        ctx.save();
        // Lao chém: vệt ảnh lục neon từ làn tới vị trí hiện tại
        const a = p.njaAct;
        if (a) {
            const y0 = a.y0 + p.h / 2, g = ctx.createLinearGradient(0, y0, 0, cy);
            g.addColorStop(0, 'rgba(57,255,136,0)'); g.addColorStop(1, 'rgba(185,255,217,0.75)');
            ctx.fillStyle = g; ctx.fillRect(cx - p.w * 0.35, Math.min(y0, cy), p.w * 0.7, Math.abs(cy - y0));
            for (let i = 1; i <= 3; i++) {
                const yy = cy + (y0 - cy) * i / 4;
                ctx.globalAlpha = 0.35 / i; ctx.fillStyle = NJA_C.neon;
                ctx.beginPath(); ctx.ellipse(cx, yy, p.w * 0.4, p.h * 0.4, 0, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
        // Phân thân Bách Ảnh
        if (p.njaUltB > 0) {
            const xs = njaClonePos(p);
            xs.forEach((x, i) => {
                njaGhost(p, x, 0.5 + 0.15 * Math.sin(t * 6 + i * 3));
                ctx.save(); ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = `rgba(57,255,136,${0.35})`; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, cy); ctx.stroke(); ctx.restore();
            });
        }
        // Vòng tụ giữ Bắn (Rút Kiếm)
        if (p.njaHoldT > 4 && njaCanDraw(p) && !njaFocused(p)) {
            const k = Math.min(1, p.njaHoldT / NJA.HOLD), r = p.w * 0.85;
            ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = NJA_C.neon; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.shadowBlur = 0;
            // kiếm rút dần khỏi vỏ
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(d < 0 ? 0 : Math.PI);
            ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.6 * k})`; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(p.w * 0.5, p.h * 0.3); ctx.lineTo(p.w * 0.5, p.h * 0.3 - p.h * 1.0 * k); ctx.stroke();
            ctx.restore();
        }
        // TẬP TRUNG: vòng kiếm quang xoay + cung chắn phía trước + thanh thời gian
        if (njaFocused(p)) {
            const ult = p.njaUltA > 0, fl = (p.njaGuardFx || 0) / 10;
            const left = ult ? p.njaUltA / NJA_ULT_T : p.njaFocus / Math.max(1, p.njaFocusMax);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const R = p.w * (ult ? 1.05 : 0.9);
            // hào quang
            const rg = ctx.createRadialGradient(cx, cy, p.w * 0.2, cx, cy, R * 1.3);
            rg.addColorStop(0, `rgba(57,255,136,${0.1 + 0.15 * fl})`); rg.addColorStop(1, 'rgba(57,255,136,0)');
            ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, Math.PI * 2); ctx.fill();
            // cung chắn trước mũi
            const fa = d < 0 ? -Math.PI / 2 : Math.PI / 2;
            ctx.strokeStyle = `rgba(185,255,217,${0.55 + 0.4 * fl})`; ctx.lineWidth = 2 + 2 * fl; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(cx, cy, R, fa - 1.0, fa + 1.0); ctx.stroke();
            // thời gian còn lại
            ctx.strokeStyle = ult ? '#eafff2' : NJA_C.neon; ctx.lineWidth = 1.6; ctx.shadowBlur = 6;
            ctx.beginPath(); ctx.arc(cx, cy, R + 4, fa + Math.PI - Math.PI * left, fa + Math.PI + Math.PI * left); ctx.stroke();
            // 3 tia kiếm quang xoay
            ctx.shadowBlur = 0;
            for (let i = 0; i < 3; i++) {
                const an = t * 3 + i * Math.PI * 2 / 3;
                ctx.strokeStyle = 'rgba(57,255,136,0.5)'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(cx, cy, R * 0.82, an, an + 0.5); ctx.stroke();
            }
            if (ult) { // NHẤT KIẾM: cột kiếm quang mờ phía trên xe
                const h = 70 + 6 * Math.sin(t * 8), y1 = cy + d * h;
                const lg = ctx.createLinearGradient(0, cy, 0, y1);
                lg.addColorStop(0, 'rgba(57,255,136,0.35)'); lg.addColorStop(1, 'rgba(57,255,136,0)');
                ctx.fillStyle = lg; ctx.fillRect(cx - 5, Math.min(cy, y1), 10, h);
                ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, y1); ctx.stroke();
            }
            ctx.restore();
            if (p.njaEmp > 0) { ctx.fillStyle = NJA_C.lime; ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', cx + p.w * 0.75, cy + 3); }
        }
        // CHẤP ĐẠO: hào quang + 3 chấm đếm lần dùng
        if (p.njaCdo > 0) {
            const n = (p.njaCdoN || 0) % 3, k = Math.min(1, p.njaCdo / 30);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(163,255,92,${0.35 * k})`; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -t * 30;
            ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.95, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            for (let i = 0; i < 3; i++) {
                const x = cx + (i - 1) * 7, y = cy - d * (p.h * 0.5 + 9);
                ctx.fillStyle = i < n ? NJA_C.lime : (i === 2 && n === 2 ? '#fff' : 'rgba(148,163,184,0.5)');
                if (i === 2 && n === 2) { ctx.shadowColor = NJA_C.lime; ctx.shadowBlur = 8; }
                ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
            }
            ctx.restore();
        }
        // Nhảy Diệt Long Trảm: vòng xung kích dưới xe
        if (p.njaLeap > 0) {
            const q = 1 - p.njaLeap / 40;
            ctx.strokeStyle = `rgba(57,255,136,${1 - q})`; ctx.lineWidth = 3 * (1 - q) + 0.5;
            ctx.beginPath(); ctx.ellipse(cx, cy, 14 + 50 * q, (14 + 50 * q) * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // Thế Thân: tàng hình — viền khói mờ
        if (p.njaVanish > 0) {
            for (let i = 0; i < 5; i++) {
                const an = i * 1.3 + t * 2, r = p.w * 0.6 + 4 * Math.sin(t * 5 + i);
                ctx.fillStyle = 'rgba(154,165,160,0.18)';
                ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.7, 6, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    },
});

// ---------- Đạn ----------
function njaDrawBullet(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, tt = njaNow();
    const ang = Math.atan2(b.vy || 0, b.vx || 0);
    ctx.save();
    if (b.njaK === 'qi') { // kiếm khí trăng khuyết
        const big = b.njaSz === 2, r = b.w / 2;
        ctx.translate(cx, cy); ctx.rotate(ang + Math.PI / 2);
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = big ? 18 : 12;
        const g = ctx.createLinearGradient(0, -b.h, 0, b.h);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(57,255,136,0.85)'); g.addColorStop(1, 'rgba(57,255,136,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-r, b.h * 0.3); ctx.quadraticCurveTo(0, -b.h * 1.1, r, b.h * 0.3); ctx.quadraticCurveTo(0, -b.h * 0.2, -r, b.h * 0.3); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = big ? 2 : 1.3;
        ctx.beginPath(); ctx.moveTo(-r * 0.9, b.h * 0.15); ctx.quadraticCurveTo(0, -b.h * 0.95, r * 0.9, b.h * 0.15); ctx.stroke();
        ctx.restore();
        return;
    }
    if (b.njaK === 'ref') { // đạn gửi trả (Nhất Kiếm): mũi kiếm sáng
        ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 12;
        ctx.fillStyle = 'rgba(57,255,136,0.5)'; ctx.fillRect(-18, -2.5, 14, 5);
        ctx.fillStyle = '#eafff2';
        ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -3.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 3.5); ctx.closePath(); ctx.fill();
        ctx.restore();
        return;
    }
    // phi tiêu xoay + vệt
    const r = b.w * 0.62;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(57,255,136,0.35)'; ctx.lineWidth = r * 0.9; ctx.lineCap = 'round';
    const sp = Math.hypot(b.vx || 0, b.vy || 0) || 1;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - (b.vx || 0) / sp * r * 3.2, cy - (b.vy || 0) / sp * r * 3.2); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    njaStar(cx, cy, r, tt * 22 + (b.njaSpin || 0), 1);
    ctx.restore();
}

// ---------- Hiệu ứng EvoPilotFx ----------
function njaFxAge(f) { const age = f.maxLife - f.life; return [age, age / f.maxLife]; }
// Chém đôi viên đạn: tia chém + 2 nửa văng ra
function njaChopDraw(f) {
    const [age, k] = njaFxAge(f), L = f.big ? 40 : 26;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang || 0);
    ctx.globalCompositeOperation = 'lighter';
    const s = Math.min(1, k * 3);
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 2.6 * (1 - k) + 0.4; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(-L * s, 0); ctx.lineTo(L * s, 0); ctx.stroke();
    ctx.strokeStyle = `rgba(57,255,136,${0.8 * (1 - k)})`; ctx.lineWidth = 6 * (1 - k);
    ctx.beginPath(); ctx.moveTo(-L * 0.7 * s, 0); ctx.lineTo(L * 0.7 * s, 0); ctx.stroke();
    ctx.shadowBlur = 0;
    // 2 nửa viên đạn
    const sep = 3 + age * 1.2;
    ctx.fillStyle = `rgba(251,191,36,${1 - k})`;
    ctx.beginPath(); ctx.arc(0, -sep, 3, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, sep, 3, 0, Math.PI); ctx.fill();
    ctx.restore();
}
// Nhát chém lao: trăng khuyết lớn + vệt tốc độ (thr: xuyên qua)
function njaSlashDraw(f) {
    const [age, k] = njaFxAge(f), W = f.w * 1.25 + 10, big = f.big;
    ctx.save(); ctx.translate(f.x, f.y);
    ctx.globalCompositeOperation = 'lighter';
    const sw = Math.min(1, k * 2.6), a = 1 - k;
    // vệt chém chéo
    ctx.rotate(f.k === 'cdo' ? 0 : -0.55 * (f.dir || 1));
    ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = big ? 22 : 14;
    ctx.strokeStyle = `rgba(57,255,136,${0.75 * a})`; ctx.lineWidth = (big ? 12 : 8) * a + 1;
    ctx.beginPath(); ctx.arc(0, W * 0.9, W, -Math.PI / 2 - 1.0 * sw, -Math.PI / 2 + 1.0 * sw); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = (big ? 3.5 : 2.4) * a + 0.4;
    ctx.beginPath(); ctx.arc(0, W * 0.9, W, -Math.PI / 2 - 0.95 * sw, -Math.PI / 2 + 0.95 * sw); ctx.stroke();
    if (f.k === 'cdo' || f.k === 'cdo3') { // chém rộng: thêm nhát ngang
        ctx.strokeStyle = `rgba(163,255,92,${0.7 * a})`; ctx.lineWidth = 3 * a + 0.5;
        ctx.beginPath(); ctx.moveTo(-W * sw, -4); ctx.lineTo(W * sw, 4); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    // tia lửa văng
    for (let i = 0; i < (big ? 12 : 7); i++) {
        const an = njaR(f.x + 3, i) * Math.PI * 2, r = 6 + age * (1.5 + njaR(f.y, i) * 2.5);
        ctx.fillStyle = `rgba(${i % 3 ? '57,255,136' : '255,255,255'},${a})`;
        ctx.fillRect(Math.cos(an) * r, Math.sin(an) * r, 2, 2);
    }
    ctx.restore();
    if (f.thr) { // xuyên qua: tia dọc sáng
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, f.y + 50, 0, f.y - 50);
        g.addColorStop(0, 'rgba(57,255,136,0)'); g.addColorStop(0.5, `rgba(234,255,242,${0.8 * a})`); g.addColorStop(1, 'rgba(57,255,136,0)');
        ctx.fillStyle = g; ctx.fillRect(f.x - 2, f.y - 50, 4, 100);
        ctx.restore();
    }
}
// Bom khói: khói xám-lục ở chỗ cũ & chỗ mới + vệt dịch chuyển
function njaSmokeDraw(f) {
    const [age, k] = njaFxAge(f), seed = f.seed || 1, a = 1 - k;
    ctx.save();
    [[f.x, 1], [f.x2, 0.7]].forEach(([x, m], j) => {
        if (x === undefined) return;
        const n = f.big ? 12 : 9;
        for (let i = 0; i < n; i++) {
            const an = njaR(seed + j, i) * Math.PI * 2, rr = (6 + 22 * Math.sqrt(k) * (0.5 + njaR(seed, i + 9))) * m;
            const r = (7 + 9 * k + 4 * njaR(seed, i + 20)) * m;
            const px = x + Math.cos(an) * rr, py = f.y + Math.sin(an) * rr * 0.7 - age * 0.25;
            const g = ctx.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, `rgba(200,210,205,${0.55 * a})`); g.addColorStop(0.6, `rgba(130,150,140,${0.35 * a})`); g.addColorStop(1, 'rgba(90,110,100,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        }
    });
    if (f.x2 !== undefined && age < 12) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(57,255,136,${1 - age / 12})`; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
}
// Rút kiếm: vòng bung + loé dọc
function njaDrawDraw(f) {
    const [, k] = njaFxAge(f), p = f.side === 1 ? p1 : p2;
    if (!p) return;
    const x = njaCx(p), y = njaCy(p), col = f.gold ? '163,255,92' : '57,255,136';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${col},${1 - k})`; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 8 + 40 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 30 * (1 - k), y + 18); ctx.lineTo(x + 30 * (1 - k), y - 18); ctx.stroke();
    ctx.restore();
}
// Phản cận chiến: chữ X + vòng
function njaParryDraw(f) {
    const [, k] = njaFxAge(f), a = 1 - k, R = (f.big ? 26 : 16) * (0.6 + k);
    ctx.save(); ctx.translate(f.x, f.y); ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 14;
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3 * a + 0.5;
    ctx.beginPath(); ctx.moveTo(-R, -R); ctx.lineTo(R, R); ctx.moveTo(R, -R); ctx.lineTo(-R, R); ctx.stroke();
    ctx.strokeStyle = `rgba(57,255,136,${a})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
}
// Vung kiếm trước mũi (kiếm khí / quạt phi tiêu)
function njaArcDraw(f) {
    const [, k] = njaFxAge(f), p = f.side === 1 ? p1 : p2;
    if (!p) return;
    const x = njaCx(p), y = njaCy(p), d = f.dir || -1, R = (f.big ? 34 : 24), a = 1 - k;
    const base = d < 0 ? -Math.PI / 2 : Math.PI / 2, sw = (f.fan ? 0.9 : 1.3) * (f.flip ? -1 : 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 12;
    ctx.strokeStyle = `rgba(185,255,217,${a})`; ctx.lineWidth = (f.big ? 5 : 3) * a + 0.5;
    const a0 = base - sw, a1 = base - sw + 2 * sw * Math.min(1, k * 3);
    ctx.beginPath(); ctx.arc(x, y, R, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.restore();
}
// Trăm nhát chém (Nhất Kiếm phản cận chiến)
function njaThousandDraw(f) {
    const [age, k] = njaFxAge(f), a = Math.min(1, (1 - k) * 2), seed = f.seed || 1;
    ctx.save(); ctx.translate(f.x, f.y); ctx.globalCompositeOperation = 'lighter';
    const n = 16;
    for (let i = 0; i < n; i++) {
        if ((age + i) % 3 === 0) continue;
        const an = njaR(seed + age, i) * Math.PI, L = 14 + 22 * njaR(seed, i + age * 3);
        const ox = (njaR(seed, i + 40) - 0.5) * 30, oy = (njaR(seed, i + 70) - 0.5) * 24;
        ctx.strokeStyle = i % 2 ? `rgba(255,255,255,${a})` : `rgba(57,255,136,${a})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ox - Math.cos(an) * L, oy - Math.sin(an) * L); ctx.lineTo(ox + Math.cos(an) * L, oy + Math.sin(an) * L); ctx.stroke();
    }
    ctx.restore();
}
// Phản tia laser
function njaBeamRefDraw(f) {
    const [, k] = njaFxAge(f), a = 1 - k;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(57,255,136,${0.6 * a})`; ctx.lineWidth = 10 * a + 1; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 2.5 * a + 0.5;
    ctx.beginPath(); ctx.moveTo(f.x, f.y);
    for (let i = 1; i <= 8; i++) { const q = i / 8; ctx.lineTo(f.x + (f.x2 - f.x) * q + (i < 8 ? (njaR(f.x + i, f.life) - 0.5) * 10 : 0), f.y + (f.y2 - f.y) * q); }
    ctx.stroke();
    ctx.restore();
}
// Diệt Long Trảm mở màn: tối nền + cột năng lượng
function njaRoarDraw(f) {
    const [age, k] = njaFxAge(f), p = f.side === 1 ? p1 : p2;
    if (!p) return;
    const a = Math.min(1, age / 8) * (1 - k);
    ctx.save();
    if (typeof EvoA !== 'undefined') EvoA.dim(0.35 * a, '2,20,10');
    ctx.globalCompositeOperation = 'lighter';
    const x = njaCx(p), y = njaCy(p), d = njaDir(p), h = 120 * Math.min(1, age / 10);
    const g = ctx.createLinearGradient(0, y, 0, y + d * h);
    g.addColorStop(0, `rgba(57,255,136,${0.6 * a})`); g.addColorStop(1, 'rgba(57,255,136,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 14, Math.min(y, y + d * h), 28, h);
    for (let i = 0; i < 3; i++) { const q = (k * 2 + i / 3) % 1; ctx.strokeStyle = `rgba(185,255,217,${a * (1 - q)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + d * q * 80, 16 + 20 * q, 6 + 6 * q, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
}
// Mở Nộ: vệt chém chéo màn hình
function njaUltOpenDraw(f) {
    const [age, k] = njaFxAge(f), W = canvas.width, H = canvas.height;
    const a = (1 - k);
    ctx.save();
    if (typeof EvoA !== 'undefined') EvoA.dim(0.45 * a, '2,20,10');
    ctx.globalCompositeOperation = 'lighter';
    const s = Math.min(1, age / 8);
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 3 + 6 * a; ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.moveTo(W * (0.05), H * (0.85)); ctx.lineTo(W * (0.05 + 0.9 * s), H * (0.85 - 0.7 * s)); ctx.stroke();
    ctx.strokeStyle = `rgba(57,255,136,${0.6 * a})`; ctx.lineWidth = 14 * a;
    ctx.beginPath(); ctx.moveTo(W * 0.05, H * 0.85); ctx.lineTo(W * (0.05 + 0.9 * s), H * (0.85 - 0.7 * s)); ctx.stroke();
    if (f.b) for (let i = 0; i < 8; i++) njaStar(W * njaR(f.seed, i), H * njaR(f.seed, i + 9), 7, age * 0.3 + i, a * 0.8);
    ctx.restore();
}

// ---------- Thực thể ----------
function njaDrawLog(l) {
    const cx = l.x + l.w / 2, cy = l.y + l.h / 2;
    ctx.save();
    if (l.boom > 0) {
        const k = l.boom / 26;
        for (let i = 0; i < 6; i++) {
            const an = i * 1.05, r = 4 + 22 * k;
            ctx.fillStyle = `rgba(150,110,70,${1 - k})`;
            ctx.save(); ctx.translate(cx + Math.cos(an) * r, cy + Math.sin(an) * r); ctx.rotate(an + k * 5); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore();
        }
        ctx.restore(); return;
    }
    const bob = Math.sin(l.t * 0.15) * 1;
    ctx.translate(cx, cy + bob); ctx.rotate(-0.25);
    const g = ctx.createLinearGradient(0, -7, 0, 7);
    g.addColorStop(0, '#c08a52'); g.addColorStop(0.5, '#8a5a2b'); g.addColorStop(1, '#5b3a1a');
    ctx.fillStyle = g; TA.rr(-11, -6.5, 22, 13, 5); ctx.fill();
    ctx.fillStyle = '#e3c193'; ctx.beginPath(); ctx.ellipse(11, 0, 3.2, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(11, 0, 1.6, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(57,255,136,0.85)'; ctx.lineWidth = 1.2; // bùa dán
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(-4, -6.5, 5, 13); ctx.strokeRect(-4, -6.5, 5, 13);
    ctx.restore();
    if (l.life - l.t < 60 && Math.floor(l.t / 6) % 2) { ctx.save(); ctx.strokeStyle = 'rgba(57,255,136,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
function njaDrawDragon(dg) {
    if (dg.delay > 0 || !dg.trail || dg.trail.length < 4) return;
    const tr = dg.trail, n = tr.length / 2, fade = dg.hit ? Math.max(0, 1 - dg.hit / 18) : 1, tt = njaNow();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // thân rồng: dải dày dần về đầu
    for (let i = n - 1; i > 0; i--) {
        const q = 1 - i / n, x0 = tr[i * 2], y0 = tr[i * 2 + 1], x1 = tr[i * 2 - 2], y1 = tr[i * 2 - 1];
        ctx.strokeStyle = `rgba(57,255,136,${(0.25 + 0.6 * q) * fade})`; ctx.lineWidth = 3 + 11 * q;
        ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        if (i % 3 === 0) { ctx.fillStyle = `rgba(234,255,242,${0.7 * q * fade})`; ctx.beginPath(); ctx.arc(x1, y1, 1.5 + 2 * q, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.shadowBlur = 0;
    // đầu rồng
    const hx = tr[0], hy = tr[1], ang = Math.atan2(tr[1] - tr[3], tr[0] - tr[2]);
    ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = `rgba(185,255,217,${0.95 * fade})`;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(4, -7); ctx.lineTo(-6, -6); ctx.lineTo(-8, 0); ctx.lineTo(-6, 6); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(57,255,136,${fade})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-13, -12); ctx.moveTo(-4, 6); ctx.lineTo(-13, 12); ctx.stroke(); // sừng
    ctx.beginPath(); ctx.moveTo(10, 3); ctx.quadraticCurveTo(18, 10 + Math.sin(tt * 12) * 3, 22, 6); ctx.stroke(); // râu
    ctx.fillStyle = `rgba(255,255,255,${fade})`; ctx.beginPath(); ctx.arc(3, -3, 1.5, 0, Math.PI * 2); ctx.arc(3, 3, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
function njaDrawGiant(g) {
    ctx.save();
    if (g.t <= g.warn) { // cảnh báo dọc làn địch
        const k = g.t / g.warn;
        ctx.fillStyle = `rgba(57,255,136,${0.08 + 0.12 * k})`; ctx.fillRect(0, g.y - g.r, canvas.width, g.r * 2);
        ctx.strokeStyle = `rgba(57,255,136,${0.5 + 0.4 * k})`; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -g.t * 2 * g.dirx; ctx.lineWidth = 1.5;
        ctx.strokeRect(0, g.y - g.r, canvas.width, g.r * 2); ctx.setLineDash([]);
        ctx.restore(); return;
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 3; i++) njaStar(g.x - g.dirx * i * 14, g.y, g.r * (1 - i * 0.12), g.t * 0.5 - i, 0.22 / i);
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = NJA_C.neon; ctx.shadowBlur = 18;
    njaStar(g.x, g.y, g.r, g.t * 0.5, 1);
    ctx.restore();
}

// ---------- HUD cường hoá & kiểu bắn ----------
function njaEmpowerState(p) {
    if (p.njaUltA > 0) return { pct: p.njaUltA / NJA_ULT_T, ready: true, label: 'NHẤT KIẾM', color: NJA_C.neon, btnIcon: '⚔' };
    if (p.njaUltB > 0) return { pct: p.njaUltB / NJA_ULT_T, ready: true, label: 'BÁCH ẢNH', color: NJA_C.neon, btnIcon: '✴' };
    if (p.njaFocus > 0) return { pct: p.njaFocus / Math.max(1, p.njaFocusMax), ready: true, label: 'TẬP TRUNG · NHẤP CHÉM', color: NJA_C.neon, btnIcon: '⚔' };
    if (p.njaCdo > 0) { const n = (p.njaCdoN || 0) % 3; return { pct: p.njaCdo / NJA.CDO_T, ready: n === 2, label: `CHẤP ĐẠO ${n}/3`, color: NJA_C.lime, segments: 3, lit: n, btnIcon: '🗡' }; }
    if (p.njaCd > 0) return { pct: 1 - p.njaCd / Math.max(1, p.njaCdMax || NJA.CD), ready: false, label: 'RÚT KIẾM', color: '#64748b', btnIcon: '✦' };
    return { pct: 1, ready: false, label: 'GIỮ 0.5s · RÚT KIẾM', color: NJA_C.neon, idle: true, btnIcon: '✦' };
}
window.addEventListener('load', () => {
    if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('ninja', njaEmpowerState);
    if (typeof registerFireStyle === 'function') registerFireStyle('ninja', { style: 'throw', color: NJA_C.neon, muzzles: [[0, -14]] });
});
