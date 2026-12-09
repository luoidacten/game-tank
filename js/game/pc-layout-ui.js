// ==========================================
// SÂN NGANG 2 NGƯỜI (máy tính) – phần giao diện: bật/tắt theo chế độ chơi, phím điều khiển,
// bảng phím 2 bên, cài đặt "Bố cục 2 người". Logic xoay hình ở js/core/pc-layout.js.
// Chỉ DOM / input, không đổi mô phỏng.
// ==========================================
// Phím khi sân ngang (P1 bên trái bắn sang phải, P2 bên phải bắn sang trái).
// "Lên" màn hình = thế giới -x = inputs.l ; "Xuống" = inputs.r
const PC_LAND_KEYS = {
    p1: { up: ['a'], down: ['d'], shoot: ['s', ' '], skill: 'w' },
    p2: { up: ['ArrowLeft'], down: ['ArrowRight'], shoot: ['ArrowDown', 'Enter'], skill: 'ArrowUp' },
};

const PcLayoutUI = {
    hintT: 0,
    // Theo VỊ TRÍ phím (e.code) để bộ gõ tiếng Việt / bố cục bàn phím khác không làm lệch phím
    keyOf(e) {
        const c = e.code || '';
        if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase();
        if (c === 'Space') return ' ';
        if (c === 'NumpadEnter') return 'Enter';
        if (c.startsWith('Arrow') || c === 'Enter') return c;
        return e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    },
    // Xử lý phím khi sân ngang. Trả true nếu đã dùng phím (controls.js bỏ qua ánh xạ cũ)
    key(e, down) {
        if (!PcLayout.on) return false;
        const k = this.keyOf(e);
        let used = false;
        for (const pid of ['p1', 'p2']) {
            const K = PC_LAND_KEYS[pid], inp = inputs[pid];
            if (K.up.includes(k)) { inp.l = down; used = true; }
            if (K.down.includes(k)) { inp.r = down; used = true; }
            if (k === K.skill) { used = true; } // skill do evo-system.js xử lý (W / ↑)
            if (K.shoot.includes(k)) {
                if (down && !e.repeat && gameState.phase === 'upgrade') handlePlayerReady(pid);
                inp.s = down; used = true;
            }
        }
        if (used && (k === ' ' || k.startsWith('Arrow')) && e.preventDefault) e.preventDefault();
        return used;
    },
    // Dựng bảng phím trong 2 cột bên + 1 thẻ phím lớn đầu hiệp
    build() {
        const mk = (pid, side) => {
            const area = document.getElementById(pid + '-controls');
            if (!area || area.querySelector('.pcl-keys')) return;
            const K = PC_LAND_KEYS[pid], nm = { ' ': 'Space', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'Enter' };
            const key = s => `<kbd>${nm[s] || s.toUpperCase()}</kbd>`;
            const box = document.createElement('div');
            box.className = 'pcl-keys';
            box.innerHTML =
                `<div class="pcl-row"><span>Di chuyển</span>${key(K.up[0])}${key(K.down[0])}</div>` +
                `<div class="pcl-row"><span>Bắn</span>${key(K.shoot[0])}${key(K.shoot[1])}</div>` +
                `<div class="pcl-row"><span>Skill</span>${key(K.skill)}</div>`;
            area.insertBefore(box, area.querySelector('.btn-group'));
            // Thẻ phím lớn đầu hiệp (trên sân, phía người chơi)
            const gc = document.getElementById('gameContainer');
            if (gc && !document.getElementById('pcl-hint-' + side)) {
                const h = document.createElement('div');
                h.id = 'pcl-hint-' + side; h.className = 'pcl-hint pcl-hint-' + side;
                h.innerHTML = `<b>${side === 1 ? '🔵 P1 · XANH' : '🔴 P2 · ĐỎ'}</b>` +
                    `<div>${key(K.up[0])}${key(K.down[0])} di chuyển</div>` +
                    `<div>${key(K.shoot[0])} / ${key(K.shoot[1])} bắn · giữ để tụ lực</div>` +
                    `<div>${key(K.skill)} Skill / Nộ</div>`;
                gc.appendChild(h);
            }
        };
        mk('p1', 1); mk('p2', 2);
    },
    showHint() {
        if (!PcLayout.on) return;
        this.build();
        document.body.classList.add('pcl-hint-on');
        clearTimeout(this.hintT);
        this.hintT = setTimeout(() => document.body.classList.remove('pcl-hint-on'), 5200);
    },
    changed(on) {
        if (on) this.build();
        else document.body.classList.remove('pcl-hint-on');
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
