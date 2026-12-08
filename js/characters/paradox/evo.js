// ==========================================
// Paradox — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 THỜI KHẮC: nhận đòn chí tử -> tua về trạng thái 5s trước (vị trí, máu), 1 lần/hiệp.
//   Địch trúng đạn bạn nhận NHIỄU LOẠN; đạn bạn bay qua Vết Nứt Thời Gian được nạp nhiễu (+1 tầng nữa khi trúng);
//   mỗi lần tua ngược / về neo gây +2 tầng. NHIỄU LOẠN: mỗi tầng -8% tốc chạy & -7% dame gây ra, tối đa 5 tầng,
//   mỗi tầng tự tan sau 2s. Giữ Dấu Nhân Quả: Dư Âm trúng khắc tối đa 4 Dấu, lần tua/về neo kế tiếp nổ 0.3/Dấu.
// Evo 4 QUY NEO (CD 12s): về Neo ngay; chưa có neo -> đặt neo. Nộ: +10 mỗi lần tua/về neo, +4 mỗi Dư Âm trúng.
// Tuyệt Kỹ THỜI KHÔNG NGHỊCH ĐẢO / MỘT LẦN NỮA:
//   - TỰ kích hoạt khi bạn nhận đòn chí tử và Nộ đầy: kéo ngược cả ván (2 xe: vị trí, máu, đạn; mọi viên đạn trên sân)
//     về 10s trước, hồi ĐẦY máu bạn, rồi Vòng Lặp tái hiện loạt đạn 5s qua của bạn (trần 55% Max HP địch).
//   - MỘT LẦN NỮA: nếu đó là hiệp quyết định (địch chỉ còn 1 hiệp là thắng trận) -> tua lại TOÀN BỘ hiệp
//     (cả 2 xe về đầu hiệp, đầy máu, xoá đạn). Chỉ 1 lần mỗi trận.
//   - Bấm tay: tua vị trí + đạn cả sân về 10s trước, máu bạn = max(hiện tại, 10s trước) (địch giữ máu hiện tại),
//     rồi Vòng Lặp như trên.
// Online: lịch sử / ảnh chụp ván chỉ là dữ liệu thuần, giữ ở PDX_TL (không gắn vào Player -> không gửi mạng),
//   chỉ máy host (EvoSystem.authoritative) ghi & tua.
// ==========================================
const PDX_TL = {};
const PDX_NL_MAX = 5, PDX_NL_TICKS = 120;
function pdxTL(p) { return PDX_TL[p.id] || (PDX_TL[p.id] = { self: [], snaps: [], start: null }); }
function pdxClone(b) {
    const o = Object.assign(Object.create(Object.getPrototypeOf(b) || Object.prototype), b);
    for (const k in o) if (Array.isArray(o[k])) o[k] = o[k].slice();
    o.hitIds = [];
    return o;
}
function pdxSnap() {
    const ps = (q) => ({ x: q.x, y: q.y, hp: q.hp, shield: q.shield || 0, ammo: q.ammo });
    return { p1: ps(p1), p2: ps(p2), b1: p1.bullets.map(pdxClone), b2: p2.bullets.map(pdxClone) };
}
// NHIỄU LOẠN: mảng thời gian còn lại của từng tầng (số thuần, gắn trên địch -> client vẽ được)
function pdxNL(p, e, n) {
    if (!e || e === p || !(e.hp > 0) || !EvoBodyKit.has(p, 3)) return;
    const a = Array.isArray(e.pdxNL) ? e.pdxNL : (e.pdxNL = []);
    for (let i = 0; i < n; i++) {
        if (a.length < PDX_NL_MAX) a.push(PDX_NL_TICKS);
        else { let m = 0; for (let j = 1; j < a.length; j++) if (a[j] < a[m]) m = j; a[m] = PDX_NL_TICKS; }
    }
}
function pdxRestore(snap, p, mode) {
    for (const [q, s, bs] of [[p1, snap.p1, snap.b1], [p2, snap.p2, snap.b2]]) {
        q.x = Math.max(0, Math.min(canvas.width - q.w, s.x)); q.y = s.y; q.kbX = 0;
        if (q === p) q.hp = mode === 'manual' ? Math.min(q.maxHp, Math.max(q.hp, s.hp)) : q.maxHp;
        else if (mode !== 'manual') { q.hp = Math.max(0.1, Math.min(q.maxHp, s.hp)); q.shield = s.shield; }
        if (s.ammo !== undefined) q.ammo = Math.min(q.maxAmmo || s.ammo, s.ammo);
        q.bullets.length = 0;
        for (const b of bs) q.bullets.push(pdxClone(b));
        q.freezeTimer = 0; q.slowTimer = 0; q.bleedTimer = 0; q.burnTimer = 0; q.burnStacks = 0; q.acidBurnTimer = 0;
    }
}
// Vòng Lặp: tái hiện loạt đạn 5s qua (+ bóng 3s khi 2+4), trần 55% Max HP địch
function pdxLoop(p) {
    const K = EvoBodyKit, d = p.evoPilot, e = K.enemy(p);
    const shots = d.shots.map((s) => ({ ...s }));
    if (K.combo(p, '2+4'))
        for (const h of (p.paradoxHistory || []).filter((h) => h.shot).slice(-6))
            shots.push({ x: h.x + p.w / 2, y: p.id === 1 ? h.y : h.y + p.h, w: 5, h: 5, vx: 0, vy: K.dir(p) * C.bulletSpeed, dmg: p.damage * 0.6, age: 0 });
    const total = shots.reduce((a, s) => a + s.dmg, 0), scale = Math.min(1, (e.maxHp * 0.55) / Math.max(0.01, total));
    if (shots.length) K.fx(p, 'pdxLoop', 24, { shots: shots.map((s) => ({ ...s, dmg: s.dmg * scale })) });
    if (K.combo(p, '1+2+3+4')) p.paradoxFireRifts();
    return shots;
}
function pdxUlt(p, mode) {
    const K = EvoBodyKit, d = p.evoPilot, e = K.enemy(p), T = pdxTL(p);
    const from = { x: EvoA.cx(e), y: EvoA.cy(e) };
    const snap = mode === 'round' ? T.start : T.snaps[0];
    if (snap) pdxRestore(snap, p, mode);
    else if (mode !== 'manual') p.hp = p.maxHp;
    T.self.length = 0; T.snaps.length = 0;
    p.invincibleTimer = Math.max(p.invincibleTimer || 0, 60); p.pdxShift = 60;
    let shots = [];
    if (mode === 'round') { d.shots = []; p.pdxEchoQ = []; e.pdxNL = []; }
    else { shots = pdxLoop(p); pdxNL(p, e, 3); }
    K.fx(p, 'pdxRewind', 72, {
        fromX: from.x, fromY: from.y, toX: EvoA.cx(e), toY: EvoA.cy(e), ew: e.w, eh: e.h,
        ghosts: shots.slice(-16).map((sh) => [Math.round(sh.x + (sh.w || 5) / 2), Math.round(sh.y + (sh.h || 5) / 2)]),
    });
    K.fx(p, 'pdxVhs', mode === 'round' ? 110 : 70, { mode: mode === 'round' ? 2 : mode === 'auto' ? 1 : 0, seed: (Math.random() * 999) | 0 });
    addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -24 : p.h + 28), mode === 'round' ? 'MỘT LẦN NỮA!' : mode === 'auto' ? 'THỜI KHÔNG NGHỊCH ĐẢO!' : '◀◀ NGHỊCH ĐẢO', '#f0abfc', mode === 'manual' ? 14 : 18);
    triggerScreenShake(mode === 'round' ? 10 : 6, 16);
    EvoA.sfx('playRevive');
}
// Đòn chí tử: Nộ đầy -> Tuyệt Kỹ tự kích hoạt; không thì Thời Khắc (Evo 3)
function pdxLethal(p) {
    const K = EvoBodyKit, d = p.evoPilot;
    if (!d || !EvoSystem.authoritative() || gameState.phase !== 'playing') return false;
    const cfg = EvoSystem.config(p);
    if (cfg && K.has(p, 4) && (p.rageUnits || 0) >= 10000 && !(p.ultActiveTicks > 0)) {
        const e = K.enemy(p), ws = gameState.winScore || 3, es = e.id === 1 ? gameState.p1Score : gameState.p2Score;
        const once = !p.pdxOnceMore && (es || 0) >= ws - 1 && !!pdxTL(p).start;
        if (once) p.pdxOnceMore = true;
        p.rageUnits = 0; p.rage = 0; p.pdxRageAcc = 0;
        // [NERF] hồi sinh bằng Nộ: lần sau cần nạp GẤP ĐÔI Nộ (x2, x4, x8... cả trận)
        p.pdxRevN = (p.pdxRevN || 0) + 1;
        p.ultActiveTicks = cfg.ultimateTicks || 60; p.ultBannerTicks = 84;
        p.ultBannerName = once ? 'MỘT LẦN NỮA' : (cfg.ultimateName || 'TUYỆT KỸ');
        pdxUlt(p, once ? 'round' : 'auto');
        return true;
    }
    if (K.has(p, 3) && !d.tkUsed) {
        const T = pdxTL(p), s = T.self[0];
        d.tkUsed = 1; d.tkFx = 60;
        const ox = EvoA.cx(p), oy = EvoA.cy(p);
        if (s) { p.x = s[0]; p.y = s[1]; p.hp = Math.max(1, Math.min(p.maxHp, s[2])); }
        else p.hp = Math.max(1, p.maxHp * 0.3);
        if (p.hp > p.maxHp) p.hp = p.maxHp;
        T.self.length = 0;
        p.invincibleTimer = Math.max(p.invincibleTimer || 0, 45); p.pdxShift = 45;
        p.freezeTimer = 0; p.slowTimer = 0; p.bleedTimer = 0; p.burnTimer = 0; p.burnStacks = 0; p.acidBurnTimer = 0;
        if (typeof p.paradoxSpawnRift === 'function') p.paradoxSpawnRift(ox, oy);
        pdxNL(p, K.enemy(p), 2);
        EvoSystem.gain(p, 'rewind', 10);
        K.fx(p, 'pdxVhs', 50, { mode: 0, seed: (Math.random() * 999) | 0 });
        K.fx(p, 'pdxClock', 42, { rev: true });
        addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), 'THỜI KHẮC! ◀◀ 5s', '#c4b5fd', 16);
        EvoA.sfx('playRevive');
        return true;
    }
    return false;
}
EvoBodyKit.register('paradox', {
    balance: {
        '1+2': { damage: 0.75, taken: 1.25 },
        '1+4': { damage: 0.55, taken: 1.5 },
    },
    setup(p) {
        Object.assign(p.evoPilot, { marks: 0, shots: [], tkUsed: 0, tkFx: 0, nlT: -1 });
        PDX_TL[p.id] = null;
        // trận mới (0-0) -> nạp lại "Một Lần Nữa"
        if (!(gameState.p1Score > 0) && !(gameState.p2Score > 0)) { p.pdxOnceMore = false; p.pdxRevN = 0; p.pdxRageAcc = 0; }
        const e = EvoBodyKit.enemy(p);
        if (e) e.pdxNL = [];
    },
    update(p) {
        const d = p.evoPilot, e = EvoBodyKit.enemy(p);
        d.shots = d.shots.filter((s) => ++s.age <= 300);
        if (d.tkFx > 0) d.tkFx--;
        for (const b of p.bullets)
            if (b.pdxEcho && !b.hook) b.hook = 'evo_pdx_echo';
        if (!EvoSystem.authoritative()) return;
        // dòng thời gian (host): 5s của bản thân + ảnh chụp ván mỗi 0.5s trong 10s
        const T = pdxTL(p);
        if (!T.start) T.start = pdxSnap();
        T.self.push([p.x, p.y, p.hp]);
        if (T.self.length > 300) T.self.shift();
        if (d.t % 30 === 0) { T.snaps.push(pdxSnap()); while (T.snaps.length > 21) T.snaps.shift(); }
        // Nhiễu Loạn: mỗi tầng tự tan sau 2s; làm chậm địch
        if (e && Array.isArray(e.pdxNL) && e.pdxNL.length) {
            e.pdxNL = e.pdxNL.map((t) => t - 1).filter((t) => t > 0);
            if (e.pdxNL.length) addStatusSlow(e, 1 - 0.08 * e.pdxNL.length);
        }
        // đạn bay qua Vết Nứt -> nạp nhiễu
        if (EvoBodyKit.has(p, 3) && typeof PdxRift !== 'undefined') {
            const rifts = bodyEffects.filter((r) => r instanceof PdxRift && r.active && r.owner === p);
            if (rifts.length)
                for (const b of p.bullets) {
                    if (b.pdxNLb) continue;
                    const bx = (b.x || 0) + (b.w || 0) / 2, by = (b.y || 0) + (b.h || 0) / 2;
                    if (rifts.some((r) => Math.abs(r.x - bx) < 24 && Math.abs(r.y - by) < 24)) {
                        b.pdxNLb = 1; b.color = '#e879f9';
                        spawnSparkParticles(bx, by, '#e879f9', 3);
                    }
                }
        }
    },
    dealt(p, victim) {
        const d = p.evoPilot;
        if (!d || d.nlT === d.t) return;
        d.nlT = d.t;
        pdxNL(p, victim, 1);
    },
    skill(p) {
        if (groundedBlock(p)) return false;
        if (p.paradoxAnchor) {
            p.paradoxRewind(false);
            EvoBodyKit.fx(p, 'pdxClock', 42, { rev: true });
        } else {
            p.paradoxAnchor = {
                x: p.x,
                y: p.y,
                hp: p.hp,
                ammo: p.ammo,
                timer: 600,
            };
            EvoBodyKit.fx(p, 'pdxClock', 42, { rev: false });
        }
    },
    ultimate(p) {
        if (!EvoSystem.authoritative()) return false;
        pdxUlt(p, 'manual');
    },
    bot(p, e, aligned, inp, t) {
        if (EvoBodyKit.has(p, 3))
            inp.s =
                p.evoPilot.marks >= 2 && p.paradoxCooldown <= 0
                    ? p.paradoxCharge < 14
                    : aligned && t % 20 < 3;
        // bot giữ Nộ đầy để Tuyệt Kỹ tự kích khi dính đòn chí tử
        if ((p.rage || 0) >= 100) inp.k = false;
    },
    botSkill(p) {
        return p.hp < p.maxHp * 0.8 || !p.paradoxAnchor;
    },
});
(function () {
    const h = CharHooks.registry.paradox;
    if (h) {
        const prev = h.beforeLethal;
        h.beforeLethal = function () {
            if (pdxLethal(this)) return true;
            return prev ? prev.apply(this, arguments) : false;
        };
    }
    // Nhiễu Loạn giảm dame địch gây ra; đạn nạp nhiễu (qua Vết Nứt) cộng thêm 1 tầng
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker.owner || attacker);
        if (src && src !== this && Array.isArray(src.pdxNL) && src.pdxNL.length && (this.weapon === 'paradox'))
            amount *= 1 - 0.07 * Math.min(PDX_NL_MAX, src.pdxNL.length);
        const r = td.call(this, amount, attacker, options);
        const b = options && options.gearBullet;
        if (b && b.pdxNLb && src && src.weapon === 'paradox' && src !== this) pdxNL(src, this, 1);
        return r;
    };
})();
BulletHooks.register('evo_pdx_echo', {
    hit(b, p, e) {
        if (!e || e === p) return;
        EvoSystem.gain(p, 'echo', 4);
        if (EvoBodyKit.has(p, 3)) {
            p.evoPilot.marks = Math.min(4, p.evoPilot.marks + 1);
            if (EvoBodyKit.combo(p, '1+3'))
                p.enemyTimeMarks = Math.min(4, (p.enemyTimeMarks || 0) + 1);
            EvoBodyKit.fx(e, 'pdxMark', 26, { n: p.evoPilot.marks });
        }
    },
});
EvoBodyKit.effects.pdxLoop = {
    update(f, p) {
        if (f.life === 1)
            for (const s of f.shots)
                EvoBodyKit.bullet(p, { ...s, evoReplay: true, hitIds: [] });
    },
    draw(f) {
        // các phát đạn cũ hiện lại: ấn tím co về điểm bắn rồi bật ra
        const k = 1 - f.life / f.maxLife;
        ctx.save();
        ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 12;
        for (const s of f.shots) {
            const cx = s.x + (s.w || 5) / 2, cy = s.y + (s.h || 5) / 2, r = 16 - k * 10;
            ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.4 + 0.6 * k;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#c084fc';
            ctx.beginPath(); ctx.moveTo(cx, cy - 5); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx, cy + 5); ctx.lineTo(cx - 4, cy); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
    },
};
(function () {
    const rewind = Player.prototype.paradoxRewind;
    Player.prototype.paradoxRewind = function () {
        const result = rewind.apply(this, arguments);
        if (this.weapon === 'paradox' && this.evoPilot) {
            EvoSystem.gain(this, 'rewind', 10);
            if (EvoBodyKit.has(this, 3) && this.evoPilot.marks > 0) {
                EvoBodyKit.hit(
                    this,
                    EvoBodyKit.enemy(this),
                    this.evoPilot.marks * 0.3,
                );
                this.evoPilot.marks = 0;
            }
        }
        return result;
    };
    const fire = Player.prototype.fireBullet;
    Player.prototype.fireBullet = function () {
        const n = this.bullets.length,
            result = fire.apply(this, arguments);
        if (this.weapon === 'paradox' && this.evoPilot)
            for (const b of this.bullets.slice(n))
                if (!b.evoReplay) {
                    this.evoPilot.shots.push({
                        x: b.x,
                        y: b.y,
                        w: b.w,
                        h: b.h,
                        vx: b.vx,
                        vy: b.vy,
                        dmg: b.dmg,
                        age: 0,
                    });
                    if (this.evoPilot.shots.length > 48)
                        this.evoPilot.shots.shift();
                }
        return result;
    };
})();

// ===== Hình ảnh Evo 3/4 (chỉ vẽ) =====
function pdxEvoHourglass(g, s) {
    g.beginPath(); g.moveTo(-7 * s, -11 * s); g.lineTo(7 * s, -11 * s); g.lineTo(1.2 * s, 0); g.lineTo(7 * s, 11 * s); g.lineTo(-7 * s, 11 * s); g.lineTo(-1.2 * s, 0); g.closePath();
}
EvoFx.theme('paradox', {
    c1: '#a78bfa', c2: '#f0abfc', dark: '#170b30', slogan: 'Thời gian quay ngược · ◀◀ REWIND',
    sfx: [[0, 1046, 'sine', 0.12, 0.09], [90, 784, 'sine', 0.12, 0.09], [180, 523, 'sine', 0.12, 0.09], [270, 392, 'triangle', 0.35, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // đồng hồ cát + mũi tên vòng ngược
            g.lineWidth = 2; pdxEvoHourglass(g, 0.75); g.stroke();
            g.save(); g.globalAlpha *= 0.8; g.beginPath(); g.moveTo(-3.5, 8); g.lineTo(3.5, 8); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore();
            g.beginPath(); g.arc(0, 0, 12, -2.6, 1.6); g.stroke();
            g.beginPath(); g.moveTo(-10.3, -6.2); g.lineTo(-12.5, -1); g.lineTo(-7, -2.5); g.closePath(); g.fill();
        } else { // mỏ neo thời không
            g.lineWidth = 2.3;
            g.beginPath(); g.arc(0, -9, 2.6, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(0, -6.4); g.lineTo(0, 10); g.moveTo(-5, -3); g.lineTo(5, -3); g.stroke();
            g.beginPath(); g.arc(0, 2, 9, 0.25, Math.PI - 0.25); g.stroke();
            g.beginPath(); g.moveTo(-10, 2); g.lineTo(-8, 6); g.lineTo(-6, 2); g.moveTo(10, 2); g.lineTo(8, 6); g.lineTo(6, 2); g.stroke();
        }
    },
});
EvoFx.body('paradox', {
    over(p) {
        const d = p.evoPilot;
        if (!d) return;
        const e = EvoBodyKit.enemy(p), t = Date.now() / 1000;
        // Nhiễu Loạn trên địch: vạch nhiễu tím lệch màu + số tầng
        const nl = e && Array.isArray(e.pdxNL) ? e.pdxNL.length : 0;
        if (nl > 0 && e.hp > 0) {
            const ex = e.x + e.w / 2, ty = e.id === 1 ? e.y + e.h + 8 : e.y - 10;
            ctx.save();
            for (let i = 0; i < nl + 2; i++) {
                const y = e.y + ((i * 13 + t * 90) % e.h), off = Math.sin(t * 40 + i * 3) * 4;
                ctx.globalAlpha = 0.25 + 0.06 * nl; ctx.fillStyle = i % 2 ? 'rgba(240,171,252,.8)' : 'rgba(103,232,249,.7)';
                ctx.fillRect(e.x + off - 3, y, e.w + 6, 2);
            }
            ctx.globalAlpha = 1;
            for (let i = 0; i < PDX_NL_MAX; i++) {
                ctx.fillStyle = i < nl ? '#e879f9' : 'rgba(255,255,255,.18)';
                ctx.fillRect(ex - 15 + i * 6.4, ty, 5, 3);
            }
            ctx.restore();
        }
        // đồng hồ cát ĐẢO CHIỀU trên xe khi tua (Tuyệt Kỹ / Thời Khắc); nhỏ & mờ khi Thời Khắc còn sẵn
        const rev = p.ultActiveTicks > 0 || d.tkFx > 0;
        if (p.hp > 0 && (rev || (EvoBodyKit.has(p, 3) && !d.tkUsed))) {
            const hx = p.x + p.w + 9, hy = p.id === 1 ? p.y - 6 : p.y + p.h + 6, k = rev ? (Date.now() % 700) / 700 : 0;
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(rev ? Math.PI * (1 - EvoFx.ease(Math.min(1, k * 1.6))) : 0);
            ctx.globalAlpha = rev ? 1 : 0.55; ctx.strokeStyle = '#f0abfc'; ctx.fillStyle = 'rgba(240,171,252,.45)'; ctx.lineWidth = 1.5;
            ctx.shadowColor = '#c084fc'; ctx.shadowBlur = rev ? 12 : 4;
            pdxEvoHourglass(ctx, rev ? 0.7 : 0.45); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
        // Dấu Nhân Quả: tối đa 4 ấn kim đồng hồ quay quanh địch
        if (!EvoBodyKit.has(p, 3) || !(d.marks > 0)) return;
        const cx = e.x + e.w / 2, cy = e.y + e.h / 2, R = Math.max(e.w, e.h) * 0.5 + 14;
        ctx.strokeStyle = 'rgba(196,181,253,.35)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        for (let i = 0; i < d.marks; i++) {
            const a = -t * 1.4 + i * Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a);
            ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 10;
            ctx.fillStyle = d.marks >= 4 ? '#f0abfc' : '#a78bfa';
            ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4, 0); ctx.lineTo(0, 6); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -3.5); ctx.moveTo(0, 0); ctx.lineTo(2.5, 0); ctx.stroke();
            ctx.restore();
        }
    },
});
EvoBodyKit.effects.pdxClock = {
    update(f, p) { f.x = p.x + p.w / 2; f.y = p.y + p.h / 2; },
    draw(f) {
        const k = 1 - f.life / f.maxLife, r = 26 + EvoFx.ease(k) * 14, dir = f.rev ? -1 : 1;
        ctx.save(); ctx.translate(f.x, f.y);
        ctx.globalAlpha = Math.min(1, f.life / 12);
        ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
        ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        const h = dir * k * Math.PI * 4 - Math.PI / 2, m = dir * k * Math.PI * 12 - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(h) * r * 0.5, Math.sin(h) * r * 0.5); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(m) * r * 0.8, Math.sin(m) * r * 0.8); ctx.stroke();
        // mũi tên chạy vòng (ngược khi Quy Neo)
        ctx.fillStyle = '#e9d5ff';
        for (let i = 0; i < 3; i++) {
            const a = dir * (k * 5 + i * 2.094);
            ctx.save(); ctx.rotate(a); ctx.translate(r + 7, 0); ctx.rotate(dir * Math.PI / 2);
            ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-3, -4); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    },
};
EvoBodyKit.effects.pdxMark = {
    draw(f) {
        const k = 1 - f.life / f.maxLife;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 2);
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = '#e9d5ff'; ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 12; ctx.lineWidth = 2;
        const r = 10 + k * 22;
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); ctx.stroke();
        ctx.restore();
    },
};
EvoBodyKit.effects.pdxRewind = {
    draw(f) {
        const W = canvas.width, H = canvas.height, k = 1 - f.life / f.maxLife, t = Date.now() / 1000;
        const a = Math.min(1, f.life / 18) * Math.min(1, (f.maxLife - f.life + 2) / 4);
        ctx.save();
        // 1) màn tua ngược kiểu VHS: dải nhiễu tím/xanh lệch màu trôi ngược lên
        ctx.globalAlpha = a * 0.55;
        for (let i = 0; i < 7; i++) {
            const y = ((i * 97 - t * 900) % (H + 40) + H + 40) % (H + 40) - 20, h = 3 + (i * 5) % 9;
            ctx.fillStyle = 'rgba(240,171,252,.45)'; ctx.fillRect(0, y, W, h);
            ctx.fillStyle = 'rgba(103,232,249,.35)'; ctx.fillRect(4, y + h, W, 2);
        }
        ctx.globalAlpha = a * 0.18; ctx.fillStyle = '#a78bfa';
        for (let y = (t * 120) % 4; y < H; y += 4) ctx.fillRect(0, y, W, 1);
        ctx.globalAlpha = a;
        // 2) vệt kéo địch về quá khứ: bóng mờ dọc đường đi
        const dx = f.toX - f.fromX, dy = f.toY - f.fromY;
        if (Math.hypot(dx, dy) > 4) {
            ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = t * 60;
            ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 10;
            ctx.beginPath(); ctx.moveTo(f.fromX, f.fromY); ctx.lineTo(f.toX, f.toY); ctx.stroke(); ctx.setLineDash([]);
            for (let i = 0; i <= 4; i++) {
                const q = i / 4, gx = f.fromX + dx * q, gy = f.fromY + dy * q;
                ctx.globalAlpha = a * (0.15 + 0.5 * q);
                ctx.strokeStyle = i === 4 ? '#ffffff' : '#c4b5fd'; ctx.lineWidth = 2;
                ctx.strokeRect(gx - f.ew / 2 - 3, gy - f.eh / 2 - 3, f.ew + 6, f.eh + 6);
                ctx.fillStyle = 'rgba(167,139,250,.18)'; ctx.fillRect(gx - f.ew / 2, gy - f.eh / 2, f.ew, f.eh);
            }
            ctx.globalAlpha = a;
        }
        // 3) đồng hồ cát lật ngược ở vị trí địch bị kéo về
        ctx.save(); ctx.translate(f.toX + f.ew + 14, f.toY + (f.toY < H / 2 ? 1 : -1) * (f.eh / 2 + 18));
        ctx.rotate(Math.PI * EvoFx.ease(Math.min(1, k * 3)));
        ctx.strokeStyle = '#f0abfc'; ctx.fillStyle = 'rgba(240,171,252,.35)'; ctx.lineWidth = 2; ctx.shadowColor = '#f0abfc'; ctx.shadowBlur = 12;
        pdxEvoHourglass(ctx, 1); ctx.fill(); ctx.stroke();
        ctx.restore();
        // 4) ấn các phát đạn sẽ tái hiện
        ctx.fillStyle = '#e9d5ff'; ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 8;
        for (const [x, y] of f.ghosts || []) {
            ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 12 + x));
            ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    },
};

// Màn tua VHS toàn sân: nhiễu ngang, lệch màu, "◀◀ REWIND" + timecode chạy lùi
EvoBodyKit.effects.pdxVhs = {
    draw(f) {
        const W = canvas.width, H = canvas.height, age = f.maxLife - f.life, a = Math.min(1, f.life / 14) * Math.min(1, (age + 2) / 5);
        ctx.save();
        ctx.globalAlpha = a * 0.22; ctx.fillStyle = '#1e0b3a'; ctx.fillRect(0, 0, W, H);
        // dải nhiễu trắng giật
        for (let i = 0; i < 9; i++) {
            const y = EvoA.R(f.seed + age, i) * H, h = 1 + EvoA.R(f.seed, i + age) * 5;
            ctx.globalAlpha = a * (0.25 + 0.4 * EvoA.R(f.seed + 7, i + age));
            ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.7)' : 'rgba(240,171,252,.8)';
            ctx.fillRect(0, y, W, h);
        }
        // vệt lệch màu đỏ/xanh hai mép
        ctx.globalAlpha = a * 0.25; ctx.fillStyle = '#ff3d7f'; ctx.fillRect(0, 0, 4, H); ctx.fillStyle = '#22d3ee'; ctx.fillRect(W - 4, 0, 4, H);
        // dải tracking cuộn ngược lên
        const ty = H - ((age * 14) % (H + 60));
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = 'rgba(167,139,250,.6)'; ctx.fillRect(0, ty, W, 26);
        // chữ OSD
        ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.shadowColor = '#f0abfc'; ctx.shadowBlur = 8;
        if ((age >> 3) % 2 === 0 || f.mode === 2) ctx.fillText(f.mode === 2 ? '◀◀ MỘT LẦN NỮA' : '◀◀ REWIND', 14, 18);
        const back = f.mode === 2 ? 99 : f.mode === 1 ? 10 : 5, sec = Math.max(0, back - (age / f.maxLife) * back);
        ctx.font = '13px monospace'; ctx.textAlign = 'right';
        ctx.fillText('-00:' + String(Math.floor(sec)).padStart(2, '0') + ':' + String(Math.floor((sec % 1) * 60)).padStart(2, '0'), W - 14, 20);
        ctx.textAlign = 'left'; ctx.fillText('PLAY ◀', 14, H - 30);
        ctx.restore();
    },
};

// [NERF] Nộ sau mỗi lần hồi sinh bằng Nộ: tốc nạp chia 2^n (n = số lần đã hồi sinh bằng Nộ trong trận).
// Phần lẻ tích ở p.pdxRageAcc (trường thuần trên Player -> lưu/khôi phục & đồng bộ được).
window.addEventListener('load', function () { // EvoSystem nạp sau file này
    if (typeof EvoSystem === 'undefined') return;
    const gain = EvoSystem.gain;
    EvoSystem.gain = function (p, kind, amount) {
        const n = p && p.weapon === 'paradox' ? (p.pdxRevN || 0) : 0;
        if (!n || !(amount > 0)) return gain.apply(this, arguments);
        const before = p.rageUnits || 0;
        gain.call(this, p, kind, amount);
        const added = (p.rageUnits || 0) - before;
        if (added <= 0) return;
        const div = Math.pow(2, Math.min(n, 10));
        const acc = (p.pdxRageAcc || 0) + added;
        const keep = Math.floor(acc / div);
        p.pdxRageAcc = acc - keep * div;
        p.rageUnits = before + keep; p.rage = Math.floor(p.rageUnits / 100);
    };
});
