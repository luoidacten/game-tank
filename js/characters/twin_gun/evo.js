// ==========================================
// Hai Nòng (twin_gun) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Khép Nòng: GIỮ 0.4s bật/tắt khép nòng — 2 viên chồng thành 1 viên x2.2 dame (mất kẹp hai bên,
//          không còn Song Trúng). Có Evo 3 thì giữ nút không tự bắn liên tục (nhấp để bắn).
//   Skill Gọng Kìm (CD 8s): 2 viên xoè chéo rồi cắt nhau đúng vị trí địch lúc bắn; trúng cả 2 -> choáng 0.4s.
//   Nộ: +10 mỗi lần cả 2 viên trúng (Song Trúng / Gọng Kìm), +0.5/s.
//   Tuyệt Kỹ SONG LONG 4s: 2 dòng đạn uốn lượn như rồng xanh - rồng hồng quấn nhau, kẹp địch hai phía
//          (trần dame 60% Max HP địch).
// ==========================================
if (FEATURE_EVO34) (function () {
    const HOLD = 24;
    const S = EvoScene, K = EvoBodyKit;
    const CY = '#22d3ee', PK = '#f472b6', GOLD = '#fde047';
    const combo = (p, k) => K.combo(p, k);
    const closed = (p) => p.weapon === 'twin_gun' && p.evoPilot && p.evoPilot.closed && K.has(p, 3);

    // Khép nòng: 1 viên giữa x2.2 (1+3: x2.5)
    const baseFire = tgFire;
    tgFire = function (p) {
        if (!closed(p)) return baseFire.apply(this, arguments);
        const boost = !!p.tgBonus; p.tgBonus = false;
        const mul = combo(p, '1+3') ? 2.5 : 2.2;
        tgSpawn(p, p.x + p.w / 2, { dmg: p.damage * mul + (boost ? 0.3 : 0), boost, tgS: -2, w: 9, h: 15, evoClosed: 1 });
        p.tgShots = (p.tgShots || 0) + 1;
        p.tgRecoil = 7; p.tgFlash = 0;
        p.ammo--; p.lastShot = Date.now(); p.tgGcd = TG_GCD;
        tgSfx('playShoot');
    };

    function pincer(p) {
        const e = K.enemy(p), d = p.evoPilot;
        const tx = e.x + e.w / 2 + Math.max(-30, Math.min(30, (e._vx || 0) * 14)), ty = e.y + e.h / 2;
        const id = ++d.pid;
        for (const side of [-1, 1]) {
            const b = tgSpawn(p, p.x + p.w / 2 + side * 8, { dmg: p.damage, tgS: -3, hook: 'tg_pincer', evoPin: id, evoSide: side, x0: p.x + p.w / 2 + side * 8, y0: p.id === 1 ? p.y - 8 : p.y + p.h + 2, tx, ty, w: 7, h: 12 });
            if (b) b.x = b.x0 - b.w / 2;
        }
        d.pinHits = 0; d.pinId = id;
    }

    K.register('twin_gun', {
        balance: {
            '1+2': { hp: 1.3, damage: 1.25 },
            '1+3': { hp: 1.4, damage: 1.3 },
            '1+4': { hp: 1, damage: 1 },
            '2+3': { hp: 1.4, damage: 1.3 },
            '2+4': { hp: 1.35, damage: 1.25 },
            '3+4': { hp: 1.3, damage: 1.2 },
            '1+2+3+4': { hp: 0.65, damage: 0.65, taken: 1.4 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { closed: 0, hold: 0, pid: 0, pinId: 0, pinHits: 0, ult: 0, ultDealt: 0, drg: 0, ultExtend: 0 });
        },
        update(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.ultExtend > 0 && p.ultActiveTicks > 0) { p.ultActiveTicks += d.ultExtend; d.ultExtend = 0; }
            // Gọng Kìm: quỹ đạo xoè ra rồi khép về điểm hẹn
            for (const b of p.bullets) {
                if (!b.evoPin) continue;
                const span = b.ty - b.y0, u = span ? (b.y + b.h / 2 - b.y0) / span : 1;
                if (u >= 0 && u <= 1.05) {
                    const nx = b.x0 + (b.tx - b.x0) * u + b.evoSide * 80 * Math.sin(Math.PI * Math.min(1, u));
                    b.vx = nx - (b.x + b.w / 2); b.x = nx - b.w / 2;
                } else if (u > 1.05) b.vx = 0;
            }
            // Song Long
            if (d.ult > 0) {
                d.ult--;
                if (d.ult % 4 === 0 && e.hp > 0) {
                    const ph = d.ult * 0.11, dir = K.dir(p), sp = TG_V * 1.15;
                    const aim = ((e.x + e.w / 2) - (p.x + p.w / 2)) / Math.max(1, Math.abs((e.y + e.h / 2) - (p.y + p.h / 2)) / sp);
                    const dmg = d.ultDealt < e.maxHp * 0.6 ? p.damage * 0.32 : 0.02;
                    for (const side of [-1, 1]) {
                        const b = tgSpawn(p, p.x + p.w / 2 + side * 6, { dmg, tgS: -4, hook: 'tg_dragon', evoDrg: side, evoIdx: ++d.drg, w: 6, h: 10 });
                        if (b) { b.vx = aim + side * Math.sin(ph) * 2.1; b.vy = dir * sp; }
                    }
                }
                if (combo(p, '2+4') && e.weapon !== 'juggernaut') {
                    const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
                    if (Math.abs(dx) < 140) e.x = Math.max(0, Math.min(canvas.width - e.w, e.x + Math.sign(dx) * Math.min(0.6, Math.abs(dx))));
                }
            }
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (d.ult > 0) return true;
            if (!K.has(p, 3)) return false;
            if (p.silenceTimer > 0 || p.freezeTimer > 0) { d.hold = 0; return true; }
            if (inp.s) {
                if (d.press && p.tgGcd <= 0 && p.ammo > 0 && !p.tgQ) tgFire(p);
                if (++d.hold === HOLD) {
                    d.closed = d.closed ? 0 : 1;
                    tgTxt(p, d.closed ? 'KHÉP NÒNG ×' + (combo(p, '1+3') ? '2.5' : '2.2') : 'MỞ NÒNG', d.closed ? GOLD : CY, 13);
                    K.fx(p, 'tgClose', 22, { on: d.closed });
                    tgSfx('playClick');
                }
            } else d.hold = 0;
            return true;
        },
        skill(p) {
            if (p.evoPilot.ult > 0) return false;
            pincer(p);
            K.fx(p, 'tgPincerFx', 26, {});
            tgSfx('playShoot');
        },
        ultimate(p) {
            const d = p.evoPilot, life = combo(p, '1+2+3+4') ? 360 : 240;
            d.ult = life; d.ultDealt = 0; d.ultExtend = life - 240;
            K.fx(p, 'tgDragons', life + 30, {});
            triggerScreenShake(5, 14);
        },
        bot(p, e, aligned, inp, t) {
            const d = p.evoPilot;
            if (d.ult > 0) return;
            if (K.has(p, 3)) {
                const want = Math.abs(e._vx || 0) < 1.5; // địch đứng yên -> khép nòng
                if (d.closed !== (want ? 1 : 0) && t % 200 < HOLD + 2) { inp.s = true; return; }
                inp.s = !!(aligned && p.ammo > 0 && p.tgGcd <= 0 && t % 6 === 0);
            }
        },
    });

    // Nộ: Song Trúng
    (function () {
        const h = BulletHooks.registry.twin_gun, hit = h.hit;
        h.hit = function (b, attacker, victim) {
            const r = hit.apply(this, arguments);
            if (attacker && attacker.tgHits && b.tgS > 0 && attacker.tgHits[b.tgS] === 2 && victim && victim !== attacker) EvoSystem.gain(attacker, 'twin', 10);
            return r;
        };
    })();
    BulletHooks.register('tg_pincer', {
        hit(b, attacker, victim) {
            const d = attacker && attacker.evoPilot;
            if (!d || b.evoPin !== d.pinId || !victim || victim === attacker) return;
            if (++d.pinHits === 2) {
                if (victim.weapon !== 'juggernaut') victim.freezeTimer = Math.max(victim.freezeTimer || 0, 24);
                EvoSystem.gain(attacker, 'twin', 10);
                K.fx(attacker, 'tgCross', 26, { x: victim.x + victim.w / 2, y: victim.y + victim.h / 2 });
                addFloatingText(victim.x + victim.w / 2, victim.y + (victim.id === 1 ? -16 : victim.h + 20), 'GỌNG KÌM!', GOLD, 13);
            }
        },
        draw(b) {
            const c = b.evoSide < 0 ? CY : PK, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            S.glow(cx, cy, 14, c, 0.75);
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(b.vy, b.vx || 0.0001) + Math.PI / 2);
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(3.5, 4); ctx.lineTo(-3.5, 4); ctx.closePath(); ctx.fill();
            ctx.restore();
        },
    });
    BulletHooks.register('tg_dragon', {
        hit(b, attacker, victim, dealt) { if (attacker && attacker.evoPilot && victim !== attacker) attacker.evoPilot.ultDealt += (dealt || b.dmg || 0); },
        draw(b) {
            const c = b.evoDrg < 0 ? CY : PK;
            S.glow(b.x + b.w / 2, b.y + b.h / 2, 8, c, 0.6);
        },
    });
    // Viên khép nòng: lõi vàng to
    (function () {
        const h = BulletHooks.registry.twin_gun, draw = h.draw;
        h.draw = function (b) {
            if (!b.evoClosed) return draw ? draw.apply(this, arguments) : undefined;
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
            S.glow(cx, cy, 16, 'rgba(253,224,71,0.9)', 0.8);
            ctx.save(); ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.ellipse(cx, cy, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = CY; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx - 2, cy, 2, 7, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = PK; ctx.beginPath(); ctx.ellipse(cx + 2, cy, 2, 7, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        };
    })();

    // ---------- Hiệu ứng ----------
    K.effects.tgClose = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife;
            const x = p.x + p.w / 2, y = p.id === 1 ? p.y - 4 : p.y + p.h + 4, sp = (f.on ? 1 - a / f.maxLife : a / f.maxLife) * 12;
            S.glow(x - sp, y, 8, CY, env); S.glow(x + sp, y, 8, PK, env);
            S.ring(x, y, 6 + a, f.on ? GOLD : CY, 2, env);
        },
    };
    K.effects.tgPincerFx = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife;
            const x = p.x + p.w / 2, y = p.id === 1 ? p.y : p.y + p.h;
            S.rays(x, y, 6, 30 * env + 10, 2, Math.PI / 2 + 0.6, CY, env, 0.1);
            S.rays(x, y, 6, 30 * env + 10, 2, Math.PI / 2 - 0.6, PK, env, 0.1);
        },
    };
    K.effects.tgCross = {
        draw() { },
        over(f) {
            const a = S.age(f), env = 1 - a / f.maxLife, L = 14 + a * 1.6;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.globalAlpha = env; ctx.strokeStyle = CY;
            ctx.beginPath(); ctx.moveTo(f.x - L, f.y - L); ctx.lineTo(f.x + L, f.y + L); ctx.stroke();
            ctx.strokeStyle = PK;
            ctx.beginPath(); ctx.moveTo(f.x + L, f.y - L); ctx.lineTo(f.x - L, f.y + L); ctx.stroke();
            ctx.restore();
            S.ring(f.x, f.y, 6 + a * 2, GOLD, 2.5, env);
        },
    };
    // Tuyệt Kỹ: vẽ 2 con rồng dọc theo dòng đạn
    function dragonHead(x, y, ang, c, a, s) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
        S.glow(0, 0, 22, c, 0.8);
        ctx.fillStyle = c; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, 0); ctx.quadraticCurveTo(8, -7, -4, -8); ctx.lineTo(-10, -4); ctx.lineTo(-8, 0); ctx.lineTo(-10, 4); ctx.lineTo(-4, 8); ctx.quadraticCurveTo(8, 7, 14, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // sừng
        ctx.beginPath(); ctx.moveTo(-3, -7); ctx.quadraticCurveTo(-12, -14, -18, -10); ctx.moveTo(-3, 7); ctx.quadraticCurveTo(-12, 14, -18, 10); ctx.stroke();
        // râu rồng
        ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(8, -4); ctx.quadraticCurveTo(2, -16 + Math.sin(a * 0.3) * 3, -10, -18); ctx.moveTo(8, 4); ctx.quadraticCurveTo(2, 16 - Math.sin(a * 0.3) * 3, -10, 18); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(4, -3.5, 1.8, 0, Math.PI * 2); ctx.arc(4, 3.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    K.effects.tgDragons = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = S.env(f, 16, 24);
            S.tint('#050816', 0.25 * env);
            S.edgeGlow(f.side, 'rgba(34,211,238,0.45)', env, 90);
            S.edgeGlow(f.side, 'rgba(244,114,182,0.35)', env * (0.5 + 0.5 * Math.sin(a * 0.1)), 60);
            for (const side of [-1, 1]) {
                const c = side < 0 ? CY : PK;
                const pts = p.bullets.filter(b => b.evoDrg === side).sort((u, v) => u.evoIdx - v.evoIdx).map(b => [b.x + b.w / 2, b.y + b.h / 2]);
                if (pts.length < 2) continue;
                ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
                for (const [w, al] of [[14, 0.18], [7, 0.45], [2.5, 0.95]]) {
                    ctx.globalAlpha = al * env; ctx.strokeStyle = al > 0.9 ? '#ffffff' : c; ctx.lineWidth = w;
                    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
                    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
                    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
                    ctx.stroke();
                }
                // vảy rồng
                ctx.fillStyle = c;
                for (let i = 1; i < pts.length; i += 2) { ctx.globalAlpha = env * 0.9; ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], 2.6, 0, Math.PI * 2); ctx.fill(); }
                ctx.restore();
                // đầu rồng ở viên đi đầu (viên sớm nhất còn bay)
                const h = pts[0], n = pts[1];
                dragonHead(h[0], h[1], Math.atan2(h[1] - n[1], h[0] - n[0]), c, a, 1.05);
            }
            if (a < 30) S.text('SONG LONG!', p.x + p.w / 2, p.id === 1 ? p.y - 30 : p.y + p.h + 38, 13, GOLD, Math.min(1, (30 - a) / 8));
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('twin_gun', {
    c1: '#22d3ee', c2: '#ec4899', dark: '#06121c', slogan: 'Rồng xanh rồng hồng — kẹp chặt không lối thoát',
    sfx: [[0, 523, 'triangle', 0.3, 0.08], [0, 659, 'triangle', 0.3, 0.08], [150, 784, 'sine', 0.4, 0.08]],
    icon(g, mode) {
        if (mode === 'ult') { // song long
            g.lineWidth = 3; g.beginPath(); g.moveTo(-10, 11); g.bezierCurveTo(-14, 0, -2, -2, -6, -11); g.stroke();
            g.beginPath(); g.moveTo(10, 11); g.bezierCurveTo(14, 0, 2, -2, 6, -11); g.stroke();
            g.beginPath(); g.arc(-6, -11, 3, 0, Math.PI * 2); g.arc(6, -11, 3, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(0, 3, 2.4, 0, Math.PI * 2); g.fill();
        } else { // gọng kìm
            g.lineWidth = 2.6; g.beginPath(); g.moveTo(-3, 11); g.quadraticCurveTo(-12, -2, -2, -11); g.moveTo(3, 11); g.quadraticCurveTo(12, -2, 2, -11); g.stroke();
            g.beginPath(); g.arc(0, 0, 2.6, 0, Math.PI * 2); g.fill();
        }
    },
});
