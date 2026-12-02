// ==========================================
// Cung (cung) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 CHUYỂN THẾ (buff cơ chế 3 kiểu bắn): đổi kiểu (giữ 0.5s rồi nhả) sau khi đã bắn ở kiểu cũ ->
//   tung ĐÒN ĐẶC BIỆT của kiểu vừa rời + 3 phát kế tiếp được CƯỜNG HOÁ (1+3: đòn đặc biệt +30%, 5 phát). Hồi 3s.
//   Rời Tụ Lực   -> PHÁ GIÁP TIỄN: mũi khổng lồ căng tối đa, xuyên thủng, x3 dame.
//   Rời Liên Hoàn -> LIÊN CHÂU: 8 mũi tự nhắm vào địch liên tiếp (35% dame/mũi).
//   Rời 3 Mũi    -> QUẠT TIỄN: 9 mũi quạt rộng bay nhanh (50–70% dame/mũi).
//   Phát cường hoá: +30% dame; Tụ Lực căng tối đa ngay + xuyên; Liên Hoàn +2 mũi; 3 Mũi +2 mũi khép giữa.
// Evo 4 LÙI BƯỚC BẮN TỈA (CD 9s): lướt ngang 80px tránh xa cột địch, bắn ngay 3 mũi nhắm địch và
//   bật Nhạy Bén ngay (né đòn kế tiếp) dù chưa hồi.  Nộ: +10 mỗi lần Nhạy Bén né, +6 mỗi mũi Tụ Lực trúng.
// Tuyệt Kỹ VẠN TIỄN XUYÊN VÂN: 3 Thiên Tiễn liên tiếp, hồng tâm bám địch rồi KHOÁ ĐỎ 0.5s trước mỗi mũi,
//   mũi sau to hơn nhưng hồng tâm hẹp hơn; mũi 3 hạ địch ≤ 25% -> kết liễu. Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind bow*).
// ==========================================
const BOW_SW_CD = 180, BOW_ULT_SHOTS = [[24, 64, 0.16], [84, 46, 0.2], [144, 30, 0.24]];

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function aimArrows(p, x, y, n, dmg, spread) {
        const e = K.enemy(p), ang = Math.atan2(EvoA.cy(e) - y, EvoA.cx(e) - x), sp = C.bulletSpeed * 1.4;
        for (let i = 0; i < n; i++) {
            const a = ang + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0);
            spawnBullet(p, { type: 'arrow', bowKind: 'triple', x: x - 3, y: y - 6, w: 6, h: 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg, bowSplit: 1 });
        }
    }
    K.register('cung', {
        balance: { // docs/evo-pilot/cung.md
            '1+2': { hp: 1.6, damage: 1.2 },
            '1+3': { hp: 1.15 },
            '1+4': { hp: 1.5, damage: 1.2 },
            '2+3': { hp: 1.35, damage: 1.1 },
            '3+4': { hp: 1.15 },
            '1+2+3+4': { hp: 0.35, damage: 0.5, taken: 1.4 },
        },
        setup(p) { Object.assign(p.evoPilot, { dash: 0, dashDir: 0, dodgeWas: true, budget: undefined, ult: 0 }); },
        update(p) {
            const d = p.evoPilot;
            // Nhạy Bén vừa né -> Nộ
            if (d.dodgeWas && !p.bowDodgeReady) EvoSystem.gain(p, 'dodge', 10);
            d.dodgeWas = !!p.bowDodgeReady;
            if (d.dash > 0) { d.dash--; p.x = Math.max(0, Math.min(canvas.width - p.w, p.x + d.dashDir * 10)); }
            if (d.ult > 0) { d.ult--; if (K.combo(p, '1+2+3+4')) p.skillCd = 0; }
            if (p.bowSwCD > 0) p.bowSwCD--;
            // LIÊN CHÂU: mỗi 3 tick 1 mũi tự nhắm địch
            if (p.bowSBurst > 0 && --p.bowSBurstT <= 0) {
                const e = K.enemy(p), mx = EvoA.cx(p), my = EvoA.muzzle(p);
                const off = Math.max(-0.6, Math.min(0.6, Math.atan2(EvoA.cx(e) - mx, Math.max(40, Math.abs(EvoA.cy(e) - my)))));
                bowArrow(p, off, C.bulletSpeed * 1.35, p.damage * 0.35 * bowSpMul(p), 'rapid', { w: 5, h: 11, bowEmp: 1 });
                p.bowSBurst--; p.bowSBurstT = 3; p.bowRecoil = 3;
            }
        },
        skill(p) {
            const d = p.evoPilot, e = K.enemy(p);
            if (d.dash > 0 || groundedBlock(p)) return false;
            d.dashDir = EvoA.cx(p) < EvoA.cx(e) ? -1 : 1;
            if ((d.dashDir < 0 && p.x < 60) || (d.dashDir > 0 && p.x > canvas.width - p.w - 60)) d.dashDir = -d.dashDir;
            d.dash = 8;
            aimArrows(p, EvoA.cx(p) + d.dashDir * 40, EvoA.muzzle(p), 3, p.damage * 0.7, 0.22);
            p.bowDodgeReady = true; p.bowDodgeCooldown = 0; d.dodgeWas = true;
            p.bowRecoil = 10;
            K.fx(p, 'bowStep', 26, { dir: d.dashDir });
            addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -18 : p.h + 22), '⚡ NHẠY BÉN', '#00ffcc', 12);
            if (soundSystem && !soundSystem.muted) soundSystem.playShoot();
        },
        ultimate(p) {
            const e = K.enemy(p);
            if (!e) return false;
            EvoA.budget(p, 0.6);
            p.evoPilot.ult = 200;
            K.fx(p, 'bowUlt', 200, { x: EvoA.cx(e), y: EvoA.cy(e), shot: 0, hitT: -99, hx: 0 });
            triggerScreenShake(3, 8);
        },
        dealt(p, e) {
            const d = p.evoPilot;
            if (d.chargeHit) { d.chargeHit = 0; EvoSystem.gain(p, 'charge', 6); }
        },
        bot(p, e, aligned, inp, t) {
            if (!K.has(p, 3) || p.bowAiming) return;
            const d = p.evoPilot;
            // đã bắn ở kiểu hiện tại & hết hồi Chuyển Thế -> giữ 0.5s rồi nhả để đổi kiểu
            if (d.botSw > 0) { inp.s = --d.botSw > 0; return; }
            if (p.bowUsed && !(p.bowSwCD > 0) && !(p.bowEmp > 0) && p.bowBurst <= 0 && t % 20 === 0) { d.botSw = BOW_CYCLE_T + 4; inp.s = true; }
        },
        botSkill(p, e) {
            const incoming = (e.bullets || []).some(b => Math.abs((b.y || 0) - p.y) < 160 && Math.abs((b.x || 0) - EvoA.cx(p)) < 40);
            return incoming || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 30;
        },
    });
    function bowSpMul(p) { return K.combo(p, '1+3') ? 1.3 : 1; }
    // ---------- Evo 3 Chuyển Thế ----------
    const SPECIAL = [['PHÁ GIÁP TIỄN', '#ffd23f'], ['LIÊN CHÂU', '#3dffb0'], ['QUẠT TIỄN', '#38c8ff']];
    BowEvo3.onSwitch = function (p, from) {
        if (!K.has(p, 3)) return;
        const used = p.bowUsed;
        p.bowUsed = 0;
        if (!used || p.bowSwCD > 0 || EvoSystem.blocked(p)) return;
        const m = bowSpMul(p), d = p.damage, [name, col] = SPECIAL[from] || SPECIAL[0];
        if (from === 0) {
            bowArrow(p, 0, C.bulletSpeed * 2.2, d * 3 * m, 'charge', { bowC: 1, w: 14, h: 30, isPiercing: true, bowEmp: 1 });
            triggerScreenShake(4, 8);
        } else if (from === 1) {
            p.bowSBurst = 8; p.bowSBurstT = 0;
        } else {
            for (let i = 0; i < 9; i++) {
                const o = (i / 8 - 0.5) * 1.12;
                bowArrow(p, o, C.bulletSpeed * 1.6, d * (Math.abs(o) < 0.2 ? 0.7 : 0.5) * m, 'triple', { w: 6, h: 12, bowEmp: 1 });
            }
        }
        p.bowEmp = K.combo(p, '1+3') ? 5 : 3;
        p.bowSwCD = BOW_SW_CD;
        p.bowRecoil = 10;
        K.fx(p, 'bowShift', 30, { from, to: p.bowMode });
        addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -34 : p.h + 38), '✦ ' + name, col, 14);
        if (soundSystem && !soundSystem.muted) soundSystem.playShoot();
    };
    // Mũi Tụ Lực trúng -> cờ cho dealt
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.bowKind === 'charge' && attacker && attacker.weapon === 'cung' && attacker.evoPilot && attacker !== this) attacker.evoPilot.chargeHit = 1;
        return td.call(this, amount, attacker, options);
    };

    // ---------- Thiên Tiễn liên hoàn ----------
    EvoBodyKit.effects.bowUlt = {
        update(f, p) {
            const e = K.enemy(p), age = f.maxLife - f.life, s = BOW_ULT_SHOTS[f.shot];
            if (!e || !s) return;
            const strikeAt = s[0] + 30;
            if (age < s[0]) { // hồng tâm bám theo địch
                f.x += Math.max(-3, Math.min(3, (EvoA.cx(e) - f.x) * 0.2));
                f.y = EvoA.cy(e);
            }
            if (age === strikeAt) {
                const r = s[1], hit = Math.abs(EvoA.cx(e) - f.x) < r + e.w * 0.35;
                f.hitT = age; f.hx = f.x; f.hr = r; f.shot++;
                if (hit && e.hp > 0) {
                    const last = f.shot === 3;
                    if (last && e.hp / e.maxHp <= 0.25) addFloatingText(f.x, f.y + (e.id === 1 ? -26 : 30), 'XUYÊN VÂN!', '#ff3355', 17);
                    EvoA.hit(p, e, e.maxHp * s[2] * Math.max(1, p.damage / 1.2), last ? 0.25 : 0, { isPiercing: true });
                    addFloatingText(f.x, f.y - 20, 'THIÊN TIỄN!', '#ffd23f', 14);
                }
                explosions.push(new Explosion(f.x, f.y, r + 16, 'rgba(255, 60, 70,', 0, p));
                spawnSparkParticles(f.x, f.y, '#ffd23f', 14);
                triggerScreenShake(5 + f.shot * 2, 10);
                if (soundSystem && !soundSystem.muted) soundSystem.playExplosion();
                if (K.combo(p, '2+4') && typeof ArrowRain === 'function') arrowRains.push(new ArrowRain(p, f.x, f.y, Math.max(40, r), false));
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 14, 22);
            const H = canvas.height, s = BOW_ULT_SHOTS[f.shot], up = p.id === 1 ? -1 : 1; // phía "trời" = sau lưng địch
            ctx.save();
            EvoA.dim(0.4 * a, '20,4,8');
            // lỗ mây sáng phía sau lưng địch nơi tên rơi
            if (s) {
                const lockK = Math.max(0, Math.min(1, (age - s[0]) / 30)), locked = age >= s[0];
                const r = s[1], skyY = p.id === 1 ? 0 : H;
                ctx.globalAlpha = a;
                EvoA.bloom(f.x, skyY, r * 2.2, '255,240,200', 0.5 + 0.3 * lockK);
                // mây xoáy
                ctx.fillStyle = 'rgba(40,20,30,0.55)';
                for (let i = 0; i < 7; i++) {
                    const an = i * 0.9 + age * 0.03, rr = r * 1.6 + (i % 3) * 8;
                    ctx.beginPath(); ctx.ellipse(f.x + Math.cos(an) * rr, skyY + Math.sin(an) * rr * 0.3, 22, 9, an, 0, Math.PI * 2); ctx.fill();
                }
                // hồng tâm: theo dõi (vàng nét đứt) -> khoá (đỏ đặc + vòng co)
                ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.6);
                EvoA.warnCircle(0, 0, r, lockK, locked, '#ffd23f', age);
                ctx.restore();
                // mũi tên khổng lồ lao xuống từ lỗ mây
                if (locked) {
                    const k = lockK * lockK, len = 60 + f.shot * 24;
                    const yy = skyY + (f.y - skyY) * k;
                    ctx.save(); ctx.translate(f.x, yy - up * 0); ctx.rotate(up < 0 ? Math.PI / 2 : -Math.PI / 2);
                    EvoA.glow('#ff3355', 18);
                    bowDrawArrowShape(len, '#fff3c4', '#ff3355', 2 + f.shot * 0.6);
                    ctx.restore();
                    ctx.globalCompositeOperation = 'lighter';
                    const g = ctx.createLinearGradient(f.x, skyY, f.x, yy);
                    g.addColorStop(0, 'rgba(255,240,200,0.5)'); g.addColorStop(1, 'rgba(255,80,90,0)');
                    ctx.fillStyle = g; ctx.fillRect(f.x - 6, Math.min(skyY, yy), 12, Math.abs(yy - skyY));
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
            // vết cắm vừa trúng
            const k2 = (age - f.hitT) / 24;
            if (k2 >= 0 && k2 < 1) {
                ctx.globalAlpha = 1 - k2;
                ctx.save(); ctx.translate(f.hx, f.y); ctx.scale(1, 0.6);
                EvoA.ring(0, 0, (f.hr || 40) * (1 + k2 * 0.8), '#ffd23f', 4 * (1 - k2) + 1, 1, 16);
                ctx.restore();
            }
            ctx.restore();
        },
    };
    // Cung giương lên trời trên xe khi đang Vạn Tiễn
    EvoFx.body('cung', {
        over(p) {
            const d = p.evoPilot;
            if (d && p.bowEmp > 0) { // các chấm cường hoá quanh cung
                const col = (BOW_MODES[p.bowMode] || BOW_MODES[0]).color, n = p.bowEmp, t = Date.now() / 1000;
                const up = p.id === 1 ? -1 : 1, y = EvoA.cy(p) + up * (p.h / 2 + 9);
                ctx.save(); EvoA.glow(col, 8); ctx.fillStyle = col;
                for (let i = 0; i < n; i++) {
                    const x = EvoA.cx(p) + (i - (n - 1) / 2) * 7;
                    ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 6 + i) * 1.2, 2.3, 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
            }
            if (!d || !(d.ult > 0)) return;
            const t = Date.now() / 1000, up = p.id === 1 ? -1 : 1;
            ctx.translate(EvoA.cx(p), EvoA.cy(p) + up * 10);
            ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; EvoA.glow('#ff3355', 16);
            ctx.beginPath(); ctx.arc(0, 0, 20, up < 0 ? Math.PI * 1.15 : Math.PI * 0.15, up < 0 ? Math.PI * 1.85 : Math.PI * 0.85); ctx.stroke();
            ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1;
            const ex = Math.cos(Math.PI * 0.15) * 20, ey = Math.sin(Math.PI * 0.15) * 20 * -up; // hai đầu cung
            ctx.beginPath(); ctx.moveTo(-ex, ey); ctx.lineTo(0, -up * (3 + 2 * Math.sin(t * 8))); ctx.lineTo(ex, ey); ctx.stroke();
            EvoA.bloom(0, up * 22, 16, '255,210,63', 0.6);
        },
    });
    // Vòng bùng nổ khi Chuyển Thế (màu kiểu cũ -> kiểu mới)
    EvoBodyKit.effects.bowShift = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            const c1 = (BOW_MODES[f.from] || BOW_MODES[0]).color, c2 = (BOW_MODES[f.to] || BOW_MODES[0]).color;
            const x = EvoA.cx(p), y = EvoA.cy(p);
            ctx.save();
            EvoA.ring(x, y, 14 + k * 46, c1, 4 * (1 - k) + 1, 1 - k, 14);
            EvoA.ring(x, y, 10 + k * 26, c2, 2.5 * (1 - k) + 1, 1 - k, 10);
            ctx.globalAlpha = 1 - k; ctx.fillStyle = c1;
            for (let i = 0; i < 6; i++) { // tia lông vũ toả ra
                const a = i * Math.PI / 3 + k * 2, r = 18 + k * 40;
                ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(a);
                ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -2.5); ctx.lineTo(-4, 2.5); ctx.fill(); ctx.restore();
            }
            ctx.restore();
        },
    };
    EvoBodyKit.effects.bowStep = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#00ffcc';
            for (let i = 1; i <= 3; i++) ctx.fillRect(p.x - f.dir * i * 14, p.y + 4, p.w, p.h - 8);
            EvoA.ring(EvoA.cx(p), EvoA.cy(p), 16 + k * 20, '#00ffcc', 2, 1 - k, 10);
            ctx.restore();
        },
    };
})();

EvoFx.theme('cung', {
    c1: '#ffd23f', c2: '#ff3355', dark: '#1a0a06', slogan: 'Ba mũi tên — xé toạc tầng mây',
    sfx: [[0, 196, 'triangle', 0.4, 0.1], [0, 1568, 'sine', 0.15, 0.05], [300, 2093, 'sine', 0.1, 0.05], [700, 80, 'sawtooth', 0.4, 0.14]],
    icon(g, mode) {
        if (mode === 'ult') { // cung chĩa trời + 3 mũi
            g.lineWidth = 2.2; g.beginPath(); g.arc(0, 6, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
            g.lineWidth = 1; g.beginPath(); g.moveTo(-9.5, 2.5); g.lineTo(9.5, 2.5); g.stroke();
            for (const x of [-5, 0, 5]) { g.fillRect(x - 0.7, -8, 1.4, 12); g.beginPath(); g.moveTo(x, -13); g.lineTo(x + 2.5, -8); g.lineTo(x - 2.5, -8); g.fill(); }
        } else { // lùi bước + mũi tên
            g.save(); g.rotate(-0.5); g.fillRect(-10, -0.8, 18, 1.6); g.beginPath(); g.moveTo(12, 0); g.lineTo(6, -4); g.lineTo(6, 4); g.fill(); g.restore();
            g.lineWidth = 1.6; for (const y of [4, 8]) { g.beginPath(); g.moveTo(-12, y); g.lineTo(-4, y); g.stroke(); }
        }
    },
});
