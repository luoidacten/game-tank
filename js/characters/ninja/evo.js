// ==========================================
// RÚT KIẾM RA! (ninja) — Evo 4 hai nhánh (EVO_BRANCHES.ninja, js/data/evolutions.js; chọn qua js/game/evo-branch.js)
// ------------------------------------------
// 4A CHẤP ĐẠO BẤT CƯƠNG — Skill (CD 12s): vào CHẤP ĐẠO 6s: nhấp Bắn = lao CHÉM RỘNG (±54px, 1.25× dame, tốn 1 đạn);
//    bấm Skill lần nữa = KIẾM KHÍ xuyên (0.85× dame, giãn 0.67s). Lần dùng thứ 3 (bất kể là gì): đòn thường -> CHÉM NHANH
//    (lao cực nhanh, 2.4× dame) · Skill -> 3 nhát: 2 kiếm khí nhỏ + 1 kiếm khí lớn (1.5×).
//    Nộ NHẤT KIẾM (6s): luôn Tập Trung; chém đạn -> GỬI TRẢ ×3 dame; cận chiến -> địch choáng khựng, lướt qua với
//    trăm nhát chém; laser -> phản tia về kẻ bắn + cường hoá nhát chém kế; Skill = kiếm khí lớn xuyên.
//    Kết thúc: DIỆT LONG TRẢM — nhảy lên, 2 con rồng năng lượng lục neon lao vào địch.
// 4B ẢNH PHÂN THÂN — Skill THẾ THÂN THUẬT (CD 12s): bom khói, lướt ngang, tàng hình 1.5s (đạn lướt qua),
//    để lại KHÚC GỖ hút 1 viên đạn rồi nổ tung 4 phi tiêu về địch.
//    Nộ BÁCH ẢNH PHI TIÊU (6s): 2 phân thân ném cùng bạn, nhấp Bắn = QUẠT 5 phi tiêu (không tốn đạn);
//    kết thúc: PHI TIÊU KHỔNG LỒ xoay cắt ngang làn địch.
// Mọi sát thương Nộ trong ngân sách 60% máu tối đa địch (EvoA.budget / cap).
// ==========================================
const NJA_ULT_T = 360;

// ---------- Nộ NHẤT KIẾM: phản ứng cường hoá ----------
function njaUltMelee(p, src) {
    const sc = p.damage / 0.9;
    if (src.weapon !== 'juggernaut') src.freezeTimer = Math.max(src.freezeTimer || 0, 40);
    else njaText(src, 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11);
    const side = njaCx(p) < njaCx(src) ? 1 : -1;
    p.x = njaClampX(p, njaCx(src) + side * (src.w / 2 + p.w / 2 + 8) - p.w / 2);
    p.njaInv = Math.max(p.njaInv || 0, 20);
    njaFx(p, 'njaThousand', 40, { x: Math.round(njaCx(src)), y: Math.round(njaCy(src)), seed: 1 + (p.njaTk || 0) % 89 });
    if (typeof EvoA !== 'undefined') EvoA.hit(p, src, 0.8 * sc, 0, { isPiercing: true, njaPass: true });
}
function njaUltLaser(p, src, amount) {
    if (p.njaRefT > 0) return;
    p.njaRefT = 12;
    src.takeDamage(Math.min(2, amount * 1.5), p, { njaPass: true, isPiercing: true });
    njaFx(p, 'njaBeamRef', 24, { x: Math.round(njaCx(p)), y: Math.round(njaCy(p)), x2: Math.round(njaCx(src)), y2: Math.round(njaCy(src)) });
    p.njaEmp = 1;
    njaText(p, '⚡ PHẢN TIA · KIẾM CƯỜNG HOÁ', NJA_C.lime, 12, 10);
    triggerScreenShake(5, 8); njaSfx('playLaser');
}
function njaUltAEnd(p) {
    const e = njaEnemy(p), sc = p.damage / 0.9;
    p.njaLeap = 40;
    njaText(p, '🐉 DIỆT LONG TRẢM!', NJA_C.neon, 15, 14);
    if (njaAlive(e)) for (let i = 0; i < 2; i++) bodyEffects.push(new NjaDragon(p, i, njaCx(e), njaCy(e), 1.2 * sc));
    njaFx(p, 'njaRoar', 60, { seed: 1 + (p.njaTk || 0) % 83 });
    triggerScreenShake(6, 12); njaSfx('playPowerup');
}
// ---------- Nộ BÁCH ẢNH ----------
function njaFan(p) {
    p.njaFanGap = 12;
    const d = njaDir(p), sp = C.bulletSpeed * NJA.SPD;
    [-0.36, -0.18, 0, 0.18, 0.36].forEach((a, i) => njaShuriken(p, i, { vx: Math.sin(a) * sp, dmgMul: 0.8 }));
    njaClonePos(p).forEach(x => [-0.15, 0, 0.15].forEach((a, i) => njaShuriken(p, i, { x, vx: Math.sin(a) * sp, dmgMul: 0.45 })));
    p.njaMuzzle = 6;
    njaFx(p, 'njaArc', 10, { dir: d, fan: 1 });
    njaSfx('playShoot');
}
function njaUltBEnd(p) {
    bodyEffects.push(new NjaGiant(p, 1.6 * p.damage / 0.9));
    njaText(p, '✴ PHI TIÊU KHỔNG LỒ!', NJA_C.neon, 15, 14);
    triggerScreenShake(5, 10); njaSfx('playPowerup');
}
// ---------- Thế Thân Thuật ----------
function njaSubstitute(p) {
    const e = njaEnemy(p), W = canvas.width, cx = njaCx(p);
    bodyEffects.push(new NjaLog(p));
    let dir = e && njaCx(e) > cx ? -1 : 1;
    // né viên đạn gần nhất đang lao tới
    const th = e && (e.bullets || []).find(b => Math.sign(b.vy || 0) === -njaDir(p) && Math.abs(b.x + (b.w || 6) / 2 - cx) < 40 && Math.abs(b.y - njaCy(p)) < 200);
    if (th) dir = th.x + (th.w || 6) / 2 < cx ? 1 : -1;
    if ((dir < 0 && cx < 90) || (dir > 0 && cx > W - 90)) dir = -dir;
    const ox = Math.round(cx), oy = Math.round(njaCy(p));
    if (!((typeof groundedBlock === 'function' && groundedBlock(p)) || p.rootTimer > 0)) p.x = njaClampX(p, p.x + dir * 80);
    p.njaVanish = 90;
    njaFx(p, 'njaSmoke', 44, { x: ox, y: oy, x2: Math.round(njaCx(p)), seed: 1 + (p.njaTk || 0) % 91, big: 1 });
    njaText(p, '🪵 THẾ THÂN THUẬT!', NJA_C.mint, 13, 10);
    njaSfx('playDash');
}

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    K.register('ninja', {
        balance: { '1+3': {}, '1+4': {}, '2+3': {}, '2+4': {}, '3+4': {}, '1+2+3+4': {} },
        setup(p) { p.njaUltA = 0; p.njaUltB = 0; p.njaLeap = 0; p.njaKPrev = false; p.njaCloneT = 0; },
        update(p, inp) {
            const k = !!inp.k, kp = k && !p.njaKPrev;
            p.njaKPrev = k;
            if (p.njaLeap > 0) p.njaLeap--;
            // Bấm Skill khi đang Chấp Đạo / Nộ Nhất Kiếm (EvoSystem không gọi skill() khi Skill đang hồi / Nộ đang chạy)
            if (kp && !((p.rageUnits || 0) >= 10000 && !(p.ultActiveTicks > 0))) {
                if (p.njaUltA > 0) {
                    if (!(p.njaQiCd > 0)) { p.njaQiCd = 30; njaQi(p, 2, 1.3, 0); K.fx(p, 'njaArc', 16, { dir: njaDir(p), big: 1 }); triggerScreenShake(4, 6); njaSfx('playShoot'); }
                } else if (p.njaCdo > 0) njaCdoSkill(p);
            }
            if (p.njaUltA > 0 && --p.njaUltA === 0) njaUltAEnd(p);
            if (p.njaUltB > 0) {
                if (++p.njaCloneT % 40 === 0) njaClonePos(p).forEach((x, i) => njaShuriken(p, i, { x, vx: 0, dmgMul: 0.45 }));
                if (--p.njaUltB === 0) njaUltBEnd(p);
            }
        },
        skill(p) {
            if (njaBr4(p, 'b')) { njaSubstitute(p); return; }
            if (p.njaCdo > 0) return false;
            p.njaCdo = NJA.CDO_T; p.njaCdoN = 0; p.njaQiCd = 0;
            njaText(p, '🗡 CHẤP ĐẠO BẤT CƯƠNG', NJA_C.neon, 13, 10);
            K.fx(p, 'njaDraw', 24, { gold: 1 });
            spawnSparkParticles(njaCx(p), njaCy(p), NJA_C.lime, 14);
            njaSfx('playPowerup');
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!njaAlive(e)) return false;
            EvoA.budget(p, 0.6);
            if (njaBr4(p, 'b')) {
                EvoA.cap(p, NJA_ULT_T + 110);
                p.njaUltB = NJA_ULT_T; p.njaCloneT = 0; p.njaCdo = 0;
                njaText(p, '✴ BÁCH ẢNH PHI TIÊU', NJA_C.neon, 14, 10);
            } else {
                EvoA.cap(p, NJA_ULT_T + 110);
                p.njaUltA = NJA_ULT_T; p.njaFocus = 0; p.njaCdo = 0;
                njaText(p, '⚔ NHẤT KIẾM · KATANA', NJA_C.neon, 14, 10);
            }
            K.fx(p, 'njaUltOpen', 50, { seed: 1 + (p.njaTk || 0) % 79, b: njaBr4(p, 'b') ? 1 : 0 });
            triggerScreenShake(6, 12);
            njaSfx('playPowerup');
        },
        botSkill(p, e) {
            if (njaBr4(p, 'b')) {
                const cx = njaCx(p);
                return (e.bullets || []).some(b => Math.sign(b.vy || 0) === -njaDir(p) && Math.abs(b.x + (b.w || 6) / 2 - cx) < 24 && Math.abs(b.y - njaCy(p)) < 140);
            }
            return !(p.njaCdo > 0) && Math.abs(njaCx(e) - njaCx(p)) < 110;
        },
    });
})();

// ---------- Hiệu ứng (vẽ ở render.js) ----------
(function () {
    const E = EvoBodyKit.effects;
    ['njaChop', 'njaSlash', 'njaSmoke', 'njaDraw', 'njaParry', 'njaArc', 'njaThousand', 'njaBeamRef', 'njaRoar', 'njaUltOpen'].forEach(k => {
        E[k] = { draw(f) { const fn = window[k + 'Draw']; if (typeof fn === 'function') fn(f); } };
    });
})();

if (typeof EvoFx !== 'undefined') EvoFx.theme('ninja', {
    c1: '#39ff88', c2: '#dfe6ee', dark: '#04140c', slogan: 'Rút kiếm ra — một nhát là đủ',
    sfx: [[0, 1400, 'triangle', 0.12, 0.05], [90, 2200, 'sine', 0.2, 0.04], [260, 520, 'sawtooth', 0.35, 0.06], [560, 1760, 'triangle', 0.4, 0.05]],
    icon(g, mode) {
        g.lineWidth = 2;
        if (mode === 'ult') { // rồng cuộn
            g.beginPath(); g.moveTo(-11, 8); g.bezierCurveTo(-12, -6, 0, -2, 0, -8); g.bezierCurveTo(0, -14, 10, -12, 11, -5); g.stroke();
            g.beginPath(); g.arc(10, -6, 2.4, 0, Math.PI * 2); g.fill();
        } else { // katana chéo
            g.beginPath(); g.moveTo(-10, 10); g.lineTo(9, -9); g.stroke();
            g.beginPath(); g.moveTo(-6, 3); g.lineTo(-3, 6); g.stroke();
            g.beginPath(); g.moveTo(9, -9); g.lineTo(11, -11); g.stroke();
        }
    },
});
