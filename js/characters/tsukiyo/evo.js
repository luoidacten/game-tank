// ==========================================
// Tsukiyo (tsukiyo) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LIÊN HOÀN NHẪN THUẬT (buff Đổi Phong Cách): ra chiêu 2 phong cách KHÁC NHAU liên tiếp trong 3s ->
//   NHẪN THUẬT TỔNG HỢP: 3 phi tiêu lửa toả quạt (miễn phí); đủ cả 3 phong cách -> thêm 1 lướt chém Tất Sát
//   miễn phí. Hồi 4s. 1+3 Sắc Bén: chỉ cần 2 phong cách là có cả lướt chém.
// Evo 4 PHI LÔI THẦN (CD 10s): bấm lần 1 ném kunai đánh dấu (trúng địch -> dấu bám theo địch); bấm lần 2 trong
//   4s -> dịch chuyển tới cột của kunai và lướt chém Tất Sát miễn phí. 2+4: kunai trúng +20 Nội Năng.
//   Nộ: +8 mỗi phi tiêu trúng, +12 mỗi Hỏa Cầu trúng, +0.5/s, +6/HP mất.
// Tuyệt Kỹ NGUYỆT ẢNH: trăng bạc ở mép màn, thời gian chậm (địch chậm 60%), Tsukiyo dịch chuyển & lướt Tất Sát
//   5 lần liên tiếp (1234: 7) không tốn Nội Năng, bất tử khi lướt. Lướt trúng địch ≤ 25% -> NGUYỆT TRẢM (kết liễu).
//   Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot / đạn hook 'tsKunai' / EvoPilotFx kind ts*.
// ==========================================
const TS_CHAIN_WIN = 180, TS_COMBO_CD = 240, TS_KUNAI_T = 240;

BulletHooks.register('tsKunai', {
    hit(b, p, e) {
        if (!p || !p.evoPilot || !e || e.hp === undefined) return;
        p.evoPilot.kunai = { x: EvoA.cx(e), on: 1, t: TS_KUNAI_T };
        addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -18 : e.h + 22), '⚡ ĐÁNH DẤU', TS_MOON, 12);
        if (EvoBodyKit.combo(p, '2+4')) tsGain(p, 20);
    },
    edge(b, p) {
        if (!p || !p.evoPilot || p.evoPilot.kunai) return;
        p.evoPilot.kunai = { x: Math.max(16, Math.min(canvas.width - 16, b.x + b.w / 2)), on: 0, t: TS_KUNAI_T };
    },
    draw(b) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2, a = Math.atan2(b.vy, b.vx);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.fillStyle = '#e2e8f0'; ctx.shadowColor = TS_MOON; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-2, -3.5); ctx.lineTo(-2, 3.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#334155'; ctx.fillRect(-9, -1.2, 7, 2.4);
        ctx.strokeStyle = TS_MOON; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-11, 0, 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    },
});

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const ultOn = p => !!(p && p.evoPilot && p.evoPilot.ult);
    // ---------- Liên Hoàn Nhẫn Thuật ----------
    function fusion(p, full) {
        const dir = tsDir(p), cx = EvoA.cx(p), fy = tsFront(p);
        for (let i = -1; i <= 1; i++) {
            const a = i * 0.2, sp = 8;
            spawnBullet(p, { x: cx - 6, y: fy, w: 12, h: 12, vx: Math.sin(a) * sp, vy: dir * Math.cos(a) * sp, dmg: p.damage * 1.2, hook: 'tsukiyo', ts: 'fire', tier: 0, boomK: 0.45, amp: 1 });
        }
        if (full) p.evoPilot.fuseDash = 18;
        K.fx(p, 'tsFuse', 30, { full: full ? 1 : 0 });
        addFloatingText(cx, p.y + (p.id === 1 ? -30 : p.h + 34), full ? 'NHẪN THUẬT TỔNG HỢP!!' : 'NHẪN THUẬT TỔNG HỢP!', TS_FIRE, 13);
        tsSfx('playPowerup');
    }
    const cast = tsCast;
    tsCast = function (p) {
        const nn = p.tsNN, mode = p.tsMode, style = p.tsStyle || 0;
        const r = cast.apply(this, arguments);
        const d = p.evoPilot;
        if (!d || !K.has(p, 3) || (p.tsNN === nn && p.tsMode === mode)) return r;
        const now = d.t;
        d.chain = (d.chain || []).filter(c => now - c.t <= TS_CHAIN_WIN && c.s !== style);
        d.chain.push({ s: style, t: now });
        const n = d.chain.length;
        if (n >= 2 && !(d.fuseCd > 0)) {
            fusion(p, n >= 3 || K.combo(p, '1+3'));
            d.chain = []; d.fuseCd = TS_COMBO_CD;
        }
        return r;
    };
    // Nộ
    const hk = BulletHooks.registry.tsukiyo, hit0 = hk.hit;
    hk.hit = function (b, attacker, victim) {
        const r = hit0.apply(this, arguments);
        if (attacker && attacker.evoPilot && victim && victim.hp !== undefined && victim !== attacker) {
            if (b.ts === 'shu') EvoSystem.gain(attacker, 'shuriken', 8);
            else if (b.ts === 'fire') EvoSystem.gain(attacker, 'fireball', 12);
        }
        return r;
    };
    // Nguyệt Ảnh: lướt nhanh x2.4, trúng địch ≤ 25% -> Nguyệt Trảm
    const ds = tsDashSpeed;
    tsDashSpeed = function (p) { return ds.apply(this, arguments) * (ultOn(p) ? 2.4 : 1); };
    const sw = tsSwordHit;
    tsSwordHit = function (p, e) {
        const r = sw.apply(this, arguments);
        if (ultOn(p) && e && e.hp > 0 && e.hp / e.maxHp <= 0.25) {
            addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -30 : e.h + 34), 'NGUYỆT TRẢM!', TS_MOON, 20);
            EvoA.hit(p, e, 0.01, 0.25);
        }
        return r;
    };
    function blink(p, x) {
        const ox = EvoA.cx(p);
        p.x = Math.max(0, Math.min(canvas.width - p.w, x - p.w / 2));
        K.fx(p, 'tsBlink', 20, { x0: ox, x1: EvoA.cx(p) });
    }

    K.register('tsukiyo', {
        balance: { // docs/evo-pilot/tsukiyo.md
            '1+2': { hp: 0.6, damage: 0.65 },
            '1+4': { hp: 0.5, damage: 0.55 },
            '3+4': { hp: 0.85, damage: 0.85 },
            '1+2+3+4': { hp: 0.25, damage: 0.3, taken: 1.6 },
        },
        setup(p) { Object.assign(p.evoPilot, { chain: [], fuseCd: 0, fuseDash: 0, kunai: null, kunaiOut: 0, ult: null, budget: undefined }); },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.fuseCd > 0) d.fuseCd--;
            if (d.fuseDash > 0 && --d.fuseDash === 0 && p.tsMode === 'idle') tsStartDash(p, 'dash');
            if (d.kunaiOut > 0) d.kunaiOut--;
            if (d.kunai) {
                if (d.kunai.on && e) d.kunai.x = EvoA.cx(e);
                if (--d.kunai.t <= 0) { d.kunai = null; p.skillCd = Math.max(p.skillCd || 0, 480); }
            } else if (d.kunaiOut === 1) p.skillCd = Math.max(p.skillCd || 0, 480); // kunai bay mất
            const u = d.ult;
            if (u) {
                if (e) addStatusSlow(e, 0.4);
                p.invincibleTimer = Math.max(p.invincibleTimer || 0, 2);
                if (u.wait > 0) u.wait--;
                else if (p.tsMode === 'idle') {
                    if (u.left > 0 && e && e.hp > 0) {
                        u.left--; u.wait = 6;
                        blink(p, EvoA.cx(e));
                        tsStartDash(p, 'dash');
                    } else d.ult = null;
                }
            }
        },
        skill(p) {
            const d = p.evoPilot;
            if (p.tsMode !== 'idle') return false;
            if (d.kunai) { // lần 2: dịch chuyển + lướt chém
                blink(p, d.kunai.x);
                d.kunai = null; d.kunaiOut = 0;
                tsStartDash(p, 'dash');
                addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -22 : p.h + 26), '⚡ PHI LÔI THẦN!', TS_MOON, 13);
                return;
            }
            if (d.kunaiOut > 0) return false;
            const dir = tsDir(p);
            spawnBullet(p, { x: EvoA.cx(p) - 5, y: tsFront(p), w: 10, h: 10, vx: 0, vy: dir * 11, dmg: p.damage * 0.5, hook: 'tsKunai' });
            d.kunaiOut = 120;
            tsSfx('playShoot');
            return false; // chưa tiêu hồi chiêu: bấm lần 2 mới tính
        },
        ultimate(p) {
            if (p.tsMode !== 'idle') return false;
            EvoA.budget(p, 0.6);
            const n = K.combo(p, '1+2+3+4') ? 7 : 5;
            p.evoPilot.ult = { left: n, wait: 14 };
            EvoA.cap(p, 360);
            K.fx(p, 'tsMoon', 300, { n });
            triggerScreenShake(3, 8);
        },
        bot(p, e, aligned, inp, t) {},
        botSkill(p, e) { return p.tsMode === 'idle' && (!!p.evoPilot.kunai || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 40); },
    });

    // ---------- Hình ảnh ----------
    K.effects.tsFuse = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, x = EvoA.cx(p), y = EvoA.cy(p);
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            TS_STYLE_C.forEach((c, i) => {
                const a = i / 3 * Math.PI * 2 + k * 6, r = 12 + k * 26;
                ctx.fillStyle = c; ctx.globalAlpha = 1 - k;
                ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 0, Math.PI * 2); ctx.fill();
            });
            EvoA.ring(x, y, 10 + k * 34, f.full ? TS_VIO : TS_FIRE, 2.5, 1 - k, 12);
            ctx.restore();
        },
    };
    K.effects.tsBlink = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, y = EvoA.cy(p);
            ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = TS_MOON; ctx.lineWidth = 3; EvoA.glow(TS_MOON, 12);
            ctx.beginPath(); ctx.moveTo(f.x0, y); ctx.lineTo(f.x1, y); ctx.stroke();
            ctx.restore();
            EvoA.ring(f.x0, y, 6 + k * 18, TS_MOON, 2, 1 - k, 8);
        },
    };
    K.effects.tsMoon = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, u = p.evoPilot && p.evoPilot.ult;
            const a = EvoA.cine(age, f.maxLife, 14, 20) * (u || age < 30 ? 1 : Math.max(0, f.life / 20));
            if (a <= 0.01) return;
            const W = canvas.width, H = canvas.height, my = p.id === 1 ? H - 60 : 60, mx = 70;
            ctx.save();
            ctx.fillStyle = `rgba(10,14,40,${0.42 * a})`; ctx.fillRect(0, 0, W, H);
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(mx, my, 110, '224,231,255', 0.4 * a);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = a; ctx.fillStyle = '#eef2ff';
            ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(148,163,184,0.35)';
            ctx.beginPath(); ctx.arc(mx - 10, my - 6, 7, 0, Math.PI * 2); ctx.arc(mx + 9, my + 9, 5, 0, Math.PI * 2); ctx.fill();
            // chữ 月 bạc
            ctx.font = 'bold 72px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = `rgba(224,231,255,${0.22 * a})`; ctx.fillText('月', W / 2, H / 2);
            // đếm lướt còn lại
            const left = u ? u.left : 0;
            for (let i = 0; i < f.n; i++) {
                ctx.fillStyle = i < left ? TS_MOON : 'rgba(224,231,255,0.25)';
                ctx.beginPath(); ctx.arc(mx - (f.n - 1) * 6 + i * 12, my + (p.id === 1 ? -48 : 48), 4, 0, Math.PI * 2); ctx.fill();
            }
            EvoScene.text('NGUYỆT ẢNH', mx + 100, my, 13, TS_MOON, a);
            ctx.restore();
        },
    };
    EvoFx.body('tsukiyo', {
        over(p) {
            const d = p.evoPilot;
            if (!d) return;
            if (d.kunai) { // dấu kunai
                const e = K.enemy(p), y = d.kunai.on && e ? EvoA.cy(e) : (p.id === 1 ? 20 : canvas.height - 20);
                EvoA.ring(d.kunai.x, y, 14 + 3 * Math.sin(d.t * 0.3), TS_MOON, 2, 0.9, 10);
                EvoScene.text('⚡', d.kunai.x, y, 12, TS_MOON, 1);
            }
            if (K.has(p, 3) && d.chain && d.chain.length && !(d.fuseCd > 0)) {
                d.chain.forEach((c, i) => { ctx.fillStyle = TS_STYLE_C[c.s]; ctx.beginPath(); ctx.arc(EvoA.cx(p) - 6 + i * 12, p.id === 1 ? p.y + p.h + 8 : p.y - 8, 3, 0, Math.PI * 2); ctx.fill(); });
            }
        },
    });
})();

EvoFx.theme('tsukiyo', {
    c1: '#e0e7ff', c2: '#c084fc', dark: '#060816', slogan: 'Dưới trăng — một bóng, năm nhát chém',
    sfx: [[0, 1760, 'triangle', 0.06, 0.06], [70, 2349, 'triangle', 0.06, 0.06], [140, 2637, 'triangle', 0.1, 0.06], [300, 165, 'sine', 0.5, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // trăng khuyết + vệt chém
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
            g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(5, -3, 9, 0, Math.PI * 2); g.fill(); g.restore();
            g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 12); g.lineTo(12, -12); g.stroke();
        } else { // kunai + tia sét
            g.save(); g.rotate(-0.8); g.beginPath(); g.moveTo(0, -13); g.lineTo(4, -2); g.lineTo(-4, -2); g.closePath(); g.fill(); g.fillRect(-1.2, -2, 2.4, 9); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 10, 2.5, 0, Math.PI * 2); g.stroke(); g.restore();
            g.lineWidth = 1.8; g.beginPath(); g.moveTo(7, -10); g.lineTo(4, -3); g.lineTo(9, -3); g.lineTo(6, 4); g.stroke();
        }
    },
});
