// Kiểm tra mô phỏng XÁC ĐỊNH (thước đo chính của netcode rollback).
// Chế độ 'lock' (mặc định): 2 trang cùng seed + cùng chuỗi phím ngẫu nhiên cho từng body (Evo 1–4, Skill, Nộ, kết liễu);
//   trang A vẽ mỗi tick, trang B vẽ mỗi 4 tick (giả lập FPS khác nhau). So băm Snapshot.hash() mỗi CHUNK tick -> phải khớp 100%.
// Chế độ 'roll': 1 trang, mỗi CHUNK tick: lưu state -> chạy CHUNK tick (có vẽ) -> băm A -> khôi phục -> chạy lại (không vẽ,
//   Sim.resim) -> băm B -> phải bằng A (kiểm tra saveState/loadState đầy đủ). Đo thời gian save/load/tick.
// Chạy: node tools/test-determinism.js [lock|roll|all] [body1,body2,...] [số trang song song]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const DIR = path.resolve(__dirname, '..');
const SIM = fs.readFileSync(path.join(__dirname, 'sim.js'), 'utf8');
const INIT = SIM.slice(SIM.indexOf('const INIT = `') + 14, SIM.indexOf('`;', SIM.indexOf('const INIT = `')));
const MODE = process.argv[2] || 'all';
const ONLY = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : null;
const WORKERS = +(process.argv[4] || 3);
const TRACE_ON = !!process.env.TRACE;
const CHUNK = 30, MAX_TICKS = 3000, RAGE_AT = [240, 900], KILL_AT = 1500;

// PRNG phía node để sinh chuỗi phím (giống nhau cho 2 trang)
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genInputs(seed, n) {
    const r = mulberry(seed);
    const out = [];
    const st = [{ m: 0, s: 0, sl: 0, k: 0 }, { m: 0, s: 0, sl: 0, k: 0 }];
    for (let t = 0; t < n; t++) {
        let code = 0;
        st.forEach((p, i) => {
            if (r() < 0.07) p.m = Math.floor(r() * 3) - 1;
            if (p.sl-- <= 0) { p.s = !p.s; p.sl = p.s ? [4, 20, 60, 120][Math.floor(r() * 4)] : 2 + Math.floor(r() * 25); }
            if (p.k > 0) p.k--; else if (r() < 0.012) p.k = 3 + Math.floor(r() * 10);
            const bits = (p.m < 0 ? 1 : 0) | (p.m > 0 ? 2 : 0) | (p.s ? 4 : 0) | (p.k > 0 ? 8 : 0);
            code |= bits << (i * 4);
        });
        out.push(code);
    }
    return out;
}

// ---- Trong trang ----
const SETUP = (cfg) => {
    window.__clearTimers();
    window.__noCountdown = true;
    document.querySelectorAll('.menu-overlay,.modal-overlay').forEach(e => e.style.display = 'none');
    if (typeof botAI !== 'undefined') botAI.enabled = false;
    Sim.end();
    Sim.begin(cfg.seed, 1700000000000);
    Sim.run(() => {
        startBattle();
        const ev = id => (EVOLUTIONS[id] || []).map(e => e.id);
        p1.upgrades = [cfg.a, ...ev(cfg.a), 'armor', 'damage'];
        p2.upgrades = [cfg.b, ...ev(cfg.b), 'armor', 'damage'];
        if (cfg.br) for (const p of [p1, p2]) p.evoBranch = { 3: cfg.br[0], 4: cfg.br[1] }; // BR=ab: ép nhánh Evo 3 = a, Evo 4 = b
        gameState.selectedMapMode = 'random';
        startRound();
    });
    window.__clearTimers();
    window.__det = { t: 0, ended: false, err: null };
    if (cfg.strict) SNAP_STRICT = true;
    return { map: gameState.currentMap, h: Snapshot.hash() };
};
const RUNTICKS = (cfg) => {
    const D = window.__det;
    const setIn = (code) => {
        for (let i = 0; i < 2; i++) {
            const b = (code >> (i * 4)) & 15, inp = inputs[i ? 'p2' : 'p1'];
            inp.l = !!(b & 1); inp.r = !!(b & 2); inp.s = !!(b & 4); inp.k = !!(b & 8);
        }
    };
    const fp = () => JSON.stringify([gameState.phase, fatalCinematic.active, Sim.st.r[3], p1.hp, p2.hp, p1.x, p2.x, p1.bullets.length, p2.bullets.length, bodyEffects.length, crates.length, moneyTrucks.length, p1.ammo, p2.ammo, Object.keys(p1).length, Object.keys(p2).length]);
    const one = (t, code, draw) => {
        if (cfg.trace && D.fps) D.fps.push(t + ' ' + fp());
        setIn(code);
        Sim.step(() => {
            if (cfg.rageAt.includes(t)) for (const p of [p1, p2]) if (p && EvoSystem.config(p)) { p.rageUnits = 10000; p.rage = 100; p.skillCd = 0; }
            if (t === cfg.killAt && p1.hp > 0 && p2.hp > 0 && !fatalCinematic.active) p2.hp = 0;
            if (gameState.phase === 'playing' || fatalCinematic.active) tickPhysics();
        });
        if (draw) { try { renderFrame(); } catch (e) { D.err = D.err || ('render: ' + e.message); } }
    };
    Sim.trace = cfg.trace ? [] : null;
    try {
        if (cfg.mode === 'roll') {
            // lưu -> chạy có vẽ -> băm A -> khôi phục -> chạy lại không vẽ -> băm B
                        const s0 = window.__truePerf(); const snap = Snapshot.save(); const tSave = window.__truePerf() - s0;
            D.fps = cfg.trace ? [] : null;
            const t1 = window.__truePerf();
            for (let i = 0; i < cfg.codes.length; i++) one(D.t + i, cfg.codes[i], true);
            const tRun = window.__truePerf() - t1;
            const hA = Snapshot.hash();
            const lA0 = cfg.trace ? [] : null; if (lA0) Snapshot.hash({ log: lA0 }); const fpA0 = D.fps;
            const endedA = gameState.phase === 'end_round';
            const l0 = window.__truePerf(); Snapshot.load(snap); const tLoad = window.__truePerf() - l0;
            Sim.resim = true; D.fps = cfg.trace ? [] : null;
            const t2 = window.__truePerf();
            for (let i = 0; i < cfg.codes.length; i++) one(D.t + i, cfg.codes[i], false);
            const tResim = window.__truePerf() - t2;
            Sim.resim = false;
            const hB = Snapshot.hash();
            let diff = null;
            if (hA !== hB) {
                const lB = []; Snapshot.hash({ log: lB });
                const rB = Snapshot.hash({ detail: true }).per; const kB = Object.keys(p1);
                const vB = {}; for (const k of kB) vB[k] = typeof p1[k] === 'object' ? JSON.stringify(p1[k] && Object.keys(p1[k])) : String(p1[k]);
                const dB = Snapshot.dump(); const trB = Sim.trace; const fpB = D.fps;
                Snapshot.load(snap); Sim.trace = cfg.trace ? [] : null; D.fps = [];
                for (let i = 0; i < cfg.codes.length; i++) one(D.t + i, cfg.codes[i], true);
                const dA = Snapshot.dump(); const trA = Sim.trace; const fpA = D.fps; D.fps = null;
                diff = [];
                if (fpA0 && fpB) { let i = 0; while (i < fpA0.length && fpA0[i] === fpB[i]) i++; diff.push('FP0 A0: ' + fpA0[i] + '  B: ' + fpB[i]); }
                const rA = Snapshot.hash({ detail: true }).per; const kA = Object.keys(p1);
                const lA = []; Snapshot.hash({ log: lA });
                { let i = 0; while (i < lA0.length && lA0[i] === lB[i]) i++; diff.push('LOG0#' + i + ' A0: ' + lA0.slice(Math.max(0, i - 40), i + 30).join(' ') + '  B: ' + lB.slice(Math.max(0, i - 40), i + 30).join(' ')); }
                { let i = 0; while (i < lA.length && lA[i] === lB[i]) i++; diff.push('LOG#' + i + ' A: ' + lA.slice(Math.max(0, i - 12), i + 4).join(' ') + '  B: ' + lB.slice(i, i + 4).join(' ')); }
                diff.push('p1 khoá chỉ A: ' + kA.filter(k => !kB.includes(k)).join(',') + ' chỉ B: ' + kB.filter(k => !kA.includes(k)).join(','));
                diff.push('p1 khác: ' + kA.filter(k => vB[k] !== undefined && vB[k] !== (typeof p1[k] === 'object' ? JSON.stringify(p1[k] && Object.keys(p1[k])) : String(p1[k]))).join(','));
                diff.push('gốc khác: ' + Object.keys(rA).filter(k => rA[k] !== rB[k]).slice(0, 4).join(','));
                if (fpA && fpB) { let i = 0; while (i < fpA.length && fpA[i] === fpB[i]) i++; diff.push('FP A: ' + fpA[i] + '  B: ' + fpB[i]); }
                for (const k of new Set([...Object.keys(dA), ...Object.keys(dB)])) if (String(dA[k]) !== String(dB[k])) { diff.push(`${k}: ${dA[k]} | ${dB[k]}`); if (diff.length > 12) break; }
                if (trA && trB) { let i = 0; while (i < trA.length && trA[i] === trB[i]) i++; diff.push('RNG#' + i + ' A: ' + trA.slice(i, i + 2).join(' / ') + '  B: ' + trB.slice(i, i + 2).join(' / ')); }
            }
            D.t += cfg.codes.length;
            const objs = snap.o.length;
            return { diff, h: hA, h2: hB, ended: endedA || gameState.phase === 'end_round', err: D.err, tSave, tLoad, tResim, tRun, objs, t: D.t };
        }
        for (let i = 0; i < cfg.codes.length; i++) {
            one(D.t, cfg.codes[i], (D.t % cfg.drawEvery) === 0);
            D.t++;
            if (gameState.phase === 'end_round') break;
        }
    } catch (e) { D.err = D.err || (e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')); }
    return { h: Snapshot.hash(), ended: gameState.phase === 'end_round', err: D.err, t: D.t, fc: fatalCinematic.active };
};
const DUMP = () => Snapshot.dump();
const TRACE = () => Sim.trace || [];
const ROOTS = () => Snapshot.hash({ detail: true }).per;

function diffDumps(a, b, max = 12) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    const out = [];
    for (const k of keys) if (String(a[k]) !== String(b[k])) { out.push(`${k}: ${a[k]} | ${b[k]}`); if (out.length >= max) break; }
    return out;
}

async function newPage(browser, reseed) {
    const pg = await browser.newPage({ viewport: { width: 420, height: 860 } });
    pg.__errs = [];
    pg.on('pageerror', e => pg.__errs.push(e.message));
    await pg.addInitScript('window.__truePerf = performance.now.bind(performance);');
    await pg.addInitScript(INIT);
    await pg.goto('file://' + DIR + '/index.html');
    await pg.waitForTimeout(300);
    if (reseed) await pg.evaluate(s => window.__reseed(s), reseed); // Math.random "thật" khác trang kia
    return pg;
}

async function lockTest(pa, pb, a, b, seed) {
    const codes = genInputs(seed, MAX_TICKS);
    const cfg = { a, b, seed, rageAt: RAGE_AT, killAt: KILL_AT, br: process.env.BR || '' };
    const [sa, sb] = await Promise.all([pa.evaluate(SETUP, cfg), pb.evaluate(SETUP, cfg)]);
    if (sa.h !== sb.h) {
        const [da, db] = await Promise.all([pa.evaluate(DUMP), pb.evaluate(DUMP)]);
        return { ok: false, at: 0, map: sa.map, diff: diffDumps(da, db) };
    }
    for (let t = 0; t < MAX_TICKS; t += CHUNK) {
        const c = codes.slice(t, t + CHUNK);
        const [ra, rb] = await Promise.all([
            pa.evaluate(RUNTICKS, { ...cfg, codes: c, drawEvery: 1, mode: 'lock', trace: TRACE_ON }),
            pb.evaluate(RUNTICKS, { ...cfg, codes: c, drawEvery: 4, mode: 'lock', trace: TRACE_ON })]);
        if (ra.err || rb.err) return { ok: false, at: t, map: sa.map, err: ra.err || rb.err };
        if (ra.h !== rb.h) {
            if (TRACE_ON) {
                const [xa, xb] = await Promise.all([pa.evaluate(TRACE), pb.evaluate(TRACE)]);
                let i = 0; while (i < xa.length && xa[i] === xb[i]) i++;
                console.log('   RNG lệch tại lần gọi', i, '\n   A:', xa.slice(i, i + 3).join('\n      '), '\n   B:', xb.slice(i, i + 3).join('\n      '));
            }
            const [da, db] = await Promise.all([pa.evaluate(DUMP), pb.evaluate(DUMP)]);
            const [qa, qb] = await Promise.all([pa.evaluate(ROOTS), pb.evaluate(ROOTS)]);
            const roots = Object.keys(qa).filter(k => qa[k] !== qb[k]).slice(0, 3);
            return { ok: false, at: ra.t, map: sa.map, roots, diff: diffDumps(da, db) };
        }
        if (ra.ended) return { ok: true, ticks: ra.t, map: sa.map, fin: true };
    }
    return { ok: true, ticks: MAX_TICKS, map: sa.map, fin: false };
}

async function rollTest(pg, a, b, seed, stats) {
    const codes = genInputs(seed ^ 0x5bd1e995, MAX_TICKS);
    const cfg = { a, b, seed, rageAt: RAGE_AT, killAt: KILL_AT, strict: !!process.env.STRICT, br: process.env.BR || '' };
    const s = await pg.evaluate(SETUP, cfg);
    for (let t = 0; t < MAX_TICKS; t += CHUNK) {
        const r = await pg.evaluate(RUNTICKS, { ...cfg, codes: codes.slice(t, t + CHUNK), mode: 'roll', trace: TRACE_ON });
        if (r.err) return { ok: false, at: t, map: s.map, err: r.err };
        stats.save += r.tSave; stats.load += r.tLoad; stats.resim += r.tResim; stats.n++; stats.ticks += CHUNK; stats.objs = Math.max(stats.objs, r.objs);
        if (r.h !== r.h2) {
            return { ok: false, at: t, map: s.map, diff: r.diff, msg: 'băm sau khôi phục khác' };
        }
        if (r.ended) return { ok: true, ticks: r.t, map: s.map };
    }
    return { ok: true, ticks: MAX_TICKS, map: s.map };
}

(async () => {
    const browser = await chromium.launch();
    const probe = await newPage(browser);
    const ids = await probe.evaluate(() => MODULES.BODY.map(m => m.id));
    await probe.close();
    const list = ONLY || ids;
    const jobs = list.map((a, i) => ({ a, b: ONLY && ONLY.length === 1 ? ids[(ids.indexOf(a) + 7) % ids.length] : list[(i + 1) % list.length], seed: 1000 + i * 7919 }));
    const res = { lock: [], roll: [] };
    const stats = { save: 0, load: 0, resim: 0, n: 0, ticks: 0, objs: 0 };
    let next = 0;
    const t0 = Date.now();
    await Promise.all(Array.from({ length: WORKERS }, async () => {
        let pa = await newPage(browser), pb = (MODE !== 'roll') ? await newPage(browser, 987654) : null;
        let pr = (MODE === 'all') ? await newPage(browser) : pa; // trang riêng cho 'roll' (không làm lệch cặp trang 'lock')
        while (next < jobs.length) {
            const j = jobs[next++];
            if (MODE === 'lock' || MODE === 'all') {
                let r; try { r = await lockTest(pa, pb, j.a, j.b, j.seed); } catch (e) { r = { ok: false, err: e.message.slice(0, 200) }; }
                res.lock.push({ ...j, ...r });
                console.log(`[lock] ${r.ok ? 'ĐẠT ' : 'LỆCH'} ${j.a} vs ${j.b} map=${r.map} ${r.ok ? `ticks=${r.ticks}${r.fin ? ' (hết hiệp)' : ''}` : `tick=${r.at} ${r.err || ''} ${(r.roots || []).join(',')}`}`);
                if (!r.ok && r.diff) r.diff.forEach(d => console.log('      ' + d));
            }
            if (MODE === 'roll' || MODE === 'all') {
                let r; try { r = await rollTest(pr, j.a, j.b, j.seed, stats); } catch (e) { r = { ok: false, err: e.message.slice(0, 200) }; }
                res.roll.push({ ...j, ...r });
                console.log(`[roll] ${r.ok ? 'ĐẠT ' : 'LỆCH'} ${j.a} vs ${j.b} map=${r.map} ${r.ok ? `ticks=${r.ticks}` : `tick=${r.at} ${r.err || r.msg || ''}`}`);
                if (!r.ok && r.diff) r.diff.forEach(d => console.log('      ' + d));
            }
            // lệch -> nạp lại trang (state 2 trang đã khác, tránh lây sang body sau)
            if ([...res.lock, ...res.roll].some(r => r.a === j.a && !r.ok)) {
                await pa.close(); pa = await newPage(browser);
                if (pb) { await pb.close(); pb = await newPage(browser, 987654); }
                if (MODE === 'all') { await pr.close(); pr = await newPage(browser); } else pr = pa;
            }
            const errs = [...pa.__errs, ...(pb ? pb.__errs : []), ...(pr !== pa ? pr.__errs : [])];
            if (errs.length) { console.log('   lỗi trang:', [...new Set(errs)].slice(0, 3)); pa.__errs.length = 0; if (pb) pb.__errs.length = 0; pr.__errs.length = 0; }
        }
    }));
    for (const k of ['lock', 'roll']) {
        if (!res[k].length) continue;
        const ok = res[k].filter(r => r.ok).length;
        console.log(`== ${k}: ${ok}/${res[k].length} đạt` + (ok < res[k].length ? ' — lệch: ' + res[k].filter(r => !r.ok).map(r => r.a).join(',') : ''));
    }
    if (stats.n) {
        console.log(`== thời gian (trung bình): save ${(stats.save / stats.n).toFixed(3)}ms, load ${(stats.load / stats.n).toFixed(3)}ms, tick (không vẽ) ${(stats.resim / stats.ticks).toFixed(3)}ms, object tối đa ${stats.objs}`);
        console.log(`   -> rollback 8 tick ≈ ${((stats.load / stats.n) + 8 * (stats.resim / stats.ticks + stats.save / stats.n)).toFixed(2)}ms trên máy này`);
    }
    console.log(`xong trong ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    await browser.close();
    process.exit(res.lock.concat(res.roll).every(r => r.ok) ? 0 : 1);
})();
