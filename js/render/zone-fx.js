// ==========================================
// ĐỒ HOẠ VÙNG HIỆU ỨNG / VÙNG DOT dùng chung (chỉ vẽ, không đổi logic)
// ------------------------------------------
// drawZoneFx(kind, x, y, hw, hh, opt): vẽ 1 vùng hình chữ nhật bo tròn (nửa rộng hw, nửa cao hh)
//   - nền: ảnh đệm (cache) gradient "sáng viền, trong suốt giữa" -> vẫn nhìn rõ xe / đạn bên dưới
//   - viền động: 2 nét (quầng mờ + nét sáng chạy vạch), không dùng shadowBlur
//   - hạt theo loại: lửa bập bùng, axit sủi bọt, băng tinh thể, điện chớp, độc / phóng xạ, hư vô xoáy, khói...
//   - mờ dần khi sắp hết hạn (opt.rem = số tick còn lại), viền nháy khi còn < 1s
// Mọi hạt tính từ thời gian + hạt giống theo vị trí -> không thêm trạng thái (an toàn online, guest chỉ vẽ).
// Ghi đè draw() của các vùng chung: IceZone, AcidZone, BodyZone, RadiationZone, VoidZone, FireZone,
// ThunderZone, TzZone (nạp ở cuối index.html, sau mọi body).
// ==========================================

const ZFX_PAL = {
    fire:      { c: [255, 106, 26],  hi: [255, 214, 120], fill: 0.16, edge: 0.42 },
    acid:      { c: [110, 255, 60],  hi: [215, 255, 160], fill: 0.12, edge: 0.40 },
    acidV:     { c: [190, 70, 255],  hi: [240, 171, 252], fill: 0.14, edge: 0.42 },
    ice:       { c: [80, 220, 255],  hi: [230, 252, 255], fill: 0.12, edge: 0.45 },
    poison:    { c: [150, 230, 40],  hi: [220, 255, 150], fill: 0.13, edge: 0.38 },
    radiation: { c: [90, 255, 70],   hi: [210, 255, 170], fill: 0.13, edge: 0.42 },
    shock:     { c: [70, 160, 255],  hi: [255, 245, 157], fill: 0.11, edge: 0.42 },
    void:      { c: [140, 60, 240],  hi: [216, 180, 254], fill: 0.16, edge: 0.42 },
    silence:   { c: [150, 90, 255],  hi: [221, 214, 254], fill: 0.14, edge: 0.40 },
    magnet:    { c: [168, 85, 247],  hi: [240, 171, 252], fill: 0.13, edge: 0.40 },
    root:      { c: [46, 204, 113],  hi: [187, 247, 208], fill: 0.13, edge: 0.40 },
    mud:       { c: [130, 90, 50],   hi: [214, 180, 130], fill: 0.28, edge: 0.40 },
    spikes:    { c: [190, 200, 215], hi: [255, 255, 255], fill: 0.10, edge: 0.35 },
    drain:     { c: [16, 185, 129],  hi: [167, 243, 208], fill: 0.14, edge: 0.40 },
    smoke:     { c: [150, 155, 175], hi: [230, 232, 240], fill: 0.20, edge: 0.25 },
};
const _zfxRgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')';
const _zfxHash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function _zfxNow() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }
function _zfxRR(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}

// ---- Ảnh đệm nền (gradient đắt -> vẽ 1 lần mỗi loại + kích thước) ----
const _zfxCache = new Map();
function _zfxSprite(kind, hw, hh) {
    const qw = Math.max(4, Math.round(hw / 4) * 4), qh = Math.max(4, Math.round(hh / 4) * 4);
    const key = kind + '|' + qw + '|' + qh;
    let s = _zfxCache.get(key);
    if (s) return s;
    if (_zfxCache.size > 80) _zfxCache.clear();
    const P = ZFX_PAL[kind] || ZFX_PAL.fire;
    const pad = 2, W = qw * 2 + pad * 2, H = qh * 2 + pad * 2;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(W)); cv.height = Math.max(1, Math.ceil(H));
    const c = cv.getContext('2d');
    const rad = Math.min(10, qh * 0.35);
    // lõi gần như trong suốt, đậm dần ra viền (giữ nhìn rõ xe / đạn)
    const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(qw, qh));
    g.addColorStop(0, _zfxRgba(P.c, P.fill * 0.55));
    g.addColorStop(0.6, _zfxRgba(P.c, P.fill));
    g.addColorStop(1, _zfxRgba(P.c, P.edge));
    c.save();
    c.scale(1, qh / Math.max(qw, qh) || 1);
    c.restore();
    _zfxRR(c, pad, pad, qw * 2, qh * 2, rad);
    c.fillStyle = g; c.fill();
    // quầng trong sát viền
    c.save();
    _zfxRR(c, pad, pad, qw * 2, qh * 2, rad); c.clip();
    c.lineWidth = 8; c.strokeStyle = _zfxRgba(P.c, P.edge * 0.6);
    _zfxRR(c, pad, pad, qw * 2, qh * 2, rad); c.stroke();
    c.restore();
    s = { cv, W, H, qw, qh };
    _zfxCache.set(key, s);
    return s;
}

// ---- Hạt theo loại ----
function _zfxParticles(kind, x, y, hw, hh, t, seed, a, P, n) {
    const c = ctx;
    const rx = (i, k) => x + (_zfxHash(seed + i * 3.7 + k) * 2 - 1) * hw * 0.86;
    const ry = (i, k) => y + (_zfxHash(seed + i * 5.3 + k) * 2 - 1) * hh * 0.8;
    switch (kind) {
        case 'fire': {
            c.globalCompositeOperation = 'lighter';
            // than hồng dưới đáy (dải sáng nhấp nháy)
            c.fillStyle = _zfxRgba(P.c, (0.16 + 0.08 * Math.sin(t * 5 + seed)) * a);
            c.beginPath(); c.ellipse(x, y + hh * 0.35, hw * 0.8, hh * 0.35, 0, 0, Math.PI * 2); c.fill();
            for (let i = 0; i < n; i++) {
                const fx = rx(i, 1), base = ry(i, 2) + hh * 0.15;
                const fl = 0.72 + 0.28 * Math.sin(t * (7 + (i % 3)) + i * 1.9);
                const fh = (10 + _zfxHash(seed + i) * 12) * fl, fw = 3.2 + _zfxHash(seed + i * 2) * 2.4;
                c.fillStyle = _zfxRgba(P.c, 0.7 * a);
                c.beginPath(); c.moveTo(fx - fw, base);
                c.quadraticCurveTo(fx - fw * 0.6 + Math.sin(t * 6 + i) * 1.5, base - fh * 0.8, fx + Math.sin(t * 5 + i) * 1.2, base - fh);
                c.quadraticCurveTo(fx + fw * 0.6, base - fh * 0.5, fx + fw, base); c.closePath(); c.fill();
                c.fillStyle = _zfxRgba(P.hi, 0.6 * a);
                c.beginPath(); c.moveTo(fx - fw * 0.45, base); c.quadraticCurveTo(fx, base - fh * 0.55, fx + fw * 0.45, base); c.closePath(); c.fill();
            }
            c.fillStyle = _zfxRgba(P.hi, 0.85 * a);
            for (let i = 0; i < n; i++) { // tàn lửa bay lên
                const f = (t * (0.6 + _zfxHash(seed + i * 9) * 0.6) + _zfxHash(seed + i * 4)) % 1;
                const ex = rx(i, 7) + Math.sin(t * 3 + i) * 3, ey = y + hh * 0.7 - f * hh * 1.8;
                c.globalAlpha = a * (1 - f);
                c.fillRect(ex, ey, 1.6, 1.6);
            }
            c.globalAlpha = 1;
            c.globalCompositeOperation = 'source-over';
            break;
        }
        case 'acid': case 'acidV': {
            for (let i = 0; i < n; i++) { // bọt sủi: lớn dần rồi vỡ
                const sp = 0.5 + _zfxHash(seed + i * 11) * 0.7;
                const f = (t * sp + _zfxHash(seed + i * 13)) % 1;
                const bx = rx(i, Math.floor(t * sp + _zfxHash(seed + i * 13))), by = ry(i, 3) - f * 4;
                if (f < 0.85) {
                    const br = 1 + f * 4.2;
                    c.fillStyle = _zfxRgba(P.hi, 0.18 * a);
                    c.strokeStyle = _zfxRgba(P.hi, 0.75 * a); c.lineWidth = 1;
                    c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill(); c.stroke();
                    c.fillStyle = _zfxRgba([255, 255, 255], 0.5 * a);
                    c.fillRect(bx - br * 0.45, by - br * 0.45, 1.2, 1.2);
                } else { // vỡ: vòng loé + giọt văng
                    const k = (f - 0.85) / 0.15;
                    c.strokeStyle = _zfxRgba(P.hi, (1 - k) * 0.8 * a); c.lineWidth = 1;
                    c.beginPath(); c.arc(bx, by, 4.6 + k * 4, 0, Math.PI * 2); c.stroke();
                    c.fillStyle = _zfxRgba(P.c, (1 - k) * a);
                    for (let j = 0; j < 3; j++) { const ang = j * 2.1 + i; c.fillRect(bx + Math.cos(ang) * (5 + k * 6), by + Math.sin(ang) * (5 + k * 6) - k * 3, 1.5, 1.5); }
                }
            }
            break;
        }
        case 'ice': {
            c.lineCap = 'round';
            for (let i = 0; i < n; i++) { // tinh thể băng lấp lánh
                const cx = rx(i, 1), cy = ry(i, 2), s = 2.5 + _zfxHash(seed + i * 7) * 3.5;
                const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
                c.strokeStyle = _zfxRgba(P.hi, tw * 0.9 * a); c.lineWidth = 1.2;
                const rot = _zfxHash(seed + i) * Math.PI;
                c.beginPath();
                for (let k = 0; k < 3; k++) {
                    const an = rot + k * Math.PI / 3, dx = Math.cos(an) * s, dy = Math.sin(an) * s;
                    c.moveTo(cx - dx, cy - dy); c.lineTo(cx + dx, cy + dy);
                }
                c.stroke();
                if (tw > 0.92) { c.fillStyle = _zfxRgba([255, 255, 255], a); c.fillRect(cx - 1, cy - 1, 2, 2); }
            }
            // băng giá bám viền: các mảnh tam giác nhỏ
            c.fillStyle = _zfxRgba(P.hi, 0.35 * a);
            const m = Math.max(6, Math.round(n * 1.2));
            for (let i = 0; i < m; i++) {
                const u = (i + 0.5) / m, top = i % 2 === 0;
                const px = x - hw + u * hw * 2, py = top ? y - hh : y + hh, d = top ? 1 : -1, s = 3 + _zfxHash(seed + i * 3) * 4;
                c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px, py + d * s); c.lineTo(px + 3, py); c.closePath(); c.fill();
            }
            break;
        }
        case 'shock': case 'magnet': {
            const step = Math.floor(t * 14);
            c.globalCompositeOperation = 'lighter';
            const arcs = Math.max(2, Math.min(4, Math.round(n / 3)));
            for (let k = 0; k < arcs; k++) {
                const s0 = seed + step * 17 + k * 31;
                const x0 = x + (_zfxHash(s0) * 2 - 1) * hw * 0.85, y0 = y + (_zfxHash(s0 + 1) * 2 - 1) * hh * 0.7;
                const x1 = x + (_zfxHash(s0 + 2) * 2 - 1) * hw * 0.85, y1 = y + (_zfxHash(s0 + 3) * 2 - 1) * hh * 0.7;
                c.strokeStyle = _zfxRgba(k % 2 ? P.hi : [220, 240, 255], 0.9 * a); c.lineWidth = 1.3;
                c.beginPath(); c.moveTo(x0, y0);
                const seg = 5;
                for (let j = 1; j < seg; j++) {
                    const u = j / seg;
                    c.lineTo(x0 + (x1 - x0) * u + (_zfxHash(s0 + j * 5) - 0.5) * 12, y0 + (y1 - y0) * u + (_zfxHash(s0 + j * 7) - 0.5) * 12);
                }
                c.lineTo(x1, y1); c.stroke();
                c.strokeStyle = _zfxRgba(P.c, 0.3 * a); c.lineWidth = 4; c.stroke();
                c.fillStyle = _zfxRgba([255, 255, 255], 0.9 * a);
                c.fillRect(x1 - 1.5, y1 - 1.5, 3, 3);
            }
            c.globalCompositeOperation = 'source-over';
            if (kind === 'magnet') { // vòng từ co dần
                c.strokeStyle = _zfxRgba(P.hi, 0.5 * a); c.lineWidth = 1;
                for (let i = 0; i < 2; i++) {
                    const f = 1 - ((t * 0.8 + i / 2) % 1);
                    c.globalAlpha = (1 - f) * a;
                    _zfxRR(c, x - hw * f, y - hh * f, hw * 2 * f, hh * 2 * f, 6); c.stroke();
                }
                c.globalAlpha = 1;
            }
            break;
        }
        case 'poison': case 'radiation': case 'smoke': case 'mud': {
            for (let i = 0; i < n; i++) { // mây / khói trôi
                const f = (t * 0.25 + _zfxHash(seed + i * 3)) % 1;
                const px = rx(i, 1) + Math.sin(t * 0.7 + i) * 6, py = ry(i, 2) - f * 10;
                const pr = (kind === 'smoke' ? 7 : 5) + _zfxHash(seed + i * 5) * 6;
                c.fillStyle = _zfxRgba(kind === 'mud' ? [70, 45, 25] : P.c, (kind === 'smoke' ? 0.22 : 0.16) * a * Math.sin(f * Math.PI));
                c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
            }
            if (kind === 'poison' || kind === 'radiation') {
                c.fillStyle = _zfxRgba(P.hi, 0.7 * a);
                for (let i = 0; i < n; i++) {
                    const f = (t * 0.7 + _zfxHash(seed + i * 9)) % 1;
                    c.globalAlpha = a * (1 - f);
                    c.beginPath(); c.arc(rx(i, 4), ry(i, 5) - f * hh * 0.8, 1.3 + f, 0, Math.PI * 2); c.fill();
                }
                c.globalAlpha = 1;
            }
            if (kind === 'radiation') { // biểu tượng phóng xạ xoay chậm ở tâm
                const R = Math.min(hw, hh) * 0.42, rot = t * 0.6;
                c.fillStyle = _zfxRgba(P.c, 0.22 * a);
                for (let k = 0; k < 3; k++) {
                    const a0 = rot + k * Math.PI * 2 / 3;
                    c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a0 - 0.5, a0 + 0.5); c.closePath(); c.fill();
                }
                c.fillStyle = _zfxRgba(P.hi, 0.35 * a);
                c.beginPath(); c.arc(x, y, R * 0.18, 0, Math.PI * 2); c.fill();
            }
            break;
        }
        case 'void': case 'silence': case 'root': case 'drain': {
            // hạt xoáy về tâm + vòng phù văn xoay
            for (let i = 0; i < n; i++) {
                const f = (t * 0.5 + _zfxHash(seed + i * 3)) % 1;
                const ang = _zfxHash(seed + i * 7) * Math.PI * 2 + f * 2.4 * (kind === 'drain' ? -1 : 1);
                const d = 1 - f;
                c.fillStyle = _zfxRgba(P.hi, 0.85 * a * Math.min(1, f * 3));
                c.beginPath(); c.arc(x + Math.cos(ang) * hw * 0.9 * d, y + Math.sin(ang) * hh * 0.9 * d, 1.2 + d * 1.2, 0, Math.PI * 2); c.fill();
            }
            c.strokeStyle = _zfxRgba(P.hi, 0.45 * a); c.lineWidth = 1;
            c.setLineDash([3, 6]); c.lineDashOffset = -t * 18;
            c.beginPath(); c.ellipse(x, y, hw * 0.55, hh * 0.55, 0, 0, Math.PI * 2); c.stroke();
            c.setLineDash([]);
            if (kind === 'root') { // dây leo
                c.strokeStyle = _zfxRgba(P.c, 0.6 * a); c.lineWidth = 1.4;
                for (let i = 0; i < 4; i++) {
                    const px = rx(i, 9), py = y + hh * 0.7, h = 6 + 4 * Math.sin(t * 2 + i);
                    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 5, py - h * 0.6, px - 2, py - h - 4); c.stroke();
                }
            }
            break;
        }
        case 'spikes': {
            c.fillStyle = _zfxRgba(P.hi, 0.8 * a);
            for (let i = 0; i < n; i++) {
                const sx = rx(i, 1), sy = ry(i, 2), up = 4 + 2 * Math.sin(t * 4 + i);
                c.beginPath(); c.moveTo(sx - 3, sy + 3); c.lineTo(sx, sy - up); c.lineTo(sx + 3, sy + 3); c.fill();
            }
            break;
        }
    }
}

// Vẽ 1 vùng. opt: { rem (tick còn lại), grow (0..1), seed, dash, mult (hệ số số hạt) }
function drawZoneFx(kind, x, y, hw, hh, opt) {
    if (!(hw > 1) || !(hh > 1) || typeof ctx === 'undefined') return;
    opt = opt || {};
    const P = ZFX_PAL[kind] || ZFX_PAL.fire;
    const t = _zfxNow();
    const rem = typeof opt.rem === 'number' ? opt.rem : 999;
    const fade = Math.max(0, Math.min(1, rem / 30));
    const warn = rem < 60 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 9)) : 1; // sắp hết: viền nháy
    const seed = typeof opt.seed === 'number' ? opt.seed : ((x * 0.37 + y * 1.13) | 0);
    const lowQ = typeof Quality !== 'undefined' && Quality.level === 'low';
    const pm = (typeof Quality !== 'undefined' && Quality.particleMult) ? Quality.particleMult : 1;
    const area = (hw * hh) / 900;
    const n = Math.max(3, Math.min(lowQ ? 6 : 16, Math.round((4 + area * 1.6) * pm * (opt.mult || 1))));
    const rad = Math.min(10, hh * 0.35);
    ctx.save();
    // 1) nền (ảnh đệm)
    const s = _zfxSprite(kind, hw, hh);
    ctx.globalAlpha = fade * (0.9 + 0.1 * Math.sin(t * 2.4 + seed));
    ctx.drawImage(s.cv, x - hw - 2, y - hh - 2, hw * 2 + 4, hh * 2 + 4);
    // 2) viền động: quầng mờ + nét sáng chạy vạch
    ctx.globalAlpha = fade * warn;
    _zfxRR(ctx, x - hw, y - hh, hw * 2, hh * 2, rad);
    ctx.strokeStyle = _zfxRgba(P.c, 0.28); ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = _zfxRgba(P.hi, 0.9); ctx.lineWidth = 1.5;
    ctx.setLineDash(opt.dash || [10, 6]); ctx.lineDashOffset = -t * 22;
    ctx.stroke(); ctx.setLineDash([]);
    // góc sáng
    ctx.strokeStyle = _zfxRgba(P.hi, 1); ctx.lineWidth = 2;
    const cl = Math.min(10, hw * 0.3, hh * 0.4);
    ctx.beginPath();
    ctx.moveTo(x - hw, y - hh + cl); ctx.lineTo(x - hw, y - hh); ctx.lineTo(x - hw + cl, y - hh);
    ctx.moveTo(x + hw - cl, y + hh); ctx.lineTo(x + hw, y + hh); ctx.lineTo(x + hw, y + hh - cl);
    ctx.stroke();
    // 3) hạt
    ctx.globalAlpha = 1;
    _zfxParticles(kind, x, y, hw, hh, t, seed, fade, P, n);
    ctx.restore();
}
// Vùng bán kính r theo khung chung (zoneRectPath: r*ZONE_AX x r*ZONE_AY)
function drawZoneFxR(kind, x, y, r, opt) {
    if (!(r > 0)) return;
    drawZoneFx(kind, x, y, r * ZONE_AX, r * ZONE_AY, opt);
}

// ---- Ghi đè draw() của các vùng dùng chung ----
(function () {
    const over = (Cls, fn) => { if (typeof Cls === 'function') Cls.prototype.draw = fn; };
    if (typeof IceZone !== 'undefined') over(IceZone, function () {
        if (!this.active) return;
        drawZoneFxR('ice', this.x, this.y, this.r, { rem: this.lifeTime });
    });
    if (typeof AcidZone !== 'undefined') over(AcidZone, function () {
        if (!this.active) return;
        drawZoneFxR('acidV', this.x, this.y, this.r, { rem: this.lifeTime, mult: 1.3 });
    });
    if (typeof RadiationZone !== 'undefined') over(RadiationZone, function () {
        if (!this.active) return;
        drawZoneFxR('radiation', this.x, this.y, this.r, { rem: this.lifeTime });
    });
    if (typeof VoidZone !== 'undefined') over(VoidZone, function () {
        if (!this.active) return;
        drawZoneFxR('void', this.x, this.y, this.r, { rem: this.lifeTime });
    });
    if (typeof FireZone !== 'undefined') over(FireZone, function () {
        if (!this.active) return;
        drawZoneFxR('fire', this.x, this.y, this.r, { rem: this.lifeTime, mult: 1.2 });
    });
    if (typeof ThunderZone !== 'undefined') over(ThunderZone, function () {
        if (!this.active) return;
        drawZoneFxR('shock', this.x, this.y, this.r, { rem: this.life });
    });
    if (typeof TzZone !== 'undefined') over(TzZone, function () {
        if (!this.active) return;
        drawZoneFxR(this.kind === 'magnet' ? 'magnet' : 'shock', this.x, this.y, this.r, { rem: this.life });
    });
    if (typeof BodyZone !== 'undefined') over(BodyZone, function () {
        if (!this.active) return;
        const kind = ZFX_PAL[this.kind] ? this.kind : 'fire';
        drawZoneFxR(kind, this.x, this.y, this.r, { rem: this.life });
    });
})();
