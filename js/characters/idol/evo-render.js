// ==========================================
// IDOL — vẽ Evo 3/4: Fan nhỏ, Lightstick, báo Tin Đồn, MEGA CONCERT, PHÁO HOA, HỌP BÁO, TÍT BÁO, flash Paparazzi,
// huy hiệu Idol Tối / Tin Đồn trên địch. CHỈ ĐỌC trạng thái (không sửa mô phỏng).
// ==========================================
function idolDrawFanBot(o) {
    const t = o.t, x = o.x, y = o.y + Math.sin((t + o.ph) * 0.2) * 2, a = Math.min(1, t / 10) * Math.min(1, (o.life - t) / 15);
    ctx.save();
    ctx.globalAlpha = a;
    // thân Fan (đầu + áo) + lightstick vẫy
    ctx.fillStyle = '#fde2f3'; ctx.beginPath(); ctx.arc(x, y - 6, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ['#ff4fd8', '#22d3ee', '#ffe066'][Math.abs(o.ox / 42 | 0) % 3]; ctx.fillRect(x - 5, y - 2, 10, 9);
    const sw = Math.sin((t + o.ph) * 0.35) * 0.7;
    ctx.save(); ctx.translate(x + 5, y - 2); ctx.rotate(sw);
    ctx.fillStyle = '#334155'; ctx.fillRect(-1, -2, 2, 7);
    ctx.fillStyle = IDOL_GOLD; ctx.shadowBlur = 10; ctx.shadowColor = IDOL_GOLD; ctx.beginPath(); ctx.arc(0, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // khiên đỡ đạn
    ctx.strokeStyle = 'rgba(255,157,230,0.7)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = "bold 6px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd1f3';
    ctx.fillText('FAN', x, y + 17);
    ctx.restore();
}
function idolDrawLStick(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 14);
    ctx.fillStyle = '#334155'; ctx.fillRect(-1.2, 0, 2.4, 7);
    ctx.fillStyle = IDOL_GOLD; ctx.shadowBlur = 12; ctx.shadowColor = IDOL_PINK; ctx.beginPath(); ctx.arc(0, -2, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}
function idolDrawRumor(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, t = idolT();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 10) * 0.3);
    ctx.shadowBlur = 10; ctx.shadowColor = '#facc15';
    ctx.fillStyle = '#f5f5f4'; ctx.fillRect(-9, -7, 18, 14);
    ctx.fillStyle = '#111'; ctx.fillRect(-7, -5, 14, 3);
    ctx.fillStyle = '#9ca3af'; for (let i = 0; i < 3; i++) ctx.fillRect(-7, -0.5 + i * 2.4, i === 2 ? 8 : 14, 1.2);
    ctx.fillStyle = '#dc2626'; ctx.font = 'bold 5px Arial'; ctx.textAlign = 'center'; ctx.fillText('HOT', 0, -2.6);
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
            ctx.fillText('★ MEGA CONCERT ★', 0, 0);
            ctx.font = "800 9px 'Orbitron', Arial"; ctx.fillStyle = idolRgba('#ff9de6', 0.8 * a);
            ctx.fillText(`PHÁCH ${Math.min(8, Math.floor(age / IDOL_BEAT) + 1)}/8`, 0, 14);
            ctx.restore();
            ctx.restore();
        },
    };
    // PHÁO HOA kết thúc MEGA CONCERT (tất định theo seed)
    E.idolFirework = {
        draw(f) {
            const e = enemyOf(f); if (!e) return;
            const age = f.maxLife - f.life, W = canvas.width, a = Math.min(1, f.life / 30);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let k = 0; k < 6; k++) {
                const t0 = k * 8, tt = age - t0; if (tt < 0) continue;
                const R = (s, i) => { const x = Math.sin((f.seed + k * 7) * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
                const cx = k === 0 ? e.x + e.w / 2 : 30 + R(1, k) * (W - 60), cy = k === 0 ? e.y + e.h / 2 : e.y + e.h / 2 + (R(2, k) - 0.5) * 220;
                const col = ['#ff4fd8', '#ffe066', '#22d3ee', '#a855f7', '#ffffff', '#ff8a00'][k];
                for (let i = 0; i < 18; i++) {
                    const an = i / 18 * Math.PI * 2, r = Math.min(70, tt * 3.2) * (0.8 + 0.2 * R(3, i));
                    ctx.globalAlpha = a * Math.max(0, 1 - tt / 60);
                    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r + tt * tt * 0.006, 2.2, 0, Math.PI * 2); ctx.fill();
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
                if (((age + i * 11) % 30) < 3) {   // tia flash bắn vào địch
                    ctx.strokeStyle = `rgba(255,255,255,${0.5 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
                }
            }
            if (age % 30 < 3) { ctx.fillStyle = `rgba(255,255,255,${0.18 * a})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
            ctx.font = "900 9px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(250,204,21,${a})`;
            ctx.fillText('📸 ×1.5 · KHÔNG VỠ MÊ', ex, ey + (e.id === 1 ? 40 : -34));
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
            ctx.restore();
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
            ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 16 + k * 50, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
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
