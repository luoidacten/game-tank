// ==========================================
// SÁT THƯƠNG LÊN ĐỐI TƯỢNG THẾ GIỚI (dùng chung cho mọi body)
// ------------------------------------------
// "Đối tượng thế giới" = mọi thứ trên sân có máu nhưng KHÔNG phải xe:
//   vật triệu hồi (ụ súng, drone, robot, lính, bản sao, tường/đá triệu hồi, thiết bị G.E.A.R...),
//   xe tiền / xe bản đồ, hộp tiếp tế (không có máu -> coi như 0.5 máu ảo), chướng ngại phá được.
// Luật phe: chỉ đánh đồ của ĐỊCH hoặc TRUNG LẬP, không bao giờ đánh đồ của chính mình.
// Đòn không có chủ (môi trường, owner null) đánh mọi đối tượng.
//
// API:
//   worldObjectsFor(attacker)                                   -> danh sách vật nhận sát thương được
//   worldDamageObj(o, dmg, attacker, kind)                      -> gây sát thương 1 vật (tự lo thùng / xe tiền / takeDamage / takeHit / hp)
//   hitWorldObjects(attacker, x, y, r, dmg, kind, opt)          -> vùng tròn (vụ nổ, skill diện rộng)
//   hitWorldRect(attacker, x, y, w, h, dmg, kind, opt)          -> hình chữ nhật (tia / laser)
//   hitWorldColumn(attacker, x, halfW, fromY, dirY, dmg, kind)  -> cột dọc (hitscan)
//   zoneTickObjects(attacker, inside, perTick, kind)            -> vùng DOT, gọi mỗi tick
//   worldZonesTick()                                            -> quét mọi vùng DOT đã đăng ký (WH_ZONES), gọi 1 lần/tick ở physics
// kind: 'bullet' | 'blast' | 'fire' | 'acid' | 'poison' | 'shock' | 'ice' | 'laser' | 'magic' | 'blade'
//
// AXIT ăn mòn vật rất nhanh: x4 sát thương so với lên xe, cộng thêm % Max HP của vật
// (đòn trực tiếp +10% Max HP, vùng axit +20% Max HP mỗi giây). Vật bị ăn mòn sủi bọt xanh.
// Chỉ chạy trên máy host / chơi offline (tickPhysics của guest không mô phỏng).
// Hiệu ứng hình ảnh chỉ là 2 trường thuần trên vật: whFxK (loại) & whFxT (tick còn lại) -> đồng bộ online được.
// ==========================================

const WH_ACID_MULT = 4;        // axit: hệ số sát thương lên vật (so với lên xe)
const WH_ACID_HIT_PCT = 0.10;  // axit: đòn trực tiếp thêm 10% Max HP vật
const WH_ACID_ZONE_PCT = 0.20; // axit: vùng thêm 20% Max HP vật mỗi giây
const WH_CRATE_HP = 0.5;       // hộp tiếp tế: máu ảo
const WH_FX_TICKS = { acid: 54, fire: 30, poison: 36, shock: 22, ice: 30 };

// Class trong bodyEffects được coi là vật thể nhận sát thương (ngoài khối đá isStone)
const WH_BFX_CLASSES = ['StoneBlock', 'TsClone', 'TsWall', 'ClClone', 'TadClone', 'ArSpiderling', 'JkPhantom',
    'TlWhite', 'TlBlack', 'GearSupportDrone', 'GearBarrierWall', 'GearFieldDevice', 'HoLySoul'];

function whPlayerOf(a) {
    for (let i = 0; a && i < 5; i++) {
        if (a === p1 || a === p2) return a;
        a = a.owner;
    }
    return null;
}
// Phe của 1 đối tượng: 1 / 2, hoặc 0 (trung lập)
function whTeamOf(o) {
    if (!o) return 0;
    const pl = whPlayerOf(o.owner);
    if (pl) return pl.id;
    if (o.owner && (o.owner.id === 1 || o.owner.id === 2)) return o.owner.id;
    if (o.team === 1 || o.team === 2) return o.team;
    if (o.ownerId === 1 || o.ownerId === 2) return o.ownerId;
    return 0;
}
// Phe của người gây sát thương (xe, vật triệu hồi, vùng có team...)
function whAttackerTeam(a) {
    if (!a) return 0;
    const pl = whPlayerOf(a);
    if (pl) return pl.id;
    if (a.team === 1 || a.team === 2) return a.team;
    if (a.ownerId === 1 || a.ownerId === 2) return a.ownerId;
    return 0;
}
function whIsCrate(o) { return typeof Crate !== 'undefined' && o instanceof Crate; }
function whIsTruck(o) { return typeof MoneyTruck !== 'undefined' && o instanceof MoneyTruck; }
function whMaxHp(o) {
    if (whIsCrate(o)) return WH_CRATE_HP;
    if (typeof o.maxHp === 'number' && o.maxHp > 0) return o.maxHp;
    if (typeof o.getMaxHp === 'function') { const m = o.getMaxHp(); if (m > 0) return m; }
    if (typeof o.whMaxHp !== 'number') o.whMaxHp = typeof o.hp === 'number' && o.hp > 0 ? o.hp : 1;
    return o.whMaxHp;
}

// ---- Danh sách vật (lưu đệm theo tick + phe để vùng DOT không quét lại mỗi lần) ----
let WH_GEN = 0;
const _whCache = { gen: -1, lists: {} };
function _whCollectAll() {
    const out = [];
    const push = (o) => {
        if (!o || o.active === false || o === p1 || o === p2 || typeof o.x !== 'number' || !(o.w > 0)) return;
        if (o.isImmortal) return;
        if (!whIsCrate(o) && typeof o.hp !== 'number') return; // không có máu -> bỏ qua
        out.push(o);
    };
    const lists = [typeof crates !== 'undefined' ? crates : null, typeof moneyTrucks !== 'undefined' ? moneyTrucks : null,
        typeof turrets !== 'undefined' ? turrets : null, typeof creatorTurrets !== 'undefined' ? creatorTurrets : null,
        typeof creatorRobots !== 'undefined' ? creatorRobots : null, typeof necroMinions !== 'undefined' ? necroMinions : null,
        typeof sniperWalls !== 'undefined' ? sniperWalls : null, typeof bastions !== 'undefined' ? bastions : null,
        typeof confinementCages !== 'undefined' ? confinementCages : null, typeof ghostDecoys !== 'undefined' ? ghostDecoys : null];
    for (const l of lists) if (Array.isArray(l)) l.forEach(push);
    if (typeof movingObstacle !== 'undefined' && movingObstacle && movingObstacle.active) push(movingObstacle);
    if (typeof bodyEffects !== 'undefined') {
        for (const e of bodyEffects) {
            if (!e || !e.active || !e.constructor) continue;
            if (e.isStone || WH_BFX_CLASSES.includes(e.constructor.name)) push(e);
        }
    }
    for (const p of [p1, p2]) {
        if (!p) continue;
        if (Array.isArray(p.drones)) p.drones.forEach(push);
        if (p.creatorDrone) push(p.creatorDrone);
        if (p.creatorShield && p.creatorShield.active) push(p.creatorShield);
    }
    return out;
}
let _whUseCache = false; // chỉ bật trong worldZonesTick / hitscan (nhiều lần quét trong cùng 1 nhịp)
function worldObjectsFor(attacker) {
    const team = whAttackerTeam(attacker);
    if (!_whUseCache || _whCache.gen !== WH_GEN) { _whCache.gen = WH_GEN; _whCache.lists = {}; }
    let all = _whCache.lists.all;
    if (!all) all = _whCache.lists.all = _whCollectAll();
    let l = _whCache.lists[team];
    if (!l) l = _whCache.lists[team] = all.filter(o => { const t = whTeamOf(o); return team === 0 || t === 0 || t !== team; });
    return l.filter(o => o.active !== false);
}

// ---- Gây sát thương 1 vật ----
function whMarkFx(o, kind) {
    const T = WH_FX_TICKS[kind];
    if (!T || whIsCrate(o)) return;
    if (o.whFxK !== kind || !(o.whFxT > 0)) o.whFxK = kind;
    o.whFxT = Math.max(o.whFxT || 0, T);
}
// Thưởng khi phá xe tiền (giống khi bắn nổ xe bằng đạn)
function whTruckKilled(n, pl) {
    const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    explosions.push(new Explosion(cx, cy, 60, 'rgba(255,215,0,', 0, pl));
    if (!pl) return;
    let money = 50; if (pl.weapon === 'money_tank') money *= 2;
    if (pl.id === 1) gameState.p1Coins += money; else gameState.p2Coins += money;
    if (typeof addFloatingText === 'function') addFloatingText(cx, n.y, `+$${money} 💰`, '#facc15', 14);
    if (pl.weapon === 'inventor') pl.components = (pl.components || 0) + (pl.hasUpgrade('evo_inv_1') ? 3 : 2);
    if (pl.weapon === 'genius') pl.gears = (pl.gears || 0) + 2;
    if (pl.weapon === 'evolution' && typeof pl.onEvolutionCrateEat === 'function') pl.onEvolutionCrateEat('truck');
    if (typeof onGearTruckDestroyed === 'function') onGearTruckDestroyed(n, pl);
}
// dmg: sát thương ĐÃ quy đổi (gọi qua các hàm hit*/zone* để được tự nhân theo kind)
function worldDamageObj(o, dmg, attacker, kind) {
    if (!o || o.active === false || o.isImmortal || !(dmg > 0)) return 0;
    const pl = whPlayerOf(attacker);
    if (whIsCrate(o)) {
        o.whAcc = (o.whAcc || 0) + dmg;
        if (o.whAcc < WH_CRATE_HP) return dmg;
        o.active = false;
        if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest' && o.id) {
            if (!onlineManager.guestDestroyedCrates) onlineManager.guestDestroyedCrates = new Set();
            onlineManager.guestDestroyedCrates.add(o.id);
        }
        if (typeof crateOnBreak === 'function') crateOnBreak(o, pl);
        if (pl && typeof grantCrateLoot === 'function') grantCrateLoot(o, pl);
        else explosions.push(new Explosion(o.x + o.w / 2, o.y + o.h / 2, 26, 'rgba(255,255,255,', 0, null));
        return dmg;
    }
    whMarkFx(o, kind);
    if (whIsTruck(o)) {
        let d = dmg;
        if (pl && pl.weapon === 'money_tank') d *= 2;
        if (pl && pl.hasGear && pl.hasGear('gear_crate_magnet_s')) d *= 2;
        if (typeof feetBreakMult === 'function') d *= feetBreakMult(pl);
        const was = o.hp;
        o.hp -= d;
        if (was > 0 && o.hp <= 0) { o.active = false; whTruckKilled(o, pl); }
        return d;
    }
    if (typeof o.takeDamage === 'function') { o.takeDamage(dmg, pl || attacker); return dmg; }
    if (typeof o.takeHit === 'function') { o.takeHit(dmg, pl || attacker); return dmg; }
    if (typeof o.hp !== 'number') return 0;
    const was = o.hp;
    o.hp -= dmg;
    if (was > 0 && o.hp <= 0 && !(typeof bodyEffects !== 'undefined' && bodyEffects.includes(o))) {
        // vật trong bodyEffects tự xử lý cái chết ở update() của nó (nổ, phản phệ...)
        o.active = false;
        explosions.push(new Explosion(o.x + o.w / 2, o.y + (o.h || 0) / 2, 36, 'gray', 0, pl));
    }
    return dmg;
}
// Quy đổi sát thương theo loại cho 1 đòn trực tiếp
function whHitDmg(o, dmg, kind) {
    if (kind === 'acid') return dmg * WH_ACID_MULT + whMaxHp(o) * WH_ACID_HIT_PCT;
    return dmg;
}

// ---- Hình dạng ----
function whRectCircle(o, x, y, r) {
    const nx = Math.max(o.x, Math.min(x, o.x + o.w)), ny = Math.max(o.y, Math.min(y, o.y + (o.h || o.w)));
    return (nx - x) * (nx - x) + (ny - y) * (ny - y) < r * r;
}
function whRectRect(o, x, y, w, h) {
    return o.x < x + w && o.x + o.w > x && o.y < y + h && o.y + (o.h || o.w) > y;
}

// Vùng tròn: vụ nổ, skill diện rộng. opt: { falloff, skip(o), objs }
function hitWorldObjects(attacker, x, y, r, dmg, kind, opt) {
    if (!(dmg > 0) || !(r > 0)) return 0;
    opt = opt || {};
    let n = 0;
    for (const o of (opt.objs || worldObjectsFor(attacker))) {
        if (o.active === false || (opt.skip && opt.skip(o)) || !whRectCircle(o, x, y, r)) continue;
        let d = dmg;
        if (opt.falloff) {
            const dist = Math.hypot(o.x + o.w / 2 - x, o.y + (o.h || o.w) / 2 - y);
            d *= Math.max(0.2, 1 - dist / r);
        }
        worldDamageObj(o, whHitDmg(o, d, kind), attacker, kind);
        n++;
    }
    return n;
}
// Hình chữ nhật: tia / laser
function hitWorldRect(attacker, x, y, w, h, dmg, kind, opt) {
    if (!(dmg > 0)) return 0;
    opt = opt || {};
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    let n = 0;
    for (const o of (opt.objs || worldObjectsFor(attacker))) {
        if (o.active === false || (opt.skip && opt.skip(o)) || !whRectRect(o, x, y, w, h)) continue;
        worldDamageObj(o, whHitDmg(o, dmg, kind), attacker, kind);
        n++;
    }
    return n;
}
// Cột dọc từ fromY theo hướng dirY (-1 lên / 1 xuống) tới mép sân (hoặc tới stopY)
function hitWorldColumn(attacker, x, halfW, fromY, dirY, dmg, kind, opt) {
    opt = opt || {};
    const end = typeof opt.stopY === 'number' ? opt.stopY : (dirY < 0 ? 0 : canvas.height);
    const top = Math.min(fromY, end), bot = Math.max(fromY, end);
    return hitWorldRect(attacker, x - halfW, top, halfW * 2, bot - top, dmg, kind, opt);
}

// Vùng DOT: inside(o) -> bool; perTick: sát thương mỗi tick (đã chia 60 từ sát thương/giây)
function zoneTickObjects(attacker, inside, perTick, kind, opt) {
    opt = opt || {};
    for (const o of worldObjectsFor(attacker)) {
        if (o.active === false || (opt.skip && opt.skip(o)) || !inside(o)) continue;
        if (!(perTick > 0)) { whMarkFx(o, kind); continue; } // vùng chỉ khống chế: vẫn hiện hiệu ứng (băng giá...)
        let d = perTick;
        if (kind === 'acid') d = perTick * WH_ACID_MULT + whMaxHp(o) * WH_ACID_ZONE_PCT / 60;
        worldDamageObj(o, d, attacker, kind);
    }
}

// ---- Bảng vùng DOT dùng chung: class -> { kind, dps(z) (sát thương/giây lên vật, trước khi nhân theo kind), shape } ----
// shape: 'zone' (hình chữ nhật bo tròn r*ZONE_AX x r*ZONE_AY như zoneRectPath), 'circle' (r), 'rect' (hw/hh), hoặc hàm inside(z, o)
// Vùng đã tự đánh vật (AcidZone, BodyZone axit, CocFireZone, TatZone...) KHÔNG có trong bảng để tránh đánh 2 lần.
const WH_ZONES = {
    IceZone: { kind: 'ice', dps: z => (z.owner && z.owner.hasUpgrade && z.owner.hasUpgrade('evo_ice_2')) ? 1 : 0 },
    RadiationZone: { kind: 'poison', dps: () => 2 },
    SpellZone: { kind: 'magic', dps: () => 1 },
    VoidZone: { kind: 'magic', dps: () => 0 },
    FireZone: { kind: 'fire', dps: () => 1, skip: o => whIsTruck(o) || (typeof turrets !== 'undefined' && turrets.includes(o)) },
    BodyZone: {
        kind: z => z.kind === 'fire' ? 'fire' : (z.kind === 'ice' ? 'ice' : (z.kind === 'drain' ? 'poison' : 'magic')),
        dps: z => ({ fire: 0.5, drain: 0.3, spikes: 0.4 })[z.kind] * (z.power || 1) || 0,
        when: z => z.kind !== 'acid',
    },
    ThunderZone: { kind: 'shock', dps: z => (z.dmg || 0.2) * 2 },
    TzZone: { kind: z => z.kind === 'magnet' || z.kind === 'spark' ? 'shock' : 'fire', dps: z => z.kind === 'magnet' ? 0.5 : 0.25 },
    FcZone: { kind: 'fire', dps: z => (typeof FC_ZONE_DMG !== 'undefined' ? FC_ZONE_DMG : 0.1) * (z.power || 1) * 2, shape: 'rect', hw: z => z.hw * (z.grow || 1), hh: z => z.hh },
    TsFirePool: { kind: 'fire', dps: z => 0.9 * ((z.owner && z.owner.damage) || 1) },
    KazDomain: { kind: 'blade', dps: z => 0.4 * ((z.owner && z.owner.damage) || 1), shape: 'circle' },
    MrCrater: { kind: 'fire', dps: () => 0.2, shape: 'rect', hw: z => z.r, hh: () => 22 },
    JkZone: { kind: 'poison', dps: z => (z.dot || 0) * 4 + (z.bleed ? 0.2 : 0) },
    DjSoundZone: { kind: 'shock', dps: z => 0.3 * ((typeof djFull === 'function' && z.owner && djFull(z.owner)) ? 1.4 : 1) },
    TnZone: { kind: 'magic', dps: z => z.drain ? 0.3 : 0, shape: 'rect', hw: z => z.r, hh: z => z.r },
    BgBlackHole: { kind: 'magic', dps: () => 0.3, shape: 'rect', hw: z => z.r, hh: () => 60 },
    KgPool: { kind: 'poison', dps: () => 0.3, shape: 'circle' },
};
function whZoneOwner(z) {
    if (z.owner) return z.owner;
    if (z.team === 1) return p1;
    if (z.team === 2) return p2;
    return null; // vùng môi trường (vd Vùng Phóng Xạ) -> đánh mọi vật
}
function whZoneInside(z, cfg) {
    const shape = cfg.shape || 'zone';
    if (shape === 'circle') return o => whRectCircle(o, z.x, z.y, z.r);
    if (shape === 'rect') {
        const hw = cfg.hw(z), hh = cfg.hh(z);
        return o => Math.abs(o.x + o.w / 2 - z.x) < hw + o.w / 2 && Math.abs(o.y + (o.h || o.w) / 2 - z.y) < hh + (o.h || o.w) / 2;
    }
    const R = z.r || 0;
    return o => Math.abs(o.x + o.w / 2 - z.x) < R * ZONE_AX + o.w / 2 && Math.abs(o.y + (o.h || o.w) / 2 - z.y) < R * ZONE_AY + (o.h || o.w) / 2;
}
function whZoneTick(z) {
    if (!z || !z.active || !z.constructor) return;
    const cfg = WH_ZONES[z.constructor.name];
    if (!cfg || (cfg.when && !cfg.when(z))) return;
    const kind = typeof cfg.kind === 'function' ? cfg.kind(z) : cfg.kind;
    const dps = cfg.dps(z) || 0;
    zoneTickObjects(whZoneOwner(z), whZoneInside(z, cfg), dps / 60, kind, cfg.skip ? { skip: cfg.skip } : null);
}
// Gọi 1 lần mỗi tick (physics, host/offline)
function worldZonesTick() {
    WH_GEN++;
    _whUseCache = true;
    try { _worldZonesTick(); } finally { _whUseCache = false; WH_GEN++; }
}
function _worldZonesTick() {
    const lists = [typeof iceZones !== 'undefined' ? iceZones : null, typeof radiationZones !== 'undefined' ? radiationZones : null,
        typeof voidZones !== 'undefined' ? voidZones : null, typeof spellZones !== 'undefined' ? spellZones : null,
        typeof bodyEffects !== 'undefined' ? bodyEffects : null];
    for (const l of lists) if (l) for (let i = 0; i < l.length; i++) whZoneTick(l[i]);
    // Đếm lùi hiệu ứng trên vật (sủi bọt axit, lửa...)
    for (const o of worldObjectsFor(null)) if (o.whFxT > 0) o.whFxT--;
}

// ---- Hitscan (cột dọc có cảnh báo) ----
// Tường Sniper của địch chặn cột: trả về mép gần của tường đầu tiên trên đường bắn (hoặc undefined)
function whColumnStopY(attacker, x, halfW, fromY, dirY) {
    if (typeof sniperWalls === 'undefined') return undefined;
    const team = whAttackerTeam(attacker);
    let best;
    for (const w of sniperWalls) {
        if (!w || !w.active || whTeamOf(w) === team) continue;
        if (w.x > x + halfW || w.x + w.w < x - halfW) continue;
        const near = dirY < 0 ? w.y + w.h : w.y;
        if ((near - fromY) * dirY < 0) continue;
        if (best === undefined || Math.abs(near - fromY) < Math.abs(best - fromY)) best = near;
    }
    return best;
}
// Ghi lại sát thương lớn nhất mà 1 đòn hitscan (hàm bắn do body tự viết) gây lên xe địch -> dùng cho vật trên cột
let WH_HS_REC = null;
function whEnsureDamageRecorder() {
    if (typeof Player === 'undefined' || Player.prototype._whRec) return;
    const orig = Player.prototype.takeDamage;
    if (typeof orig !== 'function') return;
    Player.prototype.takeDamage = function (amount, attacker) {
        if (WH_HS_REC && typeof amount === 'number' && amount > 0 && amount < 50 && whPlayerOf(attacker) === WH_HS_REC.owner) WH_HS_REC.max = Math.max(WH_HS_REC.max, amount);
        return orig.apply(this, arguments);
    };
    Player.prototype._whRec = true;
}
// Bọc 1 lần bắn hitscan: shoot() chạy như cũ; vật trên cột chưa bị chính đòn đó đánh thì nhận sát thương bằng đòn lên xe
// (không trúng xe -> dùng sát thương cơ bản của người bắn).
function whHitscanFire(owner, x, halfW, fromY, dirY, shoot, kind) {
    const pl = whPlayerOf(owner);
    whEnsureDamageRecorder();
    WH_GEN++;
    const objs = worldObjectsFor(owner);
    const hpOf = o => (typeof o.hp === 'number' ? o.hp : 0);
    const before = new Map();
    for (const o of objs) before.set(o, hpOf(o));
    const prev = WH_HS_REC;
    const rec = { owner: pl, max: 0 };
    WH_HS_REC = rec;
    try { shoot(); } finally { WH_HS_REC = prev; }
    const dmg = rec.max > 0 ? rec.max : Math.max(0.5, (pl && pl.damage) || 1);
    const stopY = whColumnStopY(owner, x, halfW, fromY, dirY);
    const fresh = objs.filter(o => o.active !== false && before.get(o) === hpOf(o) && !o._broke);
    hitWorldColumn(owner, x, halfW, fromY, dirY, dmg, kind || 'laser', { objs: fresh, stopY });
    WH_GEN++;
}

// ---- Vẽ hiệu ứng trên vật bị ăn mòn / thiêu (chỉ đọc whFxK / whFxT) ----
function drawWorldHitFx() {
    if (typeof ctx === 'undefined') return;
    let list;
    try { list = _whCollectAll(); } catch (e) { return; }
    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    for (const o of list) {
        if (!(o.whFxT > 0) || !o.whFxK) continue;
        const k = Math.min(1, o.whFxT / 18), w = o.w, h = o.h || o.w;
        const cx = o.x + w / 2, cy = o.y + h / 2;
        ctx.save();
        if (o.whFxK === 'acid') {
            // Màng axit xanh phủ vật + bọt sủi lên
            ctx.globalAlpha = 0.28 * k;
            ctx.fillStyle = '#7dff3a';
            ctx.fillRect(o.x, o.y, w, h);
            ctx.globalAlpha = 0.9 * k;
            const n = Math.max(4, Math.min(9, Math.round((w + h) / 9)));
            for (let i = 0; i < n; i++) {
                const ph = (t * 1.4 + i * 0.37 + (o.x * 0.013)) % 1;
                const bx = o.x + ((i * 0.618 + 0.11) % 1) * w;
                const by = o.y + h - ph * (h + 10);
                const br = (1.4 + (i % 3) * 0.9) * (1 - ph * 0.4);
                ctx.fillStyle = 'rgba(180,255,120,' + (0.25 + 0.35 * (1 - ph)).toFixed(2) + ')';
                ctx.strokeStyle = '#4ade30'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                if (ph > 0.85) { ctx.beginPath(); ctx.arc(bx, by, br * 1.8, 0, Math.PI * 2); ctx.stroke(); } // bọt vỡ
            }
            // Giọt axit nhỏ xuống
            ctx.fillStyle = '#9dff5c';
            for (let i = 0; i < 3; i++) {
                const ph = (t * 1.1 + i * 0.33) % 1;
                ctx.fillRect(o.x + w * (0.2 + i * 0.3), o.y + h + ph * 6, 1.6, 2.6);
            }
        } else if (o.whFxK === 'fire') {
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) {
                const ph = (t * 2 + i * 0.27) % 1;
                const fx = o.x + w * (0.15 + i * 0.23), fy = o.y + h * 0.7 - ph * (h * 0.8 + 6);
                ctx.fillStyle = 'rgba(255,' + (140 + i * 20) + ',40,' + (0.55 * k * (1 - ph)).toFixed(2) + ')';
                ctx.beginPath(); ctx.arc(fx, fy, 2.6 * (1 - ph) + 1, 0, Math.PI * 2); ctx.fill();
            }
        } else if (o.whFxK === 'poison') {
            ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#a3e635'; ctx.fillRect(o.x, o.y, w, h);
        } else if (o.whFxK === 'shock') {
            ctx.globalAlpha = k; ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 1.4;
            ctx.beginPath();
            const s = Math.floor(t * 20);
            ctx.moveTo(o.x + ((s * 7) % 10) / 10 * w, o.y);
            ctx.lineTo(cx + (((s * 3) % 7) - 3), cy);
            ctx.lineTo(o.x + ((s * 5) % 10) / 10 * w, o.y + h);
            ctx.stroke();
        } else if (o.whFxK === 'ice') {
            ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#bff6ff'; ctx.fillRect(o.x, o.y, w, h);
            ctx.globalAlpha = 0.8 * k; ctx.strokeStyle = '#e0fbff'; ctx.lineWidth = 1;
            ctx.strokeRect(o.x + 0.5, o.y + 0.5, w - 1, h - 1);
        }
        ctx.restore();
    }
}
