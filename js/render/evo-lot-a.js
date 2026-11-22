// ==========================================
// Evo 3/4 — Lô A (money_tank, shotgun, overload, smg, lazer_charge, lazer_auto, rocket, wind_slash)
// ------------------------------------------
// Tiện ích dùng chung cho 8 body của lô này:
//  - Hiệu ứng dùng EvoPilotFx (đã có trong NET_CLASSES) với `kind` riêng; dữ liệu thuần, đồng bộ online.
//  - Hạt vẽ TẤT ĐỊNH theo (seed, tuổi) -> không lưu mảng hạt, guest vẽ y hệt host, nhẹ cho điện thoại.
//  - Lớp phủ "over" (vẽ trên xe tăng) bằng cách bọc updateAndDrawParticles (gọi sau khi vẽ xe).
//  - Ngân sách sát thương Tuyệt Kỹ theo Max HP địch (≤ 60% nếu không kết liễu).
// ==========================================
const EvoA = {
    pm() { return typeof Quality !== 'undefined' ? Quality.particleMult : 1; },
    low() { return typeof Quality !== 'undefined' && Quality.level === 'low'; },
    // Số giả ngẫu nhiên tất định [0,1)
    R(seed, i) { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); },
    enemy(p) { return p.id === 1 ? p2 : p1; },
    dir(p) { return p.id === 1 ? -1 : 1; },
    cx(p) { return p.x + p.w / 2; },
    cy(p) { return p.y + p.h / 2; },
    muzzle(p) { return p.id === 1 ? p.y : p.y + p.h; },
    coins(p) { return p.id === 1 ? gameState.p1Coins : gameState.p2Coins; },
    addCoins(p, n) { if (p.id === 1) gameState.p1Coins += n; else gameState.p2Coins += n; },
    sfx(name, ...a) { if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && typeof soundSystem[name] === 'function') soundSystem[name](...a); },
    // Bọc một hook CharHooks có sẵn của body: wrap(orig) => hàm mới (this = player)
    hook(id, name, wrap) {
        const h = CharHooks.registry[id];
        if (!h) return;
        const orig = h[name];
        h[name] = wrap(orig);
    },
    fx(p, kind, life, data) { return EvoBodyKit.fx(p, kind, life, data || {}); },
    // ---------- Ngân sách sát thương Tuyệt Kỹ ----------
    budget(p, frac = 0.6) { const e = this.enemy(p); p.evoPilot.budget = Math.max(0.5, (e.maxHp || 5) * frac); },
    // Gây sát thương có trần ngân sách; execute = ngưỡng kết liễu (tỉ lệ máu) nếu thoả điều kiện phụ.
    hit(p, e, amount, execute = 0, opts = {}) {
        if (!e || e.hp <= 0) return 0;
        const d = p.evoPilot || {};
        this._direct = true;
        try {
            if (execute > 0 && e.hp / e.maxHp <= execute) { EvoBodyKit.hit(p, e, amount, execute, opts); return amount; }
            const left = d.budget === undefined ? amount : Math.max(0, d.budget);
            const a = Math.min(amount, left);
            if (a <= 0.001) return 0;
            if (d.budget !== undefined) d.budget -= a;
            EvoBodyKit.hit(p, e, a, 0, opts);
            return a;
        } finally { this._direct = false; }
    },
    // Trong cửa sổ capT (tick) mọi sát thương của p lên địch bị trừ vào ngân sách Tuyệt Kỹ (đạn thật bắn ra trong Ultimate)
    cap(p, ticks) { p.evoPilot.capT = ticks; },
    // ---------- Vẽ ----------
    glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; },
    // Tối màn kiểu điện ảnh: viền tối dày, giữa sáng hơn
    dim(a, rgb = '0,0,0') {
        if (a <= 0) return;
        const W = canvas.width, H = canvas.height;
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
        g.addColorStop(0, `rgba(${rgb},${a * 0.45})`);
        g.addColorStop(1, `rgba(${rgb},${Math.min(0.92, a * 1.15)})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    },
    // Dải sáng ở mép màn phía người tung (P1: mép dưới, P2: mép trên)
    edge(side, rgb, a, h = 90) {
        if (a <= 0) return;
        const W = canvas.width, H = canvas.height, top = side === 2;
        const y0 = top ? 0 : H, y1 = top ? h : H - h;
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, Math.min(y0, y1), W, h);
    },
    ring(x, y, r, color, lw = 3, a = 1, blur = 12) {
        if (r <= 0 || a <= 0) return;
        ctx.save();
        ctx.globalAlpha *= Math.min(1, a);
        ctx.strokeStyle = color; ctx.lineWidth = lw;
        this.glow(color, blur);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    },
    // Quầng sáng tròn (cộng sáng)
    bloom(x, y, r, rgb, a = 1) {
        if (r <= 0 || a <= 0) return;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${rgb},${a})`);
        g.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    },
    // Bùng hạt tất định: o = {seed,x,y,age,life,n,speed,color,size,grav,drag,streak,spread,angle}
    burst(o) {
        const n = Math.max(1, Math.round((o.n || 12) * this.pm()));
        const k = Math.min(1, o.age / o.life);
        if (k >= 1) return;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = o.color; ctx.strokeStyle = o.color;
        const drag = o.drag ?? 0.9;
        for (let i = 0; i < n; i++) {
            const r1 = this.R(o.seed, i), r2 = this.R(o.seed, i + 97), r3 = this.R(o.seed, i + 211);
            const ang = o.spread !== undefined ? (o.angle || 0) + (r1 - 0.5) * o.spread : r1 * Math.PI * 2;
            const sp = (o.speed || 4) * (0.35 + r2 * 0.9);
            // quãng đường với lực cản hình học: s = v * (1 - d^t)/(1 - d)
            const t = o.age;
            const s = sp * (1 - Math.pow(drag, t)) / (1 - drag);
            const x = o.x + Math.cos(ang) * s;
            const y = o.y + Math.sin(ang) * s + (o.grav || 0) * t * t * 0.5;
            const a = (1 - k) * (0.55 + r3 * 0.45);
            ctx.globalAlpha = a;
            const sz = (o.size || 2.2) * (0.6 + r3 * 0.8) * (1 - k * 0.5);
            if (o.streak) {
                const v = sp * Math.pow(drag, t) * o.streak;
                ctx.lineWidth = sz;
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * v, y - Math.sin(ang) * v - (o.grav || 0) * t * o.streak); ctx.stroke();
            } else {
                ctx.beginPath(); ctx.arc(x, y, sz, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();
    },
    // Tia chớp gấp khúc tất định giữa 2 điểm
    bolt(x1, y1, x2, y2, seed, color, w = 2.5, jag = 14, segs = 8) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round';
        this.glow(color, 14);
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        ctx.beginPath(); ctx.moveTo(x1, y1);
        for (let i = 1; i < segs; i++) {
            const t = i / segs, off = (this.R(seed, i) - 0.5) * 2 * jag * Math.sin(t * Math.PI);
            ctx.lineTo(x1 + dx * t + nx * off, y1 + dy * t + ny * off);
        }
        ctx.lineTo(x2, y2); ctx.stroke();
        ctx.lineWidth = w * 0.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.restore();
    },
    // Vòng cảnh báo điểm rơi (Luật 11: khoá = đỏ đặc + vòng co lại)
    warnCircle(x, y, r, k, locked, color = '#fbbf24', t = 0) {
        ctx.save();
        const c = locked ? '#ef4444' : color;
        ctx.fillStyle = locked ? 'rgba(239,68,68,0.28)' : 'rgba(251,191,36,0.12)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.setLineDash(locked ? [] : [7, 5]);
        ctx.lineDashOffset = -t * 0.6;
        this.ring(x, y, r, c, locked ? 3 : 2, 0.95, 10);
        ctx.setLineDash([]);
        this.ring(x, y, Math.max(2, r * (1 - k)), c, 2, 0.8, 6);
        ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(x - r * 0.35, y); ctx.lineTo(x + r * 0.35, y); ctx.moveTo(x, y - r * 0.35); ctx.lineTo(x, y + r * 0.35); ctx.stroke();
        ctx.restore();
    },
    // Mở màn / kết màn chung của Tuyệt Kỹ: k0..1 theo thời gian, trả độ đậm
    cine(age, life, inT = 14, outT = 18) {
        if (age < inT) return age / inT;
        if (age > life - outT) return Math.max(0, (life - age) / outT);
        return 1;
    },
};

// Lớp phủ trên xe: EvoBodyKit.effects[kind].over(f) — gọi sau khi vẽ xe, trước hạt/chữ nổi.
window.addEventListener('load', () => {
    // Trần ngân sách cho đạn thật bắn trong Tuyệt Kỹ (capT > 0 trên người tấn công)
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker.owner || attacker);
        const d = src && src !== this && src.evoPilot;
        if (d && d.capT > 0 && !EvoA._direct && d.budget !== undefined && typeof amount === 'number') {
            amount = Math.min(amount, Math.max(0, d.budget));
            if (amount <= 0.001) return 0;
            d.budget -= amount;
        }
        return td.call(this, amount, attacker, options);
    };
    const up = Player.prototype.update;
    Player.prototype.update = function () {
        if (this.evoPilot && this.evoPilot.capT > 0) this.evoPilot.capT--;
        return up.apply(this, arguments);
    };
    if (typeof updateAndDrawParticles !== 'function') return;
    const orig = updateAndDrawParticles;
    updateAndDrawParticles = function () {
        if (typeof bodyEffects !== 'undefined' && typeof EvoBodyKit !== 'undefined') {
            for (let i = 0; i < bodyEffects.length; i++) {
                const f = bodyEffects[i];
                if (!f || !f.active || !(f instanceof EvoPilotFx)) continue;
                const def = EvoBodyKit.effects[f.kind];
                if (def && def.over) { ctx.save(); try { def.over(f); } finally { ctx.restore(); } }
            }
        }
        return orig.apply(this, arguments);
    };
});
