// ==========================================
// HUB "CHỌN NHÁNH TIẾN HÓA" — Evo 3 / Evo 4 có 2 nhánh (dùng chung cho mọi body khai báo EVO_BRANCHES)
// ------------------------------------------
// Dữ liệu: EVO_BRANCHES[body][slot] = [{ id:'a', name, icon, desc, skill? }, { id:'b', ... }] (js/data/evolutions.js)
// Trạng thái: p.evoBranch = { 3: 'a'|'b', 4: 'a'|'b' } — trường thuần, có trong NET_LOADOUT_KEYS (online đồng bộ).
// Luồng:
//  - Người chơi mua thẻ Evo 3/4 của body có nhánh -> shop vẽ lại -> HUB bật lên bắt chọn 1 trong 2 nhánh
//    (đóng HUB không được; nút Sẵn Sàng bị chặn tới khi chọn). Chọn xong: lưu, gửi LOADOUT (online), vẽ lại shop.
//  - Bot mua thẻ -> tự chọn nhánh 'a'. Phòng Tập: tab 🧬 EVO có nút chọn nhánh (mặc định 'a').
//  - Thẻ Evo 3/4 trong shop hiện mô tả cả 2 nhánh / nhánh đã chọn (bọc fullEvoDescription).
//  - Evo 4: nhánh có `skill` -> thay cấu hình Skill/Nộ (bọc EvoSystem.config).
// ==========================================
const EvoBranch = {
    open: null, // { pid, slot } đang hiện
    slots(p) {
        const body = p && p.weapon;
        if (!p || !EVO_BRANCHES[body]) return [];
        return [3, 4].filter(s => evoBranchList(body, s));
    },
    // Ô Evo có nhánh đã mua nhưng chưa chọn
    pending(p) {
        if (!p || typeof ownedEvos !== 'function') return null;
        for (const s of this.slots(p)) if (ownedEvos(p).some(e => e.evoSlot === s) && !evoBranchChosen(p, s)) return s;
        return null;
    },
    isBot(pid) { return typeof isGearBotPlayer === 'function' && isGearBotPlayer(pid); },
    isLocal(pid) { return !(typeof onlineManager !== 'undefined' && onlineManager.isOnline) || onlineManager.myPid() === pid; },
    choose(pid, slot, id, rerender = true) {
        const p = pid === 'p1' ? p1 : p2;
        if (!p) return;
        p.evoBranch = Object.assign({}, p.evoBranch || {}, { [slot]: id });
        this.hide();
        if (typeof onlineManager !== 'undefined' && onlineManager.isOnline && this.isLocal(pid)) onlineManager.sendLoadout(pid);
        if (rerender && typeof renderShop === 'function' && gameState.phase === 'upgrade') renderShop(pid, true);
    },
    // Bot / không có người chọn: mặc định 'a'
    autoPick(p) { for (const s of this.slots(p)) if (ownedEvos(p).some(e => e.evoSlot === s) && !evoBranchChosen(p, s)) p.evoBranch = Object.assign({}, p.evoBranch || {}, { [s]: evoBranchList(p.weapon, s)[0].id }); },
    el() {
        let m = document.getElementById('evoBranchModal');
        if (m) return m;
        m = document.createElement('div');
        m.id = 'evoBranchModal'; m.className = 'modal-overlay hub-settings'; m.style.zIndex = '960';
        m.innerHTML = '<div class="set-card"><div class="set-head"><div class="set-title"><span class="set-gear">✦</span> <span class="eb-title">CHỌN NHÁNH</span></div></div><div class="eb-sub"></div><div class="set-list eb-list"></div><div class="eb-note">Lựa chọn cố định cho cả trận — chọn 1 trong 2 nhánh để tiếp tục.</div></div>';
        const host = document.getElementById('settingsModal');
        (host && host.parentNode ? host.parentNode : document.body).appendChild(m);
        return m;
    },
    show(pid, slot) {
        const p = pid === 'p1' ? p1 : p2, list = evoBranchList(p.weapon, slot);
        if (!list) return;
        const m = this.el(), card = (EVOLUTIONS[p.weapon] || []).find(e => e.evoSlot === slot && !e.fullEvoGate);
        const body = (MODULES.BODY.find(b => b.id === p.weapon) || {}).name || p.weapon;
        m.querySelector('.eb-title').textContent = `CHỌN NHÁNH EVO ${slot}`;
        m.querySelector('.eb-sub').textContent = `${pid === 'p1' ? 'P1' : 'P2'} · ${body}${card ? ' · ' + card.name : ''}`;
        const box = m.querySelector('.eb-list');
        box.innerHTML = '';
        list.forEach(b => {
            const row = document.createElement('button');
            row.type = 'button'; row.className = 'set-row eb-row'; row.dataset.branch = b.id;
            const sk = b.skill ? `<em>Skill: ${b.skill.name} (CD ${b.skill.cooldown}s) · Tuyệt Kỹ: ${b.skill.ultimateName}</em>` : '';
            row.innerHTML = `<span class="set-ico">${b.icon || (b.id === 'a' ? 'A' : 'B')}</span><span class="set-txt"><b>NHÁNH ${b.id.toUpperCase()} · ${b.name}</b><small>${b.desc}</small>${sk}</span>`;
            row.onclick = () => { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && soundSystem.playPowerup) soundSystem.playPowerup(); this.choose(pid, slot, b.id); };
            box.appendChild(row);
        });
        m.classList.toggle('eb-p2', pid === 'p2' && !(typeof onlineManager !== 'undefined' && onlineManager.isOnline));
        m.style.display = 'flex';
        this.open = { pid, slot };
    },
    hide() { const m = document.getElementById('evoBranchModal'); if (m) m.style.display = 'none'; this.open = null; },
    // Gọi sau khi shop vẽ: có nhánh chờ chọn -> bật HUB
    check(pid) {
        const p = pid === 'p1' ? p1 : p2;
        if (!p || (typeof gameState !== 'undefined' && gameState.phase !== 'upgrade')) return false;
        const s = this.pending(p);
        if (!s) return false;
        if (this.isBot(pid)) { this.autoPick(p); return false; }
        if (!this.isLocal(pid)) return false;
        if (!this.open || this.open.pid !== pid || this.open.slot !== s) this.show(pid, s);
        return true;
    },
};

(function installEvoBranch() {
    if (typeof NET_LOADOUT_KEYS !== 'undefined' && !NET_LOADOUT_KEYS.includes('evoBranch')) NET_LOADOUT_KEYS.push('evoBranch');
    // Cấu hình Skill/Nộ theo nhánh Evo 4
    if (typeof EvoSystem !== 'undefined') {
        const cfg = EvoSystem.config;
        EvoSystem.config = function (p) {
            const c = cfg.call(this, p);
            if (!c || !p) return c;
            const info = evoBranchList(p.weapon, 4) ? evoBranchInfo(p, 4) : null;
            return info && info.skill ? info.skill : c;
        };
    }
    // Mô tả thẻ Evo 3/4 trong shop theo nhánh
    if (typeof fullEvoDescription === 'function') {
        const desc = fullEvoDescription;
        fullEvoDescription = function (p, e) {
            const list = p && e && e.evoSlot && !e.fullEvoGate ? evoBranchList(p.weapon, e.evoSlot) : null;
            if (!list) return desc.apply(this, arguments);
            const own = p.hasUpgrade(e.id), chosen = own && evoBranchChosen(p, e.evoSlot) ? evoBranch(p, e.evoSlot) : null;
            const lines = list.map(b => `<span style="display:block;margin-top:3px;${chosen && chosen !== b.id ? 'opacity:0.45;' : ''}">${chosen === b.id ? '✔ ' : ''}${b.icon || ''} <b>${b.id.toUpperCase()} · ${b.name}</b>: ${b.desc}</span>`).join('');
            return `${own ? (chosen ? 'Đã chọn nhánh:' : '⚠ Chưa chọn nhánh!') : 'Mua xong chọn 1 trong 2 nhánh:'}${lines}`;
        };
    }
    // Bot mua thẻ có nhánh -> chọn 'a' ngay
    const add = Player.prototype.addUpgrade;
    Player.prototype.addUpgrade = function (id) {
        const ok = add.apply(this, arguments);
        if (ok && typeof EvoBranch !== 'undefined') {
            const pid = this.id === 1 ? 'p1' : 'p2';
            if (EvoBranch.isBot(pid)) EvoBranch.autoPick(this);
        }
        return ok;
    };
    // Shop vẽ xong -> kiểm tra nhánh chờ chọn
    if (typeof renderShop === 'function') {
        const shop = renderShop;
        renderShop = function (pid) {
            const r = shop.apply(this, arguments);
            try { EvoBranch.check(pid); } catch (e) { }
            return r;
        };
    }
    // Chặn Sẵn Sàng khi chưa chọn nhánh
    if (typeof handlePlayerReady === 'function') {
        const ready = handlePlayerReady;
        handlePlayerReady = function (pid, remote) {
            const p = pid === 'p1' ? p1 : p2;
            if (!remote && p && EvoBranch.pending(p)) {
                if (EvoBranch.isBot(pid) || !EvoBranch.isLocal(pid)) EvoBranch.autoPick(p);
                else { EvoBranch.check(pid); return false; }
            }
            return ready.apply(this, arguments);
        };
    }
    // Vào trận: ai còn chưa chọn -> 'a' (an toàn)
    const setup = Player.prototype.setupForNewRound;
    Player.prototype.setupForNewRound = function () {
        if (EvoBranch.pending(this) && (!(typeof onlineManager !== 'undefined' && onlineManager.isOnline) || onlineManager.role !== 'guest')) EvoBranch.autoPick(this);
        if (EvoBranch.open) EvoBranch.hide();
        return setup.apply(this, arguments);
    };
    // Phòng Tập: chọn nhánh trong tab 🧬 EVO
    if (typeof SandboxLab !== 'undefined') {
        const render = SandboxLab.renderPanel, click = SandboxLab.onPanelClick;
        SandboxLab.renderPanel = function () {
            const r = render.apply(this, arguments);
            try {
                const el = document.getElementById('labPanel'), p = this.P(this.target);
                if (el && this.panelOpen && this.tab === 'evo' && p && EvoBranch.slots(p).length) {
                    const cards = el.querySelector('.lab-cards');
                    const div = document.createElement('div');
                    div.className = 'lab-seg lab-wrap eb-lab';
                    div.innerHTML = EvoBranch.slots(p).map(s => evoBranchList(p.weapon, s).map(b =>
                        `<button data-evobr="${s}:${b.id}" class="${evoBranch(p, s) === b.id ? 'on' : ''}" title="${String(b.desc).replace(/"/g, '&quot;')}">E${s}·${b.id.toUpperCase()} ${b.icon || ''} ${b.name}</button>`).join('')).join('');
                    if (cards) cards.parentNode.insertBefore(div, cards); else el.appendChild(div);
                }
            } catch (e) { }
            return r;
        };
        SandboxLab.onPanelClick = function (e) {
            const b = e && e.target && e.target.closest && e.target.closest('[data-evobr]');
            if (b) {
                const [s, id] = b.dataset.evobr.split(':'), p = this.P(this.target);
                p.evoBranch = Object.assign({}, p.evoBranch || {}, { [s]: id });
                if (typeof this.reinit === 'function') this.reinit(p);
                this.toast(p, `NHÁNH EVO ${s}: ${id.toUpperCase()}`, '#e879f9');
                this.renderPanel();
                return;
            }
            return click.apply(this, arguments);
        };
    }
})();
