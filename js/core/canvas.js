// ==========================================
// Canvas & kích thước sân đấu
// ==========================================



// --- CANVAS SẮC NÉT TRÊN MÀN HÌNH HiDPI (điện thoại 2x-3x) ---
// Toàn bộ game dùng canvas.width / canvas.height làm KÍCH THƯỚC LOGIC của sân.
// `canvas` là lớp bọc: đặt width/height logic -> tự nhân devicePixelRatio cho bộ đệm thật
// và scale ctx tương ứng, nên mọi toạ độ trong game giữ nguyên.
const canvasEl = document.getElementById('gameCanvas');
const ctx = canvasEl.getContext('2d');
const Display = {
    maxDpr: 2,      // giới hạn để không quá nặng trên điện thoại 3x
    lowQuality: false,
    get dpr() { return Math.max(1, Math.min(this.maxDpr, window.devicePixelRatio || 1)); },
};
const canvas = {
    el: canvasEl,
    _w: canvasEl.width,
    _h: canvasEl.height,
    get width() { return this._w; },
    set width(v) { this._w = v; this.applySize(); },
    get height() { return this._h; },
    set height(v) { this._h = v; this.applySize(); },
    applySize() {
        if (!this._w || !this._h) return;
        // Kích thước hiển thị (CSS px): local = kích thước logic; online = co giãn vừa khung, giữ tỉ lệ 420x700
        let cssW = this._w, cssH = this._h;
        const land = typeof PcLayout !== 'undefined' && PcLayout.on;
        if (land) {
            // Sân ngang (2 người cùng máy trên máy tính): vùng hiển thị = H × W thế giới, phóng PcLayout.k
            cssW = Math.round(this._h * PcLayout.k); cssH = Math.round(this._w * PcLayout.k);
        } else if (document.body.classList.contains('online-active')) {
            const box = document.getElementById('gameContainer');
            const bw0 = box ? box.clientWidth : this._w, bh0 = box ? box.clientHeight : this._h;
            const k = Math.min(bw0 / this._w, bh0 / this._h) || 1;
            cssW = Math.floor(this._w * k); cssH = Math.floor(this._h * k);
        }
        const dpr = Display.dpr;
        const bw = Math.max(1, Math.round(cssW * dpr)), bh = Math.max(1, Math.round(cssH * dpr));
        if (canvasEl.width !== bw) canvasEl.width = bw;
        if (canvasEl.height !== bh) canvasEl.height = bh;
        canvasEl.style.width = cssW + 'px';
        canvasEl.style.height = cssH + 'px';
        // Sân ngang: thế giới (x, y) -> màn hình (H - y, x): P1 (dưới) sang TRÁI, P2 (trên) sang PHẢI
        if (land) ctx.setTransform(0, bh / this._w, -bw / this._h, 0, bw, 0);
        else ctx.setTransform(bw / this._w, 0, 0, bh / this._h, 0, 0);
    },
    getContext() { return ctx; },
    getBoundingClientRect() { return canvasEl.getBoundingClientRect(); },
    addEventListener(...a) { return canvasEl.addEventListener(...a); },
};

// --- CẤU HÌNH SÀN ĐẤU CHUẨN ONLINE MOBILE ---
// Kích thước sân online KHÔNG cố định nữa: đầu trận 2 máy báo vùng hiển thị (ARENA_FIT), chủ phòng chọn sân vừa
// máy NHỎ hơn (gửi kèm START_MATCH) -> máy nhỏ hiện sân đúng 1:1, không còn thu nhỏ cả sân / xe / chữ / nút vẽ trên sân.
// Mặc định 420x700 (trận cũ / khán giả chưa nhận kích thước).
let ONLINE_ARENA_WIDTH = 420;
let ONLINE_ARENA_HEIGHT = 700;
const ONLINE_ARENA_LIMIT = { minW: 330, maxW: 440, minH: 520, maxH: 780 };
// Vùng sân máy này sẽ có khi vào online (ước lượng từ màn hình: trừ thanh nút điều khiển + viền)
function onlineArenaFit() {
    const vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 420;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
    const c = document.getElementById('p1-controls');
    const ch = (c && c.offsetHeight) || (vh < 700 ? 76 : vh < 760 ? 88 : 108);
    return { w: Math.round(Math.min(vw, ONLINE_ARENA_LIMIT.maxW) - 4), h: Math.round(vh - ch - 4) };
}
// Chủ phòng: chọn sân vừa cả 2 máy (lấy cạnh nhỏ hơn, kẹp trong giới hạn)
function pickOnlineArena(a, b) {
    const L = ONLINE_ARENA_LIMIT, ok = f => f && f.w > 0 && f.h > 0;
    const fs = [a, b].filter(ok);
    if (!fs.length) return { w: 420, h: 700 };
    const w = Math.min(...fs.map(f => f.w)), h = Math.min(...fs.map(f => f.h));
    return { w: Math.max(L.minW, Math.min(L.maxW, w)), h: Math.max(L.minH, Math.min(L.maxH, h)) };
}
function setOnlineArena(s) {
    if (!s || !(s.w > 0) || !(s.h > 0)) return;
    const L = ONLINE_ARENA_LIMIT;
    ONLINE_ARENA_WIDTH = Math.round(Math.max(L.minW, Math.min(L.maxW, s.w)));
    ONLINE_ARENA_HEIGHT = Math.round(Math.max(L.minH, Math.min(L.maxH, s.h)));
}

function updateCanvasDimensions() {
    const container = document.getElementById('gameContainer');
    if (!container || !canvas) return;
    if (typeof onlineManager !== 'undefined' && onlineManager.isOnline) {
        canvas.width = ONLINE_ARENA_WIDTH;
        canvas.height = ONLINE_ARENA_HEIGHT;
    } else {
        // Khung đang ẩn / co về 0 (đổi hướng màn hình, mở bảng phủ...): giữ kích thước cũ, tránh canvas 0px làm lỗi drawImage
        if (!(container.clientWidth > 0 && container.clientHeight > 0)) return;
        if (typeof PcLayout !== 'undefined' && PcLayout.on) {
            // Sân ngang: làn (H thế giới) chạy theo bề ngang màn hình. Phóng to để sân ~820×500 px thế giới
            // (xe / chữ to, dễ nhìn trên màn hình lớn; độ dài làn gần như điện thoại)
            const cw = container.clientWidth, ch = container.clientHeight;
            PcLayout.k = Math.max(1, Math.min(2.4, Math.min(cw / 820, ch / 500)));
            canvas._w = Math.max(1, Math.floor(ch / PcLayout.k));
            canvas.height = Math.max(1, Math.floor(cw / PcLayout.k));
        } else {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }
    }
    if (typeof p1 !== 'undefined' && typeof p2 !== 'undefined' && p1 && p2 && typeof gameState !== 'undefined' && gameState.phase === 'playing') {
        let oldP1Y = p1.y, oldP2Y = p2.y;
        p1.y = canvas.height - p1.h - 22;
        p2.y = 20;
        p1.x = Math.max(0, Math.min(canvas.width - p1.w, p1.x));
        p2.x = Math.max(0, Math.min(canvas.width - p2.w, p2.x));
        // [FIX] Dời các vật triệu hồi bám theo làn của chủ khi sân đổi kích thước
        let dy1 = (typeof oldP1Y === 'number') ? p1.y - oldP1Y : 0;
        let dy2 = (typeof oldP2Y === 'number') ? p2.y - oldP2Y : 0;
        const shiftList = (list) => {
            if (!Array.isArray(list)) return;
            list.forEach(o => {
                if (!o || !o.owner) return;
                let dy = (o.owner === p1) ? dy1 : (o.owner === p2 ? dy2 : 0);
                if (typeof o.y === 'number') o.y += dy;
                if (typeof o.x === 'number' && o.w) o.x = Math.max(0, Math.min(canvas.width - o.w, o.x));
            });
        };
        shiftList(turrets);
        shiftList(creatorTurrets);
        shiftList(necroMinions);
        shiftList(ghostDecoys);
        shiftList(shadowTraps);
        [p1, p2].forEach(p => {
            if (Array.isArray(p.illusions)) p.illusions.forEach(ill => { ill.y = p.y; ill.x = Math.max(0, Math.min(canvas.width - ill.w, ill.x)); });
        });
    }
}

function drawWorldText(ctx, text, x, y) {
    if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI);
        ctx.fillText(text, 0, 0);
        ctx.restore();
    } else {
        ctx.fillText(text, x, y);
    }
}
