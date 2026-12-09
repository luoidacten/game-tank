// ==========================================
// BỐ CỤC PC 2 NGƯỜI 1 MÁY – phần giao diện: bật/tắt theo chế độ chơi, phím điều khiển,
// cột HUD 2 bên (bảng phím, thông tin xe), cài đặt "Bố cục 2 người". Kích thước sân ở js/core/pc-layout.js.
// Chỉ DOM / input, không đổi mô phỏng (chỉ ĐỌC p1/p2 để hiện thông tin).
// ==========================================
// Phím 2 người: P1 (cột trái) A/D di chuyển · S/Space bắn · W skill ; P2 (cột phải) ←/→ · ↓/Enter · ↑
// inputs.l = sang trái màn hình (thế giới -x), inputs.r = sang phải — sân không xoay nên trùng hướng nhìn.
const PC_2P_KEYS = {
    p1: { left: 'a', right: 'd', shoot: ['s', ' '], skill: 'w' },
    p2: { left: 'ArrowLeft', right: 'ArrowRight', shoot: ['ArrowDown', 'Enter'], skill: 'ArrowUp' },
};

const PcLayoutUI = {
    hintT: 0,
    infoT: 0,
    // Theo VỊ TRÍ phím (e.code) để bộ gõ tiếng Việt / bố cục bàn phím khác không làm lệch phím
    keyOf(e) {
        const c = e.code || '';
        if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase();
        if (c === 'Space') return ' ';
        if (c === 'NumpadEnter') return 'Enter';
        if (c.startsWith('Arrow') || c === 'Enter') return c;
        return e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    },
    // Xử lý phím khi bố cục PC. Trả true nếu đã dùng phím (controls.js bỏ qua ánh xạ cũ)
    key(e, down) {
        if (!PcLayout.on) return false;
        const k = this.keyOf(e);
        let used = false;
        for (const pid of ['p1', 'p2']) {
            const K = PC_2P_KEYS[pid], inp = inputs[pid];
            if (k === K.left) { inp.l = down; used = true; }
            if (k === K.right) { inp.r = down; used = true; }
            if (k === K.skill) { used = true; } // skill do evo-system.js xử lý (W / ↑)
            if (K.shoot.includes(k)) {
                if (down && !e.repeat && gameState.phase === 'upgrade') handlePlayerReady(pid);
                inp.s = down; used = true;
            }
        }
        if (used && (k === ' ' || k.startsWith('Arrow')) && e.preventDefault) e.preventDefault();
        return used;
    },
    kbd(s) {
        const nm = { ' ': 'Space', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'Enter' };
        return `<kbd>${nm[s] || s.toUpperCase()}</kbd>`;
    },
    // Dựng thẻ thông tin xe + bảng phím trong 2 cột bên
    build() {
        for (const pid of ['p1', 'p2']) {
            const area = document.getElementById(pid + '-controls');
            if (!area || area.querySelector('.pcl-keys')) continue;
            const K = PC_2P_KEYS[pid], key = s => this.kbd(s);
            const info = document.createElement('div');
            info.className = 'pcl-info';
            info.innerHTML = `<div class="pcl-body">—</div>` +
                `<div class="pcl-hp"><i></i></div><div class="pcl-hpt"></div>`;
            const box = document.createElement('div');
            box.className = 'pcl-keys';
            box.innerHTML =
                `<div class="pcl-row"><span>Di chuyển</span>${key(K.left)}${key(K.right)}</div>` +
                `<div class="pcl-row"><span>Bắn · giữ tụ lực</span>${key(K.shoot[0])}${key(K.shoot[1])}</div>` +
                `<div class="pcl-row"><span>Skill / Nộ</span>${key(K.skill)}</div>`;
            const grp = area.querySelector('.btn-group');
            area.insertBefore(info, grp);
            area.insertBefore(box, grp);
        }
    },
    // Thông tin xe trong cột (tên body, máu) – chỉ đọc state, cập nhật ~5 lần/giây
    refreshInfo() {
        if (!PcLayout.on || typeof p1 === 'undefined' || !p1 || !p2) return;
        for (const p of [p1, p2]) {
            const area = document.getElementById((p.id === 1 ? 'p1' : 'p2') + '-controls');
            const info = area && area.querySelector('.pcl-info');
            if (!info) continue;
            const b = typeof MODULES !== 'undefined' && MODULES.BODY.find(x => x.id === p.weapon);
            const name = (p.khSave ? 'Kính Hoa → ' : '') + (b ? b.name : (p.weapon || '—')); // Kính Hoa đang sao chép body địch
            const nEl = info.querySelector('.pcl-body');
            if (nEl.textContent !== name) nEl.textContent = name;
            const max = Math.max(0.01, p.maxHp || 1), hp = Math.max(0, p.hp || 0);
            info.querySelector('.pcl-hp i').style.width = Math.min(100, hp / max * 100).toFixed(1) + '%';
            const t = `HP ${Math.round(hp * 10) / 10} / ${Math.round(max * 10) / 10}`;
            const tEl = info.querySelector('.pcl-hpt');
            if (tEl.textContent !== t) tEl.textContent = t;
        }
    },
    // Đầu hiệp: cột phím sáng lên vài giây
    showHint() {
        if (!PcLayout.on) return;
        this.build();
        document.body.classList.add('pcl-hint-on');
        clearTimeout(this.hintT);
        this.hintT = setTimeout(() => document.body.classList.remove('pcl-hint-on'), 4200);
    },
    changed(on) {
        if (on) this.build();
        else document.body.classList.remove('pcl-hint-on');
        clearInterval(this.infoT);
        this.infoT = on ? setInterval(() => { try { this.refreshInfo(); } catch (e) { } }, 200) : 0;
        this.updateBtn();
    },
    updateBtn() {
        document.querySelectorAll('.layout2p-toggle').forEach(b => { b.textContent = '🖥 BỐ CỤC 2 NGƯỜI: ' + PcLayout.prefLabel(); });
    },
    init() {
        this.build();
        this.updateBtn();
        document.querySelectorAll('.layout2p-toggle').forEach(b => b.addEventListener('click', () => {
            PcLayout.cyclePref(); this.updateBtn();
            if (PcLayout.on && gameState.phase === 'playing') this.showHint();
        }));
        // Tính lại bố cục trước khi vào trận / shop / hiệp (đổi bot <-> 2 người, online...)
        const hook = (name, after) => {
            const f = window[name];
            if (typeof f !== 'function') return;
            window[name] = function () {
                try { PcLayout.update(); } catch (e) { }
                const r = f.apply(this, arguments);
                if (after) { try { after(); } catch (e) { } }
                return r;
            };
        };
        hook('startBattle', () => PcLayout.update());
        hook('showUpgradeScreen');
        hook('startRound', () => this.showHint());
        window.addEventListener('resize', () => { try { PcLayout.update(); } catch (e) { } });
        PcLayout.update();
    },
};
window.addEventListener('load', () => PcLayoutUI.init());
