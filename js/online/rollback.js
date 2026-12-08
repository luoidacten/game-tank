// ==========================================
// Rollback netcode (kiểu GGPO) cho trận 1v1 online
// ------------------------------------------
// Cả 2 máy cùng mô phỏng XÁC ĐỊNH (js/core/sim.js) từ cùng trạng thái đầu hiệp (seed + mốc giờ host gửi trong START_ROUND).
// Mỗi máy gửi phím của mình theo số tick (gói RBI, kèm các tick chưa được xác nhận để chống mất gói), trễ phím 1–2 tick.
// Chưa có phím đối thủ -> đoán = phím cuối. Phím thật khác dự đoán -> khôi phục state ở tick đó (Snapshot) rồi mô phỏng lại tới hiện tại.
// Cửa sổ dự đoán tối đa MAX_PRED tick (vượt thì chờ); máy chạy trước tự chậm lại (time sync).
// Chống lệch: mỗi HASH_EVERY tick 2 máy gửi băm state (RBH); lệch -> host gửi ảnh chụp đầy đủ (RBW, NetState.captureWorld),
// lệch nhiều lần -> hiệp đó chuyển về chế độ cũ host-authoritative.
// Cờ chọn chế độ: localStorage 'cy_netcode' = 'rollback' (mặc định) | 'host' — host quyết định, gửi kèm START_ROUND.
// Shop / chọn body / G.E.A.R giữa hiệp giữ cơ chế cũ; rollback chỉ trong lúc đánh (kể cả cảnh kết liễu).
// ==========================================
const Rollback = {
    MAX_PRED: 8,       // số tick tối đa được chạy trước phím đối thủ
    HASH_EVERY: 60,    // băm kiểm tra lệch mỗi 60 tick
    KEEP: 48,          // số ảnh chụp giữ lại
    MAX_DESYNC: 2,     // lệch quá số lần này trong 1 hiệp -> về chế độ host

    active: false,
    pending: null,     // cấu hình phiên chờ startRound() kế tiếp: { seed, base }
    s: null,           // trạng thái phiên

    mode() {
        let v = null;
        try { v = localStorage.getItem('cy_netcode'); } catch (e) { }
        return v === 'host' ? 'host' : 'rollback';
    },
    setMode(v) { try { localStorage.setItem('cy_netcode', v === 'host' ? 'host' : 'rollback'); } catch (e) { } this.hudUpdate(true); },

    // ---------- Bắt đầu / kết thúc ----------
    // Host: gọi trong sendStartRound -> trả cấu hình gửi kèm START_ROUND (null = chế độ cũ)
    hostPrepare() {
        if (this.mode() !== 'rollback' || typeof Sim === 'undefined' || typeof Snapshot === 'undefined') { this.pending = null; return null; }
        const cfg = { seed: (Math.random() * 0x7fffffff) | 0, base: Math.round(Sim.realNow()), gs: {} };
        // trường gameState host quyết định (trừ phase): guest đặt y hệt trước khi vào hiệp
        if (typeof NET_GAMESTATE_KEYS !== 'undefined') for (const k of NET_GAMESTATE_KEYS) if (k !== 'phase' && gameState[k] !== undefined) cfg.gs[k] = gameState[k];
        this.pending = cfg;
        return cfg;
    },
    // Guest: nhận START_ROUND có rb
    guestPrepare(rb) {
        this.pending = rb && typeof rb.seed === 'number' ? { seed: rb.seed, base: rb.base } : null;
        if (this.pending && rb.gs) for (const k of Object.keys(rb.gs)) gameState[k] = JSON.parse(JSON.stringify(rb.gs[k]));
    },

    // Bọc startRound: có cấu hình chờ -> chạy startRound trong ngữ cảnh mô phỏng rồi mở phiên
    wrapStartRound(orig) {
        const self = this;
        return function () {
            const cfg = self.pending;
            self.pending = null;
            if (self.active) self.stop('new_round');
            const om = typeof onlineManager !== 'undefined' ? onlineManager : null;
            if (!cfg || !om || !om.isOnline || om.spectator) return orig.apply(this, arguments);
            gameState.mapPreselected = true; // map do host chọn (đã có trong gameState.currentMap)
            delete gameState.rbEndW; delete gameState.rbEndAt;
            Sim.begin(cfg.seed, cfg.base);
            Sim.hostView = true;
            let r;
            self.starting = true;
            try { r = Sim.run(() => orig.apply(this, arguments)); }
            catch (e) { console.warn('Rollback startRound', e); Sim.end(); Sim.hostView = false; return; }
            finally { self.starting = false; }
            self.start(cfg);
            return r;
        };
    },

    start(cfg) {
        const om = onlineManager;
        const rtt = om.pingMs || 80;
        this.s = {
            me: om.role === 'guest' ? 1 : 0,          // 0 = p1 (host), 1 = p2 (guest)
            // Trễ phím & cửa sổ dự đoán theo ping: 1 chiều ow tick. Ping thấp: trễ 1-2, đoán 8.
            // Ping cao (máy chủ chuyển tiếp ~500ms): trễ phím tới 6 tick (100ms) + đoán tới 14 tick, đỡ phải chờ.
            delay: Math.max(rtt < 70 ? 1 : 2, Math.min(6, Math.ceil(rtt / 2 / Sim.TICK_MS) - this.MAX_PRED)),
            pred: Math.max(this.MAX_PRED, Math.min(14, Math.ceil(rtt / 2 / Sim.TICK_MS) + 2 - Math.max(rtt < 70 ? 1 : 2, Math.min(6, Math.ceil(rtt / 2 / Sim.TICK_MS) - this.MAX_PRED)))),
            local: [], remote: [], used: [],
            remoteMax: -1,                             // tick cao nhất mà mọi phím đối thủ <= nó đã có
            floor: 0,                                  // không lùi về trước tick này (sau khi nhận ảnh chụp sửa lệch)
            snaps: new Map(),
            acked: -1,                                 // đối thủ đã nhận phím của mình tới tick này
            rbFrom: Infinity,
            acc: 0, lastTs: 0, frames: 0,
            remoteTick: 0, remoteTickAt: 0, adv: 0,
            myHash: new Map(), theirHash: new Map(), hashPending: [],
            desyncs: 0, resyncs: 0,
            stat: { rb: 0, rbTicks: 0, rbMax: 0, frames: 0, stalls: 0, simMs: 0, recent: [] },
            lastSend: 0, lastLocalSent: -1,
            ended: false, finalized: false,
            seed: cfg.seed,
        };
        this.active = true;
        this.live = { l: false, r: false, s: false, k: false };
        // tick 0: băm trạng thái đầu hiệp ngay (mọi phím < 0 đều "đã xác nhận")
        if (window.__rbDebug) this.dump0 = Snapshot.dump(); // debug: so trạng thái đầu hiệp 2 máy
        this.recordHash(0, Snapshot.hash());
        if (typeof NetState !== 'undefined') NetState.resetDelta();
        this.hudShow(true);
    },

    // reason: 'end' | 'downgrade' | 'disconnect' | 'new_round' | 'round_end_msg'
    stop(reason) {
        if (!this.active) return;
        this.active = false;
        const s = this.s;
        if (s) this.lastStat = Object.assign({ reason, delay: s.delay, desyncs: s.desyncs, resyncs: s.resyncs, ticks: Sim.st.tick }, s.stat);
        Sim.hostView = false;
        const perfSim = performance.now();
        Sim.end();
        // performance.now() trong phiên là đồng hồ mô phỏng (mốc kiểu Date.now) -> đổi các mốc đang chạy sang đồng hồ thật
        const dPerf = performance.now() - perfSim;
        if (dPerf && typeof RoundCountdown !== 'undefined' && RoundCountdown.on) RoundCountdown.t0 += dPerf;
        const om = typeof onlineManager !== 'undefined' ? onlineManager : null;
        if (reason === 'downgrade' && om) {
            // Về chế độ cũ giữa hiệp: host gửi keyframe, guest dự đoán xe mình như trước
            if (typeof NetState !== 'undefined') NetState.resetDelta();
            if (om.role === 'guest') om.resetNetPrediction();
            lastFixedLoopTime = 0; fixedPhysicsAccumulator = 0;
        }
        this.s = null;
        this.hudUpdate(true);
    },

    // ---------- Phím ----------
    code(inp) { return (inp.l ? 1 : 0) | (inp.r ? 2 : 0) | (inp.s ? 4 : 0) | (inp.k ? 8 : 0); },
    setInp(inp, c) { inp.l = !!(c & 1); inp.r = !!(c & 2); inp.s = !!(c & 4); inp.k = !!(c & 8); },
    myPid() { return this.s.me === 0 ? 'p1' : 'p2'; },
    remoteCodeFor(t) {
        const s = this.s;
        const c = s.remote[t];
        if (c !== undefined) return c;
        // đoán = phím cuối đã biết
        for (let i = Math.min(t, s.remote.length - 1); i >= 0 && i >= t - 240; i--) if (s.remote[i] !== undefined) return s.remote[i];
        return 0;
    },
    applyInputs(t) {
        const s = this.s;
        const lc = s.local[t] || 0, rc = this.remoteCodeFor(t);
        s.used[t] = rc;
        const mine = s.me === 0 ? inputs.p1 : inputs.p2, theirs = s.me === 0 ? inputs.p2 : inputs.p1;
        this.setInp(mine, lc); this.setInp(theirs, rc);
    },

    // ---------- 1 tick mô phỏng ----------
    simTick() {
        if (gameState.rbEndW !== undefined) return; // hiệp đã kết thúc trong mô phỏng: đóng băng chờ xác nhận
        if (typeof RoundCountdown !== 'undefined' && RoundCountdown.holding()) return; // đếm ngược theo tick
        if (gameState.phase === 'playing' || fatalCinematic.active) tickPhysics();
    },
    stepOne(t, save) {
        const s = this.s;
        if (save) { s.snaps.set(t, Snapshot.save()); if (s.snaps.size > this.KEEP) { for (const k of s.snaps.keys()) { if (k < t - this.KEEP) s.snaps.delete(k); else break; } } }
        this.applyInputs(t);
        // băm kiểm tra lệch: trạng thái trước tick t, khi mọi phím < t đã chắc chắn
        if (t % this.HASH_EVERY === 0 && t > 0 && !s.myHash.has(t)) {
            if (s.remoteMax >= t - 1) this.recordHash(t, Snapshot.hash());
            else if (!s.hashPending.includes(t)) s.hashPending.push(t);
        }
        Sim.step(() => this.simTick());
    },

    // ---------- Vòng khung hình (thay gameLoop khi active) ----------
    frame(ts) {
        const s = this.s;
        if (!s) return;
        const realT = Sim.realPerf();
        if (!s.lastTs) s.lastTs = realT;
        let dt = realT - s.lastTs; s.lastTs = realT;
        if (dt > 250) dt = 250; if (dt < 0) dt = 0;
        if (typeof PerfMonitor !== 'undefined') PerfMonitor.sample(dt);
        const t0 = realT;
        const om = onlineManager;
        // phím đang giữ của máy này (controls.js ghi vào inputs[myPid])
        const mine = inputs[this.myPid()];
        this.live.l = mine.l; this.live.r = mine.r; this.live.s = mine.s; this.live.k = !!mine.k;

        const paused = typeof OnlineSocial !== 'undefined' && OnlineSocial.isPaused && OnlineSocial.isPaused();
        try {
            // 1) phím thật khác dự đoán -> lùi & mô phỏng lại
            this.doRollback();
            // 2) chạy tick mới
            if (!paused && !s.ended) {
                s.acc += dt;
                // time sync: máy chạy trước đối thủ thì chậm lại một chút
                if (s.adv > 1.5 && s.frames % (s.adv > 3 ? 3 : 8) === 0) s.acc -= Sim.TICK_MS * 0.5;
                let n = 0;
                while (s.acc >= Sim.TICK_MS && n < 4) {
                    const t = Sim.st.tick;
                    if (t - s.remoteMax > s.pred) { s.stat.stalls++; s.acc = Math.min(s.acc, Sim.TICK_MS * 2); break; }
                    if (s.pendingResync && s.pendingResync.t <= t) { const d = s.pendingResync; s.pendingResync = null; d.t = t; this.onResync(d); }
                    s.local[t + s.delay] = this.code(this.live);
                    for (let i = t; i < t + s.delay; i++) if (s.local[i] === undefined) s.local[i] = s.local[i - 1] || 0;
                    this.stepOne(t, true);
                    this.afterRealTick(t);
                    s.acc -= Sim.TICK_MS; n++;
                }
                if (s.acc > Sim.TICK_MS * 4) s.acc = Sim.TICK_MS * 4;
            } else s.acc = 0;
            this.checkHashes();
            this.sendInputs();
            this.checkEnd();
        } catch (e) {
            console.warn('Rollback frame', e);
            this.downgrade('lỗi: ' + e.message);
        }
        // trả phím đang giữ về inputs (controls.js chỉ ghi khi nhấn / nhả)
        if (this.active) { mine.l = this.live.l; mine.r = this.live.r; mine.s = this.live.s; mine.k = this.live.k; }
        if (this.s) {
            s.frames++; s.stat.frames++;
            s.stat.simMs = s.stat.simMs * 0.95 + (Sim.realPerf() - t0) * 0.05;
            Sim.alphaMs = Math.max(0, Math.min(Sim.TICK_MS - 0.01, s.acc));
        }
        if (om.role === 'guest') om.applyGuestLocalEffects();
        renderFrame();
        this.hudUpdate();
        if (this.active || gameState.phase === 'playing' || fatalCinematic.active) animationId = requestAnimationFrame(gameLoop);
    },

    // Sau mỗi tick chạy lần đầu (không phải mô phỏng lại): gửi ảnh chụp cho khán giả (host)
    afterRealTick(t) {
        const om = onlineManager;
        if (om.role !== 'host' || typeof NetSpec === 'undefined' || !NetSpec.n) return;
        NetState.recording = true;
        if (t % 2) { NetState.noteTickBullets(); return; }
        try { NetSpec.fwd({ type: 'SYNC', world: NetState.captureSync(), ev: NetState.flushEvents() }); }
        catch (e) { NetState.resetDelta(); }
    },

    doRollback() {
        const s = this.s;
        if (s.rbFrom === Infinity) return;
        const from = Math.max(s.rbFrom, s.floor);
        s.rbFrom = Infinity;
        const present = Sim.st.tick;
        if (from >= present) return;
        const snap = s.snaps.get(from);
        if (!snap) { this.onDesync(from, 'không còn ảnh chụp để lùi'); return; }
        Snapshot.load(snap);
        Sim.resim = true;
        try {
            for (let t = from; t < present; t++) this.stepOne(t, true);
        } finally { Sim.resim = false; }
        const n = present - from;
        s.stat.rb++; s.stat.rbTicks += n; if (n > s.stat.rbMax) s.stat.rbMax = n;
        s.stat.recent.push(n); if (s.stat.recent.length > 120) s.stat.recent.shift();
    },

    // ---------- Gửi / nhận phím ----------
    sendInputs(force) {
        const s = this.s;
        if (!s) return;
        const last = Sim.st.tick - 1 + s.delay; // tick cao nhất đã có phím của mình
        const from = Math.max(s.acked + 1, last - 120, 0);
        const now = Sim.realNow();
        if (!force && last <= s.lastLocalSent && now - s.lastSend < 100) return;
        let k = '';
        for (let t = from; t <= last; t++) k += (s.local[t] || 0).toString(16);
        s.lastSend = now; s.lastLocalSent = last;
        onlineManager.sendNetworkMessage({ type: 'RBI', s: from, k, t: Sim.st.tick, a: s.remoteMax });
    },
    onInputs(d) {
        const s = this.s;
        if (typeof d.a === 'number' && d.a > s.acked) s.acked = d.a;
        if (typeof d.t === 'number') { s.remoteTick = d.t; s.remoteTickAt = Sim.realNow(); }
        const k = String(d.k || ''), from = d.s | 0, present = Sim.st.tick;
        for (let i = 0; i < k.length; i++) {
            const t = from + i;
            if (t < 0 || s.remote[t] !== undefined) continue;
            const c = parseInt(k[i], 16) || 0;
            s.remote[t] = c;
            if (t < present && t >= s.floor && s.used[t] !== c) s.rbFrom = Math.min(s.rbFrom, t);
        }
        while (s.remote[s.remoteMax + 1] !== undefined) s.remoteMax++;
        // time sync: ước lượng tick hiện tại của đối thủ = tick nó gửi + nửa ping
        const est = s.remoteTick + (onlineManager.pingMs || 0) / 2 / Sim.TICK_MS;
        s.adv = s.adv * 0.9 + (present - est) * 0.1;
    },

    // ---------- Chống lệch ----------
    recordHash(t, h) {
        const s = this.s;
        s.myHash.set(t, h);
        onlineManager.sendNetworkMessage({ type: 'RBH', t, h, e: s.resyncs });
        this.compareHash(t);
    },
    compareHash(t) {
        const s = this.s;
        if (!s.myHash.has(t) || !s.theirHash.has(t)) return;
        const a = s.myHash.get(t), b = s.theirHash.get(t);
        s.myHash.delete(t); s.theirHash.delete(t);
        if (a !== b) this.onDesync(t, 'băm khác'); else s.stat.hashOk = (s.stat.hashOk || 0) + 1;
    },
    // Băm hoãn: tick t đã chắc chắn -> nạp ảnh chụp trước tick t, băm, trả lại hiện tại
    checkHashes() {
        const s = this.s;
        if (!s || !s.hashPending.length) return;
        for (let i = 0; i < s.hashPending.length; i++) {
            const t = s.hashPending[i];
            if (s.remoteMax < t - 1 || s.rbFrom !== Infinity) continue;
            s.hashPending.splice(i--, 1);
            const snap = s.snaps.get(t);
            if (!snap) continue;
            const cur = Snapshot.save();
            Snapshot.load(snap);
            const h = Snapshot.hash();
            Snapshot.load(cur);
            this.recordHash(t, h);
        }
    },
    onDesync(t, why) {
        const s = this.s;
        s.desyncs++;
        console.warn('Rollback: lệch đồng bộ tại tick', t, why);
        if (s.desyncs > this.MAX_DESYNC) { this.downgrade('lệch đồng bộ ' + s.desyncs + ' lần'); return; }
        if (onlineManager.role === 'host') this.sendResync();
    },
    // Host: gửi ảnh chụp đầy đủ ở tick đã chắc chắn gần nhất có ảnh chụp
    sendResync() {
        const s = this.s;
        const present = Sim.st.tick;
        let t = -1, w;
        if (s.remoteMax >= present - 1) t = present; // trạng thái hiện tại đã chắc chắn
        else for (const k of s.snaps.keys()) if (k <= s.remoteMax + 1 && k > t) t = k;
        if (t < 0) { this.downgrade('không có ảnh chụp để sửa lệch'); return; }
        const cur = t === present ? null : Snapshot.save();
        if (cur) Snapshot.load(s.snaps.get(t));
        try { w = NetState.captureWorld(); } catch (e) { w = null; }
        const r = Sim.st.r.slice();
        if (cur) Snapshot.load(cur);
        if (!w) { this.downgrade('không chụp được thế giới'); return; }
        s.resyncs++;
        s.myHash.clear(); s.theirHash.clear();
        onlineManager.sendNetworkMessage({ type: 'RBW', t, w, r, e: s.resyncs });
    },
    // Guest: áp ảnh chụp của host ở tick t rồi mô phỏng lại tới hiện tại
    onResync(d) {
        const s = this.s;
        const t = d.t | 0, present = Sim.st.tick;
        if (t > present) { s.pendingResync = d; return; } // máy này chạy sau: áp khi tới tick t
        const snap = t === present ? null : s.snaps.get(t);
        if (!snap && t !== present) { this.downgrade('không áp được ảnh chụp sửa lệch'); return; }
        if (snap) Snapshot.load(snap);
        try { NetState.applyWorld(d.w); } catch (e) { this.downgrade('ảnh chụp sửa lệch lỗi'); return; }
        if (Array.isArray(d.r)) for (let i = 0; i < 4; i++) Sim.st.r[i] = d.r[i] | 0;
        s.resyncs = typeof d.e === 'number' ? d.e : s.resyncs + 1;
        // trạng thái ở t đã đúng với phím thật của cả 2 -> không lùi về trước t nữa
        s.floor = t;
        for (const k of [...s.snaps.keys()]) if (k < t) s.snaps.delete(k);
        s.myHash.clear(); s.theirHash.clear();
        Sim.resim = true;
        try { for (let i = t; i < present; i++) this.stepOne(i, true); }
        finally { Sim.resim = false; }
    },
    downgrade(why) {
        if (!this.active) return;
        console.warn('Rollback -> chế độ host:', why);
        onlineManager.sendNetworkMessage({ type: 'RBX', why: String(why).slice(0, 80) });
        this.stop('downgrade');
        if (typeof addFloatingText === 'function' && typeof canvas !== 'undefined') addFloatingText(canvas.width / 2, canvas.height / 2, 'ĐỒNG BỘ LẠI (HOST)', '#facc15', 14);
    },

    // ---------- Kết thúc hiệp ----------
    // endRound trong lúc mô phỏng: chỉ ghi lại (có thể bị lùi), chốt khi tick đó đã chắc chắn
    interceptEndRound(winnerId) {
        if (gameState.rbEndW === undefined) { gameState.rbEndW = winnerId; gameState.rbEndAt = Sim.st.tick; }
    },
    checkEnd() {
        const s = this.s;
        if (!s || gameState.rbEndW === undefined) return;
        if (s.remoteMax < gameState.rbEndAt || s.rbFrom !== Infinity) return; // còn có thể bị lùi
        s.ended = true;
        if (onlineManager.role !== 'host' || s.finalized) return; // guest chờ ROUND_END của host
        s.finalized = true;
        const w = gameState.rbEndW;
        delete gameState.rbEndW; delete gameState.rbEndAt;
        this.stop('end');
        endRound(w);
    },

    // ---------- Tin nhắn ----------
    onMessage(d) {
        switch (d.type) {
            case 'RBI': if (this.active) this.onInputs(d); return true;
            case 'RBH':
                // e = số lần sửa lệch của bên gửi: băm của "đời" state cũ (trước ảnh chụp sửa lệch) thì bỏ
                if (this.active && (d.e | 0) === this.s.resyncs) { this.s.theirHash.set(d.t, d.h); this.compareHash(d.t); }
                return true;
            case 'RBW': if (this.active && onlineManager.role === 'guest') this.onResync(d); return true;
            case 'RBX': if (this.active) { console.warn('Rollback: đối thủ về chế độ host', d.why); this.stop('downgrade'); } return true;
        }
        return false;
    },

    // ---------- HUD debug (ping + số tick lùi) ----------
    hudEl: null, hudAt: 0,
    hudShow(on) {
        let hide = false;
        try { hide = localStorage.getItem('cy_rbhud') === '0'; } catch (e) { }
        if (!this.hudEl) {
            const el = document.createElement('div');
            el.id = 'rbHud';
            el.title = 'Netcode rollback: ping · số tick lùi TB/lớn nhất · trễ phím · chờ · lệch (nhấp để ẩn)';
            el.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:9999;font:10px/1.2 monospace;color:#9fe;background:rgba(0,0,0,.55);padding:2px 5px;border-radius:4px;pointer-events:auto;cursor:pointer;white-space:nowrap';
            el.addEventListener('click', () => { try { localStorage.setItem('cy_rbhud', '0'); } catch (e) { } el.style.display = 'none'; });
            document.body.appendChild(el);
            this.hudEl = el;
        }
        this.hudEl.style.display = on && !hide ? 'block' : 'none';
    },
    hudUpdate(force) {
        if (!this.hudEl) return;
        const now = Sim.realNow();
        if (!force && now - this.hudAt < 250) return;
        this.hudAt = now;
        const om = typeof onlineManager !== 'undefined' ? onlineManager : null;
        if (!this.active || !this.s) {
            if (om && om.isOnline && om.matchActive && gameState.phase === 'playing') this.hudEl.textContent = `HOST · ${om.pingMs || 0}ms`;
            else this.hudEl.style.display = 'none';
            return;
        }
        const s = this.s, st = s.stat;
        const avg = st.recent.length ? (st.recent.reduce((a, b) => a + b, 0) / st.recent.length) : 0;
        this.hudEl.textContent = `RB ${om.pingMs || 0}ms · lùi ${avg.toFixed(1)}/${st.rbMax} · trễ ${s.delay} · chờ ${st.stalls} · lệch ${s.desyncs} · ${st.simMs.toFixed(1)}ms`;
    },
};

// ---------- Gắn vào game ----------
(function () {
    // startRound: bọc ngoài cùng (sau round-countdown.js) để đếm ngược cũng chạy trong ngữ cảnh mô phỏng
    startRound = Rollback.wrapStartRound(startRound);
    // endRound trong tick của phiên rollback -> chỉ ghi lại
    const er = endRound;
    endRound = function (winnerId) {
        if (Rollback.active && Sim.inTick) return Rollback.interceptEndRound(winnerId);
        return er.apply(this, arguments);
    };
    // Đếm ngược đầu hiệp: trong phiên rollback luôn bật (2 máy phải đóng băng cùng số tick)
    if (typeof RoundCountdown !== 'undefined') {
        const en = RoundCountdown.enabled.bind(RoundCountdown);
        RoundCountdown.enabled = function () { return (Rollback.active || Rollback.starting) && !window.__noCountdown ? true : en(); };
    }
})();
