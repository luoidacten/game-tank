// ==========================================
// INPUT FEEL — phản hồi tức thì khi nhấn nút (chỉ hình ảnh / rung / âm, KHÔNG đổi logic điều khiển):
//  • Nút điều khiển trong trận (.btn Trái/Phải/Bắn): controls.js gọi InputFeel.press/release ngay trong pressBtn/
//    releaseBtn (cùng nhịp với touchstart) -> co nhỏ + sáng viền (CSS .pressed), gợn sóng tại điểm chạm, rung 10ms,
//    âm click nhỏ; nút Bắn: vòng tụ khi giữ (.if-hold), vòng bung + nảy khi nhả.
//  • Nút Skill / Nộ (.evo-skill, vẽ bằng canvas): gợn + nảy; bấm khi chưa hồi / chưa đủ điều kiện / bị Câm -> rung
//    "từ chối" (2 nhịp) + lắc nút + âm trầm (input vẫn gửi như cũ, game tự bỏ qua).
//  • Nút menu / shop / thẻ (.glow-btn, .hud-btn, .tb-btn, .card...): gợn sóng + nảy nhẹ + click (pointerdown, passive).
// Nút của P2 nằm trong khung xoay 180° -> toạ độ gợn sóng tự đổi sang hệ toạ độ của nút.
// Tôn trọng: FeelOpts.reduceMotion (bỏ nảy/lắc/gợn, giữ sáng viền), FeelOpts.vibrate (nút 📳 trong menu),
// soundSystem.muted (không phát âm), đồ hoạ THẤP (bỏ gợn sóng). Mọi listener đều passive, bọc try/catch.
// ==========================================
const InputFeel = {
    lastTone: 0,
    rm() { return typeof FeelOpts !== 'undefined' && FeelOpts.reduceMotion; },
    lowQ() { return document.body.classList.contains('low-quality') || (typeof Quality !== 'undefined' && Quality.level === 'low'); },
    buzz(pattern) {
        if (typeof FeelOpts !== 'undefined' && FeelOpts.vibrate === false) return;
        try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { }
    },
    tone(kind) {
        try {
            if (typeof soundSystem === 'undefined' || !soundSystem || soundSystem.muted) return;
            const now = performance.now();
            if (kind !== 'deny' && now - this.lastTone < 45) return; // nhiều ngón cùng lúc: tránh chồng âm
            this.lastTone = now;
            if (kind === 'deny') { soundSystem.playTone(150, 'square', 0.07, 0.05); soundSystem.playTone(110, 'square', 0.09, 0.04); }
            else if (kind === 'shoot') soundSystem.playTone(620, 'triangle', 0.035, 0.035);
            else if (kind === 'release') soundSystem.playTone(880, 'sine', 0.03, 0.02);
            else if (kind === 'menu') soundSystem.playTone(1250, 'sine', 0.03, 0.03);
            else soundSystem.playTone(980, 'sine', 0.025, 0.025);
        } catch (e) { }
    },
    // Nút có nằm trong khung xoay ~180° không (P2 cùng máy, shop P2...)
    flipped(el) {
        let sign = 1, n = 0;
        for (let e = el; e && e !== document.body && n < 12; e = e.parentElement, n++) {
            const tf = getComputedStyle(e).transform;
            if (tf && tf !== 'none') { const m = tf.match(/matrix\(([^,]+)/); if (m && parseFloat(m[1]) < -0.5) sign = -sign; }
        }
        return sign < 0;
    },
    ripple(el, x, y, cls) {
        if (this.rm() || this.lowQ() || !el || x == null) return;
        try {
            const r = el.getBoundingClientRect();
            if (!r.width) return;
            let lx = x - r.left, ly = y - r.top;
            if (this.flipped(el)) { lx = r.width - lx; ly = r.height - ly; }
            if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
            const s = document.createElement('span');
            s.className = cls || 'if-ripple';
            s.setAttribute('aria-hidden', 'true');
            s.style.left = lx + 'px'; s.style.top = ly + 'px';
            el.appendChild(s);
            const kill = () => { if (s.parentNode) s.remove(); };
            s.addEventListener('animationend', kill);
            setTimeout(kill, 900);
        } catch (e) { }
    },
    bounce(el, big) {
        if (this.rm() || !el || !el.animate) return;
        try { el.animate([{ scale: big ? '0.9' : '0.95' }, { scale: big ? '1.07' : '1.03', offset: 0.55 }, { scale: '1' }], { duration: big ? 260 : 200, easing: 'ease-out' }); } catch (e) { }
    },
    shake(el) {
        if (!el || !el.animate) return;
        if (this.rm()) { try { el.animate([{ filter: 'brightness(0.6)' }, { filter: 'none' }], { duration: 220 }); } catch (e) { } return; }
        try { el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '-3px 0' }, { translate: '3px 0' }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' }); } catch (e) { }
    },

    // ---------- Nút điều khiển trong trận (gọi từ controls.js) ----------
    press(btn, x, y) {
        const shoot = btn.classList.contains('btn-shoot');
        this.buzz(shoot ? 14 : 9);
        this.tone(shoot ? 'shoot' : 'move');
        this.ripple(btn, x, y);
        if (shoot) {
            if (!btn.querySelector('.if-charge')) { const c = document.createElement('span'); c.className = 'if-charge'; c.setAttribute('aria-hidden', 'true'); btn.appendChild(c); }
            btn.classList.add('if-hold');
        }
    },
    release(btn) {
        if (!btn.classList.contains('btn-shoot')) return;
        btn.classList.remove('if-hold');
        if (this.rm()) return;
        // vòng bung từ tâm nút khi nhả
        const r = btn.getBoundingClientRect();
        this.ripple(btn, r.left + r.width / 2, r.top + r.height / 2, 'if-burst');
        this.bounce(btn, true);
    },

    // ---------- Nút Skill / Nộ ----------
    skillPlayer(side) {
        const on = typeof onlineManager !== 'undefined' && onlineManager.isOnline;
        if (on && onlineManager.role === 'guest') return side === 1 ? p2 : p1;
        return side === 1 ? p1 : p2;
    },
    skillDenied(p) {
        if (!p || typeof gameState === 'undefined' || gameState.phase !== 'playing') return false;
        if (p.ultActiveTicks > 0) return false;           // đang tung Tuyệt Kỹ: nhấp để kết sớm
        if ((p.silenceTimer || 0) > 0 || (p.stunTimer || 0) > 0 || (p.freezeTimer || 0) > 0) return true;
        const full = (p.rageUnits || 0) >= 10000;
        if (full) { try { return typeof EvoSystem !== 'undefined' && !EvoSystem.ready(p); } catch (e) { return false; } }
        return (p.skillCd || 0) > 0;
    },
    skill(btn, side, ev) {
        let deny = false;
        try { deny = this.skillDenied(this.skillPlayer(side)); } catch (e) { }
        if (deny) {
            this.buzz([12, 45, 12]); this.tone('deny'); this.shake(btn);
            btn.classList.add('if-deny'); setTimeout(() => btn.classList.remove('if-deny'), 280);
        } else {
            this.buzz(14); this.tone('shoot'); this.bounce(btn, true);
            this.ripple(btn, ev && ev.clientX, ev && ev.clientY, 'if-burst');
        }
    },
};

// ---------- Nút menu / shop / thẻ: gợn + nảy + click (thay hub-fx cũ, mở rộng cho mọi màn) ----------
(function () {
    const SEL = '.glow-btn, .hud-btn, .tb-btn, .card, .tb-toggle-btn, .mode-card, .modal-card, .tf-card, .menu-nav, button';
    document.addEventListener('pointerdown', (ev) => {
        try {
            const t = ev.target;
            if (!t || !t.closest) return;
            if (t.closest('.controls-area .btn, .evo-skill')) return;   // nút điều khiển: controls.js / evo-system.js lo
            const el = t.closest(SEL);
            if (!el || el.disabled || el.classList.contains('sold')) return;
            InputFeel.buzz(8);
            InputFeel.tone('menu');
            InputFeel.ripple(el, ev.clientX, ev.clientY, el.matches('#mainMenu .glow-btn, .hud-btn') ? 'hub-ripple' : 'if-ripple');
            InputFeel.bounce(el, false);
        } catch (e) { }
    }, { passive: true, capture: true });
})();
