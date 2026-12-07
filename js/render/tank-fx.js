// ==========================================
// TANK FX — mở rộng GameFeel (js/game/game-feel.js) cho phần VẼ xe:
//  (B) Hoạt ảnh BẮN theo từng KIỂU VŨ KHÍ: giật nòng + chớp đầu nòng + hạt riêng (vỏ đạn, khói, tia điện,
//      tinh thể băng, bọt axit, giọt nước, lửa, dây cung bật, kiếm khí nhỏ, vòng phép...).
//      Mọi kiểu đều GIẬT LÙI nhẹ (amp > 0): đã bỏ kiểu xe "lao tới" + vệt chém vòng cung quanh xe (nhìn kỳ cục).
//      Bảng FIRE_STYLE_BY_BODY (theo body id) + registerFireStyle(id, {...}) để body tự ghi đè.
//  (C) Hiệu ứng DI CHUYỂN: xích chạy theo vận tốc (TA.treadT), bụi + vệt bánh mờ sau xe, lửa phản lực /
//      quầng lơ lửng cho xe bay; nghiêng xe có lò xo (game-feel.js).
//  (D) Ngoại hình theo EVO 1/2/3/4 + 7 huy hiệu tổ hợp (1+2, 1+3, 1+4, 2+3, 2+4, 3+4, 1+2+3+4) cho MỌI body,
//      chi tiết theo nhóm vũ khí, có biến thể màu đội. registerEvoLook(id, {...}) để body vẽ riêng.
// ------------------------------------------
// AN TOÀN ONLINE: chỉ ĐỌC trạng thái player có sẵn (lastShot, bullets.length, x, upgrades...). Không thêm
// trường đồng bộ. Hạt hiệu ứng nằm trong bể riêng TankFx.pool (không ghi vào particles chung / sự kiện mạng).
// HIỆU NĂNG: không dùng shadowBlur; dùng 'lighter' + gradient; số hạt nhân Quality.particleMult;
// đồ hoạ THẤP bỏ vệt bánh & khói phụ; chế độ giảm chuyển động (cy_reduce_motion) giảm giật & hạt.
// ==========================================

// ---------- (B) Kiểu bắn ----------
// amp: biên độ giật lùi (px ở xe cao 30), dur: ms
const FIRE_STYLES = {
    gun:     { amp: 2.2, dur: 110, cat: 'gun' },
    rapid:   { amp: 1.3, dur: 70,  cat: 'gun' },
    gatling: { amp: 1.5, dur: 70,  cat: 'gun' },
    shotgun: { amp: 4.8, dur: 210, cat: 'gun' },
    sniper:  { amp: 3.8, dur: 230, cat: 'gun' },
    cannon:  { amp: 4.6, dur: 260, cat: 'heavy' },
    rocket:  { amp: 3.0, dur: 230, cat: 'heavy' },
    mortar:  { amp: 2.8, dur: 260, cat: 'heavy' },
    impact:  { amp: 2.6, dur: 180, cat: 'heavy' },
    throw:   { amp: 1.2, dur: 140, cat: 'heavy' },
    energy:  { amp: 1.4, dur: 120, cat: 'energy' },
    edge:    { amp: 1.2, dur: 120, cat: 'blade' },   // kiếm khí: chớp năng lượng hình lưỡi nhỏ ở đầu nòng
    bow:     { amp: 1.0, dur: 120, cat: 'blade' },
    ice:     { amp: 1.8, dur: 130, cat: 'elem' },
    acid:    { amp: 1.5, dur: 130, cat: 'elem' },
    water:   { amp: 1.2, dur: 120, cat: 'elem' },
    fire:    { amp: 1.0, dur: 110, cat: 'elem' },
    magic:   { amp: 0.8, dur: 150, cat: 'magic' },
    sound:   { amp: 1.2, dur: 140, cat: 'magic' },
    wind:    { amp: 1.0, dur: 120, cat: 'magic' },
    none:    { amp: 0, dur: 0, cat: 'heavy' },
};
// Body -> kiểu bắn (+ màu năng lượng / vị trí đầu nòng trên lưới 32×32, phía trước = −y). Body không có trong
// bảng dùng 'gun'. Ghi đè: registerFireStyle(id, { style, color, muzzles:[[x,y],...], amp, dur, draw(p,k,e) }).
const FIRE_STYLE_BY_BODY = {
    basic: 'gun', money_tank: { style: 'gun', color: '#fde047', muzzles: [[-4, -15], [4, -15]] }, portal: { style: 'energy', color: '#c084fc' },
    paradox: { style: 'magic', color: '#7dd3fc' }, mirror: 'gun', inventor: 'gun', healer: { style: 'gun', color: '#86efac' },
    clone: 'gun', gemini: { style: 'gun', muzzles: [[-2.4, -16], [2.4, -16]] }, jack_6_lo: 'gun', the_clock: 'gun',
    the_adapter: 'gun', tinh: 'gun', skinwalker: 'gun', coc: 'gun', customize: 'gun', creator: 'gun', genius: { style: 'energy', color: '#67e8f9' },
    evolution: 'gun', the_admin: { style: 'energy', color: '#34d399' }, collector: 'gun', chrononeo: 'gun', juggernaut: 'cannon',
    tailor: 'rapid', revolver: { style: 'gun', amp: 3.2 }, death_lock: 'cannon', shadow_hunter: { style: 'gun', color: '#a855f7' },
    smg: { style: 'rapid', muzzles: [[-1.6, -16], [1.6, -16]] }, raven_oca: 'rapid', twin_gun: { style: 'gun', muzzles: [[-6, -18], [6, -18]] },
    berserker: 'rapid', blood_lord: { style: 'magic', color: '#ef4444' }, six_barrel: { style: 'gatling', muzzles: [[0, -18]] },
    shotgun: 'shotgun', shortgunATK: { style: 'shotgun', muzzles: [[-4, -15], [4, -15]] },
    big_bullet: 'cannon', aaa: { style: 'cannon', muzzles: [[-3.5, -17], [3.5, -17]] }, cluster_gun: 'cannon', hellrider: { style: 'cannon', color: '#fb923c' },
    one_punch: 'impact', steel_hook: 'throw', batter: 'throw', dynamite: 'throw', boomerang: 'throw', engineer: 'gun',
    rocket: { style: 'rocket', muzzles: [[-5.5, -15], [5.5, -15]] }, jet_pilot: { style: 'rocket', muzzles: [[-8, -6], [8, -6]] },
    mortar: { style: 'mortar', muzzles: [[0, -6]] },
    lazer_charge: { style: 'energy', color: '#38bdf8' }, lazer_auto: { style: 'energy', color: '#60a5fa', muzzles: [[-3.5, -17], [3.5, -17]] },
    lazer_beam: { style: 'energy', color: '#e879f9' }, overload: { style: 'energy', color: '#22d3ee' }, railgun: { style: 'energy', color: '#67e8f9', muzzles: [[0, -19]] },
    phao_dien: { style: 'energy', color: '#facc15' }, thunder: { style: 'energy', color: '#fde047' }, prism: { style: 'energy', color: '#e0f2fe' },
    the_strongest: { style: 'energy', color: '#a78bfa' }, magnet: { style: 'energy', color: '#f43f5e' },
    wind_slash: { style: 'edge', color: '#bae6fd' }, blade_god: { style: 'edge', color: '#fef9c3' }, van_kiem: { style: 'edge', color: '#cbd5e1' },
    kiem_khach: { style: 'edge', color: '#5eead4' }, kiem_su: { style: 'edge', color: '#fde68a' }, kiem_vu: { style: 'edge', color: '#f8fafc' },
    sukuna: { style: 'edge', color: '#f87171' }, kazuki: { style: 'edge', color: '#f9a8d4' }, tat_sat: { style: 'edge', color: '#ff2d55' },
    anh_kiem: { style: 'edge', color: '#e2e8f0' }, tsukiyo: { style: 'edge', color: '#a5b4fc' }, kusarigama: { style: 'edge', color: '#d1d5db' },
    storm: { style: 'wind', color: '#5eead4' }, diep_thanh_phong: { style: 'wind', color: '#6ee7b7' }, wind: { style: 'wind', color: '#a5f3fc' },
    ice: 'ice', acid: 'acid', arachnid: { style: 'acid', color: '#a3e635' }, water_gun: 'water', furnace: 'fire', fire_cannon: 'fire',
    sprayer: 'fire', cung: { style: 'bow', color: '#86efac' }, sniper: { style: 'sniper', muzzles: [[0, -17]] },
    magician: { style: 'magic', color: '#c4b5fd' }, joker: { style: 'magic', color: '#f472b6' }, am_duong_su: { style: 'magic', color: '#facc15' },
    necromancer: { style: 'magic', color: '#c084fc' }, psychokinesis: { style: 'magic', color: '#22d3ee' }, flower_shadow: { style: 'magic', color: '#f9a8d4' },
    dj: { style: 'sound', color: '#22d3ee' }, idol: { style: 'sound', color: '#f472b6' },
    tank: 'none', t_zero: 'energy',
};
const STYLE_COLOR = { gun: '#ffd27a', rapid: '#ffe08a', gatling: '#ffc35a', shotgun: '#ffb347', sniper: '#fff1c1', cannon: '#ffb04a', rocket: '#ff9a3c', mortar: '#ffb04a', impact: '#fde68a', throw: '#e2e8f0', energy: '#67e8f9', edge: '#e0f2fe', bow: '#86efac', ice: '#bae6fd', acid: '#84cc16', water: '#38bdf8', fire: '#fb923c', magic: '#c084fc', sound: '#22d3ee', wind: '#a5f3fc', none: '#ffffff' };
function registerFireStyle(id, opts) { FIRE_STYLE_BY_BODY[id] = Object.assign({}, typeof FIRE_STYLE_BY_BODY[id] === 'object' ? FIRE_STYLE_BY_BODY[id] : { style: FIRE_STYLE_BY_BODY[id] || 'gun' }, opts); }

// Xe bay: không bụi / vệt bánh; 'jet' = lửa phản lực, 'hover' = quầng lơ lửng
const TANK_LOCOMOTION = {
    jet_pilot: 'jet',
    ghost: 'hover', psychokinesis: 'hover', flower_shadow: 'hover', shadow_hunter: 'hover', magician: 'hover', storm: 'hover',
    portal: 'hover', lazer_charge: 'hover', wind: 'hover', the_strongest: 'hover', necromancer: 'hover', prism: 'hover',
    arachnid: 'legs',
};

// ---------- (D) Bảng màu Evo theo đội (cùng sắc độ, P1 lạnh hơn, P2 ấm hơn) ----------
const EVO_LOOK_COLORS = {
    1: ['#7dd3fc', '#86efac', '#a78bfa', '#fde68a'],
    2: ['#fca5a5', '#bef264', '#e879f9', '#fdba74'],
};
const EVO_BODY_LOOK = {};   // id -> { e1(p,k,c), e2, e3, e4, combo(p,k,key,cA,cB) } — vẽ riêng (ghi đè phần chung)
function registerEvoLook(id, o) { EVO_BODY_LOOK[id] = Object.assign(EVO_BODY_LOOK[id] || {}, o); }

const TankFx = {
    st: {},          // theo id xe
    pool: [],        // hạt thế giới (khói, bụi, vỏ đạn, tia lửa...)
    qm() { return (typeof Quality !== 'undefined' ? Quality.particleMult : 1) * (FeelOpts && FeelOpts.reduceMotion ? 0.5 : 1); },
    low() { return typeof Quality !== 'undefined' && Quality.level === 'low'; },
    S(id) { return this.st[id] || (this.st[id] = { ev: [], shots: 0, dist: 0, lastX: null, marks: [], markAcc: 0, dustAcc: 0 }); },
    real(p) { return !!p && (p === (typeof p1 !== 'undefined' ? p1 : null) || p === (typeof p2 !== 'undefined' ? p2 : null)); },

    styleOf(p) {
        let d = FIRE_STYLE_BY_BODY[p.weapon] || 'gun';
        if (typeof d === 'string') d = { style: d };
        const base = FIRE_STYLES[d.style] || FIRE_STYLES.gun;
        return { name: d.style, cat: base.cat, amp: d.amp != null ? d.amp : base.amp, dur: d.dur != null ? d.dur : base.dur, color: d.color || STYLE_COLOR[d.style] || '#fff', muzzles: d.muzzles || [[0, -16.5]], draw: d.draw };
    },
    // Dùng bởi GameFeel.tankFx: biên độ/thời gian giật theo kiểu vũ khí
    recoil(p) { const s = this.styleOf(p); return { amp: s.amp, dur: s.dur || 1 }; },

    // ---------- Mỗi khung: hạt + vận tốc + sự kiện bắn ----------
    onShot(p, n) {
        const S = this.S(p.id), sty = this.styleOf(p);
        if (sty.name === 'none') return;
        const now = performance.now();
        const e = { t0: now, n: Math.max(1, n || 1), i: S.shots++, seed: (S.shots * 7919) % 997 };
        e.m = sty.muzzles[e.i % sty.muzzles.length];
        S.ev.push(e); if (S.ev.length > 4) S.ev.shift();
        this.spawnShot(p, sty, e);
    },
    // Toạ độ thế giới của 1 điểm trên lưới xe
    w2(p, gx, gy) { const s = p.w / 32; return { x: p.x + p.w / 2 + gx * s, y: p.y + p.h / 2 + gy * s * (p.id === 1 ? 1 : -1) }; },
    add(o) { const cap = 170 * Math.max(0.3, this.qm()); if (this.pool.length < cap) this.pool.push(o); },
    spawnShot(p, sty, e) {
        const q = this.qm(), dir = p.id === 1 ? -1 : 1, mp = this.w2(p, e.m[0], e.m[1]), s = p.w / 32;
        const R = (a, b) => a + Math.random() * (b - a), N = (k) => Math.max(0, Math.round(k * q));
        const lowQ = this.low();
        switch (sty.name) {
            case 'gun': case 'rapid': case 'gatling': {
                // vỏ đạn văng sang phải (theo hướng xe), xoay, giảm tốc
                if (N(1) && !lowQ) this.add({ k: 'shell', x: mp.x + 2 * s, y: mp.y - dir * 6 * s, vx: R(1.6, 2.8) * (e.i % 2 ? 1 : 1), vy: -dir * R(0.2, 1.2), life: 26, max: 26, r: 1, rot: R(0, 6), vr: R(0.3, 0.6), col: '#e8b64c', o: p.id });
                if (sty.name !== 'rapid' && N(1)) this.add({ k: 'smoke', x: mp.x, y: mp.y + dir * 2, vx: R(-0.2, 0.2), vy: dir * 0.4, life: 18, max: 18, r: 1.6 * s, g: 0.12, col: '200,200,210', a: 0.22, o: p.id });
                break;
            }
            case 'shotgun': {
                for (let i = 0; i < N(4); i++) this.add({ k: 'smoke', x: mp.x + R(-3, 3), y: mp.y + dir * R(2, 7), vx: R(-0.9, 0.9), vy: dir * R(0.5, 1.4), life: R(26, 40), max: 40, r: R(2, 3.2) * s, g: 0.18, col: '190,190,200', a: 0.32, o: p.id });
                if (!lowQ) for (let i = 0; i < N(2); i++) this.add({ k: 'shell', x: mp.x + 3 * s, y: mp.y - dir * 8 * s, vx: R(1.8, 3), vy: -dir * R(0, 1), life: 30, max: 30, r: 1.4, rot: R(0, 6), vr: R(0.2, 0.5), col: '#dc2626', o: p.id });
                break;
            }
            case 'cannon': case 'rocket': case 'mortar': case 'impact': {
                const many = sty.name === 'mortar' ? 6 : sty.name === 'impact' ? 0 : 5;
                for (let i = 0; i < N(many); i++) {
                    const a = R(0, Math.PI * 2), sp = R(0.3, sty.name === 'mortar' ? 1.3 : 1);
                    this.add({ k: 'smoke', x: mp.x + Math.cos(a) * 3, y: mp.y + Math.sin(a) * 3 + dir * 3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 + dir * 0.5, life: R(34, 56), max: 56, r: R(2.4, 4) * s, g: 0.16, col: sty.name === 'mortar' ? '170,170,175' : '150,150,160', a: 0.36, o: p.id });
                }
                if (sty.name === 'rocket' && !lowQ) { // khói phụt sau (back-blast)
                    const bp = this.w2(p, e.m[0], 15);
                    for (let i = 0; i < N(3); i++) this.add({ k: 'smoke', x: bp.x + R(-2, 2), y: bp.y, vx: R(-0.4, 0.4), vy: -dir * R(0.6, 1.4), life: R(24, 36), max: 36, r: R(1.8, 2.8) * s, g: 0.15, col: '160,160,170', a: 0.3, o: p.id });
                }
                for (let i = 0; i < N(3); i++) { const a = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) + R(-0.8, 0.8), sp = R(1.5, 3); this.add({ k: 'spark', x: mp.x, y: mp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: R(8, 14), max: 14, col: '#ffcf6b', o: p.id }); }
                break;
            }
            case 'sniper': {
                // vệt khói thẳng dài phía trước nòng
                this.add({ k: 'streak', x: mp.x, y: mp.y, len: 70 * s, dir, life: 40, max: 40, col: '220,225,235', o: p.id });
                for (let i = 0; i < N(2); i++) this.add({ k: 'smoke', x: mp.x + (i ? 4 : -4) * s, y: mp.y + dir * 2, vx: (i ? 1 : -1) * R(0.6, 1.1), vy: 0, life: 26, max: 26, r: 1.8 * s, g: 0.12, col: '200,200,210', a: 0.28, o: p.id });
                break;
            }
            case 'energy': case 'magic': case 'sound': case 'wind': {
                const n = sty.name === 'energy' ? 4 : 3;
                for (let i = 0; i < N(n); i++) { const a = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) + R(-1.2, 1.2), sp = R(1, 2.4); this.add({ k: sty.name === 'energy' ? 'spark' : 'mote', x: mp.x, y: mp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: R(10, 18), max: 18, col: sty.color, r: 1.1, o: p.id }); }
                break;
            }
            case 'fire': {
                for (let i = 0; i < N(4); i++) { const a = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) + R(-0.6, 0.6), sp = R(0.8, 2); this.add({ k: 'ember', x: mp.x, y: mp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: R(14, 24), max: 24, r: R(0.8, 1.6), col: i % 2 ? '#fde047' : '#fb923c', o: p.id }); }
                if (!lowQ && N(1)) this.add({ k: 'smoke', x: mp.x, y: mp.y + dir * 4, vx: 0, vy: dir * 0.6, life: 30, max: 30, r: 2 * s, g: 0.12, col: '90,80,80', a: 0.25, o: p.id });
                break;
            }
            case 'ice': case 'acid': case 'water': {
                const col = sty.name === 'ice' ? '#e0f2fe' : sty.color;
                for (let i = 0; i < N(4); i++) { const a = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) + R(-0.9, 0.9), sp = R(0.8, 2.2); this.add({ k: sty.name === 'ice' ? 'shard' : 'drop', x: mp.x, y: mp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: R(12, 22), max: 22, r: R(0.8, 1.6), rot: a, col, o: p.id }); }
                break;
            }
            case 'edge': {
                for (let i = 0; i < N(3); i++) { const a = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) + R(-0.9, 0.9), sp = R(1, 2.2); this.add({ k: 'mote', x: mp.x, y: mp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: R(8, 14), max: 14, col: sty.color, r: 0.9, o: p.id }); }
                break;
            }
            case 'throw': case 'bow': default: break;
        }
    },
    step(fdt) {
        const fr = fdt / 16.67;
        const L = this.pool;
        let j = 0;
        for (let i = 0; i < L.length; i++) {
            const o = L[i];
            o.life -= fr;
            if (o.life <= 0) continue;
            o.x += (o.vx || 0) * fr; o.y += (o.vy || 0) * fr;
            if (o.k === 'shell') { o.vx *= Math.pow(0.88, fr); o.vy *= Math.pow(0.88, fr); o.rot += o.vr * fr; }
            else if (o.k === 'smoke' || o.k === 'dust') { o.vx *= Math.pow(0.93, fr); o.vy *= Math.pow(0.93, fr); o.r += (o.g || 0.1) * fr; }
            else { o.vx *= Math.pow(0.9, fr); o.vy *= Math.pow(0.9, fr); }
            L[j++] = o;
        }
        L.length = j;
        // Di chuyển: quãng đường (xích), bụi, vệt bánh
        const q = this.qm(), lowQ = this.low();
        for (const p of [p1, p2]) {
            if (!p) continue;
            const S = this.S(p.id);
            if (S.ref !== p) { S.ref = p; S.lastX = p.x; S.dist = 0; S.marks.length = 0; S.ev.length = 0; }
            const dx = S.lastX == null ? 0 : p.x - S.lastX;
            S.lastX = p.x;
            if (Math.abs(dx) > 40) continue; // dịch chuyển tức thời
            S.dist += dx / (p.w / 32);
            const loco = TANK_LOCOMOTION[p.weapon] || 'ground';
            const sp = Math.abs(dx) / fr;
            if (p.hp <= 0 || sp < 0.25) continue;
            const cx = p.x + p.w / 2, cy = p.y + p.h / 2, back = dx > 0 ? -1 : 1;
            if (loco === 'ground' || loco === 'legs') {
                S.dustAcc += sp * 0.22 * q * fr;
                while (S.dustAcc >= 1) {
                    S.dustAcc -= 1;
                    const yy = cy + (Math.random() < 0.5 ? -1 : 1) * p.h * (0.25 + Math.random() * 0.2);
                    this.add({ k: 'dust', x: cx + back * p.w * 0.48, y: yy, vx: back * (0.3 + Math.random() * 0.6), vy: (Math.random() - 0.5) * 0.4, life: 22 + Math.random() * 16, max: 38, r: 1.2 + Math.random() * 1.4, g: 0.09, col: '150,160,180', a: 0.26, o: p.id });
                }
                if (loco === 'ground' && !lowQ) {
                    S.markAcc += Math.abs(dx);
                    if (S.markAcc >= 5) { S.markAcc = 0; S.marks.push({ x: cx, t: performance.now() }); if (S.marks.length > 36) S.marks.shift(); }
                }
            } else if (loco === 'jet' && Math.random() < 0.6 * q) {
                const bp = this.w2(p, (Math.random() < 0.5 ? -4 : 4), 15);
                this.add({ k: 'smoke', x: bp.x, y: bp.y, vx: back * 0.3, vy: (p.id === 1 ? 1 : -1) * 0.5, life: 20, max: 20, r: 1.2, g: 0.12, col: '180,180,200', a: 0.2, o: p.id });
            } else if (loco === 'hover' && Math.random() < 0.35 * q) {
                this.add({ k: 'mote', x: cx + back * p.w * 0.4, y: cy + (Math.random() - 0.5) * p.h * 0.6, vx: back * 0.4, vy: 0, life: 18, max: 18, r: 1, col: p.id === 1 ? '#7dd3fc' : '#fca5a5', o: p.id });
            }
        }
    },

    // ---------- Vẽ: mặt đất (thế giới, trước xe) ----------
    ground(p) {
        const S = this.st[p.id];
        if (!S) return;
        const now = performance.now();
        if (S.marks.length) {
            ctx.save();
            const yA = p.y + p.h * 0.12, yB = p.y + p.h * 0.88;
            for (const m of S.marks) {
                const a = 1 - (now - m.t) / 1400;
                if (a <= 0) continue;
                ctx.fillStyle = `rgba(0,0,0,${(0.22 * a).toFixed(3)})`;
                ctx.fillRect(m.x - p.w * 0.42, yA - 1, 2.2, 2); ctx.fillRect(m.x + p.w * 0.42 - 2.2, yA - 1, 2.2, 2);
                ctx.fillRect(m.x - p.w * 0.42, yB - 1, 2.2, 2); ctx.fillRect(m.x + p.w * 0.42 - 2.2, yB - 1, 2.2, 2);
            }
            ctx.restore();
            while (S.marks.length && now - S.marks[0].t > 1400) S.marks.shift();
        }
        this.drawPool(p.id, true);
    },
    // ---------- Vẽ: lớp dưới thân xe (lưới, đã lật P2): lửa phản lực / quầng lơ lửng ----------
    under(p, k) {
        const loco = TANK_LOCOMOTION[p.weapon];
        if (!loco || loco === 'legs') return;
        const gs = GameFeel.ps[p.id], spd = gs ? Math.min(1, Math.abs(gs.vx) / 4) : 0, t = k.t;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (loco === 'jet') {
            for (const sx of [-4, 4]) {
                const L = 5 + spd * 7 + Math.sin(t * 40 + sx) * 1.2;
                const g = ctx.createLinearGradient(0, 13, 0, 13 + L);
                g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(255,190,80,0.85)'); g.addColorStop(1, 'rgba(255,80,40,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(sx - 2, 13); ctx.quadraticCurveTo(sx, 13 + L * 1.2, sx + 2, 13); ctx.closePath(); ctx.fill();
            }
        } else {
            const a = 0.16 + 0.06 * Math.sin(t * 3);
            const g = ctx.createRadialGradient(0, 3, 2, 0, 3, 17);
            g.addColorStop(0, `rgba(${p.id === 1 ? '120,200,255' : '255,140,150'},${a.toFixed(3)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 3, 17, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = `rgba(${p.id === 1 ? '125,211,252' : '252,165,165'},${(0.25 + 0.15 * Math.sin(t * 4)).toFixed(3)})`;
            ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.lineDashOffset = -t * 12;
            ctx.beginPath(); ctx.ellipse(0, 4, 14, 13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
    },
    // ---------- Vẽ: lớp trên thân xe (lưới): ngoại hình Evo + chớp đầu nòng ----------
    over(p, k) {
        try { this.evoLook(p, k); } catch (e) { }
        if (!this.real(p)) return;
        const S = this.st[p.id];
        if (!S) return;
        const sty = this.styleOf(p), now = performance.now();
        if (sty.name === 'energy') this.charge(p, k, sty);
        for (const e of S.ev) {
            const age = now - e.t0;
            if (age > 420) continue;
            ctx.save();
            ctx.translate(e.m[0], e.m[1]);
            try { (sty.draw || MUZZLE_FX[sty.name] || MUZZLE_FX.gun)(age, sty, e, k, p); } catch (er) { }
            ctx.restore();
        }
    },
    // Tụ sáng trước khi bắn (vũ khí năng lượng): đọc các trường tụ lực có sẵn
    charge(p, k, sty) {
        let c = 0;
        if (p.chargeLevel > 0) c = Math.min(1, p.chargeLevel / 7);
        else if (p.isCharging || p.charging) c = 0.6;
        else if (p.weapon === 'lazer_beam' && p.lbState && p.lbState !== 'idle') c = 0.8;
        if (c <= 0) return;
        const m = sty.muzzles[0], t = k.t;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(m[0], m[1]);
        const r = 2 + c * 3.5 + Math.sin(t * 22) * 0.6;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
        g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, sty.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha *= 0.55 + 0.35 * c; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2); ctx.fill();
        // hạt bị hút vào đầu nòng
        ctx.fillStyle = sty.color;
        for (let i = 0; i < 4; i++) { const ph = (t * 2.2 + i / 4) % 1, a = i * 1.7 + 0.4, d = 9 * (1 - ph); ctx.fillRect(Math.cos(a) * d - 0.5, Math.sin(a) * d - 0.5, 1.1, 1.1); }
        ctx.restore();
    },
    // ---------- Vẽ: hạt thế giới (sau xe) ----------
    air(p) { this.drawPool(p.id, false); },
    drawPool(owner, groundLayer) {
        const L = this.pool;
        if (!L.length) return;
        ctx.save();
        for (const o of L) {
            if (o.o !== owner) continue;
            const isGround = o.k === 'dust' || o.k === 'shell';
            if (isGround !== groundLayer) continue;
            const f = Math.max(0, o.life / o.max);
            switch (o.k) {
                case 'smoke': case 'dust':
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.fillStyle = `rgba(${o.col},${(o.a * f).toFixed(3)})`;
                    ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
                    break;
                case 'shell':
                    ctx.globalCompositeOperation = 'source-over';
                    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.globalAlpha = Math.min(1, f * 2);
                    ctx.fillStyle = o.col; ctx.fillRect(-1.6, -0.8 * o.r, 3.2, 1.6 * o.r); ctx.restore();
                    break;
                case 'spark':
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.strokeStyle = o.col; ctx.globalAlpha = f; ctx.lineWidth = 1.2;
                    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.vx * 2.2, o.y - o.vy * 2.2); ctx.stroke(); ctx.globalAlpha = 1;
                    break;
                case 'mote': case 'ember': case 'drop':
                    ctx.globalCompositeOperation = o.k === 'drop' ? 'source-over' : 'lighter';
                    ctx.fillStyle = o.col; ctx.globalAlpha = f * (o.k === 'drop' ? 0.85 : 1);
                    ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (o.k === 'ember' ? f + 0.3 : 1), 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
                    break;
                case 'shard':
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.globalAlpha = f; ctx.fillStyle = o.col;
                    ctx.beginPath(); ctx.moveTo(2.4, 0); ctx.lineTo(0, 1); ctx.lineTo(-1.6, 0); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill(); ctx.restore();
                    break;
                case 'streak': {
                    ctx.globalCompositeOperation = 'source-over';
                    const g = ctx.createLinearGradient(o.x, o.y, o.x, o.y + o.dir * o.len);
                    g.addColorStop(0, `rgba(${o.col},${(0.4 * f).toFixed(3)})`); g.addColorStop(1, `rgba(${o.col},0)`);
                    ctx.strokeStyle = g; ctx.lineWidth = 1.2 + (1 - f) * 2.2; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x, o.y + o.dir * o.len); ctx.stroke();
                    break;
                }
            }
        }
        ctx.restore();
    },
};

// ---------- Hiệu ứng đầu nòng (lưới, gốc toạ độ = đầu nòng, phía trước = −y) ----------
// age: ms kể từ lúc bắn; sty: kiểu bắn; e: sự kiện (i = số thứ tự phát, seed); k: tham số vẽ xe
function tfxFlash(r, col, a) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha *= Math.min(1, a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
}
function tfxStar(n, r0, r1, rot) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
    ctx.closePath();
}
function tfxZig(x0, y0, x1, y1, seed, segs, amp) {
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let i = 1; i < segs; i++) {
        const f = i / segs, h = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
        const o = ((h - Math.floor(h)) - 0.5) * 2 * amp;
        ctx.lineTo(x0 + (x1 - x0) * f + o, y0 + (y1 - y0) * f + o * 0.4);
    }
    ctx.lineTo(x1, y1); ctx.stroke();
}
const MUZZLE_FX = {
    gun(age, sty, e) {
        const D = sty.name === 'rapid' ? 55 : 75;
        if (age > D) return;
        const k = age / D, fl = e.i % 2 ? 1 : 0.8;
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(0, -2.5);
        tfxFlash(5.5 * fl, sty.color, 1 - k);
        ctx.fillStyle = sty.color; ctx.globalAlpha = 1 - k;
        tfxStar(4, 1.2, (sty.name === 'rapid' ? 4.5 : 6) * fl, e.i % 2 ? 0 : Math.PI / 4); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -1.5, 1.2, 3.2 * fl, 0, 0, Math.PI * 2); ctx.fill();
    },
    gatling(age, sty, e) {
        if (age > 60) return;
        const k = age / 60;
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(0, -2);
        tfxFlash(7, sty.color, 1 - k);
        ctx.fillStyle = sty.color; ctx.globalAlpha = 1 - k;
        tfxStar(6, 1.5, 5 + (e.i % 3), e.i * 0.7); ctx.fill();
    },
    shotgun(age, sty, e) {
        if (age > 150) return;
        const k = age / 150, L = 10 + k * 8, W = 0.75; // nón rộng
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, 0, 0, -L);
        g.addColorStop(0, `rgba(255,255,230,${(0.95 * (1 - k)).toFixed(3)})`); g.addColorStop(0.4, `rgba(255,170,70,${(0.7 * (1 - k)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,90,30,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-Math.sin(W) * L, -Math.cos(W) * L); ctx.quadraticCurveTo(0, -L * 1.15, Math.sin(W) * L, -Math.cos(W) * L); ctx.lineTo(2, 0); ctx.closePath(); ctx.fill();
        if (k < 0.4) { ctx.fillStyle = '#fff7d6'; ctx.globalAlpha = 1 - k / 0.4; for (let i = -2; i <= 2; i++) { ctx.save(); ctx.rotate(i * 0.3); ctx.fillRect(-0.5, -L * 0.9, 1, 3); ctx.restore(); } }
    },
    sniper(age, sty) {
        if (age > 110) return;
        const k = age / 110;
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(0, 0, 0, -24);
        g.addColorStop(0, `rgba(255,255,255,${(1 - k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,240,190,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -11, 1.3, 13, 0, 0, Math.PI * 2); ctx.fill();
        // hãm nòng phụt ngang
        ctx.fillStyle = `rgba(255,220,150,${(0.8 * (1 - k)).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(0, -1, 5 + k * 2, 1, 0, 0, Math.PI * 2); ctx.fill();
    },
    cannon(age, sty, e) {
        if (age > 300) return;
        const k = age / 300;
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.35) { ctx.save(); ctx.translate(0, -3); tfxFlash(8 * (1 - k), sty.color, 1 - k / 0.35); ctx.restore(); }
        // vòng xung kích
        ctx.strokeStyle = `rgba(255,230,180,${(0.7 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 1.6 * (1 - k) + 0.4;
        ctx.beginPath(); ctx.ellipse(0, -2, 3 + k * 13, (3 + k * 13) * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    },
    rocket(age, sty, e) {
        if (age > 320) return;
        const k = age / 320;
        // nắp ống phóng bật mở
        const open = Math.sin(Math.min(1, k * 2.2) * Math.PI) * 0.9;
        ctx.fillStyle = '#475569'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.5;
        for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 2.4, 0.5); ctx.rotate(s * open); ctx.fillRect(s < 0 ? -0.2 : -2.6, -0.8, 2.8, 1.4); ctx.restore(); }
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.3) { ctx.save(); ctx.translate(0, -2.5); tfxFlash(6, sty.color, 1 - k / 0.3); ctx.restore(); }
        ctx.strokeStyle = `rgba(255,210,150,${(0.55 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, -1, 2 + k * 9, 0, Math.PI * 2); ctx.stroke();
    },
    mortar(age, sty) {
        if (age > 360) return;
        const k = age / 360;
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.25) tfxFlash(7, sty.color, 1 - k / 0.25);
        ctx.strokeStyle = `rgba(255,220,170,${(0.65 * (1 - k)).toFixed(3)})`;
        for (const r0 of [0, 0.18]) { const kk = Math.max(0, k - r0); ctx.lineWidth = 1.4 * (1 - kk); ctx.beginPath(); ctx.arc(0, 0, 4 + kk * 16, 0, Math.PI * 2); ctx.stroke(); }
    },
    impact(age, sty, e) {
        // Đấm: sóng nén hình bầu dục trước nắm đấm + vài vệt tốc độ thẳng về trước (xe chỉ giật lùi nhẹ)
        if (age > 190) return;
        const k = age / 190;
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.3) { ctx.save(); ctx.translate(0, -2); tfxFlash(5.5, sty.color, 1 - k / 0.3); ctx.restore(); }
        ctx.strokeStyle = `rgba(255,240,200,${(0.9 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 1.4 * (1 - k) + 0.4;
        ctx.beginPath(); ctx.ellipse(0, -3 - k * 6, 3 + k * 7, 1.6 + k * 3, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 0.8; ctx.globalAlpha = 1 - k;
        for (let i = -1; i <= 1; i++) { const y0 = -4 - k * 10; ctx.beginPath(); ctx.moveTo(i * 3, y0); ctx.lineTo(i * 3, y0 - 4 * (1 - k)); ctx.stroke(); }
    },
    throw(age, sty, e) {
        // Ném: luồng gió nhỏ thẳng trước đầu nòng (không còn vòng cung vung sang bên)
        if (age > 160) return;
        const k = age / 160;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(226,232,240,${(0.7 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 1;
        for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(i * 2, -1 - k * 3); ctx.quadraticCurveTo(i * 3.2, -5 - k * 5, i * 1.2, -9 - k * 6); ctx.stroke(); }
        if (k < 0.35) { ctx.save(); ctx.translate(0, -2); tfxFlash(3.5, sty.color, 0.7 * (1 - k / 0.35)); ctx.restore(); }
    },
    energy(age, sty, e) {
        if (age > 160) return;
        const k = age / 160;
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.55) { ctx.save(); ctx.translate(0, -1.5); tfxFlash(6.5, sty.color, 1 - k / 0.55); ctx.restore(); }
        // tia lửa điện
        ctx.strokeStyle = sty.color; ctx.lineWidth = 0.9; ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 3; i++) {
            const a = -Math.PI / 2 + (i - 1) * 0.9 + Math.sin(e.seed + i) * 0.3, L = 6 + 3 * Math.sin(e.seed * 3 + i);
            tfxZig(0, 0, Math.cos(a) * L, Math.sin(a) * L, e.seed + i * 17 + Math.floor(age / 40), 4, 1.4);
        }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0, -1, 1.5 + k * 6, 0, Math.PI * 2); ctx.stroke();
    },
    edge(age, sty, e) {
        // Kiếm khí: lưỡi sáng mảnh hình trăng khuyết bay ra trước đầu nòng theo màu body + tia sáng nhỏ.
        // Chỉ nằm trước nòng (không vung quanh thân xe), lật nghiêng xen kẽ mỗi phát.
        if (age > 170) return;
        const k = age / 170, sgn = e.i % 2 ? 1 : -1;
        ctx.globalCompositeOperation = 'lighter';
        if (k < 0.4) { ctx.save(); ctx.translate(0, -1.5); tfxFlash(5, sty.color, 1 - k / 0.4); ctx.restore(); }
        ctx.save();
        ctx.translate(0, -3 - k * 9); ctx.rotate(sgn * 0.18);
        const W = 5.5 + k * 2.5, H = 2.4;
        ctx.globalAlpha = 1 - k * k;
        ctx.fillStyle = sty.color;
        ctx.beginPath(); ctx.moveTo(-W, 0.6); ctx.quadraticCurveTo(0, -H * 2, W, 0.6); ctx.quadraticCurveTo(0, -H * 0.6, -W, 0.6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(-W * 0.8, 0.2); ctx.quadraticCurveTo(0, -H * 1.75, W * 0.8, 0.2); ctx.stroke();
        ctx.restore();
        // tia sáng nhỏ 2 bên
        ctx.strokeStyle = sty.color; ctx.lineWidth = 0.7; ctx.globalAlpha = 1 - k;
        for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * (0.7 + k * 0.3), r0 = 2 + k * 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + 3), Math.sin(a) * (r0 + 3)); ctx.stroke(); }
    },
    bow(age, sty, e) {
        if (age > 260) return;
        const k = age / 260;
        // dây cung bật: kéo về sau rồi rung tắt dần
        const pull = (1 - k) * (1 - k) * 4.5 * Math.cos(k * 18);
        ctx.translate(-e.m[0], -e.m[1]);
        ctx.strokeStyle = `rgba(240,253,244,${(0.9 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(-11, -7); ctx.quadraticCurveTo(0, -7 + pull * 2, 11, -7); ctx.stroke();
        if (k < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = sty.color; ctx.globalAlpha = 1 - k / 0.4; ctx.fillRect(-0.5, -26 + k * 0, 1, 12); }
    },
    ice(age, sty, e) {
        if (age > 170) return;
        const k = age / 170;
        ctx.globalCompositeOperation = 'lighter';
        tfxFlash(5, 'rgba(186,230,253,0.8)', 0.8 * (1 - k));
        ctx.fillStyle = '#f0f9ff'; ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.45, d = 2 + k * 8; ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -2.6); ctx.lineTo(0.9, 0); ctx.lineTo(0, 1.4); ctx.lineTo(-0.9, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    },
    acid(age, sty, e) {
        if (age > 220) return;
        const k = age / 220;
        ctx.fillStyle = sty.color; ctx.strokeStyle = '#ecfccb'; ctx.lineWidth = 0.5;
        for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.5, d = 2 + k * (5 + i), r = 0.9 + k * 1.3 * ((i % 2) + 0.5); ctx.globalAlpha = (1 - k) * 0.9; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    },
    water(age, sty, e) {
        if (age > 180) return;
        const k = age / 180;
        ctx.fillStyle = '#7dd3fc'; ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35, d = 1 + k * 9; ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, 0.8, 1.4, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = `rgba(224,242,254,${(0.7 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.ellipse(0, -1, 2 + k * 5, 1 + k * 2, 0, Math.PI, Math.PI * 2); ctx.stroke();
    },
    fire(age, sty, e) {
        if (age > 160) return;
        const k = age / 160, L = 8 + 4 * Math.sin(age * 0.09 + e.seed);
        ctx.globalCompositeOperation = 'lighter';
        const cols = ['rgba(239,68,68,', 'rgba(251,146,60,', 'rgba(253,224,71,'];
        cols.forEach((c, i) => {
            const s = 1 - i * 0.28;
            ctx.fillStyle = c + (0.8 * (1 - k)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(-2.6 * s, 0); ctx.quadraticCurveTo(-3 * s, -L * 0.6 * s, Math.sin(age * 0.05 + i) * 1.2, -L * s); ctx.quadraticCurveTo(3 * s, -L * 0.6 * s, 2.6 * s, 0); ctx.closePath(); ctx.fill();
        });
    },
    magic(age, sty, e) {
        if (age > 300) return;
        const k = age / 300, r = 3.5 + k * 4;
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(0, -2); ctx.rotate(k * 2.4 + e.i);
        ctx.strokeStyle = sty.color; ctx.globalAlpha = 1 - k; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
        tfxStar(5, r * 0.25, r * 0.62, 0); ctx.stroke();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.fillStyle = sty.color; ctx.fillRect(Math.cos(a) * r - 0.5, Math.sin(a) * r - 0.5, 1, 1); }
    },
    sound(age, sty, e) {
        if (age > 260) return;
        const k = age / 260;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = sty.color; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) { const kk = k - i * 0.15; if (kk <= 0 || kk >= 1) continue; ctx.globalAlpha = 1 - kk; ctx.beginPath(); ctx.arc(0, 2, 3 + kk * 14, -Math.PI / 2 - 0.7, -Math.PI / 2 + 0.7); ctx.stroke(); }
    },
    wind(age, sty, e) {
        if (age > 220) return;
        const k = age / 220;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = sty.color; ctx.lineWidth = 1; ctx.globalAlpha = 1 - k;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (2 + k * 4), -3 - k * 6, 3 + k * 3, s > 0 ? Math.PI * 0.9 : -Math.PI * 0.1, s > 0 ? Math.PI * 1.9 : Math.PI * 0.9); ctx.stroke(); }
    },
};
MUZZLE_FX.rapid = MUZZLE_FX.gun;

// ==========================================
// (D) NGOẠI HÌNH THEO EVO
// ==========================================
TankFx.evoSlots = function (p) {
    if (!p || typeof p.hasUpgrade !== 'function' || typeof EVOLUTIONS === 'undefined') return null;
    const list = EVOLUTIONS[p.weapon];
    if (!list) return null;
    const own = [false, false, false, false, false];
    let n = 0;
    for (const e of list) {
        if (e.fullEvoGate || e.mainSpecial || !e.evoSlot || e.evoSlot > 4) continue;
        let has = false; try { has = p.hasUpgrade(e.id); } catch (er) { }
        if (has) { own[e.evoSlot] = true; n++; }
    }
    if (!n) return null;
    let key = null;
    if (own[1] && own[2] && own[3] && own[4]) key = '1+2+3+4';
    else if (n >= 2) {
        try { key = typeof fullEvoCombo === 'function' ? fullEvoCombo(p) : null; } catch (er) { key = null; }
        if (!key || key === '1+2+3+4') key = [1, 2, 3, 4].filter(i => own[i]).slice(0, 2).join('+');
    }
    let gate = false; try { gate = key && typeof hasFullEvo === 'function' && hasFullEvo(p); } catch (er) { }
    return { own, n, key, gate };
};

// Nét vẽ nhỏ dùng chung
const EVL = {
    poly(pts) { ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); },
    bracket(x, y, sx, sy, L) { ctx.beginPath(); ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); ctx.stroke(); },
    hex(x, y, r) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); },
};

// Evo 1 — GIÁP / viền màu A (khác nhau theo nhóm vũ khí)
function evoLook1(p, k, c, cat) {
    ctx.save();
    ctx.lineWidth = 1.6; ctx.strokeStyle = c;
    // 4 góc ốp giáp
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) EVL.bracket(sx * 15.2, sy * 15.2, -sx, -sy, 4.5);
    if (cat === 'heavy' || cat === 'gun') {
        // tấm giáp nghiêng hai bên mũi
        for (const sx of [-1, 1]) {
            ctx.fillStyle = TA.metal(sx * 12, sx * 16, '#334155', '#94a3b8');
            EVL.poly([sx * 12.2, -13.5, sx * 15.6, -11, sx * 15.6, cat === 'heavy' ? 2 : -4, sx * 12.2, cat === 'heavy' ? 4 : -2]); ctx.fill();
            ctx.lineWidth = 0.7; ctx.stroke();
            ctx.fillStyle = c; ctx.fillRect(sx * 13.9 - 0.5, -9, 1, 1); ctx.fillRect(sx * 13.9 - 0.5, cat === 'heavy' ? 0 : -5, 1, 1);
        }
    } else if (cat === 'energy') {
        ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.lineWidth = 0.8;
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { EVL.hex(sx * 12.5, sy * 12.5, 2.3); ctx.fill(); ctx.stroke(); }
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c;
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 12.5, sy * 12.5, 0.9 + 0.3 * Math.sin(k.t * 5 + sx + sy), 0, Math.PI * 2); ctx.fill(); }
    } else if (cat === 'blade') {
        ctx.fillStyle = TA.metal(-16, 16, '#cbd5e1', '#f8fafc');
        for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -9 + i * 6; EVL.poly([sx * 13.4, y - 2, sx * 16, y + 0.4, sx * 13.4, y + 2]); ctx.fill(); }
        ctx.lineWidth = 0.6; ctx.stroke();
    } else if (cat === 'elem') {
        for (const sx of [-1, 1]) { ctx.fillStyle = 'rgba(15,23,42,0.9)'; TA.rr(sx * 14.6 - 1.8, -8, 3.6, 12, 1.8); ctx.fill(); ctx.lineWidth = 0.8; ctx.stroke(); ctx.globalAlpha = 0.85; ctx.fillStyle = c; TA.rr(sx * 14.6 - 1, -3 + Math.sin(k.t * 3 + sx) * 1.2, 2, 6.5, 1); ctx.fill(); ctx.globalAlpha = 1; }
    } else { // magic: 4 đá rune xoay ở góc
        ctx.fillStyle = c;
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.save(); ctx.translate(sx * 12.8, sy * 12.8); ctx.rotate(k.t * 1.5 * sx); EVL.poly([0, -2.2, 1.4, 0, 0, 2.2, -1.4, 0]); ctx.fill(); ctx.restore(); }
    }
    ctx.restore();
}
// Evo 2 — MODULE / ăng-ten / nòng phụ màu B
function evoLook2(p, k, c, cat) {
    ctx.save();
    const blink = Math.sin(k.t * 6) > 0 ? 1 : 0.35;
    if (cat === 'gun') {
        // nòng phụ bên phải + hộp đạn
        ctx.fillStyle = TA.metal(10.4, 13.2, '#475569', '#e2e8f0'); TA.rr(10.4, -15, 2.8, 11, 1); ctx.fill();
        ctx.fillStyle = c; ctx.fillRect(10.1, -15.6, 3.4, 1.4);
        ctx.fillStyle = '#1e293b'; TA.rr(9.6, -5, 4.6, 5, 1); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.7; ctx.stroke();
    } else if (cat === 'heavy') {
        // giá đạn 3 quả phía sau phải
        for (let i = 0; i < 3; i++) { ctx.fillStyle = '#b45309'; TA.rr(6.5 + i * 2.7, 9.5, 2.2, 5.2, 1); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(6.5 + i * 2.7, 9.5, 2.2, 1.3); }
    } else if (cat === 'energy') {
        // cuộn tụ điện phía sau trái
        ctx.fillStyle = '#0f172a'; TA.rr(-14.5, 6, 5, 9, 1.5); ctx.fill();
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = c; ctx.lineWidth = 0.9;
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(k.t * 8 - i); ctx.beginPath(); ctx.ellipse(-12, 8 + i * 2.6, 2.2, 0.9, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
    } else if (cat === 'blade') {
        // vây kiếm phụ sau phải
        ctx.fillStyle = TA.metal(8, 15, '#94a3b8', '#ffffff');
        EVL.poly([9, 14.5, 15.2, 4, 12.6, 13.5]); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke();
    } else if (cat === 'elem') {
        // bình phụ có mực chất lỏng
        ctx.fillStyle = 'rgba(15,23,42,0.9)'; ctx.beginPath(); ctx.arc(-11.5, 10.5, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(-11.5, 10.5, 3, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fillRect(-15, 10.5 + Math.sin(k.t * 4) * 0.8, 7, 4); ctx.restore();
    } else { // magic: quả cầu bay quanh xe
        const a = k.t * 2.2, x = Math.cos(a) * 14, y = Math.sin(a) * 14;
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, 0, x, y, 3.4); g.addColorStop(0, '#fff'); g.addColorStop(0.4, c); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    // ăng-ten có đèn nháy (mọi nhóm trừ phép)
    if (cat !== 'magic') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-13, 14.5); ctx.lineTo(-15.2, 6.5); ctx.stroke();
        ctx.fillStyle = c; ctx.globalAlpha = blink; ctx.beginPath(); ctx.arc(-15.2, 6.2, 1.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
// Evo 3 — HOA VĂN NĂNG LƯỢNG chạy dọc thân
function evoLook3(p, k, c) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = c; ctx.lineWidth = 1.1;
    ctx.setLineDash([2.5, 3.5]); ctx.lineDashOffset = k.t * 14; // chạy từ đuôi lên mũi
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 10.5, 14.5); ctx.lineTo(sx * 10.5, -6); ctx.lineTo(sx * 7, -12.5); ctx.stroke(); }
    ctx.setLineDash([]);
    // 2 vạch chevron ở đuôi sáng lần lượt
    for (let i = 0; i < 2; i++) {
        ctx.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.sin(k.t * 5 - i * 1.2));
        ctx.beginPath(); ctx.moveTo(-4, 13 - i * 2.6); ctx.lineTo(0, 10.5 - i * 2.6); ctx.lineTo(4, 13 - i * 2.6); ctx.stroke();
    }
    ctx.restore();
}
// Evo 4 — VẦNG / LÕI PHÁT SÁNG
function evoLook4(p, k, c) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pu = 0.5 + 0.5 * Math.sin(k.t * 3.2);
    const g = ctx.createRadialGradient(0, 2, 3, 0, 2, 10);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.65, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.28 + 0.22 * pu; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = c; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(0, 2, 8.2, k.t * 1.6, k.t * 1.6 + Math.PI * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 2, 8.2, k.t * 1.6 + Math.PI, k.t * 1.6 + Math.PI * 1.6); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) { const a = -k.t * 2.4 + i * Math.PI * 2 / 3; ctx.beginPath(); ctx.arc(Math.cos(a) * 11.5, 2 + Math.sin(a) * 11.5, 0.9, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
}
// Huy hiệu tổ hợp (7 hình khác nhau) ở đuôi xe
function evoBadge(key, cA, cB, k, strong) {
    ctx.save();
    ctx.translate(0, 12.4);
    const R = 3.9;
    ctx.fillStyle = 'rgba(8,12,24,0.92)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(-R, -R, R, R); g.addColorStop(0, cA); g.addColorStop(1, cB);
    ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = strong ? 1.1 : 0.8;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    const r = R * 0.62;
    switch (key) {
        case '1+2': EVL.poly([0, -r, r, -r * 0.55, r * 0.8, r * 0.35, 0, r, -r * 0.8, r * 0.35, -r, -r * 0.55]); ctx.fill(); break;            // khiên
        case '1+3': EVL.poly([r * 0.25, -r, -r * 0.55, r * 0.1, -r * 0.05, r * 0.1, -r * 0.25, r, r * 0.55, -r * 0.1, r * 0.05, -r * 0.1]); ctx.fill(); break; // tia sét
        case '1+4': tfxStar(4, r * 0.32, r, 0); ctx.fill(); break;                                                                                   // sao 4 cánh
        case '2+3': EVL.hex(0, 0, r); ctx.fill(); ctx.fillStyle = 'rgba(8,12,24,0.92)'; EVL.hex(0, 0, r * 0.45); ctx.fill(); break;                  // lục giác
        case '2+4': ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(8,12,24,0.95)'; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.3, r * 0.85, 0, Math.PI * 2); ctx.fill(); break; // trăng khuyết
        case '3+4': EVL.poly([-r, 0, 0, -r * 0.75, r, 0, 0, r * 0.75]); ctx.fill(); ctx.fillStyle = 'rgba(8,12,24,0.95)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.fill(); break; // con mắt
        default: EVL.poly([-r, r * 0.6, -r, -r * 0.4, -r * 0.45, r * 0.05, 0, -r * 0.8, r * 0.45, r * 0.05, r, -r * 0.4, r, r * 0.6]); ctx.fill(); // vương miện (1+2+3+4)
    }
    if (strong) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(k.t * 4); ctx.beginPath(); ctx.arc(0, 0, R + 1.2, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
}
// Viền tổ hợp: khung bo pha 2 màu chạy vòng quanh thân (mỗi cặp 1 kiểu nét)
const EVO_PAIR_DASH = { '1+2': [], '1+3': [6, 3], '1+4': [2, 2], '2+3': [8, 2, 2, 2], '2+4': [4, 4], '3+4': [1, 3], '1+2+3+4': [] };
function evoPairRim(key, cA, cB, k) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(-16, -16, 16, 16);
    g.addColorStop(0, cA); g.addColorStop(0.5, cB); g.addColorStop(1, cA);
    ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
    ctx.setLineDash(EVO_PAIR_DASH[key] || []); ctx.lineDashOffset = -k.t * 10;
    TA.rr(-15.6, -15.6, 31.2, 31.2, 5); ctx.stroke();
    ctx.restore();
}
// FULL 1+2+3+4: hào quang + hạt bay + viền vàng + thân ánh vàng
function evoFullLook(p, k) {
    const t = k.t;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 24);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, `rgba(253,224,71,${(0.18 + 0.08 * Math.sin(t * 2.5)).toFixed(3)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
    // hạt vàng bay (không lưu trạng thái: tính theo thời gian)
    const n = Math.max(3, Math.round(8 * TankFx.qm()));
    for (let i = 0; i < n; i++) {
        const ph = (t * 0.55 + i / n) % 1, a = i * 2.39996 + 0.3, d = 12 + ph * 12;
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
        ctx.fillStyle = i % 3 ? '#fde68a' : k.team;
        ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 0.9 + (i % 2) * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // thân ánh vàng (blend 'color' chỉ đổi sắc, giữ độ sáng chi tiết)
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = '#facc15'; TA.rr(-13, -14, 26, 28, 6); ctx.fill();
    ctx.restore();
    // viền vàng + điểm màu đội ở 4 góc
    ctx.save();
    const rg = ctx.createLinearGradient(0, -16, 0, 16); rg.addColorStop(0, '#fff7c2'); rg.addColorStop(0.5, '#f59e0b'); rg.addColorStop(1, '#fde68a');
    ctx.strokeStyle = rg; ctx.lineWidth = 1.5; TA.rr(-15.4, -15.4, 30.8, 30.8, 5.5); ctx.stroke();
    ctx.fillStyle = k.team; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 13.6, sy * 13.6, 1.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
}
TankFx.evoLook = function (p, k) {
    const ev = this.evoSlots(p);
    if (!ev) return;
    const pal = EVO_LOOK_COLORS[p.id === 2 ? 2 : 1], cat = this.styleOf(p).cat, B = EVO_BODY_LOOK[p.weapon] || {};
    const full = ev.key === '1+2+3+4';
    if (full) evoFullLook(p, k);
    for (let i = 1; i <= 4; i++) {
        if (!ev.own[i]) continue;
        const c = full ? '#fde68a' : pal[i - 1];
        const fn = B['e' + i];
        if (fn) { ctx.save(); try { fn(p, k, c, cat); } catch (e) { } ctx.restore(); continue; }
        if (i === 1) evoLook1(p, k, c, cat); else if (i === 2) evoLook2(p, k, c, cat); else if (i === 3) evoLook3(p, k, c); else evoLook4(p, k, c);
    }
    if (ev.key) {
        const ab = ev.key.split('+').map(Number), cA = full ? '#fde68a' : pal[ab[0] - 1], cB = full ? k.team : pal[ab[1] - 1];
        if (B.combo) { ctx.save(); try { B.combo(p, k, ev.key, cA, cB); } catch (e) { } ctx.restore(); }
        if (!full) evoPairRim(ev.key, cA, cB, k);
        evoBadge(ev.key, cA, cB, k, ev.gate || full);
    }
};

// ==========================================
// Nối vào GameFeel
// ==========================================
(function () {
    if (typeof GameFeel === 'undefined') return;
    GameFeel.recoilProfile = (p) => TankFx.recoil(p);
    GameFeel.tankHooks = TankFx;
    GameFeel.tiltMult = (p) => (TANK_LOCOMOTION[p.weapon] === 'jet' || TANK_LOCOMOTION[p.weapon] === 'hover') ? 1.7 : 1;
    const pf = GameFeel.preFrame;
    GameFeel.preFrame = function () {
        const prev = {};
        for (const p of [p1, p2]) { if (!p) continue; const s = this.ps[p.id]; prev[p.id] = s && s.ref === p ? { r: s.recoilT, nb: s.nb } : null; }
        const r = pf.apply(this, arguments);
        try {
            for (const p of [p1, p2]) {
                if (!p) continue;
                const s = this.ps[p.id], pr = prev[p.id];
                if (pr && s && s.recoilT && s.recoilT !== pr.r) TankFx.onShot(p, (p.bullets ? p.bullets.length : 0) - pr.nb);
            }
            TankFx.step(this.fdt);
        } catch (e) { }
        return r;
    };
})();

// ==========================================
// (D+) Chi tiết Evo RIÊNG theo vũ khí cho các body nổi bật (có Evo 3/4): Evo 2 = phụ kiện đúng chất vũ khí,
// Evo 4 = vầng sáng chung + biểu tượng vũ khí ở lõi. Body khác dùng phần chung theo nhóm.
// ==========================================
const EVO_KITS = {
    drum(c) { ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(11.5, 8, 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#e8b64c'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.fillRect(11.5 + Math.cos(a) * 2.6 - 0.5, 8 + Math.sin(a) * 2.6 - 0.5, 1, 1); } },
    shells(c) { for (let i = 0; i < 5; i++) { ctx.fillStyle = '#b91c1c'; TA.rr(-7 + i * 3, 11.5, 2.2, 3.6, 0.6); ctx.fill(); ctx.fillStyle = '#fbbf24'; ctx.fillRect(-7 + i * 3, 14.1, 2.2, 1); } ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-8, 13.3); ctx.lineTo(8, 13.3); ctx.stroke(); },
    missiles(c) { ctx.fillStyle = '#334155'; TA.rr(9.6, -2, 5.6, 10, 1.4); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(12.4, -0.2 + i * 3.1, 1.1, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ef4444'; ctx.fillRect(11.9, -0.7 + i * 3.1, 1, 1); } },
    scope(c, k) { ctx.fillStyle = '#111827'; TA.rr(-13.6, -10, 3.6, 12, 1.6); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-11.8, -10, 1.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(k.t * 6); ctx.fillRect(-12.1, -26, 0.6, 15); },
    fins(c, k) { ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.sin(k.t * 7 - i)); ctx.fillStyle = c; EVL.poly([s * 12, 2 + i * 3.6, s * 15.6, 0.6 + i * 3.6, s * 15.6, 2.2 + i * 3.6, s * 12, 3.4 + i * 3.6]); ctx.fill(); } },
    crystals(c) { ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = c; ctx.lineWidth = 0.7; [[-9, 15, -11, 8], [-4, 15, -5, 9.5], [9, 15, 11, 8], [4, 15, 5, 9.5]].forEach(([x0, y0, x1, y1]) => { EVL.poly([x0 - 1.5, y0, x1, y1, x0 + 1.5, y0]); ctx.fill(); ctx.stroke(); }); },
    vial(c, k) { ctx.fillStyle = 'rgba(15,23,42,0.9)'; TA.rr(9.6, 2, 5.4, 11, 2.4); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = c; ctx.globalAlpha = 0.85; TA.rr(10.4, 6 + Math.sin(k.t * 3), 3.8, 6, 1.6); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#ecfccb'; for (let i = 0; i < 2; i++) { const ph = (k.t * 0.9 + i * 0.5) % 1; ctx.beginPath(); ctx.arc(12.3 + (i ? 0.8 : -0.6), 11.5 - ph * 7, 0.6, 0, Math.PI * 2); ctx.fill(); } },
    fuel(c, k) { ctx.fillStyle = '#7f1d1d'; TA.rr(9.8, 3, 5, 10, 1.8); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fb923c'; const f = 2.5 + Math.sin(k.t * 20) * 0.8; ctx.beginPath(); ctx.moveTo(11, 3); ctx.quadraticCurveTo(12.3, 3 - f * 1.6, 13.6, 3); ctx.fill(); },
    belt(c) { ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(13, 12); ctx.quadraticCurveTo(15, 2, 8, -4); ctx.stroke(); ctx.fillStyle = '#fbbf24'; for (let i = 0; i < 5; i++) { const f = i / 4, x = 13 + (8 - 13) * f + Math.sin(f * Math.PI) * 3.4, y = 12 + (-4 - 12) * f; ctx.fillRect(x - 1, y - 0.5, 2, 1); } ctx.strokeStyle = c; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(13, 12, 1.4, 0, Math.PI * 2); ctx.stroke(); },
    quiver(c) { ctx.save(); ctx.translate(11.5, 7); ctx.rotate(0.35); ctx.fillStyle = '#78350f'; TA.rr(-2.2, -5, 4.4, 10, 1.5); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.7; ctx.stroke(); for (let i = -1; i <= 1; i++) { ctx.strokeStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(i * 1.2, -5); ctx.lineTo(i * 1.2, -8.5); ctx.stroke(); ctx.fillStyle = c; ctx.fillRect(i * 1.2 - 0.6, -9.5, 1.2, 1.4); } ctx.restore(); },
    swords(c, k) { for (let i = 0; i < 2; i++) { const a = k.t * 1.6 + i * Math.PI; ctx.save(); ctx.translate(Math.cos(a) * 15, Math.sin(a) * 15); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = TA.metal(-1, 1, '#94a3b8', '#ffffff'); EVL.poly([0, -5, 1, -1.5, 0.6, 2.5, -0.6, 2.5, -1, -1.5]); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(-1.8, 2.3, 3.6, 0.9); ctx.restore(); } },
    cards(c, k) { for (let i = 0; i < 3; i++) { const a = k.t * 1.2 + i * 2.094; ctx.save(); ctx.translate(Math.cos(a) * 14.5, Math.sin(a) * 14.5); ctx.rotate(a); ctx.fillStyle = '#f8fafc'; TA.rr(-1.6, -2.3, 3.2, 4.6, 0.6); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = i % 2 ? '#ef4444' : '#111827'; ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } },
    rod(c, k) { ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12, 13); ctx.lineTo(13.5, 1); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(13.5, 0.5, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = c; ctx.lineWidth = 0.7; ctx.globalAlpha = Math.sin(k.t * 13) > 0.2 ? 1 : 0.2; tfxZig(13.5, 0.5, 8, -6, Math.floor(k.t * 12), 4, 1.3); },
    med(c) { ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(11.5, 9, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = '#22c55e'; ctx.fillRect(10.9, 7, 1.2, 4); ctx.fillRect(9.5, 8.4, 4, 1.2); },
    ram(c) { ctx.fillStyle = TA.metal(-12, 12, '#52525b', '#d4d4d8'); EVL.poly([-12, -14.5, 12, -14.5, 9, -11.5, -9, -11.5]); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#e4e4e7'; for (let i = -2; i <= 2; i++) { EVL.poly([i * 4.6 - 1.4, -14.5, i * 4.6, -16.4, i * 4.6 + 1.4, -14.5]); ctx.fill(); } },
    coins(c) { for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#f59e0b' : '#fde047'; ctx.beginPath(); ctx.ellipse(11.8, 13 - i * 1.6, 3, 1.2, 0, 0, Math.PI * 2); ctx.fill(); } ctx.strokeStyle = c; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(11.8, 8.2, 3, 1.2, 0, 0, Math.PI * 2); ctx.stroke(); },
    glove(c) { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(12, 8, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fef2f2'; ctx.fillRect(9.4, 10.5, 5.2, 1.6); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(12, 8, 3.8, 0, Math.PI * 2); ctx.stroke(); },
    tome(c, k) { const y = -Math.abs(Math.sin(k.t * 2)) * 1.5; ctx.fillStyle = '#4c1d95'; TA.rr(9, 5 + y, 6.4, 7, 1); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.stroke(); ctx.save(); ctx.translate(12.2, 8.5 + y); ctx.fillStyle = c; tfxStar(5, 0.8, 2, 0); ctx.fill(); ctx.restore(); },
};
// Biểu tượng vũ khí ở lõi Evo 4
const EVO_GLYPHS = {
    snow(c) { ctx.strokeStyle = c; ctx.lineWidth = 0.9; for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, -3.2); ctx.lineTo(0, 3.2); ctx.stroke(); ctx.restore(); } },
    flame(c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-2.2, 2); ctx.quadraticCurveTo(-2.6, -1.5, 0, -3.6); ctx.quadraticCurveTo(2.6, -1.5, 2.2, 2); ctx.closePath(); ctx.fill(); },
    bolt(c) { ctx.fillStyle = c; EVL.poly([0.8, -3.4, -2, 0.4, -0.2, 0.4, -0.8, 3.4, 2, -0.4, 0.2, -0.4]); ctx.fill(); },
    cross(c) { ctx.strokeStyle = c; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2); ctx.moveTo(0, -4); ctx.lineTo(0, 4); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke(); },
    sword(c) { ctx.fillStyle = c; EVL.poly([0, -4, 0.9, -1, 0.5, 2, -0.5, 2, -0.9, -1]); ctx.fill(); ctx.fillRect(-1.8, 2, 3.6, 0.8); },
    dollar(c) { ctx.fillStyle = c; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.3); },
    plus(c) { ctx.fillStyle = c; ctx.fillRect(-0.8, -3, 1.6, 6); ctx.fillRect(-3, -0.8, 6, 1.6); },
    star(c) { ctx.fillStyle = c; tfxStar(5, 1.3, 3.2, 0); ctx.fill(); },
    drop(c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -3.4); ctx.quadraticCurveTo(2.8, 0.6, 0, 2.8); ctx.quadraticCurveTo(-2.8, 0.6, 0, -3.4); ctx.fill(); },
    fist(c) { ctx.fillStyle = c; TA.rr(-2.4, -2, 4.8, 4, 1.2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(-1.8 + i * 1.4, -2, 0.4, 1.8); },
};
// body -> [phụ kiện Evo 2, biểu tượng Evo 4]
const EVO_SIGNATURE = {
    smg: ['drum', 'cross'], shotgun: ['shells', 'star'], six_barrel: ['belt', 'cross'], revolver: ['drum', 'star'], twin_gun: ['belt', 'cross'],
    rocket: ['missiles', 'cross'], aaa: ['missiles', 'cross'], mortar: ['shells', 'cross'], cluster_gun: ['shells', 'star'], dynamite: ['fuel', 'flame'],
    sniper: ['scope', 'cross'], lazer_charge: ['fins', 'bolt'], lazer_auto: ['fins', 'bolt'], lazer_beam: ['fins', 'bolt'], overload: ['fins', 'bolt'],
    phao_dien: ['rod', 'bolt'], thunder: ['rod', 'bolt'], magnet: ['rod', 'bolt'], ice: ['crystals', 'snow'], acid: ['vial', 'drop'], water_gun: ['vial', 'drop'],
    furnace: ['fuel', 'flame'], fire_cannon: ['fuel', 'flame'], cung: ['quiver', 'star'],
    kiem_su: ['swords', 'sword'], blade_god: ['swords', 'sword'], van_kiem: ['swords', 'sword'], anh_kiem: ['swords', 'sword'], wind_slash: ['swords', 'sword'],
    sukuna: ['swords', 'sword'], kazuki: ['swords', 'sword'], tsukiyo: ['swords', 'sword'], shadow_hunter: ['swords', 'sword'],
    magician: ['cards', 'star'], am_duong_su: ['tome', 'star'], portal: ['tome', 'star'], paradox: ['tome', 'star'], blood_lord: ['vial', 'drop'],
    healer: ['med', 'plus'], tank: ['ram', 'cross'], juggernaut: ['ram', 'fist'], one_punch: ['glove', 'fist'], berserker: ['glove', 'fist'],
    money_tank: ['coins', 'dollar'], engineer: ['missiles', 'cross'], batter: ['glove', 'star'], big_bullet: ['shells', 'star'],
};
for (const id in EVO_SIGNATURE) {
    const [kit, glyph] = EVO_SIGNATURE[id];
    registerEvoLook(id, {
        e2(p, k, c) { EVO_KITS[kit](c, k); },
        e4(p, k, c) {
            evoLook4(p, k, c);
            ctx.save(); ctx.translate(0, 2); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(k.t * 3.2);
            try { EVO_GLYPHS[glyph](c); } catch (e) { }
            ctx.restore();
        },
    });
}
