// ==========================================
// KÍNH HOA THỦY NGUYỆT (kinh_hoa) — Evo 3 nhánh A "SẮC HOA NỞ RỘ": CHÉM LƯỚT (thay hẳn đạn hoa)
// ------------------------------------------
// Nút Bắn (nhấp) = chuỗi 3 đòn lặp lại (mỗi đòn tốn 1 đạn):
//   Đòn 1 NGUYỆT LƯỚT TRẢM: cảnh báo 0.3s (vệt + vùng chém) -> lướt thẳng lên làn địch chém -> lùi về làn.
//   Đòn 2 SONG ẢNH TRẢM: tách 2 ẢNH BẤT TỬ (KhBlade) bay theo đường cong sang làn địch, đánh dấu điểm chém 0.37s rồi chém.
//   Đòn 3 HỒI ẢNH TRẢM: biến mất (bất tử), CẢNH BÁO sau lưng địch 0.47s -> hiện ra sau lưng chém ngược -> lướt về làn.
//   Đủ 3 chuỗi -> chuỗi kế là NỞ: 3 PHÂN THÂN lướt lên chém liên tục (mỗi phân thân đủ 3 đòn, có cảnh báo) ->
//   3s TÀNG HÌNH bất tử (di chuyển nhanh, chọn vị trí; nhấp Bắn để ra đòn sớm) -> cảnh báo cột rộng 0.5s ->
//   MÃN KHAI NHẤT TRẢM: lướt lên chém cực mạnh, rộng. Rồi đếm combo lại.
// Mọi trạng thái là trường thuần trên player (p.khAct, p.khCbStep, p.khCbN, p.khCbGap, p.khVanishT) hoặc thực thể
//   dữ liệu thuần trong bodyEffects (KhBlade, KhCore — có trong NET_CLASSES). Không giữ tham chiếu giữa thực thể.
// Cũng chứa: KhBlade (ảnh chém dùng chung cho ảnh gương Evo 4A, Tuyệt Kỹ), KhCore (Kính Tâm), vung kiếm khí KHAI.
// ==========================================
const KHC = { W1: 18, OUT: 12, HOLD: 6, BACK: 14, TWIN: 22, VAN: 8, W3: 28, BACK3: 18, BLOOM_A: 150, STEALTH: 180, BW: 30, BOUT: 10 };
const KHC_DMG = [1.0, 0.55, 1.2], KHC_CLONE_DMG = 0.35, KHC_BIG_DMG = 2.6, KHC_BIG_HW = 70;
const KHC_NAMES = ['NGUYỆT LƯỚT TRẢM', 'SONG ẢNH TRẢM', 'HỒI ẢNH TRẢM'];

function khHomeY(p) { return p.id === 1 ? canvas.height - p.h - 22 : 20; }
function khClampX(x) { return Math.max(14, Math.min(canvas.width - 14, x)); }
// Toạ độ y (góc trên) của xe khi lướt tới trước mặt địch
function khFrontY(p, e) { return p.id === 1 ? e.y + e.h + 2 : e.y - p.h - 2; }
// Toạ độ y (góc trên) của xe khi hiện ra SAU LƯNG địch
function khBehindY(p, e) { return p.id === 1 ? Math.max(0, e.y - p.h + 8) : Math.min(canvas.height - p.h, e.y + e.h - 8); }
function khZoneHit(e, x, y, hw, hh) { return !!e && e.hp > 0 && Math.abs(khCx(e) - x) <= hw + e.w / 2 - 3 && Math.abs(e.y + e.h / 2 - y) <= hh + e.h / 2; }
function khCircleHit(e, x, y, r) { return !!e && e.hp > 0 && Math.hypot(khCx(e) - x, e.y + e.h / 2 - y) <= r + e.w * 0.3; }
// Sát thương đòn chém: Tuyệt Kỹ -> qua ngân sách EvoA (trần 60% máu tối đa địch)
function khStrikeDmg(p, e, dmg, ult, opts) {
    const o = Object.assign({ isPiercing: true }, opts || {});
    if (ult && typeof EvoA !== 'undefined' && p.evoPilot) return EvoA.hit(p, e, dmg, 0, o);
    e.takeDamage(dmg, p, o);
    return dmg;
}
function khSlashFx(p, x, y, r, big, rot) {
    if (typeof EvoBodyKit !== 'undefined' && EvoBodyKit.effects.khSlash) EvoBodyKit.fx(p, 'khSlash', big ? 26 : 16, { x, y, r, big: big ? 1 : 0, rot: rot || 0, seed: (p.khTick || 0) % 97 });
    spawnSparkParticles(x, y, big ? KH_PINK : KH_SILVER, big ? 22 : 8);
}

// ==========================================
// KhBlade — ảnh chém bất tử (ảnh gương / phân thân / ảo ảnh Tuyệt Kỹ)
//   chain: danh sách đòn (0 lướt thẳng · 1 lướt cong · 2 từ sau lưng · 3 kiếm khí dọc · 4 kiếm khí ngang)
//   mỗi đòn: 'warn' (đánh dấu điểm chém, khoá vị trí) -> 'go' (bay tới) -> 'hit' (chém) -> đòn kế / 'fade'
// ==========================================
class KhBlade {
    constructor(owner, o) {
        this.team = owner.id; this.active = true; this.kind = o.kind || 'img';
        this.chain = (o.chain || [0]).slice(); this.dmg = o.dmg || owner.damage; this.ult = o.ult ? 1 : 0;
        this.x = o.x; this.y = o.y; this.delay = o.delay || 0; this.ph = 'wait'; this.t = 0;
        this.side = o.side || 1; this.ox = o.ox || 0; this.W = o.warn || 22; this.G = o.go || 12; this.seed = o.seed || 0;
        this.st = -1; this.sx = o.x; this.sy = o.y; this.tx = o.x; this.ty = o.y; this.qx = o.x; this.qy = o.y; this.n = 0;
    }
    owner() { return this.team === 1 ? p1 : p2; }
    next(o, e) {
        this.st = this.chain.shift(); this.ph = 'warn'; this.t = 0; this.n++;
        const ex = khClampX(khCx(e) + this.ox), ey = e.y + e.h / 2;
        this.sx = this.x; this.sy = this.y; this.tx = ex; this.ty = ey;
        if (this.st === 2) { this.sx = ex; this.sy = khBehindY(o, e) + o.h / 2; }
        if (this.st >= 3) { this.tx = this.x; this.ty = this.y; } // kiếm khí: chém tại chỗ
        this.qx = (this.sx + this.tx) / 2 + (this.st === 1 ? this.side * 130 : 0);
        this.qy = (this.sy + this.ty) / 2;
    }
    update() {
        if (!this.active) return;
        const o = this.owner(), e = o && khEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') return;
        this.t++;
        if (o.hp <= 0) { if (this.ph !== 'fade') { this.ph = 'fade'; this.t = 0; } }
        if (this.ph === 'wait') { if (this.t >= this.delay) this.next(o, e); return; }
        if (this.ph === 'warn') {
            if (this.t >= (this.st >= 3 ? 14 : this.W)) {
                this.ph = 'go'; this.t = 0;
                if (this.st === 2) { this.x = this.sx; this.y = this.sy; }
                if (this.st >= 3) this.strike(o, e);
            }
            return;
        }
        if (this.ph === 'go') {
            const k = Math.min(1, this.t / this.G), u = 1 - k;
            this.x = u * u * this.sx + 2 * u * k * this.qx + k * k * this.tx;
            this.y = u * u * this.sy + 2 * u * k * this.qy + k * k * this.ty;
            if (k >= 1) this.strike(o, e);
            return;
        }
        if (this.ph === 'hit') {
            if (this.t >= 8) { if (this.chain.length && o.hp > 0) this.next(o, e); else { this.ph = 'fade'; this.t = 0; } }
            return;
        }
        if (this.t >= 14) this.active = false;
    }
    strike(o, e) {
        this.ph = 'hit'; this.t = 0;
        if (this.st >= 3) { // kiếm khí bay
            const D = this.dmg, sp = C.bulletSpeed, dir = khDir(o);
            if (this.st === 3) khSpawn(o, { cx: this.x, cy: this.y + dir * 20, w: 14, h: 40, vy: dir * sp * 1.7, dmg: D, khF: 8, isPiercing: true, khs: 1 });
            else khSpawn(o, { cx: this.x, cy: this.y + dir * 20, w: 110, h: 16, vy: dir * sp * 1.0, dmg: D * 0.85, khF: 9, isPiercing: true, khs: 1 });
            khSfx('playShoot');
            return;
        }
        if (khZoneHit(e, this.tx, this.ty, 22, 26)) {
            khStrikeDmg(o, e, this.dmg, this.ult);
            if (typeof EvoSystem !== 'undefined' && !this.ult) EvoSystem.gain(o, 'custom', 2);
        }
        if (typeof hitWorldObjects === 'function') hitWorldObjects(o, this.tx, this.ty, 26, this.dmg * 0.8, 'blade');
        khSlashFx(o, this.tx, this.ty, 30, false, this.st === 2 ? Math.PI : 0);
    }
    draw() { if (typeof khDrawBlade === 'function') khDrawBlade(this); }
}

// ==========================================
// KhCore — KÍNH TÂM (Tuyệt Kỹ Nở Rộ): có máu, đạn / đòn vùng của địch phá được
// ==========================================
class KhCore {
    constructor(owner, hp) {
        this.team = owner.id; this.w = 34; this.h = 34; this.x = khCx(owner) - 17; this.y = owner.y + owner.h / 2 - 17;
        this.hp = hp; this.maxHp = hp; this.active = true; this.t = 0; this.hitFx = 0; this.broken = 0;
    }
    owner() { return this.team === 1 ? p1 : p2; }
    takeDamage(d) {
        if (!this.active || !(d > 0)) return;
        this.hp -= d; this.hitFx = 8;
        if (this.hp <= 0) {
            this.hp = 0; this.broken = 1; this.active = false;
            const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
            explosions.push(new Explosion(cx, cy, 60, 'rgba(226,232,240,', 0, this.owner()));
            spawnSparkParticles(cx, cy, KH_SILVER, 30);
            triggerScreenShake(6, 10);
            khSfx('playExplosion');
        }
    }
    update() {
        if (!this.active) return;
        const o = this.owner(), e = o && khEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') return;
        this.t++; if (this.hitFx > 0) this.hitFx--;
        for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || !rectIntersect(this.x, this.y, this.w, this.h, b.x, b.y, b.w || 6, b.h || 6)) continue;
            if (b.hitIds && b.hitIds.includes(this)) continue;
            this.takeDamage(b.dmg || 0.5);
            if (b.isPiercing) { if (!b.hitIds) b.hitIds = []; b.hitIds.push(this); } else e.bullets.splice(i, 1);
            if (!this.active) return;
        }
    }
    draw() { if (typeof khDrawCore === 'function') khDrawCore(this); }
}

// ==========================================
// Combo chém lướt
// ==========================================
function khImgBlades(p, st, mul) {
    if (!(p.khImgT > 0)) return;
    const e = khEnemy(p);
    [-1, 1].forEach(sd => bodyEffects.push(new KhBlade(p, { kind: 'img', chain: [st], dmg: p.damage * KHC_DMG[st] * mul, x: khImgX(p, sd), y: p.y + p.h / 2, side: sd, ox: sd * 26, delay: 2 })));
}
function khComboPress(p, now) {
    if (p.khAct || p.khCbGap > 0 || p.ammo < 1 || p.hp <= 0) return;
    const e = khEnemy(p);
    if (!e || e.hp <= 0) return;
    p.ammo--; p.lastShot = now; p.khMuzzle = 10;
    khShineUp(p);
    if (p.khCbN >= 3) {
        p.khAct = { k: 'bloom', t: 0, x: khCx(p), y0: p.y, ty: 0, sy: 0, lock: 0 };
        khText(p, '🌸 VẠN HOA NỞ!', KH_PINK, 14, 22);
        triggerScreenShake(3, 6);
        khSfx('playPowerup');
        return;
    }
    const st = p.khCbStep || 0, D = p.damage;
    if (st === 0) {
        p.khAct = { k: 'dash', t: 0, x: khCx(p), x0: khCx(p), y0: p.y, ty: khFrontY(p, e), sy: e.y + e.h / 2, dmg: D * KHC_DMG[0], st: 0, ult: 0, circ: 0, w1: KHC.W1 };
    } else if (st === 1) {
        p.khAct = { k: 'twin', t: 0, st: 1 };
        [-1, 1].forEach(sd => bodyEffects.push(new KhBlade(p, { kind: 'twin', chain: [1], dmg: D * KHC_DMG[1], x: khCx(p) + sd * 10, y: p.y + p.h / 2, side: sd, ox: sd * 22 })));
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_SILVER, 10);
    } else {
        p.khAct = { k: 'back', t: 0, x: khCx(p), y0: p.y, by: p.y, sy: 0, dmg: D * KHC_DMG[2], st: 2 };
        spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_MOON, 12);
    }
    khImgBlades(p, st, 0.4);
    khSfx('playShoot');
}
// Có đang bất tử (biến mất / tàng hình) do đòn chém không
function khActInv(p) {
    const a = p.khAct;
    if (!a) return false;
    if (a.k === 'back') return a.t <= KHC.VAN + KHC.W3;
    if (a.k === 'bloom') return a.t >= KHC.BLOOM_A && a.t <= KHC.BLOOM_A + KHC.STEALTH + KHC.BW;
    return false;
}
// Có khoá di chuyển không
function khActLock(p) {
    const a = p.khAct;
    if (!a) return false;
    if (a.k === 'dash' || a.k === 'back') return true;
    if (a.k === 'bloom') return a.t >= KHC.BLOOM_A + KHC.STEALTH;
    return false;
}
function khActDone(p) {
    const a = p.khAct;
    p.khAct = null;
    if (!a) return;
    if (a.y0 !== undefined) p.y = a.y0;
    if (a.khai) { p.khKhaiGap = 10; return; }
    p.khCbGap = 6;
    if (a.k === 'bloom') { p.khCbN = 0; p.khCbStep = 0; p.khCbGap = 14; return; }
    p.khCbStep = ((a.st || 0) + 1) % 3;
    if (a.st === 2) {
        p.khCbN = Math.min(3, (p.khCbN || 0) + 1);
        khText(p, p.khCbN >= 3 ? '🌸 SẴN SÀNG NỞ!' : `COMBO ${p.khCbN}/3`, p.khCbN >= 3 ? KH_PINK : KH_SILVER, 12, 24);
        // Mảnh gương trước làn (Evo 2: phản đạn) + Liên Hoa (Evo 1)
        const fy = p.id === 1 ? p.y - 26 : p.y + p.h + 26;
        [-1, 1].forEach((sd, i) => bodyEffects.push(new KhShard(p, khClampX(khCx(p) + sd * 22), fy, i + 1)));
        if (khE1(p)) khAddLily(p, khCx(p));
        if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'custom', 4);
    }
}
// Lướt tới (dash) dùng chung: Đòn 1, MÃN KHAI NHẤT TRẢM, Viên Trảm của KHAI
function khDashSlash(p, e, a) {
    if (a.circ) {
        if (khCircleHit(e, a.x, a.sy, a.r)) {
            const d = khStrikeDmg(p, e, a.dmg, a.ult);
            if (d > 0 && e.weapon !== 'juggernaut') e.freezeTimer = Math.max(e.freezeTimer || 0, 40); // choáng 0.67s
        }
        if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, a.r, a.dmg * 0.8, 'blade');
        if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'khRound', 26, { x: a.x, y: a.sy, r: a.r });
        triggerScreenShake(6, 10);
        khSfx('playExplosion');
        return;
    }
    const hw = a.hw || 22;
    if (khZoneHit(e, a.x, a.sy, hw, a.big ? 34 : 26)) {
        khStrikeDmg(p, e, a.dmg, a.ult);
        if (typeof EvoSystem !== 'undefined' && !a.ult) EvoSystem.gain(p, 'custom', a.big ? 12 : 4);
    }
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, hw + 6, a.dmg * 0.8, 'blade');
    khSlashFx(p, a.x, a.sy, a.big ? KHC_BIG_HW : 30, !!a.big, 0);
    if (a.big) { triggerScreenShake(9, 14); khSfx('playExplosion'); }
}
function khEase(k) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3); }
function khComboTick(p) {
    if (p.khCbGap > 0) p.khCbGap--;
    if (p.khKhaiGap > 0) p.khKhaiGap--;
    const a = p.khAct;
    if (!a) return;
    if (p.khSave || p.hp <= 0) { if (a.y0 !== undefined) p.y = a.y0; p.khAct = null; return; }
    const e = khEnemy(p);
    if (!e) { khActDone(p); return; }
    a.t++;
    if (a.k === 'twin') { if (a.t >= KHC.TWIN) khActDone(p); return; }
    if (a.k === 'dash') {
        const W = a.w1, O = KHC.OUT, H = KHC.HOLD, B = KHC.BACK;
        if (a.t <= W) return;
        if (a.t <= W + O) {
            const k = khEase((a.t - W) / O);
            p.y = a.y0 + (a.ty - a.y0) * k;
            p.x = (a.x0 + (a.x - a.x0) * k) - p.w / 2;
            if (a.t === W + O) khDashSlash(p, e, a);
            return;
        }
        if (a.t <= W + O + H) return;
        const k = (a.t - W - O - H) / B;
        p.y = a.ty + (a.y0 - a.ty) * Math.min(1, k);
        if (k >= 1) khActDone(p);
        return;
    }
    if (a.k === 'back') {
        const V = KHC.VAN, W = KHC.W3;
        if (a.t <= V + W) p.khVanishT = Math.max(p.khVanishT || 0, 2);
        if (a.t === V) {
            a.x = khClampX(khCx(e)); a.by = khBehindY(p, e); a.sy = e.y + e.h / 2;
            if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'khBackMark', W + 1, { x: a.x, y: a.by + p.h / 2, sy: a.sy, hw: 24 + e.w / 2 });
        }
        if (a.t === V + W) {
            p.x = a.x - p.w / 2; p.y = a.by; p.khVanishT = 0;
            khDashSlash(p, e, { x: a.x, sy: a.sy, dmg: a.dmg, hw: 24 });
            khSfx('playShoot');
        }
        if (a.t > V + W + 6) {
            const k = (a.t - V - W - 6) / KHC.BACK3;
            p.y = a.by + (a.y0 - a.by) * Math.min(1, k);
            if (k >= 1) khActDone(p);
        }
        return;
    }
    if (a.k === 'bloom') {
        const A = KHC.BLOOM_A, S = KHC.STEALTH, BW = KHC.BW, O = KHC.BOUT;
        if (a.t === 1) {
            for (let i = 0; i < 3; i++) bodyEffects.push(new KhBlade(p, { kind: 'clone', chain: [0, 1, 2], dmg: p.damage * KHC_CLONE_DMG, x: khClampX(khCx(p) + (i - 1) * 50), y: p.y + p.h / 2, side: i === 0 ? -1 : 1, ox: (i - 1) * 30, delay: 4 + i * 16, warn: 22, seed: i }));
            khImgBlades(p, 0, 0.4);
        }
        if (a.t === A) { khText(p, '🌙 TÀNG HÌNH', KH_MOON, 12, 22); spawnSparkParticles(khCx(p), p.y + p.h / 2, KH_MOON, 16); }
        if (a.t >= A && a.t < A + S) { p.khVanishT = Math.max(p.khVanishT || 0, 2); return; }
        if (a.t === A + S) { a.x = khCx(p); a.x0 = a.x; a.ty = khFrontY(p, e); a.sy = e.y + e.h / 2; p.khVanishT = 0; khSfx('playPowerup'); }
        if (a.t <= A + S + BW) { a.sy = e.y + e.h / 2; a.ty = khFrontY(p, e); return; }
        const t2 = a.t - A - S - BW;
        if (t2 <= O) {
            p.y = a.y0 + (a.ty - a.y0) * khEase(t2 / O);
            if (t2 === O) khDashSlash(p, e, { x: a.x, sy: a.sy, dmg: p.damage * KHC_BIG_DMG, hw: KHC_BIG_HW, big: 1 });
            return;
        }
        if (t2 <= O + 10) return;
        const k = (t2 - O - 10) / 16;
        p.y = a.ty + (a.y0 - a.ty) * Math.min(1, k);
        if (k >= 1) khActDone(p);
    }
}
// Nút Bắn khi đang bận (đòn chém / tàng hình / Tuyệt Kỹ). Trả true = đã xử lý, không bắn thường.
function khBusyShoot(p, s, now) {
    const press = s && !p.khPrevS;
    if (p.khKhaiT > 0) {
        if (s && !p.khAct && !(p.khKhaiGap > 0) && !(p.khVanishT > 0)) khKhaiSwing(p);
        return true;
    }
    const a = p.khAct;
    if (a) {
        // Tàng hình NỞ: nhấp Bắn (sau 0.33s) -> ra đòn ngay tại vị trí đang đứng
        if (a.k === 'bloom' && press && a.t >= KHC.BLOOM_A + 20 && a.t < KHC.BLOOM_A + KHC.STEALTH) a.t = KHC.BLOOM_A + KHC.STEALTH - 1;
        return true;
    }
    if (p.khVanishT > 0) return true;
    return false;
}

// ---------- KHAI: vung kiếm khí 3 nhịp ----------
const KH_KHAI_NAMES = ['KÍNH HOA TRẢM', 'MÃN NGUYỆT HOÀNH', 'KÍNH LỰC · VIÊN TRẢM'];
function khKhaiSwing(p) {
    const e = khEnemy(p);
    if (!e || p.hp <= 0) return;
    const st = p.khKhaiStep || 0, D = p.damage, sp = C.bulletSpeed, dir = khDir(p);
    p.khKhaiStep = (st + 1) % 3; p.khMuzzle = 10;
    if (st === 0) {
        khSpawn(p, { w: 16, h: 46, vy: dir * sp * 1.9, dmg: D * 1.1, khF: 8, isPiercing: true, khs: 1 });
        p.khKhaiGap = 14;
    } else if (st === 1) {
        khSpawn(p, { w: 150, h: 18, vy: dir * sp * 1.05, dmg: D * 0.9, khF: 9, isPiercing: true, khs: 1 });
        p.khKhaiGap = 16;
    } else {
        const tx = khClampX(khCx(e)), sy = e.y + e.h / 2;
        p.khAct = { k: 'dash', t: 0, x: tx, x0: khCx(p), y0: p.y, ty: khFrontY(p, e) - dir * 24, sy, dmg: D * 2.4, st: 0, ult: 1, circ: 1, r: 56, w1: 22, khai: 1 };
    }
    if (st === 2) khText(p, KH_KHAI_NAMES[st], KH_PINK, 11, 30);
    khSfx('playShoot');
}

// ---------- Hook: khoá / tăng tốc di chuyển, bất tử khi biến mất ----------
Object.assign(CharHooks.registry.kinh_hoa, {
    speed(v) {
        if (khActLock(this)) return 0;
        if (this.khAct && this.khAct.k === 'bloom' && this.khVanishT > 0) return v * 1.5;
        if (this.khVanishT > 0) return v * 1.3;
        if (this.khKhaiT > 0) return v * 1.25;
        return v;
    },
    beforeDamage() {
        return this.khVanishT > 0 || khActInv(this);
    },
});
if (typeof WH_BFX_CLASSES !== 'undefined' && !WH_BFX_CLASSES.includes('KhCore')) WH_BFX_CLASSES.push('KhCore');
