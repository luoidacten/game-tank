// ==========================================
// Batter (batter) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 CÚ VUNG NGƯỢC: trong 0.4s sau khi Vung Gậy kết thúc, NHẤP Bắn -> vung ngược chiều lần 2 (không tốn
//   hồi chiêu, vẫn Home Run được). 1+3: cú vung ngược quét rộng hơn 40%.
// Evo 4 BÓNG XOÁY (CD 9s): ném ngay 1 curveball bẻ cong về phía địch, 1.2 dame, xuyên khiên. 2+4: 2 bóng.
//   Nộ: +9 mỗi Home Run (+ thời gian, + sát thương nhận).
// Tuyệt Kỹ HOME RUN DERBY 4s: đèn sân vận động bật, khán đài reo ở mép màn; gậy vung liên tục không hồi chiêu,
//   mọi đạn đập trúng hoá BÓNG LỬA lao về địch; hết giờ mọi đạn địch trên sân bị dội về địch.
//   Kết liễu: Bóng Lửa trúng địch ≤ 20% -> "OUT!". Trần 60% Max HP địch. 1234: 6s.
// Trạng thái thuần trên p.evoPilot / đạn; hiệu ứng EvoPilotFx kind bt*.
// ==========================================
const BT_REV_WIN = 24;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function curveBall(p, off) {
        const b = btBall(p, { dmg: 1.2, btCurve: 1, btFire: true, w: 10, h: 10, x: p.x + p.w / 2 - 5 + off });
        if (b) b.vx = off * 0.08;
        return b;
    }
    // Home Run -> Nộ; trong Derby: đạn phản hoá Bóng Lửa đuổi địch
    const hr = btHomeRun;
    btHomeRun = function (p, b, e) {
        const n = p.bullets.length;
        const r = hr.apply(this, arguments);
        if (p.evoPilot) {
            EvoSystem.gain(p, 'homerun', 9);
            if (p.evoPilot.ult > 0) for (const c of p.bullets.slice(n)) { c.btUltFire = 1; c.btCurve = 1; c.isPiercing = true; c.tint = '#fb923c'; }
        }
        return r;
    };
    // 1+3: cú vung ngược rộng hơn
    const half = btHalf;
    btHalf = function (p) { return half(p) * (p.evoPilot && p.evoPilot.rev > 0 && K.combo(p, '1+3') ? 1.4 : 1); };

    function steer(p) {
        const e = K.enemy(p);
        if (!e) return;
        for (const b of p.bullets) {
            if (!b.btCurve) continue;
            const dx = EvoA.cx(e) - (b.x + b.w / 2), dy = (EvoA.cy(e) - b.y) * K.dir(p);
            if (dy < 0 && !b.btUltFire) continue; // đã qua địch
            const left = Math.max(4, Math.abs(EvoA.cy(e) - b.y) / Math.max(1, Math.abs(b.vy || 1))); // số tick còn lại tới làn địch
            const want = Math.max(-5, Math.min(5, dx / left));
            b.vx = (b.vx || 0) + Math.max(-0.14, Math.min(0.14, want - (b.vx || 0)));
            if (b.btUltFire) { // bóng lửa phản: lao thẳng về địch
                const L = Math.hypot(dx, EvoA.cy(e) - b.y) || 1, sp = Math.max(7, Math.hypot(b.vx, b.vy));
                b.vx = dx / L * sp; b.vy = (EvoA.cy(e) - b.y) / L * sp;
            }
        }
    }
    function derbyEnd(p) {
        const e = K.enemy(p);
        if (!e || !e.bullets) return;
        let n = 0;
        for (let i = e.bullets.length - 1; i >= 0 && n < 12; i--) {
            const b = e.bullets[i];
            if (!b || !rfCanReflect(b)) continue;
            e.bullets.splice(i, 1);
            const c = reflectBulletClone(b, p, { from: e, speedMult: 1.6, tint: '#fb923c' });
            c.btUltFire = 1; c.btCurve = 1; n++;
        }
        if (n) addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -26 : p.h + 30), `DỘI ${n} BÓNG!`, BT_ORG, 14);
    }

    K.register('batter', {
        balance: { // docs/evo-pilot/batter.md
            '1+4': { hp: 0.75 },
            '3+4': { hp: 0.5, damage: 0.8 },
            '1+2+3+4': { hp: 0.25, damage: 0.4, taken: 1.6 },
        },
        setup(p) { Object.assign(p.evoPilot, { rev: 0, revWin: 0, ult: 0, budget: undefined }); },
        update(p) {
            const d = p.evoPilot;
            if (d.revWin > 0) d.revWin--;
            if (d.rev > 0) d.rev--;
            if (K.has(p, 3) && p.btSwing === 1 && !(d.ult > 0)) d.revWin = BT_REV_WIN + 1; // vừa vung xong
            if (d.ult > 0) {
                d.ult--;
                p.btCd = 0;
                if (p.btSwing <= 1) { p.btSwing = BT_SWING; p.btCdMax = BT_CD; }
                p.btHit = 0; // vung liên tục: mỗi tick quét lại
                if (d.ult === 0) { derbyEnd(p); p.btSwing = 0; }
            }
            steer(p);
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (d.ult > 0) { // Derby: nhấp vẫn ném bóng lửa
                if (d.press && p.ammo > 0) { const b = curveBall(p, 0); if (b) { b.btUltFire = 0; } p.ammo--; }
                return true;
            }
            if (K.has(p, 3) && d.revWin > 0 && d.press && p.btSwing <= 0 && !(p.silenceTimer > 0)) {
                d.revWin = 0; d.rev = BT_SWING;
                p.btSwing = BT_SWING; p.btHit = 0; // không đụng hồi chiêu
                p.btUsed = true; p.btHold = 0;
                K.fx(p, 'btRev', BT_SWING, {});
                btTxt(p, 'VUNG NGƯỢC!', BT_GOLD, 12);
                btSfx('playClick');
                return true;
            }
            return false;
        },
        skill(p) {
            curveBall(p, 0);
            if (K.combo(p, '2+4')) curveBall(p, p.id === 1 ? 10 : -10);
            K.fx(p, 'btCurveCast', 24, {});
            btTxt(p, 'BÓNG XOÁY!', BT_ORG, 13);
            btSfx('playShoot');
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = K.combo(p, '1+2+3+4') ? 360 : 240;
            EvoA.cap(p, d.ult + 90);
            K.fx(p, 'btDerby', d.ult + 20, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(4, 8);
        },
        dealt(p, e) {
            const d = p.evoPilot;
            if (d.fireHit) {
                d.fireHit = 0;
                if (e.hp > 0 && e.hp / e.maxHp <= 0.2) {
                    addFloatingText(EvoA.cx(e), e.y + (e.id === 1 ? -26 : e.h + 30), 'OUT!', BT_RED, 22);
                    EvoA.hit(p, e, 0.01, 0.2);
                }
            }
        },
        bot(p, e, aligned, inp) {
            const d = p.evoPilot;
            if (K.has(p, 3) && d.revWin > 0) inp.s = (e.bullets || []).some(b => Math.hypot((b.x || 0) - EvoA.cx(p), (b.y || 0) - EvoA.cy(p)) < 120);
        },
        botSkill(p, e) { return true; },
    });
    // Bóng xoáy xuyên khiên; Bóng Lửa trúng -> cờ kết liễu
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.btCurve && attacker && attacker.weapon === 'batter' && attacker.evoPilot && attacker !== this) {
            if (b.btUltFire) attacker.evoPilot.fireHit = 1;
            if (!b.btUltFire) options = { ...options, bypassShield: true };
        }
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh ----------
    EvoBodyKit.effects.btRev = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife, dir = K.dir(p);
            const cx = EvoA.cx(p), cy = EvoA.cy(p), R = btReach(p), a0 = dir < 0 ? -Math.PI / 2 : Math.PI / 2, hf = btHalf(p);
            // quét ngược chiều: từ phải sang trái (đối xứng vung thường)
            const a = a0 + hf - k * 2 * hf;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(147,197,253,${0.8 * (1 - k * 0.6)})`; ctx.lineWidth = 10; EvoA.glow('#60a5fa', 16);
            ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, Math.min(a, a0 + hf), Math.max(a, a0 + hf)); ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
            ctx.restore();
        },
    };
    EvoBodyKit.effects.btCurveCast = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 3; i++) EvoA.ring(EvoA.cx(p), EvoA.muzzle(p), 8 + k * (24 + i * 10), i % 2 ? BT_ORG : BT_GOLD, 2, 1 - k, 10);
            ctx.restore();
        },
    };
    // Home Run Derby: đèn sân vận động + khán đài ở mép phía người tung
    EvoBodyKit.effects.btDerby = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 16, 24);
            const W = canvas.width, H = canvas.height, edgeY = p.id === 1 ? H : 0, inward = p.id === 1 ? -1 : 1;
            ctx.save();
            EvoA.dim(0.45 * a, '6,10,24');
            // 2 cột đèn chiếu chéo vào sân
            ctx.globalCompositeOperation = 'lighter';
            for (const sx of [10, W - 10]) {
                const tx = EvoA.cx(p) + (sx < W / 2 ? 30 : -30), ty = EvoA.cy(p) + inward * 160;
                const g = ctx.createLinearGradient(sx, edgeY, tx, ty);
                g.addColorStop(0, `rgba(255,250,220,${0.5 * a})`); g.addColorStop(1, 'rgba(255,250,220,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(sx, edgeY); ctx.lineTo(tx - 60, ty); ctx.lineTo(tx + 60, ty); ctx.closePath(); ctx.fill();
                // bóng đèn
                for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.beginPath(); ctx.arc(sx + (sx < W / 2 ? i * 8 : -i * 8), edgeY + inward * 6, 3, 0, Math.PI * 2); ctx.fill(); }
            }
            ctx.globalCompositeOperation = 'source-over';
            // khán đài: hàng đầu người nhấp nhô + giơ tay ở mép màn
            const n = Math.round(26 * EvoA.pm());
            for (let i = 0; i < n; i++) {
                const x = (i + 0.5) * W / n, jump = Math.max(0, Math.sin(age * 0.25 + i * 1.7)) * 5;
                const y = edgeY + inward * (12 + jump);
                ctx.globalAlpha = a * 0.85;
                ctx.fillStyle = ['#f87171', '#fbbf24', '#60a5fa', '#e5e7eb'][i % 4];
                ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
                if ((i + Math.floor(age / 12)) % 3 === 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 6, y + inward * 8); ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y + inward * 8); ctx.stroke(); }
            }
            // bảng điểm "HOME RUN DERBY"
            ctx.globalAlpha = a;
            EvoScene.text('⚾ DERBY ⚾', p.x < W / 2 ? W * 0.72 : W * 0.28, edgeY + inward * 44 + (p.id === 1 ? 0 : 6), 12, BT_GOLD, a);
            ctx.restore();
        },
    };
    // Bóng lửa / bóng xoáy: vệt xoáy
    EvoFx.body('batter', {
        over(p) {
            const t = Date.now() / 1000;
            for (const b of p.bullets) {
                if (!b.btCurve) continue;
                const x = b.x + b.w / 2, y = b.y + b.h / 2, fire = b.btUltFire;
                ctx.globalCompositeOperation = 'lighter';
                EvoA.bloom(x, y, fire ? 18 : 12, fire ? '251,146,60' : '253,224,71', 0.8);
                ctx.strokeStyle = fire ? '#fde047' : '#fff7d6'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(x, y, 7, t * 12, t * 12 + 3.5); ctx.stroke();
                ctx.globalCompositeOperation = 'source-over';
            }
            const d = p.evoPilot;
            if (d && d.revWin > 0 && EvoBodyKit.has(p, 3)) EvoA.ring(EvoA.cx(p), EvoA.cy(p), p.w * 0.9, '#60a5fa', 2, d.revWin / BT_REV_WIN, 10);
        },
    });
})();

EvoFx.theme('batter', {
    c1: '#fde047', c2: '#ef4444', dark: '#1a1206', slogan: 'Đèn sân bật sáng — mọi cú đều là Home Run',
    sfx: [[0, 1046, 'square', 0.08, 0.06], [120, 1318, 'square', 0.08, 0.06], [240, 1568, 'square', 0.2, 0.07], [0, 120, 'sawtooth', 0.6, 0.1]],
    icon(g, mode) {
        if (mode === 'ult') { // gậy + bóng lửa
            g.save(); g.rotate(-0.7); EvoFx.roundRect(g, -2.2, -13, 4.4, 20, 2); g.fill(); g.fillRect(-1.2, 6, 2.4, 6); g.restore();
            g.beginPath(); g.arc(6, -6, 5, 0, Math.PI * 2); g.fill();
            g.lineWidth = 2; g.beginPath(); g.moveTo(9, -3); g.lineTo(13, 1); g.moveTo(10, -7); g.lineTo(14, -6); g.stroke();
        } else { // bóng chày + đường cong
            g.lineWidth = 2; g.beginPath(); g.arc(-3, 4, 7, 0, Math.PI * 2); g.stroke();
            g.lineWidth = 1.2; g.beginPath(); g.arc(-8, 4, 5, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(2, 4, 5, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
            g.lineWidth = 2; g.setLineDash([2.5, 2]); g.beginPath(); g.moveTo(3, -2); g.quadraticCurveTo(12, -6, 8, -13); g.stroke(); g.setLineDash([]);
        }
    },
});
