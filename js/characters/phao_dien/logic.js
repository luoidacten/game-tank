// ==========================================
// Pháo Điện (phao_dien) — Logic
// ------------------------------------------
// GIỮ Bắn: PHÓNG ĐIỆN — mở cột điện trước mũi xe (theo trục X, dài hết sân), tốn Năng Lượng
//   (~3s cạn, nhả hồi đầy ~2.5s; cạn hẳn -> QUÁ TẢI 1s). Địch trong cột: tia sét nối nòng -> địch,
//   ĐIỆN TÍCH tụ 0 -> 100% (~2s), sát thương 0.01 -> 1.5/giây theo Điện Tích. Ra khỏi cột: Điện Tích giảm dần (~1s).
//   Tường / vật cản chặn tia (núp tường để khắc chế).
// Nội tại 1 TỤ ĐIỆN HOÀN HẢO: tia nảy sang tối đa 2 mục tiêu phụ gần địch (triệu hồi, ụ, thùng, xe tiền) 60% sát thương;
//   đạn thường của địch bay qua cột điện bị đốt (đạn to / tia không bị).
// Nội tại 2 CỘT THU LÔI: Điện Tích đầy -> địch NHIỄM ĐIỆN 2s: gây ít hơn 20% sát thương, chạy chậm 15%. Hồi 4s.
// Evo 1 Cao Áp: cột rộng 90px, Điện Tích đầy sau 1.3s.
// Evo 2 Giáp Điện Cao Thế: cứ 2s phóng liên tục +1 lớp giáp (tối đa 3): mỗi lớp −10% sát thương nhận;
//   đòn NỔ bị vô hiệu hoàn toàn (tốn 1 lớp). Ngừng phóng 2s thì mất dần 1 lớp / 2s.
// Full Evo SIÊU DẪN: không Quá Tải (cạn năng lượng vẫn phóng với 50% sát thương), Điện Tích tối đa 130%,
//   tia nảy 4 mục tiêu phụ.
// Trạng thái: toàn số/bool/mảng thuần trên player -> đồng bộ online.
// ==========================================
const PD_HALF = 30, PD_HALF_E1 = 45;
const PD_DRAIN = 100 / 180, PD_REGEN = 100 / 150, PD_OVERLOAD = 60;
const PD_DPS_MIN = 0.01, PD_DPS_MAX = 1.5;

function pdEvo1(p) { return p.hasUpgrade('evo_pd_1'); }
function pdEvo2(p) { return p.hasUpgrade('evo_pd_2'); }
function pdFull(p) { return pdEvo1(p) && pdEvo2(p) && (typeof hasLegacyFullEvo === 'function' ? hasLegacyFullEvo(p, 'phao_dien') : hasFullEvo(p, 'phao_dien')); }
// Móc cho Evo 3 (js/characters/phao_dien/evo.js gán): onTap(p) khi nhấp nhanh (< 0.2s).
const PdEvo3 = { onTap: null };
function pdEnemy(p) { return p === p1 ? p2 : p1; }
function pdHalf(p) { return p.pdUltT > 0 ? 80 : (pdEvo1(p) ? PD_HALF_E1 : PD_HALF); }
function pdNozzle(p) { const d = p.id === 1 ? -1 : 1; return { x: p.x + p.w / 2, y: d < 0 ? p.y : p.y + p.h, dirY: d }; }

// Tầm thực tế dọc trục (bị tường / vật cản chặn) — dùng lại hàm của Bình Phun
function pdReach(p, n) {
    if (typeof spBlockers === 'function' && typeof spEffectiveRange === 'function') return spEffectiveRange(p, n, spBlockers(p));
    return canvas.height;
}

// Mục tiêu phụ cho Tụ Điện Hoàn Hảo: thực thể có hp thuộc phía địch / trung lập, gần địch
function pdSecondaries(p, e, max) {
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2, out = [];
    const push = (o, kind) => {
        if (!o || !o.active || o === p) return;
        if (o.owner && o.owner === p) return;
        const ox = o.x + (o.w || 0) / 2, oy = o.y + (o.h || 0) / 2, d = Math.hypot(ox - ex, oy - ey);
        if (d < 170) out.push({ o, kind, d, x: ox, y: oy });
    };
    [turrets, creatorTurrets, creatorDrones, creatorRobots, necroMinions, ghostDecoys, moneyTrucks].forEach(L => L.forEach(o => push(o, 'obj')));
    (crates || []).forEach(c => push(c, 'crate'));
    return out.sort((a, b) => a.d - b.d).slice(0, max);
}

function pdHitSecondary(p, s, dmg) {
    const o = s.o;
    if (s.kind === 'crate') {
        o.pdAcc = (o.pdAcc || 0) + dmg;
        if (o.pdAcc >= 1) { o.active = false; if (typeof crateOnBreak === 'function') crateOnBreak(o, p); if (typeof grantCrateLoot === 'function') grantCrateLoot(o, p); }
        return;
    }
    if (typeof o.takeDamage === 'function') o.takeDamage(dmg, p);
    else if (typeof o.hp === 'number') { o.hp -= dmg; if (o.hp <= 0) o.active = false; }
}

// Đạn thường của địch bay vào cột điện -> bị đốt
function pdBurnBullets(p, n, half, reach) {
    const e = pdEnemy(p);
    if (!e || !e.bullets) return;
    for (let i = e.bullets.length - 1; i >= 0; i--) {
        const b = e.bullets[i];
        if (!b || b.isRaycast || b.isLaser || (b.w || 0) > 14 || (b.h || 0) > 26) continue;
        const bx = b.x + (b.w || 0) / 2, by = b.y + (b.h || 0) / 2, fwd = (by - n.y) * n.dirY;
        if (fwd < 0 || fwd > reach || Math.abs(bx - n.x) > half) continue;
        e.bullets.splice(i, 1);
        spawnSparkParticles(bx, by, '#7dd3fc', 4);
    }
}

Object.assign(Player.prototype, {
    setupPhaoDien() {
        this.maxAmmo = 0; this.ammo = 0;
        this.pdEnergy = 100; this.pdOn = false; this.pdOverload = 0; this.pdRegenDelay = 0;
        this.pdCharge = 0; this.pdLinked = false; this.pdReach = 0; this.pdAcc = 0; this.pdTick = 0;
        this.pdRodCD = 0; this.pdChain = []; this.pdFireT = 0; this.pdIdleT = 0;
        this.pdArmor = 0; this.pdArmorHit = 0; this.pdHold = 0; this.pdUltT = 0; this.pdE3CD = 0;
        const e = pdEnemy(this); if (e) e.pdShockT = 0;
    },
});

CharHooks.register('phao_dien', {
    setup() { this.setupPhaoDien(); },

    update() {
        const full = pdFull(this), e1 = pdEvo1(this), e2 = pdEvo2(this), e = pdEnemy(this);
        this.pdTick++;
        if (this.pdOverload > 0) this.pdOverload--;
        if (this.pdRodCD > 0) this.pdRodCD--;
        if (this.pdArmorHit > 0) this.pdArmorHit--;
        if (e && e.pdShockT > 0) { e.pdShockT--; addStatusSlow(e, 0.85); }
        if (this.silenceTimer > 0 || this.freezeTimer > 0) this.pdOn = false;
        const n = pdNozzle(this), half = pdHalf(this);
        let linked = false;
        this.pdChain = [];
        if (this.pdOn) {
            this.pdRegenDelay = 18;
            if (!(this.pdUltT > 0)) this.pdEnergy = Math.max(0, this.pdEnergy - PD_DRAIN);
            const weak = this.pdEnergy <= 0; // chỉ Full Evo phóng được khi cạn
            if (weak && !full) {
                this.pdOn = false; this.pdOverload = PD_OVERLOAD;
                addFloatingText(n.x, this.y + (this.id === 1 ? -14 : this.h + 18), '⚡ QUÁ TẢI!', '#94a3b8', 12);
            } else {
                this.pdReach = pdReach(this, n);
                pdBurnBullets(this, n, half, this.pdReach);
                if (e && e.hp > 0) {
                    const ex = e.x + e.w / 2, ey = e.y + e.h / 2, fwd = (ey - n.y) * n.dirY;
                    linked = Math.abs(ex - n.x) <= half + e.w / 2 && fwd > 0 && fwd <= this.pdReach + e.h / 2;
                }
                // Giáp Điện Cao Thế: mỗi 2s phóng liên tục +1 lớp
                this.pdFireT++; this.pdIdleT = 0;
                if (e2 && this.pdFireT % 120 === 0 && this.pdArmor < 3) {
                    this.pdArmor++;
                    addFloatingText(n.x, this.y + (this.id === 1 ? this.h + 14 : -8), '🛡 GIÁP ĐIỆN ' + this.pdArmor, '#a5f3fc', 11);
                }
            }
        } else {
            this.pdFireT = 0;
            if (this.pdRegenDelay > 0) this.pdRegenDelay--;
            else if (this.pdOverload <= 0) this.pdEnergy = Math.min(100, this.pdEnergy + PD_REGEN);
            if (this.pdArmor > 0 && ++this.pdIdleT % 120 === 0) this.pdArmor--;
        }
        // Điện Tích
        const cap = full ? 1.3 : 1;
        if (linked && this.pdUltT > 0) this.pdCharge = Math.max(this.pdCharge, 1);
        else if (linked) this.pdCharge = Math.min(cap, this.pdCharge + 1 / (e1 ? 80 : 120));
        else this.pdCharge = Math.max(0, this.pdCharge - 1 / 60);
        this.pdLinked = linked;
        if (linked) {
            const weakMul = this.pdEnergy <= 0 ? 0.5 : 1;
            const dps = (PD_DPS_MIN + (PD_DPS_MAX - PD_DPS_MIN) * this.pdCharge) * this.damage * weakMul;
            this.pdAcc += dps / 60;
            if (this.pdTick % 6 === 0 && this.pdAcc > 0) {
                const amt = this.pdAcc; this.pdAcc = 0;
                e.takeDamage(amt, this, { isDot: true, pdShock: true });
                // Tụ Điện Hoàn Hảo: nảy sang mục tiêu phụ
                pdSecondaries(this, e, full ? 4 : 2).forEach(s => { pdHitSecondary(this, s, amt * 0.6); });
            }
            pdSecondaries(this, e, full ? 4 : 2).forEach(s => this.pdChain.push([Math.round(s.x), Math.round(s.y)]));
            // Cột Thu Lôi
            if (this.pdCharge >= 1 && this.pdRodCD <= 0) {
                e.pdShockT = 120; this.pdRodCD = 240;
                addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -18 : e.h + 22), '⚡ NHIỄM ĐIỆN', '#facc15', 13);
                spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, '#facc15', 12);
            }
        } else this.pdAcc = 0;
    },

    speed(v) { return this.pdOn ? v * 0.85 : v; },

    shoot(inp) {
        // Nhấp nhanh (< 0.2s) -> Evo 3 Điện Nối Cao Thế (nếu có)
        if (inp.s) this.pdHold++;
        else { if (this.pdHold > 0 && this.pdHold < 12 && PdEvo3.onTap) PdEvo3.onTap(this); this.pdHold = 0; }
        if (this.pdUltT > 0) { this.pdOn = true; return true; } // Tuyệt Kỹ: phóng liên tục
        const want = !!inp.s && this.pdOverload <= 0 && !(this.silenceTimer > 0) && !(this.freezeTimer > 0);
        if (want && !this.pdOn && this.pdEnergy < 8 && !pdFull(this)) { this.pdOn = false; return true; }
        if (want && !this.pdOn && soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot();
        this.pdOn = want;
        return true;
    },
});

// Sát thương: Nhiễm Điện (địch gây −20%) & Giáp Điện Cao Thế (−10%/lớp, vô hiệu đòn nổ)
(function () {
    const exCheck = Explosion.prototype.checkCollision;
    Explosion.prototype.checkCollision = function () {
        Explosion.pdInBlast = true;
        try { return exCheck.apply(this, arguments); } finally { Explosion.pdInBlast = false; }
    };
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        if (attacker && attacker !== this && attacker.pdShockT > 0) amount *= 0.8;
        if (this.weapon === 'phao_dien' && this.pdArmor > 0 && amount > 0) {
            if (Explosion.pdInBlast) {
                this.pdArmor--; this.pdArmorHit = 20;
                addFloatingText(this.x + this.w / 2, this.y - 10, '🛡 CHẶN NỔ!', '#a5f3fc', 13);
                spawnSparkParticles(this.x + this.w / 2, this.y + this.h / 2, '#a5f3fc', 10);
                return 0;
            }
            amount *= 1 - 0.1 * this.pdArmor;
            this.pdArmorHit = 10;
        }
        return td.call(this, amount, attacker, options);
    };
})();
