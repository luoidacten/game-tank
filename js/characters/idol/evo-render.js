// ==========================================
// IDOL — vẽ Evo 3/4: Fan nhỏ, Lightstick, báo Tin Đồn, MEGA CONCERT, PHÁO HOA, HỌP BÁO, TÍT BÁO, flash Paparazzi,
// huy hiệu Idol Tối / Tin Đồn trên địch. CHỈ ĐỌC trạng thái (không sửa mô phỏng).
// ==========================================
// Fan nhỏ (chibi): tóc màu, mặt cười, áo in tim, hai tay vẫy Lightstick xen kẽ, bong bóng tim cổ vũ
function idolDrawFanBot(o) {
    const t = o.t, x = o.x, y = o.y + Math.sin((t + o.ph) * 0.2) * 2, a = Math.min(1, t / 10) * Math.min(1, (o.life - t) / 15);
    const v = Math.abs(Math.round(o.ox / 42)) % 3, shirt = ['#ff4fd8', '#22d3ee', '#ffe066'][v], hair = ['#7c2d12', '#1e1b4b', '#f472b6'][v];
    ctx.save();
    ctx.globalAlpha = a;
    // khiên đỡ đạn: bong bóng hồng mềm
    const bg = ctx.createRadialGradient(x, y - 2, 4, x, y - 2, 13);
    bg.addColorStop(0, 'rgba(255,157,230,0)'); bg.addColorStop(1, 'rgba(255,157,230,0.22)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y - 2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,157,230,0.75)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t * 0.5;
    ctx.beginPath(); ctx.arc(x, y - 2, 13, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    // hai tay + Lightstick
    for (const s of [-1, 1]) {
        const sw = Math.sin((t + o.ph) * 0.35 + (s > 0 ? 0 : Math.PI)) * 0.6 + s * 0.35;
        ctx.save(); ctx.translate(x + s * 4, y - 1); ctx.rotate(sw);
        ctx.strokeStyle = '#fde2f3'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -5); ctx.stroke();
        ctx.fillStyle = '#334155'; ctx.fillRect(-0.9, -9, 1.8, 4.5);
        const lc = s > 0 ? IDOL_GOLD : '#ff9de6';
        ctx.fillStyle = lc; ctx.shadowBlur = 10; ctx.shadowColor = lc; ctx.beginPath(); ctx.arc(0, -10.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.restore();
    }
    // áo + tim in
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(x - 4.5, y + 7); ctx.lineTo(x - 4, y - 1); ctx.quadraticCurveTo(x, y - 3, x + 4, y - 1); ctx.lineTo(x + 4.5, y + 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; idolHeartPath(x, y + 2.6, 1.6); ctx.fill();
    // đầu + tóc + mặt
    ctx.fillStyle = '#fde2f3'; ctx.beginPath(); ctx.arc(x, y - 5.5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - 6.3, 4.2, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(x + 3.6, y - 6); ctx.lineTo(x - 3.6, y - 6); ctx.fill();
    ctx.fillStyle = '#1f2937'; ctx.fillRect(x - 2, y - 5.4, 1, 1.2); ctx.fillRect(x + 1, y - 5.4, 1, 1.2);
    ctx.strokeStyle = '#e11d74'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y - 4, 1.2, 0.2, Math.PI - 0.2); ctx.stroke();
    // bong bóng tim cổ vũ (nảy lên định kỳ)
    const q = ((t + o.ph * 3) % 50) / 50;
    if (q < 0.6) { ctx.globalAlpha = a * Math.sin(q / 0.6 * Math.PI); ctx.fillStyle = '#ff7ad9'; idolHeartPath(x + 6, y - 13 - q * 10, 2.6); ctx.fill(); }
    ctx.restore();
}
function idolDrawLStick(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT(), vx = b.vx || 0, vy = b.vy || 0, sp = Math.hypot(vx, vy) || 1;
    ctx.save();
    const tg = ctx.createLinearGradient(cx, cy, cx - vx / sp * 26, cy - vy / sp * 26);
    tg.addColorStop(0, 'rgba(255,224,102,0.6)'); tg.addColorStop(1, 'rgba(255,79,216,0)');
    ctx.strokeStyle = tg; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - vx / sp * 26, cy - vy / sp * 26); ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(t * 14);
    ctx.fillStyle = '#334155'; ctx.fillRect(-1.2, 0, 2.4, 7);
    ctx.fillStyle = IDOL_GOLD; ctx.shadowBlur = 12; ctx.shadowColor = IDOL_PINK; ctx.beginPath(); ctx.arc(0, -2, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; idolStar(0, -2, 1.8, 0); ctx.fill();
    ctx.restore();
}
function idolDrawRumor(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT();
    ctx.save();
    // dấu ? xoay quanh tờ báo
    ctx.font = "900 8px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#facc15';
    for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; ctx.globalAlpha = 0.85; ctx.fillText('?', cx + Math.cos(an) * 14, cy + Math.sin(an) * 11); }
    ctx.globalAlpha = 1;
    ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 10) * 0.3);
    ctx.shadowBlur = 10; ctx.shadowColor = '#facc15';
    ctx.fillStyle = '#f5f5f4'; ctx.fillRect(-9, -7, 18, 14);
    ctx.fillStyle = '#111'; ctx.fillRect(-7, -5, 14, 3);
    ctx.fillStyle = '#9ca3af'; for (let i = 0; i < 3; i++) ctx.fillRect(-7, -0.5 + i * 2.4, i === 2 ? 8 : 14, 1.2);
    ctx.fillStyle = '#dc2626'; ctx.font = 'bold 5px Arial'; ctx.fillText('HOT', 0, -2.6);
    ctx.restore();
}

(function () {
    if (typeof EvoBodyKit === 'undefined') return;
    const E = EvoBodyKit.effects;
    const ownerOf = f => f.side === 1 ? p1 : p2, enemyOf = f => f.side === 1 ? p2 : p1;
    // MEGA CONCERT: sân khấu toàn sân — đèn quét, nhịp sóng, cột equalizer hai mép, chữ nhấp nháy
    E.idolMega = {
        draw(f) {
            const p = ownerOf(f); if (!p) return;
            const age = f.maxLife - f.life, W = canvas.width, H = canvas.height, a = Math.min(1, age / 20) * Math.min(1, f.life / 25);
            const beat = (age % IDOL_BEAT) / IDOL_BEAT, pulse = Math.max(0, 1 - beat * 3);
            ctx.save();
            if (typeof EvoA !== 'undefined') EvoA.dim(0.3 * a, '20,0,30');
            ctx.globalCompositeOperation = 'lighter';
            const cols = ['#ff4fd8', '#22d3ee', '#ffe066', '#a855f7'];
            for (let i = 0; i < 6; i++) {
                const ox = W * (i + 0.5) / 6, base = p.id === 1 ? H : 0, dir = p.id === 1 ? -1 : 1;
                const tx = W / 2 + Math.sin(age * 0.05 + i * 1.3) * W * 0.55, ty = base + dir * H;
                const g = ctx.createLinearGradient(ox, base, tx, ty);
                g.addColorStop(0, idolRgba(cols[i % 4], 0.22 * a * (0.6 + 0.4 * pulse))); g.addColorStop(1, idolRgba(cols[i % 4], 0));
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox - 5, base); ctx.lineTo(tx - 60, ty); ctx.lineTo(tx + 60, ty); ctx.lineTo(ox + 5, base); ctx.closePath(); ctx.fill();
            }
            // equalizer hai mép
            for (const side of [0, 1]) for (let i = 0; i < 14; i++) {
                const h = (0.3 + 0.7 * Math.abs(Math.sin(age * 0.2 + i * 0.9 + side))) * (24 + 30 * pulse), y = H * (i + 0.5) / 14;
                ctx.fillStyle = idolRgba(cols[(i + side) % 4], 0.55 * a);
                ctx.fillRect(side ? W - h : 0, y - 5, h, 8);
            }
            // giàn đèn sân khấu ở mép sân phía Idol (gốc các cột đèn quét)
            const baseY = p.id === 1 ? H - 5 : 5;
            ctx.fillStyle = idolRgba('#94a3b8', 0.5 * a); ctx.fillRect(0, baseY - 1.5, W, 3);
            for (let i = 0; i < 6; i++) {
                const ox = W * (i + 0.5) / 6, c = cols[i % 4];
                ctx.fillStyle = idolRgba(c, (0.6 + 0.4 * pulse) * a); ctx.beginPath(); ctx.arc(ox, baseY, 4 + 2 * pulse, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = idolRgba('#ffffff', 0.8 * a); ctx.beginPath(); ctx.arc(ox, baseY, 1.8, 0, Math.PI * 2); ctx.fill();
            }
            // PHÁO HOA nổ trên nửa sân địch theo mỗi phách
            const bi = Math.floor(age / IDOL_BEAT), ba = age % IDOL_BEAT;
            if (ba < 34 && bi < 8) {
                const R = j => { const x = Math.sin((f.seed + bi * 13 + j) * 12.9898) * 43758.5453; return x - Math.floor(x); };
                const fx = 40 + R(1) * (W - 80), fy = p.id === 1 ? H * (0.08 + R(2) * 0.3) : H * (0.62 + R(2) * 0.3);
                const c = cols[bi % 4], q = ba / 34, rr = 46 * (1 - (1 - q) * (1 - q));
                ctx.globalAlpha = a * (1 - q);
                if (ba < 5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx, fy, 10 - ba, 0, Math.PI * 2); ctx.fill(); }
                ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
                for (let i = 0; i < 14; i++) {
                    const an = i / 14 * Math.PI * 2 + bi, x1 = fx + Math.cos(an) * rr, y1 = fy + Math.sin(an) * rr + q * q * 10;
                    ctx.beginPath(); ctx.moveTo(fx + Math.cos(an) * rr * 0.6, fy + Math.sin(an) * rr * 0.6 + q * q * 8); ctx.lineTo(x1, y1); ctx.stroke();
                    ctx.fillStyle = i % 2 ? '#fff' : c; ctx.fillRect(x1 - 1.2, y1 - 1.2, 2.4, 2.4);
                }
                ctx.globalAlpha = 1;
            }
            ctx.globalCompositeOperation = 'source-over';
            // vòng nhịp quanh Idol
            const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
            ctx.strokeStyle = idolRgba('#ffe066', 0.8 * pulse * a); ctx.lineWidth = 3; ctx.shadowBlur = 16; ctx.shadowColor = IDOL_GOLD;
            ctx.beginPath(); ctx.arc(cx, cy, 30 + beat * 90, 0, Math.PI * 2); ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.font = "900 15px 'Orbitron', Arial"; ctx.textAlign = 'center';
            ctx.fillStyle = idolRgba('#fff4fd', (0.5 + 0.5 * pulse) * a);
            const ty = p.id === 1 ? H * 0.62 : H * 0.38;
            ctx.save(); ctx.translate(W / 2, ty); if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest') ctx.rotate(Math.PI);
            const sc = 1 + 0.07 * pulse; ctx.scale(sc, sc);
            const pg = ctx.createLinearGradient(-92, 0, 92, 0);
            pg.addColorStop(0, idolRgba('#ff4fd8', 0)); pg.addColorStop(0.2, idolRgba('#3b0a33', 0.75 * a)); pg.addColorStop(0.8, idolRgba('#0c2a3b', 0.75 * a)); pg.addColorStop(1, idolRgba('#22d3ee', 0));
            ctx.fillStyle = pg; ctx.fillRect(-92, -13, 184, 34);
            ctx.fillStyle = idolRgba('#ff4fd8', 0.9 * a); ctx.fillRect(-70, -13, 140, 1.5); ctx.fillStyle = idolRgba('#22d3ee', 0.9 * a); ctx.fillRect(-70, 19.5, 140, 1.5);
            ctx.shadowBlur = 14 * pulse; ctx.shadowColor = '#ff4fd8'; ctx.fillStyle = idolRgba('#fff4fd', (0.65 + 0.35 * pulse) * a);
            ctx.fillText('★ MEGA CONCERT ★', 0, 0); ctx.shadowBlur = 0;
            ctx.font = "800 9px 'Orbitron', Arial"; ctx.fillStyle = idolRgba('#ff9de6', 0.8 * a);
            ctx.fillText(`PHÁCH ${Math.min(8, Math.floor(age / IDOL_BEAT) + 1)}/8`, 0, 14);
            ctx.restore();
            ctx.restore();
        },
    };
    // PHÁO HOA kết thúc MEGA CONCERT (tất định theo seed)
    E.idolFirework = {
        draw(f) {
            const e = enemyOf(f), o = ownerOf(f); if (!e) return;
            const age = f.maxLife - f.life, W = canvas.width, a = Math.min(1, f.life / 30), toIdol = o && o.id === 1 ? 1 : -1;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            for (let k = 0; k < 6; k++) {
                const t0 = k === 0 ? 0 : k * 8 + 6, tt = age - t0;
                const R = (s, i) => { const x = Math.sin((f.seed + k * 7) * 12.9898 + i * 78.233 + s * 3.1) * 43758.5453; return x - Math.floor(x); };
                const cx = k === 0 ? e.x + e.w / 2 : 30 + R(1, k) * (W - 60), cy = k === 0 ? e.y + e.h / 2 : e.y + e.h / 2 + (R(2, k) - 0.5) * 220;
                const col = ['#ff4fd8', '#ffe066', '#22d3ee', '#a855f7', '#ffffff', '#ff8a00'][k];
                if (tt < 0) {   // tên lửa pháo hoa bay lên từ phía Idol
                    if (tt < -10) continue;
                    const q = 1 + tt / 10, ry = cy + toIdol * 120 * (1 - q);
                    ctx.globalAlpha = a; ctx.strokeStyle = idolRgba(col, 0.8); ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.moveTo(cx, ry); ctx.lineTo(cx, ry + toIdol * 18); ctx.stroke();
                    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, ry, 2, 0, Math.PI * 2); ctx.fill();
                    continue;
                }
                const fa = a * Math.max(0, 1 - tt / 60);
                if (fa <= 0) continue;
                if (tt < 6) { ctx.globalAlpha = a * (1 - tt / 6); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 16 - tt * 2, 0, Math.PI * 2); ctx.fill(); }
                const n = k === 0 ? 24 : 18, grow = Math.min(1, tt / 22), ease = 1 - (1 - grow) * (1 - grow), drop = tt * tt * 0.006;
                for (let i = 0; i < n; i++) {
                    let dx, dy;
                    if (k === 0) {   // pháo hoa TRÁI TIM ngay trên địch
                        const th = i / n * Math.PI * 2, sx = Math.pow(Math.sin(th), 3), sy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) / 16;
                        dx = sx * 62 * ease; dy = sy * 62 * ease;
                    } else { const an = i / n * Math.PI * 2, r = 70 * ease * (0.8 + 0.2 * R(3, i)); dx = Math.cos(an) * r; dy = Math.sin(an) * r; }
                    const px = cx + dx, py = cy + dy + drop, tw = (i + age) % 5 === 0 ? 1.6 : 1;
                    ctx.globalAlpha = fa * 0.55; ctx.strokeStyle = col; ctx.lineWidth = 1.4;
                    ctx.beginPath(); ctx.moveTo(cx + dx * 0.75, cy + dy * 0.75 + drop * 0.7); ctx.lineTo(px, py); ctx.stroke();
                    ctx.globalAlpha = fa; ctx.fillStyle = i % 3 ? col : '#fff'; ctx.beginPath(); ctx.arc(px, py, 2.1 * tw, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        },
    };
    // HỌP BÁO: máy ảnh vây quanh địch, chớp flash liên tục
    E.idolPress = {
        draw(f) {
            const e = enemyOf(f); if (!e || !(e.hp > 0)) return;
            const age = f.maxLife - f.life, a = Math.min(1, age / 12) * Math.min(1, f.life / 12), ex = e.x + e.w / 2, ey = e.y + e.h / 2;
            ctx.save();
            if (typeof EvoA !== 'undefined') EvoA.dim(0.25 * a);
            // đèn rọi trắng chiếu xuống địch từ mép sân phía sau địch
            {
                const sy = e.id === 1 ? canvas.height : 0, cg = ctx.createLinearGradient(0, sy, 0, ey);
                cg.addColorStop(0, `rgba(255,255,255,${0.02 * a})`); cg.addColorStop(1, `rgba(255,255,255,${0.22 * a})`);
                ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(ex - 10, sy); ctx.lineTo(ex - 40, ey); ctx.lineTo(ex + 40, ey); ctx.lineTo(ex + 10, sy); ctx.closePath(); ctx.fill();
                ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; ctx.beginPath(); ctx.ellipse(ex, ey, 40, 22, 0, 0, Math.PI * 2); ctx.fill();
            }
            ctx.strokeStyle = `rgba(245,245,245,${0.6 * a})`; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.lineDashOffset = age;
            ctx.beginPath(); ctx.arc(ex, ey, 44, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            for (let i = 0; i < 6; i++) {
                const an = i / 6 * Math.PI * 2 + age * 0.01, r = 64 + Math.sin(age * 0.1 + i) * 4, x = ex + Math.cos(an) * r, y = ey + Math.sin(an) * r * 0.7;
                ctx.save(); ctx.translate(x, y); ctx.rotate(an + Math.PI);
                ctx.fillStyle = '#1f2937'; ctx.fillRect(-7, -5, 14, 10); ctx.fillStyle = '#475569'; ctx.fillRect(-3, -7, 6, 3);
                ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
                const fl = ((age + i * 11) % 30) < 4;
                if (fl) { ctx.fillStyle = '#fff'; ctx.shadowBlur = 24; ctx.shadowColor = '#fff'; ctx.beginPath(); ctx.arc(5, -5, 5, 0, Math.PI * 2); ctx.fill(); }
                ctx.restore();
                if (fl) { ctx.fillStyle = `rgba(255,255,255,${a})`; idolGleam(x, y, 16); ctx.fill(); ctx.fillStyle = `rgba(186,230,253,${0.6 * a})`; idolGleam(x, y, 9); ctx.fill(); }
                if (((age + i * 11) % 30) < 3) {   // tia flash bắn vào địch
                    ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
                }
            }
            if (age % 30 < 3) { ctx.fillStyle = `rgba(255,255,255,${0.18 * a})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
            ctx.font = "900 9px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            { const ty = ey + (e.id === 1 ? -50 : 50); ctx.fillStyle = `rgba(17,17,17,${0.75 * a})`; ctx.fillRect(ex - 62, ty - 7, 124, 14); ctx.fillStyle = `rgba(220,38,38,${a})`; ctx.fillRect(ex - 62, ty - 7, 4, 14);
              ctx.fillStyle = `rgba(250,204,21,${a})`; idolUpText('📸 ×1.5 · KHÔNG VỠ MÊ', ex + 2, ty); }
            ctx.restore();
        },
    };
    // TÍT BÁO đập xuống địch (kết Họp Báo)
    E.idolNews = {
        draw(f) {
            const e = enemyOf(f); if (!e) return;
            const age = f.maxLife - f.life, ex = e.x + e.w / 2, ey = e.y + e.h / 2;
            const k = Math.min(1, age / 20), s = 3.2 - 2.2 * (k * k), a = Math.min(1, f.life / 14);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.translate(ex, ey); ctx.scale(s, s); ctx.rotate((1 - k) * 0.6 - 0.08);
            if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest') ctx.rotate(Math.PI);
            ctx.shadowBlur = 18; ctx.shadowColor = '#000';
            ctx.fillStyle = '#f5f5f4'; ctx.fillRect(-46, -30, 92, 60);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#111'; ctx.fillRect(-42, -26, 84, 4);
            ctx.font = "900 6px Arial"; ctx.textAlign = 'center'; ctx.fillStyle = '#111'; ctx.fillText('TIN NÓNG ★ IDOL DAILY', 0, -14);
            ctx.fillStyle = '#dc2626'; ctx.font = "900 15px 'Orbitron', Arial"; ctx.fillText('SCANDAL!', 0, 2);
            ctx.fillStyle = '#374151'; ctx.font = 'bold 5px Arial'; ctx.fillText('"ĐỐI THỦ BỊ BẮT GẶP… THUA!"', 0, 12);
            ctx.fillStyle = '#9ca3af'; for (let i = 0; i < 3; i++) ctx.fillRect(-40, 17 + i * 3.5, 80 - i * 18, 1.6);
            // ô ảnh "bị bắt gặp" (bóng xe) góc phải + dải BREAKING góc trái
            ctx.fillStyle = '#1f2937'; ctx.fillRect(22, 15, 18, 12); ctx.fillStyle = '#6b7280'; ctx.fillRect(27, 18, 8, 7); ctx.fillRect(30, 15.5, 2, 3);
            ctx.save(); ctx.translate(-38, -24); ctx.rotate(-0.35); ctx.fillStyle = '#dc2626'; ctx.fillRect(-16, -4, 32, 8);
            ctx.fillStyle = '#fff'; ctx.font = "900 5px 'Orbitron', Arial"; ctx.fillText('BREAKING', 0, 2); ctx.restore();
            ctx.restore();
            if (age >= 20) {   // giấy vụn bay toả sau cú đập
                const q = Math.min(1, (age - 20) / 36);
                ctx.save(); ctx.globalAlpha = a * (1 - q);
                for (let i = 0; i < 8; i++) {
                    const an = i / 8 * Math.PI * 2 + f.seed, r = 40 + 70 * q;
                    ctx.save(); ctx.translate(ex + Math.cos(an) * r, ey + Math.sin(an) * r * 0.7 + q * q * 20); ctx.rotate(an + q * 8);
                    ctx.fillStyle = i % 2 ? '#f5f5f4' : '#e5e7eb'; ctx.fillRect(-5, -3.5, 10, 7); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-4, -1, 8, 1); ctx.fillRect(-4, 1.2, 5, 1);
                    ctx.restore();
                }
                ctx.restore();
            }
            if (age >= 20 && age < 32) {   // sóng va chạm
                const q = (age - 20) / 12;
                ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${1 - q})`; ctx.lineWidth = 4 * (1 - q) + 1;
                ctx.beginPath(); ctx.arc(ex, ey, 20 + q * 90, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
            }
        },
    };
    // Flash Paparazzi
    E.idolFlash = {
        draw(f) {
            const age = f.maxLife - f.life, a = Math.max(0, 1 - age / f.maxLife);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 90);
            g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 90, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        },
    };
})();

// Huy hiệu: Idol Tối / Moonwalk; báo Tin Đồn lơ lửng trên địch
(function () {
    const h = CharHooks.registry.idol;
    if (!h) return;
    const old = h.drawUI;
    h.drawUI = function () {
        if (old) old.apply(this, arguments);
        const p = this, e = idolEnemy(p);
        if (p.hp <= 0) return;
        ctx.save();
        if (typeof idolDarkOn === 'function' && idolDarkOn(p)) {
            const cx = p.x + p.w / 2, cy = p.y + p.h / 2, t = idolT();
            ctx.strokeStyle = `rgba(192,38,211,${0.5 + 0.3 * Math.sin(t * 4)})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(cx, cy, p.w * 0.8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
            ctx.font = "bold 7px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = '#f0abfc';
            ctx.fillText(p.idolDarkT > 0 ? `🌑 TỐI ${Math.ceil(p.idolDarkT / 60)}s` : '🌑 TỐI', cx, p.id === 1 ? p.y + p.h + 18 : p.y - 10);
        }
        if (p.idolDarkFx > 0) {
            const k = 1 - p.idolDarkFx / 30;
            ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.idolDark ? '#c026d3' : IDOL_GOLD; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 16 + k * 50, 0, Math.PI * 2); ctx.stroke();
            // biểu tượng ĐỔI MẶT: trăng khuyết (Tối) / ngôi sao (Sáng) phóng to rồi tan
            ctx.fillStyle = p.idolDark ? '#e879f9' : IDOL_GOLD; ctx.shadowBlur = 16; ctx.shadowColor = ctx.fillStyle;
            if (p.idolDark) idolMoon(p.x + p.w / 2, p.y + p.h / 2, 8 + k * 22); else idolStar(p.x + p.w / 2, p.y + p.h / 2, 8 + k * 22, k * 2);
            ctx.globalAlpha = (1 - k) * 0.6; ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        }
        if (e && e.hp > 0 && e.idolRumT > 0 && e.idolRumBy === p.id) {
            const ex = e.x + e.w / 2, ey = e.id === 1 ? e.y + e.h + 26 : e.y - 18, k = e.idolRumT / 300;
            ctx.fillStyle = 'rgba(17,17,17,0.85)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ex - 24, ey - 8, 48, 14, 4) : ctx.rect(ex - 24, ey - 8, 48, 14); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.fillRect(ex - 22, ey + 4, 44 * k, 1.5);
            ctx.font = "bold 7px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = '#fef08a';
            ctx.fillText(`📰 ${(e.idolRumAcc || 0).toFixed(1)}→${Math.min(2.5, (e.idolRumAcc || 0) * 0.5).toFixed(1)}`, ex, ey + 2);
        }
        ctx.restore();
    };
})();

if (typeof EvoFx !== 'undefined') EvoFx.theme('idol', {
    c1: '#ff4fd8', c2: '#ffe066', dark: '#1a0420', slogan: 'Đêm nay, cả thế giới là khán giả của ta!',
    sfx: [[0, 784, 'triangle', 0.15, 0.08], [120, 988, 'triangle', 0.15, 0.08], [240, 1175, 'triangle', 0.2, 0.08], [380, 1568, 'sine', 0.5, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') {   // ngôi sao lớn
            g.beginPath();
            for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 5 : 12; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
            g.closePath(); g.fill();
        } else {   // micro
            g.beginPath(); g.arc(0, -5, 6, 0, Math.PI * 2); g.fill();
            g.fillRect(-1.5, 0, 3, 11);
        }
    },
});
