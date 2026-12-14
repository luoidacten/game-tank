// ==========================================
// IDOL — Evo 3 / Evo 4 có LỰA CHỌN NHÁNH (EVO_BRANCHES.idol, js/data/evolutions.js). KHÔNG cần mốc Fan.
// ------------------------------------------
// Evo 3A CONCERT BÙNG NỔ: đổi Phong Cách -> nhịp DROP (IdolWave kind 2, 0.25 st, hồi 90 tick);
//   dùng đủ 3 Phong Cách trong 240 tick -> ENCORE COMBO (IdolStick kind 1: cảnh báo 0.8s, 1.0 st + choáng 0.5s, hồi 300 tick).
// Evo 3B THẦN TƯỢNG HAI MẶT: p.idolDark (đổi bằng giữ 1s khi Sân Khấu chưa sẵn / ô 🌗 trong vòng chọn — logic.js).
//   Idol Tối: Quyến Rũ = GHEN TUÔNG (logic.js idolCastHeart) · Vũ Đạo = MOONWALK (p.idolMW) · Tâm Điểm = PAPARAZZI.
// Evo 4A WORLD TOUR: Skill FAN MEETING (3 IdolFanBot) · Nộ MEGA CONCERT (p.idolMegaT, 8 phách).
// Evo 4B SCANDAL: Skill TIN ĐỒN (đạn 'idol_rumor' -> địch idolRumT/idolRumAcc) · Nộ HỌP BÁO (địch idolPressT, p.idolPressK).
// Mọi trạng thái là số thuần trên người chơi / thực thể trong NET_CLASSES / EvoPilotFx (kind 'idol*').
// ==========================================
const IDOL_MEGA_T = 360, IDOL_BEAT = 45, IDOL_PRESS_T = 288;

// ---------- Evo 3A ----------
function idolEvoOnSwap(p) {
    if (!idolEvo(p, 3, 'a') || p.idolDropCd > 0) return;
    const d = idolDir(p), cx = p.x + p.w / 2;
    bodyEffects.push(new IdolWave(p.id, cx, d < 0 ? p.y - 4 : p.y + p.h + 4, d * C.bulletSpeed * 2.4, 95, 2, 150, 0, 0.25 * idolDS(p)));
    bodyEffects.push(new IdolRing(cx, p.y + p.h / 2, 46, IDOL_GOLD));
    idolTxt(p, '🎆 DROP!', IDOL_GOLD, 11, 20);
    p.idolDropCd = 90;
    idolSfx('playExplosion');
}
function idolEvoOnUse(p, i) {
    if (!idolEvo(p, 3, 'a')) return;
    if (!Array.isArray(p.idolUseT)) p.idolUseT = [-9999, -9999, -9999];
    p.idolUseT[i] = p.idolTk || 0;
    const now = p.idolTk || 0, e = idolEnemy(p);
    if (p.idolEncCd > 0 || !idolAlive(e) || !p.idolUseT.every(t => now - t <= 240)) return;
    p.idolUseT = [-9999, -9999, -9999]; p.idolEncCd = 300;
    bodyEffects.push(new IdolStick(p.id, e.x + e.w / 2, e.y + e.h / 2, 1.0 * idolDS(p), 80, 1));
    idolTxt(p, '🎆 ENCORE COMBO!', IDOL_GOLD, 14, 26);
    triggerScreenShake(4, 8);
    if (typeof EvoSystem !== 'undefined') EvoSystem.gain(p, 'combo', 10);
}

// ---------- Evo 3B: Idol Tối ----------
function idolDarkCast(p, i) {
    const e = idolEnemy(p);
    if (i === 0) {   // MOONWALK: lướt ngang lùi xa địch, bắn ngược 4 Sóng Âm
        const W = canvas.width, cx = p.x + p.w / 2;
        let dir = e && e.x + e.w / 2 > cx ? -1 : 1;
        if ((dir < 0 && p.x < 60) || (dir > 0 && p.x > W - p.w - 60)) dir = -dir;
        p.idolMW = 30; p.idolMWd = dir;
        idolTxt(p, '🌙 MOONWALK', '#e879f9', 11, 14);
        idolSfx('playDash');
        return;
    }
    // PAPARAZZI: đèn flash rộng, cảnh báo 0.4s
    const x = p.x + p.w / 2;
    scheduleHitscan(p, 16, '#f5f5f5', 100, () => {
        const en = idolEnemy(p), d = idolDir(p), from = d < 0 ? p.y : p.y + p.h, to = d < 0 ? 0 : canvas.height;
        bodyEffects.push(new IdolBeam(p.id, x, from, to, 40, 3));
        if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'idolFlash', 26, { x, y: idolAlive(en) ? en.y + en.h / 2 : to });
        if (idolAlive(en) && Math.abs(en.x + en.w / 2 - x) < en.w / 2 + 50) {
            en.takeDamage(1.6 * idolDS(p), p, { isPiercing: true });
            en.blindTimer = Math.max(en.blindTimer || 0, 120);
            if (idolCC(en)) en.silenceTimer = Math.max(en.silenceTimer || 0, 45);
            idolStun(p, en, 18);
            idolTxt(en, '📸 PAPARAZZI! MÙ', '#f5f5f5', 12);
        }
        triggerScreenShake(4, 6); idolSfx('playLaser');
    }, x);
}
function idolMoonwalkTick(p, e) {
    const W = canvas.width;
    p.x = Math.max(0, Math.min(W - p.w, p.x + p.idolMWd * 4.5));
    if (p.idolMW === 28 || p.idolMW === 21 || p.idolMW === 14 || p.idolMW === 7) {
        // Sóng Âm Tối dạng dải ngang rộng 110px, bay thẳng về làn địch (khó né hơn đạn)
        const cx = p.x + p.w / 2, d = idolDir(p), y = d < 0 ? p.y - 6 : p.y + p.h + 6;
        bodyEffects.push(new IdolWave(p.id, cx, y, d * C.bulletSpeed * 1.8, 55, 4, 150, 0, 0.7 * idolDS(p)));
        idolSfx('playShoot');
    }
}

// ---------- Tick Evo (gọi từ idolTick) ----------
function idolEvoTick(p, e) {
    ['idolDropCd', 'idolEncCd', 'idolFaceCd'].forEach(k => { if (p[k] > 0) p[k]--; });
    if (p.idolMW > 0) { idolMoonwalkTick(p, e); p.idolMW--; }
    if (p.idolDark && p.idolDarkT > 0 && --p.idolDarkT === 0) idolToggleDark(p);   // hết 6s -> tự về Idol Sáng
    // Tin Đồn trên địch
    if (e && e.idolRumT > 0 && e.idolRumBy === p.id && --e.idolRumT === 0) idolRumorBurst(p, e);
    if (e && e.idolPressT > 0 && e.idolPressBy === p.id) e.idolPressT--;
    // MEGA CONCERT
    if (p.idolMegaT > 0) {
        const age = IDOL_MEGA_T - p.idolMegaT;
        if (age % IDOL_BEAT === 0 && age < IDOL_MEGA_T - 20) idolMegaBeat(p, Math.floor(age / IDOL_BEAT));
        if (--p.idolMegaT === 0) idolMegaFinale(p, e);
    }
    // HỌP BÁO
    if (p.idolPressK > 0) {
        const k = ++p.idolPressK;
        if (k === IDOL_PRESS_T + 4 && typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'idolNews', 64, { seed: 1 + (p.idolTk || 0) % 97 });
        if (k === IDOL_PRESS_T + 24 && idolAlive(e)) {
            EvoA.hit(p, e, 1.2 * idolDS(p), 0.2, { isAoE: true });
            idolStun(p, e, 30);
            spawnSparkParticles(e.x + e.w / 2, e.y + e.h / 2, '#f5f5f5', 24);
            explosions.push(new Explosion(e.x + e.w / 2, e.y + e.h / 2, 70, 'rgba(245, 245, 245,', 0, p));
            triggerScreenShake(12, 16); idolSfx('playExplosion');
        }
        if (k >= IDOL_PRESS_T + 60) p.idolPressK = 0;
    }
}
function idolRumorBurst(p, e) {
    const acc = e.idolRumAcc || 0, dmg = Math.min(2.5, acc * 0.5);
    e.idolRumAcc = 0;
    if (!idolAlive(e)) return;
    if (dmg > 0.05) {
        e.takeDamage(dmg, p, { isAoE: true, idolRumBoom: true });
        explosions.push(new Explosion(e.x + e.w / 2, e.y + e.h / 2, 50, 'rgba(250, 204, 21,', 0, p));
        idolTxt(e, `📰 TIN ĐỒN LAN! -${dmg.toFixed(1)}`, '#facc15', 13);
        triggerScreenShake(5, 8);
    } else idolTxt(e, '📰 tin đồn tan…', '#94a3b8', 10);
}
function idolMegaBeat(p, n) {
    const d = idolDir(p), cx = p.x + p.w / 2, W = canvas.width;
    bodyEffects.push(new IdolWave(p.id, W / 2, d < 0 ? p.y - 4 : p.y + p.h + 4, d * C.bulletSpeed * 2.6, W / 2 + 20, 3, 150, 30));
    bodyEffects.push(new IdolRing(cx, p.y + p.h / 2, 70, n % 2 ? '#22d3ee' : IDOL_PINK));
    const k = n % 3;
    if (k === 0) idolCastHeart(p, true);
    else if (k === 1) idolCastLaser(p, true);
    else if (!p.idolLM) idolStartDash(p);
    triggerScreenShake(2, 4);
}
function idolMegaFinale(p, e) {
    if (typeof EvoBodyKit !== 'undefined') EvoBodyKit.fx(p, 'idolFirework', 90, { seed: 1 + (p.idolTk || 0) % 89 });
    if (idolAlive(e)) {
        EvoA.hit(p, e, 1.0 * idolDS(p), 0.15, { isAoE: true });
        explosions.push(new Explosion(e.x + e.w / 2, e.y + e.h / 2, 90, 'rgba(255, 79, 216,', 0, p));
    }
    triggerScreenShake(10, 16); idolSfx('playExplosion');
}

// ---------- Đạn Evo 4 ----------
BulletHooks.register('idol_lstick', {
    draw(b) { if (typeof idolDrawLStick === 'function') idolDrawLStick(b); },
});
BulletHooks.register('idol_rumor', {
    hit(b, attacker, victim) {
        if (!idolAlive(victim)) return;
        victim.idolRumT = 300; victim.idolRumAcc = 0; victim.idolRumBy = attacker.id;
        idolTxt(victim, '📰 TIN ĐỒN!', '#facc15', 13);
    },
    draw(b) { if (typeof idolDrawRumor === 'function') idolDrawRumor(b); },
});

// ---------- Skill / Nộ ----------
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    K.register('idol', {
        setup(p) { p.idolMegaT = 0; p.idolPressK = 0; p.idolMW = 0; },
        skill(p) {
            const e = K.enemy(p);
            if (!idolAlive(e)) return false;
            if (idolEvo(p, 4, 'b')) {
                const d = idolDir(p), cx = p.x + p.w / 2;
                spawnBullet(p, { x: cx - 9, y: d < 0 ? p.y - 16 : p.y + p.h + 2, w: 18, h: 14, vx: 0, vy: d * C.bulletSpeed * 2.2, dmg: 0.2 * idolDS(p), hook: 'idol_rumor' });
                idolTxt(p, '📰 TIN ĐỒN', '#facc15', 12, 10);
                idolSfx('playShoot');
                return;
            }
            bodyEffects.forEach(f => { if (f instanceof IdolFanBot && f.team === p.id) f.active = false; });
            [-42, 0, 42].forEach((ox, i) => bodyEffects.push(new IdolFanBot(p.id, ox, 300, i * 24)));
            idolTxt(p, '🙋 FAN MEETING!', '#ff9de6', 13, 10);
            spawnSparkParticles(p.x + p.w / 2, p.y + p.h / 2, IDOL_PINK, 14);
            idolSfx('playPowerup');
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!idolAlive(e)) return false;
            EvoA.budget(p, 0.6);
            // Sàn máu: sát thương thật (kể cả khuếch đại ×1.5 / Lãng Mạn) không vượt ngân sách 60% (xem bọc takeDamage ở logic.js)
            e.idolUltFloor = e.hp - p.evoPilot.budget; e.idolUltBy = p.id;
            if (idolEvo(p, 4, 'b')) {
                EvoA.cap(p, IDOL_PRESS_T + 70);
                e.idolPressT = IDOL_PRESS_T; e.idolPressBy = p.id;
                if (idolCC(e)) charmApply(e, p, IDOL_PRESS_T - 2, idolCharmMult(p, null));   // hết trước khoá 2 tick -> không sinh DƯ ÂM
                else idolTxt(e, 'KHÁNG KHỐNG CHẾ!', '#ff6f00', 11);
                p.idolPressK = 1;
                K.fx(p, 'idolPress', IDOL_PRESS_T, { seed: 1 + (p.idolTk || 0) % 91 });
                idolTxt(e, '📸 HỌP BÁO!', '#f5f5f5', 15);
            } else {
                EvoA.cap(p, IDOL_MEGA_T + 100);
                p.idolMegaT = IDOL_MEGA_T;
                K.fx(p, 'idolMega', IDOL_MEGA_T + 20, { seed: 1 + (p.idolTk || 0) % 83 });
            }
            triggerScreenShake(6, 12);
            idolSfx('playPowerup');
        },
        botSkill(p, e) { return idolEvo(p, 4, 'b') ? Math.abs(e.x + e.w / 2 - (p.x + p.w / 2)) < 28 : true; },
    });
})();
