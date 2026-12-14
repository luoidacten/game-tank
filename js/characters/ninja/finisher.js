// ============================================================
// RÚT KIẾM RA! (ninja) — KẾT LIỄU "NHẤT ĐAO · THU KIẾM" (chỉ hình ảnh)
//   0-22    sân tối dần, ánh lục neon khoá vào xe địch
//   22-30   CHỚP CHÉM: vệt sáng chéo xuyên qua xe địch, loé trắng
//   30-84   khoảnh khắc lặng: đường cắt mảnh phát sáng trên xe địch, lá rơi chậm
//   84      TRA KIẾM VÀO VỎ "CẠCH!"
//   92-150  xe địch TÁCH ĐÔI trượt theo đường cắt, tia lửa + nổ lục neon; 120-190 tiêu đề
// Thực thể chỉ chứa dữ liệu thuần (NET_CLASSES).
// ============================================================
const NJAF_DUR = 195, NJAF_FLASH = 24, NJAF_CLACK = 84, NJAF_SPLIT = 92;

class NjaFinisher {
    constructor(owner, victim) {
        this.team = owner.id; this.vid = victim.id;
        this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.vx0 = victim.x; this.vy0 = victim.y;
        this.w = victim.w; this.h = victim.h;
        this.ox = owner.x + owner.w / 2; this.oy = owner.y + owner.h / 2;
        this.cut = owner.id === 1 ? -0.6 : 0.6; // góc đường cắt
        this.t = 0; this.dur = NJAF_DUR; this.active = true;
    }
    update() {
        this.t++;
        const t = this.t, snd = typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted;
        if (t === NJAF_FLASH) {
            if (typeof triggerScreenShake === 'function') triggerScreenShake(10, 12);
            if (snd && soundSystem.playDash) soundSystem.playDash();
        }
        if (t === NJAF_CLACK && snd && soundSystem.playClick) soundSystem.playClick();
        if (t === NJAF_SPLIT) {
            if (typeof explosions !== 'undefined' && typeof Explosion !== 'undefined') explosions.push(new Explosion(this.x, this.y, 70, 'rgba(57, 255, 136,', 0, null));
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(this.x, this.y, '#39ff88', 26); spawnSparkParticles(this.x, this.y, '#ffffff', 14); }
            if (typeof triggerScreenShake === 'function') triggerScreenShake(14, 20);
            if (snd && soundSystem.playExplosion) soundSystem.playExplosion();
        }
        if (t === 150 && snd && soundSystem.playWin) soundSystem.playWin();
        if (t >= this.dur) this.active = false;
    }
    camPath() {
        if (typeof fcamKeys !== 'function') return null;
        const W = canvas.width, H = canvas.height;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [18, this.x, this.y, 1.35], [NJAF_FLASH + 4, this.x, this.y, 1.55], [NJAF_CLACK, this.x, this.y, 1.6], [NJAF_SPLIT + 20, this.x, this.y, 1.4], [170, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { njafDraw(this); }
}

function njaFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof NjaFinisher && e.active) e.drawOver();
}
function njafR(i) { const x = Math.sin(i * 12.9898 + 7.1) * 43758.5453; return x - Math.floor(x); }

// Vẽ nửa xe địch (side = 1 / -1) theo đường cắt đi qua tâm, góc e.cut, lệch off px vuông góc
function njafHalf(e, side, off, slide) {
    const v = e.vid === 1 ? p1 : p2;
    const c = Math.cos(e.cut), s = Math.sin(e.cut), nx = -s * side, ny = c * side, R = e.w * 2;
    ctx.save();
    ctx.translate(nx * off + c * slide * side, ny * off + s * slide * side);
    ctx.beginPath();
    ctx.moveTo(e.x - c * R, e.y - s * R); ctx.lineTo(e.x + c * R, e.y + s * R);
    ctx.lineTo(e.x + c * R + nx * R, e.y + s * R + ny * R); ctx.lineTo(e.x - c * R + nx * R, e.y - s * R + ny * R);
    ctx.closePath(); ctx.clip();
    let drawn = false;
    if (v && typeof drawTankArt === 'function') {
        ctx.translate(e.vx0 - v.x, e.vy0 - v.y);
        try { drawn = drawTankArt(v, null); } catch (err) { drawn = false; }
        ctx.translate(v.x - e.vx0, v.y - e.vy0);
    }
    if (!drawn) { ctx.fillStyle = '#1f2937'; ctx.fillRect(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h); ctx.strokeStyle = '#94a3b8'; ctx.strokeRect(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h); }
    ctx.restore();
}

function njafDraw(e) {
    const t = e.t, W = canvas.width, H = canvas.height;
    const fin = Math.min(1, (e.dur - t) / 25), dark = Math.min(1, t / 16) * fin;
    ctx.save();
    // 1) Màn tối lục thẫm
    ctx.fillStyle = `rgba(2,14,8,${0.78 * dark})`; ctx.fillRect(0, 0, W, H);
    // lá trúc rơi chậm
    for (let i = 0; i < 22; i++) {
        const sp = 0.5 + njafR(i + 40) * 0.9, y = ((njafR(i + 80) * H + t * sp) % (H + 20)) - 10;
        const x = njafR(i) * W + Math.sin(t * 0.03 + i) * 14;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.03 + i);
        ctx.fillStyle = `rgba(57,255,136,${0.35 * dark})`;
        ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 1.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    // 2) Xe địch: nguyên khối -> tách đôi
    if (t < NJAF_SPLIT + 70) {
        const sp = t >= NJAF_SPLIT ? Math.min(1, (t - NJAF_SPLIT) / 40) : 0, ea = 1 - Math.max(0, (t - NJAF_SPLIT - 40) / 30);
        ctx.save(); ctx.globalAlpha *= Math.max(0, ea) * fin;
        njafHalf(e, 1, sp * 16, sp * 10);
        njafHalf(e, -1, sp * 16, sp * 10);
        ctx.restore();
        // đường cắt phát sáng
        if (t >= NJAF_FLASH && t < NJAF_SPLIT + 20) {
            const k = t < NJAF_SPLIT ? Math.min(1, (t - NJAF_FLASH) / 6) : 1 - (t - NJAF_SPLIT) / 20;
            const c = Math.cos(e.cut), s = Math.sin(e.cut), L = e.w * 0.75;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = '#39ff88'; ctx.shadowBlur = 12;
            ctx.strokeStyle = `rgba(234,255,242,${k})`; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(e.x - c * L, e.y - s * L); ctx.lineTo(e.x + c * L, e.y + s * L); ctx.stroke();
            ctx.restore();
        }
    }
    // 3) Chớp chém: vệt sáng dài chéo màn qua xe địch + bóng ninja lướt
    if (t >= NJAF_FLASH - 6 && t < NJAF_FLASH + 14) {
        const k = (t - NJAF_FLASH + 6) / 20, c = Math.cos(e.cut), s = Math.sin(e.cut), L = Math.max(W, H);
        const head = Math.min(1, k * 2.5);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = '#39ff88'; ctx.shadowBlur = 26;
        ctx.strokeStyle = `rgba(57,255,136,${0.7 * (1 - k)})`; ctx.lineWidth = 16 * (1 - k) + 2;
        ctx.beginPath(); ctx.moveTo(e.x - c * L, e.y - s * L); ctx.lineTo(e.x - c * L + c * 2 * L * head, e.y - s * L + s * 2 * L * head); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.beginPath(); ctx.moveTo(e.x - c * L, e.y - s * L); ctx.lineTo(e.x - c * L + c * 2 * L * head, e.y - s * L + s * 2 * L * head); ctx.stroke();
        ctx.restore();
    }
    // 4) Tra kiếm vào vỏ "CẠCH!" — katana trượt vào vỏ cạnh ninja
    if (t >= NJAF_CLACK - 26 && t < NJAF_CLACK + 40) {
        const k = Math.min(1, (t - NJAF_CLACK + 26) / 26), a = Math.min(1, (NJAF_CLACK + 40 - t) / 12);
        const bx = Math.max(70, Math.min(W - 70, e.x)), by = e.team === 1 ? Math.min(H - 60, e.y + 78) : Math.max(60, e.y - 78);
        ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.35); ctx.globalAlpha *= a;
        // vỏ
        ctx.fillStyle = '#0b1310'; ctx.fillRect(-46, -3, 62, 6); ctx.strokeStyle = '#39ff88'; ctx.lineWidth = 1; ctx.strokeRect(-46, -3, 62, 6);
        // lưỡi kiếm (phần còn lộ ra) + chuôi
        const out = 60 * (1 - k);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(16, -1.6, out, 3.2);
        ctx.fillStyle = '#39ff88'; ctx.beginPath(); ctx.ellipse(16 + out, 0, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111827'; ctx.fillRect(18 + out, -2.6, 22, 5.2);
        ctx.restore();
        if (t >= NJAF_CLACK) {
            const q = (t - NJAF_CLACK) / 40;
            ctx.save(); if (typeof fcScreen === 'function') fcScreen();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(57,255,136,${1 - q})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(bx, by, 8 + 30 * q, 0, Math.PI * 2); ctx.stroke();
            ctx.globalCompositeOperation = 'source-over';
            ctx.font = `bold ${Math.round(20 + 6 * (1 - q))}px Orbitron, sans-serif`; ctx.textAlign = 'center';
            ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.fillStyle = `rgba(234,255,242,${1 - q * 0.6})`;
            ctx.strokeText('CẠCH!', bx, by - 16 - q * 10); ctx.fillText('CẠCH!', bx, by - 16 - q * 10);
            ctx.restore();
        }
    }
    // 5) Tách đôi: tia lửa văng theo đường cắt
    if (t >= NJAF_SPLIT && t < NJAF_SPLIT + 40) {
        const k = (t - NJAF_SPLIT) / 40;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 18; i++) {
            const a = e.cut + (njafR(i + 3) - 0.5) * 0.6 + (i % 2 ? Math.PI : 0), r = 8 + 90 * k * (0.4 + njafR(i + 9));
            ctx.fillStyle = `rgba(${i % 3 ? '57,255,136' : '255,255,255'},${1 - k})`;
            ctx.fillRect(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 2.4, 2.4);
        }
        ctx.strokeStyle = `rgba(57,255,136,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 0.5;
        ctx.beginPath(); ctx.arc(e.x, e.y, 10 + 80 * k, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
    // 6) Loé trắng lúc chém & lúc tách
    [[NJAF_FLASH, 10, 0.55], [NJAF_SPLIT, 12, 0.35]].forEach(([t0, d, a]) => {
        if (t >= t0 && t < t0 + d) {
            ctx.save(); if (typeof fcScreen === 'function') fcScreen();
            ctx.fillStyle = `rgba(234,255,242,${a * (1 - (t - t0) / d)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        }
    });
    // 7) Khung điện ảnh + tiêu đề
    if (typeof fcVignette === 'function') fcVignette(0.6 * dark, '#020e08');
    if (typeof fcLetterbox === 'function' && typeof fcBarK === 'function') fcLetterbox(fcBarK(t, 12, e.dur - 20, e.dur), '#39ff88');
    if (typeof fcTitle === 'function') {
        const tk = Math.max(0, Math.min(1, (t - NJAF_SPLIT - 18) / 20)) * fin;
        fcTitle('NHẤT ĐAO · THU KIẾM', 'RÚT KIẾM RA! · MỘT NHÁT LÀ ĐỦ', tk, { c: '#39ff88', c2: '#dfe6ee', size: 23, sw: Math.max(0, Math.min(1, (t - NJAF_SPLIT - 30) / 30)) });
    }
}

// ---------- Kích hoạt: bọc takeDamage ----------
(function () {
    if (typeof Player === 'undefined') return;
    const orig = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const before = this.hp;
        const r = orig.apply(this, arguments);
        if (before > 0 && this.hp <= 0 && typeof bodyEffects !== 'undefined') {
            const a = typeof bfAttacker === 'function' ? bfAttacker(attacker) : (attacker instanceof Player ? attacker : null);
            if (a && a !== this && a.weapon === 'ninja' && !(typeof finisherFxActive === 'function' && finisherFxActive())) {
                const fc = typeof fatalCinematic !== 'undefined' ? fatalCinematic : null;
                if (!(fc && fc.active && (a.id !== fc.winnerId || fc.fxSeen))) bodyEffects.push(new NjaFinisher(a, this));
            }
        }
        return r;
    };
})();
