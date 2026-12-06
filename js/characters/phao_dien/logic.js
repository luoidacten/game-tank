// ==========================================
// Pháo Điện (phao_dien) — Logic
// ------------------------------------------
// GIỮ Bắn: PHÓNG ĐIỆN — mở cột điện trước mũi xe (theo trục X, dài hết sân), tốn Năng Lượng
//   (~4.5s cạn, nhả hồi đầy ~2s; cạn hẳn -> QUÁ TẢI 1s). Địch trong cột: tia sét nối nòng -> địch,
//   (địch phải ở trong vùng 0.5s thì tia mới nối) ĐIỆN TÍCH tụ 0 -> 100% (~2s), sát thương 0.01 -> 1.5/giây theo Điện Tích. Ra khỏi cột: Điện Tích giảm dần (~1s).
//   Tường / vật cản chặn tia (núp tường để khắc chế).
// Nội tại 1 SÉT LAN: mọi thứ trong cột bị giật (triệu hồi, ụ, thùng, xe tiền: 60% sát thương),
//   sét nhảy tiếp 2 bước (Full: 4) sang mục tiêu trong 110px (Evo 1: 140px) — xe địch đứng gần vật bị giật cũng bị giật
//   (75% sát thương, vẫn tụ Điện Tích). Đạn thường của địch bay qua cột điện bị đốt (đạn to / tia không bị).
// Nội tại 2 CỘT THU LÔI: Điện Tích đầy -> địch NHIỄM ĐIỆN 2s: gây ít hơn 20% sát thương, chạy chậm 15%. Hồi 4s.
// Evo 1 Cao Áp: cột rộng 90px, Điện Tích đầy sau 1.3s.
// Evo 2 Giáp Điện Cao Thế: cứ 2s phóng liên tục +1 lớp giáp (tối đa 3): mỗi lớp −10% sát thương nhận;
//   đòn NỔ bị vô hiệu hoàn toàn (tốn 1 lớp). Ngừng phóng 2s thì mất dần 1 lớp / 2s.
// Full Evo SIÊU DẪN: không Quá Tải (cạn năng lượng vẫn phóng với 50% sát thương), Điện Tích tối đa 130%,
//   tia nảy 4 mục tiêu phụ.
// Trạng thái: toàn số/bool/mảng thuần trên player -> đồng bộ online.
// ==========================================
const PD_HALF = 30, PD_HALF_E1 = 45;
const PD_DRAIN = 100 / 270, PD_REGEN = 100 / 120, PD_OVERLOAD = 60; // ~4.5s phóng, hồi đầy ~2s
const PD_LOCK = 30; // địch phải ở trong vùng 0.5s thì tia mới nối & bắt đầu tụ sát thương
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

// SÉT LAN (mặc định): mọi thứ trong cột bị giật, sét nhảy tiếp sang mục tiêu gần đó (kể cả xe địch đứng cạnh
//   vật đang bị giật) -> mở rộng tầm. Trả về { links:[[x1,y1,x2,y2,toEnemy]], objs:[node], enemy: 0 | 1 (trực tiếp) | 2 (qua lan) }
function pdChainGraph(p, n, half, reach) {
    const e = pdEnemy(p), nodes = [];
    const add = (o, kind) => {
        if (!o || !o.active || o === p || (o.owner && o.owner === p)) return;
        nodes.push({ o, kind, x: o.x + (o.w || 0) / 2, y: o.y + (o.h || 0) / 2, w: o.w || 10, h: o.h || 10, d: -1 });
    };
    if (e && e.hp > 0) nodes.push({ o: e, kind: 'enemy', x: e.x + e.w / 2, y: e.y + e.h / 2, w: e.w, h: e.h, d: -1 });
    [turrets, creatorTurrets, creatorDrones, creatorRobots, necroMinions, ghostDecoys, moneyTrucks].forEach(L => L.forEach(o => add(o, 'obj')));
    crates.forEach(c => add(c, 'crate'));
    // công trình / tường / chướng ngại (tia bị chặn nhưng vẫn giật chúng)
    [sniperWalls, bastions].forEach(L => L.forEach(o => add(o, 'obj')));
    if (movingObstacle && movingObstacle.active && !movingObstacle.isImmortal) add(movingObstacle, 'obj');
    if (e && e.creatorShield && e.creatorShield.active) add(e.creatorShield, 'obj');
    bodyEffects.forEach(o => { if (o && o.isStone) add(o, 'obj'); });
    const hops = pdFull(p) ? 4 : 2, hopR = pdEvo1(p) ? 140 : 110, links = [], q = [];
    for (const nd of nodes) {
        const fwd = (nd.y - n.y) * n.dirY;
        if (Math.abs(nd.x - n.x) <= half + nd.w / 2 && fwd > 0 && fwd <= reach + nd.h / 2) {
            nd.d = 0; q.push(nd); links.push([n.x, n.y, nd.x, nd.y, nd.kind === 'enemy' ? 1 : 0]);
        }
    }
    for (let k = 0; k < q.length; k++) {
        const a = q[k];
        if (a.d >= hops) continue;
        for (const b of nodes) {
            if (b.d >= 0 || Math.hypot(b.x - a.x, b.y - a.y) > hopR + (b.w + a.w) / 4) continue;
            b.d = a.d + 1; q.push(b); links.push([a.x, a.y, b.x, b.y, b.kind === 'enemy' ? 1 : 0]);
        }
    }
    const en = q.find(nd => nd.kind === 'enemy');
    return { links: links.map(l => l.map(v => Math.round(v))), objs: q.filter(nd => nd.kind !== 'enemy'), enemy: en ? (en.d === 0 ? 1 : 2) : 0 };
}

function pdHitSecondary(p, s, dmg) {
    const o = s.o;
    if (s.kind === 'crate') {
        o.pdAcc = (o.pdAcc || 0) + dmg;
        if (o.pdAcc >= 0.5) { o.active = false; if (typeof crateOnBreak === 'function') crateOnBreak(o, p); if (typeof grantCrateLoot === 'function') grantCrateLoot(o, p); }
        return;
    }
    if (o.isImmortal) return;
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
        this.pdRodCD = 0; this.pdEmpCD = 0; this.pdLinks = []; this.pdViaChain = 0; this.pdLockT = 0; this.pdFireT = 0; this.pdIdleT = 0;
        this.pdArmor = 0; this.pdArmorHit = 0; this.pdHold = 0; this.pdUltT = 0; this.pdE3CD = 0;
        const e = pdEnemy(this); if (e) e.pdShockT = 0;
    },
});

const PD_E2_EMP_AT = 0.6; // Evo 2: mốc Điện Tích gây EMP

CharHooks.register('phao_dien', {
    setup() { this.setupPhaoDien(); },

    update() {
        const full = pdFull(this), e1 = pdEvo1(this), e2 = pdEvo2(this), e = pdEnemy(this);
        this.pdTick++;
        if (this.pdOverload > 0) this.pdOverload--;
        if (this.pdRodCD > 0) this.pdRodCD--;
        if (this.pdEmpCD > 0) this.pdEmpCD--;
        if (this.pdArmorHit > 0) this.pdArmorHit--;
        if (e && e.pdShockT > 0) { e.pdShockT--; addStatusSlow(e, 0.85); }
        if (this.silenceTimer > 0 || this.freezeTimer > 0) this.pdOn = false;
        const n = pdNozzle(this), half = pdHalf(this);
        let linked = false, graph = null;
        this.pdLinks = [];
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
                graph = pdChainGraph(this, n, half, this.pdReach);
                // khoá mục tiêu: địch ở trong vùng đủ 0.5s mới nối tia
                if (graph.enemy > 0) this.pdLockT = Math.min(PD_LOCK, (this.pdLockT || 0) + 1);
                else this.pdLockT = Math.max(0, (this.pdLockT || 0) - 2);
                linked = graph.enemy > 0 && this.pdLockT >= PD_LOCK;
                if (!linked) graph.links = graph.links.filter(l => !l[4]);
                this.pdLinks = graph.links;
                this.pdViaChain = graph.enemy === 2 ? 1 : 0;
                // Giáp Điện Cao Thế: mỗi 2s phóng liên tục +1 lớp
                this.pdFireT++; this.pdIdleT = 0;
                if (e2 && this.pdFireT % 120 === 0 && this.pdArmor < 3) {
                    this.pdArmor++;
                    addFloatingText(n.x, this.y + (this.id === 1 ? this.h + 14 : -8), '🛡 GIÁP ĐIỆN ' + this.pdArmor, '#a5f3fc', 11);
                }
            }
        } else {
            this.pdFireT = 0; this.pdLockT = 0;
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
        // Vật bị giật (không cần nối tới địch)
        if (graph && graph.objs.length && this.pdTick % 6 === 0) {
            // mỗi vật có Điện Tích riêng: bị giật liên tục thì dame tăng dần (như xe địch)
            const cap2 = full ? 1.3 : 1, step = 6 / (e1 ? 80 : 120);
            graph.objs.forEach(s => {
                const o = s.o, gap = this.pdTick - (o.pdHeatT == null ? -999 : o.pdHeatT);
                let h = o.pdHeat || 0;
                if (gap > 6) h = Math.max(0, h - (gap - 6) / 60);
                h = Math.min(cap2, h + step);
                o.pdHeat = h; o.pdHeatT = this.pdTick;
                const amt = (PD_DPS_MIN + (PD_DPS_MAX - PD_DPS_MIN) * h) * this.damage * 0.6 / 10;
                pdHitSecondary(this, s, amt);
            });
        }
        if (linked) {
            const weakMul = (this.pdEnergy <= 0 ? 0.5 : 1) * (this.pdViaChain ? 0.75 : 1);
            const dps = (PD_DPS_MIN + (PD_DPS_MAX - PD_DPS_MIN) * this.pdCharge) * this.damage * weakMul;
            this.pdAcc += dps / 60;
            if (this.pdTick % 6 === 0 && this.pdAcc > 0) {
                const amt = this.pdAcc; this.pdAcc = 0;
                e.takeDamage(amt, this, { isDot: true, pdShock: true });
            }
            // Evo 2: Điện Tích ≥ 60% -> địch NHIỄM ĐIỆN: EMP 0.5s (vẫn bắn đạn thường, tắt nội tại / Skill / Nộ). Hồi 4s
            if (e2 && this.pdCharge >= PD_E2_EMP_AT && !(this.pdEmpCD > 0) && typeof applyEMP === 'function') {
                applyEMP(e, 30, this, { noSilence: true }); this.pdEmpCD = 240;
                addFloatingText(e.x + e.w / 2, e.y + (e.id === 1 ? -32 : e.h + 36), '⚡ EMP', '#67e8f9', 12);
                spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, '#67e8f9', 10);
            }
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
