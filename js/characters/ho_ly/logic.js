// ==========================================
// HỒ LY (ho_ly) — Cơ Động / Kiểm Soát
// ------------------------------------------
// NHẤP: bắn HỒ HỎA CHÂU (cầu lửa cáo bay nhanh, nạp đạn nhanh hơn 30%), trúng +18% Mê Hồn.
// LỬA HỒ LY: lửa CỘNG DỒN quanh xe (tối đa 9; Evo 1 / Full: 12), xếp nhiều vòng; mỗi ngọn +6% tốc (tối đa +18%).
//   Tự sinh thêm 1 đợt (3 ngọn) mỗi 10s (Evo 2: 6s); đầu hiệp có sẵn 3 ngọn. Cứ 3s một ĐỢT: tối đa 3 ngọn cũ nhất
//   dừng 0.25s (tia ngắm) rồi lao vào địch (bám nhẹ 0.5s) — 0.45 dame + 25% Mê Hồn + ĐỐT Hồ Hỏa (burnStacks chung, ≤3 tầng).
// PHI HỒ: giữ Bắn ≥ 0.25s rồi nhả (trước 1s): lướt ~90px theo hướng đang chạy (đứng yên -> về phía địch),
//   bất tử 0.3s, gọi THÊM 3 ngọn lửa (cộng dồn). Hồi 6s, mỗi ngọn lửa trúng −1s. Chưa hồi -> nhả nút bắn cầu lửa.
// HÚT HỒN (nội tại dạng Người): địch đứng trước mặt trong dải ±22px (Evo 2: ±40px) -> Mê Hồn +12%/s.
// MÊ HOẶC (nội tại): trúng đòn tích MÊ HỒN trên đầu địch; 3s không bị đánh -> −5%/s. Đủ 100% -> MÊ HỒN DẪN 2.5s
//   (như Mê Hoặc của Idol: đi về phía Hồ Ly, không bắn được), sau đó miễn Mê Hồn 3s. Juggernaut kháng.
//   PHÁ MÊ: đòn đầu tiên trúng nạn nhân phá Mê Hồn Dẫn, ×1.4 (Evo 1/2 ×1.45, Full ×1.65, Nộ Mê Hồn Trận ×2) st CHUẨN.
// Evo 1 CỬU VĨ SƠ KHAI: đợt 4 ngọn, tối đa 12, lửa +20% dame, +30% Mê Hồn.
// Evo 2 HỒ HỎA LƯU TINH: Phi Hồ hồi 5s, lửa tự sinh mỗi 6s, lướt để lại VỆT LỬA CÁO 1.5s (đốt đạn thường của địch bay qua, mỗi viên
//   đốt phụt lại 1 đốm lửa nhỏ).
// FULL EVO (Hồ Hỏa Cửu U): 5 ngọn lửa, Mê Hồn Dẫn 3s, Mê Hồn Dẫn kích hoạt -> Phi Hồ hồi ngay.
// Evo 3 HỒ BIẾN (logic ở file này, mô tả ở js/data/evolutions.js): GIỮ Bắn 1s đổi dạng NGƯỜI ⇄ CÁO.
//   Dạng Cáo: không bắn đạn; nhấp = cảnh báo vòng tròn -> lướt lên quất đuôi (AoE) -> lùi về; tốc +30%;
//   Hỏa Hồ KHÔNG tự bay mà tích trữ (+1 mỗi 2s), đòn quất HẤP THU toàn bộ (≥3 nhanh+dame, ≥6 miễn đạn, ≥9 vùng lửa);
//   PHẠM VI quất tăng theo TỪNG ngọn hấp thu: +6% bán kính/ngọn, mốc ≥6 thêm +8%, mốc ≥9 thêm +10% (tối đa ×1.9)
//   -> vòng thường 40px: ×3 = 47 · ×6 = 58 · ×9 = 69 · ×12 = 76 (cường hoá 62px: 73 / 89 / 107 / 118).
//   Phi Hồ dạng Cáo = HỎA KHIÊN (2 lớp, vỡ -> nổ + địch +50% Mê Hồn). Mất HÚT HỒN (chỉ dạng Người). Cả 2 dạng: 3 đòn thường trúng -> đòn thứ 4 cường hoá
//   (Người: HỒ MỊ TIỄN xuyên 2× dame +40% · Cáo: CỬU VĨ TOÀN vòng lớn 2× dame, kéo địch, +40%).
// Evo 4 (Skill + Nộ theo dạng): js/characters/ho_ly/evo.js
// Mọi trạng thái là số / chuỗi / mảng thuần trên player hoặc thực thể dữ liệu thuần trong bodyEffects.
// ==========================================
const HL = {
    CH_BALL: 18, CH_FIRE: 25, CH_FIRE_E1: 30, CH_POW: 40, CH_WHIP: 12, CH_EMBER: 5,
    IDLE: 180, DECAY: 5, LEAD: 150, LEAD_FULL: 180, IMM: 180,
    LIFE: 180, AIM: 15, FSPD: 9, FDMG: 0.45 / 0.9,
    TAP: 15, HOLD_MAX: 60, FORM: 60,
    DASH_T: 9, DASH_V: 10, INV: 18, CD: 360, CD_E2: 300, CD_HIT: 60,
    GAP: 10, BALL_SPD: 1.7,
    W_WARN: 18, W_OUT: 9, W_HOLD: 8, W_BACK: 12, W_R: 40, W_R_POW: 62, W_DMG: 1.1, FOX_AUTO: 120,
    TRAIL: 90, AUTO: 600, AUTO_E2: 360, BURN_T: 120, BURN_MAX: 3,
    // HÚT HỒN (dạng Người): địch đứng trước mặt trong dải ±SUCK_W px -> Mê Hồn +SUCK %/s
    SUCK_W: 22, SUCK_W_E2: 40, SUCK: 12,
    // HỎA KHIÊN (Phi Hồ dạng Cáo): 25% máu tối đa + (số Hỏa Hồ đã tạo trong hiệp)/3, mỗi lớp ≤ 50% máu tối đa, tối đa 2 lớp
    SH_BASE: 0.25, SH_CAP: 0.5, SH_LAYERS: 2, SH_IDLE: 30, SH_DECAY: 0.15, SH_R: 60, SH_DMG: 0.8, SH_CHARM: 50,
    // Cáo hấp thu Hỏa Hồ tích trữ: hệ số dame theo bậc (0 / ≥3 / ≥6 / ≥9)
    ABS_MUL: [1, 1.3, 1.5, 1.75], ABS_WARN: 10, ABS_OUT: 6, FZ_R: 42, FZ_T: 150,
    // Phạm vi quất theo số Hỏa Hồ hấp thu: +ABS_RP mỗi ngọn, +ABS_R6 ở mốc ≥6, +ABS_R9 ở mốc ≥9, trần ABS_RMAX
    ABS_RP: 0.06, ABS_R6: 0.08, ABS_R9: 0.10, ABS_RMAX: 1.9, ABS_FX: 26,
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
// Hệ số Phá Mê: ×1.4 · Evo 1/2 ×1.45 · Full ×1.65 · Nộ Cửu Vĩ Mê Hồn Trận ×2
function hlyCharmMult(p, ult) { return ult ? 2 : (hlyFull(p) ? 1.65 : ((hlyE1(p) || hlyE2(p)) ? 1.45 : 1.4)); }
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
    for (let i = 0; i < n && room > 0; i++, room--, p.hlyMade = (p.hlyMade || 0) + 1) p.hlyFires.push({ a: +(((p.hlyTick || 0) * 0.37 + i * 2.1) % 6.283).toFixed(3), rg: 0, rr: 0, t: 0, st: 0, x: 0, y: 0, k: 0, nx: 0 });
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
    if (++p.hlyAutoT >= (hlyE2(p) ? HL.AUTO_E2 : HL.AUTO)) { p.hlyAutoT = 0; hlySummon(p, hlyFireMax(p), true); hlyText(p, hlyIsFox(p) ? '🔥 TÍCH HỎA HỒ' : '🔥 HỒ HỎA', HL_C.violet, 9); }
    // đợt phóng 3s (dạng Cáo: lửa KHÔNG tự bay mà được tích trữ cho đòn quất đuôi)
    const vol = hlyFireMax(p), fox = hlyIsFox(p);
    let orbit0 = 0;
    for (const f of fs) if (f.st === 0 && !f.k) orbit0++;
    if (orbit0 > 0 && !fox) p.hlyVolT++; else p.hlyVolT = 0;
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
    if (hlyIsFox(p)) hlyAddShield(p); // dạng Cáo: HỎA KHIÊN thay cho gọi lửa
    else hlySummon(p, hlyFireMax(p), true); // cộng dồn vào lửa đang có
    if (hlyE2(p)) {
        const x0 = hlyCx(p), x1 = hlyClampX(x0 + dir * HL.DASH_T * HL.DASH_V);
        bodyEffects.push(new HoLyTrail(p, Math.min(x0, x1), Math.max(x0, x1)));
    }
    hlyText(p, hlyIsFox(p) ? '💨 PHI HỒ · HỎA KHIÊN' : '💨 PHI HỒ', HL_C.violet, 12);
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
        // HẤP THU: đòn quất đuôi nuốt toàn bộ Hỏa Hồ đang tích trữ -> cường hoá theo số lửa (≥3 / ≥6 / ≥9)
        let abs = 0;
        const pts = []; // vị trí (tương đối tâm xe) các ngọn bị hút — chỉ để vẽ hiệu ứng hấp thu
        if (!ult) {
            for (const f of p.hlyFires || []) if (f.st === 0) { abs++; const [fx, fy] = hlyFirePos(p, f); pts.push(Math.round(fx - hlyCx(p)), Math.round(fy - hlyCy(p))); }
            if (abs) p.hlyFires = p.hlyFires.filter(f => f.st !== 0);
        }
        const tier = abs >= 9 ? 3 : (abs >= 6 ? 2 : (abs >= 3 ? 1 : 0));
        const r = Math.round((ult ? 70 : (pow ? HL.W_R_POW : HL.W_R)) * hlyAbsRange(abs));
        p.hlyAct = { k: 'whip', t: 0, x: Math.round(hlyClampX(hlyCx(p))), x0: Math.round(hlyCx(p)), y0: p.y, ty: hlyFrontY(p, e), sy: Math.round(hlyCy(e)), r, pow: pow ? 1 : 0, ult: ult ? 1 : 0,
            warn: ult ? 14 : (tier >= 1 ? HL.ABS_WARN : HL.W_WARN), o: tier >= 1 ? HL.ABS_OUT : HL.W_OUT, abs, tier };
        if (abs >= 3) hlyText(p, `🔥×${abs} HẤP THU${tier >= 3 ? ' · LIỆT HỎA' : (tier >= 2 ? ' · MIỄN ĐẠN' : '')}`, tier >= 3 ? '#fde047' : (tier >= 2 ? HL_C.rose : HL_C.violet), 11 + tier, 12);
        if (abs && typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'hlyAbsorb', HL.ABS_FX, { n: abs, tier, pts });
        if (abs) hlyAbsorbSfx(tier);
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

// Hệ số bán kính quất đuôi theo số Hỏa Hồ hấp thu (tăng theo từng ngọn, mốc 6 / 9 cộng thêm)
function hlyAbsRange(n) {
    if (!(n > 0)) return 1;
    return Math.min(HL.ABS_RMAX, 1 + HL.ABS_RP * n + (n >= 6 ? HL.ABS_R6 : 0) + (n >= 9 ? HL.ABS_R9 : 0));
}
// Âm thanh hấp thu: hợp âm lên cao dần theo bậc (chỉ âm thanh — Sim khử trùng khi mô phỏng lại)
function hlyAbsorbSfx(tier) {
    if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted || typeof soundSystem.playTone !== 'function') return;
    const f0 = [392, 440, 523, 659][tier] || 392;
    soundSystem.playTone(f0, 'triangle', 0.22, 0.12, 0.01);
    soundSystem.playTone(f0 * 1.5, 'sine', 0.3 + tier * 0.06, 0.08 + tier * 0.02, 0.01);
    if (tier >= 2) soundSystem.playTone(f0 * 2, 'sine', 0.42, 0.07, 0.01);
}
// Âm thanh quất đuôi cường hoá: tiếng vút + nổ trầm (bậc cao thêm ngân)
function hlyWhipSfx(tier) {
    hlySfx('playExplosion');
    if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted || typeof soundSystem.playTone !== 'function') return;
    soundSystem.playTone(140 - tier * 15, 'sawtooth', 0.22 + tier * 0.05, 0.16, 0.01);
    if (tier >= 2) soundSystem.playTone(880, 'triangle', 0.35, 0.08, 0.01);
    if (tier >= 3) soundSystem.playTone(1175, 'sine', 0.5, 0.07, 0.01);
}

// Cáo quất đuôi (cả Tuyệt Kỹ Thiên Hồ): cảnh báo -> lướt lên -> quất vòng -> lùi về
function hlyWhipStrike(p, e, a) {
    const tier = a.tier || 0;
    const D = p.damage * (a.pow ? 2 : HL.W_DMG) * HL.ABS_MUL[tier];
    if (hlyCircleHit(e, a.x, a.sy, a.r)) {
        const land = hlyDeal(p, e, D, a.pow ? hlyPowCharm(p) : HL.CH_WHIP, { isPiercing: true }, a.ult ? 'ult' : (a.pow ? 'pow' : 'hit'));
        if (a.pow && e.hp > 0) e.kbX = Math.max(-5, Math.min(5, (a.x - hlyCx(e)) * 0.18)); // kéo nhẹ vào tâm vòng
        if (land && tier >= 1) hlyBurn(e);
    }
    if (tier >= 3) bodyEffects.push(new HoLyFireZone(p, a.x, a.sy));
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, a.r, D * 0.8, 'blade');
    if (typeof EvoBodyKit !== 'undefined') {
        if (tier >= 1) EvoBodyKit.fx(p, 'hlyWhipX', 34 + tier * 6, { x: a.x, y: a.sy, r: a.r, pow: a.pow, ult: a.ult, dir: hlyDir(p), tier, n: a.abs || 0 });
        else EvoBodyKit.fx(p, 'hlyWhip', a.pow || a.ult ? 28 : 20, { x: a.x, y: a.sy, r: a.r, pow: a.pow, ult: a.ult, dir: hlyDir(p) });
    }
    spawnSparkParticles(a.x, a.sy, tier >= 3 ? '#fde047' : (tier >= 2 ? HL_C.rose : HL_C.violet), (a.pow ? 18 : 10) + tier * 6);
    if (tier >= 1) spawnSparkParticles(a.x, a.sy, HL_C.blue, 6 + tier * 3);
    triggerScreenShake((a.pow || a.ult ? 6 : 3) + tier * 1.5, 8 + tier * 2);
    if (tier >= 1) hlyWhipSfx(tier); else hlySfx(a.pow || a.ult ? 'playExplosion' : 'playShoot');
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
    if (a.k === 'lunge') { hlyLungeTick(p, e, a); return; }
    if (a.k === 'whip') {
        const W = a.warn, O = a.o || HL.W_OUT, H = HL.W_HOLD, B = HL.W_BACK;
        if (a.tier >= 2) hlyBlockBullets(p); // MIỄN ĐẠN trong lúc đòn diễn ra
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

// ---------- Chặn đạn địch sắp chạm xe (Miễn Đạn của đòn quất đuôi hấp thu ≥6) ----------
function hlyBlockBullets(p) {
    const e = hlyEnemy(p);
    if (!e || !e.bullets) return;
    for (let i = e.bullets.length - 1; i >= 0; i--) {
        const b = e.bullets[i];
        if (!b || typeof b.vy !== 'number') continue;
        const bx = b.x + (b.vx || 0) * 0.5, by = b.y + b.vy * 0.5;
        if (bx + (b.w || 6) < p.x - 8 || bx > p.x + p.w + 8 || by + (b.h || 6) < p.y - 10 || by > p.y + p.h + 10) continue;
        e.bullets.splice(i, 1);
        p.hlyBlkFx = 10; // loé khiên chặn đạn (chỉ để vẽ, số thuần)
        spawnSparkParticles(b.x + (b.w || 6) / 2, b.y + (b.h || 6) / 2, HL_C.violet, 5);
    }
}

// ---------- HÚT HỒN (dạng Người): địch đứng trước mặt trong dải hẹp -> Mê Hồn tăng dần ----------
function hlySuckW(p) { return hlyE2(p) ? HL.SUCK_W_E2 : HL.SUCK_W; }
function hlySuckOn(p) { return !hlyIsFox(p) && p.hp > 0 && !(p.empT > 0); }
function hlySuckTick(p) {
    const e = hlyEnemy(p);
    p.hlySuckIn = 0;
    if (!hlySuckOn(p) || !e || !(e.hp > 0) || gameState.phase !== 'playing') return;
    if (Math.abs(hlyCx(e) - hlyCx(p)) > hlySuckW(p)) return;
    p.hlySuckIn = 1;
    if (e.hlyImm > 0 || e.hlyLeadT > 0) return;
    const fx = e.hlyCharmFx || 0;
    hlyAddCharm(p, e, HL.SUCK / 60);
    if (e.hlyCharm < 100) e.hlyCharmFx = fx; // không nháy tim mỗi tick
}

// ---------- HỎA KHIÊN (Phi Hồ dạng Cáo) ----------
// Mảng số thuần: p.hlySh = lượng khiên từng lớp (phần tử cuối = lớp ngoài), p.hlyShM = lượng ban đầu (để tính tốc độ phai)
function hlyShieldAmt(p) { return Math.min(p.maxHp * HL.SH_CAP, p.maxHp * HL.SH_BASE + (p.hlyMade || 0) / 3); }
function hlyShieldTotal(p) { let v = 0; for (const x of p.hlySh || []) v += x; return v; }
function hlyAddShield(p) {
    if (!p.hlySh) { p.hlySh = []; p.hlyShM = []; }
    const v = +hlyShieldAmt(p).toFixed(3);
    if (p.hlySh.length >= HL.SH_LAYERS) { p.hlySh[p.hlySh.length - 1] = v; p.hlyShM[p.hlyShM.length - 1] = v; } // đủ 2 lớp: làm mới lớp ngoài
    else { p.hlySh.push(v); p.hlyShM.push(v); }
    p.hlyShIdle = 0; p.hlyShFx = 24;
    hlyText(p, `🛡 HỎA KHIÊN ×${p.hlySh.length} (+${v.toFixed(1)})`, HL_C.blue, 11, 14);
}
// Khiên hấp thu sát thương -> phần còn lại
function hlyShieldAbsorb(p, amt) {
    p.hlyShIdle = 0; p.hlyShHit = 10;
    while (amt > 1e-6 && p.hlySh.length) {
        const i = p.hlySh.length - 1, v = p.hlySh[i];
        if (amt < v) { p.hlySh[i] = +(v - amt).toFixed(4); amt = 0; }
        else { amt -= v; p.hlySh.pop(); p.hlyShM.pop(); hlyShieldBreak(p); }
    }
    return amt;
}
// Khiên VỠ (bị đánh hết): NỔ vùng nhỏ quanh Hồ Ly + địch +50% Mê Hồn
function hlyShieldBreak(p) {
    const e = hlyEnemy(p), cx = hlyCx(p), cy = hlyCy(p);
    p.hlyShBoom = 26;
    explosions.push(new Explosion(cx, cy, HL.SH_R, 'rgba(129,140,248,', 0, p));
    spawnSparkParticles(cx, cy, HL_C.violet, 16);
    spawnSparkParticles(cx, cy, HL_C.blue, 10);
    if (e && e.hp > 0) {
        if (Math.hypot(hlyCx(e) - cx, hlyCy(e) - cy) <= HL.SH_R + e.w * 0.4) e.takeDamage(p.damage * HL.SH_DMG, p, { isPiercing: true });
        if (e.hp > 0) hlyAddCharm(p, e, HL.SH_CHARM);
    }
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, cx, cy, HL.SH_R, p.damage * HL.SH_DMG, 'fire');
    hlyText(p, '💥 HỎA KHIÊN VỠ! +50% MÊ HỒN', HL_C.rose, 12, 24);
    triggerScreenShake(5, 10);
    hlySfx('playExplosion');
}
function hlyShieldTick(p) {
    if (p.hlyShFx > 0) p.hlyShFx--;
    if (p.hlyShHit > 0) p.hlyShHit--;
    if (p.hlyShBoom > 0) p.hlyShBoom--;
    if (!p.hlySh || !p.hlySh.length) return;
    if (++p.hlyShIdle < HL.SH_IDLE) return;
    // 0.5s không nhận sát thương -> mỗi lớp phai 15%/s (theo lượng ban đầu)
    for (let i = p.hlySh.length - 1; i >= 0; i--) {
        p.hlySh[i] = +(p.hlySh[i] - p.hlyShM[i] * HL.SH_DECAY / 60).toFixed(4);
        if (p.hlySh[i] <= 0) { p.hlySh.splice(i, 1); p.hlyShM.splice(i, 1); }
    }
}

// ---------- VÙNG LỬA (quất đuôi hấp thu ≥9 Hỏa Hồ) ----------
class HoLyFireZone {
    constructor(owner, x, y) {
        this.team = owner.id; this.x = Math.round(x); this.y = Math.round(y); this.r = HL.FZ_R; this.t = 0; this.life = HL.FZ_T; this.active = true;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
        if (++this.t >= this.life || !o || gameState.phase !== 'playing') { this.active = false; return; }
        if (this.t % 30 === 0 && e && e.hp > 0 && hlyCircleHit(e, this.x, this.y, this.r)) {
            hlyDeal(o, e, o.damage * 0.18, 4, { isDot: true }, 'fx');
            hlyBurn(e);
        }
        if (this.t % 30 === 0 && typeof hitWorldObjects === 'function') hitWorldObjects(o, this.x, this.y, this.r, o.damage * 0.18, 'fire');
    }
    draw() { if (typeof hlyDrawFireZone === 'function') hlyDrawFireZone(this); }
}

// ---------- SÓNG MÊ HỒN (Skill dạng Người): sóng rộng xuyên vật thể bay về làn địch ----------
const HL_WAVE = { W: 80, W_14: 104, V: 7, DMG: 0.6, SOUL_HP: 2, SOUL_T: 360, SOUL_CH: 20 };
class HoLyWave {
    constructor(owner, hw) {
        this.team = owner.id; this.x = Math.round(hlyCx(owner)); this.hw = hw;
        this.y = Math.round(owner.id === 1 ? owner.y - 6 : owner.y + owner.h + 6); this.vy = hlyDir(owner) * HL_WAVE.V;
        this.t = 0; this.hit = 0; this.active = true;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
        if (!o || !e || gameState.phase !== 'playing') { this.active = false; return; }
        this.t++;
        const y0 = this.y;
        this.y += this.vy; // xuyên vật thể: không dừng ở chướng ngại / vật triệu hồi
        const ey = hlyCy(e);
        if (!this.hit && e.hp > 0 && (y0 - ey) * (this.y - ey) <= 0 && Math.abs(hlyCx(e) - this.x) <= this.hw + e.w / 2) {
            this.hit = 1;
            if (hlyDeal(o, e, o.damage * HL_WAVE.DMG, 10, { isPiercing: true }, 'fx')) hlyRage(o, 4);
            hlySoulLink(o, e);
        }
        if (this.y < -30 || this.y > canvas.height + 30) this.active = false;
    }
    draw() { if (typeof hlyDrawWave === 'function') hlyDrawWave(this); }
}
// Trúng Sóng Mê Hồn: tạo TÀN HỒN DẪN gần làn địch (lệch ngang, trước mặt địch) — địch phải bắn phá nó
function hlySoulLink(o, e) {
    for (const f of bodyEffects) if (f instanceof HoLySoul && f.active && f.team === o.id) f.active = false; // chỉ 1 Tàn Hồn Dẫn
    const ex = hlyCx(e), side = ex < canvas.width / 2 ? 1 : -1;
    const x = Math.max(16, Math.min(canvas.width - 16, ex + side * 52));
    const y = hlyCy(e) + hlyDir(e) * 72; // phía trước mặt địch (về giữa sân)
    bodyEffects.push(new HoLySoul(o, Math.round(x), Math.round(y)));
    addFloatingText(ex, e.y + (e.id === 1 ? -18 : e.h + 24), '👻 TÀN HỒN DẪN!', HL_C.rose, 13);
    spawnSparkParticles(ex, hlyCy(e), HL_C.petal, 12);
}
// TÀN HỒN DẪN: vật có máu (2), địch bắn trúng thì mất máu; còn tồn tại -> Mê Hồn địch +20%/s (tối đa 6s)
class HoLySoul {
    constructor(owner, x, y) {
        this.team = owner.id; this.w = 20; this.h = 20; this.x = x - 10; this.y = y - 10;
        this.hp = HL_WAVE.SOUL_HP; this.maxHp = HL_WAVE.SOUL_HP; this.t = 0; this.life = HL_WAVE.SOUL_T; this.hitFx = 0; this.active = true;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
        if (!o || !e || e.hp <= 0 || gameState.phase !== 'playing' || ++this.t >= this.life) { this.active = false; return; }
        if (this.hitFx > 0) this.hitFx--;
        // trúng đạn địch
        if (e.bullets) for (let j = e.bullets.length - 1; j >= 0; j--) {
            const b = e.bullets[j];
            if (!b || b.x >= this.x + this.w || b.x + (b.w || 6) <= this.x || b.y >= this.y + this.h || b.y + (b.h || 6) <= this.y) continue;
            this.hp -= Math.max(0.25, Number(b.dmg) || 1); this.hitFx = 8;
            if (!b.isPiercing) e.bullets.splice(j, 1);
            spawnSparkParticles(this.x + 10, this.y + 10, HL_C.petal, 5);
            if (this.hp <= 0) break;
        }
        if (this.hp <= 0) {
            this.active = false;
            explosions.push(new Explosion(this.x + 10, this.y + 10, 30, 'rgba(244,114,182,', 0, null));
            addFloatingText(this.x + 10, this.y - 6, 'PHÁ TÀN HỒN!', '#e2e8f0', 11);
            return;
        }
        hlyAddCharm(o, e, HL_WAVE.SOUL_CH / 60);
        if (e.hlyCharm < 100 && (e.hlyCharmFx || 0) > 0 && this.t % 20) e.hlyCharmFx = Math.min(e.hlyCharmFx, 11);
    }
    draw() { if (typeof hlyDrawSoul === 'function') hlyDrawSoul(this); }
}

// ---------- ĐẠI HỎA CẦU (Skill dạng Cáo): lao lên phía trước, phóng quả cầu lửa lớn về vòng cảnh báo ----------
const HL_ORB = { R: 72, R_14: 86, DMG: 2.2, V: 7.5, CH: 30, LUNGE: 44 };
class HoLyOrb {
    constructor(owner, tx, ty, r) {
        this.team = owner.id; this.x = Math.round(hlyCx(owner)); this.y = Math.round(owner.id === 1 ? owner.y - 10 : owner.y + owner.h + 10);
        this.tx = Math.round(tx); this.ty = Math.round(ty); this.r = r; this.t = 0; this.boom = 0; this.active = true;
        const L = Math.hypot(this.tx - this.x, this.ty - this.y) || 1;
        this.n = Math.max(20, Math.round(L / HL_ORB.V)); this.sx = this.x; this.sy = this.y;
    }
    update() {
        if (!this.active) return;
        const o = this.team === 1 ? p1 : p2, e = o && hlyEnemy(o);
        if (!o || gameState.phase !== 'playing') { this.active = false; return; }
        this.t++;
        if (this.boom) { if (++this.boom > 22) this.active = false; return; }
        const k = Math.min(1, this.t / this.n);
        this.x = Math.round(this.sx + (this.tx - this.sx) * k); this.y = Math.round(this.sy + (this.ty - this.sy) * k);
        if (k < 1) return;
        this.boom = 1;
        if (e && hlyCircleHit(e, this.tx, this.ty, this.r)) {
            if (hlyDeal(o, e, o.damage * HL_ORB.DMG, HL_ORB.CH, { isPiercing: true }, 'fx')) { hlyBurn(e); hlyRage(o, 4); }
        }
        if (typeof hitWorldObjects === 'function') hitWorldObjects(o, this.tx, this.ty, this.r, o.damage * 1.5, 'fire');
        explosions.push(new Explosion(this.tx, this.ty, this.r, 'rgba(167,139,250,', 0, o));
        explosions.push(new Explosion(this.tx, this.ty, this.r * 0.55, 'rgba(244,114,182,', 0, o));
        spawnSparkParticles(this.tx, this.ty, HL_C.violet, 24);
        spawnSparkParticles(this.tx, this.ty, HL_C.rose, 14);
        triggerScreenShake(10, 16);
        hlySfx('playExplosion');
    }
    draw() { if (typeof hlyDrawOrb === 'function') hlyDrawOrb(this); }
}
// Cáo lao lên phía trước (~44px) rồi phóng Đại Hỏa Cầu, lùi về làn
function hlyLungeTick(p, e, a) {
    const O = 7, H = 8, B = 10;
    if (a.t <= O) {
        const k = 1 - Math.pow(1 - a.t / O, 2);
        p.y = a.y0 + (a.ty - a.y0) * k;
        if (a.t === O) {
            bodyEffects.push(new HoLyOrb(p, a.tx, a.tyy, a.r));
            hlyText(p, '☄ ĐẠI HỎA CẦU', HL_C.rose, 13, 10);
            spawnSparkParticles(hlyCx(p), hlyCy(p), HL_C.rose, 14);
            triggerScreenShake(4, 8);
            hlySfx('playShoot');
        }
        return;
    }
    if (a.t <= O + H) return;
    const k = Math.min(1, (a.t - O - H) / B);
    p.y = a.ty + (a.y0 - a.ty) * k;
    if (k >= 1) { p.y = a.y0; p.hlyAct = null; }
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

// ---------- Bóng cáo (Skill dạng Cáo cũ "Hồ Ảnh Tam Bộ" — không còn dùng, giữ lớp cho tương thích online) ----------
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
        this.hlyMade = 0; this.hlySh = []; this.hlyShM = []; this.hlyShIdle = 0; this.hlyShFx = 0; this.hlyShHit = 0; this.hlyShBoom = 0; this.hlySuckIn = 0; this.hlyBlkFx = 0;
        hlySummon(this, hlyFireMax(this));
        // Mê Hồn trên người địch (cả mình — trường hợp gương Hồ Ly vs Hồ Ly)
        [this, hlyEnemy(this)].forEach(v => { if (v) { v.hlyCharm = 0; v.hlyCharmIdle = 0; v.hlyImm = 0; v.hlyLeadT = 0; v.hlyCharmFx = 0; v.hlyLand = 0; v.hlyBurnT = 0; } });
    },
    update(inp) {
        const p = this, t = ++p.hlyTick;
        if (p.hlyMuzzle > 0) p.hlyMuzzle--;
        if (p.hlyGap > 0) p.hlyGap--;
        if (p.hlyFormFx > 0) p.hlyFormFx--;
        if (p.hlyBlkFx > 0) p.hlyBlkFx--;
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
        hlyShieldTick(p);
        hlySuckTick(p);
        // Dạng Cáo: cứ 2s TÍCH TRỮ thêm 1 Hỏa Hồ quay quanh xe (1+3: 1.5s) — không tự bay ra
        if (hlyIsFox(p) && !p.hlyAct) {
            const every = hlyCombo(p, '1+3') ? 90 : HL.FOX_AUTO;
            if (++p.hlyFoxAutoT >= every) { p.hlyFoxAutoT = 0; hlySummon(p, 1, true); }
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
        // HỎA KHIÊN của Hồ Ly (dạng Cáo) hấp thu trước; st chuẩn / môi trường / lúc đang bất tử bỏ qua khiên
        if (this.weapon === 'ho_ly' && this.hlySh && this.hlySh.length && amount > 0 && this.hp > 0) {
            const o = options || {};
            const dodge = !o.unavoidable && ((this.invincibleTimer > 0 && !o.ignoreInvincible) || this.hlyInvT > 0 || this.hlyDashT > 0);
            if (!o.trueDmg && !o.isEnvironmental && !dodge) {
                amount = hlyShieldAbsorb(this, amount);
                if (!(amount > 1e-6)) return 0;
            }
        }
        const src = attacker && (attacker instanceof Player ? attacker : (attacker.owner instanceof Player ? attacker.owner : null));
        const mine = src && src !== this && src.weapon === 'ho_ly';
        const hp0 = this.hp, sh0 = this.shield || 0;
        const r = origTD.call(this, amount, attacker, options);
        if (mine) this.hlyLand = (this.hp < hp0 || (this.shield || 0) < sh0) ? 1 : 0;
        return r;
    };
})();
