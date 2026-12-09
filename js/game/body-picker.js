// ==========================================
// LƯỚI CHỌN BODY dùng chung (Chọn Tự Do + màn Cấm/Chọn của Rank)
// - BodyPicker.create(opts): lưới tìm kiếm + lọc vai trò + thẻ (ảnh xe, tên, vai trò, độ khó)
//     opts: { team, status(id) -> {cls, tag, off} | null, onSelect(id), allow(id)?: bool }
//     trả về { el, render(), select(id), selected, destroy() }
// - BodyPicker.openOverlay(opts): cửa sổ chọn body toàn màn hình (Chọn Tự Do)
//     opts: { title, sub, team, flip, onPick(id), onCancel(), random: true }
// Chỉ là giao diện ngoài trận (không đụng state mô phỏng).
// ==========================================
const BodyPicker = {
    ROLES: ['Đối Đầu', 'Kiểm Soát', 'Cơ Động', 'Sinh Tồn'],
    DIFF_TXT: ['', 'Rất dễ', 'Dễ', 'Vừa', 'Khó', 'Rất khó'],
    _art: {},
    bodies() { return ((typeof MODULES !== 'undefined' && MODULES.BODY) || []).filter(m => m && m.id); },
    mod(id) { return this.bodies().find(m => m.id === id) || null; },
    name(id) { const m = this.mod(id); return m ? m.name : id; },
    esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
    norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase(); },
    guide(id) {
        const g = (typeof BODY_GUIDES !== 'undefined' && BODY_GUIDES[id]) || null;
        if (g) return g;
        const m = this.mod(id);
        if (m && typeof autoBodyGuide === 'function') { try { return autoBodyGuide(m); } catch (e) { } }
        return { tag: '', diff: 3 };
    },
    diff(id) { return Math.max(1, Math.min(5, this.guide(id).diff || 3)); },
    stars(id) { const d = this.diff(id); return '<span class="bp-stars">' + '★'.repeat(d) + '<i>' + '★'.repeat(5 - d) + '</i></span>'; },
    roleIcon(r) { return (typeof ROLE_ICON !== 'undefined' && ROLE_ICON[r]) || ''; },
    // Ảnh xe vẽ 1 lần rồi lưu (vẽ lại 94 xe mỗi lần lọc sẽ giật máy)
    art(id, team) {
        const k = id + '|' + (team === 2 ? 2 : 1);
        if (this._art[k]) return this._art[k];
        const cv = document.createElement('canvas');
        cv.width = cv.height = 88;
        try { if (typeof drawGuideArt === 'function') drawGuideArt(cv, id, 0, team === 2 ? 2 : 1); } catch (e) { }
        // Canvas chính chưa có kích thước (vẽ tạm khối màu) -> không lưu, lần sau vẽ lại
        const main = (typeof ctx !== 'undefined' && ctx) ? ctx.canvas : null;
        if (main && main.width >= 88 && main.height >= 88) this._art[k] = cv;
        return cv;
    },
    paint(cv, id, team) {
        if (!cv) return;
        const src = this.art(id, team);
        const c = cv.getContext('2d');
        c.clearRect(0, 0, cv.width, cv.height);
        c.drawImage(src, 0, 0, cv.width, cv.height);
    },
    // Vẽ ảnh vào mọi canvas[data-art] trong 1 phần tử, từng đợt nhỏ
    paintAll(root, team) {
        const list = [...root.querySelectorAll('canvas[data-art]')];
        let i = 0;
        const step = () => {
            if (!root.isConnected) return;
            const t0 = performance.now();
            for (; i < list.length; i++) {
                const cv = list[i];
                if (cv.isConnected) this.paint(cv, cv.dataset.art, +(cv.dataset.team || team || 1));
                if (performance.now() - t0 > 10) { i++; break; }
            }
            if (i < list.length) requestAnimationFrame(step);
        };
        step();
    },
    artHtml(id, team, size) {
        return `<canvas data-art="${this.esc(id)}" data-team="${team === 2 ? 2 : 1}" width="${size || 88}" height="${size || 88}"></canvas>`;
    },

    create(opts) {
        opts = opts || {};
        const self = this;
        const el = document.createElement('div');
        el.className = 'bp-wrap';
        el.innerHTML = `<div class="bp-tools">
            <input class="bp-search" type="search" placeholder="🔍 Tìm body..." autocomplete="off">
            <div class="bp-chips"><button type="button" class="bp-chip on" data-role="">Tất cả</button>${this.ROLES.map(r => `<button type="button" class="bp-chip" data-role="${r}">${this.roleIcon(r)} ${r}</button>`).join('')}<button type="button" class="bp-chip" data-role="#free">✅ Còn chọn được</button></div>
          </div>
          <div class="bp-grid"></div>`;
        const grid = el.querySelector('.bp-grid'), search = el.querySelector('.bp-search');
        let role = '';
        const api = {
            el, selected: null,
            render() {
                const q = self.norm(search.value.trim());
                const st = id => (opts.status ? opts.status(id) : null) || {};
                const list = self.bodies().filter(m => {
                    if (opts.allow && !opts.allow(m.id)) return false;
                    if (role === '#free') { if (st(m.id).off) return false; }
                    else if (role && !(m.role || []).includes(role)) return false;
                    return !q || self.norm(m.name + ' ' + m.id + ' ' + (self.guide(m.id).tag || '')).includes(q);
                });
                grid.innerHTML = list.length ? list.map(m => {
                    const s = st(m.id);
                    const main = m.role && m.role[0];
                    const collab = typeof collabBonusOf === 'function' && collabBonusOf(m.id);
                    return `<button type="button" class="bp-card${s.cls ? ' ' + s.cls : ''}${s.off ? ' off' : ''}${api.selected === m.id ? ' sel' : ''}${collab ? ' collab' : ''}" data-id="${self.esc(m.id)}">
                        ${self.artHtml(m.id, opts.team)}
                        <b>${self.esc(m.name)}</b>
                        <small>${main ? self.roleIcon(main) + ' ' + self.esc(main) : '&nbsp;'}</small>
                        ${self.stars(m.id)}
                        ${s.tag ? `<span class="bp-tag">${s.tag}</span>` : ''}
                        ${collab ? '<span class="bp-collab">★ COLLAB</span>' : ''}
                      </button>`;
                }).join('') : '<div class="bp-empty">Không tìm thấy body nào</div>';
                self.paintAll(grid, opts.team);
            },
            select(id) {
                api.selected = id;
                grid.querySelectorAll('.bp-card').forEach(c => c.classList.toggle('sel', c.dataset.id === id));
            },
            destroy() { el.remove(); },
        };
        let downY = null;
        grid.addEventListener('pointerdown', e => { downY = e.clientY; });
        grid.addEventListener('click', e => {
            const c = e.target.closest('.bp-card');
            if (!c) return;
            if (downY != null && Math.abs(e.clientY - downY) > 14) { downY = null; return; }
            downY = null;
            const s = opts.status ? (opts.status(c.dataset.id) || {}) : {};
            if (s.off) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); return; }
            api.select(c.dataset.id);
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
            if (opts.onSelect) opts.onSelect(c.dataset.id);
        });
        el.querySelector('.bp-chips').addEventListener('click', e => {
            const b = e.target.closest('.bp-chip');
            if (!b) return;
            role = b.dataset.role;
            el.querySelectorAll('.bp-chip').forEach(x => x.classList.toggle('on', x === b));
            api.render();
            grid.scrollTop = 0;
        });
        search.addEventListener('input', () => { api.render(); grid.scrollTop = 0; });
        return api;
    },

    // Ô thông tin body đang chọn (ảnh, tên, mô tả ngắn, vai trò, độ khó, nút Hướng Dẫn)
    infoHtml(id, team) {
        if (!id) return '<div class="bp-info-empty">Chạm 1 body trong lưới để xem & chọn</div>';
        const m = this.mod(id), g = this.guide(id), d = this.diff(id);
        return `${this.artHtml(id, team, 72)}<div class="bp-info-txt"><b>${this.esc(m ? m.name : id)}</b><small>${this.esc(g.tag || '')}</small>
            <div class="bp-info-meta">${this.stars(id)}<em>${this.DIFF_TXT[d]}</em>${(m && m.role || []).map(r => `<span>${this.roleIcon(r)} ${this.esc(r)}</span>`).join('')}</div></div>
            <button type="button" class="bp-guide" data-guide="${this.esc(id)}">📖</button>`;
    },
    bindGuide(root, team, flip) {
        root.addEventListener('click', e => {
            const b = e.target.closest('[data-guide]');
            if (!b) return;
            e.stopPropagation();
            if (typeof openBodyGuide === 'function') openBodyGuide(b.dataset.guide, team, !!flip);
        });
    },

    openOverlay(opts) {
        opts = opts || {};
        this.closeOverlay();
        const ov = document.createElement('div');
        ov.id = 'bodyPickOverlay';
        ov.className = 'mm-overlay' + (opts.flip ? ' flip' : '') + (opts.team === 2 ? ' team2' : '');
        ov.innerHTML = `<div class="mm-box bp-box">
            <div class="mm-head"><div class="mm-title">${opts.title || '🎯 CHỌN BODY'}<small>${opts.sub || ''}</small></div><button type="button" class="mm-x" aria-label="Đóng">✕</button></div>
            <div class="bp-host"></div>
            <div class="bp-foot"><div class="bp-info"></div>
              <div class="bp-actions">${opts.random !== false ? '<button type="button" class="mm-btn ghost bp-rand">🎲 NGẪU NHIÊN</button>' : ''}<button type="button" class="mm-btn go bp-ok" disabled>✔ CHỌN BODY NÀY</button></div></div>
          </div>`;
        document.body.appendChild(ov);
        const info = ov.querySelector('.bp-info'), ok = ov.querySelector('.bp-ok');
        const picker = this.create({
            team: opts.team, status: opts.status,
            onSelect: id => { info.innerHTML = this.infoHtml(id, opts.team); this.paintAll(info, opts.team); ok.disabled = false; },
        });
        ov.querySelector('.bp-host').appendChild(picker.el);
        info.innerHTML = this.infoHtml(null);
        this.bindGuide(info, opts.team, opts.flip);
        picker.render();
        const done = id => { this.closeOverlay(); if (opts.onPick) opts.onPick(id); };
        ok.addEventListener('click', () => { if (picker.selected) done(picker.selected); });
        const rb = ov.querySelector('.bp-rand');
        if (rb) rb.addEventListener('click', () => {
            const ids = this.bodies().map(m => m.id).filter(id => !(opts.status && (opts.status(id) || {}).off));
            const id = ids[Math.floor(Math.random() * ids.length)];
            picker.select(id); info.innerHTML = this.infoHtml(id, opts.team); this.paintAll(info, opts.team); ok.disabled = false;
            const c = picker.el.querySelector(`.bp-card[data-id="${id}"]`);
            if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        });
        ov.querySelector('.mm-x').addEventListener('click', () => { this.closeOverlay(); if (opts.onCancel) opts.onCancel(); });
        this._ovPicker = picker;
        return picker;
    },
    closeOverlay() {
        const o = document.getElementById('bodyPickOverlay');
        if (o) o.remove();
        this._ovPicker = null;
    },
};
