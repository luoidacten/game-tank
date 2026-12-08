// ==========================================
// Sim hooks: tách phần "chỉ để nhìn/nghe" khỏi mô phỏng xác định (nạp cuối, trước main.js)
// - Hàm hiệu ứng (chữ nổi, hạt, âm thanh, rung/giật hình) gọi từ logic: chạy NGOÀI ngữ cảnh RNG mô phỏng
//   (Math.random thật) -> số lần gọi random của mô phỏng không phụ thuộc trạng thái hình ảnh.
// - Khi mô phỏng lại (rollback, Sim.resim): hiệu ứng đã phát ở lần chạy trước của CÙNG tick thì không phát lại
//   (khử trùng theo tên hàm + tham số chữ); hiệu ứng mới (do phím thật khác dự đoán) vẫn phát.
// ==========================================
(function () {
    const S = Sim;
    S.fxSeen = new Map();   // tick -> Map(khoá -> số lần đã phát)
    S._fxRun = null; S._fxTick = null;
    const origStep = S.step.bind(S);
    S.step = function (fn) {
        if (!this.on) return fn();
        const t = this.st.tick;
        let m = this.fxSeen.get(t);
        if (!m) { m = new Map(); this.fxSeen.set(t, m); }
        this._fxTick = m; this._fxRun = new Map();
        if (this.fxSeen.size > 600) { for (const k of this.fxSeen.keys()) { if (k < t - 300) this.fxSeen.delete(k); } }
        try { return origStep(fn); } finally { this._fxRun = null; this._fxTick = null; }
    };
    const origBegin = S.begin.bind(S);
    S.begin = function () { this.fxSeen = new Map(); return origBegin.apply(this, arguments); };

    // true = được phát
    S.fxGate = function (name, args) {
        if (!this.inTick || !this._fxRun) return true;
        let key = name;
        for (let i = 0; i < args.length; i++) { const a = args[i]; if (typeof a === 'string') key += '|' + a; }
        const c = (this._fxRun.get(key) || 0) + 1;
        this._fxRun.set(key, c);
        if (c <= (this._fxTick.get(key) || 0)) return false;
        this._fxTick.set(key, c);
        return true;
    };
    // Bọc 1 hàm hiệu ứng: ngoài RNG mô phỏng + khử trùng khi mô phỏng lại
    // gate = false: chỉ tách RNG (hàm có giá trị trả về dùng trong logic thì không được chặn)
    S.visualFn = function (name, f, gate = true) {
        const w = function () {
            if (!S.inTick) return f.apply(this, arguments);
            if (gate && !S.fxGate(name, arguments)) return undefined;
            S.inTick = false;
            try { return f.apply(this, arguments); } finally { S.inTick = true; }
        };
        w._simVisual = true;
        return w;
    };
    function wrapGlobal(name) {
        let f;
        try { f = new Function(`return typeof ${name} === 'function' ? ${name} : null;`)(); } catch (e) { f = null; }
        if (!f || f._simVisual) return;
        const w = S.visualFn(name, f);
        try { new Function('w', `${name} = w;`)(w); } catch (e) { }
    }
    function wrapObj(objName, gate, skip) {
        let o;
        try { o = new Function(`return typeof ${objName} === 'undefined' ? null : ${objName};`)(); } catch (e) { o = null; }
        if (!o) return;
        const seen = new Set();
        for (let p = o; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            for (const k of Object.getOwnPropertyNames(p)) {
                if (seen.has(k) || k === 'constructor' || (skip && skip.includes(k))) continue;
                seen.add(k);
                const d = Object.getOwnPropertyDescriptor(p, k);
                if (!d || typeof d.value !== 'function' || d.value._simVisual) continue;
                try { o[k] = S.visualFn(objName + '.' + k, d.value, gate); } catch (e) { }
            }
        }
    }
    S.VISUAL_FUNCS = ['addFloatingText', 'spawnSparkParticles'];
    S.VISUAL_OBJS = ['soundSystem'];                                        // phát 1 lần (khử trùng khi mô phỏng lại)
    S.VISUAL_OBJS_NOGATE = ['GameFeel', 'TankFx', 'ImpactFx', 'NeonWipe', 'InputFeel']; // chỉ tách RNG
    S.installVisualHooks = function () {
        for (const n of S.VISUAL_FUNCS) wrapGlobal(n);
        for (const n of S.VISUAL_OBJS) wrapObj(n, true);
        for (const n of S.VISUAL_OBJS_NOGATE) wrapObj(n, false);
    };

    // Biến ẩn (cache / bộ đếm cấp module) đặt lại đầu mỗi phiên -> 2 máy bắt đầu giống hệt nhau
    S.resetHidden = function () {
        const run = (code) => { try { new Function(code)(); } catch (e) { } };
        run("if (typeof WH_GEN !== 'undefined') { WH_GEN = 0; _whUseCache = false; WH_HS_REC = null; _whCache.gen = -1; _whCache.lists = {}; }");
        run("if (typeof bmTick !== 'undefined') bmTick = 0;");
        run("if (typeof cnTick !== 'undefined') cnTick = 0;");
        run("if (typeof dynUid !== 'undefined') dynUid = 1;");
        run("if (typeof DTP_UID !== 'undefined') DTP_UID = 1;");
        run("if (typeof rgHsDepth !== 'undefined') { rgHsDepth = 0; rgBeamHot = 0; }");
        run("if (typeof psyHsDepth !== 'undefined') { psyHsDepth = 0; psyBeamHot = 0; }");
        run("if (typeof mvDyingVeh !== 'undefined') mvDyingVeh = null;");
        run("if (typeof CN_WATCH !== 'undefined') CN_WATCH.length = 0;");
        for (const n of ['GM_BRAIN', 'CL_BRAIN', 'PDX_TL']) run(`if (typeof ${n} !== 'undefined') for (const k of Object.keys(${n})) delete ${n}[k];`);
        run("if (typeof SH_AUTO_OBJ !== 'undefined') { SH_AUTO_OBJ[1] = null; SH_AUTO_OBJ[2] = null; }");
        run("if (typeof TAD_PEND !== 'undefined') { TAD_PEND[1] = []; TAD_PEND[2] = []; }");
        run("if (typeof _bigTrack !== 'undefined') for (const k of Object.keys(_bigTrack)) _bigTrack[k] = (_bigTrack[k] && typeof _bigTrack[k] === 'object') ? (Array.isArray(_bigTrack[k]) ? [] : {}) : 0;");
    };
    const origBegin2 = S.begin.bind(S);
    S.begin = function () { const r = origBegin2.apply(this, arguments); this.resetHidden(); return r; };
    S.installVisualHooks();
    window.addEventListener('load', () => S.installVisualHooks()); // hàm bị file khác bọc lại sau
})();
