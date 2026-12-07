// Kiểm tra hệ thống G.E.A.R (js/game/gear-system.js, js/data/gears.js):
//  (0) bể lõi mỗi body × mốc × bậc (in các bể < 3 lõi) — `--pool` để in bảng đầy đủ
//  (a) không lõi nào ra sai giai đoạn (stage) ở mốc 0/1/2
//  (b) mỗi lượt thẻ: không trùng familyId, không trùng nhóm & cùng bậc khi bể đủ rộng; reroll 1 ô cũng vậy;
//      bậc theo mốc không giảm dần, mốc cuối ≥ Vàng
//  (c) bot PVE, bot Phòng Tập và bot giải đấu (P1 lẫn P2) có đủ lõi ở cả 3 mốc trong 1 trận BO5
//  (d) Phòng Tập không còn tự gắn đủ Evo 1+2+3+4 khi chọn "Full Evo"
// Chạy: node tools/test-gear.js [thư mục repo] [--pool]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const DIR = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : path.resolve(__dirname, '..');
const SHOW_POOL = process.argv.includes('--pool');
const SIM = fs.readFileSync(path.join(__dirname, 'sim.js'), 'utf8');
const INIT = SIM.slice(SIM.indexOf('const INIT = `') + 14, SIM.indexOf('`;', SIM.indexOf('const INIT = `')));

(async () => {
    const b = await chromium.launch();
    const page = await b.newPage({ viewport: { width: 390, height: 844 } });
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(INIT);
    await page.goto('file://' + DIR + '/index.html');
    await page.evaluate(() => { window.__advance(500); window.__noCountdown = true; });
    let fail = 0;
    const check = (ok, msg) => { if (!ok) { fail++; console.log('  ✗ ' + msg); } };

    // ---------- (0) + (a) + (b) ----------
    const R = await page.evaluate((showPool) => {
        const out = { narrow: [], pool: [], stageBad: [], famBad: [], catBad: [], tierBad: [], rerollBad: [], tierSeqBad: 0, hands: 0 };
        const allow = [['EARLY', 'EARLY_MID', 'ALL'], ['EARLY_MID', 'MID_LATE', 'ALL'], ['MID_LATE', 'ALL']];
        document.querySelectorAll('.menu-overlay,.modal-overlay').forEach(e => e.style.display = 'none');
        startBattle(); window.__clearTimers();
        for (let i = 0; i < 400; i++) {
            const t = generateMatchGearTiers(), r = t.map(x => GEAR_TIER_RANK[x]);
            if (!(r[0] <= r[1] && r[1] <= r[2] && r[2] >= 1)) out.tierSeqBad++;
        }
        const fresh = (body, m) => {
            p1.upgrades = [body]; p1.weapon = body; p1.equippedGears = []; p1.gearPickedMilestones = [];
            p1._appliedImmediateGearIds = []; p1._gearSelectionState = null; p1.mainEgg = false; p1.mainAwakened = false; p1.isMainChar = false;
            p2.upgrades = ['basic']; p2.weapon = 'basic';
            gameState.round = [1, 3, 5][m];
        };
        for (const mod of MODULES.BODY) {
            const body = mod.id;
            for (let m = 0; m < 3; m++) {
                fresh(body, m);
                const counts = {};
                for (const tier of ['SILVER', 'GOLD', 'PRISMATIC']) {
                    const pool = GEARS.filter(g => canGearAppearForPlayer(g, p1, m, tier, false));
                    counts[tier] = pool.length;
                    if (pool.length < 3) out.narrow.push(`${body} mốc ${m} ${tier}: ${pool.length}`);
                    pool.forEach(g => { if (!allow[m].includes(g.stage || 'ALL')) out.stageBad.push(`${g.id}@${m}`); });
                }
                if (showPool) out.pool.push(`${body.padEnd(14)} m${m}  S${String(counts.SILVER).padStart(3)} G${String(counts.GOLD).padStart(3)} P${String(counts.PRISMATIC).padStart(3)}`);
                for (const tier of ['SILVER', 'GOLD', 'PRISMATIC']) {
                    for (let k = 0; k < 6; k++) {
                        fresh(body, m);
                        p1.gearTiers = [tier, tier, tier];
                        const valid = GEARS.filter(g => canGearAppearForPlayer(g, p1, m, tier, false));
                        const n = 3 + (isGamblerBody(p1) ? 1 : 0);
                        // bể đủ rộng = có thể chọn n thẻ cùng bậc khác nhóm & khác dòng (tham lam theo nhóm)
                        const byCat = {}; valid.forEach(g => { (byCat[gearCategoryOf(g)] = byCat[gearCategoryOf(g)] || []).push(g); });
                        const wide = Object.keys(byCat).length >= n;
                        const enough = valid.length >= n;
                        const hand = rollPlayerGearChoices(p1, m);
                        out.hands++;
                        hand.forEach(g => { if (!allow[m].includes(g.stage || 'ALL')) out.stageBad.push(`${g.id}@${m}`); });
                        const fams = hand.map(g => g.familyId).filter(Boolean);
                        if (new Set(fams).size !== fams.length) out.famBad.push(`${body} m${m}: ${hand.map(g => g.id).join(',')}`);
                        const cats = hand.map(g => gearCategoryOf(g));
                        if (wide && new Set(cats).size !== cats.length) out.catBad.push(`${body} m${m} ${tier}: ${hand.map(g => g.id + '/' + gearCategoryOf(g)).join(', ')}`);
                        if (enough && hand.some(g => g.tier !== tier)) out.tierBad.push(`${body} m${m} ${tier}: ${hand.map(g => g.tier).join(',')}`);
                        // reroll ô 0
                        const seen = new Set(hand.map(g => g.id));
                        const nw = rollSingleGearReplacement(p1, m, hand, 0, seen);
                        if (nw) {
                            const others = hand.slice(1);
                            if (!allow[m].includes(nw.stage || 'ALL')) out.stageBad.push(`reroll ${nw.id}@${m}`);
                            if (others.some(o => o.id === nw.id || (o.familyId && o.familyId === nw.familyId))) out.rerollBad.push(`${body} trùng id/dòng ${nw.id}`);
                            const restCats = new Set(others.map(gearCategoryOf));
                            const altSame = valid.filter(g => !seen.has(g.id) && !restCats.has(gearCategoryOf(g)) && !others.some(o => o.familyId && o.familyId === g.familyId));
                            if (altSame.length && (nw.tier !== tier || restCats.has(gearCategoryOf(nw)))) out.rerollBad.push(`${body} m${m} ${tier}: ${nw.id} (${nw.tier}/${gearCategoryOf(nw)})`);
                        }
                    }
                }
            }
        }
        return out;
    }, SHOW_POOL);
    if (SHOW_POOL) console.log(R.pool.join('\n'));
    console.log(`(0) Bể lõi < 3 ở ${R.narrow.length} ô body×mốc×bậc` + (R.narrow.length ? ' (có fallback sang bậc gần nhất):\n    ' + R.narrow.slice(0, 40).join('\n    ') : ''));
    console.log(`(a) Sai giai đoạn: ${R.stageBad.length}`);
    check(!R.stageBad.length, 'lõi sai giai đoạn: ' + [...new Set(R.stageBad)].slice(0, 10).join(', '));
    console.log(`(b) ${R.hands} lượt — trùng dòng ${R.famBad.length}, trùng nhóm ${R.catBad.length}, lệch bậc ${R.tierBad.length}, reroll lỗi ${R.rerollBad.length}, chuỗi bậc giảm ${R.tierSeqBad}`);
    check(!R.famBad.length, 'trùng familyId: ' + R.famBad.slice(0, 3).join(' | '));
    check(!R.catBad.length, 'trùng nhóm: ' + R.catBad.slice(0, 3).join(' | '));
    check(!R.tierBad.length, 'lệch bậc: ' + R.tierBad.slice(0, 3).join(' | '));
    check(!R.rerollBad.length, 'reroll: ' + R.rerollBad.slice(0, 3).join(' | '));
    check(!R.tierSeqBad, 'bậc mốc sau thấp hơn mốc trước / mốc cuối < Vàng');

    // ---------- (c) trận BO5 có bot ----------
    // Người (P1 hoặc P2 nếu không phải bot) bấm thẻ body/lõi đầu tiên rồi Sẵn Sàng; hiệp kết thúc theo thứ tự thắng 1,2,1,2,1.
    const runMatch = async (kind) => page.evaluate((kind) => {
        window.__clearTimers();
        document.querySelectorAll('.menu-overlay,.modal-overlay').forEach(e => e.style.display = 'none');
        if (typeof PVE !== 'undefined' && PVE.active) PVE.exit();
        if (typeof TourneyBot !== 'undefined') TourneyBot.end();
        botAI.enabled = false;
        const bodyWithEvo = MODULES.BODY.map(m => m.id).filter(id => id !== 'basic' && bodyEvos(id).length >= 4);
        if (kind === 'pve') {
            PVE.newRun(); PVE.bodies[3] = kind === 'pve' ? 'basic' : bodyWithEvo[0]; PVE.startStage(3); // Bán Kết = BO5
        } else if (kind === 'practice') {
            gameState.winScore = 3; botAI.enabled = true; botAI.mode = 'combat'; botAI.smart = new SmartBot(3); startBattle();
        } else if (kind === 'tourney') {
            gameState.winScore = 3;
            TourneyBot.begin({ name: 'A', lv: 3, body: bodyWithEvo[1] }, { name: 'B', lv: 3, body: 'engineer' }, 1);
            startBattle();
        }
        const human = [];
        if (kind !== 'tourney') human.push('p1');
        const winners = [1, 2, 1, 2, 1];
        const log = [];
        for (let step = 0; step < 4000; step++) {
            window.__advance(100);
            if (gameState.phase === 'upgrade') {
                for (const pid of human) {
                    const box = document.getElementById(pid + '-upgrades');
                    const pl = pid === 'p1' ? p1 : p2;
                    const ready = pid === 'p1' ? gameState.p1Ready : gameState.p2Ready;
                    if (ready) continue;
                    const gc = box.querySelector('.gear-card:not(.gear-picked-confirm)');
                    if (gc) { gc.click(); continue; }
                    if (gameState.round === 1 && !MODULES.BODY.some(m => (pl.upgrades || []).includes(m.id))) { const c = box.querySelector('.pick-card'); if (c) c.click(); continue; }
                    handlePlayerReady(pid);
                }
            } else if (gameState.phase === 'playing') {
                const r = gameState.round;
                log.push(`R${r}: P1 ${p1.equippedGears.length} lõi [${p1.gearPickedMilestones}] · P2 ${p2.equippedGears.length} lõi [${p2.gearPickedMilestones}]`);
                endRound(winners[r - 1] || 1);
                if (gameState.p1Score >= gameState.winScore || gameState.p2Score >= gameState.winScore) break;
            }
        }
        const res = {
            dbg: [gameState.phase, gameState.p1Ready, gameState.p2Ready, p1.evoGoldPending, p2.evoGoldPending, document.getElementById('p1-upgrades').innerText.slice(0, 120), document.getElementById('p2-upgrades').innerText.slice(0, 120)].join(' ~ '),
            rounds: gameState.round, score: `${gameState.p1Score}-${gameState.p2Score}`, log,
            p1: { body: p1.weapon, gears: p1.equippedGears.slice(), ms: p1.gearPickedMilestones.slice().sort() },
            p2: { body: p2.weapon, gears: p2.equippedGears.slice(), ms: p2.gearPickedMilestones.slice().sort() },
        };
        if (kind === 'pve') PVE.exit();
        if (kind === 'tourney') TourneyBot.end();
        botAI.enabled = false;
        window.__clearTimers();
        return res;
    }, kind);
    for (const kind of ['pve', 'practice', 'tourney']) {
        const r = await runMatch(kind);
        if (r.rounds < 5) console.log("    dbg:", r.dbg);
        console.log(`(c) ${kind}: ${r.rounds} hiệp, tỉ số ${r.score}\n    P1 ${r.p1.body} mốc [${r.p1.ms}] ${r.p1.gears.join(', ')}\n    P2 ${r.p2.body} mốc [${r.p2.ms}] ${r.p2.gears.join(', ')}`);
        for (const side of ['p1', 'p2']) {
            check(r[side].ms.join() === '0,1,2' && r[side].gears.length >= 3, `${kind} ${side} thiếu lõi: mốc [${r[side].ms}] (${r.log.join(' | ')})`);
        }
    }

    // ---------- (d) Phòng Tập: "Full Evo" = Evo 1 + 2 + thẻ ★, không tự đủ 4 Evo ----------
    const D = await page.evaluate(() => {
        window.__clearTimers();
        document.querySelectorAll('.menu-overlay,.modal-overlay').forEach(e => e.style.display = 'none');
        gameState.winScore = 3; botAI.enabled = true; botAI.mode = 'dummy'; startBattle(); window.__clearTimers();
        const ids = MODULES.BODY.map(m => m.id).filter(id => bodyEvos(id).length >= 4);
        const bad = [];
        for (const id of ids) {
            botAI.weaponEvoPreset = 'full';
            p1.mainEgg = p1.mainAwakened = false; p2.mainEgg = p2.mainAwakened = false;
            botAI.changePlayerWeapon(id, 'full');
            botAI.changeBotWeapon(id, 'full');
            for (const p of [p1, p2]) {
                const n = ownedEvos(p).length;
                if (n > evoSlots(p) || n !== 2 || fullEvoCombo(p) === '1+2+3+4') bad.push(`${id}/P${p.id}: ${n} Evo, ô ${evoSlots(p)}, tổ hợp ${fullEvoCombo(p)}`);
            }
            // Đổi body trong bảng LAB khi đang ★ FULL cũng giữ đúng 2 Evo
            SandboxLab.setBody('p1', id);
            if (ownedEvos(p1).length > evoSlots(p1)) bad.push(`${id} LAB setBody: ${ownedEvos(p1).length} Evo`);
        }
        // Người dùng chủ động bật 1+2+3+4 vẫn được
        botAI.applyPlayerEvoStage(p1, 'all');
        const manual = ownedEvos(p1).length;
        botAI.enabled = false;
        return { n: ids.length, bad, manual };
    });
    console.log(`(d) Phòng Tập: ${D.n} body có Evo 1–4, vượt ô ${D.bad.length}; bật tay 1+2+3+4 → ${D.manual} Evo`);
    check(!D.bad.length, 'Phòng Tập tự full Evo: ' + D.bad.slice(0, 5).join(' | '));
    check(D.manual === 4, 'không bật tay được 1+2+3+4');

    const uniq = [...new Set(errs)];
    if (uniq.length) { console.log('Lỗi trang:', uniq.slice(0, 5)); fail++; }
    console.log(fail ? `CÓ ${fail} LỖI` : 'TẤT CẢ ĐẠT');
    await b.close();
    process.exit(fail ? 1 : 0);
})();
