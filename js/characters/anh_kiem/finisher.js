// ============================================================
// Ảnh Kiếm (anh_kiem) — KẾT LIỄU "NHẤT THIỂM · ĐOẠN ẢNH" (chỉ hình ảnh)
//   0-26    thế giới hoá mực, thời gian chậm; bóng Ảnh Kiếm lướt tới, tra tay lên chuôi kiếm
//   26      MỘT nhát chém ngang toàn màn hình qua xe địch (chớp trắng)
//   26-60   tĩnh lặng — vệt chém còn đọng lại, cánh hoa / mực bay
//   60      tra kiếm "cạch" -> xe địch TÁCH ĐÔI trượt ra theo vết chém, mực đỏ phun
//   80-180  tiêu đề thư pháp
// Thực thể chỉ chứa dữ liệu thuần (có trong NET_CLASSES).
// ============================================================
const AKF_DUR = 185, AKF_CUT = 26, AKF_SPLIT = 60;

class AkFinisher {
    constructor(owner, victim) {
        this.team = owner.id;
        this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.w = victim.w; this.h = victim.h;
        this.ox = owner.x + owner.w / 2; this.oy = owner.y + owner.h / 2;
        this.ang = owner.id === 1 ? -0.22 : 0.22;
        this.t = 0; this.dur = AKF_DUR; this.active = true;
    }
    update() {
        this.t++;
        const t = this.t, snd = typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted;
        if (t === AKF_CUT) {
            if (typeof triggerScreenShake === 'function') triggerScreenShake(6, 8);
            if (snd && soundSystem.playShoot) soundSystem.playShoot();
        }
        if (t === AKF_SPLIT) {
            if (typeof explosions !== 'undefined' && typeof Explosion !== 'undefined') explosions.push(new Explosion(this.x, this.y, 70, 'rgba(244,63,94,', 0, null));
            if (typeof spawnSparkParticles === 'function') { spawnSparkParticles(this.x, this.y, '#f43f5e', 26); spawnSparkParticles(this.x, this.y, '#ffffff', 12); }
            if (typeof triggerScreenShake === 'function') triggerScreenShake(14, 22);
            if (snd && soundSystem.playExplosion) soundSystem.playExplosion();
        }
        if (t === 120 && snd && soundSystem.playWin) soundSystem.playWin();
        if (t >= this.dur) this.active = false;
    }
    camPath() {
        if (typeof fcamKeys !== 'function') return null;
        const W = canvas.width, H = canvas.height;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [20, this.x, this.y, 1.4], [AKF_CUT, this.x, this.y, 1.5], [AKF_SPLIT, this.x, this.y, 1.65], [130, this.x, this.y, 1.3], [170, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { akfDraw(this); }
}

function akfFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof AkFinisher && e.active) e.drawOver();
}
function akfR(i) { const x = Math.sin(i * 12.9898 + 3.1) * 43758.5453; return x - Math.floor(x); }

function akfDraw(e) {
    const t = e.t, W = canvas.width, H = canvas.height;
    const fin = Math.min(1, (e.dur - t) / 25), dark = Math.min(1, t / 14) * fin;
    const ca = Math.cos(e.ang), sa = Math.sin(e.ang);
    ctx.save();
    // 1) Thế giới hoá mực
    ctx.fillStyle = `rgba(4,4,8,${0.68 * dark})`; ctx.fillRect(0, 0, W, H);
    // nét mực ngang
    for (let i = 0; i < 6; i++) {
        ctx.fillStyle = `rgba(127,29,29,${0.18 * dark})`;
        ctx.fillRect(0, H * (0.12 + 0.15 * i) + Math.sin(t * 0.02 + i) * 4, W, 1 + (i % 2));
    }
    // 2) Bóng Ảnh Kiếm lướt tới trước nhát chém
    if (t < AKF_CUT) {
        const k = t / AKF_CUT;
        for (let i = 0; i < 4; i++) {
            const q = Math.max(0, k - i * 0.08);
            const x = e.ox + (e.x - 80 * ca - e.ox) * q, y = e.oy + (e.y - 80 * sa - e.oy) * q;
            ctx.fillStyle = `rgba(253,164,175,${0.5 - i * 0.1})`;
            ctx.fillRect(x - 10, y - 10, 20, 20);
        }
    }
    // 3) Xe địch: nguyên vẹn trước khi tách, sau đó 2 nửa trượt ra theo vết chém
    const split = t >= AKF_SPLIT ? Math.min(1, (t - AKF_SPLIT) / 30) : 0;
    const vw = e.w * 1.1, vh = e.h * 1.1;
    ctx.globalAlpha = fin;
    [-1, 1].forEach(side => {
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.ang);
        ctx.translate(side * split * 16, side * split * 22);
        ctx.rotate(side * split * 0.25);
        ctx.beginPath(); ctx.rect(-vw, side < 0 ? -vh : 0, vw * 2, vh); ctx.clip();
        ctx.rotate(-e.ang);
        ctx.fillStyle = '#1f2937'; ctx.fillRect(-vw / 2, -vh / 2, vw, vh);
        ctx.strokeStyle = 'rgba(148,163,184,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(-vw / 2, -vh / 2, vw, vh);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-vw * 0.2, -vh * 0.3, vw * 0.4, vh * 0.6);
        ctx.restore();
    });
    // mặt cắt đỏ rực
    if (split > 0) {
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ang);
        ctx.fillStyle = `rgba(244,63,94,${0.9 * (1 - split * 0.6)})`; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 16;
        ctx.fillRect(-vw * 0.6, -1.5 - split * 10, vw * 1.2, 3 + split * 20);
        ctx.restore();
        // mực đỏ phun
        for (let i = 0; i < 18; i++) {
            const a = akfR(i) * Math.PI * 2, r = split * (40 + akfR(i + 9) * 70);
            ctx.fillStyle = `rgba(190,18,60,${0.7 * (1 - split * 0.5)})`;
            ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.7 + split * split * 20, 1.5 + akfR(i + 3) * 2.5, 0, Math.PI * 2); ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
    // 4) Nhát chém ngang toàn màn hình
    if (t >= AKF_CUT - 3) {
        const u = t - AKF_CUT, grow = Math.min(1, (u + 3) / 5), fade = u < AKF_SPLIT - AKF_CUT ? 1 : Math.max(0, 1 - (t - AKF_SPLIT) / 25);
        const L = W * 1.4 * grow;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 26;
        ctx.strokeStyle = `rgba(244,63,94,${0.85 * fade})`; ctx.lineWidth = u < 6 ? 9 : 3;
        ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${fade})`; ctx.lineWidth = u < 6 ? 3 : 1;
        ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke();
        ctx.restore();
        // cánh hoa bay trong khoảng lặng
        for (let i = 0; i < 12; i++) {
            const f = ((u * 0.7 + akfR(i) * 100) % 100) / 100;
            ctx.fillStyle = `rgba(253,164,175,${0.55 * (1 - f) * fade})`;
            ctx.beginPath(); ctx.ellipse(e.x + (akfR(i + 1) - 0.5) * W * 0.9 + f * 30, e.y + (akfR(i + 7) - 0.5) * 120 + f * 40, 2.6, 1.3, f * 6 + i, 0, Math.PI * 2); ctx.fill();
        }
    }
    ctx.restore();
    // 5) Chớp trắng khi chém & khi tách
    [[AKF_CUT, 8, 0.6], [AKF_SPLIT, 12, 0.45]].forEach(([t0, d, a]) => {
        if (t >= t0 && t < t0 + d) {
            ctx.save(); if (typeof fcScreen === 'function') fcScreen();
            ctx.fillStyle = `rgba(255,241,242,${a * (1 - (t - t0) / d)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        }
    });
    // 6) Khung điện ảnh + tiêu đề
    if (typeof fcVignette === 'function') fcVignette(0.6 * dark, '#0a0004');
    if (typeof fcLetterbox === 'function' && typeof fcBarK === 'function') fcLetterbox(fcBarK(t, 10, e.dur - 20, e.dur), '#f43f5e');
    if (typeof fcTitle === 'function') {
        const tk = Math.max(0, Math.min(1, (t - AKF_SPLIT - 14) / 20)) * fin;
        fcTitle('NHẤT THIỂM · ĐOẠN ẢNH', 'ẢNH KIẾM · MỘT NHÁT ĐOẠT MẠNG', tk, { c: '#f43f5e', c2: '#f8fafc', size: 25, sw: Math.max(0, Math.min(1, (t - AKF_SPLIT - 26) / 30)) });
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
            if (a && a !== this && a.weapon === 'anh_kiem' && !(typeof finisherFxActive === 'function' && finisherFxActive())) {
                const fc = typeof fatalCinematic !== 'undefined' ? fatalCinematic : null;
                if (!(fc && fc.active && (a.id !== fc.winnerId || fc.fxSeen))) bodyEffects.push(new AkFinisher(a, this));
            }
        }
        return r;
    };
})();
