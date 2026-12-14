// ==========================================
// RÚT KIẾM RA! (ninja) — Cơ Động · Đối Đầu — cyber-ninja lục neon & bạc
// ------------------------------------------
// NHẤP: ném chuỗi 3 PHI TIÊU liên tiếp (cách nhau 5 tick), mỗi phi tiêu 0.32 dame (theo dame xe /0.9).
// RÚT KIẾM (giữ Bắn 0.5s, khi đã hồi): vào TẬP TRUNG 2s (Evo 1: 4s); chém đạn / phản đòn làm mới về đủ thời lượng, tốc +25%, vẫn chạy được:
//   • Đạn bay tới: CHÉM ĐÔI viên đạn (huỷ) — vẫn Tập Trung, chỉ nhận 25% sát thương viên đó (Evo 1: 10%, Full: 0%).
//   • Cận chiến (kẻ tấn công ở gần): PHẢN lại toàn bộ đòn về kẻ tấn công, mình nhận 50%, vẫn Tập Trung.
//   • Laser / hitscan / đòn tầm xa không phải đạn: ném BOM KHÓI dịch chuyển ngang né hẳn, thoát Tập Trung.
//   • Nhấp Bắn khi Tập Trung: thoát & LAO LÊN chém 1 nhát mạnh (1.2 dame (Evo 1: 1.5)) rồi về làn (bất tử khi lao).
//   Hồi 10s (Evo 2: 9s) tính từ khi kết thúc. Giữ khi chưa hồi = chỉ ném phi tiêu (nhấn là ném ngay).
// Evo 1 ẢNH BỘ: nhận 10% khi chém đạn, chuỗi 4 phi tiêu, Tập Trung 4s (thay vì 2s).
// Evo 2 TÂM KIẾM: hồi 9s, mỗi viên đạn chém đôi −0.33s hồi lần sau (tối đa −4s), nhát chém lao XUYÊN qua địch (rộng hơn, xuyên khiên).
//   FULL EVO: miễn sát thương khi chém đạn trong Tập Trung.
// Evo 3 TẬT PHONG TRẢM: nhát chém lao làm địch < 30% máu -> hồi Rút Kiếm ngay; phi tiêu thứ 3 bay xiên & nảy tường.
// Evo 4 (2 nhánh, js/characters/ninja/evo.js): A Chấp Đạo Bất Cương / Nộ NHẤT KIẾM · B Thế Thân Thuật / Nộ BÁCH ẢNH PHI TIÊU.
// Mọi trạng thái: số / chuỗi / object thuần trên người chơi, hoặc thực thể dữ liệu thuần (NET_CLASSES).
// ==========================================
const NJA = {
    HOLD: 30, FOCUS: 120, FOCUS_E1: 240, CD: 600, CD_E2: 540, CUT: 20, CUT_MAX: 240,
    GAP: 5, SHUR: 0.32 / 0.9, SPD: 1.32, SLASH: 1.35, SLASH_E: 1.7, SLASH_W: 30, SLASH_W_E2: 42,
    RES: 0.25, RES_E1: 0.10, MELEE: 0.5, FSPD: 1.25,
    D_OUT: 7, D_HIT: 6, D_BACK: 9, INV: 10, EXEC: 0.3,
    // Chấp Đạo (Evo 4A)
    CDO_T: 360, CDO_W: 54, CDO_DMG: 1.25, CDO_3: 2.4, QI_CD: 40, QI_DMG: 0.85,
};
const NJA_C = { neon: '#39ff88', lime: '#a3ff5c', mint: '#b9ffd9', deep: '#0a3d24', silver: '#dfe6ee', steel: '#8b98a8', ink: '#0b1310', smoke: '#9aa5a0' };

function njaEnemy(p) { return p.id === 1 ? p2 : p1; }
function njaDir(p) { return p.id === 1 ? -1 : 1; }
function njaCx(p) { return p.x + p.w / 2; }
function njaCy(p) { return p.y + p.h / 2; }
function njaE1(p) { return p.hasUpgrade('evo_nja_1'); }
function njaE2(p) { return p.hasUpgrade('evo_nja_2'); }
function njaFull(p) { return njaE1(p) && njaE2(p) && typeof hasFullEvo === 'function' && hasFullEvo(p, 'ninja'); }
function njaHas(p, slot) { return typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34 && typeof ownedEvos === 'function' && ownedEvos(p).some(e => e.evoSlot === slot); }
function njaBr4(p, id) { return njaHas(p, 4) && typeof evoBranch === 'function' && evoBranch(p, 4) === id; }
function njaCombo(p, key) { return typeof EvoBodyKit !== 'undefined' && EvoBodyKit.combo(p, key); }
function njaSfx(n) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && typeof soundSystem[n] === 'function') soundSystem[n](); }
function njaText(p, s, c, sz, dy) { addFloatingText(njaCx(p), p.y + (p.id === 1 ? -14 - (dy || 0) : p.h + 18 + (dy || 0)), s, c, sz || 12); }
function njaFx(p, kind, life, data) { if (typeof EvoBodyKit !== 'undefined') return EvoBodyKit.fx(p, kind, life, data || {}); return null; }
function njaRage(p, n) { if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'custom', n); }
function njaAlive(e) { return !!e && e.hp > 0; }
function njaClampX(p, x) { return Math.max(0, Math.min(canvas.width - p.w, x)); }
function njaFocusDur(p) { return njaE1(p) ? NJA.FOCUS_E1 : NJA.FOCUS; }
function njaCdBase(p) { return njaE2(p) ? NJA.CD_E2 : NJA.CD; }
// Chém đạn / phản đòn thành công -> làm mới Tập Trung về đủ thời lượng
function njaRefresh(p) { if (p.njaFocus > 0) { p.njaFocus = njaFocusDur(p); p.njaFocusMax = p.njaFocus; } }
function njaVolleyN(p) { return njaE1(p) ? 4 : 3; }
// Đang Tập Trung (kể cả Nộ NHẤT KIẾM luôn Tập Trung)
function njaFocused(p) { return p.njaFocus > 0 || p.njaUltA > 0; }
function njaGuard(p) { return njaFocused(p) && p.hp > 0 && !(p.freezeTimer > 0) && !(p.stunTimer > 0) && !(p.empT > 0); }
function njaResidual(p) { return njaFull(p) ? 0 : (njaE1(p) ? NJA.RES_E1 : NJA.RES); }
// Toạ độ y (góc trên) khi lao tới trước mặt địch / xuyên ra sau lưng địch
function njaFrontY(p, e, through) {
    if (through) return p.id === 1 ? Math.max(0, e.y - p.h - 4) : Math.min(canvas.height - p.h, e.y + e.h + 4);
    return p.id === 1 ? e.y + e.h + 2 : e.y - p.h - 2;
}

// ---------- PHI TIÊU ----------
function njaThrow(p, now) {
    if (p.ammo < 1 || p.hp <= 0) return false;
    p.ammo--; p.lastShot = now;
    p.njaQ = (p.njaQ || 0) + njaVolleyN(p);
    if (!(p.njaQT > 0)) { p.njaQT = 0; njaVolleyTick(p); }
    return true;
}
// Sinh 1 phi tiêu (i = thứ tự trong chuỗi). opt: { x, dmgMul, vx, big }
function njaShuriken(p, i, opt) {
    const o = opt || {}, d = njaDir(p), cx = o.x !== undefined ? o.x : njaCx(p) + [0, -4, 4, 0][i % 4];
    const sp = C.bulletSpeed * NJA.SPD;
    let vx = o.vx || 0, vy = d * sp, bounce = 0;
    if (o.vx === undefined && i === 2 && njaHas(p, 3)) { // Evo 3: phi tiêu thứ 3 bay xiên & nảy tường
        p.njaSide = -(p.njaSide || 1);
        const e = njaEnemy(p);
        const side = e && Math.abs(njaCx(e) - cx) > 30 ? Math.sign(njaCx(e) - cx) : p.njaSide;
        vx = side * sp * 0.5; vy = d * sp * 0.87; bounce = njaCombo(p, '1+3') ? 2 : 1;
    }
    const s = o.big ? 14 : 9;
    return spawnBullet(p, {
        x: cx - s / 2, y: d < 0 ? p.y - s - 2 : p.y + p.h + 2, w: s, h: s, vx, vy,
        dmg: p.damage * NJA.SHUR * (o.dmgMul || 1), hook: 'ninja', njaK: 'shur', njaBounce: bounce, njaSpin: (i * 1.3) % 6.28,
    });
}
function njaVolleyTick(p) {
    if (!(p.njaQ > 0)) { p.njaQT = 0; return; }
    if (--p.njaQT > 0) return;
    const i = p.njaQn || 0;
    njaShuriken(p, i);
    // Nộ BÁCH ẢNH: 2 phân thân ném cùng
    if (p.njaUltB > 0) njaClonePos(p).forEach(x => njaShuriken(p, i, { x, dmgMul: 0.5, vx: 0 }));
    p.njaQn = i + 1; p.njaQ--; p.njaMuzzle = 6;
    p.njaQT = p.njaQ > 0 ? NJA.GAP : 0;
    if (!(p.njaQ > 0)) p.njaQn = 0;
    njaSfx('playShoot');
}
function njaClonePos(p) {
    const cx = njaCx(p), W = canvas.width;
    return [-46, 46].map(o => Math.max(10, Math.min(W - 10, cx + o)));
}

// ---------- RÚT KIẾM / TẬP TRUNG ----------
function njaCanDraw(p) { return !(p.njaCd > 0) && !(p.empT > 0) && p.hp > 0; }
function njaDraw(p) {
    p.njaFocus = njaFocusDur(p); p.njaFocusMax = p.njaFocus; p.njaCut = 0;
    p.njaHoldT = 0; p.njaHoldUsed = 0; p.njaDrawFx = 18;
    njaText(p, '⚔ RÚT KIẾM · TẬP TRUNG', NJA_C.neon, 12);
    njaFx(p, 'njaDraw', 22, {});
    spawnSparkParticles(njaCx(p), njaCy(p), NJA_C.neon, 10);
    njaSfx('playPowerup');
}
// Kết thúc Tập Trung -> bắt đầu hồi chiêu (đã trừ phần giảm hồi do chém đạn — Evo 2)
function njaEndFocus(p) {
    if (!(p.njaFocus > 0)) return;
    p.njaFocus = 0;
    const cut = Math.min(NJA.CUT_MAX, p.njaCut || 0);
    p.njaCdMax = njaCdBase(p);
    p.njaCd = Math.max(30, p.njaCdMax - cut);
    p.njaCut = 0;
}

// ---------- CHÉM ĐẠN ----------
function njaChopBullet(p, enemy, b, idx) {
    const ult = p.njaUltA > 0;
    enemy.bullets.splice(idx, 1);
    const bx = b.x + (b.w || 6) / 2, by = b.y + (b.h || 6) / 2;
    const ang = +(Math.atan2(b.vy || 0, b.vx || 0) + Math.PI / 2 + (((p.njaChopN = (p.njaChopN || 0) + 1) % 2) ? 0.5 : -0.5)).toFixed(3);
    njaFx(p, 'njaChop', 16, { x: Math.round(bx), y: Math.round(by), ang, big: ult ? 1 : 0 });
    p.njaGuardFx = 10;
    spawnSparkParticles(bx, by, NJA_C.neon, 5);
    njaSfx('playHit');
    if (ult) { // NHẤT KIẾM: gửi trả viên đạn x3 dame
        const e = njaEnemy(p), d = njaDir(p);
        let vx = 0, vy = d * C.bulletSpeed * 1.8;
        if (njaAlive(e)) { const a = aimVelocity(bx, by, e, C.bulletSpeed * 1.8, true); vx = a.vx; vy = a.vy; if (Math.sign(vy) !== d) vy = d * Math.abs(vy || 3); }
        spawnBullet(p, { x: bx - 6, y: by - 6, w: 12, h: 12, vx, vy, dmg: Math.min(2.4, Math.max(0.3, (b.dmg || 0.5) * 3)), hook: 'ninja', njaK: 'ref', isPiercing: true });
        njaRage(p, 0);
        return;
    }
    njaRefresh(p);
    if (njaE2(p)) p.njaCut = Math.min(NJA.CUT_MAX, (p.njaCut || 0) + NJA.CUT);
    p.njaChops = (p.njaChops || 0) + 1;
    njaRage(p, 4);
    const res = njaResidual(p) * (b.dmg || 0);
    if (res > 0.01) p.takeDamage(res, enemy, { njaPass: true });
}
// Quét đạn địch sắp chạm (rộng hơn thân 6px, vươn trước 14px)
function njaScanBullets(p) {
    const enemy = njaEnemy(p);
    if (!enemy || !enemy.bullets || !enemy.bullets.length) return;
    const d = njaDir(p), bx = p.x - 6, bw = p.w + 12, by = d < 0 ? p.y - 16 : p.y - 2, bh = p.h + 18;
    const pcx = njaCx(p), pcy = njaCy(p);
    for (let i = enemy.bullets.length - 1; i >= 0; i--) {
        if (!njaGuard(p)) return;
        const b = enemy.bullets[i];
        if (!b || b.isStormPhantom || b.isStormShadow || !(b.dmg > 0)) continue;
        if (b.hitIds && b.hitIds.includes && b.hitIds.includes(p)) continue;
        const vx = b.vx || 0, vy = b.vy || 0, w = b.w || 6, h = b.h || 6;
        const x0 = Math.min(b.x, b.x + vx), y0 = Math.min(b.y, b.y + vy);
        const x1 = Math.max(b.x, b.x + vx) + w, y1 = Math.max(b.y, b.y + vy) + h;
        if (!rectIntersect(x0, y0, x1 - x0, y1 - y0, bx, by, bw, bh)) continue;
        const toward = (pcx - (b.x + w / 2)) * vx + (pcy - (b.y + h / 2)) * vy;
        if (toward < 0 && !rectIntersect(b.x, b.y, w, h, p.x, p.y, p.w, p.h)) continue;
        njaChopBullet(p, enemy, b, i);
    }
}

// ---------- BOM KHÓI: dịch chuyển ngang né tia ----------
function njaSmokeDodge(p, colX, colW) {
    if ((typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0) return false;
    const cx = njaCx(p), W = canvas.width, gap = (colW || 16) / 2 + p.w / 2 + 34;
    let dir = cx < colX ? -1 : 1;
    let nx = colX + dir * gap;
    if (nx < p.w / 2 + 2 || nx > W - p.w / 2 - 2) { dir = -dir; nx = colX + dir * gap; }
    const ox = Math.round(cx), oy = Math.round(njaCy(p));
    p.x = njaClampX(p, nx - p.w / 2);
    p.njaInv = Math.max(p.njaInv || 0, 14);
    njaFx(p, 'njaSmoke', 40, { x: ox, y: oy, x2: Math.round(njaCx(p)), seed: 1 + (p.njaTk || 0) % 97 });
    njaText(p, '💨 BOM KHÓI!', NJA_C.mint, 12, 10);
    njaSfx('playDash');
    return true;
}

// Cảnh báo tia (HitscanWarning) của địch sắp bắn trúng cột mình -> ném bom khói né trước (thoát Tập Trung)
function njaScanWarnings(p) {
    if (p.njaUltA > 0 || typeof HitscanWarning === 'undefined') return;
    const e = njaEnemy(p), cx = njaCx(p);
    for (const w of bodyEffects) {
        if (!(w instanceof HitscanWarning) || !w.active || !(w.delay > 0) || w.delay > 2) continue;
        const o = w.owner;
        if (!o || (o !== e && o.owner !== e)) continue;
        if (Math.abs(w.x - cx) > (w.width || 16) / 2 + p.w / 2) continue;
        if (njaSmokeDodge(p, w.x, w.width || 16)) njaEndFocus(p);
        return;
    }
}

// ---------- LAO CHÉM ----------
// kind: 'focus' (nhát chém Tập Trung) · 'cdo' (Chấp Đạo chém rộng) · 'cdo3' (Chấp Đạo đòn 3 chém nhanh) · 'ult' (Nhất Kiếm)
function njaStartSlash(p, kind) {
    const e = njaEnemy(p);
    if (!njaAlive(e) || p.njaAct) return false;
    if ((typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0) return false;
    const through = njaE2(p) || kind === 'ult';
    const fast = kind === 'cdo3';
    const sc = p.damage / 0.9;
    let dmg = (njaE1(p) ? NJA.SLASH_E : NJA.SLASH) * p.damage, w = njaE2(p) ? NJA.SLASH_W_E2 : NJA.SLASH_W;
    if (kind === 'cdo') { dmg = NJA.CDO_DMG * p.damage; w = NJA.CDO_W; }
    if (kind === 'cdo3') { dmg = NJA.CDO_3 * p.damage; w = NJA.CDO_W; }
    if (kind === 'ult') { dmg = 1.6 * sc; w = NJA.SLASH_W_E2; }
    if (p.njaEmp > 0) { dmg *= 1.5; w += 10; p.njaEmp = 0; }
    p.njaAct = { k: kind, t: 0, x: Math.round(njaCx(p)), y0: p.y, ty: Math.round(njaFrontY(p, e, through)), sy: Math.round(njaCy(e)),
        dmg: +dmg.toFixed(3), w, out: fast ? 3 : NJA.D_OUT, hit: fast ? 4 : NJA.D_HIT, back: fast ? 7 : NJA.D_BACK, thr: through ? 1 : 0, done: 0 };
    p.njaInv = Math.max(p.njaInv || 0, p.njaAct.out + p.njaAct.hit + 4);
    njaSfx('playDash');
    return true;
}
function njaActTick(p) {
    const a = p.njaAct;
    if (!a) return;
    a.t++;
    if (a.t <= a.out) {
        const k = 1 - Math.pow(1 - a.t / a.out, 2);
        p.y = a.y0 + (a.ty - a.y0) * k;
        if (a.t === a.out) njaSlashStrike(p, a);
        return;
    }
    if (a.t <= a.out + a.hit) return;
    const k = Math.min(1, (a.t - a.out - a.hit) / a.back);
    p.y = a.ty + (a.y0 - a.ty) * k;
    if (k >= 1) { p.y = a.y0; p.njaAct = null; }
}
function njaSlashStrike(p, a) {
    const e = njaEnemy(p);
    const big = a.k === 'cdo3' || a.k === 'ult' || a.k === 'focus';
    njaFx(p, 'njaSlash', a.k === 'cdo' ? 20 : 24, { x: a.x, y: a.sy, w: a.w, k: a.k, thr: a.thr, dir: njaDir(p), big: big ? 1 : 0 });
    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, a.x, a.sy, a.w + 6, a.dmg * 0.6, 'explosion');
    if (njaAlive(e) && Math.abs(njaCx(e) - a.x) <= a.w + e.w / 2 && Math.abs(njaCy(e) - a.sy) < 60) {
        e.takeDamage(a.dmg, p, { isPiercing: true, njaSlash: true, bypassShield: !!a.thr });
        a.done = 1;
        njaRage(p, a.k === 'cdo' ? 4 : 7);
        spawnSparkParticles(njaCx(e), njaCy(e), NJA_C.neon, big ? 18 : 10);
        spawnSparkParticles(njaCx(e), njaCy(e), '#ffffff', 6);
        triggerScreenShake(big ? 7 : 4, big ? 10 : 6);
        // Evo 3 TẬT PHONG TRẢM: địch dưới 30% (1+3: 35%) -> hồi Rút Kiếm ngay
        const ex = njaCombo(p, '2+3') ? 0.35 : NJA.EXEC;
        if (njaHas(p, 3) && njaAlive(e) && e.hp < e.maxHp * ex && (a.k === 'focus' || a.k === 'cdo3')) {
            p.njaCd = 0; p.njaCut = 0;
            njaText(p, '🌪 TẬT PHONG TRẢM · KIẾM HỒI!', NJA_C.lime, 12, 14);
        }
    }
    njaSfx('playExplosion');
}
// Nhấp khi Tập Trung: thoát & lao chém
function njaFocusSlash(p) {
    if (p.njaUltA > 0) { njaStartSlash(p, 'ult'); return; }
    if (!njaStartSlash(p, 'focus')) return;
    njaEndFocus(p);
    njaText(p, '⚔ NHẤT TRẢM!', NJA_C.neon, 13);
}

// ---------- CHẤP ĐẠO (Evo 4A) ----------
function njaCdoAttack(p, now) {
    if (p.ammo < 1 || p.njaAct) return;
    const third = ((p.njaCdoN || 0) + 1) % 3 === 0;
    if (!njaStartSlash(p, third ? 'cdo3' : 'cdo')) return;
    p.ammo--; p.lastShot = now;
    p.njaCdoN = (p.njaCdoN || 0) + 1;
    if (third) njaText(p, '⚡ TAM TRẢM · TẬT!', NJA_C.lime, 12, 10);
}
// Kiếm khí (bấm Skill khi Chấp Đạo; Nộ Nhất Kiếm: kiếm khí mạnh xuyên)
function njaQi(p, size, dmgMul, off) {
    const d = njaDir(p), w = size === 2 ? 74 : (size === 1 ? 46 : 30), h = size === 2 ? 20 : 14;
    const cx = njaCx(p) + (off || 0);
    return spawnBullet(p, {
        x: cx - w / 2, y: d < 0 ? p.y - h - 2 : p.y + p.h + 2, w, h, vx: 0, vy: d * C.bulletSpeed * (size === 2 ? 1.7 : 2.1),
        dmg: p.damage * dmgMul, isPiercing: true, hook: 'ninja', njaK: 'qi', njaSz: size,
    });
}
function njaCdoSkill(p) {
    if (p.njaQiCd > 0) return;
    p.njaQiCd = NJA.QI_CD;
    const third = ((p.njaCdoN || 0) + 1) % 3 === 0;
    p.njaCdoN = (p.njaCdoN || 0) + 1;
    if (third) { // chém 3 lần: 2 kiếm khí nhỏ + 1 kiếm khí lớn ở cuối
        p.njaQiSeq = 1; p.njaQiSeqT = 0;
        njaText(p, '🌙 TAM KIẾM KHÍ!', NJA_C.lime, 12, 10);
    } else {
        njaQi(p, 1, NJA.QI_DMG, 0);
        njaFx(p, 'njaArc', 14, { dir: njaDir(p) });
    }
    njaSfx('playShoot');
}
function njaQiSeqTick(p) {
    if (!(p.njaQiSeq > 0)) return;
    const t = p.njaQiSeqT++;
    if (t === 0) { njaQi(p, 0, 0.5, -10); njaFx(p, 'njaArc', 12, { dir: njaDir(p) }); }
    else if (t === 8) { njaQi(p, 0, 0.5, 10); njaFx(p, 'njaArc', 12, { dir: njaDir(p), flip: 1 }); }
    else if (t === 18) { njaQi(p, 2, 1.5, 0); njaFx(p, 'njaArc', 18, { dir: njaDir(p), big: 1 }); triggerScreenShake(4, 8); p.njaQiSeq = 0; }
}

// ---------- THẾ THÂN (Evo 4B): khúc gỗ hút 1 đòn rồi nổ ----------
class NjaLog {
    constructor(owner) {
        this.team = owner.id; this.w = 20; this.h = 20;
        this.x = Math.round(owner.x + owner.w / 2 - 10); this.y = Math.round(owner.y + owner.h / 2 - 10);
        this.t = 0; this.life = 300; this.boom = 0; this.active = true;
    }
    owner() { return this.team === 1 ? p1 : p2; }
    update() {
        this.t++;
        if (this.boom > 0) { if (++this.boom > 26) this.active = false; return; }
        const o = this.owner(), e = o === p1 ? p2 : p1;
        if (e && e.bullets) for (let i = e.bullets.length - 1; i >= 0; i--) {
            const b = e.bullets[i];
            if (!b || !(b.dmg > 0) || !rectIntersect(b.x, b.y, b.w || 6, b.h || 6, this.x - 4, this.y - 4, this.w + 8, this.h + 8)) continue;
            e.bullets.splice(i, 1);
            this.explode(o, e);
            return;
        }
        if (this.t >= this.life) { this.boom = 1; }
    }
    explode(o, e) {
        this.boom = 1;
        const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
        explosions.push(new Explosion(cx, cy, 40, 'rgba(57, 255, 136,', 0, o));
        spawnSparkParticles(cx, cy, '#c08a52', 12);
        if (o && o.hp > 0 && njaAlive(e)) {
            const d = o.id === 1 ? -1 : 1;
            for (let k = 0; k < 4; k++) {
                const a = aimVelocity(cx, cy, e, C.bulletSpeed * 1.4, true);
                const sp = (k - 1.5) * 0.9;
                spawnBullet(o, { x: cx - 5, y: cy - 5 + d * 10, w: 10, h: 10, vx: a.vx + sp, vy: a.vy, dmg: o.damage * 0.3, hook: 'ninja', njaK: 'shur', njaSpin: k });
            }
        }
        if (o) addFloatingText(cx, cy - 16, '🪵 THẾ THÂN NỔ!', '#fbbf24', 11);
        njaSfx('playExplosion');
    }
    draw() { if (typeof njaDrawLog === 'function') njaDrawLog(this); }
}

// ---------- NỘ: rồng năng lượng (Diệt Long Trảm) & phi tiêu khổng lồ (Bách Ảnh) ----------
class NjaDragon {
    constructor(owner, i, tx, ty, dmg) {
        this.team = owner.id; this.i = i;
        this.sx = Math.round(owner.x + owner.w / 2); this.sy = Math.round(owner.y + owner.h / 2);
        this.x = this.sx; this.y = this.sy; this.tx = Math.round(tx); this.ty = Math.round(ty);
        this.t = 0; this.dur = 54; this.delay = i * 10; this.dmg = dmg; this.hit = 0; this.trail = []; this.active = true;
    }
    update() {
        if (this.delay > 0) { this.delay--; return; }
        this.t++;
        const k = Math.min(1, this.t / this.dur), side = this.i ? 1 : -1;
        const e = this.team === 1 ? p2 : p1;
        if (njaAlive(e) && k < 0.7) { this.tx += Math.max(-1.2, Math.min(1.2, njaCx(e) - this.tx)); } // bám nhẹ
        const bend = Math.sin(k * Math.PI) * 90 * side, wig = Math.sin(this.t * 0.35 + this.i * 2) * 10 * (1 - k);
        const x = this.sx + (this.tx - this.sx) * k + bend + wig, y = this.sy + (this.ty - this.sy) * (k * k * (3 - 2 * k));
        this.x = +x.toFixed(2); this.y = +y.toFixed(2);
        this.trail.unshift(Math.round(this.x), Math.round(this.y));
        if (this.trail.length > 28) this.trail.length = 28;
        if (k >= 1 && !this.hit) {
            this.hit = 1;
            const o = this.team === 1 ? p1 : p2;
            if (njaAlive(e) && Math.hypot(njaCx(e) - this.x, njaCy(e) - this.y) < 50 && o) {
                if (typeof EvoA !== 'undefined' && o.evoPilot) EvoA.hit(o, e, this.dmg, 0, { isPiercing: true, isAoE: true });
                else e.takeDamage(this.dmg, o, { isPiercing: true });
            }
            explosions.push(new Explosion(this.x, this.y, 64, 'rgba(57, 255, 136,', 0, o));
            spawnSparkParticles(this.x, this.y, NJA_C.neon, 22);
            triggerScreenShake(9, 14);
            njaSfx('playExplosion');
        }
        if (this.hit && ++this.hit > 18) this.active = false;
    }
    draw() { if (typeof njaDrawDragon === 'function') njaDrawDragon(this); }
}
class NjaGiant {
    constructor(owner, dmg) {
        const e = owner.id === 1 ? p2 : p1;
        this.team = owner.id; this.y = Math.round(e ? e.y + e.h / 2 : canvas.height / 2);
        const fromLeft = !e || njaCx(e) > canvas.width / 2;
        this.dirx = fromLeft ? 1 : -1; this.x = fromLeft ? -40 : canvas.width + 40;
        this.t = 0; this.warn = 30; this.dmg = dmg; this.hit = 0; this.r = 30; this.active = true;
    }
    update() {
        this.t++;
        if (this.t <= this.warn) return;
        this.x += this.dirx * 7.5;
        const e = this.team === 1 ? p2 : p1, o = this.team === 1 ? p1 : p2;
        if (!this.hit && njaAlive(e) && Math.abs(njaCx(e) - this.x) < this.r + e.w / 2 && Math.abs(njaCy(e) - this.y) < this.r + e.h / 2) {
            this.hit = 1;
            if (typeof EvoA !== 'undefined' && o && o.evoPilot) EvoA.hit(o, e, this.dmg, 0, { isPiercing: true });
            else if (o) e.takeDamage(this.dmg, o, { isPiercing: true });
            spawnSparkParticles(njaCx(e), njaCy(e), NJA_C.neon, 20);
            triggerScreenShake(8, 12);
            njaSfx('playExplosion');
        }
        if (typeof hitWorldObjects === 'function' && o && this.t % 6 === 0) hitWorldObjects(o, this.x, this.y, this.r, 0.6, 'explosion');
        if (this.x < -60 || this.x > canvas.width + 60) this.active = false;
    }
    draw() { if (typeof njaDrawGiant === 'function') njaDrawGiant(this); }
}

// ---------- HOOK CHÍNH ----------
CharHooks.register('ninja', {
    setup() {
        const p = this;
        p.njaTk = 0; p.njaPrevS = false; p.njaHoldT = 0; p.njaHoldUsed = 0;
        p.njaQ = 0; p.njaQT = 0; p.njaQn = 0; p.njaSide = 1; p.njaMuzzle = 0;
        p.njaFocus = 0; p.njaFocusMax = 1; p.njaCd = 0; p.njaCdMax = njaCdBase(p); p.njaCut = 0;
        p.njaAct = null; p.njaInv = 0; p.njaGuardFx = 0; p.njaDrawFx = 0; p.njaChopN = 0; p.njaChops = 0; p.njaRefT = 0;
        p.njaEmp = 0; p.njaKPrev = false; p.njaCdo = 0; p.njaCdoN = 0; p.njaQiCd = 0; p.njaQiSeq = 0; p.njaQiSeqT = 0;
        p.njaUltA = 0; p.njaUltB = 0; p.njaVanish = 0; p.njaFanGap = 0; p.njaEndK = 0;
    },
    update() {
        const p = this;
        p.njaTk++;
        ['njaMuzzle', 'njaInv', 'njaGuardFx', 'njaDrawFx', 'njaRefT', 'njaQiCd', 'njaVanish', 'njaFanGap'].forEach(k => { if (p[k] > 0) p[k]--; });
        njaVolleyTick(p);
        njaQiSeqTick(p);
        if (p.njaFocus > 0) {
            if (p.empT > 0) njaEndFocus(p);
            else if (--p.njaFocus <= 0) { p.njaFocus = 1; njaEndFocus(p); }
        } else if (p.njaCd > 0) p.njaCd--;
        if (p.njaCdo > 0) p.njaCdo--;
        if (njaGuard(p)) { njaScanBullets(p); if (njaGuard(p)) njaScanWarnings(p); }
        njaActTick(p);
    },
    speed(v) {
        if (this.njaAct) return 0;
        return njaFocused(this) || this.njaCdo > 0 ? v * NJA.FSPD : v;
    },
    shoot(inp, now) {
        const p = this;
        if (p.silenceTimer > 0 || p.idolCharmT > 0) { p.njaPrevS = !!inp.s; p.njaHoldT = 0; p.njaHoldUsed = 0; return true; }
        const s = !!inp.s, press = s && !p.njaPrevS, rel = !s && p.njaPrevS;
        p.njaPrevS = s;
        if (p.njaAct) { p.njaHoldT = 0; return true; }
        if (p.njaUltB > 0) { // BÁCH ẢNH: mỗi nhấp tung quạt phi tiêu (không tốn đạn) + 2 phân thân ném cùng
            if (press && !(p.njaFanGap > 0) && typeof njaFan === 'function') njaFan(p);
            return true;
        }
        if (njaFocused(p)) { if (press) njaFocusSlash(p); p.njaHoldT = 0; p.njaHoldUsed = 0; return true; }
        if (p.njaCdo > 0) { if (press) njaCdoAttack(p, now); p.njaHoldT = 0; return true; }
        if (!njaCanDraw(p)) { // Rút Kiếm chưa hồi: nhấn là ném ngay
            if (press) njaThrow(p, now);
            p.njaHoldT = 0; p.njaHoldUsed = 0;
            return true;
        }
        if (s) {
            p.njaHoldT++;
            if (p.njaHoldT >= NJA.HOLD && !p.njaHoldUsed) { p.njaHoldUsed = 1; njaDraw(p); }
            return true;
        }
        if (rel) {
            const used = p.njaHoldUsed;
            p.njaHoldT = 0; p.njaHoldUsed = 0;
            if (!used) njaThrow(p, now);
        }
        return true;
    },
    beforeDamage(amount, attacker, options) {
        const p = this, o = options || {};
        if (o.njaPass || o.isEnvironmental || o.isDot || !(amount > 0)) return false;
        if (p.njaInv > 0 || p.njaAct) return true;                      // đang lao chém / vừa dịch chuyển: bất tử
        const src = attacker instanceof Player ? attacker : (attacker && attacker.owner instanceof Player ? attacker.owner : null);
        if (p.njaVanish > 0 && o.gearBullet) return true;               // Thế Thân: tàng hình -> đạn lướt qua
        if (!njaGuard(p) || !src || src === p) return false;
        const ult = p.njaUltA > 0;
        // 1) Đạn lọt qua vùng quét
        if (o.gearBullet) {
            const b = o.gearBullet, e = njaEnemy(p);
            njaFx(p, 'njaChop', 16, { x: Math.round(b.x + (b.w || 6) / 2), y: Math.round(b.y + (b.h || 6) / 2), ang: 0.6, big: ult ? 1 : 0 });
            if (ult) return true;
            njaRefresh(p);
            if (njaE2(p)) p.njaCut = Math.min(NJA.CUT_MAX, (p.njaCut || 0) + NJA.CUT);
            njaRage(p, 4);
            const res = njaResidual(p) * amount;
            if (res > 0.01) p.takeDamage(res, e || src, { njaPass: true });
            return true;
        }
        const hs = typeof WH_HS_REC !== 'undefined' && WH_HS_REC;
        const near = Math.abs(njaCy(src) - njaCy(p)) < 90;
        // 2) Cận chiến: phản đòn
        if (near && !hs) {
            if (!(p.njaRefT > 0)) {
                p.njaRefT = 10; njaRefresh(p);
                src.takeDamage(amount * (ult ? 1.5 : 1), p, { njaPass: true, isPiercing: true });
                njaFx(p, 'njaParry', 22, { x: Math.round((njaCx(src) + njaCx(p)) / 2), y: Math.round((njaCy(src) + njaCy(p)) / 2), big: ult ? 1 : 0 });
                njaText(p, ult ? '⚔ NHẤT KIẾM · PHẢN!' : '⚔ PHẢN ĐÒN!', NJA_C.neon, 13);
                njaRage(p, 8);
                if (ult && typeof njaUltMelee === 'function') njaUltMelee(p, src);
                triggerScreenShake(4, 8); njaSfx('playShieldBreak');
            }
            if (!ult) p.takeDamage(amount * NJA.MELEE, src, { njaPass: true });
            return true;
        }
        // 3) Laser / hitscan / đòn tầm xa không phải đạn
        if (ult) {
            if (typeof njaUltLaser === 'function') njaUltLaser(p, src, amount);
            return true;
        }
        if (njaSmokeDodge(p, njaCx(src), 18)) { njaEndFocus(p); return true; }
        return false;
    },
});

BulletHooks.register('ninja', {
    hit(b, attacker, victim) {
        if (!attacker || !(victim instanceof Player)) return;
        if (b.njaK === 'shur') njaRage(attacker, 1.5);
        else if (b.njaK === 'qi') njaRage(attacker, 3);
    },
    edge(b) {
        if (b.njaBounce > 0 && (b.x <= 0 || b.x >= canvas.width) && b.y > 0 && b.y < canvas.height) {
            b.vx = -b.vx; b.njaBounce--;
            b.x = b.x <= 0 ? 1 : canvas.width - (b.w || 6) - 1;
            spawnSparkParticles(b.x + (b.w || 6) / 2, b.y + (b.h || 6) / 2, NJA_C.lime, 4);
            return 'keep';
        }
    },
    draw(b) { if (typeof njaDrawBullet === 'function') njaDrawBullet(b); },
});
