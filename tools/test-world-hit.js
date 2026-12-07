// Kiểm tra sát thương lên ĐỐI TƯỢNG THẾ GIỚI (js/game/world-hit.js):
// axit, lửa, nổ, laser phải làm mất máu ụ súng / drone / hộp tiếp tế / xe tiền của địch (hoặc trung lập),
// và KHÔNG đánh ụ súng của chính mình. Chạy cả 2 phía (P1 bắn lên, P2 bắn xuống).
// Chạy: node tools/test-world-hit.js [thư mục repo]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const DIR = process.argv[2] || path.resolve(__dirname, '..');
const SIM = fs.readFileSync(path.join(__dirname, 'sim.js'), 'utf8');
const INIT = SIM.slice(SIM.indexOf('const INIT = `') + 14, SIM.indexOf('`;', SIM.indexOf('const INIT = `')));

const RUN = (cfg) => {
    const { src, side } = cfg;
    window.__clearTimers();
    document.querySelectorAll('.menu-overlay,.modal-overlay').forEach(e => e.style.display = 'none');
    startBattle(); window.__clearTimers();
    p1.upgrades = ['basic']; p2.upgrades = ['basic'];
    gameState.selectedMapMode = 'classic';
    startRound(); window.__clearTimers();
    gameState.phase = 'playing';
    crates = []; moneyTrucks = []; turrets = []; bodyEffects = []; explosions = [];
    if (typeof botAI !== 'undefined') botAI.enabled = false;
    const att = side === 1 ? p1 : p2, def = side === 1 ? p2 : p1;
    // Cụm vật quanh tâm (cx, cy) giữa sân
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const tur = new Turret(def); tur.x = cx - 50; tur.y = cy - 25; tur.reloadTime = 1e9; tur.lastShot = Date.now() + 1e9;
    const own = new Turret(att); own.x = cx + 30; own.y = cy + 8; own.reloadTime = 1e9; own.lastShot = Date.now() + 1e9;
    turrets.push(tur, own);
    const dr = new InventorDrone(def, 0, 0); dr.x = cx - 10; dr.y = cy - 25; def.drones = [dr];
    const cr = new Crate(); cr.x = cx - 50; cr.y = cy + 8; cr.type = 'coin'; cr.isMimic = false; crates.push(cr);
    const tr = new MoneyTruck(); tr.x = cx + 15; tr.y = cy - 30; tr.speed = 0; moneyTrucks.push(tr);
    att.maxHp = def.maxHp = 999; att.hp = def.hp = 999;
    const snap = () => ({ tur: tur.active ? tur.hp : 0, own: own.active ? own.hp : 0, dr: dr.active ? dr.hp : 0, cr: cr.active ? 1 : 0, tr: tr.active ? tr.hp : 0 });
    const b0 = snap();
    let ticks = 60;
    if (src === 'acid') bodyEffects.push(new BodyZone(cx, cy, 60, 'acid', att, 600, 1));
    if (src === 'fire') bodyEffects.push(new BodyZone(cx, cy, 60, 'fire', att, 600, 1));
    if (src === 'blast') explosions.push(new Explosion(cx, cy, 90, 'orange', 2, att));
    if (src === 'laser') { scheduleHitscan(att, 12, '#ff3355', 160, () => {}, cx); ticks = 20; }
    if (src === 'acid1s') { bodyEffects.push(new BodyZone(cx, cy, 60, 'acid', att, 600, 1)); }
    for (let i = 0; i < ticks; i++) {
        att.hp = def.hp = 999; tr.speed = 0;
        window.__advance(1000 / 60); tickPhysics();
    }
    // vẽ 1 khung để chắc phần vẽ hiệu ứng không lỗi
    if (typeof renderFrame === 'function') renderFrame();
    const a = snap();
    return { b0, a, maxTur: tur.maxHp, maxDr: dr.getMaxHp ? dr.getMaxHp() : 0, fx: tur.whFxK || '' };
};

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(INIT);
    await page.goto('file://' + DIR + '/index.html');
    await page.waitForTimeout(300);
    let fail = 0;
    const base = {};
    for (const side of [1, 2]) base[side] = await page.evaluate(RUN, { src: 'none', side });
    for (const side of [1, 2]) for (const src of ['acid', 'fire', 'blast', 'laser']) {
        const r = await page.evaluate(RUN, { src, side });
        const b = base[side];
        // so với lượt đối chứng (không có nguồn sát thương) cùng số tick: ụ súng tự hao máu theo thời gian
        const lost = {
            tur: (r.b0.tur - r.a.tur) - (b.b0.tur - b.a.tur), dr: (r.b0.dr - r.a.dr), tr: (r.b0.tr - r.a.tr), cr: r.a.cr === 0,
            own: (r.b0.own - r.a.own) - (b.b0.own - b.a.own),
        };
        const ok = lost.tur > 0.05 && lost.dr > 0.05 && lost.tr > 0.05 && lost.cr && Math.abs(lost.own) < 1e-6;
        if (!ok) fail++;
        console.log(`P${side} ${src.padEnd(6)} ${ok ? 'OK  ' : 'FAIL'} ụ súng -${lost.tur.toFixed(2)}/${r.b0.tur.toFixed(1)}  drone -${lost.dr.toFixed(2)}/${r.b0.dr.toFixed(1)}  xe tiền -${lost.tr.toFixed(2)}/7  hộp ${lost.cr ? 'vỡ' : 'CÒN'}  ụ súng mình -${lost.own.toFixed(3)}  fx=${r.fx}`);
    }
    if (errs.length) { console.log('LỖI TRANG:', [...new Set(errs)].slice(0, 5)); fail++; }
    console.log(fail ? `THẤT BẠI ${fail}` : 'TẤT CẢ ĐẠT');
    await browser.close();
    process.exit(fail ? 1 : 0);
})();
