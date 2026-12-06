// ==========================================
// The Admin — ADMIN TERMINAL SHOP (mở từ thẻ trong shop thường)
// Mua Luật ($25 x2 theo tổng số Luật), ĐK ($15 x2 / Luật), KQ ($20 x2 / Luật). XÓA: hoàn 50% & giá tự lùi bậc.
// Shop đầu tiên: đổi miễn phí ĐK/KQ của Luật #1. Lên FULL EVO: tặng 1 ĐK/KQ Lớn miễn phí.
// CHỌN TỰ DO (không ngẫu nhiên): thấy mọi ĐK/KQ, lọc theo Nhóm; mỗi lựa chọn hiện Nhịp / Đồng Bộ / hiệu lực dự kiến.
// ĐỔI khe đã mua: phí = 50% giá khe (tối thiểu $8). Cờ Bạc: mỗi hiệp 1 lần ĐỔI miễn phí.
// Giao diện: hàng ngang các bảng Luật (cuộn ngang), mỗi bảng tự cuộn dọc -> dùng tốt trên điện thoại.
// ==========================================

const TAD_UI = { p1: null, p2: null };   // trạng thái giao diện (không phải dữ liệu trận)

function tadPid(p) { return p.id === 1 ? 'p1' : 'p2'; }
function tadSpend(p, n) {
    if (n <= 0) return true;
    if (tadCoins(p) < n) return false;
    if (p.id === 1) gameState.p1Coins -= n; else gameState.p2Coins -= n;
    return true;
}
function tadRefund(p, n) { n = Math.floor(n * 0.5); if (n > 0) { if (p.id === 1) gameState.p1Coins += n; else gameState.p2Coins += n; } return n; }
function tadGift(p) {
    const d = tadData(p);
    if (tadFull(p) && !d.fullGift) { d.fullGift = 1; d.freeBig = 1; }
}
function tadItemPrice(p, r, kind, id) {
    const it = kind === 'c' ? tadCond(id) : tadRes(id);
    if (it && it.tier === 3 && tadData(p).freeBig > 0) return 0;
    return kind === 'c' ? tadCondPrice(r) : tadResPrice(r);
}
// ---------- Danh sách lựa chọn (KHÔNG ngẫu nhiên: thấy toàn bộ, lọc theo Nhóm) ----------
function tadOfferList(p, r, kind, freeSwap, filter) {
    const list = kind === 'c' ? TAD_CONDS : TAD_RES, have = kind === 'c' ? r.conds : r.results;
    const out = list.filter(it => have.indexOf(it.id) < 0 && (!freeSwap || it.tier === 0) && (!filter || filter === 'all' ||
        (filter === 'sync' ? kind === 'r' && tadSynced(r, it.id) : it.g === filter)));
    const key = it => (tadTierOk(p, it.tier) ? 0 : 1000) + (kind === 'r' && tadSynced(r, it.id) ? 0 : 100) + Object.keys(TAD_GRP).indexOf(it.g) * 10;
    return out.sort((x, y) => key(x) - key(y) || x.id - y.id).map(it => it.id);
}
// Cờ Bạc: mỗi hiệp 1 lần ĐỔI khe miễn phí
function tadSwapFreeOk(p) { return !!tadData(p).swapFree; }
function tadRepPrice(r, kind, k) { const pa = kind === 'c' ? r.cp : r.rp; return Math.max(8, Math.floor((pa[k] || 0) / 2)); }
function tadRepCost(p, r, kind, k) { return tadSwapFreeOk(p) ? 0 : tadRepPrice(r, kind, k); }
// ĐỔI khe k của Luật ri sang id (giữ nguyên giá gốc của khe để hoàn tiền khi XÓA)
function tadReplaceItem(p, ri, kind, k, id) {
    const d = tadData(p), r = d.rules[ri], it = kind === 'c' ? tadCond(id) : tadRes(id);
    if (!r || !it || !tadTierOk(p, it.tier)) return false;
    const arr = kind === 'c' ? r.conds : r.results;
    if (k < 0 || k >= arr.length || arr.indexOf(id) >= 0) return false;
    const big = it.tier === 3 && d.freeBig > 0, gam = !big && tadSwapFreeOk(p), price = big || gam ? 0 : tadRepPrice(r, kind, k);
    if (!tadSpend(p, price)) return false;
    if (big) d.freeBig--; else if (gam) d.swapFree = 0;
    arr[k] = id;
    return true;
}
function tadCanAdd(p, r, kind) { return (kind === 'c' ? r.conds.length : r.results.length) < tadMaxSlots(p); }

// ---------- Thao tác mua / xóa (dùng chung cho người & bot) ----------
function tadBuyRule(p) {
    const d = tadData(p);
    if (d.rules.length >= tadMaxRules(p)) return false;
    const price = tadRulePrice(p);
    if (!tadSpend(p, price)) return false;
    const r = tadNewRule(); r.paid = price; d.rules.push(r);
    return true;
}
function tadBuyItem(p, ri, kind, id) {
    const d = tadData(p), r = d.rules[ri], it = kind === 'c' ? tadCond(id) : tadRes(id);
    if (!r || !it || !tadTierOk(p, it.tier) || !tadCanAdd(p, r, kind)) return false;
    const arr = kind === 'c' ? r.conds : r.results;
    if (arr.indexOf(id) >= 0) return false;
    const price = tadItemPrice(p, r, kind, id);
    if (!tadSpend(p, price)) return false;
    if (it.tier === 3 && d.freeBig > 0 && price === 0) d.freeBig--;
    arr.push(id); (kind === 'c' ? r.cp : r.rp).push(price);
    return true;
}
function tadDelItem(p, ri, kind, k) {
    const r = tadData(p).rules[ri];
    if (!r) return 0;
    const arr = kind === 'c' ? r.conds : r.results, pa = kind === 'c' ? r.cp : r.rp;
    if (k < 0 || k >= arr.length) return 0;
    arr.splice(k, 1);
    return tadRefund(p, pa.splice(k, 1)[0] || 0);
}
function tadDelRule(p, ri) {
    const d = tadData(p), r = d.rules[ri];
    if (!r) return 0;
    d.rules.splice(ri, 1);
    return tadRefund(p, (r.paid || 0) + r.cp.reduce((a, b) => a + b, 0) + r.rp.reduce((a, b) => a + b, 0));
}
// Shop đầu tiên: đổi miễn phí ĐK/KQ cơ bản đang được tặng ở Luật #1
function tadSwapFree(p, kind, k, id) {
    const d = tadData(p), r = d.rules[0], it = kind === 'c' ? tadCond(id) : tadRes(id);
    if (!d.freePick || !r || !it || it.tier !== 0) return false;
    const arr = kind === 'c' ? r.conds : r.results, pa = kind === 'c' ? r.cp : r.rp;
    if ((pa[k] || 0) !== 0 || arr.indexOf(id) >= 0) return false;
    arr[k] = id;
    return true;
}

function tadAfterChange(playerId) {
    tadSfx('playPowerup');
    if (typeof updateShopTitle === 'function') updateShopTitle();
    if (typeof onlineManager !== 'undefined' && onlineManager.isOnline) onlineManager.sendLoadout(playerId);
    tadRenderShop(playerId);
}

// ---------- Thẻ trong shop thường ----------
function tadShopButton(p, container, playerId) {
    tadGift(p);
    const d = tadData(p);
    const card = document.createElement('div');
    card.className = 'card';
    card.style.border = '2px solid ' + TAD_GREEN;
    card.style.background = '#03150f';
    card.dataset.icon = '🖥️';
    const icons = d.rules.map(r => (r.conds.map(c => tadCond(c).ic).join('') || '∅') + '→' + (r.results.map(k => tadRes(k).ic).join('') || '∅')).join('<br>');
    const note = d.freePick ? '<br><span style="color:#fcd34d">★ Chọn lại Luật #1 miễn phí</span>' : (d.freeBig ? '<br><span style="color:#fcd34d">★ Tặng 1 ĐK/KQ Lớn</span>' : (d.swapFree ? '<br><span style="color:#fcd34d">★ Cờ Bạc: 1 lần ĐỔI miễn phí</span>' : ''));
    card.innerHTML = `<h4 style="color:${TAD_GREEN}">ADMIN TERMINAL</h4><p>${d.rules.length} Luật<br>${icons}${note}</p><p style="color:${TAD_GREEN};font-weight:bold">&gt;_ MỞ</p>`;
    // addEventListener (không dùng onclick): bot tự mua qua tadBotShop, không bấm thẻ này
    card.addEventListener('click', () => { TAD_UI[playerId] = null; tadRenderShop(playerId); });
    container.appendChild(card);
}

function tadBtn(label, color, onClick, disabled) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = label;
    b.style.cssText = `display:block;width:100%;margin:4px 0;padding:6px 6px;border-radius:7px;border:1px solid ${color};background:${disabled ? 'rgba(30,41,59,0.6)' : 'rgba(2,20,16,0.85)'};color:${disabled ? '#64748b' : color};font:700 11px Arial,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation;`;
    if (!disabled && onClick) b.onclick = (ev) => { ev.stopPropagation(); onClick(); };
    return b;
}

function tadPanel(accent) {
    const el = document.createElement('div');
    el.className = 'tad-rule';
    el.style.cssText = `flex:0 0 212px;width:212px;height:100%;max-height:100%;box-sizing:border-box;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;` +
        `padding:8px;border:2px solid ${accent};border-radius:12px;background:linear-gradient(180deg,rgba(3,26,20,0.95),rgba(2,8,14,0.95));box-shadow:0 0 12px ${accent}55 inset;color:#d1fae5;font:11px Arial,sans-serif;scroll-snap-align:start;`;
    return el;
}

function tadRenderShop(playerId) {
    const container = document.getElementById(`${playerId}-upgrades`);
    if (!container) return;
    const p = playerId === 'p1' ? p1 : p2;
    tadGift(p);
    const d = tadData(p), coins = tadCoins(p), ui = TAD_UI[playerId];
    container.innerHTML = '';
    const title = document.getElementById('roundTitleText');
    if (title) title.innerText = `🖥️ ADMIN TERMINAL — $${coins} · ${d.rules.length}/${isFinite(tadMaxRules(p)) ? tadMaxRules(p) : '∞'} Luật`;
    const back = document.createElement('div');
    back.className = 'card';
    back.style.border = '2px solid #e74c3c';
    back.innerHTML = '<h4 style="color:#ff6b6b">QUAY LẠI</h4><p>Về cửa hàng</p><p>🔙</p>';
    back.onclick = () => { TAD_UI[playerId] = null; if (typeof updateShopTitle === 'function') updateShopTitle(); renderShop(playerId, true); };
    container.appendChild(back);
    const slots = tadMaxSlots(p), slotTxt = isFinite(slots) ? slots : '∞';

    d.rules.forEach((r, ri) => {
        const el = tadPanel(ui && ui.ri === ri ? TAD_GOLD : TAD_GREEN);
        container.appendChild(el);
        if (ui && ui.ri === ri) { tadRenderPicker(el, p, playerId, r, ri, ui); return; }
        const rh = TAD_RHY[tadRuleRhy(r)], nSync = r.results.filter(id => tadSynced(r, id)).length;
        el.innerHTML = `<div style="font:900 13px 'Orbitron',Arial;color:${TAD_GREEN};letter-spacing:1px">RULE #${ri + 1}</div>` +
            `<div style="font-size:10px;margin-bottom:4px;color:#94a3b8">Nhịp <b style="color:${rh.c}">${rh.n} ×${rh.m}</b>` +
            (r.results.length ? ` · Đồng Bộ <b style="color:${nSync === r.results.length ? '#4ade80' : (nSync ? TAD_GOLD : '#f87171')}">${nSync}/${r.results.length}</b>` : '') + `</div>` +
            `<div style="color:${TAD_CYAN};font-weight:700">IF (bất kỳ) · ${r.conds.length}/${slotTxt}</div>`;
        r.conds.forEach((c, k) => tadSlot(el, p, playerId, r, ri, 'c', k));
        if (tadCanAdd(p, r, 'c')) { const pr = tadCondPrice(r); el.appendChild(tadBtn(`+ THÊM ĐIỀU KIỆN · $${pr}`, coins >= pr || d.freeBig ? TAD_GREEN : '#ef4444', () => { TAD_UI[playerId] = { ri, kind: 'c', swap: -1, f: 'all' }; tadRenderShop(playerId); })); }
        else el.appendChild(tadBtn('ĐK: ĐẠT GIỚI HẠN (Evo mở thêm)', '#64748b', null, true));
        el.insertAdjacentHTML('beforeend', `<div style="color:${TAD_GOLD};font-weight:700;margin-top:6px">THEN (đồng loạt) · ${r.results.length}/${slotTxt}</div>`);
        r.results.forEach((c, k) => tadSlot(el, p, playerId, r, ri, 'r', k));
        if (tadCanAdd(p, r, 'r')) { const pr = tadResPrice(r); el.appendChild(tadBtn(`+ THÊM KẾT QUẢ · $${pr}`, coins >= pr || d.freeBig ? TAD_GREEN : '#ef4444', () => { TAD_UI[playerId] = { ri, kind: 'r', swap: -1, f: r.conds.length ? 'sync' : 'all' }; tadRenderShop(playerId); })); }
        else el.appendChild(tadBtn('KQ: ĐẠT GIỚI HẠN (Evo mở thêm)', '#64748b', null, true));
        const refund = Math.floor(((r.paid || 0) + r.cp.reduce((a, b) => a + b, 0) + r.rp.reduce((a, b) => a + b, 0)) / 2);
        el.appendChild(tadBtn(`🗑 XÓA LUẬT #${ri + 1} · hoàn $${refund}`, '#f87171', () => { tadDelRule(p, ri); tadAfterChange(playerId); }));
    });

    const add = tadPanel(TAD_GREEN);
    const canRule = d.rules.length < tadMaxRules(p), rp = tadRulePrice(p);
    add.innerHTML = `<div style="font:900 13px 'Orbitron',Arial;color:${TAD_GREEN}">+ NEW RULE</div><div style="color:#94a3b8;font-size:10px;margin:4px 0">Mỗi Luật: ĐK nào nổ cũng chạy mọi KQ.<br>NHỊP: ĐK càng hiếm nổ -> KQ càng mạnh (Nhanh ×0.7 · Vừa ×1 · Chậm ×1.3 · Hiếm ×1.7; nhiều ĐK lấy Nhịp nhanh nhất).<br>ĐỒNG BỘ: KQ hợp nhóm với mọi ĐK -> +${Math.round(tadSyncBonus(p) * 100)}% (⚔→⚔👁 · 🛡→🛡🏃 · 🏃→🏃⚔ · 👁→👁⚔ · ⚙→⚙🛡).<br>KQ đang hồi chiêu thì xếp hàng, hồi xong tự chạy.<br>Giới hạn: ${isFinite(tadMaxRules(p)) ? tadMaxRules(p) : '∞'} Luật, ${slotTxt} ĐK + ${slotTxt} KQ / Luật.</div>`;
    add.appendChild(canRule ? tadBtn(`MUA LUẬT #${d.rules.length + 1} · $${rp}`, coins >= rp ? TAD_GREEN : '#ef4444', () => { if (tadBuyRule(p)) tadAfterChange(playerId); })
        : tadBtn('ĐẠT GIỚI HẠN LUẬT (Evo 2: 5, FULL: ∞)', '#64748b', null, true));
    container.appendChild(add);
    if (typeof polishShopContainer === 'function') polishShopContainer(container);
}

// Một khe ĐK/KQ đã gắn: thẻ thông tin + nút ⇄ ĐỔI (lựa chọn ngẫu nhiên) + ✕ XÓA
function tadSlot(el, p, playerId, r, ri, kind, k) {
    const d = tadData(p), coins = tadCoins(p), id = (kind === 'c' ? r.conds : r.results)[k], it = kind === 'c' ? tadCond(id) : tadRes(id);
    const pa = kind === 'c' ? r.cp : r.rp, free = d.freePick && ri === 0 && !(pa[k] > 0), col = kind === 'c' ? TAD_CYAN : TAD_GOLD;
    const box = document.createElement('div');
    box.style.cssText = `margin:4px 0;padding:5px 6px;border-radius:7px;border:1px solid ${col};background:rgba(2,20,16,0.85);font:700 11px Arial,sans-serif;color:${col}`;
    box.innerHTML = `${it.ic} ${it.n}<br>${tadBadge(p, r, kind, id)}<br><span style="font-weight:400;color:#94a3b8">${it.d}</span>`;
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:4px';
    const rp = free ? 0 : tadRepCost(p, r, kind, k);
    const bS = tadBtn(free ? '★ ĐỔI miễn phí' : (rp ? `⇄ ĐỔI $${rp}` : '⇄ ĐỔI · MIỄN PHÍ (Cờ Bạc)'), free ? TAD_GOLD : (coins >= rp ? TAD_GREEN : '#ef4444'), () => {
        TAD_UI[playerId] = { ri, kind, swap: k, free: free ? 1 : 0, f: kind === 'r' && r.conds.length ? 'sync' : 'all' }; tadRenderShop(playerId);
    });
    bS.classList.add('tad-swap');
    row.appendChild(bS);
    if (!free) row.appendChild(tadBtn(`✕ XÓA +$${Math.floor((pa[k] || 0) / 2)}`, '#f87171', () => { tadDelItem(p, ri, kind, k); tadAfterChange(playerId); }));
    box.appendChild(row);
    el.appendChild(box);
}

// Nhãn chiến thuật: Nhóm + Nhịp (ĐK) / Nhóm + Đồng Bộ + Hiệu lực (KQ)
function tadBadge(p, r, kind, id) {
    const it = kind === 'c' ? tadCond(id) : tadRes(id), g = TAD_GRP[it.g];
    let s = `<span style="font-weight:700;color:${g.c}">${g.ic} ${g.n}</span>`;
    if (kind === 'c') { const h = TAD_RHY[it.r]; s += ` · <span style="color:${h.c}">Nhịp ${h.n} ×${h.m}</span>`; }
    else if (r.conds.length) {
        const ok = tadSynced(r, id);
        s += ok ? ` · <span style="color:#4ade80">✔ ĐỒNG BỘ</span>` : ` · <span style="color:#f87171">✗ lệch</span>`;
        s += ` · <span style="color:${TAD_GOLD}">×${tadResPow(p, r, id).toFixed(2)}</span>`;
    }
    return s;
}

function tadRenderPicker(el, p, playerId, r, ri, ui) {
    const d = tadData(p), coins = tadCoins(p);
    const swap = ui.swap >= 0, freeSwap = swap && !!ui.free;
    // khi ĐỔI: tính Nhịp / Đồng Bộ trên Luật giả định đã bỏ khe đó
    const rv = !swap ? r : (ui.kind === 'c' ? Object.assign({}, r, { conds: r.conds.filter((_, k) => k !== ui.swap) }) : Object.assign({}, r, { results: r.results.filter((_, k) => k !== ui.swap) }));
    el.innerHTML = `<div style="font:900 12px 'Orbitron',Arial;color:${TAD_GOLD}">RULE #${ri + 1} · ${freeSwap ? 'ĐỔI MIỄN PHÍ' : (swap ? 'ĐỔI ' : 'CHỌN ') + (ui.kind === 'c' ? 'ĐIỀU KIỆN' : 'KẾT QUẢ')}</div>` +
        `<div style="color:#94a3b8;font-size:10px">${ui.kind === 'c' ? 'ĐK hiếm nổ = KQ mạnh hơn. Chọn cùng nhóm với KQ để Đồng Bộ.' : 'KQ ✔ ĐỒNG BỘ được +' + Math.round(tadSyncBonus(p) * 100) + '% hiệu lực.'}</div>`;
    el.appendChild(tadBtn('↩ HỦY', '#f87171', () => { TAD_UI[playerId] = null; tadRenderShop(playerId); }));
    // thanh lọc theo nhóm
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin:4px 0';
    const tabs = (ui.kind === 'r' && rv.conds.length ? [['sync', '✔ Đồng Bộ', '#4ade80']] : [])
        .concat([['all', 'Tất cả', '#e2e8f0']], Object.keys(TAD_GRP).map(k => [k, TAD_GRP[k].ic + ' ' + TAD_GRP[k].n, TAD_GRP[k].c]));
    for (const [k, lb, c] of tabs) {
        const t = document.createElement('button');
        t.type = 'button'; t.innerHTML = lb; t.className = 'tad-tab';
        const on = (ui.f || 'all') === k;
        t.style.cssText = `padding:3px 5px;border-radius:6px;border:1px solid ${c};background:${on ? c : 'transparent'};color:${on ? '#04120d' : c};font:700 9px Arial,sans-serif;cursor:pointer;touch-action:manipulation`;
        t.onclick = (ev) => { ev.stopPropagation(); ui.f = k; tadRenderShop(playerId); };
        bar.appendChild(t);
    }
    el.appendChild(bar);
    const ids = tadOfferList(p, rv, ui.kind, freeSwap, ui.f || 'all');
    if (!ids.length) el.insertAdjacentHTML('beforeend', '<div style="color:#64748b;font-size:10px;margin:6px 0">Không có lựa chọn trong nhóm này.</div>');
    for (const id of ids) {
        const it = ui.kind === 'c' ? tadCond(id) : tadRes(id);
        if ((ui.kind === 'c' ? r.conds : r.results).indexOf(id) >= 0) continue;
        const big = it.tier === 3 && d.freeBig > 0;
        const locked = !tadTierOk(p, it.tier);
        const price = freeSwap ? 0 : (swap ? (big ? 0 : tadRepCost(p, r, ui.kind, ui.swap)) : tadItemPrice(p, r, ui.kind, it.id)), poor = coins < price;
        const tag = it.tier === 3 ? ' <span style="color:#fcd34d">[LỚN]</span>' : (it.tier === 2 ? ' <span style="color:#a78bfa">[EVO 2]</span>' : '');
        const foot = locked ? `🔒 ${it.tier === 3 ? 'FULL EVO' : 'EVO 2'}` : (price === 0 ? '<span style="color:#4ade80">MIỄN PHÍ</span>' : `<span style="color:${poor ? '#ef4444' : TAD_GREEN}">$${price}</span>`);
        // xem trước: Luật sau khi gắn ĐK này
        const prev = ui.kind === 'c' ? Object.assign({}, rv, { conds: rv.conds.concat([id]) }) : rv;
        const after = ui.kind === 'c' && rv.results.length ? `<br><span style="font-weight:400;color:#94a3b8">Sau khi gắn: Đồng Bộ ${rv.results.filter(x => tadSynced(prev, x)).length}/${rv.results.length}</span>` : '';
        el.appendChild(tadBtn(`${it.ic} ${it.n}${tag}<br>${tadBadge(p, prev, ui.kind, id)}<br><span style="font-weight:400;color:#94a3b8">${it.d}</span>${after}<br>${foot}`,
            ui.kind === 'c' ? TAD_CYAN : TAD_GOLD,
            () => {
                const ok = freeSwap ? tadSwapFree(p, ui.kind, ui.swap, it.id) : (swap ? tadReplaceItem(p, ri, ui.kind, ui.swap, it.id) : tadBuyItem(p, ri, ui.kind, it.id));
                if (ok) { TAD_UI[playerId] = null; tadAfterChange(playerId); }
            }, locked || poor));
        el.lastChild.classList.add('tad-opt');
    }
}

// ---------- Bot: tự lập trình theo chiến thuật (chọn ĐK rồi KQ ĐỒNG BỘ, ưu tiên hiệu lực cao) ----------
// Khung Luật: 1 Tấn Công, 2 Phòng Thủ, 3 Đối Phó, 4 Cơ Động, 5 Hệ Thống (lặp lại nếu nhiều hơn)
const TAD_BOT_PLAN = [
    { c: [25, 6, 15, 26, 23, 1, 27], r: [34, 33, 17, 13, 5, 35, 29, 12, 26, 10, 14, 16, 9, 21, 22, 3] },
    { c: [29, 3, 11, 7, 10], r: [18, 28, 20, 1, 2, 25, 30, 32, 24, 31, 11, 4, 27] },
    { c: [8, 14, 13, 20], r: [17, 13, 14, 35, 16, 9, 23, 22, 21, 5, 15, 6] },
    { c: [4, 9, 22], r: [31, 11, 27, 4, 34, 33, 5, 13, 10] },
    { c: [2, 18, 12, 16, 28], r: [19, 3, 8, 7, 20, 25, 1] },
];
function tadBotPick(p, r, ri, kind) {
    const plan = TAD_BOT_PLAN[ri % TAD_BOT_PLAN.length];
    const have = kind === 'c' ? r.conds : r.results;
    const order = kind === 'c' ? plan.c.concat(TAD_CONDS.map(x => x.id)) : plan.r.concat(TAD_RES.map(x => x.id));
    const ok = order.filter(id => have.indexOf(id) < 0 && tadTierOk(p, (kind === 'c' ? tadCond(id) : tadRes(id)).tier) && !(kind === 'c' && (id === 17 || id === 21)));
    if (kind === 'r' && r.conds.length) { const syn = ok.find(id => tadSynced(r, id)); if (syn) return syn; }
    if (kind === 'c' && r.results.length) {
        const syn = ok.find(id => { const t = Object.assign({}, r, { conds: r.conds.concat([id]) }); return r.results.every(x => tadSynced(t, x)); });
        if (syn) return syn;
    }
    return ok[0];
}
function tadBotShop(p) {
    tadGift(p);
    const d = tadData(p);
    const evoLeft = (EVOLUTIONS.the_admin || []).some(e => !p.hasUpgrade(e.id) && (typeof evoShopAvailable !== 'function' || evoShopAvailable(p, e)));
    const floor = evoLeft ? Math.floor(tadCoins(p) * 0.55) : 0;   // để dành tiền cho Evo
    for (let guard = 0; guard < 24; guard++) {
        const opts = [];
        d.rules.forEach((r, ri) => {
            if (tadCanAdd(p, r, 'c') && (!r.conds.length || r.results.length)) { const id = tadBotPick(p, r, ri, 'c'); if (id) opts.push({ pri: r.conds.length ? 1.1 : 4, cost: tadItemPrice(p, r, 'c', id), go: () => tadBuyItem(p, ri, 'c', id) }); }
            if (tadCanAdd(p, r, 'r') && r.conds.length) { const id = tadBotPick(p, r, ri, 'r'); if (id) opts.push({ pri: r.results.length ? 1.3 : 4, cost: tadItemPrice(p, r, 'r', id), go: () => tadBuyItem(p, ri, 'r', id) }); }
        });
        if (d.rules.length < tadMaxRules(p)) opts.push({ pri: 2, cost: tadRulePrice(p), need: tadRulePrice(p) + 35, go: () => tadBuyRule(p) });
        const ok = opts.filter(o => (o.need || o.cost) <= tadCoins(p) - floor || o.cost === 0).sort((a, b) => b.pri / Math.max(5, b.cost) - a.pri / Math.max(5, a.cost));
        if (!ok.length || !ok[0].go()) break;
    }
}
