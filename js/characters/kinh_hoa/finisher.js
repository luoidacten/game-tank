// ============================================================
// Kính Hoa Thủy Nguyệt (kinh_hoa) — KẾT LIỄU "KÍNH VỠ · TRĂNG TAN" (chỉ hình ảnh)
//   0-30    sân chìm vào mặt nước đêm, trăng tròn mọc, xe địch phản chiếu xuống mặt nước
//   30-70   tấm gương khổng lồ khép quanh xe địch, cánh hoa sen xoáy quanh
//   70      vết nứt lan khắp gương (rắc rắc)
//   96      GƯƠNG VỠ: mảnh gương bắn tung, trăng dưới nước tan thành gợn sóng, xe địch tan biến
//   110-185 tiêu đề
// Thực thể chỉ chứa dữ liệu thuần (có trong NET_CLASSES).
// ============================================================
const KHF_DUR = 185, KHF_CRACK = 70, KHF_BREAK = 96;

class KhFinisher {
    constructor(owner, victim) {
        this.team = owner.id;
        this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.w = victim.w; this.h = victim.h; this.vw = victim.weapon || 'basic'; this.vid = victim.id;
        this.t = 0; this.dur = KHF_DUR; this.active = true;
    }
    update() {
        this.t++;
        const t = this.t, snd = typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted;
        if (t === KHF_CRACK) {
            if (typeof triggerScreenShake === 'function') triggerScreenShake(4, 8);
            if (snd && soundSystem.playClick) soundSystem.playClick();
        }
        if (t === KHF_BREAK) {
            if (typeof explosions !== 'undefined' && typeof Explosion !== 'undefined') explosions.push(new Explosion(this.x, this.y, 80, 'rgba(226,232,240,', 0, null));
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(this.x, this.y, '#e2e8f0', 30); spawnSparkParticles(this.x, this.y, '#f9a8d4', 18); spawnSparkParticles(this.x, this.y, '#67e8f9', 14); }
            if (typeof triggerScreenShake === 'function') triggerScreenShake(14, 22);
            if (snd && soundSystem.playExplosion) soundSystem.playExplosion();
        }
        if (t === 130 && snd && soundSystem.playWin) soundSystem.playWin();
        if (t >= this.dur) this.active = false;
    }
    camPath() {
        if (typeof fcamKeys !== 'function') return null;
        const W = canvas.width, H = canvas.height;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [28, this.x, this.y, 1.35], [KHF_CRACK, this.x, this.y, 1.55], [KHF_BREAK, this.x, this.y, 1.7], [140, this.x, this.y, 1.3], [175, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { khfDraw(this); }
}

function khfFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof KhFinisher && e.active) e.drawOver();
}
function khfR(i) { const x = Math.sin(i * 12.9898 + 5.3) * 43758.5453; return x - Math.floor(x); }

function khfDraw(e) {
    const t = e.t, W = canvas.width, H = canvas.height;
    const fin = Math.min(1, (e.dur - t) / 25), dark = Math.min(1, t / 18) * fin;
    const brk = t >= KHF_BREAK ? Math.min(1, (t - KHF_BREAK) / 40) : 0;
    ctx.save();
    // 1) Đêm mặt nước
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, `rgba(10,8,30,${0.78 * dark})`); sky.addColorStop(0.5, `rgba(20,14,52,${0.7 * dark})`); sky.addColorStop(1, `rgba(4,30,46,${0.8 * dark})`);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // gợn sóng ngang
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
        const y = H * (0.08 + i * 0.095) + Math.sin(t * 0.05 + i) * 3;
        ctx.strokeStyle = `rgba(103,232,249,${0.12 * dark})`;
        ctx.beginPath(); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, y + Math.sin(x * 0.05 + t * 0.1 + i) * 2); ctx.stroke();
    }
    // 2) Trăng tròn + bóng trăng dưới nước (tan khi gương vỡ)
    const mx = W * 0.5, my = Math.min(e.y, H - e.y) < H * 0.3 ? H * 0.5 : (e.y < H / 2 ? H * 0.68 : H * 0.32);
    const rise = Math.min(1, t / 30);
    ctx.save(); ctx.globalAlpha = dark * rise; ctx.shadowColor = '#c4b5fd'; ctx.shadowBlur = 40;
    const mg = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 34); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#c4b5fd');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // bóng trăng (dải gợn)
    ctx.save(); ctx.globalAlpha = dark * rise * (1 - brk);
    for (let i = 0; i < 7; i++) {
        const yy = my + 44 + i * 7, ww = 30 - i * 3 + Math.sin(t * 0.2 + i) * 4;
        ctx.fillStyle = `rgba(226,232,240,${0.5 - i * 0.06})`; ctx.fillRect(mx - ww / 2 + Math.sin(t * 0.15 + i) * 3, yy, ww, 2);
    }
    ctx.restore();
    // 3) Cánh sen xoáy quanh xe địch
    for (let i = 0; i < 14; i++) {
        const a = i * 0.45 + t * 0.06 * (1 + brk * 2), r = 40 + (i % 3) * 14 + brk * 120;
        const px = e.x + Math.cos(a) * r, py = e.y + Math.sin(a) * r * 0.7;
        ctx.save(); ctx.translate(px, py); ctx.rotate(a + t * 0.1); ctx.globalAlpha = 0.75 * dark * (1 - brk * 0.8);
        ctx.fillStyle = i % 2 ? '#f9a8d4' : '#fbcfe8';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -5, 0, -10); ctx.quadraticCurveTo(-4, -5, 0, 0); ctx.fill(); ctx.restore();
    }
    // 4) Xe địch trong gương (tan khi vỡ)
    if (brk < 1) {
        ctx.save(); ctx.globalAlpha = fin * (1 - brk);
        const fake = { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h, id: e.vid, weapon: e.vw, hp: 1, upgrades: [], hasUpgrade: () => false };
        try { if (typeof TANK_ART !== 'undefined' && TANK_ART[e.vw]) drawTankArt(fake, null); else { ctx.fillStyle = '#94a3b8'; ctx.fillRect(fake.x, fake.y, e.w, e.h); } } catch (er) { }
        ctx.restore();
    }
    // 5) Tấm gương khổng lồ khép lại + vết nứt
    const close = Math.max(0, Math.min(1, (t - 26) / 30));
    if (close > 0 && t < KHF_BREAK + 2) {
        const R = 70 - 26 * close;
        ctx.save(); ctx.translate(e.x, e.y);
        ctx.globalAlpha = 0.9 * fin;
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(103,232,249,0.12)'; ctx.fill();
        ctx.shadowBlur = 0;
        const ck = Math.max(0, Math.min(1, (t - KHF_CRACK) / 20));
        if (ck > 0) {
            ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.3;
            for (let i = 0; i < 12; i++) {
                const a = i * 0.52 + khfR(i) * 0.3, L = R * ck * (0.6 + khfR(i + 9) * 0.4);
                ctx.beginPath(); ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(a) * L * 0.5 + (khfR(i + 3) - 0.5) * 8, Math.sin(a) * L * 0.5 + (khfR(i + 5) - 0.5) * 8);
                ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L * 0.85); ctx.stroke();
            }
        }
        ctx.restore();
    }
    // 6) Mảnh gương bắn tung
    if (brk > 0) {
        for (let i = 0; i < 26; i++) {
            const a = khfR(i) * Math.PI * 2, d = brk * (60 + khfR(i + 1) * 160), sz = 4 + khfR(i + 2) * 8;
            ctx.save(); ctx.translate(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d + brk * brk * 40); ctx.rotate(a * 3 + brk * 8);
            ctx.globalAlpha = (1 - brk) * fin; ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 10;
            ctx.fillStyle = i % 3 ? '#e2e8f0' : '#c4b5fd';
            ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.7, sz * 0.6); ctx.lineTo(-sz * 0.6, sz * 0.4); ctx.closePath(); ctx.fill(); ctx.restore();
        }
    }
    ctx.restore();
    // 7) Chớp bạc khi vỡ
    if (t >= KHF_BREAK && t < KHF_BREAK + 12) {
        ctx.save(); if (typeof fcScreen === 'function') fcScreen();
        ctx.fillStyle = `rgba(240,249,255,${0.55 * (1 - (t - KHF_BREAK) / 12)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (typeof fcVignette === 'function') fcVignette(0.55 * dark, '#06041a');
    // khung điện ảnh + huy hiệu COLLAB + tiêu đề (giống các tướng Collab khác)
    if (typeof fcLetterbox === 'function' && typeof fcBarK === 'function') {
        const bh = fcLetterbox(fcBarK(t, 10, e.dur - 20, e.dur), '#c4b5fd');
        if (typeof fcBadge === 'function') fcBadge(Math.max(0, Math.min(1, (t - 6) / 14)) * (1 - Math.max(0, Math.min(1, (t - (e.dur - 22)) / 14))), 'KÍNH HOA THỦY NGUYỆT', '#c4b5fd', bh);
    }
    if (typeof fcTitle === 'function') {
        const tk = Math.max(0, Math.min(1, (t - KHF_BREAK - 12) / 20)) * fin;
        fcTitle('KÍNH VỠ · TRĂNG TAN', 'HOA TRONG GƯƠNG · TRĂNG DƯỚI NƯỚC', tk, { c: '#c4b5fd', c2: '#f9a8d4', size: 24, sw: Math.max(0, Math.min(1, (t - KHF_BREAK - 24) / 30)) });
    }
}

// ---------- Kích hoạt: bọc takeDamage (cả khi đang là bản sao — nếu body chép có kết liễu riêng thì kết liễu đó chạy trước) ----------
(function () {
    if (typeof Player === 'undefined') return;
    const orig = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const before = this.hp;
        const r = orig.apply(this, arguments);
        if (before > 0 && this.hp <= 0 && typeof bodyEffects !== 'undefined') {
            const a = typeof bfAttacker === 'function' ? bfAttacker(attacker) : (attacker instanceof Player ? attacker : null);
            if (a && a !== this && (a.weapon === 'kinh_hoa' || a.khSave) && !(typeof finisherFxActive === 'function' && finisherFxActive())) {
                const fc = typeof fatalCinematic !== 'undefined' ? fatalCinematic : null;
                if (!(fc && fc.active && (a.id !== fc.winnerId || fc.fxSeen))) bodyEffects.push(new KhFinisher(a, this));
            }
        }
        return r;
    };
})();
