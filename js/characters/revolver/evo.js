// ==========================================
// Cao Bồi (revolver) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Xoay Ổ: NHẤP ĐÚP -> xoay ổ, viên kế tiếp nhảy thẳng tới viên thứ 6 (đạn đồng), bỏ các viên giữa.
//   Skill Nạp Một Tay (CD 9s): nạp đầy ổ ngay; viên đầu của ổ mới cũng là đạn đồng.
//   Nộ: +5 mỗi viên trúng, +15 mỗi lần trúng 6/6. Điều kiện tung: ổ đang đầy 6 viên.
//   Tuyệt Kỹ GIỜ NGỌ: thời gian chậm 1.5s (địch & đạn địch chậm), 6 hồng tâm khắc lên địch,
//          rồi 6 phát đạn đồng tự trúng (trần 60% Max HP địch); sau phát 6 địch ≤ 35% -> kết liễu.
//          Tiêu cả ổ (2+4 Rút Súng: hồi đầy ổ).
// ==========================================
if (FEATURE_EVO34) (function () {
    const DTAP = 16, MARK_T = 90;
    const S = EvoScene, K = EvoBodyKit;
    const GOLD = '#ffcc4d', COPPER = '#ff7a2f', SUN = '#ef4444', SEPIA = '#3b2410';
    const combo = (p, k) => K.combo(p, k);

    // Viên đầu sau Nạp Một Tay / viên nhảy sau Xoay Ổ: ép thành đạn đồng
    const baseFire = revFireRound;
    revFireRound = function (p, opts = {}) {
        const d = p.evoPilot;
        if (p.weapon === 'revolver' && d && d.firstCopper && !opts.twin && !opts.fan) {
            d.firstCopper = 0;
            const ammo = p.ammo, n0 = p.bullets.length;
            p.ammo = 1; // revChamber() = 6 -> đạn đồng
            try { baseFire.call(this, p, opts); } finally { p.ammo = ammo; }
            for (let i = n0; i < p.bullets.length; i++) p.bullets[i].revChamber = 6;
            return;
        }
        const n0 = p.bullets.length;
        const r = baseFire.apply(this, arguments);
        if (p.weapon === 'revolver' && d && d.jack) {
            for (let i = n0; i < p.bullets.length; i++) if (p.bullets[i].revCopper) { p.bullets[i].evoJack = 1; d.jack = 0; }
        }
        return r;
    };
    const baseHit = revOnHit;
    revOnHit = function (b, owner, victim) {
        const counted = b.revCounted;
        const r = baseHit.apply(this, arguments);
        if (owner && owner.weapon === 'revolver' && owner.evoPilot && victim && !counted) {
            EvoSystem.gain(owner, 'hit', 5);
            if (!b.revFan && b.revCyl === owner.revCylId && owner.revCylHits === 6) EvoSystem.gain(owner, 'six', 15);
            if (b.evoJack && combo(owner, '1+3')) {
                const hx = b.x + b.w / 2, hy = b.y + b.h / 2;
                explosions.push(new Explosion(hx, hy, 95, 'rgba(255, 170, 60,', 0.6, owner));
                if (victim.weapon !== 'juggernaut') victim.freezeTimer = Math.max(victim.freezeTimer || 0, 36);
                addFloatingText(victim.x + victim.w / 2, victim.y - 24, 'ĐỘC ĐẮC! 🎰', GOLD, 15);
                triggerScreenShake(8, 12);
            }
        }
        return r;
    };

    K.register('revolver', {
        balance: {
            '1+2': { damage: 0.45, taken: 1.55 },
            '1+3': { hp: 1.3, damage: 1.3 },
            '1+4': { damage: 0.65, taken: 1.3 },
            '2+3': { damage: 0.9 },
            '2+4': { damage: 0.9 },
            '3+4': { damage: 0.85 },
            '1+2+3+4': { hp: 0.5, damage: 0.4, taken: 1.8 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { lastRel: -99, firstCopper: 0, jack: 0, noon: 0 });
        },
        update(p) { },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (d.noon > 0) { p.revPrevS = !!inp.s; p.revHold = 0; return true; }
            if (!K.has(p, 3) || !d.release) return false;
            const tap = p.revHold < REV_HOLD_TICKS;
            if (tap && d.t - d.lastRel <= DTAP && p.ammo >= 2 && !p.revFanPhase && !p.revReloading) {
                p.ammo = 1; p.revLastAmmo = 1; p.revSpinT = 24; p.revCd = 6;
                d.lastRel = -99; d.jack = 1;
                K.fx(p, 'revSpin', 28, {});
                addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? -22 : p.h + 26), 'XOAY Ổ → VIÊN 6!', COPPER, 13);
                revSfx('reload');
                p.revHold = 0; p.revPrevS = false;
                return true;
            }
            if (tap) d.lastRel = d.t;
            return false;
        },
        skill(p) {
            if (p.revFanPhase || p.evoPilot.noon > 0) return false;
            if (p.ammo >= REV_CYL && !p.revReloading) return false;
            revInstantRefill(p, 'NẠP MỘT TAY! 🤠');
            p.evoPilot.firstCopper = 1;
            K.fx(p, 'revSpin', 28, { gold: 1 });
        },
        ultimateReady(p) { return p.ammo >= REV_CYL && !p.revReloading && !p.revFanPhase; },
        ultimate(p) {
            const e = K.enemy(p), d = p.evoPilot;
            const n = combo(p, '1+2+3+4') ? 12 : 6;
            d.noon = MARK_T + n * 6 + 20;
            K.fx(p, 'revNoon', d.noon + 24, { n, shot: 0, dealt: 0, done: 0, exec: combo(p, '1+2+3+4') ? 0.4 : 0.35, ex: e.x + e.w / 2, ey: e.y + e.h / 2 });
            if (soundSystem && !soundSystem.muted && soundSystem.playTone) { soundSystem.playTone(523, 'sine', 0.5, 0.15); soundSystem.playTone(392, 'sine', 0.7, 0.12); }
        },
        bot(p, e, aligned, inp, t) {
            if (!K.has(p, 3)) return;
            const d = p.evoPilot;
            // địch đứng thẳng hàng và ổ còn nhiều viên: nhấp đúp xoay ổ lấy ngay đạn đồng
            if (aligned && p.ammo >= 4 && !p.revFanPhase && t % 120 < 8) inp.s = (t % 120) % 4 < 1;
            void d;
        },
        botSkill(p) { return p.ammo <= 2 || p.revReloading; },
    });

    // ---------- Hiệu ứng ----------
    K.effects.revSpin = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife;
            const x = p.x + p.w / 2, y = p.y + p.h / 2, rot = a * 0.5 * env;
            ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = env;
            ctx.strokeStyle = f.gold ? GOLD : COPPER; ctx.lineWidth = 2; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(0, 0, p.w * 0.85, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < 6; i++) {
                const t = i / 6 * Math.PI * 2;
                ctx.fillStyle = i === 0 ? COPPER : (f.gold ? GOLD : '#fde68a');
                ctx.beginPath(); ctx.arc(Math.cos(t) * p.w * 0.85, Math.sin(t) * p.w * 0.85, i === 0 ? 4 : 2.6, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        },
    };
    // Tuyệt Kỹ: GIỜ NGỌ
    K.effects.revNoon = {
        update(f, p) {
            const e = K.enemy(p), a = S.age(f), d = p.evoPilot;
            if (d.noon > 0) d.noon--;
            if (e.hp > 0) { f.ex = e.x + e.w / 2; f.ey = e.y + e.h / 2; }
            // thời gian chậm: địch và đạn địch
            if (a < MARK_T + 6) {
                addStatusSlow(e, e.weapon === 'juggernaut' ? 0.5 : 0.15);
                for (const b of e.bullets) { b.x -= b.vx * 0.75; b.y -= b.vy * 0.75; }
            }
            // 6 phát đồng tự trúng sau khi khắc hồng tâm
            const k = a - MARK_T;
            if (k >= 0 && k % 6 === 0 && f.shot < f.n && !f.done) {
                f.shot++;
                const per = (p.damage + (p.dmgBuff || 0)) * 2.7 / f.n;
                const v = S.spend(p, 'noonDealt', per, e);
                const m = revMuzzle(p);
                revFx(p, { k: 'flash', x: m.x, y: m.y, dir: K.dir(p), life: 8, max: 8, copper: true, ang: Math.atan2(f.ey - m.y, f.ex - m.x) });
                p.revKick = 6;
                K.fx(p, 'revTracer', 10, { sx: m.x, sy: m.y, x: f.ex + (S.R(f.shot) - 0.5) * 12, y: f.ey + (S.R(f.shot * 3) - 0.5) * 12 });
                if (e.hp > 0 && v > 0) e.takeDamage(v, p, { unavoidable: true, bypassShield: true, isPiercing: true });
                spawnSparkParticles(f.ex, f.ey, COPPER, 6);
                triggerScreenShake(3, 5);
                revSfx('copper');
                if (f.shot === f.n) {
                    f.done = 1; p.evoPilot.noonDealt = 0;
                    if (e.hp > 0 && e.hp / e.maxHp <= f.exec + gearExecBonus(p) && !gearAmuletSave(e, p)) {
                        addFloatingText(f.ex, f.ey + (e.id === 1 ? -26 : 30), 'GIỜ NGỌ ĐIỂM!', SUN, 17);
                        e.takeDamage(e.hp + (e.shield || 0) + 10, p, { unavoidable: true, bypassShield: true, ignoreInvincible: true });
                    }
                    // tiêu cả ổ; 2+4 Rút Súng hồi đầy ổ
                    if (combo(p, '2+4')) revInstantRefill(p, 'RÚT SÚNG! NẠP ĐẦY 🤠');
                    else { p.ammo = 0; p.revLastAmmo = 0; }
                }
            }
        },
        draw() { },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 14, 24), W = canvas.width, H = canvas.height;
            const slow = a < MARK_T + 6 ? 1 : Math.max(0, 1 - (a - MARK_T - 6) / 20);
            // nhuộm nâu cổ điển (thời gian chậm)
            S.tint('#b45309', 0.26 * env * (0.5 + 0.5 * slow));
            S.tint(SEPIA, 0.22 * env * (0.5 + 0.5 * slow));
            S.vignette('rgba(30,15,5,0.95)', 0.7 * env);
            S.letterbox(env * slow, 22);
            // mặt trời đỏ ở mép người tung
            const sy = p.id === 1 ? H + 40 : -40;
            S.glow(W * 0.78, sy, 170, 'rgba(239,68,68,0.85)', env * 0.8);
            ctx.save(); ctx.globalAlpha = env; ctx.fillStyle = '#fca5a5';
            ctx.beginPath(); ctx.arc(W * 0.78, sy, 78, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            // bụi cỏ lăn ngang giữa sân
            const tx = ((a * 2.2) % (W + 80)) - 40, ty = H / 2 + Math.abs(Math.sin(a * 0.12)) * -14;
            ctx.save(); ctx.globalAlpha = env * 0.8; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1.2;
            ctx.translate(tx, ty); ctx.rotate(a * 0.15);
            for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 11, 4 + i, i * 0.45, 0, Math.PI * 2); ctx.stroke(); }
            ctx.restore();
            // hồng tâm khắc dần lên địch
            const marks = Math.min(f.n, Math.floor(a / (MARK_T / f.n)) + 1);
            for (let i = 0; i < f.n; i++) {
                const fired = i < f.shot;
                if (i >= marks) break;
                const ang = i / f.n * Math.PI * 2 + a * 0.02, rr = 20 + (f.n > 6 ? (i % 2) * 8 : 0);
                const mx = f.ex + Math.cos(ang) * rr, my = f.ey + Math.sin(ang) * rr;
                const pop = Math.min(1, (a - i * (MARK_T / f.n)) / 8);
                ctx.save(); ctx.translate(mx, my); ctx.scale(2 - pop, 2 - pop);
                ctx.globalAlpha = env * (fired ? 0.35 : 1);
                ctx.strokeStyle = fired ? '#fde68a' : SUN; ctx.lineWidth = 2; ctx.shadowColor = SUN; ctx.shadowBlur = 8;
                ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.moveTo(-12, 0); ctx.lineTo(-4, 0); ctx.moveTo(4, 0); ctx.lineTo(12, 0); ctx.moveTo(0, -12); ctx.lineTo(0, -4); ctx.moveTo(0, 4); ctx.lineTo(0, 12); ctx.stroke();
                ctx.restore();
            }
            if (a < MARK_T) S.text(a < 30 ? 'GIỜ NGỌ…' : `${marks}/${f.n}`, f.ex, e.id === 2 ? e.y + e.h + 34 : e.y - 24, 12, '#fde68a', env);
            else if (f.done) S.text('BANG!', f.ex, e.id === 2 ? e.y + e.h + 38 : e.y - 28, 18, GOLD, env);
        },
    };
    K.effects.revTracer = {
        draw() { },
        over(f) {
            const env = 1 - S.age(f) / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            for (const [w, c] of [[7, 'rgba(255,122,47,0.35)'], [3, 'rgba(255,204,77,0.9)'], [1.2, '#ffffff']]) {
                ctx.globalAlpha = env; ctx.strokeStyle = c; ctx.lineWidth = w;
                ctx.beginPath(); ctx.moveTo(f.sx, f.sy); ctx.lineTo(f.x, f.y); ctx.stroke();
            }
            ctx.restore();
            S.glow(f.x, f.y, 18, 'rgba(255,204,77,0.95)', env);
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('revolver', {
    c1: '#d97706', c2: '#dc2626', dark: '#1c0f04', slogan: 'Mười hai giờ trưa — sáu viên là đủ',
    sfx: [[0, 1046, 'sine', 0.5, 0.06], [500, 784, 'sine', 0.6, 0.06], [900, 90, 'sawtooth', 0.3, 0.2]],
    icon(g, mode) {
        if (mode === 'ult') { // đồng hồ chỉ 12 giờ
            g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.stroke();
            g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -8); g.stroke();
            g.beginPath(); g.arc(0, 0, 2, 0, Math.PI * 2); g.fill();
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(Math.cos(a) * 9 - 0.8, Math.sin(a) * 9 - 0.8, 1.6, 1.6); }
        } else { // ổ quay sáu viên
            g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
            g.save(); g.fillStyle = '#1c0f04'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * 6, Math.sin(a) * 6, 2.4, 0, Math.PI * 2); g.fill(); }
            g.beginPath(); g.arc(0, 0, 1.6, 0, Math.PI * 2); g.fill(); g.restore();
        }
    },
});
