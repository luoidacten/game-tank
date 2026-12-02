// ==========================================
// Cung (cung) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TÊN GHIM: mũi tên bay hết sân (trượt địch) ghim lại ở mép sân sau lưng địch 4s (tối đa 4 mũi);
//   mũi tên sau chạm mũi đã ghim -> tách 3 mũi (1+3: 5) bắn NGƯỢC về phía địch từ sau lưng.
// Evo 4 LÙI BƯỚC BẮN TỈA (CD 9s): lướt ngang 80px tránh xa cột địch, bắn ngay 3 mũi nhắm địch và
//   bật Nhạy Bén ngay (né đòn kế tiếp) dù chưa hồi.  Nộ: +10 mỗi lần Nhạy Bén né, +6 mỗi mũi Tụ Lực trúng.
// Tuyệt Kỹ VẠN TIỄN XUYÊN VÂN: 3 Thiên Tiễn liên tiếp, hồng tâm bám địch rồi KHOÁ ĐỎ 0.5s trước mỗi mũi,
//   mũi sau to hơn nhưng hồng tâm hẹp hơn; mũi 3 hạ địch ≤ 25% -> kết liễu. Trần 60% Max HP địch.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind bow*).
// ==========================================
const BOW_PIN_LIFE = 240, BOW_ULT_SHOTS = [[24, 64, 0.16], [84, 46, 0.2], [144, 30, 0.24]];

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function pins(p) { return bodyEffects.filter(f => f instanceof EvoPilotFx && f.active && f.kind === 'bowPin' && f.side === p.id); }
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
            if (!K.has(p, 3)) return;
            // Tên Ghim: mũi sắp ra khỏi sân phía địch -> ghim lại ở mép
            const H = canvas.height, list = pins(p);
            for (let i = p.bullets.length - 1; i >= 0; i--) {
                const b = p.bullets[i];
                if (b.type !== 'arrow' || b.bowSplit) continue;
                const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
                // chạm mũi đã ghim -> tách
                const hit = list.find(f => f.life > 6 && Math.abs(f.x - cx) < 14 && Math.abs(f.y - cy) < 16 + Math.abs(b.vy || 0));
                if (hit) {
                    hit.life = 6; hit.burst = 1;
                    p.bullets.splice(i, 1);
                    aimArrows(p, hit.x, hit.y, K.combo(p, '1+3') ? 5 : 3, p.damage * 0.55, 0.5);
                    addFloatingText(hit.x, hit.y + (p.id === 1 ? 18 : -14), 'TÁCH!', '#ffd23f', 12);
                    spawnSparkParticles(hit.x, hit.y, '#ffd23f', 8);
                    continue;
                }
                const ny = cy + (b.vy || 0);
                if ((p.id === 1 && ny < 6) || (p.id === 2 && ny > H - 6)) {
                    if (list.length >= 4) { list[0].life = Math.min(list[0].life, 8); list.shift(); }
                    const f = K.fx(p, 'bowPin', BOW_PIN_LIFE, { x: Math.max(8, Math.min(canvas.width - 8, cx)), y: p.id === 1 ? 6 : H - 6, burst: 0 });
                    list.push(f);
                    p.bullets.splice(i, 1);
                }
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
        botSkill(p, e) {
            const incoming = (e.bullets || []).some(b => Math.abs((b.y || 0) - p.y) < 160 && Math.abs((b.x || 0) - EvoA.cx(p)) < 40);
            return incoming || Math.abs(EvoA.cx(p) - EvoA.cx(e)) < 30;
        },
    });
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
    // Mũi ghim ở mép sân
    EvoBodyKit.effects.bowPin = {
        draw(f) {
            const age = f.maxLife - f.life, a = Math.min(1, f.life / 20), wob = age < 10 ? Math.sin(age * 1.5) * (10 - age) * 0.04 : 0;
            const out = f.side === 1 ? -1 : 1; // mũi cắm ra ngoài mép
            ctx.save();
            ctx.globalAlpha = a;
            ctx.translate(f.x, f.y); ctx.rotate((out < 0 ? -Math.PI / 2 : Math.PI / 2) + wob);
            EvoA.glow('#ffd23f', 8 + 4 * Math.sin(age * 0.15));
            bowDrawArrowShape(26, '#fff3c4', '#ffd23f', 1.4);
            ctx.restore();
            ctx.save(); ctx.globalAlpha = a * 0.5;
            EvoA.ring(f.x, f.y - out * 8, 9 + 2 * Math.sin(age * 0.2), '#ffd23f', 1.2, 0.8, 6);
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
