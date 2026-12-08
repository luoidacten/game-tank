// ==========================================
// KÍNH HOA THỦY NGUYỆT (kinh_hoa) — Evo 3 / Evo 4 có LỰA CHỌN NHÁNH (EVO_BRANCHES.kinh_hoa, js/data/evolutions.js)
// ------------------------------------------
// Evo 3 A "SẮC HOA NỞ RỘ" (chém lướt, combo.js) / B "TRĂNG MỜ ẢO ẢNH" (bản sao Hoa Kính, logic.js).
// Evo 4 A "KÍNH ẢO ẢNH": Skill gọi 2 ảnh gương 5s (p.khImgT):
//   - Evo 3A: mỗi đòn chém lướt, 2 ảnh cùng lướt chém (KhBlade, 40% dame);
//   - khác: Kính Hoa -> ảnh bắn cùng dạng hoa (40%); đang là bản sao -> ảnh PHẢN CHIẾU mỗi phát của bản sao (28%).
//   Nộ theo Evo 3:
//   - 3A / chưa có Evo 3: KÍNH VẠN HOA · NỞ RỘ — ném kiếm lên trời, biến mất (bất tử, tự chọn chỗ đáp); KÍNH TÂM (máu =
//     1× máu tối đa của bạn, ×2 nếu có Evo 2) ở chỗ cũ; ảo ảnh chém + bắn hoa liên tục. Phá Kính Tâm -> đáp xuống chém
//     (yếu); hết 5s chưa phá -> cảnh báo 0.67s rồi CHÉM TOÀN MAP (trần ≤ 45% máu tối đa địch, tổng Tuyệt Kỹ ≤ 60%).
//   - 3B: KÍNH VẠN HOA · KÍNH PHẢN CHIẾU — đường hầm gương 2s (nhiều ảnh kẻ địch bắn), rồi SAO CHÉP NỘ của địch:
//     hoá bản sao địch (kèm Evo 3/4 địch) và gọi hook ultimate của body địch với bạn là người dùng; hết Nộ -> về dạng cũ.
//     Địch không có Nộ / body bị loại trừ (KH_ULT_EXCLUDE) -> dùng Nở Rộ.
// Evo 4 B "MẶT NƯỚC PHẢN CHIẾU · CHUYỂN": bản sao vĩnh viễn; Skill (CD 6s) chuyển dạng. Nộ theo Evo 3:
//   - 3A: MỘNG ẢO KÍNH HOA · KHAI — khoá dạng Kính Hoa 7s, nhanh hơn; nút Bắn = kiếm khí 3 nhịp (Kính Hoa Trảm dọc,
//     Mãn Nguyệt Hoành ngang rộng, Kính Lực · Viên Trảm lướt lên chém tròn + choáng); ảo ảnh tung đòn ngẫu nhiên của cả
//     2 bộ combo; kết: biến mất, CHÉM LIÊN TỤC vào địch (mỗi nhát có cảnh báo), nhịp càng lúc càng nhanh.
//   - 3B / chưa có Evo 3: MỘNG ẢO KÍNH HOA (Lãnh Địa 8s): +25% dame, −20% nhận; 5 loại KIẾM GƯƠNG rơi (Trăng Khuyết,
//     Thủy Kính, Song Ảnh, Hoa Kính, Mãn Nguyệt), mỗi loại một kiểu chém xuống làn địch / sức mạnh khi nhặt;
//     Skill Chuyển Dạng hồi gấp đôi trong & 2s sau Lãnh Địa (logic.js).
// Hiệu ứng dùng EvoPilotFx (đã có trong NET_CLASSES), kind 'kh*'; dữ liệu thuần.
// ==========================================
const KH_DOM_T = 480, KH_SWORD_WARN = 36, KH_BLOOM_ULT = 380, KH_BLOOM_MAIN = 300, KH_KHAI_MAIN = 420;
const KH_KHAI_FIN = [40, 34, 29, 25, 22, 19, 17, 15, 14, 14];
const KH_SWORD_KINDS = ['nguyet', 'xuyen', 'song', 'hoa', 'man'];
const KH_SWORD_NAME = { nguyet: '🌙 KIẾM TRĂNG KHUYẾT', xuyen: '🗡 KIẾM THỦY KÍNH', song: '🪞 KIẾM SONG ẢNH', hoa: '🌸 KIẾM HOA KÍNH', man: '🌕 KIẾM MÃN NGUYỆT' };
// Body KHÔNG sao chép Nộ được (lỗi khi chạy thử) -> Kính Phản Chiếu dùng Nở Rộ
const KH_ULT_EXCLUDE = [];
// Cấu hình Skill/Nộ theo tổ hợp nhánh (Evo 4 nhánh + Evo 3 nhánh)
const KH_CFG = {
    aa: { name: 'Kính Ảo Ảnh', cooldown: 14, ultimateName: 'KÍNH VẠN HOA · NỞ RỘ', ultimateTicks: KH_BLOOM_ULT, rageTime: 0.8, rageDamage: 6 },
    ab: { name: 'Kính Ảo Ảnh', cooldown: 14, ultimateName: 'KÍNH VẠN HOA · KÍNH PHẢN CHIẾU', ultimateTicks: 150, rageTime: 0.8, rageDamage: 6 },
    ba: { name: 'Chuyển Dạng', cooldown: 6, ultimateName: 'MỘNG ẢO KÍNH HOA · KHAI', ultimateTicks: 660, rageTime: 0.8, rageDamage: 6 },
    bb: { name: 'Chuyển Dạng', cooldown: 6, ultimateName: 'MỘNG ẢO KÍNH HOA', ultimateTicks: KH_DOM_T, rageTime: 0.8, rageDamage: 6 },
};
function khCfgKey(p) {
    const b4 = khBr(p, 4) || 'a', b3 = khBr(p, 3);
    return b4 === 'a' ? (b3 === 'b' ? 'ab' : 'aa') : (b3 === 'a' ? 'ba' : 'bb');
}
function khUltCopyable(e) {
    return !!e && e.hp > 0 && khCanCopyBody(e.weapon) && !KH_ULT_EXCLUDE.includes(e.weapon) && !e.khSave
        && typeof EvoSystem !== 'undefined' && !!EvoSystem.config(e) && CharHooks.has(e, 'ultimate');
}
// Huỷ đòn chém đang dở (về làn) — dùng khi tung Tuyệt Kỹ
function khCancelAct(p) {
    if (p.khAct && p.khAct.y0 !== undefined) p.y = p.khAct.y0;
    p.khAct = null; p.khVanishT = 0;
}
// Sao chép Nộ của địch: hoá bản sao (kèm Evo 3/4 địch) rồi gọi hook ultimate của body địch với p là người dùng
function khUltCopy(p, e) {
    if (!khUltCopyable(e) || typeof KH_RAW_CALL !== 'function') return false;
    const cfg = EvoSystem.config(e);
    try {
        if (p.khSave) khExitCopy(p, 'ult');
        khEnterCopy(p, e, 0, true);
        if (!p.khSave) return false;
        if (KH_RAW_CALL(p, 'ultimateReady', p) === false) { khExitCopy(p, 'ult'); return false; }
        const r = KH_RAW_CALL(p, 'ultimate', p);
        if (r === false) { khExitCopy(p, 'ult'); return false; }
        const n = cfg.ultimateTicks || 180;
        p.khUltCopy = { body: e.weapon, n: n + 60 };
        p.ultActiveTicks = n; p.ultBannerTicks = 84; p.ultBannerName = '🪞 ' + (cfg.ultimateName || 'TUYỆT KỸ');
        khText(p, '🪞 SAO CHÉP NỘ!', KH_WATER, 14, 22);
        return true;
    } catch (err) {
        p.khUltErr = String(err && err.message || err);
        try { if (p.khSave) khExitCopy(p, 'ult'); } catch (e2) { }
        return false;
    }
}
// Nở Rộ (dùng chung cho Kính Phản Chiếu khi không chép được)
function khStartBloomUlt(p) {
    if (p.khSave) khExitCopy(p, 'switch');
    khCancelAct(p);
    bodyEffects.forEach(f => { if (f instanceof KhCore && f.team === p.id) f.active = false; });
    bodyEffects.push(new KhCore(p, Math.max(1, p.maxHp * (khE2(p) ? 2 : 1))));
    p.khVanishT = 3;
    EvoA.budget(p, 0.6);
    EvoA.cap(p, KH_BLOOM_ULT + 10);
    EvoBodyKit.fx(p, 'khBloomUlt', KH_BLOOM_ULT, { ox: khCx(p), oy: p.y + p.h / 2, ph: 0, t1: 0, lx: 0, seed: (p.khTick || 0) % 97 });
    khText(p, '🗡 NÉM KIẾM LÊN TRỜI', KH_MOON, 13, 22);
    triggerScreenShake(4, 8);
}
// Tick bản sao Nộ (gọi từ khTick qua bản bọc dưới)
function khUltCopyTick(p) {
    if (!p.khUltCopy) return;
    if (!p.khSave) { p.khUltCopy = null; return; }
    if (--p.khUltCopy.n <= 0) khExitCopy(p, 'ult');
}

if (typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const W = () => canvas.width;
    const laneY = p => p.y + p.h / 2;

    K.register('kinh_hoa', {
        setup(p) { },
        skill(p) {
            const br = khBr(p, 4) || 'a';
            if (br === 'b') {
                if (p.khLock > 0 || p.hp <= 0 || p.khKhaiT > 0 || p.khAct || p.khUltCopy) return false;
                if (p.khSave) { khExitCopy(p, 'switch'); EvoSystem.gain(p, 'custom', 4); return; }
                const e = khEnemy(p);
                if (!e || e.hp <= 0) return false;
                if (!khCanCopyBody(e.weapon)) { if (p.khCd > 0) return false; khMirrorClash(p, e); return; }
                khEnterCopy(p, e, p.khGlassKeep);
                p.khHoldUsed = 1;
                return;
            }
            if (p.khVanishT > 0) return false;
            p.khImgT = 300;
            const a3 = khBr(p, 3) === 'a';
            khText(p, a3 ? '🪞 KÍNH ẢO ẢNH · SONG TRẢM' : (p.khSave ? '🪞 KÍNH ẢO ẢNH · PHẢN CHIẾU' : '🪞 KÍNH ẢO ẢNH'), KH_SILVER, 13, 22);
            spawnSparkParticles(khImgX(p, -1), laneY(p), KH_SILVER, 10);
            spawnSparkParticles(khImgX(p, 1), laneY(p), KH_SILVER, 10);
            EvoA.sfx('playPowerup');
        },
        ultimate(p) {
            const key = khCfgKey(p), e = khEnemy(p);
            if (key === 'bb') {
                EvoA.budget(p, 0.6);
                p.khDomT = KH_DOM_T; p.khDomAfter = 0;
                K.fx(p, 'khDom', KH_DOM_T, { n: 0, seed: (p.khTick || 0) % 97 });
                triggerScreenShake(4, 10);
                EvoA.sfx('playPowerup');
                return;
            }
            if (key === 'ba') {
                if (p.khSave) khExitCopy(p, 'switch');
                khCancelAct(p);
                EvoA.budget(p, 0.6);
                EvoA.cap(p, 670);
                p.khKhaiT = KH_KHAI_MAIN; p.khKhaiStep = 0; p.khKhaiGap = 0;
                K.fx(p, 'khKhai', 660, { i: 0, ws: -1, wd: 0, wx: 0, wy: 0, seed: (p.khTick || 0) % 97 });
                triggerScreenShake(5, 10);
                EvoA.sfx('playPowerup');
                return;
            }
            if (key === 'ab' && khUltCopyable(e)) {
                EvoA.budget(p, 0.3);
                EvoA.cap(p, 125);
                K.fx(p, 'khMirror', 122, { seed: (p.khTick || 0) % 97, ew: e.weapon });
                triggerScreenShake(3, 8);
                EvoA.sfx('playPowerup');
                return;
            }
            khStartBloomUlt(p);
        },
        bot(p, e, aligned, inp, t) { },
        botSkill(p, e) {
            if ((khBr(p, 4) || 'a') === 'b') return !(p.khLock > 0) && !!e && khCanCopyBody(e.weapon) && e.hp > 0 && !(p.khKhaiT > 0);
            return Math.abs(khCx(p) - khCx(e)) < 90;
        },
    });

    // ---------- NỞ RỘ ----------
    EvoBodyKit.effects.khBloomUlt = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            const finish = () => {
                bodyEffects.forEach(o => { if (o instanceof KhCore && o.team === f.side) o.active = false; });
                if (p) p.khVanishT = 0;
                f.life = 1;
            };
            if (!p || !e || p.hp <= 0 || gameState.phase !== 'playing') { finish(); return; }
            p.ultActiveTicks = Math.max(p.ultActiveTicks || 0, f.life);
            if (f.ph === 0) {
                p.khVanishT = 3;
                const core = bodyEffects.some(o => o instanceof KhCore && o.active && o.team === p.id);
                if (!core && age > 2) {
                    f.ph = 1; f.t1 = age; f.lx = khCx(p);
                    khText(p, '💔 KÍNH TÂM VỠ!', KH_SILVER, 14, 22);
                } else if (age >= KH_BLOOM_MAIN) {
                    f.ph = 2; f.t1 = age;
                    bodyEffects.forEach(o => { if (o instanceof KhCore && o.team === p.id) o.active = false; });
                    triggerScreenShake(3, 30);
                } else {
                    const left = (p.evoPilot && p.evoPilot.budget) || 0;
                    // Ảo ảnh chém (để dành ≥ 30% máu địch cho đòn kết)
                    if (age > 16 && age % 20 === 0 && left > e.maxHp * 0.3) {
                        const st = Math.floor(Math.random() * 3), x = 20 + Math.random() * (W() - 40);
                        bodyEffects.push(new KhBlade(p, { kind: 'ult', chain: [st], dmg: p.damage * 0.6, ult: 1, x, y: laneY(p), side: x < W() / 2 ? 1 : -1, ox: (Math.random() - 0.5) * 50, warn: 24 }));
                    }
                    if (age > 10 && age % 28 === 14 && left > e.maxHp * 0.3) {
                        const x = 20 + Math.random() * (W() - 40), form = Math.floor(Math.random() * 5);
                        const b = khFireForm(p, form, 0.4, x, true);
                        if (b) b.khs = 1;
                        spawnSparkParticles(x, khMuzzle(p), KH_PINK, 4);
                    }
                }
                return;
            }
            if (f.ph === 1) { // đáp xuống chém về chỗ cũ (yếu hơn)
                p.khVanishT = 3;
                if (age - f.t1 >= 30) {
                    p.khVanishT = 0;
                    const ex = khCx(e), sy = e.y + e.h / 2;
                    // đường chém chéo từ chỗ đáp về vị trí cũ: trúng nếu địch gần 1 trong 2 cột
                    if (khZoneHit(e, f.lx, sy, 50, 40) || khZoneHit(e, f.ox, sy, 50, 40)) EvoA.hit(p, e, p.damage * 2.2, 0, { isPiercing: true });
                    if (typeof hitWorldObjects === 'function') hitWorldObjects(p, f.lx, sy, 50, p.damage * 1.5, 'blade');
                    khSlashFx(p, f.lx, sy, 60, true, 0);
                    triggerScreenShake(6, 10);
                    EvoA.sfx('playExplosion');
                    f.ph = 3; f.life = Math.min(f.life, 24);
                }
                return;
            }
            if (f.ph === 2) { // CHÉM TOÀN MAP
                p.khVanishT = 3;
                if (age - f.t1 >= 40) {
                    p.khVanishT = 0;
                    const left = Math.max(0, (p.evoPilot && p.evoPilot.budget) || 0);
                    EvoA.hit(p, e, Math.min(p.damage * 7, e.maxHp * 0.45, left), 0, { isPiercing: true });
                    if (typeof hitWorldObjects === 'function') for (let i = 0; i < 4; i++) hitWorldObjects(p, W() * (0.125 + i * 0.25), e.y + e.h / 2, W() * 0.14, p.damage * 2, 'blade');
                    triggerScreenShake(14, 24);
                    EvoA.sfx('playExplosion');
                    f.ph = 4; f.t1 = age; f.life = Math.min(f.life, 40);
                }
                return;
            }
            if (f.life <= 2) finish();
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2;
            if (!p) return;
            const age = f.maxLife - f.life, H = canvas.height, Wd = W();
            ctx.save();
            if (f.ph === 0) {
                // kiếm bay vút lên trời từ chỗ cũ
                const k = Math.min(1, age / 40), up = p.id === 1 ? -1 : 1;
                ctx.save(); ctx.globalAlpha *= 1 - k * 0.7; ctx.translate(f.ox, f.oy + up * k * 260); ctx.rotate(age * 0.35);
                khDrawMirrorSword(0, 0, 1, 1, false, 'man'); ctx.restore();
                // màn hoa gương nhẹ
                ctx.globalAlpha = 0.12; ctx.fillStyle = KH_PINK;
                for (let i = 0; i < 10; i++) {
                    const x = (EvoA.R(f.seed, i) * Wd + age * (0.5 + EvoA.R(f.seed, i + 30))) % Wd, y = (EvoA.R(f.seed, i + 60) * H + age * 1.2) % H;
                    ctx.save(); ctx.translate(x, y); ctx.rotate(age * 0.05 + i); ctx.globalAlpha = 0.35; khPetal(7, 3, KH_PINK); ctx.restore();
                }
            } else if (f.ph === 1) {
                const e = khEnemy(p), k = Math.min(1, (age - f.t1) / 30), hw = 50 + (e ? e.w / 2 : 14);
                ctx.globalAlpha = 0.2 + 0.4 * k; ctx.fillStyle = '#fb7185';
                ctx.fillRect(f.lx - hw, 0, hw * 2, H);
                ctx.globalAlpha = 0.8; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2; ctx.strokeRect(f.lx - hw, 0, hw * 2, H);
            } else if (f.ph === 2) {
                const k = Math.min(1, (age - f.t1) / 40);
                ctx.globalAlpha = 0.15 + 0.35 * k * (0.6 + 0.4 * Math.sin(age * 0.6));
                ctx.fillStyle = '#fb7185'; ctx.fillRect(0, 0, Wd, H);
                ctx.globalAlpha = 0.7; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
                for (let i = 0; i < 9; i++) { // vết nứt gương lan khắp sân
                    const x0 = EvoA.R(f.seed, i) * Wd, y0 = EvoA.R(f.seed, i + 9) * H, L = 40 + k * 160;
                    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(i * 2.4) * L, y0 + Math.sin(i * 2.4) * L); ctx.stroke();
                }
                ctx.globalAlpha = 1; ctx.font = 'bold 15px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1f2'; khGlowOn('#fb7185', 14);
                ctx.fillText('VẠN HOA · TOÀN KÍNH TRẢM', Wd / 2, H / 2);
            } else if (f.ph === 4) {
                // nhát chém toàn sân: nhiều đường chém trăng khuyết vắt chéo
                const k = Math.min(1, (age - f.t1) / 30);
                ctx.globalAlpha = 1 - k; khGlowOn('#ffffff', 24);
                for (let i = 0; i < 6; i++) {
                    const y = H * (0.1 + i * 0.16), off = (EvoA.R(f.seed, i) - 0.5) * 80;
                    const g = ctx.createLinearGradient(0, y, Wd, y + off); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(249,168,212,0)');
                    ctx.strokeStyle = g; ctx.lineWidth = 5 * (1 - k) + 1;
                    ctx.beginPath(); ctx.moveTo(-20, y - off); ctx.quadraticCurveTo(Wd / 2, y + (i % 2 ? 40 : -40), Wd + 20, y + off); ctx.stroke();
                }
                ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, Wd, H);
            }
            ctx.restore();
        },
    };

    // ---------- KÍNH PHẢN CHIẾU: đường hầm gương ----------
    EvoBodyKit.effects.khMirror = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e || p.hp <= 0 || gameState.phase !== 'playing') return;
            p.ultActiveTicks = Math.max(p.ultActiveTicks || 0, f.life + 2);
            if (age > 10 && age < 112 && age % 9 === 0) {
                const i = (age / 9) | 0, x = W() * (0.08 + 0.84 * EvoA.R(f.seed, i)), y = laneY(p) + khDir(p) * (30 + 90 * EvoA.R(f.seed, i + 40));
                const v = aimVelocity(x, y, e, C.bulletSpeed * 1.15, true);
                spawnBullet(p, { x: x - 4, y: y - 4, w: 8, h: 8, vx: v.vx, vy: v.vy, dmg: p.damage * 0.35, hook: 'kinh_hoa', khF: 7, khAge: 0, khs: 1 });
            }
            if (age === 118) {
                if (!khUltCopy(p, e)) { p.ultActiveTicks = KH_BLOOM_ULT; khStartBloomUlt(p); }
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, e = p && khEnemy(p);
            if (!p) return;
            const age = f.maxLife - f.life, k = Math.min(1, age / 20, f.life / 15), H = canvas.height, Wd = W();
            ctx.save(); ctx.globalAlpha *= k;
            // đường hầm: các khung gương lồng nhau thu về tâm, trôi liên tục
            ctx.fillStyle = 'rgba(8,10,30,0.35)'; ctx.fillRect(0, 0, Wd, H);
            for (let i = 0; i < 7; i++) {
                const s = ((i / 7 + age * 0.012) % 1), r = Math.pow(s, 2);
                ctx.strokeStyle = `rgba(226,232,240,${0.15 + 0.5 * r})`; ctx.lineWidth = 1 + 2 * r;
                const w = Wd * (0.1 + 0.95 * r), h = H * (0.1 + 0.95 * r);
                ctx.strokeRect(Wd / 2 - w / 2, H / 2 - h / 2, w, h);
            }
            // ảnh kẻ địch trong gương
            if (e) for (let i = 0; i < 6; i++) {
                const j = ((age / 9) | 0) - i;
                if (j < 1) continue;
                const x = Wd * (0.08 + 0.84 * EvoA.R(f.seed, j)), y = laneY(p) + khDir(p) * (30 + 90 * EvoA.R(f.seed, j + 40));
                khGhostTank(x, y, e.w, e.h, p.id, 0.45 * (1 - i / 6), KH_WATER, f.ew);
            }
            ctx.restore();
        },
    };

    // ---------- KHAI ----------
    EvoBodyKit.effects.khKhai = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e || p.hp <= 0 || gameState.phase !== 'playing') { if (p) { p.khVanishT = 0; p.khKhaiT = 0; } f.life = 1; return; }
            p.ultActiveTicks = Math.max(p.ultActiveTicks || 0, f.life);
            if (age < KH_KHAI_MAIN) {
                p.khKhaiT = Math.max(p.khKhaiT || 0, 2);
                if (age % 40 === 20) {
                    const st = Math.floor(Math.random() * 5), x = 20 + Math.random() * (W() - 40);
                    bodyEffects.push(new KhBlade(p, { kind: 'ult', chain: [st], dmg: p.damage * 0.7, ult: 1, x, y: laneY(p), side: x < W() / 2 ? 1 : -1, ox: (Math.random() - 0.5) * 40, warn: 22 }));
                }
                return;
            }
            if (age === KH_KHAI_MAIN) { khCancelAct(p); p.khKhaiT = 0; f.ws = -1; f.i = 0; khText(p, '🌙 KÍNH HOA TRẢM · VÔ TẬN', KH_MOON, 13, 22); }
            p.khVanishT = 3;
            if (f.i >= KH_KHAI_FIN.length) { p.khVanishT = 0; if (f.life > 12) f.life = 12; return; }
            if (f.ws < 0) { f.ws = age; f.wd = KH_KHAI_FIN[f.i]; f.wx = khClampX(khCx(e)); f.wy = e.y + e.h / 2; }
            if (age - f.ws >= f.wd) {
                if (khCircleHit(e, f.wx, f.wy, 30)) EvoA.hit(p, e, p.damage * 0.55, 0, { isPiercing: true });
                khSlashFx(p, f.wx, f.wy, 40, f.i === KH_KHAI_FIN.length - 1, f.i * 1.3);
                EvoA.sfx('playShoot');
                f.i++; f.ws = -1;
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2;
            if (!p) return;
            const age = f.maxLife - f.life;
            ctx.save();
            if (age < KH_KHAI_MAIN && !(p.khVanishT > 0)) {
                // 3 kiếm gương xoay quanh xe + vầng trăng khuyết sau lưng
                const cx = khCx(p), cy = p.y + p.h / 2;
                ctx.save(); ctx.globalAlpha *= 0.55; ctx.translate(cx, cy - khDir(p) * 8); khGlowOn(KH_MOON, 18);
                khMoonShape(26, p.id === 1 ? Math.PI / 2 : -Math.PI / 2, 'rgba(196,181,253,0.35)'); ctx.restore();
                const kinds = ['xuyen', 'nguyet', 'man'];
                for (let i = 0; i < 3; i++) {
                    const a = age * 0.06 + i * Math.PI * 2 / 3;
                    ctx.save(); ctx.translate(cx + Math.cos(a) * 30, cy + Math.sin(a) * 18); ctx.rotate(a + Math.PI / 2); ctx.scale(0.6, 0.6);
                    khDrawMirrorSword(0, 0, 1, 0.85, false, kinds[i]); ctx.restore();
                }
            }
            ctx.restore();
        },
        // Cảnh báo nhát chém liên tục (vẽ trên xe)
        over(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life;
            if (p && f.ws >= 0 && f.i < KH_KHAI_FIN.length && age >= KH_KHAI_MAIN) {
                const k = Math.min(1, (age - f.ws) / f.wd);
                khWarnMark(f.wx, f.wy, 30, k, '#fb7185');
                const up = p.id === 1 ? 1 : -1; // kiếm gương lao xuống từ phía sau địch
                ctx.save(); ctx.translate(f.wx, f.wy - up * (120 * (1 - k) + 10) * -1); ctx.rotate(p.id === 1 ? Math.PI : 0);
                khDrawMirrorSword(0, 0, 1, 0.4 + 0.6 * k, false, f.i % 2 ? 'nguyet' : 'xuyen'); ctx.restore();
                ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1f2';
                ctx.fillText(`${f.i + 1}/${KH_KHAI_FIN.length}`, f.wx, f.wy + 4);
            }
        },
    };

    // ---------- MỘNG ẢO KÍNH HOA (Lãnh Địa) ----------
    EvoBodyKit.effects.khDom = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e || p.hp <= 0 || gameState.phase !== 'playing') return;
            if (age > 24 && f.life > 40 && age % 30 === 0) {
                const r = khRng(p), kind = KH_SWORD_KINDS[Math.floor(khRng(p) * KH_SWORD_KINDS.length)];
                if (r < 0.66 && e.hp > 0) {
                    const pt = laneTargetPoint(e, 46), warn = kind === 'man' ? 48 : KH_SWORD_WARN;
                    K.fx(p, 'khSword', warn + 18, { x: pt.x, y: pt.y, tx: pt.x, ty: pt.y, kind, warn });
                } else {
                    const x = 20 + khRng(p) * (W() - 40);
                    K.fx(p, 'khPick', f.life + 120, { x, y: laneY(p), land: 24, got: 0, kind });
                }
            }
        },
        draw(f) {
            const age = f.maxLife - f.life, k = Math.min(1, age / 30, f.life / 30), H = canvas.height, Wd = W();
            ctx.save();
            ctx.globalAlpha *= k;
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, 'rgba(30,20,70,0.35)'); g.addColorStop(0.5, 'rgba(14,40,70,0.28)'); g.addColorStop(1, 'rgba(30,20,70,0.35)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, H);
            ctx.lineWidth = 1;
            for (let i = 0; i < 9; i++) {
                const y = H * (0.06 + i * 0.11) + Math.sin(age * 0.04 + i) * 4;
                ctx.strokeStyle = 'rgba(103,232,249,0.18)';
                ctx.beginPath(); for (let x = 0; x <= Wd; x += 14) ctx.lineTo(x, y + Math.sin(x * 0.04 + age * 0.08 + i) * 3); ctx.stroke();
            }
            // cánh hoa gương trôi trên mặt nước
            for (let i = 0; i < 8; i++) {
                const x = (EvoA.R(f.seed, i) * Wd + age * 0.4) % Wd, y = H * EvoA.R(f.seed, i + 20) + Math.sin(age * 0.05 + i) * 6;
                ctx.save(); ctx.translate(x, y); ctx.rotate(age * 0.02 + i); ctx.globalAlpha = k * 0.4; khPetal(7, 3, i % 2 ? KH_PINK : '#e0f2fe'); ctx.restore();
            }
            const mx = Wd * 0.5, my = H * 0.5;
            khGlowOn(KH_MOON, 34);
            const mg = ctx.createRadialGradient(mx - 6, my - 6, 3, mx, my, 26); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, 'rgba(196,181,253,0.85)');
            ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = 'rgba(226,232,240,0.3)';
            for (let i = 1; i <= 3; i++) { const rr = 22 + ((age * 0.6 + i * 20) % 60); ctx.globalAlpha = k * (1 - (rr - 22) / 60) * 0.6; ctx.beginPath(); ctx.ellipse(mx, my, rr * 1.6, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
            ctx.restore();
        },
    };
    // Kiếm gương rơi xuống làn địch — mỗi loại một kiểu chém
    EvoBodyKit.effects.khSword = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e) return;
            const warn = f.warn || KH_SWORD_WARN;
            if (age !== warn) return;
            const D = p.damage, kind = f.kind || 'nguyet';
            const hitAt = (x, r, mul) => {
                if (e.hp > 0 && Math.abs(khCx(e) - x) <= r + e.w / 2 - 2 && Math.abs(e.y + e.h / 2 - f.ty) < 40) EvoA.hit(p, e, D * mul, 0, { isPiercing: true });
                if (typeof hitWorldObjects === 'function') hitWorldObjects(p, x, f.ty, r, D * mul * 0.7, 'blade');
                explosions.push(new Explosion(x, f.ty, r + 4, 'rgba(226,232,240,', 0, p));
            };
            if (kind === 'xuyen') hitAt(f.tx, 10, 1.15);
            else if (kind === 'song') { hitAt(f.tx - 28, 20, 0.6); hitAt(f.tx + 28, 20, 0.6); }
            else if (kind === 'man') { hitAt(f.tx, 40, 1.35); triggerScreenShake(4, 8); }
            else if (kind === 'hoa') {
                hitAt(f.tx, 26, 0.8);
                for (let k = 0; k < 5; k++) {
                    const a = k * Math.PI * 2 / 5 + 0.3, sp = C.bulletSpeed;
                    spawnBullet(p, { x: f.tx - 4, y: f.ty - 4, w: 8, h: 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: D * 0.3, hook: 'kinh_hoa', khF: -1, khAge: 0, khRot: k, khs: 1 });
                }
            } else hitAt(f.tx, 26, 1.1);
            spawnSparkParticles(f.tx, f.ty, kind === 'hoa' ? KH_PINK : (kind === 'man' ? '#fde68a' : KH_SILVER), 10);
        },
        draw(f) {
            const age = f.maxLife - f.life, warn = f.warn || KH_SWORD_WARN, kind = f.kind || 'nguyet';
            ctx.save();
            if (age < warn) {
                const k = age / warn, col = kind === 'man' ? '253,230,138' : (kind === 'hoa' ? '249,168,212' : '196,181,253');
                ctx.strokeStyle = `rgba(${col},${0.45 + 0.5 * k})`; ctx.fillStyle = `rgba(${col},${0.08 + 0.15 * k})`; ctx.lineWidth = 2;
                if (kind === 'xuyen') { ctx.fillRect(f.tx - 10, f.ty - 40, 20, 80); ctx.strokeRect(f.tx - 10, f.ty - 40, 20, 80); }
                else if (kind === 'song') { [-28, 28].forEach(o => { ctx.beginPath(); ctx.arc(f.tx + o, f.ty, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }); }
                else { const r = kind === 'man' ? 40 : 26; ctx.beginPath(); ctx.arc(f.tx, f.ty, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(f.tx, f.ty, r * k, 0, Math.PI * 2); ctx.stroke(); }
                const yy = f.ty - 180 * (1 - k) - 20 * (1 - k);
                if (kind === 'song') { khDrawMirrorSword(f.tx - 28, yy, 1, 0.4 + 0.6 * k, false, kind); khDrawMirrorSword(f.tx + 28, yy, 1, 0.4 + 0.6 * k, false, kind); }
                else khDrawMirrorSword(f.tx, yy, 1, 0.4 + 0.6 * k, false, kind);
            } else {
                const a = Math.max(0, f.life / 18);
                if (kind === 'song') { khDrawMirrorSword(f.tx - 28, f.ty - 4, 1, a, true, kind); khDrawMirrorSword(f.tx + 28, f.ty - 4, 1, a, true, kind); }
                else khDrawMirrorSword(f.tx, f.ty - 4, 1, a, true, kind);
            }
            ctx.restore();
        },
    };
    // Kiếm gương cắm trên làn mình — chạm để nhặt, mỗi loại một sức mạnh
    EvoBodyKit.effects.khPick = {
        update(f, p) {
            const age = f.maxLife - f.life;
            if (!p || f.got || age < f.land || p.hp <= 0) return;
            if (Math.abs(khCx(p) - f.x) > p.w / 2 + 8) return;
            const kind = f.kind || KH_SWORD_KINDS[Math.floor(khRng(p) * 3)];
            if (kind === 'nguyet') p.khEmp = 'moon';
            else if (kind === 'xuyen') p.khEmp = 'pierce';
            else if (kind === 'song') p.khEmp = 'echo';
            else if (kind === 'hoa') {
                p.skillCd = 0;
                if (p.khSave && p.khGlassMax > 0) p.khGlass = Math.min(p.khGlassMax, p.khGlass + p.khGlassMax * 0.25);
            } else { p.shield = Math.min(3, (p.shield || 0) + 1); p.khEmp = 'moon'; }
            f.got = 1; f.active = false;
            spawnSparkParticles(f.x, f.y, kind === 'hoa' ? KH_PINK : KH_MOON, 12);
            khText(p, KH_SWORD_NAME[kind] || '🗡 KIẾM GƯƠNG', kind === 'man' ? '#fde68a' : KH_MOON, 12, 30);
            EvoA.sfx('playPowerup');
        },
        draw(f) {
            const age = f.maxLife - f.life, side = f.side, kind = f.kind || 'nguyet';
            const fall = Math.min(1, age / f.land);
            const y = f.y - (1 - fall) * 140 * (side === 1 ? 1 : -1);
            ctx.save();
            ctx.globalAlpha *= Math.min(1, f.life / 30);
            khDrawMirrorSword(f.x, y, side === 1 ? 1 : -1, 1, true, kind);
            if (fall >= 1) {
                ctx.strokeStyle = 'rgba(196,181,253,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
                ctx.beginPath(); ctx.arc(f.x, f.y, 12 + Math.sin(age * 0.15) * 2, 0, Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]); ctx.fillStyle = '#ede9fe'; ctx.font = 'bold 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
                const ico = { nguyet: '🌙', xuyen: '🗡', song: '🪞', hoa: '🌸', man: '🌕' }[kind] || '?';
                ctx.fillText(ico, f.x, f.y + (side === 1 ? 24 : -18));
            }
            ctx.restore();
        },
    };

    EvoFx.theme('kinh_hoa', {
        c1: KH_MOON, c2: KH_PINK, dark: '#120a24', slogan: 'Hoa trong gương, trăng dưới nước',
        sfx: [[0, 1046, 'sine', 0.2, 0.08], [80, 1318, 'sine', 0.25, 0.08], [160, 1568, 'triangle', 0.4, 0.07], [300, 196, 'sine', 0.6, 0.12]],
        icon(g, mode) {
            if (mode === 'ult') {
                g.beginPath(); g.arc(0, -3, 8, 0, Math.PI * 2); g.fill();
                g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11, 8); g.quadraticCurveTo(-5, 5, 0, 8); g.quadraticCurveTo(5, 11, 11, 8); g.stroke();
            } else {
                g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2); g.stroke();
                for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -4, 2, 4, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
            }
        },
    });

    // Cấu hình Skill/Nộ theo nhánh Evo 3 + Evo 4; đang là bản sao: Skill / Nộ / giao diện vẫn của Kính Hoa
    window.addEventListener('load', () => {
        const cfg0 = EvoSystem.config;
        EvoSystem.config = function (p) {
            const c = cfg0.apply(this, arguments);
            return c && p && p.weapon === 'kinh_hoa' ? KH_CFG[khCfgKey(p)] : c;
        };
        const asSelf = (fn) => function (p, ...a) {
            if (p && p.khSave) { const w = p.weapon; p.weapon = 'kinh_hoa'; try { return fn.call(this, p, ...a); } finally { p.weapon = w; } }
            return fn.call(this, p, ...a);
        };
        EvoSystem.config = asSelf(EvoSystem.config);
        EvoFx.get = asSelf(EvoFx.get);
        // Bản sao Nộ: hết thời gian -> về dạng cũ
        const up = Player.prototype.update;
        Player.prototype.update = function () {
            const r = up.apply(this, arguments);
            if (this.khUltCopy && gameState.phase === 'playing') khUltCopyTick(this);
            return r;
        };
    });
})();

// Kiếm gương (vẽ) — 5 kiểu: nguyet (lưỡi cong trăng khuyết), xuyen (kiếm mảnh thủy kính), song (song ảnh),
//   hoa (lưỡi cánh hoa, chuôi sen), man (kiếm rộng vàng, đĩa trăng tròn ở chuôi)
function khDrawMirrorSword(x, y, dir, a, stuck, kind) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, dir); ctx.globalAlpha *= a;
    kind = kind || 'nguyet';
    const glow = { nguyet: KH_MOON, xuyen: KH_WATER, song: KH_SILVER, hoa: KH_PINK, man: '#fde68a' }[kind] || KH_MOON;
    khGlowOn(glow, 12);
    const g = ctx.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#94a3b8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, glow);
    ctx.fillStyle = g;
    if (kind === 'xuyen') {
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(1.6, -24); ctx.lineTo(0, -30); ctx.lineTo(-1.6, -24); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = KH_WATER; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -31, 5, 2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = KH_WATER; ctx.fillRect(-1.2, -40, 2.4, 9);
    } else if (kind === 'song') {
        for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * 0.22); ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(2.6, -18); ctx.lineTo(0, -22); ctx.lineTo(-2.6, -18); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = KH_SILVER; ctx.fillRect(-7, -24, 14, 2.2);
        ctx.fillStyle = KH_WATER; ctx.fillRect(-1.2, -31, 2.4, 7);
    } else if (kind === 'hoa') {
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(6, -10, 0, -22); ctx.quadraticCurveTo(-6, -10, 0, 6); ctx.fill();
        ctx.save(); ctx.translate(0, -24); for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 5); khPetal(5, 2.2, KH_PINK); ctx.restore(); } ctx.restore();
        ctx.fillStyle = '#16a34a'; ctx.fillRect(-1.2, -34, 2.4, 8);
    } else if (kind === 'man') {
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(5, -18); ctx.lineTo(0, -24); ctx.lineTo(-5, -18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(0, -28, 5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#b45309'; ctx.fillRect(-1.5, -40, 3, 8);
    } else { // nguyet
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(9, -8, 2, -24); ctx.quadraticCurveTo(3, -8, -3, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = KH_MOON; ctx.fillRect(-6, -24, 12, 2.4);
        ctx.fillStyle = KH_PINK; ctx.fillRect(-1.3, -31, 2.6, 7);
    }
    if (stuck) { ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(103,232,249,0.4)'; ctx.beginPath(); ctx.ellipse(0, 6, 8, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
}
