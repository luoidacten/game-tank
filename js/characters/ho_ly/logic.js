// ==========================================
// HỒ LY (ho_ly) — Cơ Động / Kiểm Soát
// ------------------------------------------
// NHẤP: bắn HỒ HỎA CHÂU (cầu lửa cáo bay nhanh, nạp đạn nhanh hơn 30%), trúng +18% Mê Hồn.
// LỬA HỒ LY: lửa CỘNG DỒN quanh xe (tối đa 9; Evo 1 / Full: 12), xếp nhiều vòng; mỗi ngọn +6% tốc (tối đa +18%).
//   Tự sinh thêm 1 đợt (3 ngọn) mỗi 10s (Evo 2: 6s); đầu hiệp có sẵn 3 ngọn. Cứ 3s một ĐỢT: tối đa 3 ngọn cũ nhất
//   dừng 0.25s (tia ngắm) rồi lao vào địch (bám nhẹ 0.5s) — 0.45 dame + 25% Mê Hồn + ĐỐT Hồ Hỏa (burnStacks chung, ≤3 tầng).
// PHI HỒ: giữ Bắn ≥ 0.25s rồi nhả (trước 1s): lướt ~90px theo hướng đang chạy (đứng yên -> về phía địch),
//   bất tử 0.3s, gọi THÊM 3 ngọn lửa (cộng dồn). Hồi 6s, mỗi ngọn lửa trúng −1s. Chưa hồi -> nhả nút bắn cầu lửa.
// MÊ HOẶC (nội tại): trúng đòn tích MÊ HỒN trên đầu địch; 3s không bị đánh -> −5%/s. Đủ 100% -> MÊ HỒN DẪN 1.5s
//   (như Mê Hoặc của Idol: đi về phía Hồ Ly, không bắn được), sau đó miễn Mê Hồn 3s. Juggernaut kháng.
//   PHÁ MÊ: đòn đầu tiên trúng nạn nhân phá Mê Hồn Dẫn, ×1.4 (Evo 1/2 ×1.6, Full ×1.8, Nộ Mê Hồn Trận ×2) st CHUẨN.
// Evo 1 CỬU VĨ SƠ KHAI: đợt 4 ngọn, tối đa 12, lửa +20% dame, +30% Mê Hồn.
// Evo 2 HỒ HỎA LƯU TINH: Phi Hồ hồi 5s, lửa tự sinh mỗi 6s, lướt để lại VỆT LỬA CÁO 1.5s (đốt đạn thường của địch bay qua, mỗi viên
//   đốt phụt lại 1 đốm lửa nhỏ).
// FULL EVO (Hồ Hỏa Cửu U): 5 ngọn lửa, Mê Hồn Dẫn 2s, Mê Hồn Dẫn kích hoạt -> Phi Hồ hồi ngay.
// Evo 3 HỒ BIẾN (logic ở file này, mô tả ở js/data/evolutions.js): GIỮ Bắn 1s đổi dạng NGƯỜI ⇄ CÁO.
//   Dạng Cáo: không bắn đạn; nhấp = cảnh báo vòng tròn -> lướt lên quất đuôi (AoE) -> lùi về; tốc +30%;
//   cứ 2s một ngọn lửa tự bay ra. Cả 2 dạng: 3 đòn thường trúng -> đòn thứ 4 cường hoá
//   (Người: HỒ MỊ TIỄN xuyên 2× dame +40% · Cáo: CỬU VĨ TOÀN vòng lớn 2× dame, kéo địch, +40%).
// Evo 4 (Skill + Nộ theo dạng): js/characters/ho_ly/evo.js
// Mọi trạng thái là số / chuỗi / mảng thuần trên player hoặc thực thể dữ liệu thuần trong bodyEffects.
// ==========================================
const HL = {
    CH_BALL: 18, CH_FIRE: 25, CH_FIRE_E1: 30, CH_POW: 40, CH_WHIP: 12, CH_EMBER: 5,
    IDLE: 180, DECAY: 5, LEAD: 90, LEAD_FULL: 120, IMM: 180,
    LIFE: 180, AIM: 15, FSPD: 9, FDMG: 0.45 / 0.9,
    TAP: 15, HOLD_MAX: 60, FORM: 60,
    DASH_T: 9, DASH_V: 10, INV: 18, CD: 360, CD_E2: 300, CD_HIT: 60,
    GAP: 10, BALL_SPD: 1.7,
    W_WARN: 18, W_OUT: 9, W_HOLD: 8, W_BACK: 12, W_R: 40, W_R_POW: 62, W_DMG: 1.1, FOX_AUTO: 120,
    TRAIL: 90, AUTO: 600, AUTO_E2: 360, BURN_T: 120, BURN_MAX: 3,
};
const HL_C = { core: '#eef2ff', blue: '#7dd3fc', indigo: '#818cf8', violet: '#a78bfa', deep: '#6d28d9', rose: '#f472b6', petal: '#f9a8d4', ink: '#0b0a1f' };

function hlyEnemy(p) { return p.id === 1 ? p2 : p1; }
function hlyDir(p) { return p.id === 1 ? -1 : 1; }
function hlyCx(p) { return p.x + p.w / 2; }
function hlyCy(p) { return p.y + p.h / 2; }
function hlyE1(p) { return p.hasUpgrade('evo_hl_1'); }
function hlyE2(p) { return p.hasUpgrade('evo_hl_2'); }
function hlyFull(p) { return typeof hasLegacyFullEvo === 'function' && hasLegacyFullEvo(p, 'ho_ly'); }
function hlyHas(p, slot) { return typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34 && typeof ownedEvos === 'function' && ownedEvos(p).some(e => e.evoSlot === slot); }
function hlyCombo(p, key) { return typeof EvoBodyKit !== 'undefined' && EvoBodyKit.combo(p, key); }
function hlySfx(n) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && typeof soundSystem[n] === 'function') soundSystem[n](); }
function hlyText(p, s, c, sz, dy) { addFloatingText(hlyCx(p), p.y + (p.id === 1 ? -14 - (dy || 0) : p.h + 18 + (dy || 0)), s, c, sz || 12); }
function hlyFireMax(p) { return hlyFull(p) ? 5 : (hlyE1(p) ? 4 : 3); }
function hlyCdMax(p) { return hlyE2(p) ? HL.CD_E2 : HL.CD; }
function hlyIsFox(p) { return !!(p.hlyFox || p.hlyUltFox > 0); }
function hlyClampX(x) { return Math.max(14, Math.min(canvas.width - 14, x)); }
function hlyRage(p, n) { if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'custom', n); }
// Toạ độ y (góc trên) khi cáo lướt tới trước mặt địch
function hlyFrontY(p, e) { return p.id === 1 ? e.y + e.h + 2 : e.y - p.h - 2; }
function hlyCircleHit(e, x, y, r) { return !!e && e.hp > 0 && Math.hypot(hlyCx(e) - x, hlyCy(e) - y) <= r + e.w * 0.35; }

// ---------- MÊ HỒN ----------
function hlyLeadT(p) { return hlyFull(p) ? HL.LEAD_FULL : HL.LEAD; }
function hlyAddCharm(p, e, amt) {
    if (!e || !(e.hp > 0) || !(amt > 0) || p.empT > 0) return;
    e.hlyCharmIdle = 0;
    if (e.hlyImm > 0 || e.hlyLeadT > 0) return;
    e.hlyCharm = Math.min(100, (e.hlyCharm || 0) + amt);
    e.hlyCharmFx = 12;
    if (e.hlyCharm >= 100) hlyLead(p, e, hlyLeadT(p));
}
// MÊ HỒN DẪN: dùng chung cơ chế Mê Hoặc của Idol (idolCharmT: đi về phía đối thủ, không bắn)
// Hệ số Phá Mê: ×1.4 · Evo 1/2 ×1.6 · Full ×1.8 · Nộ Cửu Vĩ Mê Hồn Trận ×2
function hlyCharmMult(p, ult) { return ult ? 2 : (hlyFull(p) ? 1.8 : ((hlyE1(p) || hlyE2(p)) ? 1.6 : 1.4)); }
function hlyLead(p, e, T, force) {
    e.hlyCharm = 0;
    if (e.weapon === 'juggernaut') {
        e.hlyImm = HL.IMM;
        addFloatingText(hlyCx(e), e.y + (e.id === 1 ? -16 : e.h + 20), 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11);
        return;
    }
    // Mê Hoặc dễ vỡ: đòn kế tiếp lên nạn nhân ×hệ số thành st CHUẨN rồi thoát (js/game/charm-break.js)
    charmApply(e, p, T, hlyCharmMult(p, force));
    e.hlyLeadT = Math.max(e.hlyLeadT || 0, T);
    e.hlyImm = Math.max(e.hlyImm || 0, T + HL.IMM);
    addFloatingText(hlyCx(e), e.y + (e.id === 1 ? -18 : e.h + 24), '💘 MÊ HỒN DẪN!', HL_C.rose, 14);
    spawnSparkParticles(hlyCx(e), hlyCy(e), HL_C.petal, 16);
    spawnSparkParticles(hlyCx(e), hlyCy(e), HL_C.violet, 10);
    if (hlyFull(p)) p.hlyCd = 0;
    if (hlyCombo(p, '2+4') && p.skillCd > 0) p.skillCd = Math.max(0, p.skillCd - 180);
    if (!force) hlyRage(p, 10);
    hlySfx('playPowerup');
}

// ---------- LỬA HỒ LY ----------
// Lửa CỘNG DỒN quanh xe (tối đa 9, Evo 1 / Full: 12), xếp nhiều vòng quay ngược chiều nhau.
// Cứ 3s một ĐỢT: tối đa 3 ngọn cũ nhất (Evo 1: 4, Full: 5) dừng 0.25s ngắm rồi lao vào địch.
// Tự sinh thêm 1 đợt lửa mỗi 10s (Evo 2: 6s); Phi Hồ gọi thêm 1 đợt (cộng vào số đang có).
function hlyFireCap(p) { return (hlyE1(p) || hlyFull(p)) ? 12 : 9; }
function hlySummon(p, n, keep) {
    if (!p.hlyFires) p.hlyFires = [];
    if (!keep) p.hlyFires = p.hlyFires.filter(f => f.st !== 0 || f.k);
    let room = hlyFireCap(p) - hlyOrbitCount(p);
    for (let i = 0; i < n && room > 0; i++, room--) p.hlyFires.push({ a: +(((p.hlyTick || 0) * 0.37 + i * 2.1) % 6.283).toFixed(3), rg: 0, rr: 0, t: 0, st: 0, x: 0, y: 0, k: 0, nx: 0 });
    hlyLayout(p, true);
}
// Sắp vòng: ngọn i thuộc vòng floor(i/4); góc đích chia đều trong vòng, trượt dần tới đích
function hlyLayout(p, snapNew) {
    const orb = (p.hlyFires || []).filter(f => f.st === 0);
    const n = orb.length, TAU = Math.PI * 2;
    orb.forEach((f, i) => {
        const ring = Math.floor(i / 4), inRing = Math.min(4, n - ring * 4), j = i - ring * 4;
        const ta = (j / inRing) * TAU + ring * 0.5;
        f.rg = ring;
        let d = ((ta - f.a) % TAU + TAU * 1.5) % TAU - Math.PI;
        f.a = +(f.a + d * (snapNew && f.t === 0 ? 1 : 0.12)).toFixed(4);
        const r0 = f.rr || 0;
        f.rr = +(r0 + (ring - r0) * (snapNew && f.t === 0 ? 1 : 0.15)).toFixed(4);
    });
}
// Vị trí ngọn lửa đang bay quanh xe
function hlyFirePos(p, f) {
    const rr = f.rr || 0, sp = (f.rg || 0) % 2 ? -0.055 : 0.07;
    const ang = f.a + (p.hlyTick || 0) * sp, r = p.w * 0.5 + 13 + rr * 10;
    return [hlyCx(p) + Math.cos(ang) * r, hlyCy(p) + Math.sin(ang) * r * 0.78];
}
function hlyFireDmg(p, ult) { return p.damage * HL.FDMG * (ult ? 1.5 : 1) * (hlyE1(p) ? 1.2 : 1); }
function hlyLaunch(p, f) {
    const e = hlyEnemy(p);
    if (!e) return;
    const dx = hlyCx(e) - f.x, dy = hlyCy(e) - f.y, L = Math.hypot(dx, dy) || 1;
    spawnBullet(p, {
        x: f.x - 6, y: f.y - 6, w: 12, h: 12, vx: dx / L * HL.FSPD, vy: dy / L * HL.FSPD,
        dmg: hlyFireDmg(p, f.k === 2), hook: 'ho_ly', hlyK: 'fire', hlyHome: 30, hlyUlt: f.k === 2 ? 1 : 0,
    });
    hlySfx('playShoot');
}
function hlyStartAim(p, f) {
    const [x, y] = hlyFirePos(p, f);
    f.st = 1; f.t = 0; f.x = Math.round(x * 10) / 10; f.y = Math.round(y * 10) / 10;
}
function hlyFiresTick(p) {
    const fs = p.hlyFires || [];
    // tự sinh lửa
    if (++p.hlyAutoT >= (hlyE2(p) ? HL.AUTO_E2 : HL.AUTO)) { p.hlyAutoT = 0; hlySummon(p, hlyFireMax(p), true); hlyText(p, '🔥 HỒ HỎA', HL_C.violet, 9); }
    // đợt phóng 3s
    const vol = hlyFireMax(p);
    let orbit0 = 0;
    for (const f of fs) if (f.st === 0 && !f.k) orbit0++;
    if (orbit0 > 0) p.hlyVolT++; else p.hlyVolT = 0;
    let c = 0;
    for (const f of fs) { if (f.st === 0 && !f.k) f.nx = c++ < vol && p.hlyVolT > HL.LIFE - 30 ? 1 : 0; }
    if (p.hlyVolT >= HL.LIFE) {
        p.hlyVolT = 0; c = 0;
        for (const f of fs) if (f.st === 0 && !f.k && c < vol) { hlyStartAim(p, f); c++; }
    }
    for (const f of fs) {
        f.t++;
        if (f.st === 0 && f.k && f.t >= HL.LIFE) hlyStartAim(p, f); // lửa của Skill / Nộ: hẹn giờ riêng
        else if (f.st === 1 && f.t >= HL.AIM) { hlyLaunch(p, f); f.st = 2; }
    }
    if (fs.some(f => f.st === 2)) p.hlyFires = fs.filter(f => f.st !== 2);
    hlyLayout(p, false);
}
function hlyOrbitCount(p) { let n = 0; for (const f of p.hlyFires || []) if (f.st === 0) n++; return n; }

// ĐỐT HỒ HỎA: dùng hệ thống Đốt chung (burnStacks / burnTimer, 0.1 dame/stack/s, không tự hạ gục), tối đa 3 tầng
function hlyBurn(v) {
    if (!v || !(v.hp > 0)) return;
    v.burnStacks = Math.max(v.burnStacks || 0, Math.min(HL.BURN_MAX, (v.burnStacks || 0) + 1));
    v.burnTimer = Math.max(v.burnTimer || 0, HL.BURN_T);
    v.hlyBurnT = HL.BURN_T + 60 * Math.max(0, v.burnStacks - 1);
}
// ---------- PHI HỒ ----------
function hlyPhiHo(p, inp) {
    // Phi Hồ chưa hồi / bị khoá di chuyển: thả nút vẫn bắn đòn thường
    if (p.hlyCd > 0 || (typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0) { hlyAttack(p, Date.now()); return; }
    const e = hlyEnemy(p);
    let dir = inp.l && !inp.r ? -1 : (inp.r && !inp.l ? 1 : 0);
    if (!dir) dir = e && hlyCx(e) < hlyCx(p) ? -1 : 1;
    p.hlyDashT = HL.DASH_T; p.hlyDashDir = dir; p.hlyInvT = HL.INV; p.hlyCd = hlyCdMax(p);
    p.hlyTrail = [];
    hlySummon(p, hlyFireMax(p), true); // cộng dồn vào lửa đang có
    if (hlyE2(p)) {
        const x0 = hlyCx(p), x1 = hlyClampX(x0 + dir * HL.DASH_T * HL.DASH_V);
        bodyEffects.push(new HoLyTrail(p, Math.min(x0, x1), Math.max(x0, x1)));
    }
    hlyText(p, '💨 PHI HỒ', HL_C.violet, 12);
    spawnSparkParticles(hlyCx(p), hlyCy(p), HL_C.indigo, 10);
    hlyRage(p, 3);
    hlySfx('playDash');
}

// ---------- Evo 3: HỒ BIẾN ----------
function hlyToggleForm(p) {
    p.hlyFox = p.hlyFox ? 0 : 1;
    p.hlyFormFx = 34; p.hlyFoxAutoT = 0;
    hlyText(p, p.hlyFox ? '🦊 HỒ BIẾN · CÁO' : '✿ HỒ BIẾN · NGƯỜI', p.hlyFox ? HL_C.violet : HL_C.petal, 13);
    spawnSparkParticles(hlyCx(p), hlyCy(p), HL_C.violet, 18);
    spawnSparkParticles(hlyCx(p), hlyCy(p), HL_C.petal, 10);
    if (hlyCombo(p, '3+4')) hlyRage(p, 8);
    hlySfx('playPowerup');
}
// Đòn cường hoá đã sẵn sàng (3 đòn thường trúng)
function hlyPowReady(p) { return hlyHas(p, 3) && (p.hlyHits || 0) >= 3; }
function hlyPowCharm(p) { return HL.CH_POW + (hlyCombo(p, '2+3') ? 15 : 0); }
// Đếm đòn thường trúng (Evo 3)
function hlyCountHit(p) { if (hlyHas(p, 3) && !(p.hlyHits >= 3)) { p.hlyHits = (p.hlyHits || 0) + 1; if (p.hlyHits >= 3) hlyText(p, p.hlyFox || p.hlyUltFox > 0 ? '🌀 CỬU VĨ TOÀN SẴN SÀNG' : '🏹 HỒ MỊ TIỄN SẴN SÀNG', HL_C.rose, 11, 12); } }

// Bắn (Người) hoặc quất đuôi (Cáo)
function hlyAttack(p, now) {
    if (p.hlyAct || p.hlyGap > 0 || p.hp <= 0) return;
    const ult = p.hlyUltFox > 0;
    if (!ult && p.ammo < 1) return;
    const e = hlyEnemy(p);
    if (!e) return;
    const pow = hlyPowReady(p);
    if (!ult) { p.ammo--; p.lastShot = now; }
    if (hlyIsFox(p)) {
        const r = ult ? 70 : (pow ? HL.W_R_POW : HL.W_R);
        p.hlyAct = { k: 'whip', t: 0, x: Math.round(hlyClampX(hlyCx(p))), x0: Math.round(hlyCx(p)), y0: p.y, ty: hlyFrontY(p, e), sy: Math.round(hlyCy(e)), r, pow: pow ? 1 : 0, ult: ult ? 1 : 0, warn: ult ? 14 : HL.W_WARN };
        if (pow) p.hlyHits = 0;
        p.hlyGap = ult ? 6 : HL.GAP;
        return;
    }
    const dir = hlyDir(p);
    if (pow) {
        p.hlyHits = 0;
        spawnBullet(p, { x: hlyCx(p) - 4, y: dir < 0 ? p.y - 24 : p.y + p.h, w: 8, h: 24, vx: 0, vy: dir * C.bulletSpeed * 1.6, dmg: p.damage * 2, hook: 'ho_ly', hlyK: 'arrow', isPiercing: true });
        hlyText(p, '🏹 HỒ MỊ TIỄN', HL_C.rose, 12);
        triggerScreenShake(2, 4);
    } else {
        spawnBullet(p, { x: hlyCx(p) - 6, y: dir < 0 ? p.y - 12 : p.y + p.h + 2, w: 12, h: 12, vx: 0, vy: dir * C.bulletSpeed * HL.BALL_SPD, dmg: p.damage, hook: 'ho_ly', hlyK: 'ball' });
    }
    p.hlyMuzzle = 8; p.hlyGap = HL.GAP;
    hlySfx('playShoot');
}

// Cáo quất đuôi (cả Tuyệt Kỹ Thiên Hồ): cảnh báo -> lướt lên -> quất vòng -> lùi về
function hlyWhipStrike(p, e, a) {
    const D = p.damage * (a.pow ? 2 : HL.W_DMG);
    if (hlyCircleHit(e, a.x, a.sy, a.r)) {
        hlyDeal(p, e, D, a.pow ? hlyPowCharm(p) : HL.CH_WHIP, { isPiercing: true }, a.ult ? 'ult' : (a.pow ? 'pow' : 'hit'));
        if (a.pow && e.hp > 0) e.kbX = Math.max(-5, Math.min(5, (a.x - hlyCx(e)) * 0.18)); // kéo nhẹ vào tâm vòng
    }
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, a.r, D * 0.8, 'blade');
    if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'hlyWhip', a.pow || a.ult ? 28 : 20, { x: a.x, y: a.sy, r: a.r, pow: a.pow, ult: a.ult, dir: hlyDir(p) });
    spawnSparkParticles(a.x, a.sy, HL_C.violet, a.pow ? 18 : 10);
    triggerScreenShake(a.pow || a.ult ? 6 : 3, 8);
    hlySfx(a.pow || a.ult ? 'playExplosion' : 'playShoot');
}
// Gây sát thương trực tiếp + Mê Hồn + đếm đòn. kind: 'hit' (đòn thường) | 'pow' | 'ult' | 'fx'
function hlyDeal(p, e, dmg, charm, opts, kind) {
    if (!e || e.hp <= 0) return false;
    const hp0 = e.hp, sh0 = e.shield || 0;
    if (kind === 'ult' && typeof EvoA !== 'undefined' && p.evoPilot) {
        const d = p.evoPilot, reserve = p.hlyUltFox > 0 ? (d.hlyReserve || 0) : 0;
        if (d.budget !== undefined) dmg = Math.min(dmg, Math.max(0, d.budget - reserve));
        if (dmg > 0.001) EvoA.hit(p, e, dmg, 0, opts || {});
    } else e.takeDamage(dmg, p, opts || {});
    const land = e.hp < hp0 || (e.shield || 0) < sh0;
    if (land) {
        hlyAddCharm(p, e, charm);
        if (kind === 'hit') hlyCountHit(p);
        if (kind !== 'ult') hlyRage(p, 3);
    }
    return land;
}
function hlyActTick(p) {
    const a = p.hlyAct;
    if (!a) return;
    const e = hlyEnemy(p);
    if (!e || p.hp <= 0 || gameState.phase !== 'playing') { p.y = a.y0; p.hlyAct = null; return; }
    a.t++;
    if (a.k === 'whip') {
        const W = a.warn, O = HL.W_OUT, H = HL.W_HOLD, B = HL.W_BACK;
        if (a.t <= W) return;
        if (a.t <= W + O) {
            const k = 1 - Math.pow(1 - (a.t - W) / O, 3);
            p.y = a.y0 + (a.ty - a.y0) * k;
            p.x = a.x0 + (a.x - a.x0) * k - p.w / 2;
            if (a.t === W + O) hlyWhipStrike(p, e, a);
            return;
        }
        if (a.t <= W + O + H) return;
        const k = Math.min(1, (a.t - W - O - H) / B);
        p.y = a.ty + (a.y0 - a.ty) * k;
        if (k >= 1) { p.y = a.y0; p.hlyAct = null; }
        return;
    }
    if (a.k === 'pounce' && typeof hlyPounceTick === 'function') hlyPounceTick(p, e, a);
}

// ---------- Vệt lửa cáo (Evo 2) ----------
class HoLyTrail {
    constructor(owner, x0, x1) {
        this.team = owner.id; this.x0 = Math.round(x0); this.x1 = Math.round(x1);
        this.y = Math.round(owner.y + owner.h / 2); this.life = HL.TRAIL; this.maxLife = HL.TRAIL; this.n = 0; this.active = true; this.hitT = 0;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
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
            spawnBullet(o, { x: bx - 3, y: by - 3, w: 6, h: 6, vx: 0, vy: hlyDir(o) * C.bulletSpeed * 1.4, dmg: o.damage * 0.25, hook: 'ho_ly', hlyK: 'ember' });
            if (this.n >= 4) break;
        }
        // Địch chạm vệt lửa (lướt sang làn) -> bỏng nhẹ
        if (!(this.hitT > 0) && e.hp > 0 && hlyCx(e) > this.x0 - e.w / 2 && hlyCx(e) < this.x1 + e.w / 2 && Math.abs(hlyCy(e) - this.y) < 24) {
            this.hitT = 20;
            hlyDeal(o, e, o.damage * 0.2, HL.CH_EMBER, { isDot: true }, 'fx');
        }
    }
    draw() { if (typeof hlyDrawTrail === 'function') hlyDrawTrail(this); }
}

// ---------- Bóng cáo (Skill dạng Cáo "Hồ Ảnh Tam Bộ"): lao chéo vào địch, quất đuôi tròn ----------
class HoLyShade {
    constructor(owner, i, n) {
        this.team = owner.id; this.i = i; this.active = true; this.ph = 'wait'; this.t = 0;
        this.delay = i * 14; this.side = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        this.x = Math.round(hlyCx(owner)); this.y = Math.round(hlyCy(owner));
        this.sx = this.x; this.sy = this.y; this.tx = this.x; this.ty = this.y; this.r = 38; this.dmg = owner.damage * 0.7;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') { this.active = false; return; }
        this.t++;
        if (this.ph === 'wait') {
            if (this.t < this.delay) return;
            this.sx = Math.round(hlyClampX(hlyCx(o) + this.side * 70)); this.sy = Math.round(hlyCy(o));
            this.tx = Math.round(hlyClampX(hlyCx(e) + this.side * 30)); this.ty = Math.round(hlyCy(e));
            this.x = this.sx; this.y = this.sy; this.ph = 'warn'; this.t = 0;
            return;
        }
        if (this.ph === 'warn') { if (this.t >= 22) { this.ph = 'go'; this.t = 0; } return; }
        if (this.ph === 'go') {
            const k = Math.min(1, this.t / 10), q = 1 - Math.pow(1 - k, 2);
            this.x = Math.round(this.sx + (this.tx - this.sx) * q); this.y = Math.round(this.sy + (this.ty - this.sy) * q);
            if (k >= 1) {
                this.ph = 'hit'; this.t = 0;
                if (hlyCircleHit(e, this.tx, this.ty, this.r)) hlyDeal(o, e, this.dmg, 10, { isPiercing: true }, 'fx');
                if (typeof hitWorldObjects === 'function') hitWorldObjects(o, this.tx, this.ty, this.r, this.dmg * 0.8, 'blade');
                if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(o, 'hlyWhip', 20, { x: this.tx, y: this.ty, r: this.r, pow: 0, ult: 0, dir: hlyDir(o) });
                triggerScreenShake(3, 6);
                hlySfx('playShoot');
            }
            return;
        }
        if (this.ph === 'hit') { if (this.t >= 8) { this.ph = 'fade'; this.t = 0; } return; }
        if (this.t >= 14) this.active = false;
    }
    draw() { if (typeof hlyDrawShade === 'function') hlyDrawShade(this); }
}

CharHooks.register('ho_ly', {
    setup() {
        this.reloadTime *= 0.7; // Hồ Hỏa Châu nạp nhanh hơn 30%
        this.hlyTick = 0; this.hlyFires = []; this.hlyAutoT = 0; this.hlyVolT = 0; this.hlyPrevS = false; this.hlyHoldT = 0; this.hlyHoldUsed = 0;
        this.hlyCd = 0; this.hlyDashT = 0; this.hlyDashDir = 1; this.hlyInvT = 0; this.hlyTrail = [];
        this.hlyFox = 0; this.hlyFormFx = 0; this.hlyFoxAutoT = 0; this.hlyHits = 0; this.hlyAct = null;
        this.hlyMuzzle = 0; this.hlyGap = 0; this.hlyUltFox = 0; this.hlyUltGap = 0; this.hlyBlossom = 0;
        hlySummon(this, hlyFireMax(this));
        // Mê Hồn trên người địch (cả mình — trường hợp gương Hồ Ly vs Hồ Ly)
        [this, hlyEnemy(this)].forEach(v => { if (v) { v.hlyCharm = 0; v.hlyCharmIdle = 0; v.hlyImm = 0; v.hlyLeadT = 0; v.hlyCharmFx = 0; v.hlyLand = 0; v.hlyBurnT = 0; } });
    },
    update(inp) {
        const p = this, t = ++p.hlyTick;
        if (p.hlyMuzzle > 0) p.hlyMuzzle--;
        if (p.hlyGap > 0) p.hlyGap--;
        if (p.hlyFormFx > 0) p.hlyFormFx--;
        if (p.hlyInvT > 0) p.hlyInvT--;
        if (p.hlyCd > 0) p.hlyCd--;
        // Phi Hồ: lướt ngang
        if (p.hlyDashT > 0) {
            p.hlyDashT--;
            p.x = Math.max(0, Math.min(canvas.width - p.w, p.x + p.hlyDashDir * HL.DASH_V));
            p.hlyTrail.push(Math.round(p.x));
            if (p.hlyTrail.length > 6) p.hlyTrail.shift();
        } else if (p.hlyTrail.length && t % 3 === 0) p.hlyTrail.shift();
        hlyFiresTick(p);
        // Lửa Hồ Ly đã phóng: bám nhẹ theo địch trong 0.5s đầu (rẽ tối đa ~2.6°/tick)
        const e0 = hlyEnemy(p);
        if (e0 && p.bullets) for (const b of p.bullets) {
            if (b.hlyK !== 'fire' || !(b.hlyHome > 0)) continue;
            b.hlyHome--;
            const sp = Math.hypot(b.vx, b.vy) || 1, cur = Math.atan2(b.vy, b.vx);
            const want = Math.atan2(hlyCy(e0) - (b.y + b.h / 2), hlyCx(e0) - (b.x + b.w / 2));
            let d = want - cur; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
            const na = cur + Math.max(-0.045, Math.min(0.045, d));
            b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
        }
        hlyActTick(p);
        // Dạng Cáo: cứ 2s một ngọn lửa tự bay ra (1+3: 1.5s)
        if (hlyIsFox(p) && !p.hlyAct) {
            const every = hlyCombo(p, '1+3') ? 90 : HL.FOX_AUTO;
            if (++p.hlyFoxAutoT >= every) {
                p.hlyFoxAutoT = 0;
                const [x, y] = hlyFirePos(p, { a: (t % 63) / 10 });
                p.hlyFires.push({ a: 0, t: 0, st: 1, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, k: 1 });
            }
        }
        if (p.hlyUltFox > 0 && typeof hlyUltFoxTick === 'function') hlyUltFoxTick(p);
    },
    speed(v) {
        if (this.hlyDashT > 0 || this.hlyAct) return 0;
        let m = 1 + 0.06 * Math.min(3, hlyOrbitCount(this)); // tối đa +18%
        if (hlyIsFox(this)) m *= 1.3;
        return v * m;
    },
    shoot(inp, now) {
        const p = this;
        // Câm lặng / Mê Hoặc / đang lướt: huỷ thao tác giữ
        if (p.silenceTimer > 0 || p.idolCharmT > 0) { p.hlyPrevS = false; p.hlyHoldT = 0; p.hlyHoldUsed = 0; return true; }
        const s = !!inp.s, rel = !s && p.hlyPrevS;
        p.hlyPrevS = s;
        if (p.hlyUltFox > 0) { // Thiên Hồ: mỗi nhấp quất vòng đuôi lớn
            if (s && !p.hlyAct && !(p.hlyGap > 0) && !(p.hlyPounce)) hlyAttack(p, now);
            p.hlyHoldT = 0;
            return true;
        }
        if (s) {
            p.hlyHoldT++;
            if (hlyHas(p, 3) && p.hlyHoldT === HL.FORM && !p.hlyHoldUsed && !p.hlyAct) { hlyToggleForm(p); p.hlyHoldUsed = 1; }
            return true;
        }
        if (rel) {
            const h = p.hlyHoldT, used = p.hlyHoldUsed;
            p.hlyHoldT = 0; p.hlyHoldUsed = 0;
            if (used) return true;
            if (h >= HL.TAP && h <= HL.HOLD_MAX && !p.hlyAct) hlyPhiHo(p, inp);
            else hlyAttack(p, now); // nhấp, hoặc giữ quá 1s (chưa có Hồ Biến) -> bắn thường
        }
        return true;
    },
    beforeDamage(amount, attacker, options) {
        const o = options || {};
        if (o.isEnvironmental) return false;
        if (this.hlyInvT > 0 || this.hlyDashT > 0) return true;
        if (this.hlyAct && this.hlyAct.k === 'pounce' && this.hlyAct.air) return true;
        return false;
    },
});

// Đạn Hồ Ly trúng: Mê Hồn, đếm đòn, hồi Phi Hồ
BulletHooks.register('ho_ly', {
    hit(b, attacker, victim) {
        if (!attacker || !victim || !(victim instanceof Player) || !victim.hlyLand) return;
        const k = b.hlyK;
        if (k === 'fire') {
            hlyAddCharm(attacker, victim, hlyE1(attacker) ? HL.CH_FIRE_E1 : HL.CH_FIRE);
            attacker.hlyCd = Math.max(0, (attacker.hlyCd || 0) - HL.CD_HIT);
            hlyBurn(victim);
            if (!b.hlyUlt) hlyRage(attacker, 2);
        } else if (k === 'arrow') {
            hlyAddCharm(attacker, victim, hlyPowCharm(attacker));
            if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(attacker, 'hlyBloom', 26, { x: Math.round(hlyCx(victim)), y: Math.round(hlyCy(victim)) });
            if (typeof hitWorldObjects === 'function') hitWorldObjects(attacker, hlyCx(victim), hlyCy(victim), 34, attacker.damage * 0.5, 'explosion');
            hlyRage(attacker, 4);
        } else if (k === 'ember') {
            hlyAddCharm(attacker, victim, HL.CH_EMBER);
        } else {
            hlyAddCharm(attacker, victim, HL.CH_BALL);
            hlyCountHit(attacker);
            hlyRage(attacker, 3);
        }
    },
    draw(b) { if (typeof hlyDrawBullet === 'function') hlyDrawBullet(b); },
});

// Nạn nhân: tick Mê Hồn (phân rã khi không bị đánh 3s, miễn sau Mê Hồn Dẫn)
(function () {
    const orig = Player.prototype.update;
    Player.prototype.update = function () {
        if (gameState.phase === 'playing' && (this.hlyCharm > 0 || this.hlyImm > 0 || this.hlyLeadT > 0 || this.hlyCharmFx > 0 || this.hlyBurnT > 0)) {
            if (this.hlyBurnT > 0) { this.hlyBurnT--; if (!(this.burnTimer > 0)) this.hlyBurnT = 0; }
            if (this.hlyLeadT > 0) { if (!(this.idolCharmT > 0)) this.hlyLeadT = 0; else this.hlyLeadT--; }
            if (this.hlyImm > 0) this.hlyImm--;
            if (this.hlyCharmFx > 0) this.hlyCharmFx--;
            if (this.hlyCharm > 0 && ++this.hlyCharmIdle >= HL.IDLE) this.hlyCharm = Math.max(0, this.hlyCharm - HL.DECAY / 60);
        }
        return orig.apply(this, arguments);
    };
    // Hồ Ly đánh: ghi nhận "trúng" (máu / khiên giảm) cho hook đạn
    const origTD = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker instanceof Player ? attacker : (attacker.owner instanceof Player ? attacker.owner : null));
        const mine = src && src !== this && src.weapon === 'ho_ly';
        const hp0 = this.hp, sh0 = this.shield || 0;
        const r = origTD.call(this, amount, attacker, options);
        if (mine) this.hlyLand = (this.hp < hp0 || (this.shield || 0) < sh0) ? 1 : 0;
        return r;
    };
})();
