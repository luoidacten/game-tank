// ==========================================
// Nhà Phát Minh (inventor) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 TAY CẦM ĐIỀU KHIỂN (buff drone có sẵn): GIỮ Bắn > 0.2s = lái drone trực tiếp bằng ←/→ (xe đứng yên,
//   không bắn); drone đang lái bắn mỗi 0.35s (60% dame; 1+3: 100%). 2+3: mọi drone cùng lái theo đội hình.
// Evo 4 DRONE CẢM TỬ (CD 12s): 1 drone lao vào địch nổ 2 dame (vùng 40px), hồi sinh sau 4s.
//   Nộ: +6 mỗi Linh Kiện, +8 mỗi phát drone trúng.
// Tuyệt Kỹ PHÁT MINH THẾ KỶ (6s): Pháo Tesla dựng trên làn mình, nối sét với mọi drone thành lưới điện; mỗi drone
//   phóng cột sét dọc về làn địch — địch chạm cột: 0.25 dame + choáng 0.6s (mỗi 1s tối đa 1 lần). Trần 60% Max HP.
//   1234: lưới điện chặn đạn thường của địch.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind iv*).
// ==========================================
if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit, CY = '#00ffcc', BL = '#38bdf8';
    function txt(p, s, c, z) { addFloatingText(EvoA.cx(p), p.y + (p.id === 1 ? -20 : p.h + 24), s, c, z || 13); }
    const live = p => (p.drones || []).filter(d => d.active);
    function tesla(p) { return { x: canvas.width / 2, y: p.id === 1 ? canvas.height - 70 : 70 }; }
    // điểm gần nhất trên đoạn thẳng
    function segDist(px, py, ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
        return Math.hypot(px - ax - t * dx, py - ay - t * dy);
    }
    K.register('inventor', {
        balance: { // docs/evo-pilot/inventor.md
            '1+2': { hp: 1.8, damage: 1.7 },
            '1+3': { hp: 1.8, damage: 1.6 },
            '1+4': { hp: 1.3, damage: 1.1 },
            '2+4': { hp: 0.85, damage: 0.85 },
            '2+3': { hp: 1.7, damage: 1.5 },
            '3+4': { hp: 1.6, damage: 1.5 },
            '1+2+3+4': { hp: 0.45, damage: 0.45, taken: 1.6 },
        },
        setup(p) { Object.assign(p.evoPilot, { held: 0, drive: false, shotT: 0, comp: p.components || 0, ult: 0, ultMax: 0, stunCd: 0, budget: undefined }); },
        update(p, inp) {
            const d = p.evoPilot, e = K.enemy(p);
            // Nộ: Linh Kiện
            const c = p.components || 0;
            if (c > d.comp) EvoSystem.gain(p, 'lk', 6 * (c - d.comp));
            d.comp = c;
            // Tay Cầm Điều Khiển
            const ds = live(p);
            if (K.has(p, 3) && inp && inp.s && ds.length) d.held++; else d.held = 0;
            const was = d.drive;
            d.drive = d.held > 12;
            if (d.drive) {
                const dir = inp.l ? -1 : inp.r ? 1 : 0, list = K.combo(p, '2+3') ? ds : [ds[0]];
                for (const dr of list) dr.vx = dir * 0.001; // drone.update chỉ dùng dấu vx
                for (const dr of list) dr.x = Math.max(4, Math.min(canvas.width - dr.w - 4, dr.x + dir * 4.5));
                inp.l = false; inp.r = false;
                if (++d.shotT >= 21) {
                    d.shotT = 0;
                    const mul = K.combo(p, '1+3') ? 1 : 0.6;
                    for (const dr of list) spawnBullet(p, { x: dr.x + dr.w / 2 - 3, y: dr.y + (K.dir(p) > 0 ? dr.h : -6), w: 6, h: 6, vx: 0, vy: K.dir(p) * 7, dmg: Math.max(0.25, p.damage * mul), isInventorBullet: true });
                }
            } else if (was) for (const dr of ds) if (Math.abs(dr.vx) < 1) dr.vx = (Math.random() < 0.5 ? -1 : 1) * dr.baseSpeed;
            // Phát Minh Thế Kỷ
            if (d.stunCd > 0) d.stunCd--;
            if (d.ult > 0) {
                d.ult--;
                const age = d.ultMax - d.ult;
                if (age > 20 && e && e.hp > 0 && d.stunCd <= 0) {
                    for (const dr of ds) {
                        if (Math.abs(EvoA.cx(e) - (dr.x + dr.w / 2)) < e.w / 2 + 6) {
                            d.stunCd = 60;
                            EvoA.hit(p, e, 0.25, 0);
                            if (e.weapon !== 'juggernaut') e.freezeTimer = Math.max(e.freezeTimer || 0, 36);
                            spawnSparkParticles(EvoA.cx(e), EvoA.cy(e), CY, 10);
                            break;
                        }
                    }
                }
                if (K.combo(p, '1+2+3+4') && e && e.bullets) {
                    const T = tesla(p);
                    for (let i = e.bullets.length - 1; i >= 0; i--) {
                        const b = e.bullets[i];
                        if (b.hook || b.isUltimate) continue;
                        if (ds.some(dr => segDist(b.x, b.y, T.x, T.y, dr.x + dr.w / 2, dr.y + dr.h / 2) < 8)) { spawnSparkParticles(b.x, b.y, CY, 3); e.bullets.splice(i, 1); }
                    }
                }
            }
        },
        shoot(p) { return p.evoPilot.drive ? true : undefined; },
        skill(p) {
            const ds = live(p), e = K.enemy(p);
            if (!ds.length || !e) return false;
            const dr = ds.reduce((a, b) => Math.abs(b.x - e.x) < Math.abs(a.x - e.x) ? b : a);
            K.fx(p, 'ivKami', 40, { x: dr.x + dr.w / 2, y: dr.y + dr.h / 2, boom: 0, r: K.combo(p, '1+4') ? 65 : 40 });
            dr.active = false;
            dr.deadTimer = Date.now() - Math.max(0, dr.getRespawnTime() - 4000); // hồi sinh sau 4s
            txt(p, 'DRONE CẢM TỬ!', '#ff6b6b', 13);
        },
        ultimate(p) {
            const d = p.evoPilot;
            EvoA.budget(p, 0.6);
            d.ult = d.ultMax = 360;
            K.fx(p, 'ivTesla', 360, { seed: (Math.random() * 999) | 0 });
            triggerScreenShake(3, 8);
        },
        bot(p, e, aligned, inp) {
            if (!K.has(p, 3)) return;
            const d = p.evoPilot, ds = live(p);
            d.botT = ((d.botT || 0) + 1) % 240;
            if (d.botT < 90 && ds.length) { // lái drone về phía địch
                inp.s = true;
                const dx = EvoA.cx(e) - (ds[0].x + ds[0].w / 2);
                inp.l = dx < -8; inp.r = dx > 8;
            } else if (inp.s) inp.s = d.botT % 12 < 4; // nhấp bắn thường, không giữ lâu
        },
        botSkill(p, e) { return live(p).length > 0; },
    });
    const td = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const b = options && options.gearBullet;
        if (b && b.isInventorBullet && attacker && attacker.weapon === 'inventor' && attacker !== this && attacker.evoPilot) {
            EvoSystem.gain(attacker, 'drone', 8);
            if (attacker.evoPilot.drive && K.combo(attacker, '3+4') && attacker.skillCd > 0) attacker.skillCd = Math.max(0, attacker.skillCd - 60);
        }
        return td.call(this, amount, attacker, options);
    };

    // ---------- Hình ảnh / thực thể thuần ----------
    EvoBodyKit.effects.ivKami = {
        update(f, p) {
            const e = K.enemy(p);
            if (f.boom || !e) return;
            const tx = EvoA.cx(e), ty = EvoA.cy(e), dx = tx - f.x, dy = ty - f.y, dd = Math.hypot(dx, dy);
            if (dd < 18 || f.life <= 2) {
                f.boom = 1; f.life = Math.min(f.life, 16); f.maxLife = 16;
                explosions.push(new Explosion(f.x, f.y, (f.r || 40) * 1.5, 'rgba(255, 120, 60,', 0, p));
                if (Math.hypot(tx - f.x, ty - f.y) < (f.r || 40) && e.hp > 0) e.takeDamage(2, p);
                triggerScreenShake(4, 8);
            } else { const sp = Math.min(dd, 16); f.x += dx / dd * sp; f.y += dy / dd * sp; }
        },
        draw(f) {
            if (f.boom) { EvoA.ring(f.x, f.y, 20 + (16 - f.life) * 3, '#ffb347', 3, f.life / 16, 12); return; }
            ctx.save(); ctx.translate(f.x, f.y);
            EvoA.glow('#ff6b6b', 12);
            ctx.fillStyle = '#1f2937'; ctx.fillRect(-13, -8, 26, 16);
            ctx.fillStyle = (f.life % 6 < 3) ? '#ff3b3b' : '#ffd166'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        },
    };
    EvoBodyKit.effects.ivTesla = {
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 12, 20);
            const W = canvas.width, H = canvas.height, T = tesla(p), up = K.dir(p), build = Math.min(1, age / 20);
            ctx.save();
            // bản vẽ xanh trải sân rồi "bật" thành vật thật
            if (age < 30) {
                ctx.globalAlpha = 0.35 * (1 - age / 30); ctx.fillStyle = '#0b3d91'; ctx.fillRect(0, 0, W, H);
                ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 0.6;
                for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
                for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
            }
            // pháo Tesla
            ctx.globalAlpha = a;
            ctx.translate(T.x, T.y);
            ctx.fillStyle = '#334155'; ctx.fillRect(-16, -up * 2, 32, up < 0 ? 22 : -22);
            ctx.strokeStyle = BL; ctx.lineWidth = 2; EvoA.glow(BL, 12);
            for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, up * (6 + i * 6) * build, 12 - i * 2, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
            ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(0, up * 32 * build, 6, 0, Math.PI * 2); ctx.fill();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            // lưới sét: tesla -> drone, drone -> drone, và cột sét dọc về làn địch
            const ds = live(p).map(dr => [dr.x + dr.w / 2, dr.y + dr.h / 2]);
            const top = [T.x, T.y + up * 32];
            if (age > 18) {
                for (let i = 0; i < ds.length; i++) {
                    EvoA.bolt(top[0], top[1], ds[i][0], ds[i][1], (age >> 2) + i, CY, 2);
                    if (i) EvoA.bolt(ds[i - 1][0], ds[i - 1][1], ds[i][0], ds[i][1], (age >> 2) + i * 7, BL, 1.4);
                    const ey = up < 0 ? 0 : H;
                    ctx.globalAlpha = a * (0.5 + 0.3 * Math.sin(age * 0.5 + i));
                    EvoA.bolt(ds[i][0], ds[i][1], ds[i][0], ey, (age >> 1) + i * 11, CY, 2.2, 10, 14);
                }
            }
            ctx.restore();
        },
    };
})();

EvoFx.theme('inventor', {
    c1: '#00ffcc', c2: '#38bdf8', dark: '#04121c', slogan: 'Bản vẽ thành hiện thực',
    sfx: [[0, 330, 'square', 0.1, 0.05], [90, 494, 'square', 0.1, 0.05], [180, 660, 'square', 0.1, 0.05], [400, 90, 'sawtooth', 0.5, 0.12], [420, 1800, 'sawtooth', 0.3, 0.03]],
    icon(g, mode) {
        if (mode === 'ult') { // cuộn Tesla + tia sét
            for (let i = 0; i < 4; i++) { g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 8 - i * 5, 7 - i, 2.5, 0, 0, Math.PI * 2); g.stroke(); }
            g.beginPath(); g.arc(0, -11, 3, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.moveTo(4, -11); g.lineTo(9, -7); g.lineTo(7, -5); g.lineTo(12, -1); g.stroke();
        } else { // drone lao xuống + lửa
            g.fillRect(-8, -6, 16, 7); g.fillRect(-12, -8, 6, 2); g.fillRect(6, -8, 6, 2);
            g.beginPath(); g.moveTo(-4, 3); g.lineTo(0, 12); g.lineTo(4, 3); g.fill();
        }
    },
});
