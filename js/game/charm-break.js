// ==========================================
// PHÁ MÊ — cơ chế Mê Hoặc dùng chung (Idol "Quyến Rũ", Hồ Ly "Mê Hồn Dẫn")
// ------------------------------------------
// Nạn nhân Mê Hoặc (idolCharmT > 0): không bắn được, tự chạy thẳng hàng trục X với xe gây mê (js/characters/idol/logic.js).
// Đổi lại Mê Hoặc DỄ VỠ: khi nạn nhân nhận một ĐÒN từ địch -> THOÁT Mê Hoặc ngay, đòn đó nhân hệ số charmMult
// và thành SÁT THƯƠNG CHUẨN XUYÊN GIÁP (options.trueDmg + isPiercing + bypassShield: bỏ qua khiên các loại,
// Khiên Kiếm, giảm sát thương, Giáp Gia Cố...; xem js/player/combat.js).
// KHÔNG tính là "đòn" (không phá mê, không nhân): sát thương theo thời gian (options.isDot: đốt, độc, chảy máu,
// vùng cháy...), đòn quá nhỏ (< 0.2), sát thương môi trường không có chủ, và 6 tick đầu ngay sau khi trúng Mê Hoặc
// (để mảnh / viên cùng loạt với đòn gây mê không phá luôn). Đòn bị né hoàn toàn (bất tử / né / lướt) -> vẫn còn Mê Hoặc.
// DƯ ÂM: Mê Hoặc HẾT TỰ NHIÊN (không bị phá) -> charmEcho = CHARM_ECHO (45 tick = 0.75s): đòn đầu tiên trúng trong thời gian này
// vẫn Phá Mê (×charmEchoMult st chuẩn) — cho đạn chậm bắn lúc còn mê kịp tới. Không có ân hạn; HỌP BÁO không sinh Dư Âm.
//   charmEcho / charmEchoMult / charmEchoBy: số thuần trên player (snapshot). Vẽ vòng tim mờ dần: js/characters/idol/render.js.
// Trạng thái trên nạn nhân (số thuần, nằm trong player -> snapshot/online tự đồng bộ):
//   charmBy (id xe gây mê), charmMult (hệ số), charmG (tick miễn phá ngay sau khi trúng).
// Hệ số: Idol ×1.25 · Trái Tim sân khấu Rock ×1.5 · Idol Evo 2 / Full ×2 ;
//        Hồ Ly ×1.4 · Evo 1/2 ×1.45 · Full ×1.65 · Nộ CỬU VĨ MÊ HỒN TRẬN ×2.
// Wrapper nạp SAU mọi body (trước rollback/sim-hooks) nên là lớp takeDamage ngoài cùng.
// ==========================================
// (charmApply / charmFmt / CharmShatter / CHARM_* nằm ở js/characters/idol/logic.js để NET_CLASSES thấy được)

(function () {
    const origTD = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const echo = !(this.idolCharmT > 0) && this.charmEcho > 0;
        if (!(this.idolCharmT > 0 || echo) || !(typeof amount === 'number' && amount >= CHARM_BREAK_MIN) || !(this.hp > 0) || gameState.phase !== 'playing')
            return origTD.call(this, amount, attacker, options);
        const src = attacker && (attacker instanceof Player ? attacker : (attacker.owner instanceof Player ? attacker.owner : null));
        const opt = options || {};
        // Nộ HỌP BÁO (Idol Evo 4B): đang bị khoá -> Mê Hoặc KHÔNG VỠ (đòn ×1.5 xử lý ở js/characters/idol/logic.js)
        if (!src || src === this || opt.isDot || (!echo && this.charmG > 0) || this.idolPressT > 0) return origTD.call(this, amount, attacker, options);
        const mult = (echo ? this.charmEchoMult : this.charmMult) || 1.5;
        const hp0 = this.hp;
        const o2 = Object.assign({}, opt, { trueDmg: true, isPiercing: true, bypassShield: true, charmBreak: true });
        const r = origTD.call(this, amount * mult, attacker, o2);
        if (this.hp < hp0 || r > 0 || this.hp <= 0) {
            this.idolCharmT = 0; this.hlyLeadT = 0; this.charmG = 0; this.charmEcho = 0;
            const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
            addFloatingText(cx, this.y + (this.id === 1 ? -30 : this.h + 34), (echo ? '💔 DƯ ÂM · PHÁ MÊ ' : '💔 PHÁ MÊ ') + charmFmt(mult), '#ff4f9a', 14);
            if (typeof bodyEffects !== 'undefined') bodyEffects.push(new CharmShatter(cx, cy, mult, 1 + Math.floor(Math.random() * 97)));
            spawnSparkParticles(cx, cy, '#ff7ad9', 18);
            triggerScreenShake(5, 8);
            if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && soundSystem.playShieldBreak) soundSystem.playShieldBreak();
        }
        return r;
    };
})();
