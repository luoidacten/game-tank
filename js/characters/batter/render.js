// ==========================================
// Batter — Hình ảnh: xe có gậy bóng chày, vòng cung vung gậy, bóng chày/bóng lửa, HUD hồi chiêu, kết liễu HOME RUN.
// ==========================================

// Vẽ lại: thân hình "đĩa nhà" (home plate) trắng kem viền chỉ khâu đỏ, máy ném bóng 2 bánh xe ở mũi (bóng chờ giữa
// 2 bánh, cam khi lượt sau là Bóng Lửa), gậy gỗ gắn giá bên phải vung theo cú đánh.
// (bản cũ: hộp tối + nòng + que gỗ chéo, không ra chủ đề bóng chày)
registerTankArt('batter', (p, k) => {
    const t = k.t, rec = p.btRecoil > 0 ? p.btRecoil * 0.4 : 0;
    TA.treads(-15, 4, -10, 14, t, '#0b1220', '#334155');
    ctx.fillStyle = TA.vgrad(-10, 14, '#f8fafc', '#cbd5e1');
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(10.5, -2); ctx.lineTo(10.5, 13); ctx.lineTo(-10.5, 13); ctx.lineTo(-10.5, -2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = k.team; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = BT_RED; ctx.lineWidth = 0.7; ctx.setLineDash([1.2, 1.2]);
    ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(8.3, -1); ctx.lineTo(8.3, 11); ctx.lineTo(-8.3, 11); ctx.lineTo(-8.3, -1); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    // máy ném bóng: máng giữa + 2 bánh quay
    ctx.fillStyle = '#374151'; TA.rr(-1.7, -15.5 + rec, 3.4, 9.5, 1); ctx.fill();
    for (const s of [-1, 1]) {
        ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(s * 4.2, -11 + rec, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.save(); ctx.translate(s * 4.2, -11 + rec); ctx.rotate(t * 10 * s); ctx.fillStyle = BT_RED; ctx.fillRect(-0.5, -2.6, 1, 2); ctx.restore();
    }
    const fireNext = (p.btPitches || 0) % 4 === 3;
    ctx.fillStyle = fireNext ? BT_ORG : '#f8fafc'; ctx.beginPath(); ctx.arc(0, -14 + rec, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BT_RED; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.arc(-1.8, -14 + rec, 1.6, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(1.8, -14 + rec, 1.6, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    // gậy gỗ trên giá bên phải (vung theo tiến trình)
    const sw = p.btSwing > 0 ? 1 - p.btSwing / BT_SWING : 0;
    const ang = p.btSwing > 0 ? -1.4 + 2.8 * sw : -0.22;
    ctx.save(); ctx.translate(9, 8); ctx.rotate(ang);
    const bg = ctx.createLinearGradient(-2.3, 0, 2.3, 0); bg.addColorStop(0, '#92400e'); bg.addColorStop(0.5, '#f0c27b'); bg.addColorStop(1, '#92400e');
    ctx.fillStyle = bg; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-0.9, 1.5); ctx.lineTo(0.9, 1.5); ctx.lineTo(2.3, -17); ctx.quadraticCurveTo(0, -19, -2.3, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.fillRect(-1.1, -1.5, 2.2, 3);
    ctx.restore();
    const ready = p.btCd <= 0;
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-3.5, 5.5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ready ? BT_GOLD : k.team; ctx.beginPath(); ctx.arc(-3.5, 5.5, 2, 0, Math.PI * 2); ctx.fill();
    if (k.evo1) { ctx.strokeStyle = BT_RED; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(-3.5, 5.5, 4.8, t * 3, t * 3 + Math.PI * 1.2); ctx.stroke(); }
    if (k.evo2) { ctx.strokeStyle = BT_GOLD; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(-3.5, 5.5, 4.8, -t * 3, -t * 3 + Math.PI * 1.2); ctx.stroke(); }
});

function btDrawBall(cx, cy, r, fire, gold, dir) {
    ctx.save();
    if (fire || gold) {
        ctx.globalCompositeOperation = 'lighter';
        const col = gold ? BT_GOLD : BT_ORG;
        const g = ctx.createLinearGradient(cx, cy - dir * 24, cx, cy);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
        ctx.strokeStyle = g; ctx.lineWidth = r * 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy - dir * 24); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.shadowBlur = 12; ctx.shadowColor = col;
        ctx.globalCompositeOperation = 'source-over';
    }
    ctx.fillStyle = gold ? '#fef08a' : '#f8fafc';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fire ? BT_ORG : BT_RED; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx - r * 1.1, cy, r * 0.9, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r * 1.1, cy, r * 0.9, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    ctx.restore();
}

Object.assign(BulletHooks.registry.batter, {
    draw(b) { btDrawBall(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.btFire, b.btGold, b.vy < 0 ? -1 : 1); },
});

Object.assign(CharHooks.registry.batter, {
    draw() {
        if (gameState.phase !== 'playing' || this.hp <= 0 || !(this.btSwing > 0)) return;
        const cx = this.x + this.w / 2, cy = this.y + this.h / 2, fw = this.id === 1 ? -1 : 1;
        const R = btReach(this), half = btHalf(this), sw = 1 - this.btSwing / BT_SWING;
        const base = fw < 0 ? -Math.PI / 2 : Math.PI / 2;
        const a0 = base - half, cur = a0 + 2 * half * sw;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round'; ctx.shadowBlur = 14; ctx.shadowColor = BT_GOLD;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.10)';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, base + half); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = BT_GOLD; ctx.globalAlpha = 0.85; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy, R, Math.max(a0, cur - 0.7), cur); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(cur) * R, cy + Math.sin(cur) * R); ctx.stroke();
        ctx.restore();
    },
    drawUI() {
        if (this.hp <= 0) return;
        const cx = this.x + this.w / 2, y = this.id === 1 ? this.y + this.h + 19 : this.y + this.h + 8;
        ctx.save();
        const frac = this.btCd > 0 ? 1 - this.btCd / (this.btCdMax || BT_CD) : 1;
        ctx.fillStyle = 'rgba(15,23,42,0.7)'; ctx.fillRect(cx - 14, y, 28, 3);
        ctx.fillStyle = frac >= 1 ? BT_GOLD : BT_RED; ctx.fillRect(cx - 14, y, 28 * frac, 3);
        if (this.btHold > 4 && this.btHold < BT_HOLD && !this.btUsed && this.btCd <= 0) {
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, this.y + this.h / 2, this.w * 0.75, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.btHold / BT_HOLD); ctx.stroke();
        }
        for (let i = 0; i < 4; i++) {
            ctx.fillStyle = i < (this.btPitches || 0) % 4 ? BT_ORG : 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(cx - 6 + i * 4, y + 8, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    },
});

// ---------- Kết liễu: HOME RUN ----------
function btDrawFinisher(f) {
    const t = f.t, W = canvas.width, H = canvas.height;
    ctx.save();
    const dark = t < 10 ? t / 10 : (t < 110 ? 1 : Math.max(0, 1 - (t - 110) / 30));
    ctx.fillStyle = `rgba(2, 6, 23, ${0.55 * dark})`; ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.globalCompositeOperation = 'lighter';
    if (t < BTF_HIT) {
        const k = t / BTF_HIT, x = f.ox + (f.x - f.ox) * k, y = f.oy + (f.y - f.oy) * k, k0 = Math.max(0, k - 0.3);
        ctx.strokeStyle = BT_ORG; ctx.shadowBlur = 16; ctx.shadowColor = BT_ORG; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(f.ox + (f.x - f.ox) * k0, f.oy + (f.y - f.oy) * k0); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    } else {
        const k = Math.min(1, (t - BTF_HIT) / 22), fade = t > 120 ? Math.max(0, 1 - (t - 120) / 30) : 1;
        ctx.globalAlpha = fade; ctx.shadowBlur = 20; ctx.shadowColor = BT_GOLD; ctx.strokeStyle = BT_GOLD; ctx.lineWidth = 8 * (1 - k * 0.6);
        ctx.beginPath(); ctx.arc(f.x, f.y, 24 + 130 * k, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
        ctx.strokeStyle = BT_RED; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, 14 + 90 * k, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 14; i++) {
            const a = i / 14 * Math.PI * 2 + 0.3, r = 20 + 150 * k;
            ctx.fillStyle = i % 2 ? BT_GOLD : '#fff'; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 2.5, 0, Math.PI * 2); ctx.fill();
        }
    }
    ctx.restore();
    if (t >= BTF_HIT + 4 && t < BTF_DUR) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (t - BTF_HIT - 4) / 8) * (t > 125 ? Math.max(0, 1 - (t - 125) / 25) : 1);
        ctx.font = "900 24px 'Orbitron', Arial"; ctx.textAlign = 'center';
        ctx.shadowBlur = 18; ctx.shadowColor = BT_RED; ctx.fillStyle = '#fef9c3';
        const ty = Math.max(60, Math.min(H - 60, f.y + (f.team === 1 ? 92 : -84)));
        const sc = 1 + Math.max(0, 1 - (t - BTF_HIT - 4) / 8) * 0.5;
        ctx.translate(W / 2, ty); ctx.scale(sc, sc);
        if (typeof drawWorldText === 'function') drawWorldText(ctx, 'HOME RUN!', 0, 0); else ctx.fillText('HOME RUN!', 0, 0);
        ctx.restore();
    }
}
