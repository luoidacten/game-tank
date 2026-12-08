// ==========================================
// Snapshot: lưu / khôi phục NHANH toàn bộ thế giới trận (cho rollback) + băm trạng thái (chống lệch)
// ------------------------------------------
// Khôi phục TẠI CHỖ: mỗi object trong đồ thị state được chép nông (giữ nguyên object gốc),
// khi load thì ghi lại các trường / phần tử mảng / mục Map-Set vào CHÍNH object đó.
// -> giữ được danh tính object (closure trong hẹn giờ, tham chiếu chéo đạn->xe, WeakMap...).
// Gốc state: biến toàn cục (let/const ở cấp script) liệt kê trong SNAP_ROOT_NAMES, truy cập bằng
// new Function (chạy ở phạm vi toàn cục nên thấy được biến let cấp script).
// Bỏ qua: hàm (giữ tham chiếu), DOM/canvas/audio, dữ liệu tĩnh (MODULES, GEARS...), mảng chỉ để vẽ.
// ==========================================
const SNAP_ROOT_NAMES = [
    // NET_ROOTS (js/online/netstate.js)
    'crates', 'moneyTrucks', 'movingObstacle', 'explosions', 'beams', 'radiationZones', 'iceZones', 'talismans', 'spellZones',
    'shadowTraps', 'shortgunFireZones', 'windWalls', 'isRaining', 'arrowRains', 'arrowDrops', 'floatingSwords', 'voidZones',
    'mortars', 'fireZones', 'sniperWalls', 'turrets', 'thunderPlantedSpears', 'magnetNodes', 'bastions', 'artilleryHazards',
    'ghostDecoys', 'confinementCages', 'creatorTurrets', 'creatorDrones', 'creatorRobots', 'necroMinions', 'bodyEffects',
    'screenShake', 'fatalCinematic',
    // người chơi + trạng thái trận
    'p1', 'p2', 'gameState', 'lastCrateSpawn', 'cinematicMode', 'cinematicTimer', 'cinematicVictim', 'cinematicWinnerId',
    // biến cấp module của body / hệ thống (ảnh hưởng mô phỏng)
    'dynUid', 'rgHsDepth', 'rgBeamHot', 'psyHsDepth', 'psyBeamHot', 'bmTick', 'cnTick', 'DTP_UID', 'WH_GEN', '_whUseCache', 'WH_HS_REC',
    'mvDyingVeh', 'CN_WATCH', 'GM_BRAIN', 'CL_BRAIN', 'PDX_TL', '_bigTrack', 'TAD_PEND', '_whCache', 'SH_AUTO_OBJ',
    // đếm ngược đầu hiệp (đóng băng theo tick)
    'RoundCountdown',
    // Sim: tick, mốc giờ, RNG, hàng đợi hẹn giờ
    'Sim.st',
];
// Trường không băm (chỉ để vẽ / mạng; mỗi máy tự tính)
const SNAP_HASH_SKIP_KEYS = new Set(['_nid', 'ghostHp', 'beat', 'info', '_fxOrphan', '_bodySelectionState']);
// Gốc không băm (vẫn lưu/khôi phục)
const SNAP_HASH_SKIP_ROOTS = new Set(['inputs', 'screenShake', 'RoundCountdown']);
// Dữ liệu tĩnh: không lưu, không băm
const SNAP_STATIC_NAMES = ['MODULES', 'EVOLUTIONS', 'BODY_GUIDES', 'GEARS', 'GEAR_BY_ID', 'GEAR_TIERS', 'GEAR_BODY_GROUPS', 'GEAR_CATEGORIES',
    'FULL_EVO_GATE', 'FULL_EVO_COMBOS', 'EVO_PATH_CONFIG', 'GENIUS_BLACK_MARKET', 'INVENTOR_SHOP', 'CREATOR_WORKSHOP', 'ENGINEER_DEPOT',
    'CharHooks', 'BulletHooks', 'C', 'NET_CLASSES', 'BODY_SHOPS'];
// (Chỉ dữ liệu thuần không đổi. KHÔNG đưa object chạy thật như GameFeel/ImpactFx vào đây: chúng giữ tham chiếu tới đạn/thùng
//  đang sống -> các object đó bị coi là tĩnh và không được lưu/khôi phục.)

let SNAP_STRICT = false; // debug: luôn quét trường thừa khi khôi phục
const Snapshot = (() => {
    const roots = [];
    let built = false;
    const statics = new WeakSet();
    const ctorSkip = new Map(); // constructor -> true nếu bỏ qua (DOM, canvas, audio, WeakMap...)

    function build() {
        if (built) return;
        built = true;
        for (const name of SNAP_ROOT_NAMES) {
            let get, set;
            try {
                get = new Function(`try { return typeof ${name.split('.')[0]} === 'undefined' ? undefined : ${name}; } catch (e) { return undefined; }`);
                set = new Function('v', `try { ${name} = v; } catch (e) { }`);
            } catch (e) { continue; }
            roots.push({ name, get, set, hash: !SNAP_HASH_SKIP_ROOTS.has(name) });
        }
        for (const name of SNAP_STATIC_NAMES) {
            let v;
            try { v = new Function(`return typeof ${name} === 'undefined' ? undefined : ${name};`)(); } catch (e) { v = undefined; }
            markStatic(v);
        }
    }
    function markStatic(v) {
        if (!v || (typeof v !== 'object' && typeof v !== 'function')) return;
        const st = [v];
        while (st.length) {
            const o = st.pop();
            if (statics.has(o)) continue;
            statics.add(o);
            if (typeof o === 'function') continue;
            if (skipObj(o)) continue;
            const vals = Array.isArray(o) ? o : Object.values(o);
            for (const x of vals) if (x && typeof x === 'object' && !statics.has(x)) st.push(x);
        }
    }
    function skipObj(o) {
        const c = o.constructor;
        if (c === Object || c === Array || c === undefined) return false;
        let s = ctorSkip.get(c);
        if (s === undefined) {
            s = false;
            try {
                s = (typeof Node !== 'undefined' && o instanceof Node)
                    || (typeof CanvasRenderingContext2D !== 'undefined' && o instanceof CanvasRenderingContext2D)
                    || (typeof OffscreenCanvas !== 'undefined' && o instanceof OffscreenCanvas)
                    || (typeof CanvasGradient !== 'undefined' && o instanceof CanvasGradient)
                    || (typeof CanvasPattern !== 'undefined' && o instanceof CanvasPattern)
                    || (typeof Path2D !== 'undefined' && o instanceof Path2D)
                    || (typeof ImageBitmap !== 'undefined' && o instanceof ImageBitmap)
                    || (typeof AudioContext !== 'undefined' && o instanceof AudioContext)
                    || (typeof AudioNode !== 'undefined' && o instanceof AudioNode)
                    || (typeof AudioBuffer !== 'undefined' && o instanceof AudioBuffer)
                    || o instanceof WeakMap || o instanceof WeakSet || o instanceof Promise
                    || (typeof Window !== 'undefined' && o instanceof Window)
                    || (typeof Event !== 'undefined' && o instanceof Event)
                    || ArrayBuffer.isView(o) && !(o instanceof Float64Array || o instanceof Float32Array || o instanceof Int32Array || o instanceof Uint8Array);
            } catch (e) { s = true; }
            ctorSkip.set(c, s);
        }
        return s;
    }

    // ---------- LƯU ----------
    // Kết quả: { b: [giá trị gốc], o: [object...], c: [bản chép...], k: [loại...] }
    function save() {
        build();
        const seen = new Set();
        const objs = [], copies = [], kinds = [], counts = [];
        const binds = new Array(roots.length);
        const stack = [];
        const visit = (v) => {
            if (v === null || typeof v !== 'object' || seen.has(v) || statics.has(v)) return;
            seen.add(v);
            if (skipObj(v)) return;
            stack.push(v);
        };
        for (let i = 0; i < roots.length; i++) { const v = roots[i].get(); binds[i] = v; visit(v); }
        while (stack.length) {
            const o = stack.pop();
            if (Array.isArray(o)) {
                const c = o.slice();
                objs.push(o); copies.push(c); kinds.push(1);
                for (let i = 0; i < c.length; i++) { const v = c[i]; if (v !== null && typeof v === 'object') visit(v); }
            } else if (o instanceof Map) {
                const c = Array.from(o);
                objs.push(o); copies.push(c); kinds.push(2);
                for (const [k, v] of c) { visit(k); visit(v); }
            } else if (o instanceof Set) {
                const c = Array.from(o);
                objs.push(o); copies.push(c); kinds.push(3);
                for (const v of c) visit(v);
            } else if (ArrayBuffer.isView(o)) {
                objs.push(o); copies.push(o.slice()); kinds.push(4);
            } else {
                const c = Object.assign({}, o);
                objs.push(o); copies.push(c); kinds.push(0);
                let n = 0;
                for (const k in c) { n++; const v = c[k]; if (v !== null && typeof v === 'object') visit(v); }
                counts[objs.length - 1] = n;
            }
        }
        return { b: binds, o: objs, c: copies, k: kinds, n: counts, tick: (typeof Sim !== 'undefined' ? Sim.st.tick : 0) };
    }

    // ---------- KHÔI PHỤC (tại chỗ) ----------
    function load(s) {
        build();
        const { o: objs, c: copies, k: kinds, n: counts } = s;
        for (let i = 0; i < objs.length; i++) {
            const o = objs[i], c = copies[i];
            switch (kinds[i]) {
                case 0: {
                    // số trường đổi -> có trường mới thêm sau lúc lưu: xoá (thêm+xoá cùng số trường hiếm, test 'roll' bắt được)
                    const ks = Object.keys(o);
                    if (SNAP_STRICT || ks.length !== counts[i]) for (let j = 0; j < ks.length; j++) if (!(ks[j] in c)) delete o[ks[j]];
                    try { Object.assign(o, c); } catch (e) { }
                    break;
                }
                case 1: {
                    const n = c.length;
                    if (o.length !== n) o.length = n;
                    for (let j = 0; j < n; j++) o[j] = c[j];
                    break;
                }
                case 2: o.clear(); for (const [k, v] of c) o.set(k, v); break;
                case 3: o.clear(); for (const v of c) o.add(v); break;
                case 4: o.set(c); break;
            }
        }
        for (let i = 0; i < roots.length; i++) {
            const r = roots[i];
            if (r.name.indexOf('.') < 0 && r.get() !== s.b[i]) r.set(s.b[i]);
        }
    }

    // ---------- BĂM (FNV-1a 32 bit, khoá sắp xếp, tham chiếu vòng = chỉ số) ----------
    const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
    function hash(opts) {
        build();
        const detail = opts && opts.detail; // trả về băm từng gốc (debug)
        const log = opts && opts.log;       // debug: ghi chuỗi khoá/giá trị đã băm
        let h = 0x811c9dc5;
        const mixI = (x) => { h ^= x & 0xff; h = Math.imul(h, 16777619); h ^= (x >>> 8) & 0xff; h = Math.imul(h, 16777619); h ^= (x >>> 16) & 0xff; h = Math.imul(h, 16777619); h ^= x >>> 24; h = Math.imul(h, 16777619); };
        const mixS = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } mixI(s.length); };
        const ids = new Map();
        const val = (v) => {
            if (log && (v === null || typeof v !== 'object')) log.push(typeof v === 'number' ? 'n' + v : typeof v === 'string' ? 's' + v.slice(0, 30) : String(v));
            switch (typeof v) {
                case 'number': if (v !== v) { mixI(16); return; } if (v === (v | 0)) { mixI(1); mixI(v); } else { f64[0] = v; mixI(2); mixI(u32[0]); mixI(u32[1]); } return;
                case 'string': mixI(3); mixS(v); return;
                case 'boolean': mixI(v ? 4 : 5); return;
                case 'undefined': mixI(6); return;
                case 'function': mixI(7); return;
                case 'object': break;
                default: mixI(8); return;
            }
            if (v === null) { mixI(9); return; }
            if (statics.has(v) || skipObj(v)) { mixI(10); return; }
            const id = ids.get(v);
            if (id !== undefined) { mixI(11); mixI(id); return; }
            ids.set(v, ids.size);
            if (Array.isArray(v) || ArrayBuffer.isView(v)) { mixI(12); mixI(v.length); for (let i = 0; i < v.length; i++) val(v[i]); return; }
            if (v instanceof Map) { mixI(13); mixI(v.size); for (const [k, x] of v) { val(k); val(x); } return; }
            if (v instanceof Set) { mixI(14); mixI(v.size); for (const x of v) val(x); return; }
            const keys = Object.keys(v).sort();
            mixI(15);
            if (v.constructor && v.constructor.name) mixS(v.constructor.name);
            for (const k of keys) {
                if (SNAP_HASH_SKIP_KEYS.has(k) || (k.charCodeAt(0) === 95 && k.charCodeAt(1) === 118)) continue; // '_v*' = chỉ để vẽ
                const x = v[k];
                if (typeof x === 'function') continue;
                if (log) log.push('.' + k);
                mixS(k); val(x);
            }
        };
        const per = detail ? {} : null;
        for (const r of roots) {
            if (!r.hash) continue;
            const h0 = h;
            mixS(r.name);
            val(r.get());
            if (per) per[r.name] = (h >>> 0).toString(16) + (h0 === h ? '' : '');
        }
        return per ? { h: h >>> 0, per } : (h >>> 0);
    }

    // Ghi trạng thái ra dạng phẳng "đường dẫn = giá trị" (debug lệch: so 2 máy tìm trường khác nhau)
    function dump(rootName, maxDepth = 400) {
        build();
        const out = {}; const seen = new Map();
        const walk = (v, path, d) => {
            if (v === null || typeof v !== 'object') { out[path] = typeof v === 'function' ? 'fn' : (typeof v === 'number' ? v : JSON.stringify(v)); return; }
            if (statics.has(v) || skipObj(v)) { out[path] = '#static'; return; }
            if (seen.has(v)) { out[path] = '@' + seen.get(v); return; }
            seen.set(v, path);
            if (d > maxDepth) { out[path] = '#deep'; return; }
            if (Array.isArray(v)) { out[path + '.length'] = v.length; v.forEach((x, i) => walk(x, path + '[' + i + ']', d + 1)); return; }
            if (v instanceof Map) { let i = 0; for (const [k, x] of v) walk(x, path + '{' + (typeof k === 'object' ? i : k) + '}', d + 1), i++; return; }
            if (v instanceof Set) { let i = 0; for (const x of v) walk(x, path + '{' + (i++) + '}', d + 1); return; }
            if (v.constructor && v.constructor !== Object) out[path + '.$c'] = v.constructor.name;
            for (const k of Object.keys(v).sort()) { if (SNAP_HASH_SKIP_KEYS.has(k) || k.startsWith('_v')) continue; walk(v[k], path + '.' + k, d + 1); }
        };
        for (const r of roots) if (r.hash && (!rootName || r.name === rootName)) walk(r.get(), r.name, 0);
        return out;
    }

    return { save, load, hash, dump, roots: () => (build(), roots), markStatic, _statics: statics };
})();
