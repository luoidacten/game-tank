// ============================================================
// Pháo Điện (phao_dien) — KẾT LIỄU "LÔI KIẾP · CHÁY ĐEN" (chỉ hình ảnh)
//   0-34    màn hình tối xanh, sét bò từ mép sân hội tụ về xe địch, xe địch rung giật
//   34      THIÊN LÔI giáng thẳng xuống xe địch + chớp trắng, sóng điện toả vòng
//   34-120  xác xe cháy đen bốc khói, sét dư chạy lách tách trên vỏ
//   80-170  tiêu đề, khói tan
// Thực thể chỉ chứa dữ liệu thuần (có trong NET_CLASSES).
// ============================================================
const PDF_DUR = 175, PDF_HIT = 34;

class PdFinisher {
    constructor(owner, victim) {
        this.team = owner.id;
        this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.w = victim.w; this.h = victim.h;
        this.ox = owner.x + owner.w / 2; this.oy = owner.id === 1 ? owner.y : owner.y + owner.h;
        this.t = 0; this.dur = PDF_DUR; this.active = true;
    }
    update() {
        this.t++;
        const t = this.t, snd = typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted;
        if (t === PDF_HIT) {
            if (typeof explosions !== 'undefined' && typeof Explosion !== 'undefined') {
                explosions.push(new Explosion(this.x, this.y, 120, 'rgba(125, 211, 252,', 0, null));
                explosions.push(new Explosion(this.x, this.y, 55, 'rgba(255, 255, 255,', 0, null));
            }
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(this.x, this.y, '#7dd3fc', 30); spawnSparkParticles(this.x, this.y, '#facc15', 18); }
            if (typeof triggerScreenShake === 'function') triggerScreenShake(16, 26);
            if (snd && soundSystem.playExplosion) soundSystem.playExplosion();
        }
        if (t % 9 === 0 && t < PDF_HIT && snd && soundSystem.playClick) soundSystem.playClick();
        if (t === 120 && snd && soundSystem.playWin) soundSystem.playWin();
        if (t >= this.dur) this.active = false;
    }
    camPath() {
        if (typeof fcamKeys !== 'function') return null;
        const W = canvas.width, H = canvas.height;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [22, this.x, this.y, 1.35], [PDF_HIT, this.x, this.y, 1.55], [110, this.x, this.y, 1.3], [155, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { pdfDraw(this); }
}

function pdfFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof PdFinisher && e.active) e.drawOver();
}
function pdfR(i) { const x = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return x - Math.floor(x); }

function pdfDraw(e) {
    const t = e.t, W = canvas.width, H = canvas.height;
    const fin = Math.min(1, (e.dur - t) / 25), dark = Math.min(1, t / 14) * fin;
    const skyY = e.team === 1 ? 0 : H;
    ctx.save();
    ctx.fillStyle = `rgba(2,8,22,${0.55 * dark})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    // 1) Sét bò từ mép sân hội tụ về xe địch
    if (t < PDF_HIT + 6) {
        const k = Math.min(1, t / PDF_HIT);
        for (let i = 0; i < 7; i++) {
            const a = pdfR(i) * Math.PI * 2, R = 260 * (1 - k * 0.85);
            const sx = e.x + Math.cos(a) * R, sy = e.y + Math.sin(a) * R;
            ctx.strokeStyle = `rgba(125,211,252,${0.4 + 0.5 * k})`; ctx.lineWidth = 1.5 + 2 * k;
            ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
            pdBolt(sx, sy, e.x, e.y, Math.floor(t / 2) + i * 9, 10, 7);
        }
        // tia nối từ Pháo Điện (đang dồn điện)
        ctx.strokeStyle = `rgba(240,249,255,${0.5 + 0.5 * k})`; ctx.lineWidth = 2 + 5 * k;
        pdBolt(e.ox, e.oy, e.x, e.y, Math.floor(t / 2), 14, 10);
    }
    // 2) THIÊN LÔI giáng xuống
    if (t >= PDF_HIT - 4 && t < PDF_HIT + 22) {
        const k = Math.max(0, (t - PDF_HIT) / 22);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 30;
        ctx.strokeStyle = `rgba(254,240,138,${1 - k})`; ctx.lineWidth = 22 * (1 - k) + 3;
        pdBolt(e.x, skyY, e.x, e.y, 5, 24, 12);
        ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 8 * (1 - k) + 1;
        pdBolt(e.x, skyY, e.x, e.y, 5, 24, 12);
        // sóng điện toả vòng
        ctx.strokeStyle = `rgba(125,211,252,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(e.x, e.y, 20 + k * 150, (20 + k * 150) * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    // 3) Xác xe cháy đen + khói + sét dư
    if (t >= PDF_HIT) {
        const u = t - PDF_HIT;
        ctx.globalAlpha = fin;
        ctx.fillStyle = 'rgba(10,10,12,0.92)';
        ctx.beginPath(); ctx.ellipse(e.x, e.y, e.w * 0.62, e.h * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,120,40,0.7)'; ctx.lineWidth = 1; // vết nứt nóng đỏ
        for (let i = 0; i < 5; i++) {
            const a = pdfR(i + 20) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(a) * e.w * 0.5, e.y + Math.sin(a) * e.h * 0.45); ctx.stroke();
        }
        if (u % 10 < 6) {
            ctx.strokeStyle = 'rgba(186,230,253,0.85)'; ctx.lineWidth = 1.2;
            const a = pdfR(Math.floor(u / 10)) * Math.PI * 2;
            pdBolt(e.x + Math.cos(a) * 6, e.y + Math.sin(a) * 6, e.x + Math.cos(a) * 22, e.y + Math.sin(a) * 18, u, 4, 4);
        }
        for (let i = 0; i < 14; i++) { // khói bốc lên
            const f = ((u * 0.9 + pdfR(i) * 90) % 90) / 90, up = e.team === 1 ? 1 : -1;
            ctx.fillStyle = `rgba(60,64,72,${0.5 * (1 - f) * fin})`;
            ctx.beginPath(); ctx.arc(e.x + (pdfR(i + 5) - 0.5) * 30 + Math.sin(u * 0.05 + i) * 6, e.y - up * f * 90, 6 + f * 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
    ctx.restore();
    // 4) Chớp trắng
    if (t >= PDF_HIT && t < PDF_HIT + 12) {
        ctx.save(); if (typeof fcScreen === 'function') fcScreen();
        ctx.fillStyle = `rgba(224,242,254,${0.7 * (1 - (t - PDF_HIT) / 12)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    // 5) Khung điện ảnh + tiêu đề
    if (typeof fcVignette === 'function') fcVignette(0.55 * dark, '#020a18');
    if (typeof fcLetterbox === 'function' && typeof fcBarK === 'function') fcLetterbox(fcBarK(t, 12, e.dur - 20, e.dur), '#38bdf8');
    if (typeof fcTitle === 'function') {
        const tk = Math.max(0, Math.min(1, (t - PDF_HIT - 18) / 20)) * fin;
        fcTitle('LÔI KIẾP · CHÁY ĐEN', 'PHÁO ĐIỆN · VẠN VÔN XUYÊN THÂN', tk, { c: '#7dd3fc', c2: '#fef08a', size: 26, sw: Math.max(0, Math.min(1, (t - PDF_HIT - 30) / 30)) });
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
            if (a && a !== this && a.weapon === 'phao_dien' && !(typeof finisherFxActive === 'function' && finisherFxActive())) {
                const fc = typeof fatalCinematic !== 'undefined' ? fatalCinematic : null;
                if (!(fc && fc.active && (a.id !== fc.winnerId || fc.fxSeen))) bodyEffects.push(new PdFinisher(a, this));
            }
        }
        return r;
    };
})();
