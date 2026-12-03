// ==========================================
// ẢNH KIẾM (anh_kiem) — Hình ảnh: xe kiếm khách, vùng Đoạt Kiếm, bóng lướt, đạn kiếm khí, HUD
// ==========================================
const AK_RED = '#f43f5e', AK_PINK = '#fda4af', AK_INK = '#0b0f17';

// Một nhát kiếm khí (lưỡi cong) tại (x, y), dài len, hướng dir (-1 lên, 1 xuống)
function akBlade(x, y, len, wid, dir, color, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(x, y); if (dir > 0) ctx.scale(1, -1);
    ctx.shadowColor = color; ctx.shadowBlur = 12;
    const g = ctx.createLinearGradient(0, -len / 2, 0, len / 2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -len / 2);
    ctx.quadraticCurveTo(wid, -len * 0.1, wid * 0.35, len / 2);
    ctx.lineTo(-wid * 0.35, len / 2);
    ctx.quadraticCurveTo(-wid, -len * 0.1, 0, -len / 2);
    ctx.fill();
    ctx.restore();
}

BulletHooks.register('anh_kiem', {
    draw(b) {
        const dir = b.vy > 0 ? 1 : -1, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        const c = b.akSteal ? (b.color || '#fbbf24') : (b.akCounter ? AK_RED : (b.owner && b.owner.id === 2 ? '#fb7185' : '#e2e8f0'));
        // vệt gió sau đạn
        ctx.save();
        ctx.strokeStyle = b.akCounter ? 'rgba(244,63,94,0.45)' : 'rgba(226,232,240,0.25)';
        ctx.lineWidth = b.akCounter ? 3 : 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - dir * (b.akCounter ? 46 : 26)); ctx.stroke();
        ctx.restore();
        akBlade(cx, cy, b.h + (b.akCounter ? 10 : 4), b.w + (b.akCounter ? 6 : 3), dir, c);
        if (b.akPow) akBlade(cx, cy, b.h + 12, b.w + 8, dir, '#fbbf24', 0.5);
    },
});

Object.assign(CharHooks.registry.anh_kiem, {
    draw() {
        const p = this, e = akEnemy(p), cx = p.x + p.w / 2, dir = p.id === 1 ? -1 : 1;
        const t = (p.akTick || 0), front = p.id === 1 ? p.y : p.y + p.h;
        ctx.save();
        // 1) Vùng Đoạt Kiếm (cả 2 bên đều thấy) — có lớp mới hiện
        if (p.akStacks > 0 && !(p.empT > 0) && e) {
            const ey = p.id === 1 ? e.y + e.h + 4 : e.y - 4, inZ = akInZone(p, e), wind = p.akWind > 0;
            const half = AK_ZONE + 14, top = Math.min(front, ey), hgt = Math.abs(ey - front);
            const a = (inZ ? 0.16 : 0.07) + (wind ? 0.12 : 0) + 0.03 * Math.sin(t * 0.15);
            const g = ctx.createLinearGradient(0, front, 0, ey);
            g.addColorStop(0, `rgba(244,63,94,${a * 0.4})`); g.addColorStop(1, `rgba(244,63,94,${a})`);
            ctx.fillStyle = g; ctx.fillRect(cx - half, top, half * 2, hgt);
            ctx.strokeStyle = `rgba(253,164,175,${inZ ? 0.75 : 0.35})`; ctx.lineWidth = 1;
            ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 0.6 * dir;
            ctx.beginPath(); ctx.moveTo(cx - half, front); ctx.lineTo(cx - half, ey); ctx.moveTo(cx + half, front); ctx.lineTo(cx + half, ey); ctx.stroke();
            ctx.setLineDash([]);
            // vạch khoá trên làn địch
            ctx.strokeStyle = inZ ? AK_RED : 'rgba(253,164,175,0.5)'; ctx.lineWidth = inZ ? 2.5 : 1.5;
            ctx.beginPath(); ctx.moveTo(cx - half, ey); ctx.lineTo(cx - half + 8, ey); ctx.moveTo(cx + half, ey); ctx.lineTo(cx + half - 8, ey); ctx.stroke();
            if (inZ) {
                ctx.font = 'bold 11px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = AK_RED;
                ctx.shadowColor = AK_RED; ctx.shadowBlur = 8;
                ctx.fillText(p.akStacks > 1 ? '⚔×2' : '⚔', e.x + e.w / 2, p.id === 1 ? e.y - 8 : e.y + e.h + 16);
                ctx.shadowBlur = 0;
            }
        }
        // 2) Bóng lướt
        if (p.akTrail && p.akTrail.length) {
            p.akTrail.forEach((x, i) => {
                const k = (i + 1) / (p.akTrail.length + 1);
                ctx.globalAlpha = 0.35 * k;
                ctx.fillStyle = i % 2 ? AK_PINK : '#e2e8f0';
                ctx.fillRect(x + 4, p.y + 4, p.w - 8, p.h - 8);
            });
            ctx.globalAlpha = 1;
        }
        // 3) Rút kiếm: cung tiến độ quanh xe
        if (p.akWind > 0) {
            const k = 1 - p.akWind / Math.max(1, p.akWindMax || AK_WIND);
            ctx.strokeStyle = AK_PINK; ctx.lineWidth = 2.5; ctx.shadowColor = AK_RED; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.arc(cx, p.y + p.h / 2, p.w * 0.8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
            ctx.shadowBlur = 0;
        }
        // 4) Tăng tốc sau lướt
        if (p.akHaste > 0) {
            ctx.strokeStyle = `rgba(226,232,240,${0.25 + 0.25 * Math.sin(t * 0.4)})`; ctx.lineWidth = 1;
            for (let i = 0; i < 3; i++) {
                const x = p.x + 4 + i * (p.w - 8) / 2, y0 = p.id === 1 ? p.y + p.h + 4 : p.y - 4;
                ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 - dir * (8 + (t * 3 + i * 7) % 10)); ctx.stroke();
            }
        }
        // 5) Đoạt Kiếm thành công: nhát chém chữ X trên làn địch
        if (p.akFlash > 0 && e) {
            const k = p.akFlash / 24, ex = p.akFlashX, ey = e.y + e.h / 2;
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(244,63,94,${k})`; ctx.lineWidth = 6 * k + 1; ctx.shadowColor = AK_RED; ctx.shadowBlur = 20;
            const R = 30 + (1 - k) * 20;
            ctx.beginPath(); ctx.moveTo(ex - R, ey - R * 0.7); ctx.lineTo(ex + R, ey + R * 0.7); ctx.moveTo(ex + R, ey - R * 0.7); ctx.lineTo(ex - R, ey + R * 0.7); ctx.stroke();
            ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2 * k + 0.5; ctx.stroke();
            // vệt sáng nối từ xe tới địch
            ctx.strokeStyle = `rgba(253,164,175,${k * 0.6})`; ctx.lineWidth = 3 * k;
            ctx.beginPath(); ctx.moveTo(cx, front); ctx.lineTo(ex, ey); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
        }
        ctx.restore();
    },
});

registerTankArt('anh_kiem', (p, k) => {
    const t = k.t, ready = (p.akStacks || 0) > 0, wind = (p.akWind || 0) > 0;
    const glowC = wind ? '#ffffff' : (ready ? AK_RED : '#64748b');
    TA.treads(-15, 4, -12, 13, t, '#0b0f17', '#374151');
    // thân thon dạng mũi tên
    ctx.fillStyle = TA.metal(-11, 11, '#0b0f17', '#334155');
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(9, -6); ctx.lineTo(11, 8); ctx.lineTo(6, 13); ctx.lineTo(-6, 13); ctx.lineTo(-11, 8); ctx.lineTo(-9, -6); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle = k.team; ctx.lineWidth = 1.2; TA.glow(k.team, 6); ctx.stroke(); ctx.restore();
    // giáp lá chéo (vân mực)
    ctx.strokeStyle = 'rgba(226,232,240,0.35)'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-3, -4); ctx.moveTo(8, 2); ctx.lineTo(3, -4); ctx.moveTo(-7, 9); ctx.lineTo(-2, 5); ctx.moveTo(7, 9); ctx.lineTo(2, 5); ctx.stroke();
    // vỏ kiếm (bao) chạy dọc thân — sáng đỏ khi có Đoạt Kiếm
    ctx.fillStyle = '#111827'; TA.rr(-2.4, -6, 4.8, 17, 2); ctx.fill();
    ctx.strokeStyle = glowC; ctx.lineWidth = 1; TA.glow(glowC, ready ? 10 : 2); TA.rr(-2.4, -6, 4.8, 17, 2); ctx.stroke(); TA.noGlow();
    // chuôi kiếm + tsuba
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-3.6, 9.5, 7.2, 1.4);
    ctx.fillStyle = AK_RED; ctx.fillRect(-1.2, 11, 2.4, 3);
    // lưỡi kiếm làm nòng (đâm ra trước khi rút)
    const out = wind ? 4 + 6 * (1 - p.akWind / Math.max(1, p.akWindMax || 15)) : ((p.akMuzzle || 0) > 0 ? 8 : 2);
    ctx.fillStyle = TA.vgrad(-14 - out, -6, '#ffffff', '#94a3b8'); TA.glow(glowC, wind ? 12 : 4);
    ctx.beginPath(); ctx.moveTo(0, -16 - out); ctx.lineTo(1.6, -8); ctx.lineTo(-1.6, -8); ctx.closePath(); ctx.fill(); TA.noGlow();
    // 2 mắt cảm biến
    ctx.fillStyle = glowC; TA.glow(glowC, 6);
    ctx.fillRect(-6.5, -5, 2.2, 1.2); ctx.fillRect(4.3, -5, 2.2, 1.2); TA.noGlow();
});

// HUD nội tại: lớp Đoạt Kiếm
function akEmpowerState(p) {
    const max = akMaxStacks(p), s = p.akStacks || 0;
    if (p.akWind > 0) return { pct: 1 - p.akWind / Math.max(1, p.akWindMax || 15), ready: s > 0, label: 'RÚT KIẾM', color: '#ffffff', idle: true, btnIcon: '⚔' };
    if (s > 0) return { pct: 1, ready: true, label: 'ĐOẠT KIẾM' + (s > 1 ? ' ×' + s : ''), color: AK_RED, idle: true, btnIcon: '⚔', segments: max, lit: s };
    const regen = akFull(p) ? 180 : AK_STACK_T;
    return { pct: (p.akStackT || 0) / regen, ready: false, label: 'ĐOẠT KIẾM', color: '#64748b', idle: true, btnIcon: '⚔', segments: max, lit: s };
}
window.addEventListener('load', () => {
    if (typeof registerEmpowerHUD === 'function') registerEmpowerHUD('anh_kiem', akEmpowerState);
});
