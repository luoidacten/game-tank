// ==========================================
// BỐ CỤC 2 NGƯỜI 1 MÁY TRÊN MÁY TÍNH: SÂN DỌC + 2 CỘT HUD
// ------------------------------------------
// Sân giữ DỌC y như điện thoại (P1 dưới bắn lên, P2 trên bắn xuống), KHÔNG xoay thế giới.
// Khác điện thoại ở bố cục: sân đặt giữa màn hình, phóng to theo chiều cao cửa sổ (PcLayout.k px CSS / px thế giới);
// cột TRÁI = P1 (xanh), cột PHẢI = P2 (đỏ): bảng phím, nút Bắn / Skill, thông tin xe. Hai người ngồi cạnh nhau
// cùng nhìn 1 hướng -> mọi chữ / HUD / màn hình của P2 để XUÔI (không lật 180° như điện thoại).
// Chỉ bật khi: chơi 2 người cùng máy (không bot / online / Phòng Tập / PvE), cửa sổ ngang ≥ 860×460,
// chuột + bàn phím (tự động) hoặc người chơi chọn "PC" trong Cài Đặt.
// Không phải state mô phỏng (không vào Snapshot), an toàn online / rollback.
// ==========================================
const PcLayout = {
    KEY: 'cy_layout2p',
    on: false,      // đang dùng bố cục PC (sân dọc giữa + 2 cột, P2 không lật)
    k: 1,           // px màn hình (CSS) / px thế giới
    pref() {
        let v = 'auto';
        try { v = localStorage.getItem(this.KEY) || 'auto'; } catch (e) { }
        if (v === 'land') v = 'pc'; else if (v === 'portrait') v = 'phone'; // giá trị cũ (bản sân ngang)
        return v === 'pc' || v === 'phone' ? v : 'auto';
    },
    setPref(v) {
        try { localStorage.setItem(this.KEY, v); } catch (e) { }
        this.update();
    },
    prefLabel() { const p = this.pref(); return p === 'pc' ? 'PC' : (p === 'phone' ? 'ĐIỆN THOẠI' : 'TỰ ĐỘNG'); },
    cyclePref() {
        const order = ['auto', 'pc', 'phone'];
        this.setPref(order[(order.indexOf(this.pref()) + 1) % order.length]);
    },
    // Chế độ 2 người cùng máy (không bot, không online, không Phòng Tập / PvE / bot giải đấu)
    local2p() {
        if (typeof onlineManager !== 'undefined' && onlineManager && (onlineManager.isOnline || onlineManager.spectator)) return false;
        if (typeof botAI !== 'undefined' && botAI && botAI.enabled) return false;
        if (typeof TrainMode !== 'undefined' && TrainMode.active) return false;
        if (typeof PVE !== 'undefined' && PVE.active) return false;
        if (typeof TourneyBot !== 'undefined' && TourneyBot.on) return false;
        return true;
    },
    // Cửa sổ đủ lớn và nằm ngang
    screenOk() {
        const w = window.innerWidth || 0, h = window.innerHeight || 0;
        return w >= 860 && h >= 460 && w > h;
    },
    // Máy tính: chuột (con trỏ chính xác, hover được) – không phải điện thoại / máy tính bảng cảm ứng
    desktop() {
        try { return window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches; } catch (e) { return false; }
    },
    want() {
        if (!this.local2p()) return false;
        const p = this.pref();
        if (p === 'phone') return false;
        if (!this.screenOk()) return false;
        return p === 'pc' || this.desktop();
    },
    // Tính lại; đổi bố cục thì cập nhật class body + kích thước sân
    update() {
        const on = this.want();
        if (on === this.on) return on;
        this.on = on;
        if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('pc-2p', on);
        if (!on) {
            const gc = document.getElementById('gameContainer');
            if (gc) gc.style.width = '';
            this.k = 1;
        }
        if (typeof updateCanvasDimensions === 'function') updateCanvasDimensions();
        if (typeof PcLayoutUI !== 'undefined') { try { PcLayoutUI.changed(on); } catch (e) { } }
        return on;
    },
    // Kích thước sân (thế giới) + độ phóng cho cửa sổ hiện tại: sân dọc kiểu điện thoại, cao vừa cửa sổ.
    // ch: chiều cao khung sân (px CSS). Trả { w, h, k } — khung sân rộng w*k px.
    fit(ch) {
        const k = Math.max(1, Math.min(2, ch / 760));
        const h = Math.max(1, Math.floor(ch / k));
        const vw = window.innerWidth || 1366;
        // rộng ~ tỉ lệ điện thoại; chừa mỗi cột bên ≥ 230px
        const maxW = Math.floor((vw - 2 * 230) / k);
        const w = Math.max(340, Math.min(470, Math.round(h * 0.6), maxW));
        return { w, h, k };
    },
};
