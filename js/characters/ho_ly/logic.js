// ==========================================
// HỒ LY (ho_ly) — Cơ Động / Kiểm Soát
// ------------------------------------------
// NHẤP: bắn HỒ HỎA CHÂU (cầu lửa cáo nhỏ), trúng +12% Mê Hồn.
// LỬA HỒ LY: 3 ngọn lửa bay quanh xe (mỗi ngọn +6% tốc). 3s sau khi được gọi ra: dừng 0.25s (tia ngắm mảnh cảnh báo)
//   rồi tự lao thẳng vào kẻ thù — 0.35 dame + 20% Mê Hồn mỗi ngọn. Bắn xong là hết; đầu hiệp có sẵn lửa.
// PHI HỒ: giữ Bắn ≥ 0.25s rồi nhả (trước 1s): lướt ~90px theo hướng đang chạy (đứng yên -> về phía địch),
//   bất tử 0.3s, gọi 3 ngọn lửa mới (thay lửa cũ). Hồi 6s, mỗi ngọn lửa trúng −1s.
// MÊ HOẶC (nội tại): trúng đòn tích MÊ HỒN trên đầu địch; 3s không bị đánh -> −5%/s. Đủ 100% -> MÊ HỒN DẪN 1.5s
//   (như Mê Hoặc của Idol: đi về phía Hồ Ly, không bắn được), sau đó miễn Mê Hồn 3s. Juggernaut kháng.
// Evo 1 CỬU VĨ SƠ KHAI: 4 ngọn lửa, lửa +25% Mê Hồn.
// Evo 2 HỒ HỎA LƯU TINH: Phi Hồ hồi 5s, lướt để lại VỆT LỬA CÁO 1.5s (đốt đạn thường của địch bay qua, mỗi viên
//   đốt phụt lại 1 đốm lửa nhỏ); địch đang Mê Hồn Dẫn nhận +25% sát thương từ Hồ Ly.
// FULL EVO (Hồ Hỏa Cửu U): 5 ngọn lửa, Mê Hồn Dẫn 2s, Mê Hồn Dẫn kích hoạt -> Phi Hồ hồi ngay.
// Evo 3 HỒ BIẾN (logic ở file này, mô tả ở js/data/evolutions.js): GIỮ Bắn 1s đổi dạng NGƯỜI ⇄ CÁO.
//   Dạng Cáo: không bắn đạn; nhấp = cảnh báo vòng tròn -> lướt lên quất đuôi (AoE) -> lùi về; tốc +30%;
//   cứ 2s một ngọn lửa tự bay ra. Cả 2 dạng: 3 đòn thường trúng -> đòn thứ 4 cường hoá
//   (Người: HỒ MỊ TIỄN xuyên 2× dame +40% · Cáo: CỬU VĨ TOÀN vòng lớn 2× dame, kéo địch, +40%).
// Evo 4 (Skill + Nộ theo dạng): js/characters/ho_ly/evo.js
// Mọi trạng thái là số / chuỗi / mảng thuần trên player hoặc thực thể dữ liệu thuần trong bodyEffects.
// ==========================================
const HL = {
    CH_BALL: 12, CH_FIRE: 20, CH_FIRE_E1: 25, CH_POW: 40, CH_WHIP: 12, CH_EMBER: 5,
    IDLE: 180, DECAY: 5, LEAD: 90, LEAD_FULL: 120, IMM: 180,
    LIFE: 180, AIM: 15, FSPD: 7.2, FDMG: 0.35 / 0.9,
    TAP: 15, HOLD_MAX: 60, FORM: 60,
    DASH_T: 9, DASH_V: 10, INV: 18, CD: 360, CD_E2: 300, CD_HIT: 60,
    GAP: 14, BALL_SPD: 1.25,
    W_WARN: 18, W_OUT: 9, W_HOLD: 8, W_BACK: 12, W_R: 40, W_R_POW: 62, W_DMG: 1.1, FOX_AUTO: 120,
    TRAIL: 90,
};
const HL_C = { core: '#eef2ff', blue: '#7dd3fc', indigo: '#818cf8', violet: '#a78bfa', deep: '#6d28d9', rose: '#f472b6', petal: '#f9a8d4', ink: '#0b0a1f' };

function hlEnemy(p) { return p.id === 1 ? p2 : p1; }
function hlDir(p) { return p.id === 1 ? -1 : 1; }
function hlCx(p) { return p.x + p.w / 2; }
function hlCy(p) { return p.y + p.h / 2; }
function hlE1(p) { return p.hasUpgrade('evo_hl_1'); }
function hlE2(p) { return p.hasUpgrade('evo_hl_2'); }
function hlFull(p) { return typeof hasLegacyFullEvo === 'function' && hasLegacyFullEvo(p, 'ho_ly'); }
function hlHas(p, slot) { return typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34 && typeof ownedEvos === 'function' && ownedEvos(p).some(e => e.evoSlot === slot); }
function hlCombo(p, key) { return typeof EvoBodyKit !== 'undefined' && EvoBodyKit.combo(p, key); }
function hlSfx(n) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && typeof soundSystem[n] === 'function') soundSystem[n](); }
function hlText(p, s, c, sz, dy) { addFloatingText(hlCx(p), p.y + (p.id === 1 ? -14 - (dy || 0) : p.h + 18 + (dy || 0)), s, c, sz || 12); }
function hlFireMax(p) { return hlFull(p) ? 5 : (hlE1(p) ? 4 : 3); }
function hlCdMax(p) { return hlE2(p) ? HL.CD_E2 : HL.CD; }
function hlIsFox(p) { return !!(p.hlFox || p.hlUltFox > 0); }
function hlClampX(x) { return Math.max(14, Math.min(canvas.width - 14, x)); }
function hlRage(p, n) { if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'custom', n); }
// Toạ độ y (góc trên) khi cáo lướt tới trước mặt địch
function hlFrontY(p, e) { return p.id === 1 ? e.y + e.h + 2 : e.y - p.h - 2; }
function hlCircleHit(e, x, y, r) { return !!e && e.hp > 0 && Math.hypot(hlCx(e) - x, hlCy(e) - y) <= r + e.w * 0.35; }

// ---------- MÊ HỒN ----------
function hlLeadT(p) { return hlFull(p) ? HL.LEAD_FULL : HL.LEAD; }
function hlAddCharm(p, e, amt) {
    if (!e || !(e.hp > 0) || !(amt > 0) || p.empT > 0) return;
    e.hlCharmIdle = 0;
    if (e.hlImm > 0 || e.hlLeadT > 0) return;
    e.hlCharm = Math.min(100, (e.hlCharm || 0) + amt);
    e.hlCharmFx = 12;
    if (e.hlCharm >= 100) hlLead(p, e, hlLeadT(p));
}
// MÊ HỒN DẪN: dùng chung cơ chế Mê Hoặc của Idol (idolCharmT: đi về phía đối thủ, không bắn)
function hlLead(p, e, T, force) {
    e.hlCharm = 0;
    if (e.weapon === 'juggernaut') {
        e.hlImm = HL.IMM;
        addFloatingText(hlCx(e), e.y + (e.id === 1 ? -16 : e.h + 20), 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11);
        return;
    }
    e.idolCharmT = Math.max(e.idolCharmT || 0, T);
    e.hlLeadT = Math.max(e.hlLeadT || 0, T);
    e.hlImm = Math.max(e.hlImm || 0, T + HL.IMM);
    addFloatingText(hlCx(e), e.y + (e.id === 1 ? -18 : e.h + 24), '💘 MÊ HỒN DẪN!', HL_C.rose, 14);
    spawnSparkParticles(hlCx(e), hlCy(e), HL_C.petal, 16);
    spawnSparkParticles(hlCx(e), hlCy(e), HL_C.violet, 10);
    if (hlFull(p)) p.hlCd = 0;
    if (hlCombo(p, '2+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 180);
    if (!force) hlRage(p, 10);
    hlSfx('playPowerup');
}

// ---------- LỬA HỒ LY ----------
function hlSummon(p, n, keep) {
    if (!keep) p.hlFires = [];
    const base = p.hlFires.length;
    for (let i = 0; i < n; i++) p.hlFires.push({ a: +(((base + i) * Math.PI * 2) / Math.max(1, n)).toFixed(3), t: 0, st: 0, x: 0, y: 0, k: 0 });
}
// Vị trí ngọn lửa đang bay quanh xe
function hlFirePos(p, f) {
    const ang = f.a + (p.hlTick || 0) * 0.07, r = p.w * 0.5 + 13;
    return [hlCx(p) + Math.cos(ang) * r, hlCy(p) + Math.sin(ang) * r * 0.78];
}
function hlFireDmg(p, ult) { return p.damage * HL.FDMG * (ult ? 1.5 : 1); }
function hlLaunch(p, f) {
    const e = hlEnemy(p);
    if (!e) return;
    const dx = hlCx(e) - f.x, dy = hlCy(e) - f.y, L = Math.hypot(dx, dy) || 1;
    spawnBullet(p, {
        x: f.x - 5, y: f.y - 5, w: 10, h: 10, vx: dx / L * HL.FSPD, vy: dy / L * HL.FSPD,
        dmg: hlFireDmg(p, f.k === 2), hook: 'ho_ly', hlK: 'fire', hlUlt: f.k === 2 ? 1 : 0,
    });
    hlSfx('playShoot');
}
function hlFiresTick(p) {
    const fs = p.hlFires || [];
    for (const f of fs) {
        f.t++;
        if (f.st === 0 && f.t >= HL.LIFE) {
            const [x, y] = hlFirePos(p, f);
            f.st = 1; f.t = 0; f.x = Math.round(x * 10) / 10; f.y = Math.round(y * 10) / 10;
        } else if (f.st === 1 && f.t >= HL.AIM) {
            hlLaunch(p, f); f.st = 2;
        }
    }
    if (fs.some(f => f.st === 2)) p.hlFires = fs.filter(f => f.st !== 2);
}
function hlOrbitCount(p) { let n = 0; for (const f of p.hlFires || []) if (f.st === 0) n++; return n; }

// ---------- PHI HỒ ----------
function hlPhiHo(p, inp) {
    if (p.hlCd > 0) { hlText(p, `PHI HỒ ${(p.hlCd / 60).toFixed(1)}s`, '#94a3b8', 10); return; }
    if ((typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0) return;
    const e = hlEnemy(p);
    let dir = inp.l && !inp.r ? -1 : (inp.r && !inp.l ? 1 : 0);
    if (!dir) dir = e && hlCx(e) < hlCx(p) ? -1 : 1;
    p.hlDashT = HL.DASH_T; p.hlDashDir = dir; p.hlInvT = HL.INV; p.hlCd = hlCdMax(p);
    p.hlTrail = [];
    hlSummon(p, hlFireMax(p));
    if (hlE2(p)) {
        const x0 = hlCx(p), x1 = hlClampX(x0 + dir * HL.DASH_T * HL.DASH_V);
        bodyEffects.push(new HoLyTrail(p, Math.min(x0, x1), Math.max(x0, x1)));
    }
    hlText(p, '💨 PHI HỒ', HL_C.violet, 12);
    spawnSparkParticles(hlCx(p), hlCy(p), HL_C.indigo, 10);
    hlRage(p, 3);
    hlSfx('playDash');
}

// ---------- Evo 3: HỒ BIẾN ----------
function hlToggleForm(p) {
    p.hlFox = p.hlFox ? 0 : 1;
    p.hlFormFx = 34; p.hlFoxAutoT = 0;
    hlText(p, p.hlFox ? '🦊 HỒ BIẾN · CÁO' : '✿ HỒ BIẾN · NGƯỜI', p.hlFox ? HL_C.violet : HL_C.petal, 13);
    spawnSparkParticles(hlCx(p), hlCy(p), HL_C.violet, 18);
    spawnSparkParticles(hlCx(p), hlCy(p), HL_C.petal, 10);
    if (hlCombo(p, '3+4')) hlRage(p, 8);
    hlSfx('playPowerup');
}
// Đòn cường hoá đã sẵn sàng (3 đòn thường trúng)
function hlPowReady(p) { return hlHas(p, 3) && (p.hlHits || 0) >= 3; }
function hlPowCharm(p) { return HL.CH_POW + (hlCombo(p, '2+3') ? 15 : 0); }
// Đếm đòn thường trúng (Evo 3)
function hlCountHit(p) { if (hlHas(p, 3) && !(p.hlHits >= 3)) { p.hlHits = (p.hlHits || 0) + 1; if (p.hlHits >= 3) hlText(p, p.hlFox || p.hlUltFox > 0 ? '🌀 CỬU VĨ TOÀN SẴN SÀNG' : '🏹 HỒ MỊ TIỄN SẴN SÀNG', HL_C.rose, 11, 12); } }

// Bắn (Người) hoặc quất đuôi (Cáo)
function hlAttack(p, now) {
    if (p.hlAct || p.hlGap > 0 || p.hp <= 0) return;
    const ult = p.hlUltFox > 0;
    if (!ult && p.ammo < 1) return;
    const e = hlEnemy(p);
    if (!e) return;
    const pow = hlPowReady(p);
    if (!ult) { p.ammo--; p.lastShot = now; }
    if (hlIsFox(p)) {
        const r = ult ? 70 : (pow ? HL.W_R_POW : HL.W_R);
        p.hlAct = { k: 'whip', t: 0, x: Math.round(hlClampX(hlCx(p))), x0: Math.round(hlCx(p)), y0: p.y, ty: hlFrontY(p, e), sy: Math.round(hlCy(e)), r, pow: pow ? 1 : 0, ult: ult ? 1 : 0, warn: ult ? 14 : HL.W_WARN };
        if (pow) p.hlHits = 0;
        p.hlGap = ult ? 6 : HL.GAP;
        return;
    }
    const dir = hlDir(p);
    if (pow) {
        p.hlHits = 0;
        spawnBullet(p, { x: hlCx(p) - 4, y: dir < 0 ? p.y - 24 : p.y + p.h, w: 8, h: 24, vx: 0, vy: dir * C.bulletSpeed * 1.6, dmg: p.damage * 2, hook: 'ho_ly', hlK: 'arrow', isPiercing: true });
        hlText(p, '🏹 HỒ MỊ TIỄN', HL_C.rose, 12);
        triggerScreenShake(2, 4);
    } else {
        spawnBullet(p, { x: hlCx(p) - 4, y: dir < 0 ? p.y - 10 : p.y + p.h + 2, w: 8, h: 8, vx: 0, vy: dir * C.bulletSpeed * HL.BALL_SPD, dmg: p.damage, hook: 'ho_ly', hlK: 'ball' });
    }
    p.hlMuzzle = 8; p.hlGap = HL.GAP;
    hlSfx('playShoot');
}

// Cáo quất đuôi (cả Tuyệt Kỹ Thiên Hồ): cảnh báo -> lướt lên -> quất vòng -> lùi về
function hlWhipStrike(p, e, a) {
    const D = p.damage * (a.pow ? 2 : HL.W_DMG);
    if (hlCircleHit(e, a.x, a.sy, a.r)) {
        hlDeal(p, e, D, a.pow ? hlPowCharm(p) : HL.CH_WHIP, { isPiercing: true }, a.ult ? 'ult' : (a.pow ? 'pow' : 'hit'));
        if (a.pow && e.hp > 0) e.kbX = Math.max(-5, Math.min(5, (a.x - hlCx(e)) * 0.18)); // kéo nhẹ vào tâm vòng
    }
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, a.r, D * 0.8, 'blade');
    if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'hlWhip', a.pow || a.ult ? 28 : 20, { x: a.x, y: a.sy, r: a.r, pow: a.pow, ult: a.ult, dir: hlDir(p) });
    spawnSparkParticles(a.x, a.sy, HL_C.violet, a.pow ? 18 : 10);
    triggerScreenShake(a.pow || a.ult ? 6 : 3, 8);
    hlSfx(a.pow || a.ult ? 'playExplosion' : 'playShoot');
}
// Gây sát thương trực tiếp + Mê Hồn + đếm đòn. kind: 'hit' (đòn thường) | 'pow' | 'ult' | 'fx'
function hlDeal(p, e, dmg, charm, opts, kind) {
    if (!e || e.hp <= 0) return false;
    const hp0 = e.hp, sh0 = e.shield || 0;
    if (kind === 'ult' && typeof EvoA !== 'undefined' && p.evoPilot) {
        const d = p.evoPilot, reserve = p.hlUltFox > 0 ? (d.hlReserve || 0) : 0;
        if (d.budget !== undefined) dmg = Math.min(dmg, Math.max(0, d.budget - reserve));
        if (dmg > 0.001) EvoA.hit(p, e, dmg, 0, opts || {});
    } else e.takeDamage(dmg, p, opts || {});
    const land = e.hp < hp0 || (e.shield || 0) < sh0;
    if (land) {
        hlAddCharm(p, e, charm);
        if (kind === 'hit') hlCountHit(p);
        if (kind !== 'ult') hlRage(p, 3);
    }
    return land;
}
function hlActTick(p) {
    const a = p.hlAct;
    if (!a) return;
    const e = hlEnemy(p);
    if (!e || p.hp <= 0 || gameState.phase !== 'playing') { p.y = a.y0; p.hlAct = null; return; }
    a.t++;
    if (a.k === 'whip') {
        const W = a.warn, O = HL.W_OUT, H = HL.W_HOLD, B = HL.W_BACK;
        if (a.t <= W) return;
        if (a.t <= W + O) {
            const k = 1 - Math.pow(1 - (a.t - W) / O, 3);
            p.y = a.y0 + (a.ty - a.y0) * k;
            p.x = a.x0 + (a.x - a.x0) * k - p.w / 2;
            if (a.t === W + O) hlWhipStrike(p, e, a);
            return;
        }
        if (a.t <= W + O + H) return;
        const k = Math.min(1, (a.t - W - O - H) / B);
        p.y = a.ty + (a.y0 - a.ty) * k;
        if (k >= 1) { p.y = a.y0; p.hlAct = null; }
        return;
    }
    if (a.k === 'pounce' && typeof hlPounceTick === 'function') hlPounceTick(p, e, a);
}

// ---------- Vệt lửa cáo (Evo 2) ----------
class HoLyTrail {
    constructor(owner, x0, x1) {
        this.team = owner.id; this.x0 = Math.round(x0); this.x1 = Math.round(x1);
        this.y = Math.round(owner.y + owner.h / 2); this.life = HL.TRAIL; this.maxLife = HL.TRAIL; this.n = 0; this.active = true; this.hitT = 0;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlEnemy(o);
        if (--this.life <= 0 || !o || gameState.phase !== 'playing') { this.active = false; return; }
        if (this.hitT > 0) this.hitT--;
        if (!e) return;
        // Đốt đạn thường của địch bay qua vệt lửa -> phụt lại 1 đốm lửa nhỏ
        if (this.n < 4 && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || b.isPiercing || b.isLaser || b.isRaycast || (b.w || 0) > 18 || (b.h || 0) > 26) continue;
            const bx = b.x + (b.w || 0) / 2, by = b.y + (b.h || 0) / 2;
            if (bx < this.x0 - 6 || bx > this.x1 + 6 || Math.abs(by - this.y) > 16) continue;
            e.bullets.splice(i, 1);
            this.n++;
            spawnSparkParticles(bx, by, HL_C.violet, 8);
            spawnBullet(o, { x: bx - 3, y: by - 3, w: 6, h: 6, vx: 0, vy: hlDir(o) * C.bulletSpeed * 1.4, dmg: o.damage * 0.25, hook: 'ho_ly', hlK: 'ember' });
            if (this.n >= 4) break;
        }
        // Địch chạm vệt lửa (lướt sang làn) -> bỏng nhẹ
        if (!(this.hitT > 0) && e.hp > 0 && hlCx(e) > this.x0 - e.w / 2 && hlCx(e) < this.x1 + e.w / 2 && Math.abs(hlCy(e) - this.y) < 24) {
            this.hitT = 20;
            hlDeal(o, e, o.damage * 0.2, HL.CH_EMBER, { isDot: true }, 'fx');
        }
    }
    draw() { if (typeof hlDrawTrail === 'function') hlDrawTrail(this); }
}

// ---------- Bóng cáo (Skill dạng Cáo "Hồ Ảnh Tam Bộ"): lao chéo vào địch, quất đuôi tròn ----------
class HoLyShade {
    constructor(owner, i, n) {
        this.team = owner.id; this.i = i; this.active = true; this.ph = 'wait'; this.t = 0;
        this.delay = i * 14; this.side = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        this.x = Math.round(hlCx(owner)); this.y = Math.round(hlCy(owner));
        this.sx = this.x; this.sy = this.y; this.tx = this.x; this.ty = this.y; this.r = 38; this.dmg = owner.damage * 0.7;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') { this.active = false; return; }
        this.t++;
        if (this.ph === 'wait') {
            if (this.t < this.delay) return;
            this.sx = Math.round(hlClampX(hlCx(o) + this.side * 70)); this.sy = Math.round(hlCy(o));
            this.tx = Math.round(hlClampX(hlCx(e) + this.side * 30)); this.ty = Math.round(hlCy(e));
            this.x = this.sx; this.y = this.sy; this.ph = 'warn'; this.t = 0;
            return;
        }
        if (this.ph === 'warn') { if (this.t >= 22) { this.ph = 'go'; this.t = 0; } return; }
        if (this.ph === 'go') {
            const k = Math.min(1, this.t / 10), q = 1 - Math.pow(1 - k, 2);
            this.x = Math.round(this.sx + (this.tx - this.sx) * q); this.y = Math.round(this.sy + (this.ty - this.sy) * q);
            if (k >= 1) {
                this.ph = 'hit'; this.t = 0;
                if (hlCircleHit(e, this.tx, this.ty, this.r)) hlDeal(o, e, this.dmg, 10, { isPiercing: true }, 'fx');
                if (typeof hitWorldObjects === 'function') hitWorldObjects(o, this.tx, this.ty, this.r, this.dmg * 0.8, 'blade');
                if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(o, 'hlWhip', 20, { x: this.tx, y: this.ty, r: this.r, pow: 0, ult: 0, dir: hlDir(o) });
                triggerScreenShake(3, 6);
                hlSfx('playShoot');
            }
            return;
        }
        if (this.ph === 'hit') { if (this.t >= 8) { this.ph = 'fade'; this.t = 0; } return; }
        if (this.t >= 14) this.active = false;
    }
    draw() { if (typeof hlDrawShade === 'function') hlDrawShade(this); }
}

CharHooks.register('ho_ly', {
    setup() {
        this.hlTick = 0; this.hlFires = []; this.hlPrevS = false; this.hlHoldT = 0; this.hlHoldUsed = 0;
        this.hlCd = 0; this.hlDashT = 0; this.hlDashDir = 1; this.hlInvT = 0; this.hlTrail = [];
        this.hlFox = 0; this.hlFormFx = 0; this.hlFoxAutoT = 0; this.hlHits = 0; this.hlAct = null;
        this.hlMuzzle = 0; this.hlGap = 0; this.hlUltFox = 0; this.hlUltGap = 0; this.hlBlossom = 0;
        hlSummon(this, hlFireMax(this));
        // Mê Hồn trên người địch (cả mình — trường hợp gương Hồ Ly vs Hồ Ly)
        [this, hlEnemy(this)].forEach(v => { if (v) { v.hlCharm = 0; v.hlCharmIdle = 0; v.hlImm = 0; v.hlLeadT = 0; v.hlCharmFx = 0; v.hlLand = 0; } });
    },
    update(inp) {
        const p = this, t = ++p.hlTick;
        if (p.hlMuzzle > 0) p.hlMuzzle--;
        if (p.hlGap > 0) p.hlGap--;
        if (p.hlFormFx > 0) p.hlFormFx--;
        if (p.hlInvT > 0) p.hlInvT--;
        if (p.hlCd > 0) p.hlCd--;
        // Phi Hồ: lướt ngang
        if (p.hlDashT > 0) {
            p.hlDashT--;
            p.x = Math.max(0, Math.min(canvas.width - p.w, p.x + p.hlDashDir * HL.DASH_V));
            p.hlTrail.push(Math.round(p.x));
            if (p.hlTrail.length > 6) p.hlTrail.shift();
        } else if (p.hlTrail.length && t % 3 === 0) p.hlTrail.shift();
        hlFiresTick(p);
        hlActTick(p);
        // Dạng Cáo: cứ 2s một ngọn lửa tự bay ra (1+3: 1.5s)
        if (hlIsFox(p) && !p.hlAct) {
            const every = hlCombo(p, '1+3') ? 90 : HL.FOX_AUTO;
            if (++p.hlFoxAutoT >= every) {
                p.hlFoxAutoT = 0;
                const [x, y] = hlFirePos(p, { a: (t % 63) / 10 });
                p.hlFires.push({ a: 0, t: 0, st: 1, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, k: 1 });
            }
        }
        if (p.hlUltFox > 0 && typeof hlUltFoxTick === 'function') hlUltFoxTick(p);
    },
    speed(v) {
        if (this.hlDashT > 0 || this.hlAct) return 0;
        let m = 1 + 0.06 * hlOrbitCount(this);
        if (hlIsFox(this)) m *= 1.3;
        return v * m;
    },
    shoot(inp, now) {
        const p = this;
        // Câm lặng / Mê Hoặc / đang lướt: huỷ thao tác giữ
        if (p.silenceTimer > 0 || p.idolCharmT > 0) { p.hlPrevS = false; p.hlHoldT = 0; p.hlHoldUsed = 0; return true; }
        const s = !!inp.s, rel = !s && p.hlPrevS;
        p.hlPrevS = s;
        if (p.hlUltFox > 0) { // Thiên Hồ: mỗi nhấp quất vòng đuôi lớn
            if (s && !p.hlAct && !(p.hlGap > 0) && !(p.hlPounce)) hlAttack(p, now);
            p.hlHoldT = 0;
            return true;
        }
        if (s) {
            p.hlHoldT++;
            if (hlHas(p, 3) && p.hlHoldT === HL.FORM && !p.hlHoldUsed && !p.hlAct) { hlToggleForm(p); p.hlHoldUsed = 1; }
            return true;
        }
        if (rel) {
            const h = p.hlHoldT, used = p.hlHoldUsed;
            p.hlHoldT = 0; p.hlHoldUsed = 0;
            if (used) return true;
            if (h < HL.TAP) hlAttack(p, now);
            else if (h <= HL.HOLD_MAX && !p.hlAct) hlPhiHo(p, inp);
        }
        return true;
    },
    beforeDamage(amount, attacker, options) {
        const o = options || {};
        if (o.isEnvironmental) return false;
        if (this.hlInvT > 0 || this.hlDashT > 0) return true;
        if (this.hlAct && this.hlAct.k === 'pounce' && this.hlAct.air) return true;
        return false;
    },
});

// Đạn Hồ Ly trúng: Mê Hồn, đếm đòn, hồi Phi Hồ
BulletHooks.register('ho_ly', {
    hit(b, attacker, victim) {
        if (!attacker || !victim || !(victim instanceof Player) || !victim.hlLand) return;
        const k = b.hlK;
        if (k === 'fire') {
            hlAddCharm(attacker, victim, hlE1(attacker) ? HL.CH_FIRE_E1 : HL.CH_FIRE);
            attacker.hlCd = Math.max(0, (attacker.hlCd || 0) - HL.CD_HIT);
            if (!b.hlUlt) hlRage(attacker, 2);
        } else if (k === 'arrow') {
            hlAddCharm(attacker, victim, hlPowCharm(attacker));
            if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(attacker, 'hlBloom', 26, { x: Math.round(hlCx(victim)), y: Math.round(hlCy(victim)) });
            if (typeof hitWorldObjects === 'function') hitWorldObjects(attacker, hlCx(victim), hlCy(victim), 34, attacker.damage * 0.5, 'explosion');
            hlRage(attacker, 4);
        } else if (k === 'ember') {
            hlAddCharm(attacker, victim, HL.CH_EMBER);
        } else {
            hlAddCharm(attacker, victim, HL.CH_BALL);
            hlCountHit(attacker);
            hlRage(attacker, 3);
        }
    },
    draw(b) { if (typeof hlDrawBullet === 'function') hlDrawBullet(b); },
});

// Nạn nhân: tick Mê Hồn (phân rã khi không bị đánh 3s, miễn sau Mê Hồn Dẫn)
(function () {
    const orig = Player.prototype.update;
    Player.prototype.update = function () {
        if (gameState.phase === 'playing' && (this.hlCharm > 0 || this.hlImm > 0 || this.hlLeadT > 0 || this.hlCharmFx > 0)) {
            if (this.hlLeadT > 0) this.hlLeadT--;
            if (this.hlImm > 0) this.hlImm--;
            if (this.hlCharmFx > 0) this.hlCharmFx--;
            if (this.hlCharm > 0 && ++this.hlCharmIdle >= HL.IDLE) this.hlCharm = Math.max(0, this.hlCharm - HL.DECAY / 60);
        }
        return orig.apply(this, arguments);
    };
    // Hồ Ly đánh: Evo 2 +25% lên địch đang Mê Hồn Dẫn; ghi nhận "trúng" (máu / khiên giảm) cho hook đạn
    const origTD = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker instanceof Player ? attacker : (attacker.owner instanceof Player ? attacker.owner : null));
        const mine = src && src !== this && src.weapon === 'ho_ly';
        if (mine && typeof amount === 'number' && amount > 0 && this.hlLeadT > 0 && hlE2(src) && !(src.empT > 0)) amount *= 1.25;
        const hp0 = this.hp, sh0 = this.shield || 0;
        const r = origTD.call(this, amount, attacker, options);
        if (mine) this.hlLand = (this.hp < hp0 || (this.shield || 0) < sh0) ? 1 : 0;
        return r;
    };
})();
