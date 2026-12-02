// ==========================================
// Pháo Cao Xạ (aaa) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ) & tổ hợp Full Evo
//   Evo 3 Hiệu Chỉnh Toạ Độ: GIỮ Bắn -> thả vòng pháo kích lên làn địch, vòng bám trục X của BẠN
//          (tối đa 1.5s); NHẢ -> vòng khoá đỏ 0.35s rồi nổ. Nhấp nhanh vẫn nhả ngay sau khoá.
//   Skill Khai Hoả Ngay (CD 8s): kích ngay chu kỳ tự bắn 4s, loạt này x1.5 dame, vòng đếm bắt đầu lại.
//   Nộ: +6 mỗi đòn trúng địch, +4 mỗi vật thể bay bị bắn hạ trong Tuyệt Kỹ.
//   Tuyệt Kỹ LƯỚI PHÒNG KHÔNG 4s: lưới đạn cao xạ tự bắn hạ đạn / drone địch, 8 quả pháo kích rơi theo địch.
// Trạng thái: số thuần (p.evoPilot, mốc evoId trên MortarMarker); hiệu ứng EvoPilotFx (NET_CLASSES).
// ==========================================
if (FEATURE_EVO34) (function () {
    const CALIB_MAX = 90, LOCK_MS = 350;
    const S = EvoScene, K = EvoBodyKit;
    const ORANGE = '#f97316', AMBER = '#fde047', RED = '#ef4444';
    const combo = (p, k) => K.combo(p, k);
    const findMark = (p, id) => id ? mortars.find(m => m.active && m.owner === p && m.evoId === id) : null;

    function lockMark(p) {
        const d = p.evoPilot, m = findMark(p, d.calib);
        d.calib = 0; d.held = 0;
        if (!m) return;
        m.evoCalib = 0; m.evoLock = 1;
        m.detonateTime = m.age * (1000 / 60) + LOCK_MS;
        if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
    }
    function shell(p, x, y, dmg, delay = 900) {
        const m = new MortarMarker(Math.max(14, Math.min(canvas.width - 14, x)), y, p, false);
        m.tracking = false; m.echoLeft = 0; m.detonateTime = delay; m.evoDmg = dmg; m.evoUlt = 1;
        mortars.push(m);
        return m;
    }

    K.register('aaa', {
        balance: {
            '1+2': { hp: 0.5, damage: 0.22, taken: 2 },
            '1+3': { hp: 0.6, damage: 0.35, taken: 1.6 },
            '1+4': { hp: 0.3, damage: 0.08, taken: 2.8 },
            '2+3': { hp: 0.55, damage: 0.25, taken: 1.9 },
            '2+4': { hp: 0.5, damage: 0.22, taken: 2 },
            '3+4': { hp: 0.6, damage: 0.35, taken: 1.6 },
            '1+2+3+4': { hp: 0.3, damage: 0.15, taken: 2.8 },
        },
        setup(p) {
            Object.assign(p.evoPilot, { calib: 0, held: 0, mid: 0, hot: 0, downs: 0, holdUsed: 0 });
        },
        update(p, inp) {
            const d = p.evoPilot;
            if (d.hot > 0) d.hot--;
            if (d.calib) {
                const m = findMark(p, d.calib), e = K.enemy(p);
                d.held++;
                if (!m) { d.calib = 0; d.held = 0; }
                else {
                    m.x += (p.x + p.w / 2 - m.x) * 0.35;
                    m.y = e.y + e.h / 2;
                    if (!inp.s || d.held >= CALIB_MAX) lockMark(p);
                }
            }
        },
        shoot(p, inp, now) {
            if (!K.has(p, 3)) return false;
            const d = p.evoPilot;
            if (!inp.s) d.holdUsed = 0;
            if (inp.s && !d.calib && !d.holdUsed && p.ammo > 0 && now - p.lastShot > 350) {
                d.holdUsed = 1;
                const e = K.enemy(p);
                const m = new MortarMarker(p.x + p.w / 2, e.y + e.h / 2, p, false);
                m.tracking = false; m.detonateTime = 1e9; m.evoCalib = 1; m.evoId = ++d.mid;
                if (combo(p, '1+3')) m.maxR *= 1.3;
                mortars.push(m);
                d.calib = m.evoId; d.held = 0;
                p.ammo--; p.lastShot = now;
            }
            if (!inp.s && d.calib) lockMark(p);
            return true;
        },
        skill(p) {
            if (!(p.aaaAutoInterval > 0)) return false;
            p.aaaAutoTimer = p.aaaAutoInterval;
            p.evoPilot.hot = 40;
            K.fx(p, 'aaaSalvo', 34, {});
            triggerScreenShake(4, 10);
        },
        ultimate(p) {
            p.evoPilot.downs = 0;
            K.fx(p, 'aaaFlakNet', 240, { shells: 0, next: 0 });
            if (soundSystem && !soundSystem.muted && soundSystem.playPowerup) soundSystem.playPowerup();
        },
        dealt(p, e, lost) { if (lost > 0.05) EvoSystem.gain(p, 'hit', 6); },
        bot(p, e, aligned, inp, t) {
            if (!K.has(p, 3)) return;
            const d = p.evoPilot, m = findMark(p, d.calib);
            if (m) inp.s = Math.abs(m.x - (e.x + e.w / 2)) > 10 && d.held < CALIB_MAX - 4;
            else inp.s = p.ammo > 0 && t % 20 < 2;
        },
    });

    // Loạt Khai Hoả Ngay: x1.5 dame trong cửa sổ ngắn
    (function () {
        const fire = Player.prototype.fireBullet;
        Player.prototype.fireBullet = function (mult, ...rest) {
            if (this.weapon === 'aaa' && this.evoPilot && this.evoPilot.hot > 0) mult *= 1.5;
            return fire.call(this, mult, ...rest);
        };
        // Quả pháo của Tuyệt Kỹ: dame riêng (không dùng 1.5x dame xe), không nổ bồi
        const explode = MortarMarker.prototype.explode;
        MortarMarker.prototype.explode = function () {
            if (this.evoDmg === undefined) return explode.apply(this, arguments);
            explosions.push(new Explosion(this.x, this.y, this.maxR, 'rgba(255, 90, 20,', this.evoDmg, this.owner, true));
            spawnSparkParticles(this.x, this.y, AMBER, 8);
            this.active = false;
        };
        const draw = MortarMarker.prototype.draw;
        MortarMarker.prototype.draw = function () {
            if (!this.active) return;
            if (this.evoCalib) return drawCalib(this);
            draw.apply(this, arguments);
            if (this.evoLock) {
                const k = Math.min(1, this.age / 21);
                S.ring(this.x, this.y, this.maxR * (1.25 - 0.25 * k), RED, 3, 0.9);
            }
        };
    })();
    // Vòng hiệu chỉnh: thước ngắm quét + tia dò từ xe
    function drawCalib(m) {
        const p = m.owner, a = m.age, x = m.x, y = m.y;
        const sx = p.x + p.w / 2, sy = p.id === 1 ? p.y : p.y + p.h;
        ctx.save();
        ctx.setLineDash([2, 6]); ctx.lineDashOffset = -a * 1.5;
        ctx.strokeStyle = 'rgba(253,224,71,0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.translate(x, y);
        const R = m.maxR;
        ctx.fillStyle = 'rgba(253,186,116,0.12)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.shadowColor = ORANGE; ctx.shadowBlur = 8;
        // vòng chia độ xoay
        ctx.rotate(a * 0.05);
        for (let i = 0; i < 12; i++) {
            const t = i / 12 * Math.PI * 2, r0 = i % 3 ? R - 5 : R - 10;
            ctx.beginPath(); ctx.moveTo(Math.cos(t) * r0, Math.sin(t) * r0); ctx.lineTo(Math.cos(t) * R, Math.sin(t) * R); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
        ctx.rotate(-a * 0.05);
        // tia quét radar
        const sw = ctx.createLinearGradient(0, 0, R, 0);
        sw.addColorStop(0, 'rgba(253,224,71,0.5)'); sw.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.rotate(a * 0.18); ctx.fillStyle = sw; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -0.5, 0); ctx.closePath(); ctx.fill();
        ctx.rotate(-a * 0.18);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
        ctx.restore();
        const left = Math.max(0, (CALIB_MAX - (p.evoPilot ? p.evoPilot.held : 0)) / 60);
        S.text('HIỆU CHỈNH ' + left.toFixed(1), x, y - R - 6, 9, AMBER, 0.9);
    }

    // ---------- Skill: loạt khai hoả ----------
    K.effects.aaaSalvo = {
        draw() { },
        over(f) {
            const p = S.owner(f), a = S.age(f), env = 1 - a / f.maxLife, dir = p.id === 1 ? -1 : 1;
            const x = p.x + p.w / 2, y = p.id === 1 ? p.y : p.y + p.h;
            S.glow(x, y + dir * 6, 40 * env + 10, 'rgba(253,186,116,0.95)', env);
            S.rays(x, y, 8, 46 * env + 12, 9, a * 0.1, 'rgba(253,224,71,0.85)', env, 0.12);
            S.ring(p.x + p.w / 2, p.y + p.h / 2, 18 + a * 2.2, ORANGE, 3, env);
            // vỏ đạn văng
            ctx.save(); ctx.fillStyle = '#facc15';
            for (let i = 0; i < 6; i++) {
                const sd = i % 2 ? 1 : -1, t = a + i * 3;
                ctx.globalAlpha = env;
                ctx.save(); ctx.translate(x + sd * (10 + t * 1.4), p.y + p.h / 2 - dir * (Math.sin(t * 0.15) * 14)); ctx.rotate(t * 0.4);
                ctx.fillRect(-1.2, -3, 2.4, 6); ctx.restore();
            }
            ctx.restore();
            if (a < 22) S.text('KHAI HOẢ!', x, p.id === 1 ? p.y - 22 : p.y + p.h + 30, 12, AMBER, env);
        },
    };
    K.effects.aaaFlak = {
        draw() { },
        over(f) {
            const a = S.age(f), env = 1 - a / f.maxLife;
            ctx.save(); ctx.globalAlpha = env * 0.85; ctx.strokeStyle = AMBER; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(f.sx, f.sy); ctx.lineTo(f.x, f.y); ctx.stroke(); ctx.restore();
            S.glow(f.x, f.y, 14 + a * 1.5, 'rgba(253,186,116,0.95)', env);
            S.ring(f.x, f.y, 4 + a * 1.8, '#fff7ed', 1.5, env);
        },
    };
    // ---------- Tuyệt Kỹ: LƯỚI PHÒNG KHÔNG ----------
    K.effects.aaaFlakNet = {
        update(f, p) {
            const e = K.enemy(p), a = S.age(f), d = p.evoPilot;
            if (p.hp <= 0) return;
            const sx = p.x + p.w / 2, sy = p.id === 1 ? p.y : p.y + p.h;
            // Bắn hạ vật thể bay: mỗi 4 tick tối đa 2 mục tiêu gần xe nhất
            if (a % 4 === 0) {
                const list = e.bullets.filter(b => b && !(b.w > 40)).sort((u, v) => Math.hypot(u.x - sx, u.y - sy) - Math.hypot(v.x - sx, v.y - sy));
                for (const b of list.slice(0, 2)) {
                    const i = e.bullets.indexOf(b);
                    if (i >= 0) e.bullets.splice(i, 1);
                    K.fx(p, 'aaaFlak', 14, { sx, sy, x: b.x + b.w / 2, y: b.y + b.h / 2 });
                    d.downs++; EvoSystem.gain(p, 'flak', 4);
                    if (combo(p, '1+2+3+4') && f.shells < 6) { f.shells++; shell(p, e.x + e.w / 2 + (Math.random() - 0.5) * 50, e.y + e.h / 2, 0.3, 1000); }
                }
                for (const dr of [...(creatorDrones || []), ...(e.drones || [])]) {
                    if (!dr || dr.active === false || dr.owner === p || typeof dr.x !== 'number') continue;
                    if (a % 20 !== 0) continue;
                    if (typeof dr.takeDamage === 'function') dr.takeDamage(1, p); else if (typeof dr.hp === 'number') dr.hp -= 1;
                    K.fx(p, 'aaaFlak', 14, { sx, sy, x: dr.x + (dr.w || 0) / 2, y: dr.y + (dr.h || 0) / 2 });
                }
            }
            // 8 quả pháo kích rơi theo địch (0.9s cảnh báo)
            if (a % 28 === 6 && a < 230) {
                const dmg = 0.4 * (p.damage + (p.dmgBuff || 0));
                shell(p, e.x + e.w / 2 + (e._vx || 0) * 12, e.y + e.h / 2, dmg, 900);
            }
            // 2+4: kèm Mưa Tên Lửa
            if (combo(p, '2+4') && (a === 20 || a === 140))
                for (let k = 0; k < 3; k++) { const lt = laneTargetPoint(e, 110); shell(p, lt.x, lt.y, 0.35 * (p.damage + (p.dmgBuff || 0)), 1000); }
        },
        draw(f) {
            // đèn pha quét trời (dưới xe)
            const p = S.owner(f), a = S.age(f), env = S.env(f, 18, 24), W = canvas.width, H = canvas.height;
            const baseY = p.id === 1 ? H + 10 : -10, dir = p.id === 1 ? -1 : 1;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const [bx, ph] of [[W * 0.12, 0], [W * 0.88, 2.2]]) {
                const ang = Math.PI / 2 * dir + Math.sin(a * 0.035 + ph) * 0.55;
                const L = H * 1.05, spread = 0.11;
                const g = ctx.createLinearGradient(bx, baseY, bx + Math.cos(ang) * L, baseY + Math.sin(ang) * L);
                g.addColorStop(0, 'rgba(254,243,199,0.32)'); g.addColorStop(1, 'rgba(254,243,199,0)');
                ctx.globalAlpha = env; ctx.fillStyle = g;
                ctx.beginPath(); ctx.moveTo(bx, baseY);
                ctx.lineTo(bx + Math.cos(ang - spread) * L, baseY + Math.sin(ang - spread) * L);
                ctx.lineTo(bx + Math.cos(ang + spread) * L, baseY + Math.sin(ang + spread) * L);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();
        },
        over(f) {
            const p = S.owner(f), e = S.foe(f), a = S.age(f), env = S.env(f, 18, 24), W = canvas.width, H = canvas.height;
            // trời báo động đỏ: tối + nhịp còi ở hai mép
            S.tint('#1f0505', 0.3 * env);
            const siren = 0.5 + 0.5 * Math.sin(a * 0.22);
            S.edgeGlow(f.side, 'rgba(239,68,68,0.7)', env * (0.45 + 0.4 * siren), 110);
            S.edgeGlow(f.side === 1 ? 2 : 1, 'rgba(239,68,68,0.5)', env * 0.35 * (1 - siren), 70);
            // pháo sáng đỏ rơi chậm trên làn địch
            const n = S.n(5);
            for (let i = 0; i < n; i++) {
                const ph = ((a * 0.006) + S.R(i * 3.1)) % 1;
                const fx = 30 + S.R(i * 7.7) * (W - 60) + Math.sin(a * 0.05 + i) * 10;
                const top = e.id === 2;
                const fy = top ? 10 + ph * (e.y + 80) : H - 10 - ph * (H - e.y + 60);
                S.glow(fx, fy, 26, 'rgba(248,113,113,0.85)', env * (1 - ph) * 0.9);
                ctx.save(); ctx.globalAlpha = env * (1 - ph); ctx.fillStyle = '#fff1f2';
                ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(248,113,113,0.4)'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + (top ? -24 : 24)); ctx.stroke();
                ctx.restore();
            }
            // lưới đạn vạch (tracer) bắn chéo lên trời từ xe
            const sx = p.x + p.w / 2, sy = p.id === 1 ? p.y : p.y + p.h, dir = p.id === 1 ? -1 : 1;
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
            for (let i = 0; i < S.n(8); i++) {
                const t = (a * 9 + i * 41) % 260, ang = -0.55 + S.R(i + Math.floor((a * 9 + i * 41) / 260) * 13) * 1.1;
                const x0 = sx + Math.sin(ang) * t, y0 = sy + dir * Math.cos(ang) * t;
                ctx.globalAlpha = env * (1 - t / 260); ctx.strokeStyle = i % 2 ? AMBER : '#fb923c'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - Math.sin(ang) * 16, y0 - dir * Math.cos(ang) * 16); ctx.stroke();
            }
            ctx.restore();
            S.ring(sx, p.y + p.h / 2, p.w * 0.9 + 3 * siren, RED, 2, env * 0.8);
            S.text(`BẮN HẠ ${p.evoPilot ? p.evoPilot.downs : 0}`, sx + (sx > W - 80 ? -50 : 50), p.y + p.h / 2 + 4, 10, AMBER, env);
        },
    };
    // Băng tên + nút Skill: EvoFx.theme ở cuối file (một băng duy nhất)
})();

// ===== Nhận diện nút Skill / băng tên Tuyệt Kỹ (chỉ vẽ) =====
EvoFx.theme('aaa', {
    c1: '#f97316', c2: '#ef4444', dark: '#1f0a05', slogan: 'Còi báo động — bầu trời là của ta',
    sfx: [[0, 620, 'square', 0.25, 0.06], [250, 780, 'square', 0.25, 0.06], [500, 620, 'square', 0.25, 0.06]],
    icon(g, mode) {
        if (mode === 'ult') { // lưới phòng không
            g.lineWidth = 1.6; for (const v of [-6, 0, 6]) { g.beginPath(); g.moveTo(v, -11); g.lineTo(v, 11); g.moveTo(-11, v); g.lineTo(11, v); g.stroke(); }
            for (const [x, y] of [[-6, -6], [6, 0], [0, 6]]) { g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); }
        } else { // tâm ngắm khai hoả
            g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(0, -12); g.lineTo(0, -4); g.moveTo(0, 4); g.lineTo(0, 12); g.moveTo(-12, 0); g.lineTo(-4, 0); g.moveTo(4, 0); g.lineTo(12, 0); g.stroke();
            g.beginPath(); g.arc(0, 0, 2, 0, Math.PI * 2); g.fill();
        }
    },
});
