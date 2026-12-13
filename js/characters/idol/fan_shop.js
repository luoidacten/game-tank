// ==========================================
// Idol — CỬA HÀNG YÊU THÍCH (💗) NGẪU NHIÊN + điều kiện Fan cho Evo trong shop thường
// ------------------------------------------
// Cuối mỗi hiệp: mỗi 1 Fan = +2💗 (logic.js roundEnd) và bày NGẪU NHIÊN 4 món (idolShopRoll) từ 16 món,
// độ hiếm Thường (60%) / Hiếm (32%) / Huyền Thoại (8%). ĐỔI HÀNG: 2💗 bày lại 4 món khác.
// Món nhiều Lv: giá x2 mỗi Lv đã mua; mỗi món mua 1 lần / lượt bày. Phát Hành Album: lần mua kế tiếp −40%.
// Dữ liệu thuần trong p.idolData (offer, sold, album, lv) -> đồng bộ online qua loadout (NET_LOADOUT_KEYS 'idolData').
// Hiệu lực từng món: js/characters/idol/logic.js (idolLv(p, key)).
// ==========================================
const IDOL_RARITY = {
    c: { name: 'THƯỜNG', col: '#94a3b8', w: 60 },
    r: { name: 'HIẾM', col: '#38bdf8', w: 32 },
    l: { name: 'HUYỀN THOẠI', col: '#fbbf24', w: 8 },
};
const IDOL_FAN_SHOP = [
    // --- Theo Phong Cách ---
    { k: 'shoes', r: 'c', name: 'Giày Nhảy', icon: '👟', cost: 9, max: 1, desc: () => 'Vũ Đạo lướt nhanh/xa hơn (+20%) & để lại VỆT SAO làm chậm 40% tại điểm nổ' },
    { k: 'spot2', r: 'r', name: 'Đèn Sân Khấu Kép', icon: '🔦', cost: 13, max: 1, desc: () => 'Tâm Điểm bắn thêm 1 tia nhỏ (0.6 st) lệch về phía địch' },
    { k: 'letter', r: 'r', name: 'Thư Tình', icon: '💌', cost: 12, max: 1, desc: () => 'Trái Tim trượt (nổ) -> 1s sau tự bắn lại 1 Tim miễn phí' },
    { k: 'crystal', r: 'r', name: 'Trái Tim Pha Lê', icon: '💎', cost: 12, max: 1, desc: () => 'Mê Hoặc của Trái Tim +0.5s' },
    { k: 'stick', r: 'c', name: 'Lightstick Cổ Vũ', icon: '🪄', cost: 8, max: 3, desc: lv => `Đạn Sóng Âm +0.2 st & nhanh +20% (Lv ${lv}/3)` },
    { k: 'hype', r: 'c', name: 'Fan Cổ Vũ', icon: '📣', cost: 8, max: 2, desc: lv => `Náo Nhiệt hồi +2/s (Lv ${lv}/2)` },
    // --- Theo Sân Khấu ---
    { k: 'guitar', r: 'r', name: 'Đàn Điện', icon: '🎸', cost: 12, max: 1, desc: () => '🔥 Rock: cứ Sóng Âm thứ 4 trúng địch thì NỔ thêm 0.5 st' },
    { k: 'glow', r: 'r', name: 'Gậy Phát Sáng', icon: '✨', cost: 12, max: 1, desc: () => '💎 Pop: đổi Phong Cách -> Phong Cách mới hồi xong NGAY (mỗi 4s 1 lần)' },
    { k: 'rose', r: 'c', name: 'Hoa Hồng', icon: '🌹', cost: 8, max: 1, desc: () => '💜 Ballad: hồi máu khi dùng kỹ năng / Lazer +50%' },
    { k: 'encore', r: 'r', name: 'Encore!', icon: '🎤', cost: 15, max: 1, desc: () => 'Buổi Trình Diễn 15s → 20s' },
    { k: 'guard', r: 'r', name: 'Bảo Vệ Thần Tượng', icon: '🛡️', cost: 12, max: 1, desc: () => 'Mỗi khi mở Buổi Trình Diễn: +1 Khiên & xoá mọi hiệu ứng xấu' },
    // --- Đặc biệt ---
    { k: 'crazy', r: 'r', name: 'Fan Cuồng', icon: '🤩', cost: 14, max: 1, desc: () => 'Mỗi Fan sắp mất có 50% được GIỮ lại' },
    { k: 'live', r: 'c', name: 'Livestream', icon: '📱', cost: 8, max: 1, desc: () => 'Mỗi khi mở Buổi Trình Diễn: +3 Fan' },
    { k: 'ad', r: 'c', name: 'Hợp Đồng Quảng Cáo', icon: '📜', cost: 10, max: 1, desc: () => 'Cuối hiệp mỗi 3 Fan +$5 (tối đa +$25/hiệp)' },
    { k: 'album', r: 'r', name: 'Phát Hành Album', icon: '💿', cost: 10, max: 3, desc: () => 'Lần mua KẾ TIẾP ở cửa hàng này rẻ hơn 40%' },
    { k: 'tour', r: 'l', name: 'Tour Bí Mật', icon: '🗺️', cost: 24, max: 1, desc: () => 'Mở Buổi Trình Diễn: 5s đầu có hiệu lực nền của CẢ 3 Sân Khấu' },
];
const IDOL_REROLL = 2;
function idolFanItem(k) { return IDOL_FAN_SHOP.find(it => it.k === k); }
function idolFanItemPrice(p, it) {
    let c = it.cost * Math.pow(2, idolLv(p, it.k));
    const d = idolData(p);
    if (d.album > 0 && it.k !== 'album') c = Math.ceil(c * 0.6);
    return c;
}
// Bày 4 món ngẫu nhiên theo độ hiếm (bỏ món đã tối đa)
function idolShopRoll(d, n) {
    n = n || 4;
    const open = IDOL_FAN_SHOP.filter(it => ((d.lv && d.lv[it.k]) || 0) < it.max);
    const out = [];
    for (let g = 0; g < 40 && out.length < n && out.length < open.length; g++) {
        const x = Math.random() * 100, r = x < IDOL_RARITY.l.w ? 'l' : (x < IDOL_RARITY.l.w + IDOL_RARITY.r.w ? 'r' : 'c');
        let pool = open.filter(it => it.r === r && !out.includes(it.k));
        if (!pool.length) pool = open.filter(it => !out.includes(it.k));
        if (!pool.length) break;
        out.push(pool[Math.floor(Math.random() * pool.length)].k);
    }
    d.offer = out; d.sold = [];
    return out;
}
// Mua 1 món (dùng chung cho người & bot)
function idolFanBuy(p, it) {
    const d = idolData(p), price = idolFanItemPrice(p, it);
    if (d.pts < price || idolLv(p, it.k) >= it.max || (d.sold || []).includes(it.k)) return false;
    d.pts -= price;
    if (d.album > 0 && it.k !== 'album') d.album--;
    if (it.k === 'album') d.album = (d.album || 0) + 1;
    d.lv[it.k] = idolLv(p, it.k) + 1;
    (d.sold = d.sold || []).push(it.k);
    return true;
}

// Evo bị khoá trong shop thường khi chưa đủ Fan -> trả về chữ hiển thị
function idolEvoLockText(p, item) {
    const need = IDOL_EVO_FANS[item.id];
    if (!need) return null;
    const f = idolFans(p);
    if (f >= need) return null;
    return `CẦN ≥ ${need} FAN (đang có ${f})`;
}

function idolFanShopButton(p, container, playerId) {
    const d = idolData(p);
    const card = document.createElement('div');
    card.className = 'card';
    card.style.border = '2px solid ' + IDOL_PINK;
    card.style.background = '#2a0c27';
    card.dataset.icon = '💗';
    const last = d.last ? `<br><span style="color:#fbcfe8">Hiệp trước: +${d.last.pts}💗${d.last.ad ? ` · +$${d.last.ad}` : ''}</span>` : '';
    const locks = idolEvoLocked(p).length ? `<br><span style="color:#94a3b8">🔒 EVO TẠM KHÓA (thiếu Fan)</span>` : '';
    card.innerHTML = `<h4 style="color:${IDOL_PINK}">💗 CỬA HÀNG YÊU THÍCH</h4><p>Fan: <b>${d.fans}</b> · Evo 1 / 2 cần 6 / 12 Fan, Full 18${last}${locks}</p><p style="color:#ff9de6;font-weight:bold">${d.pts}💗 · 4 món ngẫu nhiên</p>`;
    card.onclick = () => idolRenderFanShop(playerId);
    container.appendChild(card);
}

function idolFanSync(playerId) {
    if (typeof onlineManager !== 'undefined' && onlineManager.isOnline) onlineManager.sendLoadout(playerId);
}
function idolRenderFanShop(playerId) {
    const container = document.getElementById(`${playerId}-upgrades`);
    if (!container) return;
    const p = playerId === 'p1' ? p1 : p2;
    const d = idolData(p);
    if (!Array.isArray(d.offer)) idolShopRoll(d);
    if (!Array.isArray(d.sold)) d.sold = [];
    container.innerHTML = '';
    const title = document.getElementById('roundTitleText');
    if (title) title.innerText = `💗 CỬA HÀNG YÊU THÍCH — ${d.pts}💗 · ${d.fans} Fan${d.album > 0 ? ' · 💿 −40%' : ''}`;
    const back = document.createElement('div');
    back.className = 'card';
    back.style.border = '2px solid #e74c3c';
    back.innerHTML = '<h4 style="color:#ff6b6b">QUAY LẠI</h4><p>Về cửa hàng</p><p>🔙</p>';
    back.onclick = () => { if (typeof updateShopTitle === 'function') updateShopTitle(); renderShop(playerId, true); };
    container.appendChild(back);
    // Đổi hàng
    const rr = document.createElement('div');
    rr.className = 'card idol-reroll';
    rr.dataset.icon = '🔄';
    rr.style.border = '2px dashed ' + IDOL_PINK;
    rr.innerHTML = `<h4 style="color:#ff9de6">🔄 ĐỔI HÀNG</h4><p>Bày lại 4 món ngẫu nhiên khác</p><p style="color:${d.pts >= IDOL_REROLL ? '#ff9de6' : '#ef4444'};font-weight:bold">${IDOL_REROLL}💗</p>`;
    rr.onclick = () => {
        if (d.pts < IDOL_REROLL) return;
        d.pts -= IDOL_REROLL;
        idolShopRoll(d);
        if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
        idolFanSync(playerId);
        idolRenderFanShop(playerId);
    };
    container.appendChild(rr);
    for (const k of d.offer) {
        const it = idolFanItem(k);
        if (!it) continue;
        const R = IDOL_RARITY[it.r], lv = idolLv(p, it.k), maxed = lv >= it.max, sold = d.sold.includes(k), price = idolFanItemPrice(p, it);
        const card = document.createElement('div');
        card.className = 'card idol-fan-item' + (maxed || sold ? ' sold' : '');
        card.dataset.icon = it.icon;
        card.style.border = '2px solid ' + (maxed || sold ? '#64748b' : R.col);
        if (it.r === 'l' && !sold) card.style.boxShadow = '0 0 14px rgba(251,191,36,0.6)';
        card.innerHTML = `<h4 style="color:#ff9de6">${it.icon} ${it.name}${it.max > 1 ? ` <span style="color:#94a3b8">(${lv}/${it.max})</span>` : ''}</h4>` +
            `<p style="color:${R.col};font-size:0.75em;font-weight:bold;margin:0">${R.name}</p><p>${it.desc(lv)}</p>` +
            `<p style="color:${maxed || sold ? '#4ade80' : (d.pts >= price ? '#ff9de6' : '#ef4444')};font-weight:bold">${maxed || sold ? '✔ ĐÃ MUA' : price + '💗'}</p>`;
        if (!maxed && !sold) card.onclick = () => {
            if (!idolFanBuy(p, it)) return;
            if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted) soundSystem.playPowerup();
            idolFanSync(playerId);
            idolRenderFanShop(playerId);
        };
        container.appendChild(card);
    }
    if (typeof polishShopContainer === 'function') polishShopContainer(container);
}
// Bot: mua món đắt nhất mua được trong lượt bày, lặp tới khi hết tiền
function idolBotFanShop(p) {
    const d = idolData(p);
    if (!Array.isArray(d.offer)) idolShopRoll(d);
    for (let g = 0; g < 4; g++) {
        const list = d.offer.map(idolFanItem).filter(it => it && !(d.sold || []).includes(it.k) && idolLv(p, it.k) < it.max && idolFanItemPrice(p, it) <= d.pts);
        if (!list.length) break;
        list.sort((a, b) => idolFanItemPrice(p, b) - idolFanItemPrice(p, a));
        idolFanBuy(p, list[0]);
    }
}
