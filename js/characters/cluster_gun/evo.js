// ==========================================
// Pháo Phân Mảnh (cluster_gun) — Evo 3 / Evo 4 (Skill + Nộ + Tuyệt Kỹ)
// ------------------------------------------
// Evo 3 LÁI MẢNH: khi có đạn Phân Mảnh đang bay (≥ 0.25s), GIỮ Bắn -> vào chế độ lái: ←/→ xoay hướng toả
//   mảnh (mũi tên ngắm trên viên đạn, xe đứng yên), NHẢ = tách theo hướng đã chọn (1+3: mảnh nhanh x1.4).
//   Nhấp nhanh vẫn tách sớm thẳng; không có đạn đang bay thì giữ vẫn đổi chế độ như cũ.
// Evo 4 TÁCH DÂY CHUYỀN (CD 10s): mọi mảnh đang bay tách thêm 1 lần (mỗi mảnh -> 3, 2+3: 5), mỗi mảnh con 60% dame.
//   Không có mảnh nào -> không tiêu CD.  Nộ: +2 mỗi mảnh trúng, +15 mỗi lần Dễ Vỡ bị kích nổ.
// Tuyệt Kỹ SAO CHỔI PHÂN MẢNH: viên mẹ khổng lồ treo giữa sân 3s, nứt sáng dần và liên tục nhả mảnh 360°
//   (2/3 mảnh về nửa sân địch). Trần 60% Max HP địch. 1234: vỡ tung cuối cùng thành 24 mảnh tách dây chuyền.
// Trạng thái thuần trên p.evoPilot / EvoPilotFx (kind cg*).
// ==========================================
const CG_STEER_T = 10, CG_COMET = 200;

if (FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    function armed(p) { return p.bullets.find(b => b.hook === 'cluster_gun' && b.cgK === 'split' && b.cgT >= CG_ARM); }
    // Nộ: mảnh trúng / Dễ Vỡ kích nổ
    const H = BulletHooks.registry.cluster_gun, hit = H.hit;
    H.hit = function (b, o, v) {
        if (o && v && o.evoPilot && o.weapon === 'cluster_gun' && b.cgK === 'frag') EvoSystem.gain(o, 'frag', 2);
        return hit.apply(this, arguments);
    };
    const shatter = cgShatter;
    cgShatter = function (p) { if (p.evoPilot) EvoSystem.gain(p, 'fragile', 15); return shatter.apply(this, arguments); };

    function splitAimed(p, b, ang) {
        const n = cgSplitN(p), x = b.x + b.w / 2, y = b.y + b.h / 2;
        const half = cgFull(p) ? 0.46 : (cgE2(p) ? 0.36 : 0.25);
        const fwd = (cgDir(p) < 0 ? -Math.PI / 2 : Math.PI / 2) + ang;
        const n0 = p.bullets.length;
        cgSpawnFrags(p, x, y, n, fwd, half, b.dmg * 1.5 / n, 0);
        if (K.combo(p, '1+3')) for (const f of p.bullets.slice(n0)) { f.vx *= 1.4; f.vy *= 1.4; }
        explosions.push(new Explosion(x, y, 30, 'rgba(255, 159, 28,', 0, p));
        spawnSparkParticles(x, y, CG_SPLIT_C, 10);
        addFloatingText(x, y + (p.id === 1 ? -10 : 14), 'LÁI MẢNH!', CG_SPLIT_C, 11);
        cgSfx('playExplosion');
    }
    K.register('cluster_gun', {
        balance: { // docs/evo-pilot/cluster_gun.md
            '1+3': { hp: 2.6, damage: 1.5 },
            '2+3': { hp: 1.6, damage: 1.2 },
            '3+4': { hp: 1.1 },
            '1+2+3+4': { hp: 0.3, damage: 0.4, taken: 1.5 },
        },
        setup(p) { Object.assign(p.evoPilot, { steer: 0, ang: 0, hold: 0, budget: undefined }); },
        update(p, inp) {
            const d = p.evoPilot;
            if (d.steer) {
                const b = armed(p);
                if (!b) { d.steer = 0; d.ang = 0; return; } // đã tự tách giữa sân
                if (!b.cgSlow) { b.cgSlow = 1; b.vy *= 0.3; } // đạn chậm lại khi đang lái
                const turn = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
                d.ang = Math.max(-1.1, Math.min(1.1, d.ang + turn * 0.05 * (p.id === 1 ? 1 : -1)));
            }
        },
        shoot(p, inp) {
            const d = p.evoPilot;
            if (!K.has(p, 3)) return false;
            if (d.steer) {
                if (inp.s) return true;
                const b = armed(p);
                if (b) { p.bullets.splice(p.bullets.indexOf(b), 1); splitAimed(p, b, d.ang); }
                d.steer = 0; d.ang = 0; d.hold = 0;
                p.cgPrevS = false; p.cgHold = 0; p.cgHoldUsed = false; p.cgSplitTap = false;
                return true;
            }
            // giữ khi có đạn đang bay -> vào lái (không đổi chế độ, không tách sớm)
            if (inp.s && armed(p)) {
                d.hold++;
                if (d.hold >= CG_STEER_T) { d.steer = 1; d.ang = 0; d.botT = 0; return true; }
                return true; // chờ đủ để phân biệt nhấp / giữ
            }
            if (!inp.s && d.hold > 0) { // nhấp nhanh -> tách sớm thẳng như gốc
                d.hold = 0;
                if (armed(p)) { cgEarlySplit(p); p.cgPrevS = false; return true; }
            }
            d.hold = 0;
            return false;
        },
        skill(p) {
            const frags = p.bullets.filter(b => b.hook === 'cluster_gun' && b.cgK === 'frag');
            if (!frags.length) return false;
            const n = K.combo(p, '2+3') ? 5 : 3;
            for (const b of frags) {
                p.bullets.splice(p.bullets.indexOf(b), 1);
                const sp = Math.hypot(b.vx, b.vy) || CG_FRAG_V, a0 = Math.atan2(b.vy, b.vx), x = b.x + b.w / 2, y = b.y + b.h / 2;
                for (let i = 0; i < n; i++) {
                    const a = a0 + (i / (n - 1) - 0.5) * 0.7;
                    spawnBullet(p, { x: x - 3, y: y - 3, w: 6, h: 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: b.dmg * 0.6, hook: 'cluster_gun', cgK: 'frag', cgM: b.cgM, cgB: b.cgB || 0, cgT: 0 });
                }
                spawnSparkParticles(x, y, CG_GOLD, 3);
            }
            K.fx(p, 'cgChain', 26, { pts: frags.slice(0, 16).map(b => [Math.round(b.x), Math.round(b.y)]) });
            cgSfx('playExplosion');
            triggerScreenShake(3, 6);
        },
        ultimate(p) {
            EvoA.budget(p, 0.6); EvoA.cap(p, CG_COMET + 80);
            K.fx(p, 'cgComet', CG_COMET, { x: canvas.width / 2, y: canvas.height / 2, seed: (Math.random() * 999) | 0, n: 0 });
            triggerScreenShake(5, 12);
        },
        bot(p, e, aligned, inp, t) {
            const d = p.evoPilot;
            if (d.steer) { // lái về phía địch rồi nhả
                const b = armed(p);
                if (b) {
                    const want = Math.atan2(EvoA.cx(e) - (b.x + b.w / 2), Math.abs(EvoA.cy(e) - b.y)) * (p.id === 1 ? 1 : -1);
                    const inc = d.ang < want - 0.06, dec = d.ang > want + 0.06; // P2: phím trái tăng góc
                    inp.r = p.id === 1 ? inc : dec; inp.l = p.id === 1 ? dec : inc;
                    inp.s = Math.abs(d.ang - want) > 0.08 && (d.botT = (d.botT || 0) + 1) < 60;
                } else inp.s = false;
            } else if (K.has(p, 3) && armed(p)) inp.s = Math.abs(EvoA.cx(p) - EvoA.cx(e)) > 50; // lệch cột thì lái, không thì để tự tách
        },
        botSkill(p) { return p.bullets.filter(b => b.hook === 'cluster_gun' && b.cgK === 'frag').length >= 3; },
    });
    // EvoBodyKit chưa nối hook speed: bọc trực tiếp
    const old = CharHooks.registry.cluster_gun, sp = old.speed;
    old.speed = function (s) { if (this.evoPilot && this.evoPilot.steer) return 0; return sp ? sp.call(this, s) : s; };

    // ---------- Sao Chổi Phân Mảnh ----------
    EvoBodyKit.effects.cgComet = {
        update(f, p) {
            const age = f.maxLife - f.life, e = K.enemy(p);
            if (!e || age < 24 || age % 4 !== 0 || f.life < 8) return;
            const toE = Math.atan2(EvoA.cy(e) - f.y, EvoA.cx(e) - f.x);
            const spd = cgFragSpeed(p) * 0.9, dmg = p.damage * 0.35;
            for (let i = 0; i < 3; i++) {
                f.n++;
                const a = i < 2 ? toE + (EvoA.R(f.seed, f.n) - 0.5) * 0.45 : f.n * 0.618 * Math.PI * 2;
                spawnBullet(p, { x: f.x - 3 + Math.cos(a) * 30, y: f.y - 3 + Math.sin(a) * 30, w: 6, h: 6, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, dmg, hook: 'cluster_gun', cgK: 'frag', cgM: 0, cgB: cgBounces(p), cgT: 0 });
            }
            if (f.life <= 10 && K.combo(p, '1+2+3+4')) f.final = 1;
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2, age = f.maxLife - f.life, a = EvoA.cine(age, f.maxLife, 20, 16);
            const R = 34 * EvoFx.ease(Math.min(1, age / 22)) + 3 * Math.sin(age * 0.3);
            ctx.save();
            EvoA.dim(0.4 * a, '25,10,2');
            ctx.globalCompositeOperation = 'lighter';
            EvoA.bloom(f.x, f.y, R * 3, '255,159,28', 0.5 * a);
            ctx.globalCompositeOperation = 'source-over';
            // viên mẹ
            const g = ctx.createRadialGradient(f.x - R * 0.3, f.y - R * 0.3, 2, f.x, f.y, R);
            g.addColorStop(0, '#fff7d6'); g.addColorStop(0.4, '#ff9f1c'); g.addColorStop(1, '#7c2d12');
            ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, Math.PI * 2); ctx.fill();
            // vết nứt sáng lan dần
            const crack = Math.min(1, age / (f.maxLife * 0.8));
            ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2; EvoA.glow('#fde047', 12);
            for (let i = 0; i < 7; i++) {
                const an = i * 0.9 + EvoA.R(f.seed, i) * 0.5, L = R * crack;
                ctx.beginPath(); ctx.moveTo(f.x, f.y);
                ctx.lineTo(f.x + Math.cos(an) * L * 0.5 + 3, f.y + Math.sin(an) * L * 0.5);
                ctx.lineTo(f.x + Math.cos(an + 0.25) * L, f.y + Math.sin(an + 0.25) * L); ctx.stroke();
            }
            ctx.shadowBlur = 0;
            // vành mảnh quay quanh
            const n = Math.round(14 * EvoA.pm());
            for (let i = 0; i < n; i++) {
                const an = i / n * Math.PI * 2 + age * 0.06, r = R + 14 + 6 * Math.sin(age * 0.2 + i);
                ctx.fillStyle = i % 2 ? CG_SPLIT_C : CG_FRAG_C;
                ctx.fillRect(f.x + Math.cos(an) * r - 2, f.y + Math.sin(an) * r - 2, 4, 4);
            }
            // đuôi sao chổi
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a;
            ctx.fillStyle = '#ff9f1c';
            ctx.beginPath(); ctx.moveTo(f.x - R * 0.8, f.y); ctx.quadraticCurveTo(f.x - R * 3, f.y - R * 0.3, f.x - R * 4.5, f.y - R * 1.2); ctx.quadraticCurveTo(f.x - R * 2.6, f.y + R * 0.2, f.x - R * 0.6, f.y + R * 0.7); ctx.fill();
            ctx.restore();
        },
    };
    // 1234: vỡ tung cuối -> 24 mảnh về phía địch; xử lý khi fx kết thúc
    const fxUpd = EvoPilotFx.prototype.update;
    EvoPilotFx.prototype.update = function () {
        if (this.kind === 'cgComet' && this.active && this.life === 1 && this.final) {
            const p = this.side === 1 ? p1 : p2, e = K.enemy(p);
            if (p && e) {
                cgSpawnFrags(p, this.x, this.y, 24, Math.atan2(EvoA.cy(e) - this.y, EvoA.cx(e) - this.x), 1.2, p.damage * 0.18, 0);
                explosions.push(new Explosion(this.x, this.y, 80, 'rgba(255, 159, 28,', 0, p));
                triggerScreenShake(9, 14);
            }
        }
        return fxUpd.apply(this, arguments);
    };
    EvoBodyKit.effects.cgChain = {
        draw(f) {
            const k = 1 - f.life / f.maxLife;
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            for (const [x, y] of f.pts || []) {
                EvoA.ring(x + 3, y + 3, 4 + k * 16, '#fde047', 2 * (1 - k) + 0.5, 1 - k, 8);
                for (let i = 0; i < 3; i++) { const an = i * 2.1 + k; ctx.strokeStyle = `rgba(232,121,249,${1 - k})`; ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 3 + Math.cos(an) * 14 * k, y + 3 + Math.sin(an) * 14 * k); ctx.stroke(); }
            }
            ctx.restore();
        },
    };
    // Mũi tên lái mảnh trên viên đạn
    EvoFx.body('cluster_gun', {
        over(p) {
            const d = p.evoPilot;
            if (!d || !d.steer) return;
            const b = armed(p);
            if (!b) return;
            const x = b.x + b.w / 2, y = b.y + b.h / 2, fwd = (p.id === 1 ? -Math.PI / 2 : Math.PI / 2) + d.ang;
            const half = cgFull(p) ? 0.46 : (cgE2(p) ? 0.36 : 0.25);
            ctx.fillStyle = 'rgba(255,159,28,0.18)';
            ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 90, fwd - half, fwd + half); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = CG_SPLIT_C; ctx.lineWidth = 2; EvoA.glow(CG_SPLIT_C, 10); ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(fwd) * 90, y + Math.sin(fwd) * 90); ctx.stroke(); ctx.setLineDash([]);
            ctx.save(); ctx.translate(x + Math.cos(fwd) * 92, y + Math.sin(fwd) * 92); ctx.rotate(fwd);
            ctx.fillStyle = CG_GOLD; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.fill(); ctx.restore();
        },
    });
})();

EvoFx.theme('cluster_gun', {
    c1: '#ff9f1c', c2: '#e879f9', dark: '#1c0c03', slogan: 'Một vỡ thành trăm — trời mưa mảnh thép',
    sfx: [[0, 90, 'sawtooth', 0.6, 0.16], [200, 1200, 'square', 0.05, 0.05], [260, 1500, 'square', 0.05, 0.05], [320, 1800, 'square', 0.05, 0.05]],
    icon(g, mode) {
        if (mode === 'ult') { // sao chổi nứt
            g.beginPath(); g.arc(3, -3, 7, 0, Math.PI * 2); g.fill();
            g.save(); g.strokeStyle = '#1c0c03'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(3, -3); g.lineTo(7, -7); g.moveTo(3, -3); g.lineTo(-1, 1); g.moveTo(3, -3); g.lineTo(8, 0); g.stroke(); g.restore();
            g.lineWidth = 2; g.beginPath(); g.moveTo(-3, 3); g.lineTo(-12, 12); g.moveTo(0, 5); g.lineTo(-6, 12); g.moveTo(-5, 0); g.lineTo(-12, 6); g.stroke();
        } else { // 1 tách 3 tách 9
            g.beginPath(); g.arc(0, 8, 3, 0, Math.PI * 2); g.fill();
            for (const x of [-7, 0, 7]) { g.beginPath(); g.arc(x, -1, 2.2, 0, Math.PI * 2); g.fill(); }
            for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-11 + i * 2.75, -10, 1.2, 0, Math.PI * 2); g.fill(); }
            g.lineWidth = 1.2; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(0, 6); g.lineTo(x, 1); g.stroke(); }
        }
    },
});
