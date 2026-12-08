// ==========================================
// KÍNH HOA THỦY NGUYỆT (kinh_hoa) — Kiểm Soát / Đối Đầu
// "Bóng Hoa Trong Kính Tỏa Sáng Dưới Ánh Nguyệt Phản Chiếu Trên Mặt Nước!"
// ------------------------------------------
// Nội tại HOA TRONG KÍNH — mỗi phát bắn đẩy vòng đời hoa sang dạng kế tiếp (p.khStage 0..4, lặp lại):
//   0 MẦM (đạn nhanh) · 1 NỤ (nổ lan khi chạm) · 2 NỞ (tới giữa sân bung 5 cánh) · 3 TÀN (chập chờn, ẩn/hiện theo
//   tuổi viên đạn -> 2 bên thấy y hệt) · 4 BÓNG HOA (chém trăng khuyết x2 dame, để lại MẢNH GƯƠNG chặn đạn 4s).
// Kỹ năng TRĂNG TRONG NƯỚC — GIỮ Bắn 1s (nhả sớm = bắn thường): HOÁ THÀNH BẢN SAO KẺ ĐỊCH.
//   Kỹ thuật ("setup body thuần", KHÔNG gọi setupForNewRound):
//    - chụp mọi trường của mình -> đổi tạm upgrades (body địch + Evo 1/2 địch) + chép trường shop của địch (KH_SHOP_KEYS)
//      -> p.weapon = body địch -> gọi các setupXxx() cũ + CharHooks setup của body địch -> trả upgrades về như cũ;
//    - giữ máu / máu tối đa / dame / tốc / khiên / kích thước / vị trí của mình; băng đạn & tốc nạp theo địch;
//    - so trường trước/sau: trường bị setup đổi -> p.khSave.vals (giá trị cũ), trường mới -> p.khSave.added;
//    - hasUpgrade trả true cho id trong p.khCopyIds (body + Evo 1/2 địch) -> upgrades thật không bao giờ bị đổi qua tick;
//    - về dạng thường: xoá đạn + thực thể của body đã chép (owner = mình), trả trường cũ, xoá trường thêm.
//   KÍNH MÁU = 25% máu tối đa địch (+BÙ GƯƠNG) chịu sát thương trước; vỡ -> về dạng thường (xử lý ở tick kế).
//   Tối đa 20s, hồi 20s (tính từ lúc về). Địch có Evo 3/4 (không chép) -> +10% kính máu & dame mỗi Evo.
//   Địch là Kính Hoa (hoặc body trong KH_EXCLUDE) -> gương chạm gương: chỉ vỡ gây sát thương nhỏ.
// Mọi trạng thái là trường thuần trên player (kh*) hoặc thực thể dữ liệu thuần trong bodyEffects (có trong NET_CLASSES).
// Hook kinh_hoa chỉ chạy khi p.weapon === 'kinh_hoa' -> phần chạy cả lúc là bản sao nằm ở các bản bọc
//   Player.prototype.update / takeDamage / hasUpgrade, CharHooks.call / has (skill / ultimate / roundEnd).
// ==========================================
const KH_SILVER = '#e2e8f0', KH_PINK = '#f9a8d4', KH_MOON = '#c4b5fd', KH_WATER = '#67e8f9';
const KH_FORMS = ['MẦM', 'NỤ', 'NỞ', 'TÀN', 'BÓNG HOA'];
const KH_FORM_ICON = ['🌱', '🌷', '🌸', '🥀', '🌙'];
const KH_HOLD = 60, KH_HOLD_E2 = 36, KH_COPY_MAX = 1200, KH_CD = 1200, KH_FAIL_CD = 480, KH_BLOCK_LOCK = 1200;
const KH_SHARD_LIFE = 240, KH_BLOOM_T = 180, KH_SHINE_DECAY = 240;
// Body không chép được (lỗi / vô nghĩa khi chép): gặp -> chỉ vỡ gương gây dame + bù. Điền theo kết quả chạy thử đủ 93 body.
const KH_EXCLUDE = [];
// Trường "cửa hàng" của body (NET_LOADOUT_KEYS) cần chép tạm từ địch để body chép chạy đúng
const KH_SHOP_KEYS = ['upgradeLevel', 'invUpgrades', 'boughtInvShopItems', 'isFullEvoInventor', 'components', 'gears', 'geniusUpgrades',
    'geniusPurchaseCount', 'mechaSummonMultiplier', 'shortgunBonusMaxHp', 'shortgunBonusDmg', 'evolutionPermanentBonus',
    'kkData', 'cuData', 'idolData', 'crUpgrades', 'crEssence', 'crEssenceAcc', 'engUpgrades', 'engParts', 'engPartsAcc', 'adminData', 'mtSpend'];
// setup cũ (Player.prototype.setupXxx) gọi trong setupForNewRound
const KH_LEGACY_SETUPS = ['setupMoneyTank', 'setupCung', 'setupShadowHunter', 'setupShortgunATK', 'setupBasic', 'setupBladeGod',
    'setupTheStrongest', 'setupMagician', 'setupVanKiem', 'setupSniper', 'setupInventor', 'setupParadox', 'setupAaa', 'setupEngineer',
    'setupThunder', 'setupMagnet', 'setupEvolution', 'setupAmDuongSu', 'setupDeathLock', 'setupCreator', 'setupSukuna',
    'setupSixBarrel', 'setupMirror', 'setupTank', 'setupWindSlash', 'setupStorm', 'setupGhost', 'setupNecromancer', 'setupGenius'];
// Trường "sống" — không bao giờ trả về giá trị cũ khi hết bản sao
const KH_LIVE = new Set(['hp', 'x', 'y', 'bullets', 'shield', 'invincibleTimer', 'freezeTimer', 'stunTimer', 'silenceTimer', 'rootTimer',
    'groundedTimer', 'slowTimer', 'burnTimer', 'burnStacks', 'bleedTimer', 'bleedInterval', 'bleedDmg', 'blindTimer', 'empT', 'acidBurnTimer',
    'acidZoneSlow', 'coldStack', 'statusSpeedMult', 'statusVuln', '_nextSpeedMult', '_nextVuln', '_vx', '_lastX', 'rage', 'rageUnits',
    'rageTimeAcc', 'skillCd', 'ultActiveTicks', 'ultBannerTicks', 'ultBannerName', 'skillWasDown', 'lastShot', 'lastReload', 'netMoveSpd',
    'trailHistory', 'permanentSlow', 'permanentVulnerability', 'bindingCurseStacks', 'bindingCurseTimer', 'confusionStacks',
    'confusionTimer', 'vulnerableStacks', 'inputDelayQueue', 'evoCcPrev', '_ccPrev', 'upgrades', 'equippedGears', 'evoOrder', 'evoBranch',
    'id', 'color', 'myBulletColor']);
// Mảng thực thể toàn cục có thể chứa đồ của body đã chép (dọn khi về dạng thường)
const KH_ENTITY_ARRAYS = ['turrets', 'creatorTurrets', 'creatorDrones', 'creatorRobots', 'necroMinions', 'ghostDecoys', 'confinementCages',
    'shadowTraps', 'thunderPlantedSpears', 'magnetNodes', 'floatingSwords', 'arrowRains', 'arrowDrops', 'mortars', 'sniperWalls',
    'bastions', 'talismans', 'spellZones', 'windWalls', 'voidZones', 'fireZones', 'iceZones', 'radiationZones', 'shortgunFireZones',
    'artilleryHazards', 'beams', 'bodyEffects'];
const KH_OWN_CLASSES = ['KhShard', 'KhLily', 'KhSummon', 'KhPhantom', 'KhFinisher', 'KhBlade', 'KhCore'];
let KH_RAW_CALL = null; // hàm (không phải state)

function khEnemy(p) { return p.id === 1 ? p2 : p1; }
function khDir(p) { return p.id === 1 ? -1 : 1; }
function khCx(p) { return p.x + p.w / 2; }
function khMuzzle(p) { return p.id === 1 ? p.y - 4 : p.y + p.h + 4; }
function khIsMe(p) { return !!p && (p.weapon === 'kinh_hoa' || !!p.khSave); }
function khE1(p) { return p.hasUpgrade('evo_kh_1'); }
function khE2(p) { return p.hasUpgrade('evo_kh_2'); }
// Full Evo MÃN NGUYỆT (tổ hợp 1+2 hoặc 1+2+3+4)
function khFull(p) { return typeof hasLegacyFullEvo === 'function' && hasLegacyFullEvo(p, 'kinh_hoa'); }
function khHas(p, slot) { return typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34 && typeof ownedEvos === 'function' && ownedEvos(p, 'kinh_hoa').some(e => e.evoSlot === slot); }
function khBr(p, slot) { return khHas(p, slot) ? evoBranch(p, slot, 'kinh_hoa') : null; }
function khHoldNeed(p) { return khE2(p) ? KH_HOLD_E2 : KH_HOLD; }
function khGlassPct(p) { return khBr(p, 3) === 'b' ? 0.40 : (khE2(p) ? 0.35 : 0.25); }
function khPermanent(p) { return khBr(p, 4) === 'b'; }
function khSfx(name) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && typeof soundSystem[name] === 'function') soundSystem[name](); }
function khText(p, txt, color, size, up) {
    addFloatingText(khCx(p), p.id === 1 ? p.y - (up || 14) : p.y + p.h + (up || 14) + 4, txt, color, size || 11);
}
// Dame kèm tầng Ánh Gương / Lãnh Địa được nhân trong bản bọc takeDamage -> ở đây chỉ dame gốc
function khRng(p) { p.khSeed = ((p.khSeed || 7) * 1103515245 + 12345) & 0x7fffffff; return p.khSeed / 0x7fffffff; }
function khClone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
// Số Evo 3/4 địch đang có (không chép được) -> BÙ GƯƠNG
function khBonusCount(e) {
    if (!e || typeof ownedEvos !== 'function') return 0;
    return ownedEvos(e).filter(x => x.evoSlot >= 3).length;
}
function khCanCopyBody(id) { return !!id && id !== 'kinh_hoa' && !KH_EXCLUDE.includes(id) && typeof MODULES !== 'undefined' && MODULES.BODY.some(m => m.id === id); }

// ---------- Đạn hoa ----------
// khF: 0 Mầm · 1 Nụ · 2 Nở (chưa bung) · -1 cánh hoa · 3 Tàn · 4 Bóng Hoa · 5 đạn Liên Hoa · 6 mảnh gương · 7 đạn vật gương
function khSpawn(p, o) {
    const w = o.w || 8, h = o.h || 8;
    return spawnBullet(p, Object.assign({
        x: (o.cx === undefined ? khCx(p) : o.cx) - w / 2, y: (o.cy === undefined ? khMuzzle(p) : o.cy) - h / 2,
        w, h, vx: 0, vy: khDir(p) * C.bulletSpeed, dmg: p.damage, hook: 'kinh_hoa', khAge: 0,
    }, o));
}
// Bắn 1 phát theo dạng hoa `form` từ toạ độ x (mặc định mũi xe). mul: hệ số dame (ảnh gương 0.4)
function khFireForm(p, form, mul = 1, x, img) {
    const D = p.damage * mul, dir = khDir(p), sp = C.bulletSpeed, cx = x === undefined ? khCx(p) : x;
    const a3 = khBr(p, 3) === 'a';
    if (form === 0) return khSpawn(p, { cx, w: 7, h: 12, vy: dir * sp * 1.5, dmg: D * 1.25, khF: 0, khImg: img ? 1 : 0 });
    if (form === 1) return khSpawn(p, { cx, w: 11, h: 11, vy: dir * sp * 1.05, dmg: D * 1.0, khF: 1, khBoom: D * 0.65, khBoomR: a3 ? 54 : 34, khImg: img ? 1 : 0 });
    if (form === 2) return khSpawn(p, { cx, w: 12, h: 12, vy: dir * sp * 1.1, dmg: D * 0.9, khF: 2, khPetals: a3 ? 7 : 5, khPetalDmg: D * 0.55, khImg: img ? 1 : 0 });
    if (form === 3) return khSpawn(p, { cx, w: 9, h: 13, vy: dir * sp * 1.15, dmg: D * (a3 ? 1.6 : 1.3), khF: 3, khX0: cx, khHide: a3 ? 1 : 0, khImg: img ? 1 : 0 });
    // Bóng Hoa: kiếm khí trăng khuyết
    return khSpawn(p, { cx, w: 34, h: 12, vy: dir * sp * 1.3, dmg: D * 2.2, khF: 4, khDist: 0, khShards: 0, khImg: img ? 1 : 0, khLily: img ? 0 : 1 });
}

// Phát bắn Hoa Trong Kính (đã kiểm tra đạn)
function khShoot(p, now) {
    p.ammo--; p.lastShot = now;
    const bloom = p.khBloomT > 0;
    const form = bloom ? 2 : (p.khStage || 0);
    khFireForm(p, form, 1);
    // Evo 4A: ảnh gương bắn cùng dạng
    if (p.khImgT > 0) [-1, 1].forEach(s => khFireForm(p, form, 0.4, khImgX(p, s), true));
    if (!bloom) {
        p.khStage = ((p.khStage || 0) + 1) % 5;
        if (form === 4 && khBr(p, 3) === 'a') { p.khBloomT = KH_BLOOM_T; khText(p, '🌸 NỞ RỘ!', KH_PINK, 13, 20); }
        khShineUp(p);
    }
    p.khMuzzle = 10; p.khLastForm = form;
    if (soundSystem && !soundSystem.muted && soundSystem.playShoot) soundSystem.playShoot();
}
function khImgX(p, side) { return Math.max(10, Math.min(canvas.width - 10, khCx(p) + side * 62)); }
// Full Evo MÃN NGUYỆT: Ánh Gương mỗi lần đổi dạng
function khShineMax(p) { return typeof fullEvoCombo === 'function' && fullEvoCombo(p, 'kinh_hoa') === '1+2+3+4' ? 7 : 5; }
function khShineUp(p) {
    if (!khFull(p)) return;
    p.khShine = Math.min(khShineMax(p), (p.khShine || 0) + 1); p.khShineT = KH_SHINE_DECAY;
}

// Đạn hoa mỗi tick (chạy cả khi đang là bản sao: đạn bay tiếp của mình)
function khTickBullets(p) {
    const H = canvas.height, mid = H / 2, dir = khDir(p), list = p.bullets;
    for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        if (!b || b.hook !== 'kinh_hoa') continue;
        b.khAge = (b.khAge || 0) + 1;
        const cy = b.y + b.h / 2;
        if (b.khF === 2) {
            // Nở: qua giữa sân -> bung cánh hoa (toả quạt)
            if ((dir < 0 && cy <= mid) || (dir > 0 && cy >= mid)) {
                list.splice(i, 1);
                const n = b.khPetals || 5, sp = C.bulletSpeed * 1.05, spread = n >= 7 ? 0.95 : 0.8;
                for (let k = 0; k < n; k++) {
                    const a = -spread / 2 + spread * k / (n - 1);
                    spawnBullet(p, { x: b.x + b.w / 2 - 4, y: cy - 4, w: 8, h: 8, vx: Math.sin(a) * sp, vy: dir * Math.cos(a) * sp,
                        dmg: b.khPetalDmg || p.damage * 0.45, hook: 'kinh_hoa', khF: -1, khAge: 0, khRot: k });
                }
                spawnSparkParticles(b.x + b.w / 2, cy, KH_PINK, 10);
            }
        } else if (b.khF === 3) {
            // Tàn: chao lượn nhẹ
            b.x = (b.khX0 || b.x) - b.w / 2 + Math.sin(b.khAge * 0.16) * 9;
        } else if (b.khF === 4) {
            // Bóng Hoa: rải mảnh gương trên đường bay (tối đa 3, trước khi tới làn địch)
            b.khDist = (b.khDist || 0) + Math.abs(b.vy);
            const travel = dir < 0 ? (H - cy) : cy;
            if (b.khShards < 3 && b.khDist >= 70 * (b.khShards + 1) && travel < H * 0.72 && !b.khImg) {
                b.khShards++;
                bodyEffects.push(new KhShard(p, b.x + b.w / 2, cy, b.khShards));
            }
        }
    }
}

BulletHooks.register('kinh_hoa', {
    hit(b, attacker, victim) {
        if (b.khF === 1) khBudBoom(b, attacker);
        if (b.khF === 4 && attacker && typeof EvoSystem !== 'undefined' && !b.khImg) EvoSystem.gain(attacker, 'custom', 8);
    },
    edge(b, owner) { if (b.khF === 1) khBudBoom(b, owner); },
    obstacle(b, owner) { if (b.khF === 1) khBudBoom(b, owner); },
});
function khBudBoom(b, owner) {
    if (b.khBoomed) return;
    b.khBoomed = 1;
    explosions.push(new Explosion(b.x + b.w / 2, b.y + b.h / 2, b.khBoomR || 34, 'rgba(249,168,212,', b.khBoom || 0.25, owner));
}

// ==========================================
// MẢNH GƯƠNG (Bóng Hoa) — chặn 1 viên đạn địch rồi vỡ; Evo 2: phản đạn
// ==========================================
class KhShard {
    constructor(owner, x, y, i) {
        this.team = owner.id; this.x = x - 9; this.y = y - 5; this.w = 18; this.h = 10;
        this.life = KH_SHARD_LIFE; this.maxLife = KH_SHARD_LIFE; this.active = true;
        this.ang = ((i * 37) % 60 - 30) / 100; this.reflect = khE2(owner) ? 1 : 0; this.seed = (i * 13 + (owner.khTick || 0)) % 97;
    }
    update() {
        if (!this.active) return;
        if (--this.life <= 0) { this.active = false; return; }
        const own = this.team === 1 ? p1 : p2, e = this.team === 1 ? p2 : p1;
        if (!own || !e || !e.bullets) return;
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || b.isLaser || b.isBeam) continue;
            if (!rectIntersect(this.x - 2, this.y - 2, this.w + 4, this.h + 4, b.x, b.y, b.w || 6, b.h || 6)) continue;
            e.bullets.splice(i, 1);
            if (this.reflect && typeof reflectBulletClone === 'function' && rfCanReflect(b)) {
                reflectBulletClone(b, own, { from: e, dmgMult: 0.8, x: this.x + this.w / 2, y: this.y + this.h / 2 + khDir(own) * 10, tint: KH_SILVER });
            }
            this.active = false;
            spawnSparkParticles(this.x + this.w / 2, this.y + this.h / 2, KH_SILVER, 10);
            khSfx('playClick');
            return;
        }
    }
    draw() { if (typeof khDrawShard === 'function') khDrawShard(this); }
}

// ==========================================
// LIÊN HOA KÍNH (Evo 1 — phần Hoa Trong Kính): bay quanh nửa sân mình, lớn dần theo tuổi
// ==========================================
class KhLily {
    constructor(owner, x) {
        this.team = owner.id; this.w = 22; this.h = 22; this.x = x - 11;
        this.y = owner.id === 1 ? canvas.height * 0.72 : canvas.height * 0.28 - 22;
        this.vx = (x < canvas.width / 2 ? 1 : -1); this.age = 0; this.hp = 1.6; this.maxHp = 1.6; this.active = true;
        this.shotT = 0; this.bloomT = 0; this.seed = Math.floor(x) % 89; this.hitFx = 0;
    }
    owner() { return this.team === 1 ? p1 : p2; }
    takeDamage(d) {
        if (!this.active || !(d > 0)) return;
        this.hp -= d; this.hitFx = 8;
        if (this.hp <= 0) this.burst();
    }
    burst() {
        const o = this.owner();
        this.active = false;
        if (!o) return;
        const cx = this.x + this.w / 2, cy = this.y + this.h / 2, sp = C.bulletSpeed;
        for (let k = 0; k < 6; k++) {
            const a = -1.1 + 2.2 * k / 5;
            spawnBullet(o, { x: cx - 4, y: cy - 4, w: 8, h: 8, vx: Math.sin(a) * sp, vy: khDir(o) * Math.cos(a) * sp, dmg: o.damage * 0.45, hook: 'kinh_hoa', khF: -1, khAge: 0, khRot: k });
        }
        explosions.push(new Explosion(cx, cy, 30, 'rgba(249,168,212,', 0, o));
        spawnSparkParticles(cx, cy, KH_PINK, 14);
    }
    update() {
        if (!this.active) return;
        const o = this.owner(), e = o && khEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') return;
        if (this.hitFx > 0) this.hitFx--;
        this.age++;
        const big = this.age >= 600, mid = this.age >= 300;
        const sp = big ? 1.7 : (mid ? 1.5 : 0.8);
        this.x += this.vx * sp;
        if (this.x < 4) { this.x = 4; this.vx = 1; }
        if (this.x > canvas.width - this.w - 4) { this.x = canvas.width - this.w - 4; this.vx = -1; }
        // dao động dọc trong nửa sân của mình
        const base = o.id === 1 ? canvas.height * 0.70 : canvas.height * 0.30;
        this.y = base - this.h / 2 + Math.sin((this.age + this.seed * 7) * 0.03) * 34;
        const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
        // Bị đạn địch bắn trúng
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || !rectIntersect(this.x, this.y, this.w, this.h, b.x, b.y, b.w || 6, b.h || 6)) continue;
            if (b.hitIds && b.hitIds.includes(this)) continue;
            this.takeDamage(b.dmg || 0.5);
            if (b.isPiercing) { if (!b.hitIds) b.hitIds = []; b.hitIds.push(this); } else e.bullets.splice(i, 1);
            if (!this.active) return;
        }
        if (o.hp <= 0 || o.empT > 0) return;
        // 5–9s: bắn đạn ngắm địch mỗi 1.5s
        if (mid && ++this.shotT >= 90) {
            this.shotT = 0;
            const v = aimVelocity(cx, cy, e, C.bulletSpeed * 1.1, true);
            spawnBullet(o, { x: cx - 4, y: cy - 4, w: 8, h: 8, vx: v.vx, vy: v.vy, dmg: o.damage * 0.4, hook: 'kinh_hoa', khF: 5, khAge: 0 });
        }
        // ≥10s: cứ 4s (Full 1+2+3+4: 3s) NỞ ra 8 hướng
        if (big && ++this.bloomT >= (typeof fullEvoCombo === 'function' && khFull(o) && fullEvoCombo(o, 'kinh_hoa') === '1+2+3+4' ? 180 : 240)) {
            this.bloomT = 0;
            for (let k = 0; k < 8; k++) {
                const a = k * Math.PI / 4 + 0.2;
                spawnBullet(o, { x: cx - 4, y: cy - 4, w: 8, h: 8, vx: Math.cos(a) * C.bulletSpeed, vy: Math.sin(a) * C.bulletSpeed, dmg: o.damage * 0.35, hook: 'kinh_hoa', khF: -1, khAge: 0, khRot: k });
            }
            spawnSparkParticles(cx, cy, KH_PINK, 12);
        }
    }
    draw() { if (typeof khDrawLily === 'function') khDrawLily(this); }
}
function khLilyMax(p) { return khFull(p) ? 5 : 3; }
function khAddLily(p, x) {
    const mine = bodyEffects.filter(f => f instanceof KhLily && f.active && f.team === p.id);
    if (mine.length >= khLilyMax(p)) mine[0].active = false;
    bodyEffects.push(new KhLily(p, x));
}

// ==========================================
// VẬT TRIỆU HỒI GƯƠNG (Evo 1 — phần Trăng Trong Nước): chỉ khi đang là bản sao
//   'phao' Kính Pháo: lơ lửng trước làn mình, bắn ngắm địch mỗi 1.2s
//   'thuan' Kính Thuẫn: bám trước mũi xe, nuốt đạn địch (máu 2.4)
//   'lien' Kính Liên: trôi dần sang làn địch, nổ khi tới gần / khi bị phá
// ==========================================
const KH_SUMMON_KINDS = ['phao', 'thuan', 'lien'];
class KhSummon {
    constructor(owner, kind, slot) {
        this.team = owner.id; this.kind = kind; this.slot = slot; this.w = 20; this.h = 20; this.active = true;
        this.life = 600; this.maxLife = 600; this.t = 0; this.hitFx = 0;
        this.hp = kind === 'thuan' ? 2.4 : 1.2; this.maxHp = this.hp;
        this.ox = (slot - 1) * 70; // lệch ngang so với xe
        this.x = khCx(owner) - 10 + this.ox; this.y = owner.id === 1 ? owner.y - 70 : owner.y + owner.h + 50;
        if (kind === 'lien') this.x = Math.max(10, Math.min(canvas.width - 30, khCx(khEnemy(owner)) - 10 + this.ox * 0.5));
    }
    owner() { return this.team === 1 ? p1 : p2; }
    takeDamage(d) {
        if (!this.active || !(d > 0)) return;
        this.hp -= d; this.hitFx = 8;
        if (this.hp <= 0) this.die(true);
    }
    die(broken) {
        if (!this.active) return;
        this.active = false;
        const o = this.owner(), cx = this.x + this.w / 2, cy = this.y + this.h / 2;
        if (o) o.khSumCd = Object.assign({}, o.khSumCd || {}, { [this.slot]: 300 });
        if (this.kind === 'lien' && o) explosions.push(new Explosion(cx, cy, 44, 'rgba(196,181,253,', o.damage * 0.9, o));
        else explosions.push(new Explosion(cx, cy, 22, 'rgba(226,232,240,', 0, o));
        if (broken) spawnSparkParticles(cx, cy, KH_SILVER, 10);
    }
    update() {
        if (!this.active) return;
        const o = this.owner(), e = o && khEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') return;
        if (!o.khSave || --this.life <= 0) { this.die(false); return; }
        this.t++; if (this.hitFx > 0) this.hitFx--;
        const dir = khDir(o);
        if (this.kind === 'thuan') {
            const tx = khCx(o) - this.w / 2; this.x += (tx - this.x) * 0.25;
            this.y = o.id === 1 ? o.y - 34 : o.y + o.h + 14;
        } else if (this.kind === 'phao') {
            const tx = Math.max(4, Math.min(canvas.width - 24, khCx(o) - 10 + this.ox)); this.x += (tx - this.x) * 0.06;
            this.y = (o.id === 1 ? o.y - 72 : o.y + o.h + 52) + Math.sin(this.t * 0.05) * 5;
            if (this.t % 72 === 0 && o.hp > 0) {
                const cx = this.x + this.w / 2, cy = this.y + this.h / 2, v = aimVelocity(cx, cy, e, C.bulletSpeed * 1.2, true);
                spawnBullet(o, { x: cx - 4, y: cy - 4, w: 8, h: 8, vx: v.vx, vy: v.vy, dmg: o.damage * 0.45, hook: 'kinh_hoa', khF: 7, khAge: 0 });
            }
        } else {
            this.y += dir * 0.9;
            const ex = khCx(e) - this.w / 2; this.x += Math.sign(ex - this.x) * Math.min(0.6, Math.abs(ex - this.x));
            const ey = e.y + e.h / 2, cy = this.y + this.h / 2;
            if (Math.abs(cy - ey) < 36 || cy < 10 || cy > canvas.height - 10) { this.die(false); return; }
        }
        // Nhận đạn địch
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || !rectIntersect(this.x - 2, this.y - 2, this.w + 4, this.h + 4, b.x, b.y, b.w || 6, b.h || 6)) continue;
            if (b.hitIds && b.hitIds.includes(this)) continue;
            this.takeDamage(b.dmg || 0.5);
            if (b.isPiercing && this.kind !== 'thuan') { if (!b.hitIds) b.hitIds = []; b.hitIds.push(this); } else e.bullets.splice(i, 1);
            if (!this.active) return;
        }
    }
    draw() { if (typeof khDrawSummon === 'function') khDrawSummon(this); }
}
function khTickSummons(p) {
    if (!khE1(p) || !p.khSave || p.hp <= 0) return;
    const n = khFull(p) ? 3 : 2, cd = p.khSumCd || (p.khSumCd = {});
    for (let s = 0; s < n; s++) {
        if (cd[s] > 0) { cd[s]--; continue; }
        if (bodyEffects.some(f => f instanceof KhSummon && f.active && f.team === p.id && f.slot === s)) continue;
        const kind = KH_SUMMON_KINDS[Math.floor(khRng(p) * KH_SUMMON_KINDS.length)];
        bodyEffects.push(new KhSummon(p, kind, s));
        cd[s] = 0;
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_SILVER, 6);
    }
}

// ==========================================
// BẢN SAO HOA KÍNH (Evo 3 nhánh B "Trăng Mờ Ảo Ảnh"): khi bạn hoá bản sao, để lại 1 bản sao của CHÍNH BẠN dạng Kính Hoa
//   tại chỗ cũ (có máu): tự lướt theo địch trên làn của bạn và bắn đủ vòng đời hoa 5 dạng (55% dame). Kính vỡ -> nổ mảnh gương.
// ==========================================
const KH_PH_SHOT = 54, KH_PH_DMG = 0.55;
class KhPhantom {
    constructor(owner) {
        this.team = owner.id; this.x = owner.x; this.y = owner.y; this.w = owner.w; this.h = owner.h; this.active = true;
        this.hp = 1.5; this.maxHp = 1.5; this.t = 0; this.weapon = 'kinh_hoa';
        this.hitFx = 0; this.stage = 0; this.shotT = 20; this.muzzle = 0;
    }
    owner() { return this.team === 1 ? p1 : p2; }
    takeDamage(d) { if (!this.active || !(d > 0)) return; this.hp -= d; this.hitFx = 8; if (this.hp <= 0) this.explode(false); }
    explode(big) {
        if (!this.active) return;
        this.active = false;
        const o = this.owner(), cx = this.x + this.w / 2, cy = this.y + this.h / 2;
        if (!o) return;
        explosions.push(new Explosion(cx, cy, 40, 'rgba(196,181,253,', 0, o));
        spawnSparkParticles(cx, cy, KH_MOON, 16);
        if (big) {
            for (let k = 0; k < 5; k++) {
                const a = -0.5 + k * 0.25, sp = C.bulletSpeed * 1.2;
                spawnBullet(o, { x: cx - 5, y: cy - 5, w: 10, h: 10, vx: Math.sin(a) * sp, vy: khDir(o) * Math.cos(a) * sp, dmg: o.damage * 0.5, hook: 'kinh_hoa', khF: 6, khAge: 0, khRot: k, khs: 1 });
            }
        }
    }
    update() {
        if (!this.active) return;
        const o = this.owner(), e = o && khEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') return;
        if (!o.khSave) { this.explode(false); return; }
        this.t++; if (this.hitFx > 0) this.hitFx--; if (this.muzzle > 0) this.muzzle--;
        // AI: lướt theo địch (đón đầu nhẹ), giữ khoảng cách với xe thật để không chồng hình
        const ecx = khCx(e) + (e._vx || 0) * 14, cx = this.x + this.w / 2;
        let tx = ecx;
        if (Math.abs(tx - khCx(o)) < 40) tx += (tx < canvas.width / 2 ? 46 : -46);
        const dx = tx - cx, sp = 1.5;
        this.x += Math.max(-sp, Math.min(sp, dx));
        this.x = Math.max(0, Math.min(canvas.width - this.w, this.x));
        // Bắn vòng đời hoa (55% dame) khi thẳng hàng, hoặc mỗi 1.5s
        if (--this.shotT <= 0 && o.hp > 0 && !(o.empT > 0) && (Math.abs(dx) < 26 || this.shotT < -36)) {
            const b = khFireForm(o, this.stage, KH_PH_DMG, this.x + this.w / 2, true);
            if (b) { b.y = (o.id === 1 ? this.y - 4 : this.y + this.h + 4) - b.h / 2; b.khs = 1; }
            this.stage = (this.stage + 1) % 5; this.shotT = KH_PH_SHOT; this.muzzle = 10;
        }
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || !rectIntersect(this.x, this.y, this.w, this.h, b.x, b.y, b.w || 6, b.h || 6)) continue;
            if (b.hitIds && b.hitIds.includes(this)) continue;
            this.takeDamage(b.dmg || 0.5);
            if (b.isPiercing) { if (!b.hitIds) b.hitIds = []; b.hitIds.push(this); } else e.bullets.splice(i, 1);
            if (!this.active) return;
        }
    }
    draw() { if (typeof khDrawPhantom === 'function') khDrawPhantom(this); }
}
// Đạn mới bắn ra (mọi dạng): Ảo ảnh bắn lại, kiếm gương cường hoá
function khTickNewBullets(p) {
    const list = p.bullets;
    // Evo 4A (nhánh Evo 3 khác A): 2 ảnh gương PHẢN CHIẾU mỗi phát của bản sao (35% dame)
    const echo = p.khSave && p.khImgT > 0 && khBr(p, 3) !== 'a';
    const fresh = [];
    for (const b of list) { if (b && !b.khs) { b.khs = 1; fresh.push(b); } }
    if (!fresh.length) return;
    // Kiếm gương (Lãnh Địa): cường hoá phát kế tiếp
    if (p.khEmp) {
        const kind = p.khEmp; p.khEmp = '';
        const main = fresh[0];
        if (kind === 'moon') { main.dmg *= 1.8; main.w = (main.w || 6) * 1.6; main.h = (main.h || 6) * 1.3; main.khEmpK = 'moon'; }
        else if (kind === 'pierce') { main.dmg *= 1.4; main.isPiercing = true; main.vy *= 1.4; main.vx = (main.vx || 0) * 1.4; main.khEmpK = 'pierce'; }
        else {
            const sp = Math.hypot(main.vx || 0, main.vy || 0) || C.bulletSpeed;
            [-0.3, 0.3].forEach(a => {
                const c = Object.assign({}, main, { hitIds: [], khs: 1, khEmpK: 'echo', trailHistory: undefined });
                c.vx = Math.sin(a) * sp; c.vy = khDir(p) * Math.cos(a) * sp; c.dmg = main.dmg * 0.7;
                list.push(c);
            });
            main.khEmpK = 'echo';
        }
        khText(p, kind === 'moon' ? '🌙 TRĂNG KHUYẾT' : (kind === 'pierce' ? '🗡 ĐÂM XUYÊN' : '🪞 SONG ẢNH'), KH_MOON, 12, 24);
    }
    if (echo) {
        fresh.forEach(b => {
            if (b.khPhEcho || b.hook === 'kinh_hoa' || b.isLaser || b.isBeam) return;
            [-1, 1].forEach(sd => {
                const off = khImgX(p, sd) - khCx(p);
                const c = Object.assign({}, b, { hitIds: [], khs: 1, khPhEcho: 1, trailHistory: undefined });
                c.x = b.x + off; c.dmg = (b.dmg || 0) * 0.35;
                if (typeof c.startX === 'number') c.startX += off;
                list.push(c);
            });
        });
    }
}

// ==========================================
// TRĂNG TRONG NƯỚC — vào / ra bản sao
// ==========================================
function khCopyReady(p) { return !(p.khCd > 0) && !(p.khLock > 0) && !p.khSave && p.hp > 0 && !p.khAct && !(p.khVanishT > 0) && !(p.khKhaiT > 0); }
function khTryCopy(p, viaSkill) {
    const e = khEnemy(p);
    if (!e || e.hp <= 0) return false;
    if (!khCanCopyBody(e.weapon)) { khMirrorClash(p, e); return true; }
    khEnterCopy(p, e);
    return true;
}
// Gương chạm gương (địch là Kính Hoa / body loại trừ): chỉ vỡ gây sát thương nhỏ
function khMirrorClash(p, e) {
    const bonus = 0.1 * khBonusCount(e);
    p.khCd = KH_FAIL_CD;
    e.takeDamage(p.damage * 0.8 * (1 + bonus), p, { isPiercing: true });
    explosions.push(new Explosion(khCx(e), e.y + e.h / 2, 46, 'rgba(226,232,240,', 0, p));
    spawnSparkParticles(khCx(e), e.y + e.h / 2, KH_SILVER, 18);
    spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_SILVER, 12);
    khText(p, e.weapon === 'kinh_hoa' ? '🪞 GƯƠNG CHẠM GƯƠNG!' : '🪞 GƯƠNG VỠ!', KH_SILVER, 13, 22);
    if (bonus > 0) khText(e, `BÙ GƯƠNG +${Math.round(bonus * 100)}%`, KH_MOON, 11, 30);
    triggerScreenShake(4, 8);
    khSfx('playExplosion');
}

// Setup "thuần" của body bị chép (không gọi setupForNewRound -> không đụng G.E.A.R / Nộ / vị trí / đạn)
function khPureSetup(p) {
    for (const name of KH_LEGACY_SETUPS) if (typeof p[name] === 'function') p[name]();
    if (typeof p.setupPhaoDien === 'function' && p.weapon === 'phao_dien' && !CharHooks.has(p, 'setup')) p.setupPhaoDien();
    Object.assign(p, {
        maxEnergy: 100, energy: 100, energyChargeTimer: 0, isSpraying: false, energyUsedAcc: 0, nextShotFireZone: false,
        chargeLevel: 0, nextShotExplosive: false, dmgBuff: 0, smgSprayCount: 0, iceShotCount: 0, iceZoneTriggerCount: 0,
        iceAutoFreezeTimer: 0, lastPortalBoost: 0, lastPortalFullBonus: 0, portalBulletSpeedBonus: 0, acidShotCount: 0,
        turretTimer: 0, overloadCharge: 0, isOverloaded: false, overloadDuration: 0, aaaAutoTimer: 0, prevInpS: false, revived: false,
    });
    CharHooks.call(p, 'setup');
}
function khEnterCopy(p, e, glassKeep, withEvo34) {
    const before = {};
    for (const k of Object.keys(p)) before[k] = p[k];
    const bonus = 0.1 * khBonusCount(e);
    const evoIds = typeof ownedEvos === 'function' ? ownedEvos(e).filter(x => x.evoSlot <= (withEvo34 ? 4 : 2)).map(x => x.id) : [];
    const bodyIds = MODULES.BODY.map(m => m.id);
    const realUp = p.upgrades;
    KH_SHOP_KEYS.forEach(k => { if (e[k] !== undefined) p[k] = khClone(e[k]); });
    p.khCopyIds = [e.weapon, ...evoIds];
    p.upgrades = [e.weapon, ...evoIds, ...realUp.filter(u => !bodyIds.includes(u) && !/^evo_kh_|^evo_kinh_hoa_/.test(u))];
    p.weapon = e.weapon;
    try { khPureSetup(p); }
    catch (err) { p.khCopyErr = String(err && err.message || err); }
    finally { p.upgrades = realUp; }
    // Giữ chỉ số của mình
    ['hp', 'maxHp', 'speed', 'shield', 'w', 'h', 'x', 'y', 'bullets'].forEach(k => { p[k] = before[k]; });
    p.damage = before.damage * (1 + bonus);
    p.maxAmmo = e.maxAmmo; p.reloadTime = e.reloadTime; p.bulletCount = e.bulletCount || 1;
    p.ammo = Math.min(p.maxAmmo, Math.max(1, e.maxAmmo || 1));
    // Chênh lệch trường -> lưu để trả lại
    const vals = {}, added = [];
    for (const k of Object.keys(p)) {
        if (KH_LIVE.has(k) || (k.startsWith('kh') && k !== 'khCopyIds')) continue;
        if (!(k in before)) added.push(k);
        else if (p[k] !== before[k] && !(Number.isNaN(p[k]) && Number.isNaN(before[k]))) vals[k] = before[k];
    }
    // ammo: trả lại băng đạn Kính Hoa khi về
    if (!('ammo' in vals)) vals.ammo = before.ammo;
    const gmax = Math.max(0.5, (e.maxHp || 5) * (khGlassPct(p) + bonus));
    p.khSave = { body: e.weapon, vals, added, bonus };
    p.khGlassMax = gmax;
    p.khGlass = glassKeep > 0 ? Math.min(gmax, glassKeep) : gmax;
    p.khCopyT = 0; p.khBreak = 0; p.khBroken = 0;
    p.khFx = 30; p.khFxKind = 'in';
    if (bonus > 0) khText(p, `BÙ GƯƠNG +${Math.round(bonus * 100)}%`, KH_MOON, 11, 34);
    khText(p, '🌙 TRĂNG TRONG NƯỚC', KH_WATER, 13, 20);
    explosions.push(new Explosion(khCx(p), p.y + p.h / 2, 46, 'rgba(103,232,249,', 0, p));
    spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_SILVER, 18);
    triggerScreenShake(3, 6);
    khSfx('playPowerup');
    if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'custom', 10);
    // Evo 3 nhánh B: bản sao Hoa Kính tại chỗ cũ
    if (khBr(p, 3) === 'b') {
        bodyEffects.forEach(f => { if (f instanceof KhPhantom && f.team === p.id) f.active = false; });
        bodyEffects.push(new KhPhantom(p));
    }
    khShineUp(p);
}
// Có phải thực thể của body đã chép (do mình sở hữu) không
function khOwnedBy(o, p) {
    if (!o || typeof o !== 'object') return false;
    const n = o.constructor && o.constructor.name;
    if (KH_OWN_CLASSES.includes(n)) return false;
    if (typeof FINISHER_FX_CLASSES !== 'undefined' && FINISHER_FX_CLASSES.includes(n)) return false;
    if (n === 'EvoPilotFx' && typeof o.kind === 'string' && o.kind.startsWith('kh')) return false;
    if (o.owner === p || (o.owner && o.owner.owner === p)) return true;
    if (o.team === p.id || o.ownerId === p.id || o.side === p.id) return n !== 'Explosion';
    return false;
}
function khCleanup(p) {
    p.bullets.length = 0;
    for (const name of KH_ENTITY_ARRAYS) {
        let arr;
        try { arr = new Function(`return typeof ${name} === 'undefined' ? null : ${name};`)(); } catch (e) { arr = null; }
        if (!Array.isArray(arr)) continue;
        for (let i = arr.length - 1; i >= 0; i--) if (khOwnedBy(arr[i], p)) arr.splice(i, 1);
    }
}
// why: 'break' (kính vỡ) | 'time' | 'switch' (Skill nhánh B) | 'round' (hết hiệp) | 'hard'
function khExitCopy(p, why) {
    const s = p.khSave;
    if (!s) return;
    const glassLeft = p.khGlass;
    try { khCleanup(p); } catch (e) { }
    for (const k in s.vals) p[k] = s.vals[k];
    for (const k of s.added) delete p[k];
    delete p.khCopyIds;
    p.weapon = 'kinh_hoa';
    p.khSave = null;
    p.khUltCopy = null;
    p.hp = Math.min(p.hp, p.maxHp);
    p.ammo = Math.min(p.maxAmmo, p.ammo);
    p.khHoldT = 0; p.khHoldUsed = 1; p.khPrevS = true; // nút Bắn đang giữ không bắn nhầm ngay
    p.khGlassKeep = why === 'switch' ? glassLeft : 0;
    if (why === 'round' || why === 'hard') { p.khGlass = 0; return; }
    p.khFx = 30; p.khFxKind = why === 'break' ? 'break' : 'out';
    if (why === 'break') {
        p.khCd = KH_CD;
        if (khPermanent(p)) p.khLock = KH_BLOCK_LOCK;
        khText(p, '💔 KÍNH VỠ', KH_SILVER, 14, 20);
        explosions.push(new Explosion(khCx(p), p.y + p.h / 2, 56, 'rgba(226,232,240,', 0, p));
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_SILVER, 26);
        triggerScreenShake(7, 10);
        khSfx('playExplosion');
        // Evo 2: mảnh gương bắn toả
        if (khE2(p)) {
            for (let k = 0; k < 7; k++) {
                const a = -0.75 + k * 0.25, sp = C.bulletSpeed * 1.25;
                spawnBullet(p, { x: khCx(p) - 5, y: khMuzzle(p) - 5, w: 10, h: 10, vx: Math.sin(a) * sp, vy: khDir(p) * Math.cos(a) * sp, dmg: p.damage * 0.45, hook: 'kinh_hoa', khF: 6, khAge: 0, khRot: k, khs: 1 });
            }
        }
        // Evo 3B: tàng hình 1.5s + ảo ảnh nổ
        if (khBr(p, 3) === 'b') {
            p.khStealthT = 90;
            const ph = bodyEffects.find(f => f instanceof KhPhantom && f.active && f.team === p.id);
            if (ph) ph.explode(true);
        }
    } else if (why === 'ult') {
        khText(p, '🪞 GƯƠNG KHÉP LẠI', KH_MOON, 12, 20);
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_MOON, 14);
    } else if (why === 'time') {
        p.khCd = KH_CD;
        khText(p, '🌙 TRĂNG LẶN', KH_MOON, 12, 20);
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_MOON, 14);
    } else {
        khText(p, '🌸 KÍNH HOA', KH_PINK, 12, 20);
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_PINK, 12);
    }
    khShineUp(p);
}

// ==========================================
// Tick chung (chạy khi là Kính Hoa HOẶC đang là bản sao)
// ==========================================
function khTick(p) {
    p.khTick = (p.khTick || 0) + 1;
    if (p.khFx > 0) p.khFx--;
    if (p.khMuzzle > 0) p.khMuzzle--;
    if (p.khCd > 0 && !p.khSave) p.khCd--;
    if (p.khLock > 0) p.khLock--;
    if (p.khBloomT > 0) p.khBloomT--;
    if (p.khImgT > 0) p.khImgT--;
    if (p.khStealthT > 0) p.khStealthT--;
    if (p.khDomT > 0) { if (--p.khDomT <= 0) p.khDomAfter = 180; }
    else if (p.khDomAfter > 0) p.khDomAfter--;
    // Mộng Ảo Kính Hoa: Skill (Chuyển Dạng) hồi gấp đôi trong & 3s sau Lãnh Địa
    if ((p.khDomT > 0 || p.khDomAfter > 0) && p.skillCd > 1) p.skillCd--;
    if (p.khVanishT > 0) p.khVanishT--;
    if (p.khKhaiT > 0) p.khKhaiT--;
    if (p.khGlassHitT > 0) p.khGlassHitT--;
    if (p.khShineT > 0 && --p.khShineT <= 0) p.khShine = 0;
    khTickBullets(p);
    khTickNewBullets(p);
    if (typeof khComboTick === 'function') khComboTick(p);
    if (p.khSave) {
        p.khCopyT++;
        if (p.khBreak || p.khGlass <= 0) { khExitCopy(p, 'break'); return; }
        if (!khPermanent(p) && p.khCopyT >= KH_COPY_MAX) { khExitCopy(p, 'time'); return; }
        if (!(p.empT > 0)) khTickSummons(p);
    }
}
// 1 lần "bắn": Evo 3A = đòn chém lướt kế tiếp (combo.js); còn lại = 1 phát hoa
function khTap(p, now) {
    if (khBr(p, 3) === 'a' && typeof khComboPress === 'function') { khComboPress(p, now); return; }
    const form = p.khBloomT > 0 ? 2 : (p.khStage || 0);
    khShoot(p, now);
    khAfterFire(p, form);
}
// Đường Bóng Hoa vừa bắn -> Evo 1 tạo Liên Hoa (khi viên Bóng Hoa ra khỏi nòng)
function khAfterFire(p, form) {
    if (form === 4 && khE1(p)) khAddLily(p, khCx(p));
}

CharHooks.register('kinh_hoa', {
    setup() {
        this.khStage = 0; this.khHoldT = 0; this.khHoldUsed = 0; this.khPrevS = false; this.khGap = 0;
        this.khCd = 0; this.khLock = 0; this.khSave = null; this.khGlass = 0; this.khGlassMax = 0; this.khGlassKeep = 0;
        this.khCopyT = 0; this.khBreak = 0; this.khFx = 0; this.khFxKind = ''; this.khMuzzle = 0; this.khLastForm = -1;
        this.khBloomT = 0; this.khImgT = 0; this.khStealthT = 0; this.khDomT = 0; this.khShine = 0; this.khShineT = 0;
        this.khEmp = ''; this.khSumCd = {}; this.khTick = 0; this.khSeed = 17 + this.id * 31;
        // Evo 3A chém lướt / Nộ (combo.js, evo.js)
        this.khAct = null; this.khCbStep = 0; this.khCbN = 0; this.khCbGap = 0; this.khVanishT = 0; this.khKhaiT = 0;
        this.khKhaiStep = 0; this.khKhaiGap = 0; this.khDomAfter = 0; this.khUltCopy = null; this.khEmpN = 0;
    },
    // GIỮ Bắn 1s (Evo 2: 0.6s) = Trăng Trong Nước; nhả sớm = bắn thường (dạng hoa hiện tại)
    shoot(inp, now) {
        const s = !!inp.s, need = khHoldNeed(this);
        if (this.khGap > 0) this.khGap--;
        // Đang ra đòn chém lướt / tàng hình / Tuyệt Kỹ: nút Bắn do combo.js xử lý
        if (typeof khBusyShoot === 'function' && khBusyShoot(this, s, now)) { this.khPrevS = s; this.khHoldT = 0; this.khHoldUsed = s ? 1 : 0; return true; }
        if (s) {
            this.khHoldT = (this.khHoldT || 0) + 1;
            if (!this.khHoldUsed && this.khHoldT >= need && khCopyReady(this) && !(this.empT > 0)) {
                this.khHoldUsed = 1;
                khTryCopy(this);
            } else if ((this.khHoldUsed || !khCopyReady(this)) && this.ammo >= 1 && !(this.khGap > 0)) {
                // Trăng Trong Nước đang hồi (hoặc vừa dùng xong): giữ Bắn = bắn liên tục như thường
                khTap(this, now);
                this.khGap = 12; this.khHoldUsed = 1;
            }
        } else {
            if (this.khPrevS && !this.khHoldUsed && this.ammo >= 1 && !(this.khGap > 0)) {
                khTap(this, now);
                this.khGap = 6;
            }
            this.khHoldT = 0; this.khHoldUsed = 0;
        }
        this.khPrevS = s;
        return true;
    },
});

// ---------- Bản bọc: chạy cả khi đang là bản sao ----------
(function () {
    const P = Player.prototype;
    // hasUpgrade: id của body / Evo 1/2 địch đang chép
    const hasUp = P.hasUpgrade;
    P.hasUpgrade = function (id) { return hasUp.call(this, id) || (!!this.khCopyIds && this.khCopyIds.includes(id)); };
    // Tick
    const upd = P.update;
    P.update = function () {
        const r = upd.apply(this, arguments);
        if (khIsMe(this) && gameState.phase === 'playing') khTick(this);
        return r;
    };
    // Sát thương: kính máu, Ánh Gương, Lãnh Địa
    const dmg = P.takeDamage;
    P.takeDamage = function (amount, attacker, options) {
        const a = attacker instanceof Player ? attacker : (attacker && attacker.owner instanceof Player ? attacker.owner : null);
        if (typeof amount === 'number' && amount > 0) {
            if (a && a !== this && khIsMe(a)) {
                if (a.khShine > 0) amount *= 1 + 0.06 * a.khShine;
                if (a.khDomT > 0) amount *= 1.25;
            }
            if (khIsMe(this) && this.khDomT > 0) amount *= 0.8;
        }
        if (!this.khSave || !(this.khGlass > 0) || !(amount > 0)) return dmg.call(this, amount, attacker, options);
        const buf = this.khGlass, hp0 = this.hp;
        this.hp += buf;
        let r;
        try { r = dmg.call(this, amount, attacker, options); }
        finally {
            const lost = Math.max(0, hp0 + buf - this.hp);
            const fromGlass = Math.min(buf, lost);
            this.khGlass = buf - fromGlass;
            // hp mới = hp0 - phần tràn qua kính (= hp sau đòn nếu tràn; = hp0 nếu kính đỡ hết)
            this.hp = Math.min(this.hp, hp0);
            if (fromGlass > 0) this.khGlassHitT = 10;
            if (this.khGlass <= 0.0001) { this.khGlass = 0; this.khBreak = 1; }
        }
        return r;
    };
    // Định tuyến hook Skill / Nộ về Kính Hoa khi đang là bản sao; hết hiệp: về dạng thường TRƯỚC roundEnd
    const SELF = { skill: 1, ultimate: 1, ultimateReady: 1, rageGain: 1 };
    const call = CharHooks.call, has = CharHooks.has;
    KH_RAW_CALL = (p, name, ...args) => call.call(CharHooks, p, name, ...args); // gọi hook của body đang chép (Kính Phản Chiếu)
    CharHooks.call = function (p, name, ...args) {
        if (p && p.khSave) {
            if (name === 'roundEnd') khExitCopy(p, 'round');
            else if (SELF[name]) {
                const h = this.registry.kinh_hoa;
                if (!h || !h[name]) return undefined;
                if (p.empT > 0) return undefined;
                return h[name].apply(p, args);
            }
        }
        return call.call(this, p, name, ...args);
    };
    CharHooks.has = function (p, name) {
        if (p && p.khSave && SELF[name]) { const h = this.registry.kinh_hoa; return !!(h && h[name]); }
        return has.call(this, p, name);
    };
    // Đầu hiệp mới: chắc chắn đã về dạng thường
    const setup = P.setupForNewRound;
    P.setupForNewRound = function () {
        if (this.khSave) khExitCopy(this, 'hard');
        return setup.apply(this, arguments);
    };
})();

// Vật có máu của Kính Hoa nhận sát thương vùng / tia (js/game/world-hit.js)
if (typeof WH_BFX_CLASSES !== 'undefined') WH_BFX_CLASSES.push('KhLily', 'KhSummon', 'KhPhantom', 'KhCore');
