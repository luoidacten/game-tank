// ============================================================
// Hồ Ly (ho_ly) — KẾT LIỄU "CỬU VĨ · HỒ HỎA TÁNG HOA" (chỉ hình ảnh)
//   0-30    sân chìm vào đêm chàm, cánh hoa bắt đầu rơi; 9 đuôi cáo vươn từ Hồ Ly về phía xe địch
//   30-72   9 đuôi QUẤN quanh xe địch, siết dần (xoắn ốc)
//   72      lửa cáo bùng lên (lam-tím) — rung
//   72-125  lửa thiêu, xe địch cháy đen, vỡ thành tro & cánh hoa
//   125     nổ hoa lửa, cánh hoa bay toả; 140-195 tiêu đề
// Thực thể chỉ chứa dữ liệu thuần (có trong NET_CLASSES).
// ============================================================
const HLYF_DUR = 195, HLYF_WRAP = 30, HLYF_IGNITE = 72, HLYF_BURST = 125;

class HoLyFinisher {
    constructor(owner, victim) {
        this.team = owner.id;
        this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.w = victim.w; this.h = victim.h;
        this.ox = owner.x + owner.w / 2; this.oy = owner.y + owner.h / 2;
        this.t = 0; this.dur = HLYF_DUR; this.active = true;
    }
    update() {
        this.t++;
        const t = this.t, snd = typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted;
        if (t === HLYF_WRAP && snd && soundSystem.playDash) soundSystem.playDash();
        if (t === HLYF_IGNITE) {
            if (typeof triggerScreenShake === 'function') triggerScreenShake(8, 14);
            if (typeof spawnSparkParticles === 'function') spawnSparkParticles(this.x, this.y, '#a78bfa', 20);
            if (snd && soundSystem.playPowerup) soundSystem.playPowerup();
        }
        if (t === HLYF_BURST) {
            if (typeof explosions !== 'undefined' && typeof Explosion !== 'undefined') explosions.push(new Explosion(this.x, this.y, 80, 'rgba(167,139,250,', 0, null));
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(this.x, this.y, '#f472b6', 26); spawnSparkParticles(this.x, this.y, '#e0e7ff', 12); }
            if (typeof triggerScreenShake === 'function') triggerScreenShake(14, 22);
            if (snd && soundSystem.playExplosion) soundSystem.playExplosion();
        }
        if (t === 150 && snd && soundSystem.playWin) soundSystem.playWin();
        if (t >= this.dur) this.active = false;
    }
    camPath() {
        if (typeof fcamKeys !== 'function') return null;
        const W = canvas.width, H = canvas.height, mx = (this.x + this.ox) / 2, my = (this.y + this.oy) / 2;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [22, mx, my, 1.05], [HLYF_WRAP + 10, this.x, this.y, 1.45], [HLYF_IGNITE, this.x, this.y, 1.6], [HLYF_BURST, this.x, this.y, 1.5], [170, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { hlyfDraw(this); }
}

function hlyFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof HoLyFinisher && e.active) e.drawOver();
}
function hlyfR(i) { const x = Math.sin(i * 12.9898 + 5.3) * 43758.5453; return x - Math.floor(x); }

function hlyfDraw(e) {
    const t = e.t, W = canvas.width, H = canvas.height, ts = t / 60;
    const fin = Math.min(1, (e.dur - t) / 25), dark = Math.min(1, t / 16) * fin;
    ctx.save();
    // 1) Đêm chàm
    ctx.fillStyle = `rgba(10,6,30,${0.7 * dark})`; ctx.fillRect(0, 0, W, H);
    // trăng mờ
    ctx.globalAlpha = 0.5 * dark;
    const mg = ctx.createRadialGradient(W * 0.78, H * 0.2, 0, W * 0.78, H * 0.2, 60);
    mg.addColorStop(0, 'rgba(237,233,254,0.9)'); mg.addColorStop(0.4, 'rgba(196,181,253,0.25)'); mg.addColorStop(1, 'rgba(196,181,253,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, 60, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fin;
    // 2) Cánh hoa rơi khắp màn
    for (let i = 0; i < 34; i++) {
        const sp = 0.8 + hlyfR(i + 40) * 1.4, y = ((hlyfR(i + 80) * H + t * sp * 1.6) % (H + 20)) - 10;
        const x = hlyfR(i) * W + Math.sin(t * 0.03 + i) * 16 + (t > HLYF_BURST ? (hlyfR(i) - 0.5) * (t - HLYF_BURST) * 2 : 0);
        hlyPetal(x, y, 3.2, t * 0.05 + i, 0.7 * dark, i % 2 ? '#f472b6' : '#f9a8d4');
    }
    // 3) Xe địch (cháy dần)
    const burn = Math.max(0, Math.min(1, (t - HLYF_IGNITE) / (HLYF_BURST - HLYF_IGNITE)));
    if (t < HLYF_BURST) {
        const vw = e.w * 1.05, vh = e.h * 1.05;
        ctx.save(); ctx.translate(e.x, e.y);
        ctx.fillStyle = `rgb(${Math.round(31 - 20 * burn)},${Math.round(41 - 30 * burn)},${Math.round(55 - 35 * burn)})`;
        ctx.fillRect(-vw / 2, -vh / 2, vw, vh);
        ctx.strokeStyle = `rgba(148,163,184,${0.7 * (1 - burn)})`; ctx.lineWidth = 1; ctx.strokeRect(-vw / 2, -vh / 2, vw, vh);
        // vết nứt sáng khi cháy
        if (burn > 0) {
            ctx.strokeStyle = `rgba(196,181,253,${burn})`; ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) { const a = hlyfR(i + 3) * Math.PI * 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * vw * 0.5 * burn, Math.sin(a) * vh * 0.5 * burn); }
            ctx.stroke();
        }
        ctx.restore();
    }
    // 4) 9 đuôi cáo: vươn tới (0-30) -> quấn xoắn ốc siết dần (30-125) -> tan
    const reach = Math.min(1, t / HLYF_WRAP), wrap = Math.max(0, Math.min(1, (t - HLYF_WRAP) / (HLYF_IGNITE - HLYF_WRAP)));
    const tailA = t < HLYF_BURST ? 1 : Math.max(0, 1 - (t - HLYF_BURST) / 20);
    if (tailA > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
            const a0 = i * Math.PI * 2 / 9 + ts * 0.6;
            const R = e.w * (1.6 - 0.95 * wrap) + 4;
            const ex = e.x + Math.cos(a0 + wrap * 2.4) * R, ey = e.y + Math.sin(a0 + wrap * 2.4) * R * 0.8;
            const sx = e.ox + Math.cos(i * 0.7) * 8, sy = e.oy + Math.sin(i * 0.7) * 8;
            const tx = sx + (ex - sx) * reach, ty = sy + (ey - sy) * reach;
            const cx1 = sx + (tx - sx) * 0.5 + Math.cos(i * 1.9) * 60 * (1 - wrap * 0.5), cy1 = sy + (ty - sy) * 0.5 + Math.sin(i * 1.9) * 40;
            const g = ctx.createLinearGradient(sx, sy, tx, ty);
            g.addColorStop(0, 'rgba(76,29,149,0.15)'); g.addColorStop(0.6, `rgba(124,58,237,${0.55 * tailA})`); g.addColorStop(1, `rgba(221,214,254,${0.9 * tailA})`);
            ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 7 + 3 * Math.sin(ts * 3 + i);
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx1, cy1, tx, ty); ctx.stroke();
            // vòng quấn quanh xe (cung)
            if (wrap > 0) {
                ctx.strokeStyle = `rgba(196,181,253,${0.7 * tailA})`; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.ellipse(e.x, e.y, R, R * 0.8, 0, a0 + wrap * 2.4 - 1.2 * wrap, a0 + wrap * 2.4); ctx.stroke();
            }
            hlyFlame(tx, ty, 4.5, ts, i, Math.atan2(ty - sy, tx - sx), tailA);
        }
        ctx.restore();
    }
    // 5) Lửa cáo thiêu rụi
    if (t >= HLYF_IGNITE && t < HLYF_BURST + 30) {
        const k = t < HLYF_BURST ? burn : Math.max(0, 1 - (t - HLYF_BURST) / 30);
        const n = 14;
        for (let i = 0; i < n; i++) {
            const a = hlyfR(i + 11) * Math.PI * 2, r = e.w * (0.2 + hlyfR(i + 21) * 0.6);
            const rise = ((t * 1.2 + hlyfR(i) * 30) % 30);
            hlyFlame(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.6 - rise * 0.6, 4 + 6 * k * hlyfR(i + 31), ts, i, -Math.PI / 2, Math.min(1, k * 1.4));
        }
        // tro bay
        ctx.fillStyle = `rgba(30,27,75,${0.7 * k})`;
        for (let i = 0; i < 16; i++) {
            const q = ((t - HLYF_IGNITE) * 0.9 + hlyfR(i + 60) * 40) % 60;
            ctx.fillRect(e.x + (hlyfR(i + 61) - 0.5) * e.w * 1.4 + Math.sin(q * 0.2 + i) * 4, e.y - q * 1.2, 2, 2);
        }
    }
    // 6) Nổ hoa lửa
    if (t >= HLYF_BURST && t < HLYF_BURST + 40) {
        const k = (t - HLYF_BURST) / 40;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        hlyRing(e.x, e.y, 10 + 90 * k, `rgba(244,114,182,${1 - k})`, 5 * (1 - k) + 0.5);
        for (let i = 0; i < 12; i++) {
            const a = i * Math.PI / 6, r = 10 + 80 * Math.sqrt(k);
            hlyPetal(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 6 * (1 - k * 0.5), a + Math.PI / 2 + k * 3, 1 - k, i % 2 ? '#f472b6' : '#c4b5fd');
        }
        ctx.restore();
    }
    ctx.restore();
    // 7) Chớp sáng khi bùng lửa & khi nổ
    [[HLYF_IGNITE, 10, 0.4], [HLYF_BURST, 14, 0.5]].forEach(([t0, d, a]) => {
        if (t >= t0 && t < t0 + d) {
            ctx.save(); if (typeof fcScreen === 'function') fcScreen();
            ctx.fillStyle = `rgba(237,233,254,${a * (1 - (t - t0) / d)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        }
    });
    // 8) Khung điện ảnh + tiêu đề
    if (typeof fcVignette === 'function') fcVignette(0.6 * dark, '#0a0620');
    if (typeof fcLetterbox === 'function' && typeof fcBarK === 'function') fcLetterbox(fcBarK(t, 12, e.dur - 20, e.dur), '#a78bfa');
    if (typeof fcTitle === 'function') {
        const tk = Math.max(0, Math.min(1, (t - HLYF_BURST - 12) / 20)) * fin;
        fcTitle('CỬU VĨ · HỒ HỎA TÁNG HOA', 'HỒ LY · MÊ HỒN ĐOẠT PHÁCH', tk, { c: '#a78bfa', c2: '#f9a8d4', size: 23, sw: Math.max(0, Math.min(1, (t - HLYF_BURST - 24) / 30)) });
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
            if (a && a !== this && a.weapon === 'ho_ly' && !(typeof finisherFxActive === 'function' && finisherFxActive())) {
                const fc = typeof fatalCinematic !== 'undefined' ? fatalCinematic : null;
                if (!(fc && fc.active && (a.id !== fc.winnerId || fc.fxSeen))) bodyEffects.push(new HoLyFinisher(a, this));
            }
        }
        return r;
    };
})();
