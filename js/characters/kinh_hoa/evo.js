// ==========================================
// KÍNH HOA THỦY NGUYỆT (kinh_hoa) — Evo 3 / Evo 4 có LỰA CHỌN NHÁNH (EVO_BRANCHES.kinh_hoa, js/data/evolutions.js)
// ------------------------------------------
// Evo 3 A "SẮC HOA NỞ RỘ" / B "TRĂNG MỜ ẢO ẢNH": xử lý trong logic.js (khBr(p, 3)).
// Evo 4 A "KÍNH ẢO ẢNH": Skill gọi 2 ảnh gương 5s (p.khImgT) — mỗi phát hoa, ảnh bắn cùng dạng 40% dame.
//   Tuyệt Kỹ VẠN HOA KÍNH: 4 ảnh gương dàn ngang làn bắn đủ 5 dạng (45% dame), kết bằng Bóng Hoa khổng lồ xuyên thấu.
// Evo 4 B "MẶT NƯỚC PHẢN CHIẾU · CHUYỂN": bản sao vĩnh viễn; Skill (CD 6s) chuyển dạng Kính Hoa <-> bản sao
//   (kính máu giữ nguyên khi chuyển; kính vỡ -> khoá 20s). Tuyệt Kỹ LÃNH ĐỊA · TRĂNG TRONG NƯỚC (8s):
//   +25% dame, −20% sát thương nhận (bọc takeDamage ở logic.js qua p.khDomT); KIẾM GƯƠNG rơi xuống làn địch
//   (vòng cảnh báo 0.6s) hoặc cắm xuống làn mình — chạm để nhặt: phát kế tiếp cường hoá ngẫu nhiên (p.khEmp).
// Hiệu ứng dùng EvoPilotFx (đã có trong NET_CLASSES), kind 'kh*'; dữ liệu thuần.
// ==========================================
const KH_ULT_A_T = 300, KH_DOM_T = 480, KH_SWORD_WARN = 36;

if (typeof FEATURE_EVO34 !== 'undefined' && FEATURE_EVO34) (function () {
    const K = EvoBodyKit;
    const W = () => canvas.width;
    const laneY = p => p.y + p.h / 2;

    K.register('kinh_hoa', {
        setup(p) { },
        skill(p) {
            const br = khBr(p, 4) || 'a';
            if (br === 'b') {
                if (p.khLock > 0 || p.hp <= 0) return false;
                if (p.khSave) { khExitCopy(p, 'switch'); EvoSystem.gain(p, 'custom', 4); return; }
                const e = khEnemy(p);
                if (!e || e.hp <= 0) return false;
                if (!khCanCopyBody(e.weapon)) { if (p.khCd > 0) return false; khMirrorClash(p, e); return; }
                khEnterCopy(p, e, p.khGlassKeep);
                p.khHoldUsed = 1;
                return;
            }
            if (p.khSave) return false;
            p.khImgT = 300;
            khText(p, '🪞 KÍNH ẢO ẢNH', KH_SILVER, 13, 22);
            spawnSparkParticles(khImgX(p, -1), laneY(p), KH_SILVER, 10);
            spawnSparkParticles(khImgX(p, 1), laneY(p), KH_SILVER, 10);
            EvoA.sfx('playPowerup');
        },
        ultimate(p) {
            const br = khBr(p, 4) || 'a';
            EvoA.budget(p, 0.6);
            if (br === 'b') {
                p.khDomT = KH_DOM_T;
                K.fx(p, 'khDom', KH_DOM_T, { n: 0, seed: (p.khTick || 0) % 97 });
                triggerScreenShake(4, 10);
                EvoA.sfx('playPowerup');
                return;
            }
            EvoA.cap(p, KH_ULT_A_T + 60);
            K.fx(p, 'khUltA', KH_ULT_A_T, { k: 0, seed: (p.khTick || 0) % 97 });
            triggerScreenShake(3, 8);
        },
        bot(p, e, aligned, inp, t) { },
        botSkill(p, e) {
            if ((khBr(p, 4) || 'a') === 'b') return !(p.khLock > 0) && !!e && khCanCopyBody(e.weapon) && e.hp > 0;
            return Math.abs(khCx(p) - khCx(e)) < 90;
        },
    });

    // ---------- Tuyệt Kỹ A: VẠN HOA KÍNH ----------
    const ULT_XS = [0.14, 0.36, 0.64, 0.86];
    EvoBodyKit.effects.khUltA = {
        update(f, p) {
            const age = f.maxLife - f.life;
            if (!p || p.hp <= 0 || gameState.phase !== 'playing') return;
            if (age > 20 && age < f.maxLife - 50 && age % 24 === 0) {
                ULT_XS.forEach((fx, i) => {
                    const x = fx * W(), form = (f.k + i) % 4; // 4 dạng đầu; Bóng Hoa dành cho đòn kết
                    const b = khFireForm(p, form, 0.45, x, true);
                    if (b) b.khs = 1;
                    spawnSparkParticles(x, khMuzzle(p), KH_PINK, 3);
                });
                f.k++;
            }
            if (age === f.maxLife - 30) {
                const b = khSpawn(p, { cx: khCx(p), w: 84, h: 22, vy: khDir(p) * C.bulletSpeed * 1.4, dmg: p.damage * 2.5, khF: 4, isPiercing: true, khDist: 0, khShards: 0, khs: 1 });
                b.khBig = 1;
                triggerScreenShake(8, 12);
                EvoA.sfx('playExplosion');
            }
        },
        draw(f) {
            const p = f.side === 1 ? p1 : p2;
            if (!p) return;
            const age = f.maxLife - f.life, k = Math.min(1, age / 20, f.life / 20);
            ULT_XS.forEach((fx, i) => {
                const x = fx * W() - p.w / 2;
                const fake = { x, y: p.y, w: p.w, h: p.h, id: p.id, weapon: 'kinh_hoa', hp: 1, upgrades: [], hasUpgrade: () => false, khMuzzle: (age % 24) < 6 ? 10 : 0 };
                ctx.save(); ctx.globalAlpha *= 0.5 * k; drawTankArt(fake, null); ctx.restore();
                ctx.save(); ctx.globalAlpha *= 0.7 * k; khGlowOn(KH_SILVER, 10); ctx.strokeStyle = KH_SILVER; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.ellipse(x + p.w / 2, p.y + p.h / 2, p.w * 0.85, p.h * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
                // hoa sen xoay dưới ảnh
                ctx.translate(x + p.w / 2, p.y + p.h / 2); ctx.rotate(age * 0.04 + i);
                for (let j = 0; j < 6; j++) { ctx.save(); ctx.rotate(j * Math.PI / 3); ctx.translate(0, -p.w * 0.85); khPetal(6, 2.4, KH_PINK); ctx.restore(); }
                ctx.restore();
            });
        },
    };

    // ---------- Tuyệt Kỹ B: LÃNH ĐỊA · TRĂNG TRONG NƯỚC ----------
    EvoBodyKit.effects.khDom = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e || p.hp <= 0 || gameState.phase !== 'playing') return;
            if (age > 24 && f.life > 40 && age % 30 === 0) {
                const r = khRng(p);
                if (r < 0.68 && e.hp > 0) {
                    const pt = laneTargetPoint(e, 46);
                    K.fx(p, 'khSword', KH_SWORD_WARN + 16, { x: pt.x, y: pt.y, tx: pt.x, ty: pt.y });
                } else {
                    const x = 20 + khRng(p) * (W() - 40);
                    K.fx(p, 'khPick', f.life + 120, { x, y: laneY(p), land: 24, got: 0 });
                }
            }
        },
        draw(f) {
            const age = f.maxLife - f.life, k = Math.min(1, age / 30, f.life / 30), H = canvas.height, Wd = W();
            ctx.save();
            ctx.globalAlpha *= k;
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, 'rgba(30,20,70,0.35)'); g.addColorStop(0.5, 'rgba(14,40,70,0.28)'); g.addColorStop(1, 'rgba(30,20,70,0.35)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, H);
            // gợn nước
            ctx.lineWidth = 1;
            for (let i = 0; i < 9; i++) {
                const y = H * (0.06 + i * 0.11) + Math.sin(age * 0.04 + i) * 4;
                ctx.strokeStyle = 'rgba(103,232,249,0.18)';
                ctx.beginPath(); for (let x = 0; x <= Wd; x += 14) ctx.lineTo(x, y + Math.sin(x * 0.04 + age * 0.08 + i) * 3); ctx.stroke();
            }
            // trăng tròn giữa sân + bóng trăng
            const mx = Wd * 0.5, my = H * 0.5;
            khGlowOn(KH_MOON, 34);
            const mg = ctx.createRadialGradient(mx - 6, my - 6, 3, mx, my, 26); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, 'rgba(196,181,253,0.85)');
            ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = 'rgba(226,232,240,0.3)';
            for (let i = 1; i <= 3; i++) { const rr = 22 + ((age * 0.6 + i * 20) % 60); ctx.globalAlpha = k * (1 - (rr - 22) / 60) * 0.6; ctx.beginPath(); ctx.ellipse(mx, my, rr * 1.6, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
            ctx.restore();
        },
    };
    // Kiếm gương rơi xuống làn địch (vòng cảnh báo 0.6s)
    EvoBodyKit.effects.khSword = {
        update(f, p) {
            const age = f.maxLife - f.life, e = p && khEnemy(p);
            if (!p || !e) return;
            if (age === KH_SWORD_WARN) {
                if (e.hp > 0 && Math.abs(khCx(e) - f.tx) <= 24 + e.w / 2 && Math.abs(e.y + e.h / 2 - f.ty) < 40) {
                    EvoA.hit(p, e, p.damage * 1.1, 0, { isPiercing: true });
                }
                if (typeof hitWorldObjects === 'function') hitWorldObjects(p, f.tx, f.ty, 26, p.damage * 0.8, 'blade');
                explosions.push(new Explosion(f.tx, f.ty, 30, 'rgba(226,232,240,', 0, p));
                spawnSparkParticles(f.tx, f.ty, KH_SILVER, 8);
            }
        },
        draw(f) {
            const age = f.maxLife - f.life;
            ctx.save();
            if (age < KH_SWORD_WARN) {
                const k = age / KH_SWORD_WARN;
                ctx.strokeStyle = `rgba(196,181,253,${0.45 + 0.5 * k})`; ctx.fillStyle = `rgba(196,181,253,${0.08 + 0.15 * k})`; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(f.tx, f.ty, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.arc(f.tx, f.ty, 26 * k, 0, Math.PI * 2); ctx.stroke();
                khDrawMirrorSword(f.tx, f.ty - 160 * (1 - k) - 20 * (1 - k), 1, 0.4 + 0.6 * k);
            } else {
                khDrawMirrorSword(f.tx, f.ty - 4, 1, Math.max(0, f.life / 16));
            }
            ctx.restore();
        },
    };
    // Kiếm gương cắm trên làn mình — chạm để nhặt
    EvoBodyKit.effects.khPick = {
        update(f, p) {
            const age = f.maxLife - f.life;
            if (!p || f.got || age < f.land || p.hp <= 0) return;
            if (Math.abs(khCx(p) - f.x) <= p.w / 2 + 8) {
                const kinds = ['moon', 'pierce', 'echo'];
                p.khEmp = kinds[Math.floor(khRng(p) * 3)];
                f.got = 1; f.active = false;
                spawnSparkParticles(f.x, f.y, KH_MOON, 12);
                khText(p, '🗡 KIẾM GƯƠNG', KH_MOON, 12, 30);
                EvoA.sfx('playPowerup');
            }
        },
        draw(f) {
            const age = f.maxLife - f.life, side = f.side;
            const fall = Math.min(1, age / f.land), dirIn = side === 1 ? -1 : 1;
            const y = f.y + dirIn * 0 - (1 - fall) * 140 * (side === 1 ? 1 : -1);
            ctx.save();
            ctx.globalAlpha *= Math.min(1, f.life / 30);
            khDrawMirrorSword(f.x, y, side === 1 ? 1 : -1, 1, true);
            if (fall >= 1) { // ánh sáng "sức mạnh ẩn"
                ctx.strokeStyle = 'rgba(196,181,253,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
                ctx.beginPath(); ctx.arc(f.x, f.y, 12 + Math.sin(age * 0.15) * 2, 0, Math.PI * 2); ctx.stroke();
                ctx.setLineDash([]); ctx.fillStyle = '#ede9fe'; ctx.font = 'bold 9px Orbitron, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText('?', f.x, f.y + (side === 1 ? 24 : -18));
            }
            ctx.restore();
        },
    };

    EvoFx.theme('kinh_hoa', {
        c1: KH_MOON, c2: KH_PINK, dark: '#120a24', slogan: 'Hoa trong gương, trăng dưới nước',
        sfx: [[0, 1046, 'sine', 0.2, 0.08], [80, 1318, 'sine', 0.25, 0.08], [160, 1568, 'triangle', 0.4, 0.07], [300, 196, 'sine', 0.6, 0.12]],
        icon(g, mode) {
            if (mode === 'ult') { // trăng tròn trên mặt nước
                g.beginPath(); g.arc(0, -3, 8, 0, Math.PI * 2); g.fill();
                g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11, 8); g.quadraticCurveTo(-5, 5, 0, 8); g.quadraticCurveTo(5, 11, 11, 8); g.stroke();
            } else { // gương + hoa
                g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2); g.stroke();
                for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -4, 2, 4, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
            }
        },
    });

    // Đang là bản sao: Skill / Nộ / giao diện vẫn của Kính Hoa
    window.addEventListener('load', () => {
        const asSelf = (fn) => function (p, ...a) {
            if (p && p.khSave) { const w = p.weapon; p.weapon = 'kinh_hoa'; try { return fn.call(this, p, ...a); } finally { p.weapon = w; } }
            return fn.call(this, p, ...a);
        };
        EvoSystem.config = asSelf(EvoSystem.config);
        EvoFx.get = asSelf(EvoFx.get);
    });
})();

// Kiếm gương (vẽ)
function khDrawMirrorSword(x, y, dir, a, stuck) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, dir); ctx.globalAlpha *= a;
    khGlowOn(KH_MOON, 12);
    const g = ctx.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, '#94a3b8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(3, -18); ctx.lineTo(0, -22); ctx.lineTo(-3, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = KH_MOON; ctx.fillRect(-6, -24, 12, 2.4);
    ctx.fillStyle = KH_PINK; ctx.fillRect(-1.3, -31, 2.6, 7);
    if (stuck) { ctx.fillStyle = 'rgba(103,232,249,0.4)'; ctx.beginPath(); ctx.ellipse(0, 6, 8, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
}
