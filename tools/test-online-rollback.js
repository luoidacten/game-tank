// Thử online THẬT 2 trang (LocalPeer qua BroadcastChannel) với độ trễ giả lập: netcode rollback.
// Cần server: python3 -m http.server 8765 --bind 127.0.0.1 (chạy ở thư mục repo).
// Mỗi cặp body: host tạo phòng riêng tư, guest vào, chọn body (đủ Evo), sẵn sàng, đánh 1 hiệp (phím ngẫu nhiên mỗi máy).
// Đo: số tick lùi trung bình / lớn nhất, số lần chờ, FPS, ping, số lần băm khớp / lệch, chế độ cuối hiệp.
// Chạy: node tools/test-online-rollback.js [độ trễ 1 chiều ms=60] [jitter ms=40] [mất gói RBI %=3] [cặp a:b,c:d...] [giây tối đa/hiệp=100]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const LAT = +(process.argv[2] || 60), JIT = +(process.argv[3] || 40), LOSS = +(process.argv[4] || 3) / 100;
const PAIRS = (process.argv[5] || 'basic:tank,sniper:ice,gemini:clone,chrononeo:creator,tsukiyo:joker,anh_kiem:phao_dien').split(',').map(x => x.split(':'));
const MAXS = +(process.argv[6] || 100);
const URL = 'http://localhost:8765/index.html?net=local';

// Bọc BroadcastChannel: gói dữ liệu LocalPeer đến trễ LAT ± JIT ms; gói phím RBI có thể mất (gói khác giữ thứ tự như kênh tin cậy)
const NETSIM = (cfg) => {
    const post = BroadcastChannel.prototype.postMessage;
    let last = 0;
    window.__net = { sent: 0, lost: 0 };
    // Có 2 đường cùng mang 1 gói (BroadcastChannel của onlineManager {payload} và LocalPeer {t:'data', d}), máy nhận lọc trùng
    // theo _seq -> mất gói / độ trễ quyết định theo _seq để 2 đường giống nhau.
    const rnd = (x) => { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
    const due = new Map();
    BroadcastChannel.prototype.postMessage = function (m) {
        const d = m && (m.payload || (m.t === 'data' ? m.d : null));
        if (!d || typeof d !== 'object' || d._seq === undefined) return post.call(this, m);
        const ty = d.type, seq = d._seq | 0;
        if (!due.has(seq)) {
            window.__net.sent++;
            const lost = ty === 'RBI' && rnd(seq * 7 + 1) < cfg.loss;
            if (lost) window.__net.lost++;
            let at = Date.now() + cfg.lat + (rnd(seq * 13 + 5) * 2 - 1) * cfg.jit;
            if (ty !== 'RBI') { at = Math.max(at, last); last = at; } // kênh tin cậy: không đảo thứ tự
            due.set(seq, lost ? -1 : at);
            if (due.size > 3000) for (const k of due.keys()) { due.delete(k); if (due.size < 2000) break; }
        }
        const at = due.get(seq);
        if (at < 0) return;
        const self = this;
        setTimeout(() => { try { post.call(self, m); } catch (e) { } }, Math.max(0, at - Date.now()));
    };
    // đếm FPS thật
    window.__fps = { n: 0, t0: 0 };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf((ts) => { window.__fps.n++; f(ts); });
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(pg, fn, arg, ms = 20000) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await pg.evaluate(fn, arg).catch(() => false)) return true; await sleep(150); }
    return false;
}

const PICK = ({ pid, body }) => {
    const p = pid === 'p1' ? p1 : p2;
    p.upgrades = [body, ...(EVOLUTIONS[body] || []).map(e => e.id), 'armor', 'damage'];
    p.gearPickedMilestones = [0, 1, 2, 3, 4, 5];
    onlineManager.sendLoadout(pid);
    handlePlayerReady(pid);
    onlineManager.sendReady(pid);
    return true;
};
// Phím ngẫu nhiên mỗi ~90ms (chạy bằng setInterval thật trong trang)
const DRIVE = () => {
    const pid = onlineManager.myPid();
    clearInterval(window.__drv);
    window.__drv = setInterval(() => {
        if (gameState.phase !== 'playing') return;
        const i = inputs[pid];
        const r = Math.random();
        if (r < 0.15) { i.l = true; i.r = false; } else if (r < 0.3) { i.r = true; i.l = false; } else if (r < 0.4) { i.l = i.r = false; }
        if (Math.random() < 0.25) i.s = !i.s;
        i.k = Math.random() < 0.06;
    }, 90);
    return true;
};
const STAT = () => {
    const R = Rollback, s = R.s;
    const f = window.__fps; const now = performance.now ? Sim.realPerf() : 0;
    const fps = f.t0 ? f.n / ((now - f.t0) / 1000) : 0; f.n = 0; f.t0 = now;
    return {
        active: R.active, phase: gameState.phase, tick: typeof Sim !== 'undefined' ? Sim.st.tick : 0, ping: onlineManager.pingMs, fps,
        stat: s ? { ...s.stat, recent: undefined, delay: s.delay, desyncs: s.desyncs, resyncs: s.resyncs, hashOk: s.hashOk || 0, adv: s.adv } : null,
        last: R.lastStat ? { ...R.lastStat, recent: undefined } : null,
        score: [gameState.p1Score, gameState.p2Score], net: window.__net,
    };
};

(async () => {
    const browser = await chromium.launch({ args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
    const summary = [];
    let n = 0;
    for (const [a, b] of PAIRS) {
        n++;
        const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
        const H = await ctx.newPage(), G = await ctx.newPage();
        const errs = [];
        for (const [pg, nm] of [[H, 'H'], [G, 'G']]) {
            pg.on('pageerror', e => errs.push(nm + ': ' + e.message));
            pg.on('console', m => { if (m.type() === 'warning' && /Rollback/.test(m.text())) errs.push(nm + ' warn: ' + m.text()); });
            await pg.addInitScript(NETSIM, { lat: LAT, jit: JIT, loss: LOSS });
            if (process.env.RBDEBUG) await pg.addInitScript('window.__rbDebug = true;');
            await pg.goto(URL);
        }
        await sleep(800);
        const code = 'RB' + Date.now().toString(36).slice(-4).toUpperCase() + n;
        await H.evaluate(([c, NETMODE]) => { localStorage.setItem('cy_netcode', NETMODE); onlineManager.createRoom({ code: c, pw: 'abc', winScore: 1 }); }, [code, process.env.NETMODE || 'rollback']);
        await sleep(1200);
        await G.evaluate(c => onlineManager.joinRoom('CY-' + c, 'abc'), code);
        const joined = await waitFor(H, () => onlineManager.playersLobbyData.length >= 2 && (!onlineManager.elect || onlineManager.elect.done));
        if (!joined) { console.log(`${a} vs ${b}: KHÔNG KẾT NỐI ĐƯỢC`); summary.push({ a, b, ok: false }); await ctx.close(); continue; }
        await sleep(500);
        // máy chủ có thể đã được bầu lại (máy mạnh hơn) -> tìm trang nào đang là host
        const roleH = await H.evaluate(() => onlineManager.role);
        const [HOST, GUEST] = roleH === 'host' ? [H, G] : [G, H];
        await HOST.evaluate(() => onlineManager.hostStartMatch());
        await waitFor(HOST, () => gameState.phase === 'upgrade');
        await waitFor(GUEST, () => gameState.phase === 'upgrade');
        await sleep(600);
        if (process.env.RBDEBUG) console.log('   gearTiers', await HOST.evaluate(() => JSON.stringify([gameState.matchGearTiers, p1.gearTiers, p2.gearTiers])), await GUEST.evaluate(() => JSON.stringify([gameState.matchGearTiers, p1.gearTiers, p2.gearTiers])));
        await HOST.evaluate(PICK, { pid: 'p1', body: a });
        await GUEST.evaluate(PICK, { pid: 'p2', body: b });
        const started = await waitFor(HOST, () => gameState.phase === 'playing', null, 10000) && await waitFor(GUEST, () => gameState.phase === 'playing', null, 10000);
        if (!started) {
            const dbg = () => ({ role: onlineManager.role, phase: gameState.phase, r1: gameState.p1Ready, r2: gameState.p2Ready, u1: p1 && p1.upgrades, u2: p2 && p2.upgrades, can1: canPlayerReady('p1'), can2: canPlayerReady('p2') });
            console.log(JSON.stringify(await HOST.evaluate(dbg)), JSON.stringify(await GUEST.evaluate(dbg)));
            console.log(`${a} vs ${b}: KHÔNG VÀO HIỆP`, errs.slice(0, 3)); summary.push({ a, b, ok: false }); await ctx.close(); continue; }
        await HOST.evaluate(DRIVE); await GUEST.evaluate(DRIVE);
        if (process.env.RBDEBUG) {
            await sleep(500);
            const [da, db] = [await HOST.evaluate(() => Rollback.dump0 || {}), await GUEST.evaluate(() => Rollback.dump0 || {})];
            const diff = [];
            for (const k of new Set([...Object.keys(da), ...Object.keys(db)])) if (String(da[k]) !== String(db[k])) diff.push(`${k}: ${da[k]} | ${db[k]}`);
            const info = () => JSON.stringify([onlineManager.role, p1.upgrades[0], p2.upgrades[0], p1.weapon, p2.weapon]);
            console.log('   vai/body', await HOST.evaluate(info), await GUEST.evaluate(info));
            console.log('   khác nhau ở tick 0 (' + diff.length + '):\n    ' + diff.slice(0, 40).join('\n    '));
        }
        await HOST.evaluate(STAT); await GUEST.evaluate(STAT);
        const fpsH = [], fpsG = [];
        let sh = null, sg = null, wasRB = false;
        const t0 = Date.now();
        while (Date.now() - t0 < MAXS * 1000) {
            await sleep(2000);
            sh = await HOST.evaluate(STAT); sg = await GUEST.evaluate(STAT);
            wasRB = wasRB || sh.active;
            if (sh.phase === 'playing') { fpsH.push(sh.fps); fpsG.push(sg.fps); }
            if (sh.phase !== 'playing' && sg.phase !== 'playing') break;
        }
        await sleep(1500);
        sh = await HOST.evaluate(STAT); sg = await GUEST.evaluate(STAT);
        const avg = x => x.length ? x.reduce((p, q) => p + q, 0) / x.length : 0;
        const L = (st) => st.last || st.stat || {};
        const lh = L(sh), lg = L(sg);
        const rbAvg = st => st.rb ? (st.rbTicks / st.rb) : 0;
        const r = {
            a, b, ok: wasRB && !lh.desyncs && !lg.desyncs && lh.reason !== 'downgrade' && lg.reason !== 'downgrade',
            ended: sh.phase !== 'playing', reasonH: lh.reason, reasonG: lg.reason, ticks: lh.ticks,
            ping: sh.ping, delay: [lh.delay, lg.delay],
            rb: [lh.rb, lg.rb], rbAvg: [rbAvg(lh).toFixed(2), rbAvg(lg).toFixed(2)], rbMax: [lh.rbMax, lg.rbMax], stalls: [lh.stalls, lg.stalls],
            hashOk: [lh.hashOk, lg.hashOk], desync: [lh.desyncs, lg.desyncs], resync: [lh.resyncs, lg.resyncs],
            fps: [avg(fpsH).toFixed(0), avg(fpsG).toFixed(0)], score: sh.score, lost: [sh.net.lost, sg.net.lost],
        };
        summary.push(r);
        console.log(`${r.ok ? 'ĐẠT ' : 'LỖI '} ${a} vs ${b}: kết thúc=${r.ended} (${r.reasonH}/${r.reasonG}) tick=${r.ticks} ping=${r.ping}ms trễ=${r.delay} lùi TB=${r.rbAvg} max=${r.rbMax} số lần=${r.rb} chờ=${r.stalls} băm khớp=${r.hashOk} lệch=${r.desync} sửa=${r.resync} FPS=${r.fps} mất RBI=${r.lost} tỉ số=${r.score}`);
        if (errs.length) console.log('   ', [...new Set(errs)].slice(0, 5).join('\n    '));
        await ctx.close();
    }
    const ok = summary.filter(x => x.ok).length;
    console.log(`== ${ok}/${summary.length} cặp đạt (trễ ${LAT}±${JIT}ms 1 chiều, mất ${LOSS * 100}% gói phím)`);
    await browser.close();
})();
