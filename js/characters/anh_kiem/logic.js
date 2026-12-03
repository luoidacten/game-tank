// ==========================================
// ẢNH KIẾM (anh_kiem) — Đối Đầu / Cơ Động
// ------------------------------------------
// RÚT KIẾM: mỗi phát bắn có độ trễ 0.25s (bấm -> 0.25s sau đạn mới ra).
// ĐOẠT KIẾM (1 lớp, hồi 5s; hiện VÙNG CẢNH BÁO cho cả 2 bên): địch ở trong vùng trước mũi xe (lệch trái/phải chút vẫn tính),
//   bạn bấm bắn TRƯỚC, trong 0.25s rút kiếm địch cũng bắn -> phát bắn của địch bị HUỶ, địch Câm Lặng 0.25s,
//   đạn của bạn ra ngay và bay rất nhanh. Hồi lớp NGAY khi bắn trúng địch hoặc khi nhận lá chắn (giãn cách 1s).
// ĐOẠT NHỊP: đạn trúng -> địch bị TRÓI (không di chuyển) 0.33s, hồi 1s. Địch đang Câm Lặng nhận thêm 20% sát thương.
// LƯỚT ẢNH: đổi hướng trái/phải nhanh -> lướt ngang, 0.17s đạn xuyên qua (NÉ SÁT: +1 đạn), hồi 2.5s.
//   Sau khi lướt 1.5s: rút kiếm nhanh (0.13s), hồi đạn nhanh, đạn bay nhanh hơn.
// Evo 1 BỘ PHÁP VÔ ẢNH: lướt xa hơn, hồi 1.8s; phát đầu sau lướt +60% dame; đạn bay nhanh hơn 15%.
// Evo 2 PHONG ẤN KIẾM: Câm Lặng 0.75s; địch bị Câm Lặng -> bạn +25% dame; Đoạt Kiếm cộng 2s hồi Skill của địch.
// FULL EVO (Kiếm Thánh): Đoạt Kiếm hồi 3s, Đoạt Kiếm thành công làm mới Lướt Ảnh, +20% sát thương.
// Toàn bộ trạng thái là số/chuỗi/mảng thuần (online host-authoritative).
// ==========================================
const AK_WIND = 15, AK_WIND_FAST = 8, AK_GAP = 8, AK_ZONE = 30, AK_STACK_T = 300, AK_ICD = 60;
const AK_SIL = 15, AK_SIL_E2 = 45, AK_ROOT = 20, AK_ROOT_CD = 60;
const AK_DASH_CD = 150, AK_DASH_CD_E1 = 108, AK_DASH_T = 10, AK_HASTE = 90, AK_TAP_GAP = 12;
const AK_STEAL_KEYS = ['w', 'h', 'dmg', 'color', 'isPiercing', 'isExplosive', 'explosionRadius', 'isRocket'];

function akEvo1(p) { return p.hasUpgrade('evo_ak_1'); }
function akEvo2(p) { return p.hasUpgrade('evo_ak_2'); }
function akFull(p) { return typeof hasLegacyFullEvo === 'function' && hasLegacyFullEvo(p, 'anh_kiem'); }
function akEnemy(p) { return p.id === 1 ? p2 : p1; }
function akMaxStacks(p) { return typeof EvoBodyKit !== 'undefined' && EvoBodyKit.has(p, 3) ? 2 : 1; }
// Địch có đang trong vùng Đoạt Kiếm (trước mũi xe, lệch trái/phải chút vẫn tính)?
function akInZone(p, e) { return !!e && e.hp > 0 && Math.abs((e.x + e.w / 2) - (p.x + p.w / 2)) <= AK_ZONE + e.w / 2; }
function akRefill(p, why) {
    if (p.akStacks >= akMaxStacks(p) || p.akRefillCD > 0) return;
    p.akStacks = akMaxStacks(p); p.akStackT = 0; p.akRefillCD = 60;
    addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? p.h + 16 : -10), '⚔ ĐOẠT KIẾM' + (why ? ' · ' + why : ''), '#fda4af', 10);
}
// Hook mở rộng cho Evo 3/4 (js/characters/anh_kiem/evo.js)
const AkEvo = { onCounter: null, nextShot: null, onStanceEnd: null };

function akFire(p, kind) {
    const dir = p.id === 1 ? -1 : 1, e = akEnemy(p);
    const haste = p.akHaste > 0, counter = kind === 'counter';
    let spd = C.bulletSpeed * (counter ? 2.2 : (haste ? 1.8 : 1.5));
    let dmg = p.damage, w = 12, h = 18, extra = {};
    if (p.akPower > 0) { dmg *= 1.6; p.akPower = 0; extra.akPow = 1; }
    if (akEvo1(p)) spd *= 1.15;
    if (akFull(p)) dmg *= 1.2; // Kiếm Thánh
    if (counter) { w = 16; h = 24; }
    // Evo 3: viên đạn cướp được bắn trả
    const stolen = AkEvo.nextShot ? AkEvo.nextShot(p) : null;
    if (stolen) { Object.assign(extra, stolen); dmg = Math.max(dmg, stolen.dmg || 0); w = stolen.w || w; h = stolen.h || h; spd = Math.max(spd, C.bulletSpeed * 1.6); }
    spawnBullet(p, {
        x: p.x + p.w / 2 - w / 2, y: dir < 0 ? p.y - h : p.y + p.h, w, h,
        vx: 0, vy: dir * spd, dmg, hook: 'anh_kiem', akCounter: counter ? 1 : 0, ...extra, dmg,
    });
    p.akMuzzle = counter ? 14 : 8;
    p.akGap = AK_GAP;
    if (soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot();
}

// Đoạt Kiếm thành công: huỷ đòn địch vừa bắn
function akCounter(p, e, fresh, freshHs) {
    let stolen = null;
    fresh.forEach(b => {
        const i = e.bullets.indexOf(b);
        if (i >= 0) e.bullets.splice(i, 1);
        if (!stolen) { stolen = {}; AK_STEAL_KEYS.forEach(k => { if (b[k] !== undefined && typeof b[k] !== 'object') stolen[k] = b[k]; }); }
        spawnSparkParticles(b.x + (b.w || 0) / 2, b.y + (b.h || 0) / 2, '#fda4af', 8);
    });
    freshHs.forEach(w => { w.active = false; });
    p.akStacks--; p.akStackT = 0; p.akICD = AK_ICD;
    const sil = akEvo2(p) ? AK_SIL_E2 : AK_SIL;
    e.silenceTimer = Math.max(e.silenceTimer || 0, sil);
    if (akEvo2(p) && e.skillCd !== undefined) e.skillCd = (e.skillCd || 0) + 120; // Phong Ấn: +2s hồi Skill
    if (akFull(p)) p.akDashCD = 0;
    p.akWind = 0;
    akFire(p, 'counter');
    p.akFlash = 24; p.akFlashX = Math.round(e.x + e.w / 2);
    addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -20 : e.h + 26), '⚔ ĐOẠT KIẾM!', '#f43f5e', 16);
    triggerScreenShake(5, 8);
    if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'counter', 12);
    if (AkEvo.onCounter) AkEvo.onCounter(p, e, stolen);
}

function akDash(p, dir) {
    if (p.akDashCD > 0 || (typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0) return;
    p.akDashT = AK_DASH_T; p.akDashDir = dir; p.akGrazed = 0;
    p.akDashCD = akEvo1(p) ? AK_DASH_CD_E1 : AK_DASH_CD;
    p.akHaste = AK_HASTE + AK_DASH_T;
    if (akEvo1(p)) p.akPower = 1;
    p.akTrail = [];
    if (soundSystem && !soundSystem.muted && soundSystem.playDash) soundSystem.playDash();
}

CharHooks.register('anh_kiem', {
    setup() {
        this.akStacks = 1; this.akStackT = 0; this.akICD = 0; this.akRefillCD = 0;
        this.akWind = 0; this.akWindMax = AK_WIND; this.akPrevS = false; this.akGap = 0;
        this.akPrevL = false; this.akPrevR = false; this.akRelL = -99; this.akRelR = -99; this.akTick = 0;
        this.akDashT = 0; this.akDashDir = 1; this.akDashCD = 0; this.akHaste = 0; this.akGrazed = 0; this.akPower = 0;
        this.akRootCD = 0; this.akShieldPrev = this.shield || 0; this.akFlash = 0; this.akFlashX = 0; this.akMuzzle = 0;
        this.akTrail = []; this.akStance = 0; this.akStanceN = 0; this.akStolen = null; this.akBaseReload = this.reloadTime;
    },
    update(inp) {
        const t = ++this.akTick, e = akEnemy(this);
        // Lớp Đoạt Kiếm
        const maxS = akMaxStacks(this), regen = akFull(this) ? 180 : AK_STACK_T;
        if (this.akStacks < maxS && ++this.akStackT >= regen) { this.akStacks++; this.akStackT = 0; }
        if (this.akStacks > maxS) this.akStacks = maxS;
        if (this.akICD > 0) this.akICD--;
        if (this.akRefillCD > 0) this.akRefillCD--;
        if (this.akRootCD > 0) this.akRootCD--;
        if (this.akFlash > 0) this.akFlash--;
        if (this.akMuzzle > 0) this.akMuzzle--;
        if (this.akStance > 0 && --this.akStance <= 0 && AkEvo.onStanceEnd) AkEvo.onStanceEnd(this);
        // Nhận lá chắn -> hồi Đoạt Kiếm
        if ((this.shield || 0) > this.akShieldPrev) akRefill(this, 'KHIÊN');
        this.akShieldPrev = this.shield || 0;
        // Lướt Ảnh: đổi hướng nhanh
        const l = !!inp.l, r = !!inp.r;
        if (!l && this.akPrevL) this.akRelL = t;
        if (!r && this.akPrevR) this.akRelR = t;
        if (r && !this.akPrevR && (l || t - this.akRelL <= AK_TAP_GAP)) akDash(this, 1);
        if (l && !this.akPrevL && (r || t - this.akRelR <= AK_TAP_GAP)) akDash(this, -1);
        this.akPrevL = l; this.akPrevR = r;
        if (this.akDashCD > 0) this.akDashCD--;
        if (this.akDashT > 0) {
            this.akDashT--;
            const spd = akEvo1(this) ? 9 : 6;
            this.x = Math.max(0, Math.min(canvas.width - this.w, this.x + this.akDashDir * spd));
            this.akTrail.push(Math.round(this.x));
            if (this.akTrail.length > 6) this.akTrail.shift();
        } else if (this.akTrail.length && t % 3 === 0) this.akTrail.shift();
        // Tăng tốc sau lướt: hồi đạn nhanh
        if (this.akHaste > 0) { this.akHaste--; this.reloadTime = this.akBaseReload * 0.5; }
        else this.reloadTime = this.akBaseReload;
        // Phát hiện đòn địch vừa bắn (đạn mới / tia cảnh báo mới)
        const fresh = [], freshHs = [];
        if (e) {
            (e.bullets || []).forEach(b => { if (b && !b._akS) { b._akS = 1; fresh.push(b); } });
            bodyEffects.forEach(f => {
                if (f && f.active && f instanceof HitscanWarning && !f._akS && (f.owner === e || (f.owner && f.owner.owner === e))) { f._akS = 1; freshHs.push(f); }
            });
        }
        // Rút kiếm
        if (this.akWind > 0) {
            if ((fresh.length || freshHs.length) && this.akStacks > 0 && this.akICD <= 0 && akInZone(this, e)) {
                akCounter(this, e, fresh, freshHs);
            } else if (--this.akWind <= 0) akFire(this, 'normal');
        }
        if (this.akGap > 0) this.akGap--;
    },
    speed(v) {
        if (this.akDashT > 0 || this.akStance > 0) return 0;
        return v;
    },
    shoot(inp, now) {
        // Nhấp hoặc GIỮ đều được (giữ = tự rút kiếm liên tục, giãn cách AK_GAP sau mỗi phát)
        this.akPrevS = !!inp.s;
        if (inp.s && this.akWind <= 0 && !(this.akGap > 0) && this.ammo >= 1 && !(this.akStance > 0)) {
            this.ammo--; this.lastShot = now;
            this.akWind = this.akWindMax = this.akHaste > 0 ? AK_WIND_FAST : AK_WIND;
        }
        return true;
    },
    // Lướt: đạn xuyên qua (Né Sát +1 đạn)
    beforeDamage(amount, attacker, options) {
        const o = options || {};
        if (o.unavoidable || o.isEnvironmental) return false;
        if (this.akStance > 0) { // Evo 4 Tĩnh Tâm: chém tan mọi đòn
            this.akStanceN = Math.min(5, (this.akStanceN || 0) + 1);
            spawnSparkParticles(this.x + this.w / 2, this.id === 1 ? this.y : this.y + this.h, '#ffffff', 6);
            return true;
        }
        if (this.akDashT > 0) {
            if (!this.akGrazed) {
                this.akGrazed = 1; this.ammo = Math.min(this.maxAmmo, this.ammo + 1);
                addFloatingText(this.x + this.w / 2, this.y + (this.id === 1 ? -14 : this.h + 18), '💨 NÉ SÁT +1', '#e2e8f0', 11);
            }
            return true;
        }
        return false;
    },
});

// Đạn Ảnh Kiếm trúng: Đoạt Nhịp (trói) + hồi Đoạt Kiếm; sát thương lên địch bị Câm Lặng
(function () {
    const orig = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const a = attacker instanceof Player ? attacker : null;
        const foe = this.id === 1 ? p2 : p1;
        if (amount > 0 && this.silenceTimer > 0 && foe && foe.weapon === 'anh_kiem' && !(foe.empT > 0)) {
            amount *= 1.2; // Đoạt Nhịp: địch Câm Lặng nhận thêm 20%
            if (a === foe && akEvo2(foe)) amount *= 1.25; // Phong Ấn Kiếm
        }
        const hp0 = this.hp;
        const r = orig.call(this, amount, attacker, options);
        if (a && a !== this && a.weapon === 'anh_kiem' && !(a.empT > 0) && this.hp < hp0 && !(options && options.isDot)) {
            if (a.akRootCD <= 0 && this.hp > 0) {
                this.rootTimer = Math.max(this.rootTimer || 0, AK_ROOT); a.akRootCD = AK_ROOT_CD;
                addFloatingText(this.x + this.w / 2, this.y + (this.id === 1 ? this.h + 14 : -8), '⛓ TRÓI', '#fda4af', 10);
            }
            akRefill(a, 'TRÚNG');
            if (typeof EvoSystem !== 'undefined') EvoSystem.gain(a, 'hit', 3);
        }
        return r;
    };
})();
