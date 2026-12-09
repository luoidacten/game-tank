// ==========================================
// HỒ LY (ho_ly) — Evo 4: SKILL + NỘ theo dạng đang dùng (Evo 3 Hồ Biến ở logic.js)
// ------------------------------------------
// Skill (CD 12s):
//   Người: HỒ HỎA LIÊN HOA — gọi 6 ngọn lửa, cứ 0.25s một ngọn tự lao vào địch (1+4: 8 ngọn).
//   Cáo:   HỒ ẢNH TAM BỘ — 3 bóng cáo lao chéo vào địch (mỗi bóng có vòng cảnh báo), quất đuôi tròn.
// Nộ: +2 mỗi lửa trúng, +3 mỗi đòn thường trúng, +10 mỗi lần Mê Hồn Dẫn, +3 mỗi Phi Hồ, thời gian 0.8/s.
// Tuyệt Kỹ:
//   Người: CỬU VĨ MÊ HỒN TRẬN — 9 đuôi xoè, mưa cánh hoa lửa toàn sân, địch MÊ HỒN DẪN ngay 2s,
//          9 ngọn lửa lần lượt đâm vào (ngân sách ≤ 60% máu tối đa địch).
//   Cáo:   CỬU VĨ THIÊN HỒ — hoá cáo 9 đuôi khổng lồ 6s: mỗi nhấp quất vòng đuôi lớn (không tốn đạn),
//          kết thúc bằng CÚ VỒ có vòng cảnh báo 0.6s (3 dame; tổng ≤ 60% máu tối đa địch).
// Hiệu ứng: EvoPilotFx (đã có trong NET_CLASSES) với kind 'hlWhip' | 'hlBloom' | 'hlUltH' | 'hlUltF' | 'hlPounce'.
// ==========================================
const HL_ULT_H = 210, HL_ULT_F = 360, HL_POUNCE = { W: 36, O: 12, H: 10, B: 16, R: 80 };

// Thiên Hồ: đếm ngược, hết giờ -> cú vồ
function hlUltFoxTick(p) {
    if (--p.hlUltFox > 0) return;
    p.hlUltFox = 0;
    const e = hlEnemy(p);
    if (!e || e.hp <= 0 || p.hp <= 0) return;
    if (p.hlAct) { p.y = p.hlAct.y0; p.hlAct = null; }
    p.hlAct = { k: 'pounce', t: 0, x0: Math.round(hlCx(p)), x: Math.round(hlClampX(hlCx(e))), y0: p.y, ty: hlFrontY(p, e), sy: Math.round(hlCy(e)), air: 0 };
    hlText(p, '🦊 CỬU VĨ · VỒ!', HL_C.rose, 14, 10);
    hlSfx('playPowerup');
}
function hlPounceTick(p, e, a) {
    const P = HL_POUNCE;
    if (a.t <= P.W) return;
    if (a.t <= P.W + P.O) {
        a.air = 1;
        const k = 1 - Math.pow(1 - (a.t - P.W) / P.O, 2);
        p.y = a.y0 + (a.ty - a.y0) * k;
        p.x = Math.max(0, Math.min(canvas.width - p.w, a.x0 + (a.x - a.x0) * k - p.w / 2));
        if (a.t === P.W + P.O) {
            a.air = 0;
            const sc = p.damage / 0.9;
            if (hlCircleHit(e, a.x, a.sy, P.R)) {
                if (typeof EvoA !== 'undefined' && p.evoPilot) EvoA.hit(p, e, 3 * sc, 0, { isPiercing: true });
                else e.takeDamage(3 * sc, p, { isPiercing: true });
                hlAddCharm(p, e, 40);
            }
            if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, P.R, 2 * sc, 'explosion');
            if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'hlWhip', 40, { x: a.x, y: a.sy, r: P.R, pow: 1, ult: 1, dir: hlDir(p), big: 1 });
            explosions.push(new Explosion(a.x, a.sy, 70, 'rgba(167,139,250,', 0, p));
            spawnSparkParticles(a.x, a.sy, HL_C.rose, 24);
            triggerScreenShake(12, 18);
            hlSfx('playExplosion');
        }
        return;
    }
    if (a.t <= P.W + P.O + P.H) return;
    const k = Math.min(1, (a.t - P.W - P.O - P.H) / P.B);
    p.y = a.ty + (a.y0 - a.ty) * k;
    if (k >= 1) { p.y = a.y0; p.hlAct = null; }
}

// ---------- Vẽ: bóng cáo ma (dùng cho Hồ Ảnh Tam Bộ, Thiên Hồ, kết liễu) ----------
function hlGhostFox(x, y, s, ang, a, t, tails) {
    if (a <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.scale(s, s);
    ctx.globalAlpha *= a;
    ctx.globalCompositeOperation = 'lighter';
    const n = tails || 1;
    for (let i = 0; i < n; i++) {
        const sp = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2.2, sw = Math.sin(t * 3 + i) * 0.15;
        ctx.save(); ctx.translate(0, 6); ctx.rotate(sp + sw);
        const g = ctx.createLinearGradient(0, 0, 0, 14);
        g.addColorStop(0, 'rgba(109,40,217,0.6)'); g.addColorStop(1, 'rgba(196,181,253,0.9)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-2, 0); ctx.bezierCurveTo(-5, 5, -3, 11, 0, 15); ctx.bezierCurveTo(4, 11, 5, 5, 2, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
    }
    ctx.fillStyle = 'rgba(139,92,246,0.75)';
    ctx.beginPath(); ctx.ellipse(0, 1, 5.5, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(221,214,254,0.85)';
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(4.5, -7); ctx.lineTo(3.5, -4); ctx.lineTo(-3.5, -4); ctx.lineTo(-4.5, -7); ctx.closePath(); ctx.fill();
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 2, -8); ctx.lineTo(sd * 6, -13); ctx.lineTo(sd * 5, -5.5); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -8, 1.6, 0.9); ctx.fillRect(1.4, -8, 1.6, 0.9);
    ctx.restore();
}
function hlDrawShade(f) {
    const t = f.t / 60;
    ctx.save();
    if (f.ph === 'warn' || f.ph === 'go') {
        const k = f.ph === 'warn' ? f.t / 22 : 1;
        ctx.fillStyle = `rgba(167,139,250,${0.08 + 0.16 * k})`;
        ctx.beginPath(); ctx.arc(f.tx, f.ty, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(196,181,253,${0.5 + 0.4 * k})`; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -f.t;
        ctx.beginPath(); ctx.arc(f.tx, f.ty, f.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * k})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(f.tx, f.ty, f.r * (1 - k) + 3, 0, Math.PI * 2); ctx.stroke();
    }
    if (f.ph !== 'wait') {
        const ang = Math.atan2(f.ty - f.sy, f.tx - f.sx);
        const a = f.ph === 'warn' ? Math.min(1, f.t / 8) : (f.ph === 'fade' ? 1 - f.t / 14 : 1);
        if (f.ph === 'go') for (let i = 1; i <= 3; i++) {
            const q = Math.max(0, f.t / 10 - i * 0.12);
            hlGhostFox(f.sx + (f.tx - f.sx) * q, f.sy + (f.ty - f.sy) * q, 1.1, ang, 0.25 / i, t, 3);
        }
        hlGhostFox(f.x, f.y, 1.25, ang, a * 0.95, t, 3);
    }
    ctx.restore();
}

// ---------- Hiệu ứng ----------
(function () {
    const E = EvoBodyKit.effects;
    // Vòng quất đuôi: đuôi lửa quét một vòng tròn + vòng sóng
    E.hlWhip = {
        draw(f) {
            const age = f.maxLife - f.life, k = age / f.maxLife, t = age / 60;
            const col = f.pow || f.ult ? '244,114,182' : '167,139,250';
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            // sóng tròn
            ctx.strokeStyle = `rgba(${col},${0.8 * (1 - k)})`; ctx.lineWidth = (f.big ? 7 : 4) * (1 - k) + 1;
            ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.7 + 0.35 * k), 0, Math.PI * 2); ctx.stroke();
            // vệt đuôi quét (cung dày, đầu sáng)
            const sweep = Math.min(1, k * 1.8), a0 = -Math.PI / 2 * f.dir, a1 = a0 + Math.PI * 2 * sweep;
            const N = 16;
            for (let i = 0; i < N; i++) {
                const q = i / N, ang = a0 + (a1 - a0) * q;
                ctx.fillStyle = `rgba(${q > 0.85 ? '255,255,255' : col},${(0.15 + 0.7 * q) * (1 - k * 0.7)})`;
                ctx.beginPath(); ctx.arc(f.x + Math.cos(ang) * f.r * 0.85, f.y + Math.sin(ang) * f.r * 0.85, 3 + 5 * q * (f.big ? 1.6 : 1), 0, Math.PI * 2); ctx.fill();
            }
            ctx.shadowBlur = 0;
            // lửa + cánh hoa văng
            const n = f.pow || f.ult ? 10 : 6;
            for (let i = 0; i < n; i++) {
                const ang = i * Math.PI * 2 / n + f.x * 0.01, r = f.r * (0.4 + k * 0.9);
                if (i % 2 && (f.pow || f.ult)) hlPetal(f.x + Math.cos(ang) * r, f.y + Math.sin(ang) * r, 3, ang + k * 6, 1 - k);
                else hlFlame(f.x + Math.cos(ang) * r, f.y + Math.sin(ang) * r, 2.6, t, i, ang, 1 - k);
            }
            ctx.restore();
        },
    };
    // Nổ hoa lửa (Hồ Mị Tiễn trúng)
    E.hlBloom = {
        draw(f) {
            const age = f.maxLife - f.life, k = age / f.maxLife, t = age / 60;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 8; i++) {
                const ang = i * Math.PI / 4 + k * 0.8, r = 6 + 26 * Math.sqrt(k);
                hlPetal(f.x + Math.cos(ang) * r, f.y + Math.sin(ang) * r, 5 * (1 - k * 0.4), ang + Math.PI / 2, 1 - k, i % 2 ? HL_C.rose : HL_C.petal);
            }
            hlRing(f.x, f.y, 8 + 30 * k, `rgba(167,139,250,${1 - k})`, 3 * (1 - k) + 0.5);
            hlFlame(f.x, f.y, 6 * (1 - k) + 1, t, 3, -Math.PI / 2, 1 - k);
            ctx.restore();
        },
    };
    // CỬU VĨ MÊ HỒN TRẬN: tối nền chàm, 9 đuôi xoè sau Hồ Ly, mưa cánh hoa lửa toàn sân
    E.hlUltH = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, t = age / 60;
            const a = Math.min(1, age / 14) * Math.min(1, f.life / 24), W = canvas.width, H = canvas.height;
            if (!p) return;
            ctx.save();
            if (typeof EvoA !== 'undefined') EvoA.dim(0.5 * a, '14,8,40');
            ctx.globalAlpha = a;
            // 9 đuôi khổng lồ
            const cx = hlCx(p), cy = hlCy(p), dir = hlDir(p), grow = Math.min(1, age / 30);
            for (let i = 0; i < 9; i++) {
                const sp = (i / 8 - 0.5) * 2.6 + Math.sin(t * 2 + i) * 0.06, base = dir < 0 ? Math.PI / 2 : -Math.PI / 2;
                const ang = base + sp, L = (70 + 18 * Math.sin(i * 1.7)) * grow;
                const tx = cx + Math.cos(ang) * L, ty = cy + Math.sin(ang) * L;
                const mx = cx + Math.cos(ang - 0.35) * L * 0.55, my = cy + Math.sin(ang - 0.35) * L * 0.55;
                const g = ctx.createLinearGradient(cx, cy, tx, ty);
                g.addColorStop(0, 'rgba(76,29,149,0.0)'); g.addColorStop(0.5, 'rgba(124,58,237,0.55)'); g.addColorStop(1, 'rgba(221,214,254,0.85)');
                ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 11 * grow;
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
                hlFlame(tx, ty, 5 * grow, t, i, ang, 0.95);
            }
            // mưa cánh hoa lửa
            const n = (typeof EvoA !== 'undefined' && EvoA.low()) ? 22 : 44;
            for (let i = 0; i < n; i++) {
                const r1 = hlR(f.seed || 1, i), r2 = hlR(f.seed || 1, i + 50), sp = 1.2 + r2 * 1.6;
                const y = ((r2 * H + age * sp) % (H + 20)) - 10, x = r1 * W + Math.sin(age * 0.04 + i) * 14;
                if (i % 3 === 0) hlFlame(x, y, 2.6, t, i, Math.PI / 2 + 0.3, 0.8);
                else hlPetal(x, y, 3.2, age * 0.05 + i, 0.85, i % 2 ? HL_C.rose : HL_C.petal);
            }
            // trận đồ vòng tròn dưới chân địch
            const e = hlEnemy(p);
            if (e && e.hp > 0) {
                const ex = hlCx(e), ey = hlCy(e);
                ctx.globalCompositeOperation = 'lighter';
                hlRing(ex, ey, 34 + 4 * Math.sin(t * 5), 'rgba(244,114,182,0.75)', 2);
                ctx.strokeStyle = 'rgba(196,181,253,0.6)'; ctx.lineWidth = 1.2;
                ctx.beginPath();
                for (let i = 0; i <= 9; i++) { const ang = t * 1.5 + i * Math.PI * 4 / 9; const x = ex + Math.cos(ang) * 30, y = ey + Math.sin(ang) * 30; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
                ctx.stroke();
            }
            ctx.restore();
        },
    };
    // CỬU VĨ THIÊN HỒ: bóng cáo 9 đuôi khổng lồ bao quanh xe
    E.hlUltF = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, t = age / 60;
            if (!p) return;
            const a = Math.min(1, age / 18) * Math.min(1, f.life / 30);
            ctx.save();
            if (age < 30 && typeof EvoA !== 'undefined') EvoA.dim(0.35 * (1 - age / 30), '14,8,40');
            hlGhostFox(hlCx(p), hlCy(p), 3.0 + 0.1 * Math.sin(t * 4), hlDir(p) < 0 ? -Math.PI / 2 : Math.PI / 2, 0.5 * a, t, 9);
            hlRing(hlCx(p), hlCy(p), 40 + 3 * Math.sin(t * 6), `rgba(244,114,182,${0.5 * a})`, 1.5);
            ctx.restore();
        },
    };
    // Cảnh báo cú vồ (vẽ từ hlAct — xem CharHooks draw bọc bên dưới)
})();

// Vẽ cảnh báo cú vồ Thiên Hồ (bọc hook draw sẵn có của Hồ Ly)
(function () {
    const h = CharHooks.registry.ho_ly, old = h.draw;
    h.draw = function () {
        if (old) old.apply(this, arguments);
        const a = this.hlAct;
        if (!a || a.k !== 'pounce') return;
        const P = HL_POUNCE, k = Math.min(1, a.t / P.W), t = (this.hlTick || 0) / 60;
        if (a.t > P.W + P.O) return;
        ctx.save();
        ctx.fillStyle = `rgba(244,114,182,${0.12 + 0.22 * k})`;
        ctx.beginPath(); ctx.arc(a.x, a.sy, P.R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(244,114,182,${0.6 + 0.4 * k})`; ctx.lineWidth = 2.5; ctx.setLineDash([8, 5]); ctx.lineDashOffset = -a.t * 1.5;
        ctx.beginPath(); ctx.arc(a.x, a.sy, P.R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * k})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(a.x, a.sy, P.R * (1 - k) + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.font = 'bold 12px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = HL_C.rose;
        ctx.fillText('⚠ VỒ', a.x, a.sy + 4 + Math.sin(t * 12) * 1.5);
        ctx.restore();
    };
})();

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    K.register('ho_ly', {
        balance: { '1+3': {}, '1+4': {}, '2+3': {}, '2+4': {}, '3+4': {}, '1+2+3+4': {} },
        setup(p) { Object.assign(p.evoPilot, { hlReserve: 0 }); p.hlUltName = ''; },
        update(p) {
            if (p.hlUltName && p.ultBannerTicks > 0) { p.ultBannerName = p.hlUltName; p.hlUltName = ''; }
        },
        skill(p) {
            const e = K.enemy(p);
            if (!e || e.hp <= 0 || p.hlAct) return false;
            if (hlIsFox(p)) {
                for (let i = 0; i < 3; i++) bodyEffects.push(new HoLyShade(p, i, 3));
                hlText(p, '🦊 HỒ ẢNH TAM BỘ', HL_C.violet, 13, 10);
            } else {
                const n = K.combo(p, '1+4') ? 8 : 6;
                if (!p.hlFires) p.hlFires = [];
                for (let i = 0; i < n; i++) p.hlFires.push({ a: +((i * Math.PI * 2) / n).toFixed(3), t: HL.LIFE - 10 - i * 15, st: 0, x: 0, y: 0, k: 1 });
                hlText(p, '🔥 HỒ HỎA LIÊN HOA', HL_C.violet, 13, 10);
            }
            spawnSparkParticles(hlCx(p), hlCy(p), HL_C.violet, 14);
            hlSfx('playPowerup');
        },
        ultimate(p) {
            const e = K.enemy(p), big = K.combo(p, '1+2+3+4');
            if (!e || e.hp <= 0) return false;
            EvoA.budget(p, 0.6);
            if (hlIsFox(p) || p.hlFox) {
                const T = HL_ULT_F + (big ? 120 : 0);
                p.hlUltFox = T; p.hlFox = 1;
                p.evoPilot.hlReserve = Math.min(3 * p.damage / 0.9, e.maxHp * 0.3);
                EvoA.cap(p, T + 80);
                K.fx(p, 'hlUltF', T + 70, {});
                p.hlUltName = 'CỬU VĨ THIÊN HỒ';
                p.hlFormFx = 34;
            } else {
                const n = big ? 12 : 9;
                EvoA.cap(p, HL_ULT_H + 60);
                hlLead(p, e, 120, true);
                if (!p.hlFires) p.hlFires = [];
                for (let i = 0; i < n; i++) p.hlFires.push({ a: +((i * Math.PI * 2) / n).toFixed(3), t: HL.LIFE - 30 - i * 12, st: 0, x: 0, y: 0, k: 2 });
                K.fx(p, 'hlUltH', HL_ULT_H, { seed: 1 + (p.hlTick || 0) % 89 });
                p.hlUltName = 'CỬU VĨ MÊ HỒN TRẬN';
            }
            triggerScreenShake(6, 12);
            hlSfx('playPowerup');
        },
        botSkill(p, e) { return hlIsFox(p) ? Math.abs(hlCx(e) - hlCx(p)) < 90 : e.hp > 0; },
    });
})();

EvoFx.theme('ho_ly', {
    c1: '#a78bfa', c2: '#f472b6', dark: '#120a2e', slogan: 'Lửa cáo dẫn lối — hồn đã thuộc về ta',
    sfx: [[0, 660, 'sine', 0.3, 0.05], [140, 990, 'triangle', 0.3, 0.05], [320, 1320, 'sine', 0.4, 0.05], [600, 180, 'sawtooth', 0.5, 0.08]],
    icon(g, mode) {
        g.lineWidth = 2;
        if (mode === 'ult') { // 9 đuôi xoè
            for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + 0.7 * i / 8); g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(Math.cos(a) * 6 - 3, 6 - Math.sin(a) * 6, Math.cos(a) * 12, 6 - Math.sin(a) * 14); g.stroke(); }
        } else { // ngọn lửa cáo
            g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(9, 8, 7, -2, 2, -11); g.bezierCurveTo(1, -4, -8, -4, -8, 4); g.quadraticCurveTo(-7, 10, 0, 10); g.fill();
        }
    },
});
