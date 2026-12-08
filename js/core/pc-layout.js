// ==========================================
// BỐ CỤC 2 NGƯỜI 1 MÁY TRÊN MÁY TÍNH: SÂN NẰM NGANG
// ------------------------------------------
// Mô phỏng KHÔNG đổi (P1 dưới / P2 trên, làn dọc theo y). Chỉ lúc VẼ, khung gốc của canvas xoay 90°:
//   thế giới (x, y) -> màn hình (H - y, x)  => "dưới" thành TRÁI (P1), "trên" thành PHẢI (P2).
// canvas.width/height vẫn là kích thước THẾ GIỚI (W ngang làn, H dọc làn); vùng hiển thị thật là H × W.
// * Mọi chữ vẽ trên ctx chính tự xoay ngược tại chỗ để đọc xuôi (bọc fillText/strokeText).
// * Lớp "màn hình" (băng rôn, đếm ngược, tiêu đề kết liễu) dùng PcLayout.screen() / sw() / sh().
// * HUD xe (thanh máu...) vẽ trong khung xoay quanh tâm xe (js/render/tank-hud.js) -> nằm ngang dưới/trên xe.
// Chỉ bật khi: chơi 2 người cùng máy (không bot / online / Phòng Tập / PvE), màn hình ngang đủ rộng,
// chuột + bàn phím (tự động) hoặc người chơi chọn "Ngang" trong Cài Đặt. Cửa sổ hẹp tự về dọc.
// Không phải state mô phỏng (không vào Snapshot), an toàn online / rollback.
// ==========================================
const PcLayout = {
    KEY: 'cy_layout2p',
    on: false,      // đang dùng sân ngang
    k: 1,           // px màn hình (CSS) / px thế giới
    pref() { try { return localStorage.getItem(this.KEY) || 'auto'; } catch (e) { return 'auto'; } },
    setPref(v) {
        try { localStorage.setItem(this.KEY, v); } catch (e) { }
        this.update();
    },
    prefLabel() { const p = this.pref(); return p === 'land' ? 'NGANG' : (p === 'portrait' ? 'DỌC' : 'TỰ ĐỘNG'); },
    cyclePref() {
        const order = ['auto', 'land', 'portrait'];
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
    // Màn hình / cửa sổ đủ rộng và nằm ngang
    screenOk() {
        const w = window.innerWidth || 0, h = window.innerHeight || 0;
        return w >= 860 && h >= 460 && w >= h * 1.2;
    },
    // Máy tính: chuột (con trỏ chính xác, hover được) – không phải điện thoại / máy tính bảng cảm ứng
    desktop() {
        try { return window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches; } catch (e) { return false; }
    },
    want() {
        if (!this.local2p()) return false;
        const p = this.pref();
        if (p === 'portrait') return false;
        if (!this.screenOk()) return false;
        return p === 'land' || this.desktop();
    },
    // Tính lại; đổi bố cục thì cập nhật class body + kích thước sân
    update() {
        const on = this.want();
        if (on === this.on) return on;
        this.on = on;
        if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('pc-land', on);
        if (typeof updateCanvasDimensions === 'function') updateCanvasDimensions();
        if (typeof PcLayoutUI !== 'undefined') { try { PcLayoutUI.changed(on); } catch (e) { } }
        return on;
    },
    // Kích thước logic của MÀN HÌNH (khác thế giới khi sân ngang)
    sw() { return this.on ? canvas.height : canvas.width; },
    sh() { return this.on ? canvas.width : canvas.height; },
    // Đặt khung màn hình (không xoay, không camera) trên g; trả {W, H}
    screen(g) {
        g = g || ctx;
        const W = this.sw(), H = this.sh();
        g.setTransform(canvasEl.width / W, 0, 0, canvasEl.height / H, 0, 0);
        return { W, H };
    },
    // Khung thế giới gốc (đã xoay khi sân ngang, không camera / rung)
    base(g) {
        g = g || ctx;
        const bw = canvasEl.width, bh = canvasEl.height, W = canvas.width, H = canvas.height;
        if (this.on) g.setTransform(0, bh / W, -bw / H, 0, bw, 0);
        else g.setTransform(bw / W, 0, 0, bh / H, 0, 0);
    },
    // Toạ độ chuột/chạm trên canvas (px CSS so với góc trái-trên) -> toạ độ thế giới
    toWorld(cx, cy, rect) {
        const W = canvas.width, H = canvas.height;
        if (this.on) return { x: cy / rect.height * W, y: H - cx / rect.width * H };
        return { x: cx / rect.width * W, y: cy / rect.height * H };
    },
};

// Chữ luôn đọc xuôi khi sân ngang: nếu trục chữ đang hướng xuống (góc ~+90° trên màn hình, tức chữ vẽ trong
// khung thế giới) thì xoay ngược -90°. Tâm xoay: gốc toạ độ hiện tại nếu điểm neo nằm gần gốc (chữ nhiều dòng
// sau translate), ngược lại là chính điểm neo (chữ vẽ bằng toạ độ thế giới tuyệt đối).
(function () {
    if (typeof ctx === 'undefined' || !ctx) return;
    const wrap = (orig) => function (t, x, y, mw) {
        if (!PcLayout.on) return orig.apply(this, arguments);
        const m = this.getTransform();
        const ang = Math.atan2(m.b, m.a);
        if (!(ang > 0.7854 && ang < 2.3562)) return orig.apply(this, arguments);
        const near = Math.abs(x) <= 64 && Math.abs(y) <= 64;
        const px = near ? 0 : x, py = near ? 0 : y;
        this.save();
        this.translate(px, py); this.rotate(-Math.PI / 2); this.translate(-px, -py);
        try { return mw === undefined ? orig.call(this, t, x, y) : orig.call(this, t, x, y, mw); }
        finally { this.restore(); }
    };
    ctx.fillText = wrap(CanvasRenderingContext2D.prototype.fillText);
    ctx.strokeText = wrap(CanvasRenderingContext2D.prototype.strokeText);
})();
