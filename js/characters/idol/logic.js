// ==========================================
// 96. IDOL — Siêu Sao Thần Tượng (docs/BODY_MOI_7.md mục C)
// ------------------------------------------
// Đạn = Náo Nhiệt (Hype, 0..100, p.ammo). 1 nút:
//   nhấp -> kỹ năng Phong Cách (đang CD / thiếu Náo Nhiệt -> Đạn Sóng Âm)
//   giữ 0.5s rồi nhả -> đổi Phong Cách 1 Vũ Đạo -> 2 Tâm Điểm -> 3 Quyến Rũ
//   giữ 1.0s -> 3 Sân Khấu xoay vòng trên đầu xe, nhấp ở màu nào mở Sân Khấu đó (15s, CD 30s)
// Fan (p.idolData.fans) tồn tại suốt trận; Evo cần mốc Fan, tụt dưới mốc -> Evo tạm khoá.
// MẤT Fan CHỈ khi bị đánh: mỗi 2 sát thương nhận (Evo 1: 3) = -1 Fan (cộng dồn phần lẻ, p.idolDmgAcc);
// THUA hiệp: -25% Fan hiện có (làm tròn lên, tối thiểu 3).
// Cửa Hàng Yêu Thích (💗): js/characters/idol/fan_shop.js. Vẽ: render.js.
// Mọi trạng thái là dữ liệu thuần trên người chơi / thực thể trong bodyEffects (đồng bộ online).
// ==========================================

const IDOL_PINK = '#ff4fd8', IDOL_GOLD = '#ffe066', IDOL_WHITE = '#fff4fd';
const IDOL_STAGES = [
    { id: 'rock', name: 'ROCK RỰC LỬA', icon: '🔥', c: '#ff2d55', c2: '#ff8a00' },
    { id: 'pop', name: 'POP LẤP LÁNH', icon: '💎', c: '#22d3ee', c2: '#ff6ad5' },
    { id: 'ballad', name: 'BALLAD HUYỀN ẢO', icon: '💜', c: '#a855f7', c2: '#6366f1' },
];
const IDOL_STYLES = [
    { name: 'VŨ ĐẠO', cost: 20, cd: 300, c: '#ff6ad5' },
    { name: 'TÂM ĐIỂM', cost: 40, cd: 420, c: '#ffe066' },
    { name: 'QUYẾN RŨ', cost: 30, cd: 420, c: '#ff4f9a' },
];
const IDOL_EVO_FANS = { evo_idol_1: 6, evo_idol_2: 12, full: 18 };
const IDOL_SEL_CYCLE = 20;          // 0.33s / màu
const IDOL_SEL_TIMEOUT = 240;       // chọn Sân Khấu tối đa 4s rồi huỷ
const IDOL_FAN_DMG = 2, IDOL_FAN_DMG_E1 = 3;   // sát thương nhận vào / 1 Fan mất
const IDOL_LOSE_PCT = 0.25, IDOL_LOSE_MIN = 3; // thua hiệp: -25% Fan (tối thiểu 3)
const IDOL_MINI_CHARM = 30;         // Quyến Rũ ngắn 0.5s (Sóng Mê / vòng ngoài Vũ Đạo)
const IDOL_SPOT_LEAD = 10;          // Sóng Tâm Điểm tới địch 10 tick TRƯỚC khi Lazer bắn (> CHARM_GRACE, < IDOL_MINI_CHARM)

function idolIs(p) { return !!p && p.weapon === 'idol'; }
function idolEnemy(p) { return p === p1 ? p2 : p1; }
function idolDir(p) { return p.id === 1 ? -1 : 1; }
function idolAlive(t) { return !!t && t.hp > 0; }
function idolSfx(n) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && soundSystem[n]) soundSystem[n](); }
function idolTxt(o, s, c, sz, dy) { addFloatingText(o.x + o.w / 2, o.y + (o.id === 1 ? -18 - (dy || 0) : o.h + 22 + (dy || 0)), s, c, sz || 12); }
function idolData(p) {
    if (!p.idolData) p.idolData = { fans: 0, pts: 0, lv: { stick: 0, guard: 0, ad: 0, encore: 0 }, last: null };
    return p.idolData;
}
function idolFans(p) { return (p && p.idolData && p.idolData.fans) || 0; }
function idolLv(p, k) { return (p && p.idolData && p.idolData.lv && p.idolData.lv[k]) || 0; }
// Evo đã mua và ĐỦ Fan mới có hiệu lực
function idolOwn1(p) { return p.hasUpgrade('evo_idol_1'); }
function idolOwn2(p) { return p.hasUpgrade('evo_idol_2'); }
function idolE1(p) { return idolOwn1(p) && idolFans(p) >= IDOL_EVO_FANS.evo_idol_1; }
function idolE2(p) { return idolOwn2(p) && idolFans(p) >= IDOL_EVO_FANS.evo_idol_2; }
function idolFull(p) { return idolOwn1(p) && idolOwn2(p) && idolFans(p) >= IDOL_EVO_FANS.full && hasFullEvo(p, 'idol'); }
// Danh sách Evo đã mua nhưng đang tạm khoá (cho HUD)
function idolEvoLocked(p) {
    const out = [];
    if (idolOwn1(p) && !idolE1(p)) out.push(1);
    if (idolOwn2(p) && !idolE2(p)) out.push(2);
    if (idolOwn1(p) && idolOwn2(p) && !idolFull(p)) out.push(3);
    return out;
}
// Mức hiệu lực của Sân Khấu s: 1 = Sân Khấu đang mở, 0.5 = Full Evo (2 Sân Khấu còn lại), 0 = không
function idolSK(p, s) {
    if (!p || !(p.idolStage >= 0) || !(p.idolStageT > 0)) return 0;
    if (p.idolStage === s || p.idolTourT > 0) return 1;   // Tour Bí Mật: 5s đầu Show có đủ 3 Sân Khấu
    return idolFull(p) ? 0.5 : 0;
}
function idolPrimary(p, s) { return !!p && p.idolStage === s && p.idolStageT > 0; }
// Hệ số sát thương: Dame thân (0.9 + Bánh Xích) × Rock × Hiện Tượng Mạng
function idolDS(p) {
    let m = (p.damage || 0.9) / 0.9;
    m *= 1 + 0.2 * idolSK(p, 0);
    if (idolE2(p)) m *= 1 + 0.02 * Math.min(10, Math.floor(idolFans(p) / 2));
    return m;
}
function idolBS(p) { return 1 + 0.25 * idolSK(p, 0); }
function idolCCM(p) { return 1 + 0.25 * idolSK(p, 2); }
function idolHoldStage(p) { return idolE1(p) ? 36 : 60; }
function idolHoldSwap(p) { return idolE1(p) ? 15 : 30; }
function idolCC(e) { return idolAlive(e) && e.weapon !== 'juggernaut'; }
function idolHeal(p, v) { if (v > 0 && idolAlive(p)) p.hp = Math.min(p.maxHp, p.hp + v); }
function idolGainHype(p, v) { p.ammo = Math.max(0, Math.min(p.maxAmmo || 100, (p.ammo || 0) + v)); }
function idolFan(p, n, why) {
    const d = idolData(p), f0 = d.fans;
    d.fans = Math.max(0, Math.min(99, d.fans + n));
    if (d.fans !== f0 && why) idolTxt(p, `${n > 0 ? '+' : ''}${d.fans - f0} FAN${why === true ? '' : ' ' + why}`, n > 0 ? '#ff9de6' : '#94a3b8', 10, 12);
}
function idolStun(p, e, ticks) {
    if (!idolCC(e)) { if (idolAlive(e) && e.weapon === 'juggernaut') idolTxt(e, 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11); return; }
    e.freezeTimer = Math.max(e.freezeTimer || 0, Math.round(ticks * idolCCM(p)));
}
function idolSlow(e, mult, ticks) {
    if (!idolCC(e)) return;
    if (!(e.idolSlowT > 0) || mult <= (e.idolSlowM || 1)) e.idolSlowM = mult;
    e.idolSlowT = Math.max(e.idolSlowT || 0, ticks);
}
// Quyến Rũ ngắn 0.5s (dùng chung charmApply, hệ số phá mê của Idol). soft: không ghi đè / làm ngắn Mê Hoặc dài hơn đang có.
function idolMiniCharm(p, e, ticks, quiet) {
    if (!idolAlive(e)) return false;
    if (!idolCC(e)) { if (e.weapon === 'juggernaut' && !quiet) idolTxt(e, 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11); return false; }
    const T = Math.round((ticks || IDOL_MINI_CHARM) * idolCCM(p));
    if (!charmApply(e, p, T, idolCharmMult(p, null), true)) return false;
    if (!quiet) idolTxt(e, '💗 QUYẾN RŨ', '#ff9de6', 10);
    spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff9de6', quiet ? 3 : 8);
    if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'charm', 4);
    return true;
}
// Hit vào tướng địch (gọi từ bọc takeDamage)
function idolOnHit(p) {
    idolGainHype(p, 12 * (1 + idolSK(p, 0)));
    if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'hit', 4);
}
// Mất n Fan (Fan Cuồng: mỗi Fan 50% giữ lại)
function idolLoseFans(p, n, why) {
    if (!(n > 0)) return;
    let keep = 0;
    if (idolLv(p, 'crazy')) for (let i = 0; i < n; i++) if (Math.random() < 0.5) keep++;
    if (keep) idolTxt(p, `🤩 FAN CUỒNG giữ ${keep}`, '#ff9de6', 9, 24);
    if (n - keep > 0) idolFan(p, -(n - keep), why);
}
// Idol bị đánh mất dmg máu -> cộng dồn, đủ ngưỡng thì mất Fan
function idolFanOnHurt(p, dmg) {
    if (!(dmg > 0)) return;
    const per = idolE1(p) ? IDOL_FAN_DMG_E1 : IDOL_FAN_DMG;
    p.idolDmgAcc = (p.idolDmgAcc || 0) + dmg;
    let n = 0;
    while (p.idolDmgAcc >= per - 1e-9) { p.idolDmgAcc -= per; n++; }
    if (n > 0 && idolFans(p) > 0) idolLoseFans(p, n, 'MẤT');
}
function idolRoundLoseFans(f) { return Math.min(f, Math.max(IDOL_LOSE_MIN, Math.ceil(f * IDOL_LOSE_PCT))); }

// ---------- Thực thể (đều đồng bộ online qua NET_CLASSES) ----------
// Tia Lazer Âm Nhạc (hình ảnh)
class IdolBeam {
    constructor(team, x, y0, y1, w, kind) { this.team = team; this.x = x; this.y0 = y0; this.y1 = y1; this.w = w; this.kind = kind || 0; this.t = 0; this.dur = 22; this.active = true; }
    update() { if (++this.t >= this.dur) this.active = false; }
    draw() { if (typeof idolDrawBeam === 'function') idolDrawBeam(this); }
}
// Vệt sáng Ballad: chậm 40% trên làn địch 2s
class IdolTrail {
    constructor(team, x, y) { this.team = team; this.x = x; this.y = y; this.t = 0; this.dur = 120; this.active = true; }
    update() {
        if (++this.t >= this.dur) { this.active = false; return; }
        const o = this.team === 1 ? p1 : p2, e = o ? idolEnemy(o) : null;
        if (idolCC(e) && Math.abs(e.x + e.w / 2 - this.x) < 26 + e.w / 2 && Math.abs(e.y + e.h / 2 - this.y) < 40) addStatusSlow(e, 0.6);
    }
    draw() { if (typeof idolDrawTrail === 'function') idolDrawTrail(this); }
}
// Vòng sóng âm (hình ảnh nổ Vũ Đạo)
// r2 > 0: vòng NGOÀI (Quyến Rũ) của Vũ Đạo
class IdolRing {
    constructor(x, y, r, color, r2) { this.x = x; this.y = y; this.r = r; this.r2 = r2 || 0; this.color = color || IDOL_PINK; this.t = 0; this.dur = r2 ? 34 : 26; this.active = true; }
    update() { if (++this.t >= this.dur) this.active = false; }
    draw() { if (typeof idolDrawRing === 'function') idolDrawRing(this); }
}
// SÓNG MÊ: dải sóng âm mỏng & rộng bay dọc về làn địch, chạm địch -> Quyến Rũ 0.5s (không sát thương).
// kind 0 = Sóng của Trái Tim (bay nhanh), 1 = Sóng Tâm Điểm (tốc độ chỉnh để tới hàng địch đúng tick `arrive`),
// 2 = nhịp DROP (Evo 3A: gây dmg thay vì mê), 3 = nhịp MEGA CONCERT (Nộ 4A), 4 = Sóng Tối Moonwalk (Evo 3B, gây dmg). ct = số tick mê (0 -> 0.5s).
class IdolWave {
    constructor(team, x, y, vy, hw, kind, life, ct, dmg) { this.team = team; this.x = x; this.y = y; this.vy = vy; this.hw = hw; this.kind = kind || 0; this.t = 0; this.life = life || 120; this.hit = 0; this.ct = ct || 0; this.dmg = dmg || 0; this.active = true; }
    update() {
        this.t++;
        const y0 = this.y;
        this.y += this.vy;
        if (this.t >= this.life || this.y < -40 || this.y > canvas.height + 40) { this.active = false; return; }
        if (this.hit) return;
        const o = this.team === 1 ? p1 : p2, e = o ? idolEnemy(o) : null;
        if (!idolAlive(e)) return;
        const ey = e.y + e.h / 2, ex = e.x + e.w / 2;
        if ((y0 - ey) * (this.y - ey) > 0 && Math.abs(this.y - ey) > e.h / 2) return;   // chưa / không chạm hàng địch
        if (Math.abs(ex - this.x) > this.hw + e.w / 2) return;
        this.hit = 1;
        if (this.dmg > 0) { e.takeDamage(this.dmg, o, { isAoE: true }); spawnSparkParticles(ex, ey, IDOL_GOLD, 8); }
        else idolMiniCharm(o, e, this.ct || 0);
    }
    draw() { if (typeof idolDrawSoundWave === 'function') idolDrawSoundWave(this); }
}
// VÙNG Idol (dữ liệu thuần, NET_CLASSES):
//  'fire'    Rock Vũ Đạo: vòng lửa 2s (đốt dmg mỗi 0.5s)        'flame' Rock Tâm Điểm: vệt lửa ngang trên làn địch (hw nửa rộng)
//  'romance' Ballad Tim: VÙNG LÃNG MẠN (chậm 40%, địch gây ít st hơn 25%, Suy Yếu +20% st nhận)
//  'ghost'   Pop Tâm Điểm: ẢO ẢNH đứng bắn (chỉ hình)            'xbeam' Pop Tâm Điểm: tia lazer từ NGOÀI MÀN HÌNH (x,y -> x2,y2), bắn ở tick `fire`
class IdolZone {
    constructor(team, kind, x, y, r, life, dmg, o) {
        this.team = team; this.kind = kind; this.x = x; this.y = y; this.r = r; this.life = life; this.dmg = dmg || 0; this.t = 0; this.active = true;
        this.hw = 0; this.x2 = 0; this.y2 = 0; this.fire = 0; this.done = 0;
        if (o) Object.assign(this, o);
    }
    update() {
        this.t++;
        if (this.t >= this.life) { this.active = false; return; }
        const o = this.team === 1 ? p1 : p2, e = o ? idolEnemy(o) : null;
        if (!idolAlive(e) || this.kind === 'ghost' || !o) return;
        const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
        if (this.kind === 'xbeam') {
            if (this.t !== this.fire || this.done) return;
            this.done = 1;
            const dx = this.x2 - this.x, dy = this.y2 - this.y, L = Math.hypot(dx, dy) || 1;
            const dist = Math.abs((ex - this.x) * dy - (ey - this.y) * dx) / L, along = ((ex - this.x) * dx + (ey - this.y) * dy) / L;
            if (dist < e.w / 2 + 7 && along > 0) { e.takeDamage(this.dmg, o, { isPiercing: true }); spawnSparkParticles(ex, ey, '#22d3ee', 10); }
            triggerScreenShake(2, 5);
            return;
        }
        const inside = this.kind === 'flame' ? (Math.abs(ex - this.x) < this.hw + e.w / 2 && Math.abs(ey - this.y) < this.r + e.h / 2)
            : Math.hypot(ex - this.x, ey - this.y) < this.r + e.w / 2;
        if (!inside) return;
        if (this.kind === 'fire' || this.kind === 'flame') {
            if (this.t % 30 === 0) { e.takeDamage(this.dmg, o, { isDot: true }); spawnSparkParticles(ex, ey, '#ff8a00', 4); }
        } else if (this.kind === 'romance') {
            if (idolCC(e)) addStatusSlow(e, 0.6);
            addStatusVuln(e, 0.2);
            e.idolRomT = 2;
        }
    }
    draw() { if (typeof idolDrawZone === 'function') idolDrawZone(this); }
}
// Full Evo: Hộp Quà Fan bay về làn Idol, nhặt +0.4 HP & +20 Náo Nhiệt
class IdolGift {
    constructor(team, x, y0, y1) { this.team = team; this.x = x; this.y = y0; this.y0 = y0; this.y1 = y1; this.t = 0; this.land = 40; this.life = 420; this.active = true; this.w = 14; this.h = 14; }
    update() {
        this.t++;
        const k = Math.min(1, this.t / this.land);
        this.y = this.y0 + (this.y1 - this.y0) * k;
        if (this.t >= this.life) { this.active = false; return; }
        if (this.t < this.land) return;
        const o = this.team === 1 ? p1 : p2;
        if (idolAlive(o) && rectIntersect(o.x - 4, o.y - 6, o.w + 8, o.h + 12, this.x - 7, this.y - 7, 14, 14)) {
            this.active = false;
            idolHeal(o, 0.4); idolGainHype(o, 20);
            idolTxt(o, '🎁 QUÀ FAN +0.4 HP', '#ffd1f3', 11);
            spawnSparkParticles(this.x, this.y, IDOL_PINK, 12);
            idolSfx('playPowerup');
        }
    }
    draw() { if (typeof idolDrawGift === 'function') idolDrawGift(this); }
}
// Full Evo: Lightstick Phát Nổ rơi xuống vị trí địch (cảnh báo 0.8s, 1.0 st + chậm 30%)
// (kind 1 = ENCORE COMBO Evo 3A: to hơn, choáng thay vì chậm)
class IdolStick {
    constructor(team, x, y, dmg, r, kind) { this.team = team; this.x = x; this.y = y; this.dmg = dmg; this.t = 0; this.warn = 48; this.r = r || 48; this.kind = kind || 0; this.active = true; }
    update() {
        this.t++;
        if (this.t === this.warn) {
            const o = this.team === 1 ? p1 : p2, e = o ? idolEnemy(o) : null;
            explosions.push(new Explosion(this.x, this.y, this.r, 'rgba(255, 79, 216,', 0, o));
            spawnSparkParticles(this.x, this.y, IDOL_GOLD, 14);
            if (idolAlive(e) && Math.abs(e.x + e.w / 2 - this.x) < this.r + e.w / 2 && Math.abs(e.y + e.h / 2 - this.y) < this.r) {
                e.takeDamage(this.dmg, o, { isAoE: true });
                if (this.kind === 1) idolStun(o, e, 30); else idolSlow(e, 0.7, 90);
            }
            triggerScreenShake(3, 6); idolSfx('playExplosion');
        }
        if (this.t >= this.warn + 14) this.active = false;
    }
    draw() { if (typeof idolDrawStick === 'function') idolDrawStick(this); }
}
// Evo 4A FAN MEETING: Fan nhỏ đứng trước xe Idol (lệch ox), đỡ 1 viên đạn địch, cứ 72 tick ném Lightstick vào địch
class IdolFanBot {
    constructor(team, ox, life, phase) { this.team = team; this.ox = ox; this.x = 0; this.y = 0; this.t = 0; this.life = life; this.ph = phase || 0; this.hp = 1; this.active = true; this.hurt = 0; }
    update() {
        const o = this.team === 1 ? p1 : p2, e = o ? idolEnemy(o) : null;
        if (++this.t >= this.life || !idolAlive(o) || gameState.phase !== 'playing') { this.active = false; return; }
        const d = idolDir(o);
        this.x = Math.max(10, Math.min(canvas.width - 10, o.x + o.w / 2 + this.ox));
        this.y = o.y + o.h / 2 + d * 46;
        if (this.hurt > 0) this.hurt--;
        // đỡ đạn địch
        if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || b.unstoppable) continue;
            if (Math.abs(b.x + (b.w || 0) / 2 - this.x) < 11 + (b.w || 0) / 2 && Math.abs(b.y + (b.h || 0) / 2 - this.y) < 12 + (b.h || 0) / 2) {
                e.bullets.splice(i, 1);
                spawnSparkParticles(this.x, this.y, '#ff9de6', 8);
                if (--this.hp <= 0) { this.active = false; idolTxt(o, '🙋 FAN ĐỠ ĐẠN!', '#ff9de6', 9, 18); return; }
            }
        }
        // ném Lightstick
        if (idolAlive(e) && (this.t + this.ph) % 72 === 36) {
            const tx = e.x + e.w / 2, ty = e.y + e.h / 2, dx = tx - this.x, dy = ty - this.y, L = Math.hypot(dx, dy) || 1, sp = C.bulletSpeed * 1.5;
            spawnBullet(o, { x: this.x - 4, y: this.y - 4, w: 8, h: 8, vx: dx / L * sp, vy: dy / L * sp, dmg: 0.3 * idolDS(o), hook: 'idol_lstick' });
        }
    }
    draw() { if (typeof idolDrawFanBot === 'function') idolDrawFanBot(this); }
}
// Kết liễu "BỨC MÀN NHUNG KHÉP LẠI — GRAND FINALE"
class IdolFinisher {
    constructor(owner, victim) {
        this.team = owner.id; this.x = victim.x + victim.w / 2; this.y = victim.y + victim.h / 2;
        this.t = 0; this.dur = 210; this.active = true; this.boom = false;
    }
    update() {
        this.t++;
        if (this.t === 62 && !this.boom) {
            this.boom = true;
            explosions.push(new Explosion(this.x, this.y, 110, 'rgba(255, 79, 216,', 0, null));
            explosions.push(new Explosion(this.x, this.y, 60, 'rgba(255, 224, 102,', 0, null));
            spawnSparkParticles(this.x, this.y, IDOL_PINK, 30);
            spawnSparkParticles(this.x, this.y, IDOL_GOLD, 24);
            triggerScreenShake(12, 22);
            idolSfx('playExplosion');
        }
        if (this.t === 120) idolSfx('playWin');
        if (this.t >= this.dur) this.active = false;
    }
    // Camera: zoom vào xe địch khi Spotlight hội tụ, lùi ra toàn sân khi rèm khép
    camPath() {
        const W = canvas.width, H = canvas.height;
        return fcamKeys(this.t, [[0, W / 2, H / 2, 1], [50, this.x, this.y, 1.55], [95, this.x, this.y, 1.4], [135, W / 2, H / 2, 1]]);
    }
    draw() { }
    drawOver() { if (typeof idolDrawFinisherOver === 'function') idolDrawFinisherOver(this); }
}
function idolFxOver() {
    if (typeof bodyEffects === 'undefined') return;
    for (const e of bodyEffects) if (e instanceof IdolFinisher && e.active) e.drawOver();
}

// ---------- Kỹ năng ----------
function idolStyleCd(p, i) { return Math.round(IDOL_STYLES[i].cd * (1 - 0.2 * idolSK(p, 1))); }
function idolSpendStyle(p, i) {
    const st = IDOL_STYLES[i], cd = idolStyleCd(p, i);
    p.ammo = Math.max(0, p.ammo - st.cost);
    const bk = idolSK(p, 2);
    if (bk > 0) { idolGainHype(p, st.cost * 0.3 * bk); idolHeal(p, 0.25 * bk * idolRose(p)); }
    idolMarkUse(p, i);
    if (!p.idolCd) p.idolCd = [0, 0, 0];
    if (idolE2(p)) p.idolCd[i] = cd;
    else p.idolCd = [cd, cd, cd];   // chưa tách CD: dùng 1 Phong Cách khoá cả 3
    p.idolCdMax = p.idolCdMax || [300, 300, 480];
    p.idolCdMax[i] = cd;
    if (!idolE2(p)) p.idolCdMax = [cd, cd, cd];
    p.idolCastFx = 18;
}
// Evo 3/4 theo nhánh (không cần mốc Fan)
function idolEvo(p, slot, br) {
    if (typeof FEATURE_EVO34 === 'undefined' || !FEATURE_EVO34 || !p || typeof ownedEvos !== 'function') return false;
    if (!ownedEvos(p).some(e => e.evoSlot === slot)) return false;
    return !br || (typeof evoBranch === 'function' ? evoBranch(p, slot) : 'a') === br;
}
// Evo 3B: đang ở dạng IDOL TỐI
function idolDarkOn(p) { return !!(p && p.idolDark) && idolEvo(p, 3, 'b'); }
function idolSelN(p) { return idolEvo(p, 3, 'b') ? 4 : 3; }
function idolToggleDark(p) {
    p.idolDark = !p.idolDark; p.idolDarkFx = 30; p.idolDarkT = p.idolDark ? IDOL_DARK_T : 0;
    idolTxt(p, p.idolDark ? '🌑 IDOL TỐI' : '☀️ IDOL SÁNG', p.idolDark ? '#c026d3' : IDOL_GOLD, 13, 8);
    // ĐỔI MẶT: mọi Phong Cách hồi xong ngay + 20 Náo Nhiệt (mỗi 6s 1 lần)
    if (!(p.idolFaceCd > 0)) {
        p.idolFaceCd = 360; p.idolCd = [0, 0, 0];
        p.ammo = Math.min(p.maxAmmo || 100, (p.ammo || 0) + 20);
        idolTxt(p, '🎭 ĐỔI MẶT: HỒI CHIÊU', '#e879f9', 9, 22);
    }
    triggerScreenShake(3, 6); idolSfx('playPowerup');
}
const IDOL_DARK_T = 360;   // Idol Tối kéo dài 6s rồi tự về Sáng
const IDOL_DARK_NAMES = ['MOONWALK', 'PAPARAZZI', 'GHEN TUÔNG'];
function idolStyleName(p, i) { return idolDarkOn(p) ? IDOL_DARK_NAMES[i] : IDOL_STYLES[i].name; }
function idolRose(p) { return idolLv(p, 'rose') ? 1.5 : 1; }
// Evo 3A: ghi tick dùng Phong Cách (ENCORE COMBO khi đủ 3 trong 4s) — hook ở evo.js
function idolMarkUse(p, i) { if (typeof idolEvoOnUse === 'function') idolEvoOnUse(p, i); }
// Đạn Sóng Âm (khi Phong Cách đang CD). Sân Khấu: 🔥 Rock 3 tia toả (hợp âm) · 💎 Pop nốt to & nhanh, trúng giảm 0.5s hồi
// Phong Cách · 💜 Ballad trúng làm chậm + Quyến Rũ 0.3s. Đàn Điện (Rock): mỗi Sóng Âm thứ 4 nổ.
function idolFireWave(p) {
    if (p.idolWaveCd > 0) return;
    const lv = idolLv(p, 'stick'), dir = idolDir(p), cx = p.x + p.w / 2;
    const rock = idolPrimary(p, 0), pop = idolPrimary(p, 1), bal = idolPrimary(p, 2);
    const sp = C.bulletSpeed * 1.3 * (1 + 0.2 * lv) * idolBS(p) * (pop ? 1.4 : 1);
    const dmg = (0.6 + 0.2 * lv) * idolDS(p) * (idolDarkOn(p) ? 1.3 : 1), w = pop ? 26 : 16, y = dir < 0 ? p.y - 10 : p.y + p.h + 2;
    p.idolWaveN = (p.idolWaveN || 0) + 1;
    const boom = rock && idolLv(p, 'guitar') && p.idolWaveN % 4 === 0 ? 1 : 0;
    const base = { y, w, h: pop ? 9 : 7, hook: 'idol_wave', idolWS: rock ? 0 : (pop ? 1 : (bal ? 2 : -1)), idolWB: boom };
    spawnBullet(p, Object.assign({}, base, { x: cx - w / 2, vx: 0, vy: dir * sp, dmg }));
    if (rock) for (const s of [-1, 1]) spawnBullet(p, Object.assign({}, base, { x: cx - w / 2 + s * 4, vx: s * sp * 0.22, vy: dir * sp * 0.975, dmg: dmg * 0.55, idolWB: 0 }));
    p.idolWaveCd = idolE1(p) ? 18 : 24; p.idolRecoil = 6;
    idolSfx('playShoot');
}
// 1. Vũ Đạo Xung Kích: lướt dọc lên trước
function idolStartDash(p) {
    if (typeof isGrounded === 'function' && isGrounded(p)) { groundedBlock(p); return false; }
    p.idolLM = 'go'; p.idolLT = 0; p.idolHomeY = p.y; p.groundLunge = true; p.idolBoomed = false;
    p.idolDashSt = p.idolStageT > 0 ? p.idolStage : -1;   // Sân Khấu lúc bắt đầu lướt
    p.idolDash2 = p.idolDashSt === 1 ? 1 : 0;             // Pop: lướt 2 lần
    idolSfx('playDash');
    return true;
}
function idolEndDash(p) {
    if (p.idolLM && typeof p.idolHomeY === 'number') p.y = p.idolHomeY;
    p.idolLM = ''; p.idolLT = 0; p.groundLunge = false; p.idolDash2 = 0;
}
function idolRectHit(p, o) { return !!o && o.active !== false && rectIntersect(p.x - 2, p.y - 2, p.w + 4, p.h + 4, o.x, o.y, o.w || 20, o.h || 20); }
function idolTouchObj(p, ghost) {
    const e = idolEnemy(p), H = o => idolRectHit(p, o);
    if (idolAlive(e) && H(e)) return true;
    if (ghost) return false;   // Pop: lướt BỎ QUA VẬT CẢN
    if (typeof crates !== 'undefined' && crates.some(c => c.active && H(c))) return true;
    if (typeof moneyTrucks !== 'undefined' && moneyTrucks.some(t => t.active && H(t))) return true;
    if (typeof movingObstacle !== 'undefined' && movingObstacle && movingObstacle.active && H(movingObstacle)) return true;
    if (typeof sniperWalls !== 'undefined' && sniperWalls.some(w => w.owner !== p && H(w))) return true;
    if (typeof bodyEffects !== 'undefined' && bodyEffects.some(f => f.isStone && f.active && H(f))) return true;
    return false;
}
function idolDashBoom(p) {
    p.idolBoomed = true;
    const e = idolEnemy(p), cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    const bal = idolPrimary(p, 2), rock = idolPrimary(p, 0);
    const R = 62 * (bal ? 1.5 : 1), R2 = R * 1.8, ds = idolDS(p);
    bodyEffects.push(new IdolRing(cx, cy, R, rock ? '#ff5a1f' : (bal ? '#a855f7' : IDOL_PINK), R2));
    explosions.push(new Explosion(cx, cy, R * 0.8, rock ? 'rgba(255, 90, 31,' : 'rgba(255, 79, 216,', 0, p));
    triggerScreenShake(rock ? 9 : 5, rock ? 12 : 8); idolSfx('playExplosion');
    // Rock: nhảy ĐẬP xuống để lại VÒNG LỬA cháy 2s
    if (rock) bodyEffects.push(new IdolZone(p.id, 'fire', cx, cy, R * 0.9, 120, 0.12 * ds));
    // Giày Nhảy: vệt sao (chậm) tại điểm nổ
    if (idolLv(p, 'shoes')) bodyEffects.push(new IdolTrail(p.id, cx, cy));
    const dE = idolAlive(e) ? Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) : 1e9;
    // Vùng 2 (vòng ngoài, không sát thương): Quyến Rũ 0.5s (Ballad 0.8s)
    const ew = e ? e.w / 2 : 0;
    if (dE >= R + ew && dE < R2 + ew) idolMiniCharm(p, e, bal ? 48 : 0);
    if (dE < R + ew) {
        let dmg = 1.0 * ds;
        if (idolPrimary(p, 0)) { dmg += 0.6 * ds; if (e.shield > 0) { e.shield--; idolTxt(e, 'PHÁ KHIÊN!', '#ff8a00', 11); } }
        const hp0 = e.hp;
        e.takeDamage(dmg, p);
        if (idolCC(e)) e.kbX = (e.x + e.w / 2 >= cx ? 1 : -1) * 9;
        idolSlow(e, 0.65, bal ? 150 : 90);
        idolStun(p, e, bal ? 60 : 30);
        if (e.hp < hp0 || e.hp <= 0) idolFan(p, 1, true);
    }
    if (idolPrimary(p, 1)) {
        // Pop: xoá đạn thường địch gần điểm nổ
        if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (b && !b.hook && !b.unstoppable && Math.hypot(b.x + (b.w || 0) / 2 - cx, b.y + (b.h || 0) / 2 - cy) < R * 1.5) e.bullets.splice(i, 1);
        }
        p.idolPopShield = 1;
    }
}
function idolDashTick(p) {
    const dir = idolDir(p), e = idolEnemy(p), T = ++p.idolLT, home = p.idolHomeY;
    if (p.psyPinT > 0 || p.rgPinT > 0) { p.idolLM = ''; p.groundLunge = false; p.idolLT = 0; return; }   // bị Phản Chấn: đã bị hất về làn
    const pop = p.idolDashSt === 1;
    if (pop) p.invincibleTimer = Math.max(p.invincibleTimer || 0, 2);   // Pop: lướt BẤT TỬ
    if (p.idolLM === 'go') {
        if (isGrounded(p)) { p.idolLM = 'back'; p.groundLunge = false; return; }
        p.y += dir * (idolLv(p, 'shoes') ? 17 : 14);
        const eHome = e ? (e.id === 1 ? canvas.height - e.h - 22 : 20) : (dir < 0 ? 20 : canvas.height - 48);
        const reached = dir < 0 ? p.y <= eHome + p.h * 0.5 : p.y + p.h >= eHome + e.h * 0.5;
        if (idolTouchObj(p, pop) || reached || T > 70) {
            if (dir < 0) p.y = Math.max(0, p.y); else p.y = Math.min(canvas.height - p.h, p.y);
            idolDashBoom(p);
            p.idolLM = 'back'; p.idolLT = 0; p.groundLunge = false;
        }
        return;
    }
    if (p.idolLM === 'back') {
        const dy = home - p.y;
        if (Math.abs(dy) <= 18 || T > 70) {
            const again = p.idolDash2;
            idolEndDash(p);
            if (again && !isGrounded(p)) { p.idolLM = 'go'; p.idolLT = 0; p.idolHomeY = p.y; p.groundLunge = true; p.idolDashSt = 1; p.idolDash2 = 0; idolSfx('playDash'); return; }
            if (p.idolPopShield) { p.idolPopShield = 0; p.shield = (p.shield || 0) + 1; p.idolLShT = 150; idolTxt(p, 'KHIÊN ÁNH SÁNG', '#a5f3fc', 10); }
            return;
        }
        p.y += Math.sign(dy) * 18;
    }
}
// 2. Tia Lazer Tâm Điểm
// Sân Khấu: 🔥 Rock lazer TO hơn + vệt lửa trên làn địch · 💎 Pop +2 tia từ NGOÀI MÀN HÌNH, Idol vẫn DI CHUYỂN được
// (ẢO ẢNH đứng bắn tại chỗ) · 💜 Ballad sóng mê nhanh/rộng/lâu hơn, lazer gây CHOÁNG + CÂM LẶNG 0.5s.
function idolCastLaser(p, free) {
    const x = p.x + p.w / 2, pop = idolPrimary(p, 1), delay = pop ? 27 : 42;
    const rock = idolPrimary(p, 0), dmg = ((rock ? 1.9 : 1.5) + (idolE2(p) ? 0.4 : 0)) * idolDS(p);
    const bal = idolPrimary(p, 2);
    // Pop: người bắn là ẢO ẢNH (dữ liệu thuần) -> xe thật không bị khoá đứng yên
    const shooter = pop ? { id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, hp: 1, owner: p, idolGhost: 1 } : p;
    scheduleHitscan(shooter, delay, rock ? '#ff2d55' : (bal ? '#c084fc' : IDOL_GOLD), rock ? 38 : 26, () => idolLaserFire(p, x, dmg, rock, pop, bal), x);
    const e = idolEnemy(p), d = idolDir(p), y0 = d < 0 ? p.y - 4 : p.y + p.h + 4;
    if (pop) {
        bodyEffects.push(new IdolZone(p.id, 'ghost', p.x + p.w / 2, p.y + p.h / 2, 0, delay + 14, 0));
        if (idolAlive(e)) {
            const tx = e.x + e.w / 2, ty = e.y + e.h / 2, W = canvas.width;
            for (const sx of [-30, W + 30]) bodyEffects.push(new IdolZone(p.id, 'xbeam', sx, ty - d * 230, 0, delay + 16, 0.45 * idolDS(p), { x2: tx, y2: ty, fire: delay }));
        }
    }
    // Sóng Tâm Điểm: tới hàng địch IDOL_SPOT_LEAD tick trước khi Lazer bắn -> Lazer trúng lúc địch còn mê (hết 6 tick ân hạn) -> PHÁ MÊ
    if (idolAlive(e)) {
        const lead = bal ? 18 : IDOL_SPOT_LEAD;
        const T = Math.max(4, delay - lead), dist = e.y + e.h / 2 - y0;
        const vy = d * Math.max(0.5, Math.abs(dist) / T);
        bodyEffects.push(new IdolWave(p.id, x, y0, vy, bal ? 110 : 70, 1, T + 50, bal ? 48 : 0));
    }
}
function idolLaserFire(p, x, dmg, rock, pop, bal) {
    const e = idolEnemy(p), d = idolDir(p), from = d < 0 ? p.y : p.y + p.h, to = d < 0 ? 0 : canvas.height;
    const hitCol = (cx, half) => idolAlive(e) && Math.abs(cx - (e.x + e.w / 2)) < e.w / 2 + half;
    if (hitCol(x, rock ? 14 : 8)) {
        const hp0 = e.hp;
        e.takeDamage(dmg, p, { isPiercing: true });
        spawnSparkParticles(x, e.y + e.h / 2, IDOL_GOLD, 14);
        if (bal && idolAlive(e)) { idolStun(p, e, 30); if (idolCC(e)) e.silenceTimer = Math.max(e.silenceTimer || 0, 30); idolTxt(e, '💜 CHOÁNG · CÂM LẶNG', '#c084fc', 11); }
        if (e.hp < hp0 || e.hp <= 0) {
            idolFan(p, 1, true);
            if (pop && p.idolCd) { p.idolCd[1] = Math.max(0, p.idolCd[1] - 150); if (!idolE2(p)) p.idolCd = p.idolCd.map(v => Math.max(0, v - 150)); }
            if (bal) { idolHeal(p, 0.6 * idolRose(p)); bodyEffects.push(new IdolTrail(p.id, x, e.y + e.h / 2)); }
        }
    }
    // Rock: vệt lửa ngang trên làn địch tại cột lazer
    if (rock && e) bodyEffects.push(new IdolZone(p.id, 'flame', x, e.y + e.h / 2, 16, 150, 0.12 * idolDS(p), { hw: 46 }));
    // Đèn Sân Khấu Kép: +1 tia nhỏ lệch về phía địch
    if (idolLv(p, 'spot2') && e) {
        const sx = x + ((e.x + e.w / 2) >= x ? 1 : -1) * 28;
        if (hitCol(sx, 4)) e.takeDamage(0.6 * idolDS(p), p, { isPiercing: true });
        bodyEffects.push(new IdolBeam(p.id, sx, from, to, 8, 0));
    }
    if (rock) for (const s of [-1, 1]) {
        const sx = x + s * 30;
        if (hitCol(sx, 4)) e.takeDamage(0.6 * idolDS(p), p, { isPiercing: true });
        bodyEffects.push(new IdolBeam(p.id, sx, from, to, 8, 1));
    }
    if (typeof crates !== 'undefined') for (const c of crates) {
        if (c.active && x > c.x - 8 && x < c.x + c.w + 8) { c.active = false; if (typeof crateOnBreak === 'function') crateOnBreak(c, p); if (typeof grantCrateLoot === 'function') grantCrateLoot(c, p); }
    }
    bodyEffects.push(new IdolBeam(p.id, x, from, to, rock ? 34 : 22, rock ? 1 : (bal ? 2 : 0)));
    triggerScreenShake(rock ? 8 : 5, 8);
    idolSfx('playLaser');
}
// 3. Trái Tim Mê Hoặc
// Sân Khấu: 🔥 Rock giữa đường nổ thành 3 TIM NHỎ · 💎 Pop trúng thì NẢY ra tường rồi bật lại mê thêm 1 lần
// · 💜 Ballad Tim TO bay chậm, trúng / nổ để lại VÙNG LÃNG MẠN. re = Thư Tình (bắn lại miễn phí).
function idolCastHeart(p, re) {
    const pop = idolPrimary(p, 1), bal = idolPrimary(p, 2), dir = idolDir(p), cx = p.x + p.w / 2, s = bal ? 22 : (pop ? 17 : 13);
    const dk = idolDarkOn(p), s2 = dk ? s + 6 : s;
    spawnBullet(p, { x: cx - s2 / 2, y: dir < 0 ? p.y - s2 - 2 : p.y + p.h + 2, w: s2, h: s2, vx: 0, vy: dir * C.bulletSpeed * (bal ? 0.95 : (pop ? 1.75 : 1.35)) * (dk ? 1.25 : 1) * idolBS(p), dmg: (idolDarkOn(p) ? 2.0 : 1.0) * idolDS(p), hook: 'idol_heart', idolPop: pop ? 1 : 0, idolRock: idolPrimary(p, 0) ? 1 : 0, idolBal: bal ? 1 : 0, idolRe: re ? 1 : 0, idolDark: idolDarkOn(p) ? 1 : 0 });
    // Sóng Mê toả ra cùng Trái Tim: mỏng, rộng, bay nhanh -> Quyến Rũ 0.5s (Tim Tối: không có)
    bodyEffects.push(new IdolWave(p.id, cx, dir < 0 ? p.y - 4 : p.y + p.h + 4, dir * C.bulletSpeed * 2.6, 64, 0, 150));
    idolSfx('playPowerup');
}
function idolCastStyle(p) {
    const i = p.idolStyle || 0, st = IDOL_STYLES[i];
    if ((p.idolCd && p.idolCd[i] > 0) || p.ammo < st.cost || (i === 0 && p.idolLM)) { idolFireWave(p); return; }
    const dark = idolDarkOn(p);
    if (i === 0 && !dark && !idolStartDash(p)) return;
    if (i === 0 && dark && p.idolMW > 0) { idolFireWave(p); return; }
    idolSpendStyle(p, i);
    if (dark && i < 2 && typeof idolDarkCast === 'function') { idolDarkCast(p, i); return; }
    if (i === 1) idolCastLaser(p);
    if (i === 2) idolCastHeart(p);
}
function idolSwapStyle(p) {
    p.idolStyle = ((p.idolStyle || 0) + 1) % 3;
    if (idolE1(p) && p.idolCd) p.idolCd[p.idolStyle] = Math.max(0, p.idolCd[p.idolStyle] - 60);
    // Gậy Phát Sáng (Pop): đổi Phong Cách -> Phong Cách mới hồi xong ngay (mỗi 4s một lần)
    if (idolPrimary(p, 1) && idolLv(p, 'glow') && !(p.idolGlowCd > 0) && p.idolCd) { p.idolCd[p.idolStyle] = 0; p.idolGlowCd = 240; idolTxt(p, '🪄 HỒI NGAY', '#a5f3fc', 9, 14); }
    if (typeof idolEvoOnSwap === 'function') idolEvoOnSwap(p);
    p.idolSwapFx = 20;
    idolTxt(p, `${p.idolStyle + 1}. ${idolStyleName(p, p.idolStyle)}`, idolDarkOn(p) ? '#e879f9' : IDOL_STYLES[p.idolStyle].c, 11);
    idolSfx('playClick');
}
function idolStageCdMax(p) { return idolE1(p) ? 1320 : 1800; }
function idolOpenStage(p, s) {
    p.idolStage = s; p.idolStageMax = idolLv(p, 'encore') ? 1200 : 900; p.idolStageT = p.idolStageMax;
    p.idolStageCd = idolStageCdMax(p); p.idolStageCdMax = p.idolStageCd;
    p.idolGiftT = 300; p.idolStageFx = 40;
    if (idolLv(p, 'guard')) {
        p.shield = (p.shield || 0) + 1;
        p.freezeTimer = 0; p.slowTimer = 0; p.silenceTimer = 0; p.burnTimer = 0; p.burnStacks = 0; p.bleedTimer = 0; p.acidBurnTimer = 0;
        p.groundedTimer = 0; p.blindTimer = 0; p.confusionStacks = 0; p.idolCharmT = 0; p.charmEcho = 0; p.idolSlowT = 0;
    }
    if (idolLv(p, 'live')) idolFan(p, 3, '📱 LIVESTREAM');
    p.idolTourT = idolLv(p, 'tour') ? 300 : 0;
    const S = IDOL_STAGES[s];
    idolTxt(p, `${S.icon} ${S.name}!`, S.c, 13, 6);
    triggerScreenShake(4, 10);
    idolSfx('playPowerup');
}

// ---------- Tick chính (luôn chạy, kể cả khi bị choáng) ----------
function idolTick(p, now) {
    if (gameState.phase !== 'playing' || !idolAlive(p)) return;
    const d = idolData(p), e = idolEnemy(p);
    if (!p.idolCd) p.idolCd = [0, 0, 0];
    if (!p.idolInit) { p.idolInit = true; p.ammo = 50; }   // setupForNewRound đổ đầy đạn sau hook -> khởi đầu 50 Náo Nhiệt
    for (let i = 0; i < 3; i++) if (p.idolCd[i] > 0) p.idolCd[i]--;
    idolHeartScan(p);
    if (p.idolStageCd > 0) p.idolStageCd--;
    if (p.idolWaveCd > 0) p.idolWaveCd--;
    ['idolSwapFx', 'idolStageFx', 'idolCastFx', 'idolRecoil', 'idolGlowCd', 'idolTourT'].forEach(k => { if (p[k] > 0) p[k]--; });
    p.idolTk = (p.idolTk || 0) + 1;
    if (p.idolDarkFx > 0) p.idolDarkFx--;
    if (typeof idolEvoTick === 'function') idolEvoTick(p, e);
    // Thư Tình: Tim trượt -> 1s sau tự bắn lại
    if (p.idolLetterT > 0 && --p.idolLetterT === 0) { idolCastHeart(p, true); idolTxt(p, '💌 THƯ TÌNH', '#ff9de6', 10, 14); }
    if (p.idolLShT > 0 && --p.idolLShT === 0 && p.shield > 0) p.shield--;   // Khiên Ánh Sáng hết hạn
    // Sân Khấu
    if (p.idolStageT > 0) {
        p.idolStageT--;
        if (p.idolStageT === 0) p.idolStage = -1;
        else if (idolFull(p) && --p.idolGiftT <= 0) {
            p.idolGiftT = 300;
            const cx = Math.max(20, Math.min(canvas.width - 20, p.x + p.w / 2 + (Math.random() * 2 - 1) * 70));
            bodyEffects.push(new IdolGift(p.id, cx, canvas.height / 2, p.y + p.h / 2));
            if (idolAlive(e)) bodyEffects.push(new IdolStick(p.id, e.x + e.w / 2, e.y + e.h / 2, 1.0 * idolDS(p)));
        }
    }
    // Náo Nhiệt tự hồi
    p.lastShot = now; // tự quản đạn
    idolGainHype(p, (6 * (1 + idolSK(p, 1)) + 8 * idolSK(p, 2) + 2 * idolLv(p, 'hype')) / 60);
    // Fan: giữ ≥80 Náo Nhiệt 4s -> +1
    if (p.ammo >= 80) { if (++p.idolHiT >= 240) { p.idolHiT = 0; idolFan(p, 1, true); } } else p.idolHiT = 0;
    // (Mất Fan: chỉ khi bị đánh — idolFanOnHurt trong bọc takeDamage)
    // Lướt Vũ Đạo
    if (p.idolLM) idolDashTick(p);
    // Chọn Sân Khấu
    if (p.idolSel) { p.idolSelT++; if (!p.idolSelHeld && p.idolSelT - (p.idolSelRel || 0) > IDOL_SEL_TIMEOUT) p.idolSel = false; }
    // Hiệu ứng Sân Khấu lên địch
    if (idolAlive(e)) {
        const rk = idolSK(p, 0), pk = idolSK(p, 1), bk = idolSK(p, 2);
        if (rk > 0) addStatusVuln(e, 0.15 * rk);
        if (bk > 0 && idolCC(e)) addStatusSlow(e, 1 - 0.2 * bk);
        if (e.bullets) for (const b of e.bullets) if (b && !b.idolSl) { b.idolSl = 1; if (pk > 0) { b.vx *= 1 - 0.2 * pk; b.vy *= 1 - 0.2 * pk; } }
        if (pk > 0 && typeof e.lastReload === 'number') e.lastReload += 1000 / 60 * 0.15 * pk; // nạp đạn chậm 15%
    }
}
// Hiệu ứng trên nạn nhân (chậm, Mê Hoặc)
function idolTickVictim(v) {
    if (v.idolSlowT > 0) { v.idolSlowT--; addStatusSlow(v, v.idolSlowM || 0.65); }
}
// ---------- MÊ HOẶC dùng chung (Idol, Hồ Ly) — Phá Mê: js/game/charm-break.js ----------
const CHARM_BREAK_MIN = 0.2;
const CHARM_GRACE = 6;
const CHARM_ECHO = 45;              // DƯ ÂM: 0.75s sau khi Mê Hoặc hết tự nhiên, đòn đầu tiên vẫn Phá Mê (js/game/charm-break.js)

// Gán Mê Hoặc + nguồn/hệ số (mọi nơi gây Mê Hoặc nên đi qua đây)
// soft = true (Quyến Rũ ngắn): nếu đang Mê Hoặc dài hơn/bằng -> bỏ qua hoàn toàn (không đổi thời gian, hệ số, nguồn, ân hạn). Trả true nếu đã gán.
function charmApply(victim, src, ticks, mult, soft) {
    if (!victim) return false;
    const was = victim.idolCharmT > 0;
    if (soft && was && victim.idolCharmT >= (ticks | 0)) return false;
    victim.idolCharmT = Math.max(victim.idolCharmT || 0, ticks | 0);
    victim.charmBy = src ? src.id : 0;
    victim.charmMult = was ? Math.max(victim.charmMult || 0, mult || 1.5) : (mult || 1.5);   // đang mê sẵn -> giữ hệ số cao hơn
    victim.charmG = CHARM_GRACE;
    return true;
}
function charmFmt(m) { return '×' + (Math.round((m || 1.5) * 100) / 100); }

// Hiệu ứng vỡ tim khi Phá Mê (dữ liệu thuần, NET_CLASSES)
class CharmShatter {
    constructor(x, y, mult, seed) { this.x = x; this.y = y; this.mult = mult || 1.5; this.seed = seed || 1; this.t = 0; this.dur = 40; this.active = true; }
    update() { if (++this.t >= this.dur) this.active = false; }
    draw() {
        const k = this.t / this.dur, x = this.x, y = this.y;
        ctx.save();
        // vòng sóng hồng
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.strokeStyle = '#ff4f9a'; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.shadowBlur = 14; ctx.shadowColor = '#ff2d7a';
        ctx.beginPath(); ctx.arc(x, y, 10 + 46 * k, 0, Math.PI * 2); ctx.stroke();
        // 2 nửa trái tim tách ra theo đường nứt zíc-zắc
        const s = 13 * (1 + 0.25 * Math.min(1, k * 4)), off = 4 + 26 * k, rot = 0.6 * k;
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(x + side * off, y + 10 * k * k);
            ctx.rotate(side * rot);
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.35);
            if (side < 0) {
                ctx.bezierCurveTo(-s * 0.2, -s * 0.95, -s * 1.15, -s * 0.7, -s * 1.0, -s * 0.05);
                ctx.bezierCurveTo(-s * 0.85, s * 0.45, -s * 0.3, s * 0.75, 0, s);
            } else {
                ctx.bezierCurveTo(s * 0.2, -s * 0.95, s * 1.15, -s * 0.7, s * 1.0, -s * 0.05);
                ctx.bezierCurveTo(s * 0.85, s * 0.45, s * 0.3, s * 0.75, 0, s);
            }
            ctx.lineTo(side * -0.18 * s, s * 0.55); ctx.lineTo(side * 0.16 * s, s * 0.2); ctx.lineTo(side * -0.14 * s, -s * 0.08); ctx.closePath();
            const g = ctx.createLinearGradient(0, -s, 0, s);
            g.addColorStop(0, '#ffd1ec'); g.addColorStop(0.5, '#ff4f9a'); g.addColorStop(1, '#b0105a');
            ctx.fillStyle = g; ctx.fill();
            ctx.strokeStyle = '#fff0f8'; ctx.lineWidth = 1; ctx.stroke();
            ctx.restore();
        }
        // mảnh vỡ
        ctx.fillStyle = '#ffb3d9';
        for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + this.seed * 0.7, r = 8 + 52 * k * (0.6 + ((i * 37 + this.seed) % 7) / 10);
            const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + 14 * k * k, sz = 3.2 * (1 - k) + 0.6;
            ctx.save(); ctx.translate(px, py); ctx.rotate(a + k * 6);
            ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.8, sz * 0.7); ctx.lineTo(-sz * 0.8, sz * 0.5); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }
}

// Hệ số Phá Mê: ×1.5 · Trái Tim sân khấu Rock ×1.75 · Evo 2 / Full ×2
function idolCharmMult(p, b) { return (idolE2(p) || idolFull(p)) ? 2 : (b && b.idolRock ? 1.75 : 1.5); }
function idolCharmInput(v, raw) {
    const o = idolEnemy(v);
    const dx = o ? (o.x + o.w / 2) - (v.x + v.w / 2) : 0, sp = Math.max(1.5, v.speed || 3);
    return { l: dx < -sp, r: dx > sp, s: false };
}

// ---------- Đạn ----------
BulletHooks.register('idol_wave', {
    hit(b, attacker, victim) {
        idolGainHype(attacker, -4 * (1 + idolSK(attacker, 0)));   // Sóng Âm: +8 thay vì +12
        if (!victim) return;
        if (b.idolWS === 1 && attacker.idolCd) attacker.idolCd = attacker.idolCd.map(v => Math.max(0, v - 30));   // Pop: -0.5s hồi Phong Cách
        if (b.idolWS === 2 && idolAlive(victim)) { idolSlow(victim, 0.7, 60); idolMiniCharm(attacker, victim, 18, true); }   // Ballad: chậm + Quyến Rũ 0.3s
        if (b.idolWB && idolAlive(victim)) {   // Đàn Điện: nổ
            const x = victim.x + victim.w / 2, y = victim.y + victim.h / 2;
            explosions.push(new Explosion(x, y, 44, 'rgba(255, 90, 31,', 0, attacker));
            victim.takeDamage(0.5 * idolDS(attacker), attacker, { isAoE: true });
        }
    },
    draw(b) { if (typeof idolDrawWave === 'function') idolDrawWave(b); },
});
BulletHooks.register('idol_heart', {
    hit(b, attacker, victim) {
        if (!idolAlive(victim) && !(victim && victim.hp <= 0)) return;
        if (b.idolBal && !b.idolMini) bodyEffects.push(new IdolZone(attacker.id, 'romance', victim.x + victim.w / 2, victim.y + victim.h / 2, 72, 180, 0));
        if (b.idolPop && !b.idolBounce && idolAlive(victim)) idolHeartBounce(attacker, victim);
        if (b.idolDark) { b.idolBoomed = 1; idolTxt(victim, '🖤 GHEN TUÔNG!', '#c026d3', 12); return; }   // Evo 3B Tim Tối: chỉ gây sát thương
        if (b.idolBounce === 1) return;   // tim nảy chưa chạm tường: không mê
        if (!b.idolMini && !b.idolBounce) idolFan(attacker, b.idolPop ? 3 : 1, true);
        if (!idolCC(victim)) { if (victim && victim.weapon === 'juggernaut') idolTxt(victim, 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11); return; }
        b.idolBoomed = 1;
        // 1.75s / 2.5s khi đang mở Sân Khấu Ballad (Tim nhỏ Rock 1s, Pha Lê +0.8s); Mê Hoặc vỡ khi nhận đòn -> đòn đó ×idolCharmMult thành st CHUẨN (js/game/charm-break.js)
        charmApply(victim, attacker, (b.idolMini ? 60 : (b.idolBal ? 150 : 105)) + (idolLv(attacker, 'crystal') ? 48 : 0), idolCharmMult(attacker, b));
        if (typeof EvoSystem !== 'undefined') EvoSystem.gain(attacker, 'charm', 8);
        idolTxt(victim, '💘 MÊ HOẶC!', '#ff7ad9', 13);
        spawnSparkParticles(victim.x + victim.w / 2, victim.y + victim.h / 2, '#ff7ad9', 14);
    },
    edge(b, attacker) {
        if (b.idolBounce === 1 && b.y > 0 && b.y + b.h < canvas.height) { idolBounceWall(attacker, b); return 'keep'; }
        idolHeartBoom(attacker, b, b.x + b.w / 2, b.y + b.h / 2);
    },
    obstacle(b, attacker) { idolHeartBoom(attacker, b, b.x + b.w / 2, b.y + b.h / 2); },
    draw(b) { if (typeof idolDrawHeart === 'function') idolDrawHeart(b); },
});
// Trái Tim KHÔNG trúng trực diện -> NỔ (khi bay ngang hàng địch / chạm tường / vật cản): 0.6 st + choáng 0.75s trong bán kính
function idolHeartBoom(p, b, x, y) {
    if (!b || b.idolBoomed || !idolIs(p)) return;
    b.idolBoomed = 1;
    const e = idolEnemy(p), R = b.idolMini ? 46 : (b.idolPop ? 96 : 80);
    bodyEffects.push(new IdolRing(x, y, R, b.idolDark ? '#a21caf' : '#ff4f9a'));
    if (b.idolBal && !b.idolMini) bodyEffects.push(new IdolZone(p.id, 'romance', x, y, 72, 180, 0));
    if (idolLv(p, 'letter') && !b.idolRe && !b.idolMini && !b.idolBounce && !(p.idolLetterT > 0)) p.idolLetterT = 60;
    spawnSparkParticles(x, y, '#ff7ad9', 16);
    triggerScreenShake(4, 6);
    idolSfx('playExplosion');
    if (!idolAlive(e)) return;
    const dx = (e.x + e.w / 2) - x, dy = (e.y + e.h / 2) - y;
    if (dx * dx + dy * dy > (R + e.w / 2) * (R + e.w / 2)) return;
    const hp0 = e.hp;
    e.takeDamage((b.idolMini ? 0.3 : (b.idolDark ? 0.8 : 0.6)) * idolDS(p), p, { isAoE: true });
    if (b.idolDark) return;
    idolStun(p, e, b.idolMini ? 24 : (b.idolBal ? 60 : 45));
    if (idolCC(e)) idolTxt(e, '💥 TIM NỔ · CHOÁNG!', '#ff7ad9', 12);
    if (e.hp < hp0) idolFan(p, 1, true);
}
// AIM NHẸ: Trái Tim bẻ lái về phía địch, tối đa ±IDOL_HEART_MAXA so với đường thẳng, mỗi tick ≤ IDOL_HEART_TURN
// (luật homing chung: gần địch < 110px không bẻ; qua giữa sân bẻ yếu — homingTurnScale)
const IDOL_HEART_MAXA = 0.3, IDOL_HEART_TURN = 0.02;
function idolHeartSteer(p, b, e) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, tx = e.x + e.w / 2, ty = e.y + e.h / 2;
    const k = typeof homingTurnScale === 'function' ? homingTurnScale(b, p.id, tx, ty) : 1;
    if (!(k > 0)) return;
    const sp = Math.hypot(b.vx || 0, b.vy), sy = b.vy < 0 ? -1 : 1;
    const a = Math.atan2(b.vx || 0, Math.abs(b.vy));
    const want = Math.max(-IDOL_HEART_MAXA, Math.min(IDOL_HEART_MAXA, Math.atan2(tx - cx, Math.max(1, Math.abs(ty - cy)))));
    const na = a + Math.max(-IDOL_HEART_TURN * k, Math.min(IDOL_HEART_TURN * k, want - a));
    b.vx = sp * Math.sin(na); b.vy = sy * sp * Math.cos(na);
}
// Quét Trái Tim của Idol mỗi tick: bay qua hàng ngang của địch mà không trúng -> nổ ngay tại đó
function idolHeartScan(p) {
    const e = idolEnemy(p), d = idolDir(p);
    if (!idolAlive(e) || !p.bullets) return;
    const ey = e.y + e.h / 2;
    const W = canvas.width, mid = canvas.height / 2, add = [];
    for (const b of p.bullets) {
        if (b.hook !== 'idol_heart') continue;
        if (b.idolBounce) { idolBounceTick(p, b, e, W); continue; }
        if (b.idolBoomed) continue;
        const by = b.y + b.h / 2;
        // Rock: qua giữa sân -> nổ thành 3 Tim nhỏ
        if (b.idolRock && !b.idolMini && (d < 0 ? by <= mid : by >= mid)) {
            const sp = Math.hypot(b.vx || 0, b.vy), a0 = Math.atan2(b.vx || 0, Math.abs(b.vy));
            for (const k of [-1, 0, 1]) {
                const a = a0 + k * 0.28;
                add.push({ x: b.x + b.w / 2 - 5, y: by - 5, w: 10, h: 10, vx: sp * Math.sin(a), vy: d * sp * Math.cos(a), dmg: 0.35 * idolDS(p), hook: 'idol_heart', idolMini: 1, idolRock: 1 });
            }
            explosions.push(new Explosion(b.x + b.w / 2, by, 26, 'rgba(255, 90, 31,', 0, p));
            b.idolBoomed = 1; b.y = d < 0 ? -9999 : 99999; b.vy = 0;
            continue;
        }
        idolHeartSteer(p, b, e);
        if (d < 0 ? by <= ey : by >= ey) { idolHeartBoom(p, b, b.x + b.w / 2, ey); b.y = d < 0 ? -9999 : 99999; b.vy = 0; }
    }
    for (const o of add) spawnBullet(p, o);
}
// Pop: Tim trúng địch -> 1 Tim NẢY bay ngang ra bức tường xa, chạm tường bật lại lao vào địch (mê thêm 1 lần)
function idolHeartBounce(p, e) {
    const ex = e.x + e.w / 2, side = ex < canvas.width / 2 ? 1 : -1, s = 12;
    spawnBullet(p, { x: side > 0 ? e.x + e.w + 4 : e.x - s - 4, y: e.y + e.h / 2 - s / 2, w: s, h: s, vx: side * 9, vy: 0, dmg: 0.3 * idolDS(p), hook: 'idol_heart', idolBounce: 1, idolBoomed: 1, idolPop: 1, idolBT: 0 });
}
function idolBounceWall(p, b) {
    const e = idolEnemy(p), W = canvas.width;
    b.idolBounce = 2; b.x = Math.max(2, Math.min(W - b.w - 2, b.x));
    if (!idolAlive(e)) { b.vx = -b.vx; return; }
    const dx = e.x + e.w / 2 - (b.x + b.w / 2), dy = e.y + e.h / 2 - (b.y + b.h / 2), L = Math.hypot(dx, dy) || 1;
    b.vx = dx / L * 9; b.vy = dy / L * 9;
    spawnSparkParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff9de6', 6);
}
function idolBounceTick(p, b, e, W) {
    if (++b.idolBT > 150 || !idolAlive(e)) { b.y = -9999; b.vy = -1; b.vx = 0; return; }
    if (b.idolBounce === 2) {   // bám nhẹ địch
        const dx = e.x + e.w / 2 - (b.x + b.w / 2), dy = e.y + e.h / 2 - (b.y + b.h / 2), L = Math.hypot(dx, dy) || 1;
        b.vx += (dx / L * 9 - b.vx) * 0.08; b.vy += (dy / L * 9 - b.vy) * 0.08;
    }
}

// ---------- Hook nhân vật ----------
CharHooks.register('idol', {
    setup() {
        idolData(this);
        this.maxAmmo = 100; this.ammo = 50; this.idolInit = false;
        if (idolEvo(this, 3, 'b')) this.maxHp += 1;   // Evo 3B Thần Tượng Hai Mặt: bù +1 Max HP
        this.idolStyle = 0; this.idolCd = [0, 0, 0]; this.idolCdMax = [300, 300, 480];
        this.idolStage = -1; this.idolStageT = 0; this.idolStageMax = 900; this.idolStageCd = 0; this.idolStageCdMax = 1800;
        this.idolHold = 0; this.idolPrevS = false; this.idolHoldUsed = false; this.idolSel = false; this.idolSelT = 0; this.idolSelHeld = false; this.idolSelRel = 0;
        this.idolHiT = 0; this.idolDmgAcc = 0; this.idolWaveCd = 0; this.idolLShT = 0; this.idolGiftT = 300;
        this.idolLM = ''; this.idolLT = 0; this.groundLunge = false; this.idolPopShield = 0;
        this.idolSwapFx = 0; this.idolStageFx = 0; this.idolCastFx = 0; this.idolRecoil = 0;
        // Phần 2: Sân Khấu cường hoá / cửa hàng / Evo 3-4
        this.idolDash2 = 0; this.idolDashSt = -1; this.idolWaveN = 0; this.idolLetterT = 0; this.idolGlowCd = 0; this.idolTourT = 0; this.idolTk = 0;
        this.idolDark = false; this.idolDarkFx = 0; this.idolFaceCd = 0; this.idolDarkT = 0; this.idolMW = 0; this.idolMWd = 1; this.idolDropCd = 0; this.idolEncCd = 0; this.idolUseT = [-9999, -9999, -9999];
        this.idolMegaT = 0; this.idolPressK = 0;
        const en = idolEnemy(this);
        if (en) { en.idolRumT = 0; en.idolRumAcc = 0; en.idolPressT = 0; en.idolRomT = 0; en.idolUltBy = 0; }
        this.idolRumT = 0; this.idolPressT = 0; this.idolRomT = 0; this.idolUltBy = 0;
    },
    speed(v) {
        let m = 1 + 0.25 * idolSK(this, 1);
        if (idolE2(this)) m *= 1 + 0.015 * Math.min(10, Math.floor(idolFans(this) / 2));
        if (this.idolLM) m *= 0.5;
        return v * m;
    },
    shoot(inp, now) {
        const p = this, s = !!inp.s, pressed = s && !p.idolPrevS, released = !s && p.idolPrevS;
        p.idolPrevS = s;
        if (gameState.phase !== 'playing') return true;
        // Đang chọn Sân Khấu: nhấp mở Sân Khấu đang sáng
        if (p.idolSel && pressed && !p.idolSelHeld) {
            const idx = Math.floor(p.idolSelT / IDOL_SEL_CYCLE) % idolSelN(p);
            p.idolSel = false; p.idolHoldUsed = true; p.idolHold = 1;
            if (idx === 3) idolToggleDark(p); else idolOpenStage(p, idx);
            return true;
        }
        if (s) {
            p.idolHold++;
            if (!p.idolHoldUsed && !p.idolSel && p.idolHold >= idolHoldStage(p) && !(p.idolStageCd > 0) && !(p.idolStageT > 0)) {
                p.idolSel = true; p.idolSelT = 0; p.idolSelHeld = true; p.idolHoldUsed = true;
                idolSfx('playClick');
            } else if (!p.idolHoldUsed && !p.idolSel && p.idolHold >= idolHoldStage(p) && idolEvo(p, 3, 'b')) {
                // Evo 3B: Sân Khấu chưa sẵn -> giữ 1s đổi Sáng ⇄ Tối
                p.idolHoldUsed = true; idolToggleDark(p);
            }
            return true;
        }
        if (released) {
            const h = p.idolHold;
            p.idolHold = 0;
            if (p.idolSelHeld) { p.idolSelHeld = false; p.idolSelRel = p.idolSelT; p.idolHoldUsed = false; return true; }
            if (p.idolHoldUsed) { p.idolHoldUsed = false; return true; }
            if (h >= idolHoldSwap(p)) idolSwapStyle(p);
            else idolCastStyle(p);
        }
        return true;
    },
    roundEnd(result) {
        idolEndDash(this);
        this.idolSel = false; this.idolStage = -1; this.idolStageT = 0; this.idolCharmT = 0; this.charmEcho = 0;
        const d = idolData(this);
        if (result === 'win') idolFan(this, 5);
        else if (result === 'lose') idolLoseFans(this, idolRoundLoseFans(d.fans), 'THUA');
        if (typeof idolShopRoll === 'function') idolShopRoll(d);
        const pidS = this.id === 1 ? 'p1' : 'p2';
        const pts = d.fans * 2;
        d.pts += pts;
        let ad = 0;
        if (idolLv(this, 'ad')) {
            ad = Math.min(25, Math.floor(d.fans / 3) * 5);
            if (ad > 0) { if (this.id === 1) gameState.p1Coins += ad; else gameState.p2Coins += ad; }
        }
        d.last = { pts, ad, fans: d.fans, res: result };
        if (typeof isGearBotPlayer === 'function' && isGearBotPlayer(pidS) && typeof idolBotFanShop === 'function') idolBotFanShop(this);
    },
    evoLock(item) { return typeof idolEvoLockText === 'function' ? idolEvoLockText(this, item) : null; },
    shopButtons(container, playerId) { if (typeof idolFanShopButton === 'function') idolFanShopButton(this, container, playerId); },
});

// ---------- Bọc update: tick Idol + Mê Hoặc (ghi đè input ngang & cấm bắn) ----------
(function () {
    const origU = Player.prototype.update;
    Player.prototype.update = function () {
        let swapped = null;
        try {
            if (idolIs(this)) idolTick(this, Date.now());
            if (this.idolSlowT > 0) idolTickVictim(this);
            if (this.charmG > 0) this.charmG--;
            if (this.idolRomT > 0) this.idolRomT--;
            if (this.charmEcho > 0 && (--this.charmEcho === 0 || gameState.phase !== 'playing' || !(this.hp > 0) || this.idolCharmT > 0)) this.charmEcho = 0;
            if (this.idolCharmT > 0) {
                if (gameState.phase !== 'playing' || this.weapon === 'juggernaut' || !(this.hp > 0)) this.idolCharmT = 0;
                else {
                    this.idolCharmT--;
                    // Hết tự nhiên (không bị phá) -> DƯ ÂM 0.75s: đòn đầu tiên vẫn Phá Mê (trừ HỌP BÁO: khoá không vỡ)
                    if (this.idolCharmT === 0 && !(this.idolPressT > 0)) { this.charmEcho = CHARM_ECHO; this.charmEchoMult = this.charmMult || 1.5; this.charmEchoBy = this.charmBy || 0; }
                    const key = this.id === 1 ? 'p1' : 'p2';
                    if (typeof inputs !== 'undefined' && inputs[key]) { swapped = { key, v: inputs[key] }; inputs[key] = idolCharmInput(this, inputs[key]); }
                }
            }
        } catch (err) { console.error(err); }
        try { return origU.apply(this, arguments); }
        finally { if (swapped) inputs[swapped.key] = swapped.v; }
    };
})();

// ---------- Bọc takeDamage: Ballad giảm st, Rock (20% xuyên Khiên), Hype khi trúng, kết liễu ----------
(function () {
    const origTD = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        let opt = options;
        const enemyHit = attacker && attacker !== this && attacker instanceof Player;
        if (typeof amount === 'number' && amount > 0 && enemyHit) {
            if (idolIs(this)) amount *= 1 - 0.2 * idolSK(this, 2);
            if (attacker.idolRomT > 0) amount *= 0.75;   // Vùng Lãng Mạn: kẻ trong vùng gây ít sát thương hơn
            if (this.idolPressT > 0 && attacker.id === this.idolPressBy && idolIs(attacker)) amount *= 1.5;   // Nộ HỌP BÁO: mỗi đòn ×1.5
            if (idolIs(attacker)) {
                const rk = idolSK(attacker, 0);
                if (rk > 0 && this.shield > 0 && Math.random() < 0.2 * rk) opt = Object.assign({}, options || {}, { bypassShield: true });
            }
        }
        const hp0 = this.hp, sh0 = this.shield || 0;
        const r = origTD.call(this, amount, attacker, opt);
        // Tuyệt Kỹ Evo 4 (MEGA CONCERT / HỌP BÁO): giữ máu địch ≥ sàn ngân sách (trừ đòn EvoA.hit có kết liễu)
        const ub = this.idolUltBy ? (this.idolUltBy === 1 ? p1 : p2) : null;
        if (ub && ub !== this && ub.evoPilot && ub.evoPilot.capT > 0 && !(typeof EvoA !== 'undefined' && EvoA._direct)
            && (!attacker || attacker === ub || attacker.owner === ub)) {
            if (this.hp > 0 && this.hp < this.idolUltFloor) this.hp = this.idolUltFloor;
            ub.evoPilot.budget = Math.max(0, this.hp - this.idolUltFloor);
        }
        if (idolIs(this) && gameState.phase === 'playing' && this.hp < hp0) idolFanOnHurt(this, hp0 - Math.max(0, this.hp));
        if (this.idolRumT > 0 && enemyHit && attacker.id === this.idolRumBy && !(opt && opt.idolRumBoom) && this.hp < hp0) this.idolRumAcc = (this.idolRumAcc || 0) + (hp0 - Math.max(0, this.hp));
        if (enemyHit && idolIs(attacker) && gameState.phase === 'playing' && (this.hp < hp0 || (this.shield || 0) < sh0)) idolOnHit(attacker);
        if (enemyHit && idolIs(attacker) && hp0 > 0 && this.hp <= 0 && typeof bodyEffects !== 'undefined' && !bodyEffects.some(e => e instanceof IdolFinisher)) {
            bodyEffects.push(new IdolFinisher(attacker, this));
        }
        return r;
    };
})();

// ---------- Bot: nhấp kỹ năng khi thẳng hàng, giữ đổi Phong Cách / mở Sân Khấu ----------
// Trả về chuỗi nút bấm (mảng true/false theo tick) hoặc null
function idolBotPlan(bot, enemy, aligned) {
    if (!enemy || !(enemy.hp > 0) || bot.idolLM) return null;
    const rnd = Math.random();
    if (bot.idolSel) return [false, false, ...Array(Math.floor(rnd * 30)).fill(false), true, true, false];
    if (!(bot.idolStageCd > 0) && !(bot.idolStageT > 0) && rnd < 0.05) return Array(idolHoldStage(bot) + 3).fill(true).concat([false, false]);
    // Evo 3B: thỉnh thoảng đổi Sáng ⇄ Tối khi Sân Khấu chưa sẵn
    if (idolEvo(bot, 3, 'b') && (bot.idolStageCd > 0 || bot.idolStageT > 0) && rnd < 0.012) return Array(idolHoldStage(bot) + 3).fill(true).concat([false, false]);
    const i = bot.idolStyle || 0, cd = bot.idolCd || [0, 0, 0];
    const ready = j => !(cd[j] > 0) && bot.ammo >= IDOL_STYLES[j].cost;
    const dx = Math.abs(enemy.x + enemy.w / 2 - (bot.x + bot.w / 2));
    // Phong Cách hiện tại chưa dùng được nhưng Phong Cách khác dùng được (Evo 2) -> đổi
    if (!ready(i) && [0, 1, 2].some(j => j !== i && ready(j)) && rnd < 0.08) return Array(idolHoldSwap(bot) + 2).fill(true).concat([false, false]);
    if (ready(i)) {
        if (i === 0 && dx < 60) return [true, true, false];
        if (i !== 0 && aligned) return [true, true, false];
        if (i === 0 && rnd < 0.02) return Array(idolHoldSwap(bot) + 2).fill(true).concat([false, false]);
        return null;
    }
    if (aligned && !(bot.idolWaveCd > 0)) return [true, false];
    return null;
}
