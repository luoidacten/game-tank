// ==========================================
// CHẾ ĐỘ CHỌN TỰ DO + RANK (cấm / chọn, nhiều set)
// ------------------------------------------
// * CHỌN TỰ DO (MatchModes.mode = 'free'): trận thường (shop, Evo, G.E.A.R, tiền... như cũ) nhưng ở Hiệp 1
//   mỗi người mở lưới chọn BẤT KỲ body nào (js/game/body-picker.js) thay vì 3 thẻ ngẫu nhiên.
// * RANK (RankMode): CẤM/CHỌN trước trận rồi tối đa 5 SET (BO3, BO5, BO3, BO5, BO7), ai thắng 3 SET trước thắng chung cuộc.
//   - Thứ tự draft (A = người đi trước, bốc ngẫu nhiên; vòng 2 đảo lượt kiểu "rắn"):
//       vòng 1: A cấm 2 · B cấm 2 · A chọn 1 · B chọn 1
//       vòng 2: B cấm 2 · A cấm 2 · B chọn 1 · A chọn 1
//       vòng 3: A cấm 2 · B cấm 2 · A chọn 1 · B chọn 1
//     -> mỗi người cấm 6, chọn 3 (tối đa 12 cấm, 6 chọn); body đã cấm / đã được chọn thì không chọn / cấm được nữa.
//     Mỗi lượt có đếm giờ; hết giờ tự chọn ngẫu nhiên phần còn thiếu.
//   - Mỗi set: 2 bên chọn BÍ MẬT ĐỒNG THỜI 1 trong 3 body đã pick; body đã dùng thì khoá tới khi đã dùng đủ cả 3
//     (sau đó mở lại cả 3). Lộ mặt khi cả 2 đã chọn (màn VS) rồi vào trận như trận mới (tiền/shop/Evo reset),
//     winScore = số hiệp cần thắng của set.
//   - Đối thủ: Bot (TourneyBot: tự cấm body mạnh, chọn body hợp, có độ trễ), 2 người 1 máy (lần lượt bấm, màn lật cho P2
//     khi điện thoại dọc), Online (tin nhắn ngoài trận RK_STATE/RK_ACT: máy chủ quyết định, khách gửi lựa chọn).
// State giữa các set nằm trong RankMode.s (KHÔNG thuộc mô phỏng, không gửi trong SYNC / Snapshot).
// ==========================================

// Sức mạnh tương đối (tỉ lệ thắng mô phỏng bot vs bot, tools/docs/simavg.json) — để bot cấm / chọn
const RANK_STRENGTH = {"basic":60,"money_tank":24,"tank":84,"ice":43,"big_bullet":53,"shotgun":36,"overload":83,"smg":29,"lazer_charge":66,"lazer_auto":32,"rocket":80,"portal":40,"wind_slash":64,"storm":38,"acid":46,"engineer":59,"ghost":38,"aaa":82,"blade_god":70,"van_kiem":32,"water_gun":63,"furnace":55,"am_duong_su":50,"six_barrel":38,"the_strongest":32,"sniper":40,"cung":35,"mirror":32,"sukuna":83,"paradox":33,"magician":75,"inventor":24,"shadow_hunter":42,"shortgunATK":87,"thunder":46,"magnet":68,"evolution":33,"death_lock":35,"creator":42,"necromancer":68,"genius":37,"kiem_khach":35,"sprayer":56,"customize":33,"kiem_su":46};

const MatchModes = {
    mode: null,          // 'free' | 'rank' | null — chế độ của trận đang chơi
    opp: null,           // 'bot' | 'local' | 'online'
    kind: 'free',        // màn thiết lập đang mở
    onlineMode: null,    // chế độ chủ phòng chọn khi vào Online từ màn này
    botLv: 3,
    freeWins: 3,
    classic: false,
    botBody: null,
    saved: null,

    el(id) { return document.getElementById(id); },
    esc(s) { return BodyPicker.esc(s); },
    snd(k) { try { if (soundSystem && !soundSystem.muted && soundSystem[k]) soundSystem[k](); } catch (e) { } },
    isOnline() { return typeof onlineManager !== 'undefined' && onlineManager.isOnline; },
    lvName(lv) { return (typeof BOT_LEVELS !== 'undefined' && BOT_LEVELS[lv]) ? BOT_LEVELS[lv].name : 'Cấp ' + lv; },

    // ---------- MENU ----------
    init() {
        const modes = document.querySelector('#mainMenu .menu-screen[data-screen="modes"] .menu-actions');
        if (modes && !this.el('openFreePickBtn')) {
            const back = modes.querySelector('.menu-back');
            const mk = (id, cls, icon, title, sub) => {
                const b = document.createElement('button');
                b.id = id; b.className = 'glow-btn mode-card ' + cls; b.type = 'button';
                b.innerHTML = `<span class="mode-card-icon">${icon}</span><span class="mode-card-text"><b>${title}</b><small>${sub}</small></span>`;
                modes.insertBefore(b, back);
                return b;
            };
            mk('openFreePickBtn', 'mode-card-free', '🎯', 'CHỌN TỰ DO', 'Chọn bất kỳ body nào · Bot / 2 người / Online')
                .addEventListener('click', () => this.openSetup('free'));
            mk('openRankBtn', 'mode-card-rank', '🏅', 'RANK', 'Cấm / Chọn · 5 set BO3–BO7 · thắng 3 set')
                .addEventListener('click', () => this.openSetup('rank'));
        }
        const box = document.querySelector('#mainMenu .menu-container');
        if (box && !document.querySelector('.menu-screen[data-screen="mmsetup"]')) {
            const sc = document.createElement('div');
            sc.className = 'menu-screen'; sc.dataset.screen = 'mmsetup';
            sc.innerHTML = `<div class="menu-screen-title" id="mmSetupTitle">🎯 CHỌN TỰ DO</div>
                <div class="mm-setup-desc" id="mmSetupDesc"></div>
                <div class="mode-select-box" id="mmBoBox"><div class="mode-label">THỂ THỨC:</div><div class="mode-options">
                    <button type="button" class="mm-opt" data-k="wins" data-v="2">BO3</button><button type="button" class="mm-opt" data-k="wins" data-v="3">BO5</button><button type="button" class="mm-opt" data-k="wins" data-v="4">BO7</button></div></div>
                <div class="mode-select-box"><div class="mode-label">LUẬT CHƠI:</div><div class="mode-options">
                    <button type="button" class="mm-opt" data-k="classic" data-v="0">⚙️ G.E.A.R</button><button type="button" class="mm-opt" data-k="classic" data-v="1">🏛️ CỔ ĐIỂN</button></div></div>
                <div class="mode-select-box"><div class="mode-label">CẤP BOT (nếu đấu Bot):</div><div class="mode-options mm-lv">
                    ${[1, 2, 3, 4, 5].map(l => `<button type="button" class="mm-opt" data-k="lv" data-v="${l}">${this.lvName(l)}</button>`).join('')}</div></div>
                <div class="menu-actions">
                    <button type="button" class="glow-btn mode-card" data-opp="bot"><span class="mode-card-icon">🤖</span><span class="mode-card-text"><b>ĐẤU VỚI BOT</b><small>Bot chọn body / cấm chọn tự động</small></span></button>
                    <button type="button" class="glow-btn mode-card" data-opp="local"><span class="mode-card-icon">👥</span><span class="mode-card-text"><b>2 NGƯỜI 1 MÁY</b><small>Điện thoại (P2 lật 180°) hoặc máy tính (P1 trái · P2 phải)</small></span></button>
                    <button type="button" class="glow-btn mode-card mode-card-net" data-opp="online"><span class="mode-card-icon">🌐</span><span class="mode-card-text"><b>ONLINE</b><small>Tạo / vào phòng — chủ phòng quyết định chế độ</small></span></button>
                    <button type="button" class="glow-btn btn-dark menu-back" data-mmback="1">&#8592; QUAY LẠI</button>
                </div>`;
            const hint = box.querySelector('.menu-footer-hint');
            box.insertBefore(sc, hint || null);
            sc.addEventListener('click', e => {
                const o = e.target.closest('.mm-opt');
                if (o) {
                    if (o.dataset.k === 'wins') this.freeWins = +o.dataset.v;
                    if (o.dataset.k === 'classic') this.classic = o.dataset.v === '1';
                    if (o.dataset.k === 'lv') this.botLv = +o.dataset.v;
                    this.syncSetup(); this.snd('playCoin');
                    return;
                }
                const b = e.target.closest('[data-opp]');
                if (b) { this.snd('playClick'); this.start(this.kind, b.dataset.opp); return; }
                if (e.target.closest('[data-mmback]')) { this.showScreen('modes'); this.snd('playClick'); }
            });
        }
        // Online: phòng mở từ Cổ Điển = trận thường
        const ob = this.el('openOnlineBtn');
        if (ob) ob.addEventListener('click', e => { if (e.isTrusted) this.onlineMode = null; this.updateLobbyBanner(); });
        const cb = this.el('closeOnlineBtn');
        if (cb) cb.addEventListener('click', () => { if (!this.mode) this.onlineMode = null; });
        // Về menu / thoát trận -> thoát chế độ
        ['backToMainMenuBtn', 'backToMenuFromEndBtn'].forEach(id => { const b = this.el(id); if (b) b.addEventListener('click', () => this.exit()); });
        this.wrapHud();
        try { const v = JSON.parse(localStorage.getItem('cy_mm') || '{}'); if (v.lv) this.botLv = v.lv; if (v.wins) this.freeWins = v.wins; this.classic = !!v.classic; } catch (e) { }
    },
    showScreen(name) {
        document.querySelectorAll('#mainMenu .menu-screen').forEach(sc => sc.classList.toggle('active', sc.dataset.screen === name));
        const box = document.querySelector('#mainMenu .menu-container');
        if (box) box.scrollTop = 0;
    },
    openSetup(kind) {
        this.kind = kind;
        this.el('mmSetupTitle').textContent = kind === 'rank' ? '🏅 RANK · CẤM / CHỌN' : '🎯 CHỌN TỰ DO';
        this.el('mmSetupDesc').innerHTML = kind === 'rank'
            ? 'Mỗi người <b>cấm 6</b> · <b>chọn 3</b> body (lần lượt). Tối đa <b>5 SET</b>: BO3 · BO5 · BO3 · BO5 · BO7 — <b>thắng 3 set</b> trước là vô địch. Mỗi set chọn bí mật 1 trong 3 body, dùng hết cả 3 mới được dùng lại.'
            : 'Trận thường (shop, Evo, G.E.A.R, tiền như cũ) nhưng ở Hiệp 1 được <b>chọn bất kỳ body nào</b> trong ' + BodyPicker.bodies().length + ' body.';
        this.el('mmBoBox').style.display = kind === 'rank' ? 'none' : '';
        this.syncSetup();
        this.showScreen('mmsetup');
        this.snd('playClick');
    },
    syncSetup() {
        document.querySelectorAll('.menu-screen[data-screen="mmsetup"] .mm-opt').forEach(o => {
            const k = o.dataset.k, v = +o.dataset.v;
            o.classList.toggle('active', (k === 'wins' && v === this.freeWins) || (k === 'classic' && v === (this.classic ? 1 : 0)) || (k === 'lv' && v === this.botLv));
        });
        try { localStorage.setItem('cy_mm', JSON.stringify({ lv: this.botLv, wins: this.freeWins, classic: this.classic })); } catch (e) { }
    },

    // ---------- BẮT ĐẦU ----------
    start(kind, opp) {
        if (opp === 'online') return this.openOnline(kind);
        this.saveGs();
        this.mode = kind; this.opp = opp;
        this.el('mainMenu').style.display = 'none';
        if (kind === 'rank') { RankMode.startOffline(opp); return; }
        this.launchFree();
    },
    saveGs() { if (!this.saved) this.saved = { winScore: gameState.winScore, classic: gameState.classicMode }; },
    launchFree() {
        gameState.winScore = this.freeWins;
        gameState.classicMode = this.classic;
        this.prepBot(this.opp === 'bot' ? this.randBody() : null);
        startBattle();
        this.applyNames();
        if (typeof updateCanvasDimensions === 'function') updateCanvasDimensions();
    },
    randBody() { const ids = BodyPicker.bodies().map(m => m.id); return ids[Math.floor(Math.random() * ids.length)]; },
    // Bot ở P2 (TourneyBot: tự chọn body đã chốt + G.E.A.R, tự mua đồ các hiệp sau)
    prepBot(body) {
        if (typeof PVE !== 'undefined' && PVE.active) PVE.exit();
        if (typeof botAI !== 'undefined') botAI.enabled = false;
        if (typeof TourneyBot !== 'undefined') {
            if (body) TourneyBot.begin(null, { name: 'BOT', lv: this.botLv, body });
            else TourneyBot.end();
        }
        this.botBody = body || null;
        const tb = this.el('trainingToolbar'); if (tb) tb.style.display = 'none';
        const p2c = this.el('p2-controls'); if (p2c) p2c.style.display = body ? 'none' : 'flex';
    },
    names() {
        if (this.opp === 'bot') return { p1: 'BẠN', p2: 'BOT ' + this.lvName(this.botLv) };
        if (this.opp === 'online' && typeof onlineManager !== 'undefined') {
            const L = onlineManager.playersLobbyData || [];
            const h = L.find(p => p.isHost), g = L.find(p => !p.isHost);
            return { p1: (h && h.nickname) || 'CHỦ PHÒNG', p2: (g && g.nickname) || 'KHÁCH' };
        }
        return { p1: 'NGƯỜI 1', p2: 'NGƯỜI 2' };
    },
    applyNames() {
        if (this.opp === 'online') return; // online tự ghi nhãn BẠN / ĐỐI THỦ
        const n = this.names(), tag = this.mode === 'rank' ? '🏅' : '🎯';
        const t1 = document.querySelector('.p1-tag'), t2 = document.querySelector('.p2-tag');
        if (t1) t1.innerHTML = `🔵 ${this.esc(n.p1)} · ${tag}`;
        if (t2) t2.innerHTML = `🔴 ${this.esc(n.p2)} · ${tag}`;
    },
    exit() {
        if (!this.mode && !RankMode.active && !this.onlineMode) return;
        RankMode.stop();
        BodyPicker.closeOverlay();
        if (this.botBody && typeof TourneyBot !== 'undefined') TourneyBot.end();
        this.botBody = null;
        this.mode = null; this.opp = null; this.onlineMode = null;
        if (this.saved) { gameState.winScore = this.saved.winScore; gameState.classicMode = this.saved.classic; this.saved = null; }
        const t1 = document.querySelector('.p1-tag'), t2 = document.querySelector('.p2-tag');
        if (t1 && !this.isOnline()) t1.innerHTML = '🔵 PLAYER 1 (BLUE)';
        if (t2) t2.innerHTML = '🔴 PLAYER 2 (RED)';
        const p2c = this.el('p2-controls'); if (p2c && !this.isOnline()) p2c.style.display = 'flex';
        this.updateLobbyBanner();
        this.patchBadge();
        this.showScreen('home');
    },

    // ---------- ONLINE ----------
    openOnline(kind) {
        this.onlineMode = kind;
        const m = this.el('onlineModal');
        if (m) { m.style.display = 'flex'; m.classList.add('active'); }
        if (typeof onlineManager !== 'undefined' && !onlineManager.isOnline) onlineManager.switchTab('create');
        this.updateLobbyBanner();
    },
    updateLobbyBanner(remote) {
        let b = this.el('mmLobbyMode');
        const host = this.el('activeLobbyView') || this.el('onlineModal');
        if (!b && host) {
            b = document.createElement('div');
            b.id = 'mmLobbyMode'; b.className = 'mm-lobby-mode';
            const modal = this.el('onlineModal');
            const tgt = modal && modal.querySelector('.modal-content, .online-content, .modal-box') || host;
            tgt.insertBefore(b, tgt.firstChild && tgt.firstChild.nextSibling || null);
        }
        if (!b) return;
        const m = remote !== undefined ? remote : this.onlineMode;
        b.style.display = m ? 'block' : 'none';
        b.innerHTML = m === 'rank' ? '🏅 CHẾ ĐỘ: <b>RANK</b> · cấm/chọn · 5 set' + (remote !== undefined ? ' <small>(chủ phòng chọn)</small>' : '')
            : m === 'free' ? '🎯 CHẾ ĐỘ: <b>CHỌN TỰ DO</b> · chọn mọi body' + (remote !== undefined ? ' <small>(chủ phòng chọn)</small>' : '') : '';
    },
    // Máy chủ bấm BẮT ĐẦU: 'hold' = Rank mở màn cấm/chọn (chưa vào trận); còn lại = nhãn mm gửi kèm START_MATCH
    hostStart() {
        if (this.onlineMode === 'rank') {
            if (RankMode.launching) { this.mode = 'rank'; this.opp = 'online'; return 'rank'; }
            if (!RankMode.active) RankMode.beginOnline();
            return 'hold';
        }
        if (this.onlineMode === 'free') { this.mode = 'free'; this.opp = 'online'; return 'free'; }
        if (!RankMode.active) this.mode = null;
        return null;
    },
    onStartMatch(mm) {
        if (mm === 'free' || mm === 'rank') { this.mode = mm; this.opp = 'online'; }
        else if (!RankMode.active) { this.mode = null; }
    },
    onNet(d) {
        if (!d || !d.type) return false;
        if (d.type === 'JOIN_LOBBY' && onlineManager.role === 'host') {
            setTimeout(() => { if (onlineManager.isOnline) onlineManager.sendNetworkMessage({ type: 'MM_MODE', m: this.onlineMode || null }); }, 400);
            return false;
        }
        if (d.type === 'MM_MODE') { if (onlineManager.role === 'guest') this.updateLobbyBanner(d.m || null); return true; }
        if (d.type === 'RK_STATE' || d.type === 'RK_ACT') { RankMode.onNet(d); return true; }
        return false;
    },

    // ---------- HIỆP 1: CHỌN BODY ----------
    // Trả về true nếu đã tự vẽ phần chọn body (thay 3 thẻ ngẫu nhiên)
    renderPick(pid, container) {
        if (gameState.round !== 1) return false;
        const forced = this.mode === 'rank' ? RankMode.forcedBody(pid) : null;
        if (this.mode !== 'free' && !forced) return false;
        const team = pid === 'p2' ? 2 : 1;
        const title = this.el('roundTitleText');
        if (this.mode === 'rank') {
            if (title) title.innerText = RankMode.setLabel() + ' — VÀO TRẬN';
            const mod = BodyPicker.mod(forced);
            if (typeof TourneyBot !== 'undefined' && TourneyBot.isBot && TourneyBot.isBot(pid)) return true; // bot tự chọn
            const div = this.bodyCard(mod, team, '🏅 BODY CỦA SET');
            container.innerHTML = ''; container.appendChild(div);
            setTimeout(() => { // tự chốt body đã chọn cho set -> bước G.E.A.R như thường
                const pl = pid === 'p1' ? p1 : p2;
                if (gameState.phase === 'upgrade' && gameState.round === 1 && pl && !pl.upgrades.includes(mod.id) && div.isConnected) commitBodyPick(pid, mod, div);
            }, 450);
            return true;
        }
        // Chọn Tự Do
        if (typeof TourneyBot !== 'undefined' && TourneyBot.isBot && TourneyBot.isBot(pid)) return true;
        if (title && !this.isOnline()) title.innerText = 'ROUND 1 - 🎯 CHỌN TỰ DO (MỌI BODY)';
        else if (title) title.innerText = `ROUND 1 - 🎯 CHỌN TỰ DO (BẠN: ${onlineManager.role === 'guest' ? 'ĐỎ' : 'XANH'})`;
        container.innerHTML = '';
        const open = document.createElement('div');
        open.className = 'card pick-card body-pick-card mm-free-card';
        open.innerHTML = `<div class="mm-free-ic">🎯</div><h4>CHỌN BODY</h4><p>Chạm để mở lưới<br><b>${BodyPicker.bodies().length}</b> body · tìm kiếm & lọc</p>`;
        const flipOf = () => {
            let flip = false;
            for (let el = container; el && el !== document.body; el = el.parentElement) {
                const t = getComputedStyle(el).transform;
                if (t && t.startsWith('matrix(-1')) flip = !flip;
            }
            return flip;
        };
        open.onclick = () => {
            this.snd('playClick');
            BodyPicker.openOverlay({
                title: `🎯 ${pid === 'p1' ? '🔵 P1' : '🔴 P2'} · CHỌN BODY`, sub: 'Chọn bất kỳ body nào', team, flip: flipOf(),
                onPick: id => {
                    if (gameState.phase !== 'upgrade' || gameState.round !== 1) return;
                    const mod = BodyPicker.mod(id);
                    const div = this.bodyCard(mod, team, '🎯 TỰ CHỌN');
                    container.innerHTML = ''; container.appendChild(div);
                    commitBodyPick(pid, mod, div);
                },
            });
        };
        container.appendChild(open);
        return true;
    },
    bodyCard(mod, team, chip) {
        const div = document.createElement('div');
        div.className = 'card pick-card body-pick-card';
        div.innerHTML = `${chip ? `<span class="pick-chip">${chip}</span>` : ''}<canvas class="pick-art" width="128" height="128"></canvas><h4>${this.esc(mod.name)}</h4>`;
        try { drawGuideArt(div.querySelector('.pick-art'), mod.id, 0, team); } catch (e) { }
        if (typeof makeBodyGuideButton === 'function') div.appendChild(makeBodyGuideButton(mod.id, team));
        return div;
    },

    // ---------- HUD: nhãn hiệp / tiêu đề shop kèm tỉ số set ----------
    wrapHud() {
        if (typeof updateScoreBoard === 'function' && !updateScoreBoard._mm) {
            const orig = updateScoreBoard;
            updateScoreBoard = function () {
                const r = orig.apply(this, arguments);
                try { MatchModes.patchBadge(); } catch (e) { }
                return r;
            };
            updateScoreBoard._mm = true;
        }
        if (typeof updateShopTitle === 'function' && !updateShopTitle._mm) {
            const orig = updateShopTitle;
            updateShopTitle = function () {
                const r = orig.apply(this, arguments);
                try {
                    const t = document.getElementById('roundTitleText');
                    if (t && MatchModes.mode === 'rank' && RankMode.active) t.innerText = RankMode.setLabel() + ' · ' + t.innerText;
                } catch (e) { }
                return r;
            };
            updateShopTitle._mm = true;
        }
    },
    patchBadge() {
        // Chip tỉ số set trong trận (Rank)
        let chip = this.el('rkHudChip');
        const rankOn = this.mode === 'rank' && RankMode.active && RankMode.s && RankMode.s.sets[RankMode.s.set];
        if (rankOn && !chip) {
            chip = document.createElement('div');
            chip.id = 'rkHudChip';
            (this.el('gameContainer') || document.body).appendChild(chip);
        }
        if (chip) {
            chip.style.display = rankOn ? '' : 'none';
            if (rankOn) {
                const s = RankMode.s;
                chip.innerHTML = `🏅 SET ${s.set + 1}<i>BO${RankMode.boOf(s.set)}</i><span>SET <b class="c1">${s.wins.p1}</b>–<b class="c2">${s.wins.p2}</b></span><span>HIỆP <b class="c1">${gameState.p1Score}</b>–<b class="c2">${gameState.p2Score}</b></span>`;
            }
        }
        const b = this.el('hudRoundBadge');
        if (!b) return;
        if (this.mode === 'rank' && RankMode.active && RankMode.s) {
            b.innerText = `${RankMode.setLabel(true)} • HIỆP ${gameState.round}`;
            b.classList.add('mm-rank-pill');
        } else {
            b.classList.remove('mm-rank-pill');
            if (this.mode === 'free') b.innerText = '🎯 ' + b.innerText;
        }
    },
};

// ==========================================
// RANK
// ==========================================
const RankMode = {
    BO: [3, 5, 3, 5, 7],
    WIN_SETS: 3,
    T: { ban: 30000, pick: 25000, set: 25000, reveal: 2800, after: 1700, botMin: 650, botMax: 1500 },
    active: false,
    s: null,          // state (máy chủ / offline là bản gốc; khách online là bản sao)
    opp: null,        // 'bot' | 'local' | 'online'
    me: null,         // online: pid của máy này
    launching: false,
    timer: 0,
    botAt: 0,
    sel: null,        // body đang chạm trong lưới (chưa xác nhận)
    myChoice: null,   // khách online: body set đã chọn (bản gốc của máy chủ giấu)

    el(id) { return document.getElementById(id); },
    esc(s) { return BodyPicker.esc(s); },
    other(pid) { return pid === 'p1' ? 'p2' : 'p1'; },
    auth() { return this.opp !== 'online' || (typeof onlineManager !== 'undefined' && onlineManager.role === 'host'); },
    now() { return Date.now(); },

    newState(names) {
        const first = Math.random() < 0.5 ? 'p1' : 'p2';
        const steps = [];
        for (let c = 0; c < 3; c++) {
            const a = c % 2 === 0 ? first : this.other(first), b = this.other(a);
            steps.push({ pid: a, act: 'ban', n: 2 }, { pid: b, act: 'ban', n: 2 }, { pid: a, act: 'pick', n: 1 }, { pid: b, act: 'pick', n: 1 });
        }
        return {
            v: 1, phase: 'draft', first, steps, step: 0, done: 0,
            bans: { p1: [], p2: [] }, picks: { p1: [], p2: [] },
            until: this.now() + this.T.ban, set: 0, sets: [], wins: { p1: 0, p2: 0 }, used: { p1: [], p2: [] },
            ch: { p1: null, p2: null }, names, classic: !!MatchModes.classic, log: [],
        };
    },
    startOffline(opp) {
        this.opp = opp; this.me = null;
        MatchModes.prepBot(null);
        this.begin(this.newState(MatchModes.names()));
    },
    beginOnline() {
        this.opp = 'online'; this.me = 'p1';
        MatchModes.saveGs();
        MatchModes.mode = 'rank'; MatchModes.opp = 'online';
        onlineManager.matchActive = true; // rời phòng lúc draft = đối thủ thoát
        this.hideMenus();
        this.begin(this.newState(MatchModes.names()));
    },
    begin(s) {
        this.stop(true);
        this.active = true;
        this.s = s;
        this.sel = null; this.myChoice = null;
        this.timer = setInterval(() => this.tick(), 200);
        this.push();
    },
    stop(keep) {
        if (this.timer) clearInterval(this.timer);
        this.timer = 0;
        ['rankOverlay'].forEach(id => { const e = this.el(id); if (e) e.remove(); });
        if (!keep) { this.active = false; this.s = null; this.launching = false; }
        this.ui = null;
    },
    hideMenus() {
        ['mainMenu', 'endScreen', 'upgradeScreen', 'pauseMenuModal'].forEach(id => { const e = this.el(id); if (e) e.style.display = 'none'; });
        const m = this.el('onlineModal'); if (m) { m.style.display = 'none'; m.classList.remove('active'); }
    },

    // ---------- LUẬT ----------
    taken(id) { const s = this.s; return s.bans.p1.includes(id) || s.bans.p2.includes(id) || s.picks.p1.includes(id) || s.picks.p2.includes(id); },
    freeIds() { return BodyPicker.bodies().map(m => m.id).filter(id => !this.taken(id)); },
    curStep() { const s = this.s; return s && s.phase === 'draft' ? s.steps[s.step] : null; },
    avail(pid) {
        const s = this.s, used = s.used[pid] || [];
        const a = s.picks[pid].filter(id => !used.includes(id));
        return a.length ? a : s.picks[pid].slice();
    },
    boOf(i) { return this.BO[Math.min(i, this.BO.length - 1)]; },
    winsOf(i) { return Math.ceil(this.boOf(i) / 2); },
    setLabel(short) {
        const s = this.s; if (!s) return '';
        const i = s.set, bo = this.boOf(i);
        return short ? `🏅 SET ${i + 1} • BO${bo} • ${s.wins.p1}–${s.wins.p2}`
            : `🏅 SET ${i + 1} · BO${bo} · Tỉ số set ${s.wins.p1}–${s.wins.p2}`;
    },

    // Hành động của 1 người (máy chủ/offline áp dụng; khách gửi lên máy chủ)
    act(pid, kind, id) {
        if (!this.active || !this.s) return;
        if (!this.auth()) { onlineManager.sendNetworkMessage({ type: 'RK_ACT', k: kind, id }); if (kind === 'set') this.myChoice = id; return; }
        if (this.apply(pid, kind, id)) this.push();
    },
    apply(pid, kind, id) {
        const s = this.s;
        if (kind === 'ban' || kind === 'pick') {
            const st = this.curStep();
            if (!st || st.pid !== pid || st.act !== kind || !BodyPicker.mod(id) || this.taken(id)) return false;
            (kind === 'ban' ? s.bans : s.picks)[pid].push(id);
            s.log.push({ pid, kind, id });
            s.done++;
            if (s.done >= st.n) {
                s.step++; s.done = 0;
                if (s.step >= s.steps.length) this.enterSetPick();
                else s.until = this.now() + (s.steps[s.step].act === 'ban' ? this.T.ban : this.T.pick);
            }
            this.botAt = 0;
            return true;
        }
        if (kind === 'set') {
            if (s.phase !== 'setpick' || s.ch[pid] || !this.avail(pid).includes(id)) return false;
            s.ch[pid] = id;
            if (s.ch.p1 && s.ch.p2) {
                s.sets[s.set] = { bo: this.boOf(s.set), b1: s.ch.p1, b2: s.ch.p2, s1: 0, s2: 0, w: null };
                ['p1', 'p2'].forEach(p => { s.used[p].push(s.ch[p]); if (s.used[p].length >= s.picks[p].length) s.used[p] = []; });
                s.phase = 'reveal';
                s.until = this.now() + this.T.reveal;
            }
            this.botAt = 0;
            return true;
        }
        return false;
    },
    enterSetPick() {
        const s = this.s;
        s.phase = 'setpick';
        s.ch = { p1: null, p2: null };
        s.until = this.now() + this.T.set;
        this.myChoice = null;
        this.botAt = 0;
    },

    // Hẹn giờ (thật, ngoài mô phỏng): hết giờ tự chọn, bot hành động, cập nhật đồng hồ
    tick() {
        if (!this.active || !this.s) return;
        const s = this.s, now = this.now();
        if (this.auth()) {
            if (s.phase === 'draft') {
                const st = this.curStep();
                if (this.opp === 'bot' && st.pid === 'p2') {
                    if (!this.botAt) this.botAt = now + this.T.botMin + Math.random() * (this.T.botMax - this.T.botMin);
                    else if (now >= this.botAt) { this.botAt = 0; if (this.apply('p2', st.act, this.botDraft(st.act))) this.push(); return; }
                }
                if (now >= s.until) { // hết giờ: chọn ngẫu nhiên phần còn thiếu
                    const free = this.freeIds();
                    while (this.s.phase === 'draft' && this.curStep() === st && free.length) {
                        const id = free.splice(Math.floor(Math.random() * free.length), 1)[0];
                        this.apply(st.pid, st.act, id);
                    }
                    this.sel = null;
                    this.push();
                    return;
                }
            } else if (s.phase === 'setpick') {
                if (this.opp === 'bot' && !s.ch.p2) {
                    if (!this.botAt) this.botAt = now + this.T.botMin + Math.random() * (this.T.botMax - this.T.botMin);
                    else if (now >= this.botAt) { this.botAt = 0; if (this.apply('p2', 'set', this.botSet())) this.push(); return; }
                }
                if (now >= s.until) {
                    ['p1', 'p2'].forEach(p => { if (!s.ch[p]) { const a = this.avail(p); this.apply(p, 'set', a[Math.floor(Math.random() * a.length)]); } });
                    this.push();
                    return;
                }
            } else if (s.phase === 'reveal' && now >= s.until) {
                s.phase = 'play';
                this.push();
                this.launch();
                return;
            }
        }
        this.renderTimer();
    },

    // ---------- BOT ----------
    str(id) {
        if (RANK_STRENGTH[id] != null) return RANK_STRENGTH[id];
        if (typeof collabBonusOf === 'function' && collabBonusOf(id)) return 82;
        return 52 + (BodyPicker.diff(id) - 3) * 2;
    },
    botDraft(act) {
        const free = this.freeIds();
        const lv = MatchModes.botLv || 3, noise = 30 - lv * 5; // bot giỏi chọn sát "meta" hơn
        const mine = this.s.picks.p2.map(id => (BodyPicker.mod(id) || {}).role || []).flat();
        const score = id => {
            let v = this.str(id) + (Math.random() * 2 - 1) * noise;
            if (act === 'pick') { // chọn body khác vai trò với body đã có (đội hình đa dạng), tránh body quá khó với bot
                const r = ((BodyPicker.mod(id) || {}).role || [])[0];
                if (r && mine.includes(r)) v -= 6;
                v -= Math.max(0, BodyPicker.diff(id) - 3) * 3;
            }
            return v;
        };
        return free.map(id => [id, score(id)]).sort((a, b) => b[1] - a[1])[0][0];
    },
    botSet() {
        const a = this.avail('p2');
        return a.map(id => [id, this.str(id) + Math.random() * 25]).sort((x, y) => y[1] - x[1])[0][0];
    },

    // ---------- VÀO TRẬN MỖI SET ----------
    forcedBody(pid) {
        if (!this.active || !this.s) return null;
        const st = this.s.sets[this.s.set];
        if (!st || (this.s.phase !== 'play' && this.s.phase !== 'reveal')) return null;
        return pid === 'p1' ? st.b1 : st.b2;
    },
    launch() {
        const s = this.s, set = s.sets[s.set];
        this.removeOverlay();
        gameState.winScore = this.winsOf(s.set);
        gameState.classicMode = !!s.classic;
        if (this.opp === 'online') {
            if (onlineManager.role !== 'host') return; // khách chờ START_MATCH
            this.launching = true;
            try { onlineManager.hostStartMatch(); } finally { this.launching = false; }
            MatchModes.patchBadge();
            return;
        }
        MatchModes.prepBot(this.opp === 'bot' ? set.b2 : null);
        startBattle();
        MatchModes.applyNames();
        if (typeof updateCanvasDimensions === 'function') updateCanvasDimensions();
        MatchModes.patchBadge();
    },
    // Gọi khi 1 bên đủ số hiệp thắng của set (round.js / guestEndRound)
    onMatchEnd(s1, s2) {
        if (!this.active || !this.s || MatchModes.mode !== 'rank' || this.s.phase !== 'play') return false;
        if (!this.auth()) return true; // khách: chờ RK_STATE của máy chủ
        const s = this.s, set = s.sets[s.set];
        set.s1 = s1; set.s2 = s2;
        set.w = s1 > s2 ? 'p1' : 'p2';
        s.wins[set.w]++;
        s.phase = 'after';
        setTimeout(() => {
            if (!this.active || this.s !== s) return;
            const chip = document.getElementById('rkHudChip'); if (chip) chip.style.display = 'none';
            if (typeof TourneyBot !== 'undefined' && MatchModes.botBody) { TourneyBot.end(); MatchModes.botBody = null; }
            if (s.wins.p1 >= this.WIN_SETS || s.wins.p2 >= this.WIN_SETS || s.set >= this.BO.length - 1) {
                s.phase = 'done';
                this.snd('playWin');
            } else {
                s.set++;
                this.enterSetPick();
            }
            this.push();
        }, this.T.after);
        return true;
    },

    // ---------- MẠNG ----------
    pub() {
        const s = this.s;
        const c = JSON.parse(JSON.stringify(s));
        if (s.phase === 'setpick') c.ch = { p1: !!s.ch.p1, p2: !!s.ch.p2 }; // chọn bí mật: chỉ báo đã chọn
        c.left = Math.max(0, s.until - this.now());
        delete c.until;
        return c;
    },
    push() {
        if (this.opp === 'online' && this.auth() && typeof onlineManager !== 'undefined' && onlineManager.isOnline) {
            onlineManager.sendNetworkMessage({ type: 'RK_STATE', s: this.pub() });
        }
        this.render();
    },
    onNet(d) {
        if (typeof onlineManager === 'undefined') return;
        if (d.type === 'RK_ACT' && onlineManager.role === 'host' && this.active && this.opp === 'online') {
            if (this.apply('p2', d.k, d.id)) this.push();
            else this.push(); // gửi lại trạng thái chuẩn
            return;
        }
        if (d.type === 'RK_STATE' && onlineManager.role === 'guest' && d.s) {
            const prev = this.s;
            const s = d.s;
            s.until = this.now() + (s.left || 0);
            if (!this.active) {
                this.opp = 'online'; this.me = 'p2';
                MatchModes.saveGs();
                MatchModes.mode = 'rank'; MatchModes.opp = 'online';
                onlineManager.matchActive = true;
                this.active = true;
                this.timer = setInterval(() => this.tick(), 200);
                this.hideMenus();
            }
            if (s.phase === 'setpick' && (!prev || prev.phase !== 'setpick' || prev.set !== s.set)) this.myChoice = null;
            if (s.phase === 'setpick' && this.myChoice) s.ch.p2 = this.myChoice;
            this.s = s;
            if (s.phase === 'draft' && prev && prev.step !== s.step) this.sel = null;
            this.render();
        }
    },

    // ---------- GIAO DIỆN ----------
    snd(k) { MatchModes.snd(k); },
    isMine(pid) {
        if (this.opp === 'online') return pid === this.me;
        if (this.opp === 'bot') return pid === 'p1';
        return true;
    },
    // 2 người 1 máy, điện thoại dọc: lượt của P2 thì lật màn 180° cho người ngồi phía trên.
    // land(): bố cục PC 2 người (js/core/pc-layout.js) – 2 người ngồi cạnh nhau, không lật, chia trái/phải
    land() { return typeof PcLayout !== 'undefined' && (PcLayout.on || (this.opp === 'local' && PcLayout.screenOk() && PcLayout.want())); },
    flipFor(pid) { return this.opp === 'local' && pid === 'p2' && !this.land(); },
    pname(pid) { const n = this.s && this.s.names; return (n && n[pid]) || pid.toUpperCase(); },
    pcol(pid) { return pid === 'p1' ? '🔵' : '🔴'; },
    removeOverlay() { const o = this.el('rankOverlay'); if (o) o.remove(); this.ui = null; },
    ensureOverlay(kind) {
        let ov = this.el('rankOverlay');
        if (ov && ov.dataset.kind === kind) return ov;
        if (ov) ov.remove();
        ov = document.createElement('div');
        ov.id = 'rankOverlay';
        ov.className = 'mm-overlay rk-overlay';
        ov.dataset.kind = kind;
        document.body.appendChild(ov);
        this.ui = { kind };
        return ov;
    },
    render() {
        if (!this.active || !this.s) return;
        const ph = this.s.phase;
        if (ph === 'draft') this.renderDraft();
        else if (ph === 'setpick') this.renderSetPick();
        else if (ph === 'reveal') this.renderReveal();
        else if (ph === 'done') this.renderDone();
        else if (ph === 'play' || ph === 'after') this.removeOverlay();
        this.renderTimer();
    },
    timeLeft() { return this.s ? Math.max(0, Math.ceil((this.s.until - this.now()) / 1000)) : 0; },
    // Tổng thời gian của lượt/giai đoạn hiện tại (để vẽ vòng đếm ngược)
    phaseTotal() {
        const s = this.s; if (!s) return 1;
        if (s.phase === 'draft') { const st = this.curStep(); return st && st.act === 'ban' ? this.T.ban : this.T.pick; }
        if (s.phase === 'setpick') return this.T.set;
        return this.T.reveal;
    },
    renderTimer() {
        const t = this.el('rkTimer');
        if (!t || !this.s) return;
        const ms = Math.max(0, this.s.until - this.now()), left = Math.ceil(ms / 1000);
        const b = t.querySelector('b'), fg = t.querySelector('.tf');
        if (b) b.textContent = left; else t.textContent = '⏱ ' + left;
        if (fg) fg.style.strokeDashoffset = (106.8 * (1 - Math.max(0, Math.min(1, ms / this.phaseTotal())))).toFixed(1);
        t.classList.toggle('low', left <= 5);
    },
    topHtml(title) {
        return `<div class="mm-head"><div class="mm-title">${title}<small>${this.esc(this.pname('p1'))} <i class="c1">${this.s.wins.p1}</i> – <i class="c2">${this.s.wins.p2}</i> ${this.esc(this.pname('p2'))}</small></div>
            <div class="rk-timer" id="rkTimer"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" class="tb"/><circle cx="20" cy="20" r="17" class="tf"/></svg><b></b></div><button type="button" class="mm-x rk-leave" title="Rời Rank">✕</button></div>`;
    },
    bindLeave(ov) {
        const x = ov.querySelector('.rk-leave');
        if (x) x.onclick = () => {
            if (!confirm('Rời trận Rank? Kết quả sẽ bị huỷ.')) return;
            this.leave();
        };
    },
    leave() {
        if (this.opp === 'online' && typeof onlineManager !== 'undefined') onlineManager.leaveRoom();
        MatchModes.exit();
        const mm = this.el('mainMenu'); if (mm) mm.style.display = 'flex';
        gameState.phase = 'menu';
        if (typeof animationId !== 'undefined') cancelAnimationFrame(animationId);
    },

    // --- Hiệu ứng giao diện (chỉ DOM/CSS, không đụng state) ---
    calm() { try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } },
    isCollab(id) { return typeof collabBonusOf === 'function' && !!collabBonusOf(id); },
    retrig(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); },

    // --- Màn CẤM / CHỌN ---
    renderDraft() {
        const s = this.s, st = this.curStep();
        const ov = this.ensureOverlay('draft');
        if (!this.ui.picker) {
            ov.innerHTML = `<div class="mm-box rk-box rk-draft">
                ${this.topHtml('🏅 RANK · CẤM / CHỌN')}
                <div class="rk-turn" id="rkTurn"></div>
                <div class="rk-steps" id="rkSteps"></div>
                <div class="rk-teams" id="rkTeams"></div>
                <div class="bp-host"></div>
                <div class="bp-foot"><div class="bp-info" id="rkInfo"></div><div class="bp-actions"><button type="button" class="mm-btn go" id="rkGo" disabled>…</button></div></div>
                <div class="rk-sweep" id="rkSweep"></div>
                <div class="rk-fxl" id="rkFx"></div>
              </div>`;
            const picker = BodyPicker.create({
                team: 1,
                status: id => this.cardStatus(id),
                onSelect: id => { this.sel = id; this.renderDraftFoot(); },
            });
            ov.querySelector('.bp-host').appendChild(picker.el);
            this.ui.picker = picker;
            BodyPicker.bindGuide(ov.querySelector('#rkInfo'), 1, false);
            ov.querySelector('#rkGo').onclick = () => this.confirmDraft();
            this.bindLeave(ov);
        }
        const flip = this.flipFor(st.pid);
        ov.classList.toggle('flip', flip);
        ov.classList.toggle('t-p1', st.pid === 'p1');
        ov.classList.toggle('t-p2', st.pid === 'p2');
        ov.classList.toggle('act-ban', st.act === 'ban');
        const mine = this.isMine(st.pid);
        const who = `${this.pcol(st.pid)} ${this.esc(this.pname(st.pid))}`;
        const cnt = st.n > 1 ? ` <em>${s.done + 1}/${st.n}</em>` : '';
        const turn = this.el('rkTurn');
        turn.className = 'rk-turn ' + st.pid + ' ' + st.act + (mine ? ' mine' : ' wait');
        turn.innerHTML = `<div class="rk-who"><small>LƯỢT ${s.step + 1}/${s.steps.length} · LƯỢT CỦA</small><b>${who}</b></div>
            <div class="rk-actp ${st.act}">${mine
                ? (st.act === 'ban' ? `🚫 CẤM ${st.n} BODY` : '✔ CHỌN 1 BODY') + cnt
                : `${this.opp === 'bot' ? 'ĐANG SUY NGHĨ' : 'ĐANG ' + (st.act === 'ban' ? 'CẤM' : 'CHỌN')}<i class="rk-dots"><i></i><i></i><i></i></i>${cnt}`}</div>`;
        // Dải thứ tự 12 lượt
        this.el('rkSteps').innerHTML = s.steps.map((x, i) => {
            const cls = i < s.step ? 'past' : (i === s.step ? 'cur' : '');
            return `<span class="rk-step ${x.pid} ${x.act} ${cls}" title="${x.pid.toUpperCase()} ${x.act === 'ban' ? 'cấm' : 'chọn'} ${x.n}">${x.act === 'ban' ? '🚫' + x.n : '✔'}</span>`;
        }).join('');
        // 2 đội đối xứng: P1 trái (xanh), P2 phải (đỏ)
        const team = pid => {
            const bans = s.bans[pid], picks = s.picks[pid], tm = pid === 'p2' ? 2 : 1;
            const nPk = st.pid === pid && st.act === 'pick' ? picks.length : -1;
            const nBn = st.pid === pid && st.act === 'ban' ? bans.length : -1;
            const slot = (id, cls, i, nx) => {
                if (!id) return `<span class="rk-slot ${cls} empty${i === nx ? ' next' : ''}" data-i="${i}"><i>${cls === 'pk' ? i + 1 : ''}</i></span>`;
                const c = this.isCollab(id), pd = this.ui.pend;
                const pend = pd && pd.pid === pid && pd.id === id ? ' pend' : ''; // đang bay vào ô: ẩn tới khi đáp
                return `<span class="rk-slot ${cls}${c ? ' collab' : ''}${pend}" data-i="${i}" title="${this.esc(BodyPicker.name(id))}">${BodyPicker.artHtml(id, cls === 'pk' ? tm : 1, cls === 'pk' ? 88 : 44)}${cls === 'pk' ? `<em>${this.esc(BodyPicker.name(id))}</em>` : ''}${c ? '<u>★</u>' : ''}</span>`;
            };
            return `<div class="rk-team ${pid}${st.pid === pid ? ' act' : ''}"><div class="rk-tname">${this.pcol(pid)} ${this.esc(this.pname(pid))}${s.first === pid ? ' <small>ĐI TRƯỚC</small>' : ''}</div>
                <div class="rk-row picks">${[0, 1, 2].map(i => slot(picks[i], 'pk', i, nPk)).join('')}</div>
                <div class="rk-row bans">${[0, 1, 2, 3, 4, 5].map(i => slot(bans[i], 'bn', i, nBn)).join('')}</div></div>`;
        };
        this.el('rkTeams').innerHTML = team('p1') + `<div class="rk-vsmid"><i></i><b>VS</b><small>${s.picks.p1.length + s.picks.p2.length}/6</small><i></i></div>` + team('p2');
        BodyPicker.paintAll(this.el('rkTeams'), 1);
        if (this.sel && this.taken(this.sel)) this.sel = null;
        this.ui.picker.selected = this.sel;
        this.ui.picker.render();
        this.renderDraftFoot();
        this.draftFx(ov);
    },
    // Hiệu ứng khi có lượt cấm/chọn mới (so độ dài nhật ký) + quét sáng khi chuyển lượt
    draftFx(ov) {
        const s = this.s, u = this.ui, L = s.log.length;
        if (u.logN == null) { u.logN = L; u.stepN = s.step; return; }
        if (u.stepN !== s.step) { u.stepN = s.step; this.retrig(this.el('rkSweep'), 'go'); }
        if (L <= u.logN) { u.logN = L; return; }
        for (let i = u.logN; i < L - 1; i++) this.slotLand(ov, s.log[i]);
        u.logN = L;
        this.splash(ov, s.log[L - 1]);
    },
    slotOf(ov, e) {
        const arr = (e.kind === 'ban' ? this.s.bans : this.s.picks)[e.pid], i = arr.indexOf(e.id);
        return ov.querySelector(`#rkTeams .rk-team.${e.pid} .rk-slot.${e.kind === 'ban' ? 'bn' : 'pk'}[data-i="${i}"]`);
    },
    slotLand(ov, e) {
        const pd = this.ui && this.ui.pend;
        if (pd && pd.id === e.id) this.ui.pend = null;
        const sl = this.slotOf(ov, e);
        if (sl) sl.classList.remove('pend');
        this.retrig(sl, 'land');
    },
    splash(ov, e) {
        const layer = this.el('rkFx'), box = ov.querySelector('.rk-box');
        if (!layer || !e) return;
        clearTimeout(this.ui.fxT); clearTimeout(this.ui.fxT2);
        layer.innerHTML = '';
        if (this.ui.pend) { const pe = this.ui.pend; this.ui.pend = null; const ps = this.slotOf(ov, pe); if (ps) ps.classList.remove('pend'); }
        if (this.calm()) { this.slotLand(ov, e); return; }
        this.ui.pend = e;
        const s0 = this.slotOf(ov, e); if (s0) s0.classList.add('pend');
        const ban = e.kind === 'ban', tm = e.pid === 'p2' ? 2 : 1, nm = this.esc(BodyPicker.name(e.id));
        const art = BodyPicker.artHtml(e.id, ban ? 1 : tm, 132);
        layer.innerHTML = `<div class="rk-sp-band ${ban ? 'ban' : e.pid}"></div>
            <div class="rk-splash ${ban ? 'ban' : 'pick'} ${e.pid}${this.isCollab(e.id) ? ' collab' : ''}">
              <div class="rk-sp-art">${ban ? `<span class="h1">${art}</span><span class="h2">${art}</span><b class="rk-stamp">CẤM</b>` : `<i class="rk-flash"></i><i class="rk-ring"></i>${art}`}</div>
              <div class="rk-sp-name">${nm}</div>
              <div class="rk-sp-by">${this.pcol(e.pid)} ${this.esc(this.pname(e.pid))} ${ban ? 'ĐÃ CẤM' : 'ĐÃ CHỌN'}</div>
            </div>`;
        BodyPicker.paintAll(layer, tm);
        if (ban) this.retrig(box, 'shake');
        const sp = layer.querySelector('.rk-splash');
        this.ui.fxT = setTimeout(() => {
            if (!sp.isConnected) return;
            sp.classList.add('fly');
            const a = sp.querySelector('.rk-sp-art'), slot = this.slotOf(ov, e);
            if (a && slot && a.animate) {
                const ra = a.getBoundingClientRect(), rs = slot.getBoundingClientRect();
                const k = ov.classList.contains('flip') ? -1 : 1; // màn lật 180°: đổi chiều toạ độ
                const dx = k * ((rs.left + rs.width / 2) - (ra.left + ra.width / 2)), dy = k * ((rs.top + rs.height / 2) - (ra.top + ra.height / 2));
                const sc = Math.max(0.12, rs.width / Math.max(1, ra.width));
                a.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: 0.85 }],
                    { duration: 360, easing: 'cubic-bezier(.55,0,.75,.35)', fill: 'forwards' });
            }
            this.ui.fxT2 = setTimeout(() => { if (sp.isConnected) layer.innerHTML = ''; this.slotLand(ov, e); }, 350);
        }, ban ? 820 : 640);
    },
    cardStatus(id) {
        const s = this.s;
        if (s.bans.p1.includes(id)) return { cls: 'ban', tag: '🚫 P1 cấm', off: true };
        if (s.bans.p2.includes(id)) return { cls: 'ban', tag: '🚫 P2 cấm', off: true };
        if (s.picks.p1.includes(id)) return { cls: 'pk1', tag: '🔵 P1', off: true };
        if (s.picks.p2.includes(id)) return { cls: 'pk2', tag: '🔴 P2', off: true };
        return null;
    },
    renderDraftFoot() {
        const st = this.curStep(), go = this.el('rkGo'), info = this.el('rkInfo');
        if (!st || !go) return;
        info.innerHTML = BodyPicker.infoHtml(this.sel, 1);
        BodyPicker.paintAll(info, 1);
        const mine = this.isMine(st.pid);
        go.className = 'mm-btn ' + (st.act === 'ban' ? 'ban' : 'go') + (mine && this.sel ? ' ready' : '');
        if (!mine) { go.disabled = true; go.textContent = '⏳ CHỜ ĐỐI THỦ'; return; }
        go.disabled = !this.sel;
        go.textContent = this.sel ? (st.act === 'ban' ? '🚫 CẤM ' : '✔ CHỌN ') + BodyPicker.name(this.sel) : (st.act === 'ban' ? '🚫 CHẠM 1 BODY ĐỂ CẤM' : '✔ CHẠM 1 BODY ĐỂ CHỌN');
    },
    confirmDraft() {
        const st = this.curStep();
        if (!st || !this.sel || !this.isMine(st.pid) || this.taken(this.sel)) return;
        const id = this.sel;
        this.sel = null;
        this.snd(st.act === 'ban' ? 'playHit' : 'playPowerup');
        this.act(st.pid, st.act, id);
    },

    // --- Màn chọn body cho SET ---
    setStrip() {
        const s = this.s;
        return `<div class="rk-sets">${this.BO.map((bo, i) => {
            const st = s.sets[i];
            const cls = i === s.set ? 'cur' : (st && st.w ? st.w : '');
            const res = st && st.w ? `${st.s1}–${st.s2}` : (i === s.set ? 'ĐANG CHỌN' : '·');
            return `<span class="rk-set ${cls}"><b>SET ${i + 1}</b><i>BO${bo}</i><em>${st && st.w ? (st.w === 'p1' ? '🔵 ' : '🔴 ') : ''}${res}</em></span>`;
        }).join('')}</div>`;
    },
    renderSetPick() {
        const s = this.s;
        const ov = this.ensureOverlay('setpick');
        const land = this.land() && this.opp === 'local';
        ov.classList.remove('flip', 't-p1', 't-p2', 'act-ban');
        ov.classList.toggle('land', land);
        const half = pid => {
            const mine = this.isMine(pid);
            const chose = !!s.ch[pid];
            const flip = this.opp === 'local' && pid === 'p2' && !land;
            const av = this.avail(pid), tm = pid === 'p2' && flip ? 2 : 1;
            const cc = id => this.isCollab(id) ? ' collab' : '';
            const chip = id => this.isCollab(id) ? '<u class="rk-cchip">★ COLLAB</u>' : '';
            let body;
            if (!mine) { // đối thủ: đội hình công khai, lựa chọn bí mật
                body = `<div class="rk-pick3 opp">${s.picks[pid].map(id => `<div class="rk-sc mini${cc(id)}${av.includes(id) ? '' : ' used'}">${BodyPicker.artHtml(id, pid === 'p2' ? 2 : 1, 88)}${chip(id)}<b>${this.esc(BodyPicker.name(id))}</b><small${av.includes(id) ? '' : ' class="u"'}>${av.includes(id) ? (chose ? '?' : 'CÓ THỂ CHỌN') : 'ĐÃ DÙNG'}</small></div>`).join('')}</div>
                    <div class="rk-wait${chose ? ' ok' : ''}">${chose ? '✔ ĐÃ CHỌN — đang chờ bạn' : (this.opp === 'bot' ? '🤖 BOT ĐANG CHỌN' : '⏳ ĐỐI THỦ ĐANG CHỌN')}${chose ? '' : '<i class="rk-dots"><i></i><i></i><i></i></i>'}</div>
                    <div class="rk-hint">Lựa chọn của đối thủ được giữ bí mật tới khi cả 2 cùng chọn</div>`;
            } else if (chose) {
                const my = typeof s.ch[pid] === 'string' ? s.ch[pid] : this.myChoice, secret = this.opp === 'local';
                body = `<div class="rk-pick3">${s.picks[pid].map(id => secret
                    ? `<div class="rk-sc hid"><span class="rk-q">?</span><b>BÍ MẬT</b><small>&nbsp;</small></div>`
                    : `<div class="rk-sc${cc(id)} ${id === my ? 'lock' : 'dim'}">${BodyPicker.artHtml(id, tm, 88)}${chip(id)}<b>${this.esc(BodyPicker.name(id))}</b><small>${id === my ? '🔒 ĐÃ KHOÁ' : '&nbsp;'}</small></div>`).join('')}</div>
                    <div class="rk-locked">🔒 ĐÃ KHOÁ LỰA CHỌN<small>${secret ? 'Bí mật — chờ người kia' : 'Bạn chọn: ' + this.esc(BodyPicker.name(my))}</small></div>`;
            } else {
                body = `<div class="rk-pick3">${s.picks[pid].map((id, i) => {
                    const ok = av.includes(id);
                    return `<button type="button" class="rk-sc${cc(id)}${ok ? '' : ' used'}" style="--i:${i}" data-pid="${pid}" data-id="${this.esc(id)}" ${ok ? '' : 'disabled'}>${BodyPicker.artHtml(id, tm, 88)}${chip(id)}<b>${this.esc(BodyPicker.name(id))}</b>${ok ? '<small>CHẠM ĐỂ CHỌN</small>' : '<small class="u">ĐÃ DÙNG</small>'}</button>`;
                }).join('')}</div><div class="rk-hint">Chọn bí mật · body đã dùng mở lại khi dùng đủ cả 3</div>`;
            }
            return `<div class="rk-half ${pid}${flip ? ' flip' : ''}${mine ? ' mine' : ' other'}"><div class="rk-hhead">${this.pcol(pid)} ${this.esc(this.pname(pid))} <small class="${chose ? 'ok' : ''}">${chose ? '✔ đã chọn' : 'đang chọn...'}</small></div>${body}</div>`;
        };
        const bo = this.boOf(s.set);
        const top = this.opp === 'local' ? 'p2' : (this.opp === 'online' ? this.other(this.me) : 'p2');
        const bot = this.opp === 'local' ? 'p1' : (this.opp === 'online' ? this.me : 'p1');
        ov.innerHTML = `<div class="mm-box rk-box rk-setbox">
            ${this.topHtml('🏅 SET ' + (s.set + 1) + ' · BO' + bo + ' · chạm ' + this.winsOf(s.set) + ' hiệp')}
            ${half(top)}
            <div class="rk-mid"><div class="rk-score"><span class="c1">🔵 ${this.esc(this.pname('p1'))}</span><b class="c1">${s.wins.p1}</b><i>SET</i><b class="c2">${s.wins.p2}</b><span class="c2">${this.esc(this.pname('p2'))} 🔴</span></div>
              ${this.setStrip()}<div class="rk-score-sub">Ai thắng ${this.WIN_SETS} set trước sẽ vô địch</div></div>
            ${half(bot)}
          </div>`;
        BodyPicker.paintAll(ov, 1);
        ov.querySelectorAll('button.rk-sc').forEach(b => b.onclick = () => {
            if (b.disabled) return;
            this.snd('playPowerup');
            this.act(b.dataset.pid, 'set', b.dataset.id);
            if (!this.auth()) { this.s.ch[b.dataset.pid] = b.dataset.id; this.render(); }
        });
        this.bindLeave(ov);
    },
    renderReveal() {
        const s = this.s, st = s.sets[s.set];
        if (!st) return;
        const ov = this.ensureOverlay('reveal');
        if (ov.dataset.set === String(s.set)) return;
        ov.dataset.set = String(s.set);
        ov.classList.remove('flip', 'land', 't-p1', 't-p2', 'act-ban');
        const side = (pid, id) => `<div class="rk-vs-side ${pid}${this.isCollab(id) ? ' collab' : ''}">
                <div class="rk-vs-card"><i class="rk-vs-glow"></i>${BodyPicker.artHtml(id, pid === 'p2' ? 2 : 1, 176)}</div>
                <b>${this.esc(BodyPicker.name(id))}</b>${this.isCollab(id) ? '<u class="rk-cchip">★ COLLAB</u>' : ''}<small>${this.pcol(pid)} ${this.esc(this.pname(pid))}</small></div>`;
        const streaks = Array.from({ length: 7 }, (_, i) => `<i class="st" style="top:${8 + i * 13}%;--d:${(i * 0.17) % 0.9}s;--w:${30 + (i * 37) % 50}%"></i>`).join('');
        ov.innerHTML = `<div class="rk-vs">
            <div class="rk-vs-bg"><i class="l"></i><i class="r"></i>${streaks}</div>
            <div class="rk-vs-band">SET ${s.set + 1} · BO${st.bo}</div>
            <div class="rk-vs-sub">chạm ${this.winsOf(s.set)} hiệp · Tỉ số set <b class="c1">${s.wins.p1}</b>–<b class="c2">${s.wins.p2}</b></div>
            <div class="rk-vs-row">${side('p1', st.b1)}<div class="rk-vs-x"><span>VS</span></div>${side('p2', st.b2)}</div>
            <div class="rk-vs-go">VÀO TRẬN<i class="rk-dots"><i></i><i></i><i></i></i></div></div>`;
        BodyPicker.paintAll(ov, 1);
        this.snd('playPowerup');
        if (!this.calm()) setTimeout(() => { if (ov.isConnected) this.snd('playExplosion'); }, 480);
    },
    renderDone() {
        const s = this.s;
        const ov = this.ensureOverlay('done');
        ov.classList.remove('flip', 'land', 't-p1', 't-p2', 'act-ban');
        const w = s.wins.p1 > s.wins.p2 ? 'p1' : 'p2';
        const meWon = this.opp === 'online' ? w === this.me : (this.opp === 'bot' ? w === 'p1' : null);
        const head = meWon === null ? `${this.pcol(w)} ${this.esc(this.pname(w))} VÔ ĐỊCH!` : (meWon ? '🏆 BẠN VÔ ĐỊCH RANK!' : '💀 THUA CHUNG CUỘC');
        const rows = s.sets.map((st, i) => st && st.w ? `<div class="rk-res ${st.w}" style="--i:${i}"><span class="n">SET ${i + 1}<i>BO${st.bo}</i></span>
            <span class="b">${BodyPicker.artHtml(st.b1, 1, 44)}<em>${this.esc(BodyPicker.name(st.b1))}</em></span>
            <span class="sc"><b class="${st.w === 'p1' ? 'win' : ''}">${st.s1}</b>–<b class="${st.w === 'p2' ? 'win' : ''}">${st.s2}</b></span>
            <span class="b r"><em>${this.esc(BodyPicker.name(st.b2))}</em>${BodyPicker.artHtml(st.b2, 2, 44)}</span></div>` : '').join('');
        const canAgain = this.opp !== 'online' || onlineManager.role === 'host';
        // pháo hoa nhẹ (CSS) khi có người thắng vui
        const party = meWon !== false && !this.calm();
        const cols = ['#fbbf24', '#38bdf8', '#fb7185', '#a78bfa', '#34d399', '#fde68a'];
        const fw = party ? [[18, 9, 0], [82, 13, 0.7], [50, 4, 1.35], [30, 20, 2.0], [70, 22, 2.6]].map(([x, y, d], k) =>
            `<span class="rk-fw" style="left:${x}%;top:${y}%;--d:${d}s">${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg;--c:${cols[(i + k) % cols.length]}"></i>`).join('')}</span>`).join('') : '';
        const conf = party ? Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${((i * 0.29) % 3).toFixed(2)}s;--t:${(2.6 + (i % 5) * 0.35).toFixed(2)}s;--c:${cols[i % cols.length]};--r:${(i * 47) % 360}deg"></i>`).join('') : '';
        ov.innerHTML = `<div class="mm-box rk-box rk-done ${meWon === false ? 'lose' : 'win'}">
            ${party ? `<div class="rk-conf">${conf}</div>${fw}` : ''}
            <div class="rk-trophy-wrap"><div class="rk-trophy">${meWon === false ? '🥈' : '🏆'}</div></div>
            <div class="rk-champ ${w}">${head}</div>
            <div class="rk-final">TỈ SỐ CHUNG CUỘC <b class="c1">${s.wins.p1}</b> – <b class="c2">${s.wins.p2}</b></div>
            <div class="rk-names"><span>🔵 ${this.esc(this.pname('p1'))}</span><span>🔴 ${this.esc(this.pname('p2'))}</span></div>
            <div class="rk-table">${rows}</div>
            <div class="rk-draft-sum">${['p1', 'p2'].map(p => `<div class="${p}"><b>${this.pcol(p)} Chọn:</b> ${s.picks[p].map(id => this.esc(BodyPicker.name(id))).join(', ')}<br><b>🚫 Cấm:</b> ${s.bans[p].map(id => this.esc(BodyPicker.name(id))).join(', ')}</div>`).join('')}</div>
            <div class="rk-btns">${canAgain ? '<button type="button" class="mm-btn go" id="rkAgain">🔁 RANK MỚI</button>' : '<div class="rk-hint">Chờ chủ phòng mở Rank mới...</div>'}<button type="button" class="mm-btn ghost" id="rkMenu">🏠 VỀ MENU</button></div>
          </div>`;
        BodyPicker.paintAll(ov, 1);
        const again = ov.querySelector('#rkAgain');
        if (again) again.onclick = () => {
            this.snd('playClick');
            if (this.opp === 'online') { const sNew = this.newState(MatchModes.names()); this.begin(sNew); return; }
            this.begin(this.newState(MatchModes.names()));
        };
        ov.querySelector('#rkMenu').onclick = () => { this.snd('playClick'); this.leave(); };
    },
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => MatchModes.init());
else MatchModes.init();
