// ==========================================
// Pháo Băng (ice) — Logic (cập nhật, bắn, kỹ năng)
// ==========================================

Object.assign(Player.prototype, {
    // [update] Pháo Băng
    updateIce() {
        if (this.weapon === 'ice' && hasLegacyFullEvo(this, 'ice')) {
            this.iceAutoFreezeTimer++;

            // 10 giây = 600 frames (vì game chạy 60fps)
            if (this.iceAutoFreezeTimer >= 600) {
                this.iceAutoFreezeTimer = 0;

                // Xác định kẻ địch
                const enemy = (this.id === 1) ? p2 : p1;

                // Đóng băng NGAY LẬP TỨC
                // Full Evo: Đóng băng tối đa 90 frames (1.5 giây để đối thủ có cơ hội phản xạ)
                enemy.freezeTimer = 90;
                enemy.coldStack = 0; // Reset stack để tránh lỗi chồng chéo

                // Hiệu ứng Visual báo hiệu
                explosions.push(new Explosion(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 80, '#00ffff', 0, this));
                ctx.fillStyle = "cyan"; ctx.font = "bold 20px Arial";
                ctx.fillText("ABSOLUTE ZERO!", this.x, this.y - 30);
            }
        }
    }
});

// ==========================================
// NỘI TẠI HÀN BĂNG (Pháo Băng) — tầng băng trên xe địch
// ------------------------------------------
// +1 tầng: mỗi viên đạn băng trúng (b.isIce của xe 'ice'); ĐỨNG trong vùng băng của Pháo Băng mỗi 1s.
// Mỗi tầng: −6% tốc chạy & −6% tốc bắn của địch (tốc bắn: lùi lastShot / lastReload mỗi tick = giãn hồi bắn & nạp đạn chung).
// Tối đa 5 tầng (Evo 1 Bão Tuyết: 10). Không được cộng thêm 4s (Evo 1: 6s) -> mất 1 tầng mỗi 0.5s.
// Tầng ≥ 5: đạn băng trúng -> CHOÁNG 0.5s (miễn choáng Hàn Băng 1.5s tính từ lúc choáng).
// Tầng ≥ 5 và đứng trong vùng băng liên tục 1.5s -> ĐÓNG BĂNG 1s (miễn đóng băng Hàn Băng 4s tính từ lúc đóng).
// Juggernaut: vẫn bị tầng làm chậm nhưng kháng choáng / đóng băng.
// State: số thuần trên xe địch (hbSt, hbIdle, hbZoneT, hbFrzAcc, hbStunImm, hbFrzImm, hbStunV, hbFrzV, hbMax, hbFx).
// Vẽ: js/characters/ice/render.js
// ==========================================
const HB = { SLOW: 0.06, MAX: 5, MAX_E1: 10, IDLE: 240, IDLE_E1: 360, DECAY: 30, ZONE: 60, CC_AT: 5,
    STUN: 30, STUN_IMM: 90, FRZ_STAND: 90, FRZ: 60, FRZ_IMM: 240 };
function hbIceOwner(v) { const o = v === p1 ? p2 : (v === p2 ? p1 : null); return o && o.weapon === 'ice' && o.hp > 0 && !(o.empT > 0) ? o : null; }
function hbMaxOf(o) { return o.hasUpgrade('evo_ice_1') ? HB.MAX_E1 : HB.MAX; }
function hbTxt(v, s, c, sz) { addFloatingText(v.x + v.w / 2, v.y + (v.id === 1 ? -26 : v.h + 30), s, c, sz || 12); }
function hbAdd(o, v, n) {
    const mx = hbMaxOf(o), s0 = v.hbSt || 0;
    v.hbMax = mx; v.hbIdle = 0;
    v.hbSt = Math.min(mx, s0 + n);
    if (v.hbSt > s0) v.hbFx = 16;
    if (s0 < HB.CC_AT && v.hbSt >= HB.CC_AT) { hbTxt(v, '❄ HÀN BĂNG ' + v.hbSt + '!', '#7dd3fc', 12); spawnSparkParticles(v.x + v.w / 2, v.y + v.h / 2, '#bae6fd', 10); }
}
function hbCanCC(v) { return !!v && v.hp > 0 && v.weapon !== 'juggernaut'; }
// Gọi từ js/game/combat.js khi đạn băng (b.isIce) của Pháo Băng trúng xe địch
function iceHanBangHit(o, v) {
    if (!o || o.weapon !== 'ice' || !v || !(v.hp > 0) || o.empT > 0 || gameState.phase !== 'playing') return;
    hbAdd(o, v, 1);
    if (v.hbSt >= HB.CC_AT && !(v.hbStunImm > 0) && hbCanCC(v)) {
        v.freezeTimer = Math.max(v.freezeTimer || 0, HB.STUN);
        v.hbStunImm = HB.STUN_IMM; v.hbStunV = HB.STUN;
        hbTxt(v, '✦ CHOÁNG BĂNG', '#e0f2fe', 12);
        spawnSparkParticles(v.x + v.w / 2, v.y + v.h / 2, '#67e8f9', 12);
    }
}
function hbInZone(o, v) {
    if (typeof iceZones === 'undefined') return false;
    const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    for (const z of iceZones) if (z && z.active && z instanceof IceZone && z.owner && z.owner.id === o.id && z.r > 0 && zoneDist(z.x - cx, z.y - cy) < z.r) return true;
    return false;
}
function hbClear(v) { v.hbSt = 0; v.hbIdle = 0; v.hbZoneT = 0; v.hbFrzAcc = 0; v.hbStunImm = 0; v.hbFrzImm = 0; v.hbStunV = 0; v.hbFrzV = 0; v.hbFx = 0; }
function hbTick(v) {
    const o = hbIceOwner(v);
    if (!o) { if (v.hbSt > 0 || v.hbStunV > 0 || v.hbFrzV > 0 || v.hbStunImm > 0 || v.hbFrzImm > 0) hbClear(v); return; }
    ['hbStunImm', 'hbFrzImm', 'hbStunV', 'hbFrzV', 'hbFx'].forEach(k => { if (v[k] > 0) v[k]--; });
    if (!(v.hp > 0)) return;
    // Vùng băng: mỗi 1s đứng trong vùng +1 tầng; tầng ≥5 đứng liên tục 1.5s -> Đóng Băng
    if (hbInZone(o, v)) {
        v.hbZoneT = (v.hbZoneT || 0) + 1;
        if (v.hbZoneT % HB.ZONE === 0) hbAdd(o, v, 1);
        else v.hbIdle = 0;
        if ((v.hbSt || 0) >= HB.CC_AT && !(v.hbFrzImm > 0)) {
            v.hbFrzAcc = (v.hbFrzAcc || 0) + 1;
            if (v.hbFrzAcc >= HB.FRZ_STAND && hbCanCC(v)) {
                v.freezeTimer = Math.max(v.freezeTimer || 0, HB.FRZ);
                v.hbFrzV = HB.FRZ; v.hbFrzImm = HB.FRZ_IMM; v.hbFrzAcc = 0; v.hbStunV = 0;
                hbTxt(v, '🧊 ĐÓNG BĂNG!', '#a5f3fc', 14);
                spawnSparkParticles(v.x + v.w / 2, v.y + v.h / 2, '#e0f2fe', 18);
                triggerScreenShake(4, 8);
            }
        } else v.hbFrzAcc = 0;
    } else { v.hbZoneT = 0; v.hbFrzAcc = 0; }
    // Tan dần khi không được cộng thêm
    if (v.hbSt > 0) {
        v.hbIdle = (v.hbIdle || 0) + 1;
        const idle = o.hasUpgrade('evo_ice_1') ? HB.IDLE_E1 : HB.IDLE;
        if (v.hbIdle > idle && (v.hbIdle - idle) % HB.DECAY === 0) v.hbSt--;
    }
    // Giảm tốc chạy & tốc bắn
    const st = v.hbSt || 0;
    if (st > 0) {
        const k = Math.min(0.8, HB.SLOW * st);
        addStatusSlow(v, 1 - k);
        const lag = 1000 / 60 * k;
        if (typeof v.lastShot === 'number') v.lastShot += lag;
        if (typeof v.lastReload === 'number') v.lastReload += lag;
    }
}
(function () {
    const origU = Player.prototype.update;
    Player.prototype.update = function () {
        if (gameState.phase === 'playing' && (this.hbSt > 0 || this.hbStunV > 0 || this.hbFrzV > 0 || this.hbStunImm > 0 || this.hbFrzImm > 0 || hbIceOwner(this))) {
            try { hbTick(this); } catch (err) { console.error(err); }
        }
        return origU.apply(this, arguments);
    };
})();
