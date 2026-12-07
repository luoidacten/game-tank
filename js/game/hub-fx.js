// ==========================================
// HUB menu: gợn sóng khi chạm vào nút menu chính / nút HUD (chỉ hình ảnh, xem hub.css .hub-ripple)
// Các nút này đã có clip-path trong hub.css nên gợn sóng không tràn ra ngoài.
// ==========================================
(function () {
    const SEL = '#mainMenu .glow-btn, .hud-btn';
    document.addEventListener('pointerdown', (ev) => {
        const btn = ev.target && ev.target.closest ? ev.target.closest(SEL) : null;
        if (!btn || document.body.classList.contains('low-quality')) return;
        const r = btn.getBoundingClientRect();
        if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
        const s = document.createElement('span');
        s.className = 'hub-ripple';
        s.setAttribute('aria-hidden', 'true');
        s.style.left = (ev.clientX - r.left) + 'px';
        s.style.top = (ev.clientY - r.top) + 'px';
        btn.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
        setTimeout(() => { if (s.parentNode) s.remove(); }, 800);
    }, { passive: true });
})();
