// ==========================================
// Sim: chế độ mô phỏng XÁC ĐỊNH (deterministic) cho netcode rollback
// ------------------------------------------
// Khi Sim.on (1 phiên đánh online rollback / test):
//   - Date.now() / performance.now() trả đồng hồ theo tick: mốc hiệp + tick * 1000/60 (cả lúc vẽ,
//     để vẽ khớp mốc thời gian lưu trong state). Mã mạng dùng Sim.realNow() (đồng hồ thật).
//   - Trong lúc chạy 1 tick (Sim.inTick): Math.random() = RNG sfc32 có hạt giống chung,
//     setTimeout/setInterval = hàng đợi hẹn theo tick (Sim.st.timers, nằm trong state được lưu/khôi phục).
//   - Ngoài tick (vẽ, hạt, rung, UI): Math.random / setTimeout thật -> không ảnh hưởng mô phỏng.
// Khi Sim.on = false: mọi thứ như cũ (offline không đổi).
// Toàn bộ trạng thái mô phỏng của Sim nằm trong Sim.st (dữ liệu thuần + hàm hẹn giờ) -> Snapshot lưu được.
// ==========================================
const Sim = (() => {
    const real = {
        now: Date.now.bind(Date),
        perf: performance.now.bind(performance),
        random: Math.random,
        setTimeout: window.setTimeout.bind(window),
        clearTimeout: window.clearTimeout.bind(window),
        setInterval: window.setInterval.bind(window),
        clearInterval: window.clearInterval.bind(window),
    };
    const TICK_MS = 1000 / 60;
    const ID_BASE = 0x40000000; // id hẹn giờ của Sim (phân biệt với id thật)

    const S = {
        on: false,        // đang trong phiên xác định (đồng hồ theo tick)
        inTick: false,    // đang chạy 1 tick mô phỏng (RNG + hẹn giờ theo tick)
        resim: false,     // đang mô phỏng lại (rollback): âm thanh / chữ nổi / hạt đã phát thì không phát lại
        hostView: false,  // trong tick: coi máy này là host (mọi máy chạy cùng 1 nhánh logic)
        alphaMs: 0,       // phần lẻ giữa 2 tick (chỉ dùng khi vẽ cho mượt)
        // ---- state mô phỏng (được Snapshot lưu/khôi phục) ----
        st: { tick: 0, base: 0, r: [0, 0, 0, 0], timers: [], tseq: 1 },
        real,
        TICK_MS,
        realNow() { return real.now(); },
        realPerf() { return real.perf(); },
        realRandom() { return real.random(); },
        clock() { return this.st.base + Math.round(this.st.tick * TICK_MS); },

        // ---- RNG sfc32 (trạng thái 4 số nguyên 32 bit trong st.r) ----
        seed(seed) {
            let h = (seed >>> 0) ^ 0x9E3779B9;
            const sm = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
            const r = this.st.r; r[0] = sm(); r[1] = sm(); r[2] = sm(); r[3] = sm() | 1;
            for (let i = 0; i < 12; i++) this.rand();
        },
        trace: null, // debug: mảng ghi stack mỗi lần gọi RNG (tools/test-determinism.js)
        rand() {
            if (this.trace) this.trace.push(this.st.tick + ' ' + (new Error().stack || '').split('\n').slice(2, 5).map(x => x.trim().replace(/^at /, '').replace(/file:\/\/\S*\/js\//, '')).join(' < '));
            const r = this.st.r;
            let a = r[0] | 0, b = r[1] | 0, c = r[2] | 0, d = r[3] | 0;
            const t = (((a + b) | 0) + d) | 0;
            d = (d + 1) | 0;
            a = b ^ (b >>> 9);
            b = (c + (c << 3)) | 0;
            c = (c << 21) | (c >>> 11);
            c = (c + t) | 0;
            r[0] = a; r[1] = b; r[2] = c; r[3] = d;
            return (t >>> 0) / 4294967296;
        },

        // ---- Phiên ----
        // Bắt đầu phiên xác định: seed RNG chung, mốc đồng hồ chung (host gửi), xoá hẹn giờ
        begin(seed, base) {
            this.st = { tick: 0, base: Math.round(base || real.now()), r: [0, 0, 0, 0], timers: [], tseq: 1 };
            this.seed(seed | 0);
            this.on = true; this.inTick = false; this.resim = false; this.alphaMs = 0;
        },
        // Kết thúc phiên: hẹn giờ còn treo (vd. mở shop sau 1.8s) chuyển sang setTimeout thật
        end() {
            if (!this.on) return;
            const left = this.st.timers.slice();
            const t = this.st.tick;
            this.on = false; this.inTick = false; this.resim = false;
            this.st.timers = [];
            for (const e of left) {
                const ms = Math.max(0, (e.due - t) * TICK_MS);
                try { real.setTimeout(() => { try { e.fn(...(e.args || [])); } catch (err) { console.warn('Sim timer', err); } }, ms); } catch (err) { }
            }
        },
        // Chạy fn trong ngữ cảnh mô phỏng mà KHÔNG tăng tick (vd. startRound lúc tick 0)
        run(fn) {
            if (!this.on) return fn();
            const prevIn = this.inTick, restore = this._enterHost();
            this.inTick = true;
            try { return fn(); } finally { this.inTick = prevIn; restore(); }
        },
        // 1 tick mô phỏng: chạy hẹn giờ đến hạn rồi fn(), xong tăng tick
        step(fn) {
            if (!this.on) return fn();
            const restore = this._enterHost();
            this.inTick = true;
            try {
                this._runTimers();
                fn();
            } finally {
                this.st.tick++;
                this.inTick = false;
                restore();
            }
        },
        _enterHost() {
            if (!this.hostView || typeof onlineManager === 'undefined' || !onlineManager) return () => { };
            const role = onlineManager.role;
            onlineManager.role = 'host';
            return () => { onlineManager.role = role; };
        },
        _runTimers() {
            const st = this.st;
            if (!st.timers.length) return;
            const tick = st.tick;
            let guard = 0;
            while (st.timers.length && guard++ < 1000) {
                // lấy hẹn giờ đến hạn sớm nhất (theo due rồi thứ tự tạo)
                let bi = -1;
                for (let i = 0; i < st.timers.length; i++) {
                    const e = st.timers[i];
                    if (e.due > tick) continue;
                    if (bi < 0 || e.due < st.timers[bi].due || (e.due === st.timers[bi].due && e.id < st.timers[bi].id)) bi = i;
                }
                if (bi < 0) break;
                const e = st.timers[bi];
                if (e.every) e.due = tick + e.every; else st.timers.splice(bi, 1);
                try { e.fn(...(e.args || [])); } catch (err) { console.warn('Sim timer', err); }
                if (e.every) break; // interval: tối đa 1 lần / tick
            }
        },
        _addTimer(fn, ms, args, repeat) {
            const st = this.st;
            const n = Math.max(1, Math.ceil((+ms || 0) / TICK_MS - 1e-9));
            const id = ID_BASE + (st.tseq++);
            if (typeof fn !== 'function') { const code = String(fn); fn = () => (0, eval)(code); }
            st.timers.push({ id, due: st.tick + n, fn, args: args.length ? args : null, every: repeat ? n : 0 });
            return id;
        },
        _clearTimer(id) {
            const a = this.st.timers;
            for (let i = 0; i < a.length; i++) if (a[i].id === id) { a.splice(i, 1); return; }
        },
    };

    // ---- Cài đè hàm toàn cục (chỉ đổi hành vi khi Sim.on / Sim.inTick) ----
    Date.now = function () { return S.on ? S.clock() + (S.inTick ? 0 : Math.floor(S.alphaMs)) : real.now(); };
    performance.now = function () { return S.on ? (S.clock() - S.st.base + (S.inTick ? 0 : S.alphaMs) + 100000) : real.perf(); };
    Math.random = function () { return S.inTick ? S.rand() : real.random(); };
    window.setTimeout = function (fn, ms, ...args) { return S.inTick ? S._addTimer(fn, ms, args, false) : real.setTimeout(fn, ms, ...args); };
    window.setInterval = function (fn, ms, ...args) { return S.inTick ? S._addTimer(fn, ms, args, true) : real.setInterval(fn, ms, ...args); };
    window.clearTimeout = function (id) { if (typeof id === 'number' && id >= ID_BASE) S._clearTimer(id); else real.clearTimeout(id); };
    window.clearInterval = function (id) { if (typeof id === 'number' && id >= ID_BASE) S._clearTimer(id); else real.clearInterval(id); };
    return S;
})();
