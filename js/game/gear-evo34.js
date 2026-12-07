// ==========================================
// G.E.A.R hỗ trợ Evo 3/4 / Skill / Nộ (#153 – #168) — kế hoạch docs/KE_HOACH_EVO_3_4.md mục 2 (số 3 → 18)
// ------------------------------------------
// Dữ liệu thẻ: js/data/gears.js (chỉ đẩy vào GEARS khi FEATURE_EVO34).
// File này: điều kiện xuất hiện (gearEvo34Cond), hiệu ứng (bọc EvoSystem.gain/tick/ready, EvoBodyKit.hit,
// shopItemPrice, fullEvoDescription, triggerFatalCinematic...) và hiệu ứng hình (kiểu mới của GearProcFx).
// Mọi trạng thái mới là trường số thuần trên Player (gear34*, rageExtraUnits) -> NetState tự đồng bộ.
// Hiệu ứng hình dùng GearProcFx (đã có trong NET_CLASSES) -> guest online thấy giống host.
// ==========================================

// Body có Tuyệt Kỹ kết liễu (điều kiện phụ theo % máu) — dùng cho Lưỡi Hái & Bùa Hộ Mệnh.
const GEAR34_FINISHER_BODIES = ['tank', 'ice', 'prism', 'sniper', 'berserker', 'one_punch', 'shotgun', 'lazer_charge', 'wind_slash', 'acid', 'ghost', 'furnace', 'revolver', 'basic'];

// Điều kiện tung Tuyệt Kỹ giảm 1 nấc (Điều Kiện Nới Lỏng)
const GEAR34_LOOSE = {
    engineer: p => typeof engPilotTurrets === 'function' && engPilotTurrets(p).length >= 2,
    sniper: p => ((p.evoPilot && p.evoPilot.hits) || 0) >= 1,
    berserker: p => p.hp <= p.maxHp * 0.6,
    one_punch: p => (p.opExc || 0) >= (EvoBodyKit.combo(p, '1+2+3+4') ? 60 : 80),
    revolver: p => typeof REV_CYL !== 'undefined' && p.ammo >= REV_CYL - 1 && !p.revReloading && !p.revFanPhase,
};

function gear34Has(p, id) { return !!(FEATURE_EVO34 && p && typeof p.hasGear === 'function' && p.hasGear(id)); }
function gear34Auth() { return typeof EvoSystem !== 'undefined' && EvoSystem.authoritative(); }
// Body có Skill/Nộ (có Evo 4 trong danh sách hoặc là Cơ Bản MAIN)
function gear34RageBody(p) {
    if (!FEATURE_EVO34 || !p) return false;
    const body = p.weapon || 'basic';
    if (body === 'basic' && !evoIsMainBasic(p)) return false;
    return bodyEvos(body).some(e => e.evoSlot === 4 && e.skill);
}
// Người chơi còn có thể sở hữu đủ các Evo ở các ô `slots` không (đã có, hoặc còn đủ ô Evo trống để mua)
function gear34CanReach(p, slots) {
    const body = p.weapon || 'basic';
    if (body === 'basic') return evoIsMainBasic(p); // MAIN có sẵn Evo 3/4
    const list = bodyEvos(body);
    const owned = ownedEvos(p);
    const missing = slots.filter(n => !owned.some(e => e.evoSlot === n));
    if (slots.some(n => !list.some(e => e.evoSlot === n))) return false;
    return !missing.length || owned.length + missing.length <= evoSlots(p);
}
// Điều kiện xuất hiện (gọi qua `cond` trong gears.js)
function gearEvo34Cond(p, kind) {
    if (!FEATURE_EVO34 || !p) return false;
    const body = p.weapon || 'basic', opp = p.id === 1 ? p2 : p1;
    const slotBody = body !== 'basic' && bodyEvos(body).length >= 3;
    switch (kind) {
        case 'evo2': return slotBody && ownedEvos(p).length < 2;           // còn mua Evo thứ 2
        case 'combo': return slotBody && !hasFullEvo(p);                   // chưa có Full Evo
        case 'rage': return gear34RageBody(p) && gear34CanReach(p, [4]);       // có Evo 4 hoặc còn ô để mua
        case 'resonance': return gear34RageBody(p) && gear34CanReach(p, [3, 4]); // cần cả Evo 3 + Evo 4
        case 'radar': return !!opp && gear34RageBody(opp) && gear34CanReach(opp, [4]);
        case 'loose': return gear34RageBody(p) && gear34CanReach(p, [4]) && !!GEAR34_LOOSE[body];
        case 'antiExec': return !!opp && gear34RageBody(opp) && gear34CanReach(opp, [4]) && GEAR34_FINISHER_BODIES.includes(opp.weapon || 'basic');
    }
    return false;
}
// Ngưỡng kết liễu cộng thêm (Lưỡi Hái Định Mệnh)
function gearExecBonus(p) { return gear34Has(p, 'gear_fate_scythe_g') ? 0.05 : 0; }
function gearLooseCond(p) { return gear34Has(p, 'gear_loose_cond_g'); }
function gear34Fx(kind, p, color, life, o = {}) {
    if (typeof gearProc === 'function' && p) gearProc(kind, p.x + p.w / 2, p.y + p.h / 2, color, { life, ...o });
}
function gear34Text(p, txt, color) {
    if (typeof addFloatingText === 'function') addFloatingText(p.x + p.w / 2, p.y + (p.id === 1 ? -22 : p.h + 26), txt, color, 13);
}
// Bùa Hộ Mệnh Phản Kết Liễu: chặn đòn kết liễu bằng Tuyệt Kỹ -> còn 1 HP. Trả true nếu đã chặn.
function gearAmuletSave(victim, attacker) {
    if (!gear34Has(victim, 'gear_anti_exec_s') || !gear34Auth() || victim.hp <= 0) return false;
    if ((victim.gear34AmuletT || 0) > 0) return true; // vẫn trong 1s miễn kết liễu
    if (victim.gear34AmuletUsed) return false;
    victim.gear34AmuletUsed = 1;
    victim.gear34AmuletT = 60;
    victim.hp = 1;
    gear34Fx('g34amulet', victim, '#fde68a', 46);
    gear34Text(victim, 'BÙA HỘ MỆNH! 1 HP 🧿', '#fde68a');
    if (typeof soundSystem !== 'undefined' && soundSystem && !soundSystem.muted && soundSystem.playPowerup) soundSystem.playPowerup();
    return true;
}
// Tim Dự Phòng: lần đầu mỗi hiệp HP chạm 0 với Nộ ≥ 50 -> tiêu 50 Nộ, hồi 40% máu, bất tử 1.5s
function gear34SpareHeart(p) {
    if (!p || p.hp > 0 || !gear34Has(p, 'gear_spare_heart_p') || p.gear34HeartUsed || (p.rageUnits || 0) < 5000) return false;
    p.gear34HeartUsed = 1;
    p.rageUnits -= 5000; p.rage = Math.floor(p.rageUnits / 100);
    p.hp = p.maxHp * 0.4; p.ghostHp = 0;
    p.invincibleTimer = Math.max(p.invincibleTimer || 0, 90);
    gear34Fx('g34heart', p, '#f43f5e', 54);
    gear34Text(p, 'TIM DỰ PHÒNG! ❤️‍🔥', '#fb7185');
    return true;
}

(function installGearEvo34() {
    if (!FEATURE_EVO34) return;
    const has = gear34Has;
    const canGain = p => !!(EvoSystem.config(p) && !EvoSystem.blocked(p) && !(p.ultActiveTicks > 0) && gear34Auth() && gameState.phase === 'playing');
    // Cộng Nộ (đơn vị 1/100) cho thưởng của G.E.A.R; trả số đơn vị tràn qua 100
    function addUnits(p, units) {
        const before = p.rageUnits || 0, raw = before + units;
        p.rageUnits = Math.max(0, Math.min(10000, raw));
        p.rage = Math.floor(p.rageUnits / 100);
        if (before < 10000 && p.rageUnits >= 10000) onRageFull(p);
        return Math.max(0, raw - 10000);
    }
    function overflow(p, units) {
        if (units > 0 && has(p, 'gear_loose_cond_g') && (p.rageUnits || 0) >= 10000) p.rageExtraUnits = Math.min(1000, (p.rageExtraUnits || 0) + units);
    }
    function onRageFull(p) {
        if (!has(p, 'gear_rage_bell_g')) return;
        p.shield = (p.shield || 0) + 1;
        p.gear34BellT = 240;
        gear34Fx('g34bell', p, '#facc15', 40);
        gear34Text(p, 'CHUÔNG THỨC TỈNH! +1 KHIÊN 🔔', '#facc15');
    }

    // ---------- Nộ: Bình Nhiên Liệu, Hộp Sạc, Bản Đồ Chiến Thuật Nộ, Lõi Cộng Hưởng, Chuông, Nộ 110 ----------
    const gain = EvoSystem.gain;
    EvoSystem.gain = function (p, kind, amount) {
        if (!p || !canGain(p)) return gain.apply(this, arguments);
        const before = p.rageUnits || 0;
        const intended = Math.round((Number(amount) || 0) * 100);
        const r = gain.apply(this, arguments);
        const after = p.rageUnits || 0;
        if (before < 10000 && after >= 10000) onRageFull(p);
        let spill = intended > 0 ? Math.max(0, before + intended - 10000) : 0;
        let extra = 0;
        if (intended > 0) {
            let mult = 1;
            if (has(p, 'gear_rage_fuel_s')) mult *= 1.2;
            if (kind === 'time' && has(p, 'gear_rage_counter_s')) mult *= 0.75;
            if (kind === 'time' && has(p, 'gear_rage_radar_s')) mult *= 0.9;
            extra += intended * (mult - 1);
        }
        if (kind === 'damage' && has(p, 'gear_rage_counter_s')) extra += 300;
        if (kind !== 'time' && kind !== 'damage' && intended > 0 && has(p, 'gear_rage_resonance_p') && !(p.gear34ResoCd > 0) && EvoBodyKit.has(p, 3) && EvoBodyKit.has(p, 4)) {
            extra += 800; p.gear34ResoCd = 60;
            gear34Fx('g34rage', p, '#f97316', 30);
        }
        extra = Math.round(extra * 1e6) / 1e6; // tránh sai số dấu phẩy động (0.2 × 1000 = 199.99…)
        if (extra) {
            p.gear34RageAcc = (p.gear34RageAcc || 0) + extra;
            const whole = Math.trunc(p.gear34RageAcc);
            p.gear34RageAcc -= whole;
            if (whole) spill += addUnits(p, whole);
        }
        overflow(p, spill);
        return r;
    };
    EvoSystem.gear34Add = function (p, n) { if (p && canGain(p)) overflow(p, addUnits(p, Math.round(n * 100))); };

    // Nộ 110 (Điều Kiện Nới Lỏng): Tuyệt Kỹ chỉ sẵn sàng khi đổ đủ vòng phụ 10 Nộ
    const ready = EvoSystem.ready;
    EvoSystem.ready = function (p) {
        if (has(p, 'gear_loose_cond_g') && EvoSystem.config(p) && (p.rageExtraUnits || 0) < 1000) return false;
        return ready.apply(this, arguments);
    };
    for (const id in GEAR34_LOOSE) {
        const def = EvoBodyKit.bodies[id];
        if (!def) continue;
        const orig = def.ultimateReady;
        def.ultimateReady = function (p) {
            if (gearLooseCond(p)) return GEAR34_LOOSE[id](p);
            return orig ? orig.call(this, p) : true;
        };
    }
    if (typeof EvoFx !== 'undefined') {
        const get = EvoFx.get;
        EvoFx.get = function (p) {
            const t = get.apply(this, arguments);
            if (has(p, 'gear_loose_cond_g') && (p.rageExtraUnits || 0) < 1000) t.need = () => `Nộ ${100 + Math.floor((p.rageExtraUnits || 0) / 100)}/110`;
            return t;
        };
    }

    // ---------- Skill / Tuyệt Kỹ: Đồng Hồ Cát, Cò Hai Nhịp, Dây Chuyền Dư Chấn ----------
    const tick = EvoSystem.tick;
    EvoSystem.tick = function (p) {
        const cd0 = (p && p.skillCd) || 0, ult0 = (p && p.ultActiveTicks) || 0;
        const r = tick.apply(this, arguments);
        if (!p || !gear34Auth()) return r;
        if (p.gear34BellT > 0) p.gear34BellT--;
        if (p.gear34ResoCd > 0) p.gear34ResoCd--;
        if (p.gear34AmuletT > 0) p.gear34AmuletT--;
        const cfg = EvoSystem.config(p);
        if (!cfg || gameState.phase !== 'playing') return r;
        if ((p.skillCd || 0) > cd0) { // vừa dùng Skill
            if (has(p, 'gear_skill_hourglass_s')) {
                p.skillCd = Math.round(p.skillCd * 0.85);
                gear34Fx('g34sand', p, '#fcd34d', 30);
            }
            if (has(p, 'gear_double_tap_g')) {
                p.gear34DoubleTap = 1;
                // đạn do chính Skill tạo ra không tính là "phát kế"
                for (const b of p.bullets || []) if (b && !b._gearProcessed) b.gear34Skip = 1;
            }
        }
        if ((p.ultActiveTicks || 0) > ult0) { p.gear34UltOn = 1; p.rageExtraUnits = 0; }
        if (p.gear34UltOn && !(p.ultActiveTicks > 0)) { // Tuyệt Kỹ vừa kết thúc
            p.gear34UltOn = 0;
            if (has(p, 'gear_ult_chain_p')) {
                p.skillCd = Math.max(0, (p.skillCd || 0) - Math.round((cfg.cooldown || 10) * 60 * 0.5));
                p.gear34ChainT = 180;
                gear34Fx('g34chain', p, '#a78bfa', 44);
                gear34Text(p, 'DƯ CHẤN! SKILL −50% CD ⛓️', '#c4b5fd');
            }
        }
        if (p.gear34ChainT > 0) {
            p.gear34ChainT--;
            if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 1 / 180);
        }
        return r;
    };
    if (typeof onGearBulletSpawned === 'function') {
        const spawned = onGearBulletSpawned;
        onGearBulletSpawned = function (p, b) {
            if (p && b && !b._gearProcessed && p.gear34DoubleTap && !b.gear34Skip && has(p, 'gear_double_tap_g') && gear34Auth()) {
                p.gear34DoubleTap = 0;
                b.dmg = (b.dmg || p.damage || 1) * 1.5;
                b.gear34Tap = 1;
                EvoSystem.gear34Add(p, 5);
                gear34Fx('crit', p, '#fb923c', 18);
            }
            return spawned.apply(this, arguments);
        };
    }
    if (typeof getGearFireRateMult === 'function') {
        const fr = getGearFireRateMult;
        getGearFireRateMult = function (p) { return fr.apply(this, arguments) * ((p && p.gear34BellT > 0) ? 1.2 : 1); };
    }

    // ---------- Kết liễu: Lưỡi Hái Định Mệnh, Bùa Hộ Mệnh ----------
    const kitHit = EvoBodyKit.hit;
    EvoBodyKit.hit = function (p, enemy, amount, execute = 0, options = {}) {
        const direct = typeof EvoA !== 'undefined' && EvoA._direct; // EvoA.hit đã cộng ngưỡng
        if (execute > 0 && !direct) execute += gearExecBonus(p);
        if (execute > 0 && enemy && enemy.hp > 0 && enemy.hp / enemy.maxHp <= execute) {
            if (gearAmuletSave(enemy, p)) return;
            if (has(p, 'gear_fate_scythe_g')) gear34Fx('g34scythe', enemy, '#e11d48', 34);
        }
        return kitHit.call(this, p, enemy, amount, execute, options);
    };
    if (typeof EvoA !== 'undefined') {
        const aHit = EvoA.hit;
        EvoA.hit = function (p, e, amount, execute = 0, opts = {}) {
            return aHit.call(this, p, e, amount, execute > 0 ? execute + gearExecBonus(p) : 0, opts);
        };
    }
    const take = Player.prototype.takeDamage;
    Player.prototype.takeDamage = function (amount, attacker, options) {
        const src = attacker && (attacker.owner || attacker);
        // Lưỡi Hái: Tuyệt Kỹ không kết liễu -> +15% sát thương
        if (src && src !== this && src.ultActiveTicks > 0 && typeof amount === 'number' && has(src, 'gear_fate_scythe_g') && !GEAR34_FINISHER_BODIES.includes(src.weapon)) amount *= 1.15;
        return take.call(this, amount, attacker, options);
    };
    if (typeof triggerFatalCinematic === 'function') {
        const fatal = triggerFatalCinematic;
        triggerFatalCinematic = function (winnerId, victim) {
            if (!gear34Auth() || gameState.phase !== 'playing' || (typeof fatalCinematic !== 'undefined' && fatalCinematic.active)) return fatal.apply(this, arguments);
            if (winnerId === 0 && p1 && p2) {
                const s1 = gear34SpareHeart(p1), s2 = gear34SpareHeart(p2);
                if (s1 && s2) return;
                if (s1) return fatal.call(this, 1, p2);
                if (s2) return fatal.call(this, 2, p1);
                return fatal.apply(this, arguments);
            }
            if (victim && victim.hp <= 0 && gear34SpareHeart(victim)) return;
            return fatal.apply(this, arguments);
        };
    }

    // ---------- Đầu hiệp: reset cờ mỗi hiệp + Mảnh Ghép Tổ Hợp (phần chung ×1.5) ----------
    const setup = Player.prototype.setupForNewRound;
    Player.prototype.setupForNewRound = function () {
        const r = setup.apply(this, arguments);
        this.gear34HeartUsed = 0; this.gear34AmuletUsed = 0; this.gear34AmuletT = 0;
        this.gear34DoubleTap = 0; this.gear34BellT = 0; this.gear34ChainT = 0; this.gear34UltOn = 0;
        this.gear34ResoCd = 0; this.gear34RageAcc = 0; this.rageExtraUnits = 0;
        if (has(this, 'gear_combo_piece_g') && hasFullEvo(this)) {
            const key = fullEvoCombo(this);
            if (key !== '1+2' && key !== '1+2+3+4' && !(FULL_EVO_COMBOS[this.weapon] || {})[key]) {
                this.maxHp += 0.5; this.damage *= 1.15 / 1.1;
                this.gearWhiteShield = (this.gearWhiteShield || 0) + 0.5;
                this.hp = this.maxHp;
            }
        }
        return r;
    };

    // ---------- Shop: Bản Đồ Tiến Hóa, Huy Hiệu Đa Năng, Mảnh Ghép, Kính Soi ----------
    if (typeof shopItemPrice === 'function') {
        const price = shopItemPrice;
        shopItemPrice = function (player, item) {
            let v = price.apply(this, arguments);
            if (!player || !item || item.type !== 'evo' || typeof player.hasGear !== 'function') return v;
            if (item.fullEvoGate) {
                if (has(player, 'gear_combo_piece_g')) v = Math.round(v * 0.8);
                if (has(player, 'gear_combo_lens_s')) v -= 15;
                return Math.max(1, v);
            }
            if (item.mainOnly || item.mainSpecial || !item.evoSlot || player.hasUpgrade(item.id) || ownedEvos(player).length !== 1) return v;
            let m = 1;
            if (has(player, 'gear_evo_map_s')) m *= 0.85;
            if (has(player, 'gear_evo_badge_g')) m *= 0.75;
            return m < 1 ? Math.max(1, Math.round(v * m)) : v;
        };
    }
    function comboText(p, key) {
        const c = (FULL_EVO_COMBOS[p.weapon] || {})[key];
        if (c && c.desc && !(key === '1+2' && c.legacy && c.desc === 'Full Evo nguyên bản.')) return c.desc;
        if (key === '1+2') return 'Full Evo nguyên bản.';
        return has(p, 'gear_combo_piece_g') ? 'Phần chung ×1.5: +1.5 Max HP, +15% dame, Khiên + 0.5 Giáp Trắng.' : 'Phần chung: +1 Max HP, +10% dame, 1 Khiên đầu hiệp.';
    }
    const pair = (a, b) => [a, b].sort((x, y) => x - y).join('+');
    if (typeof fullEvoDescription === 'function') {
        const fed = fullEvoDescription;
        fullEvoDescription = function (p, e) {
            const s = fed.apply(this, arguments);
            if (!p || !e || typeof p.hasGear !== 'function') return s;
            const lens = has(p, 'gear_combo_lens_s'), map = has(p, 'gear_evo_map_s');
            const evos = bodyEvos(p.weapon);
            if ((!lens && !map) || evos.length < 3 || p.weapon === 'basic') return s;
            let keys = [];
            if (e.fullEvoGate) {
                if (lens) {
                    for (let i = 0; i < evos.length; i++) for (let j = i + 1; j < evos.length; j++) keys.push(pair(evos[i].evoSlot, evos[j].evoSlot));
                    if (evos.length >= 4) keys.push('1+2+3+4');
                }
            } else if (e.evoSlot && !p.hasUpgrade(e.id)) {
                const src = lens ? evos.filter(x => x.evoSlot !== e.evoSlot) : ownedEvos(p);
                keys = src.map(x => pair(x.evoSlot, e.evoSlot));
            }
            if (!keys.length) return s;
            const icon = lens ? '🔍' : '🗺️';
            return s + `<br><span style="color:#67e8f9;font-size:11px">${icon} ${keys.map(k => `[${k}] ${comboText(p, k)}`).join('<br>')}</span>`;
        };
    }

    // ---------- Biểu tượng thẻ ----------
    if (typeof GEAR_ICON_RULES !== 'undefined') GEAR_ICON_RULES.unshift(
        [/evo_map|evo_badge|combo_piece|combo_lens/, 'dna'],
        [/rage_fuel|rage_counter|rage_resonance|rage_radar/, 'flame'],
        [/rage_bell/, 'bolt'], [/double_tap/, 'bullet'], [/ult_chain/, 'chain'], [/spare_heart/, 'heart'],
        [/fate_scythe/, 'skull'], [/loose_cond/, 'cog'], [/anti_exec/, 'shield']
    );
})();

// ---------- Hiệu ứng hình (kiểu mới của GearProcFx; chỉ đọc trường thuần -> guest vẽ y hệt) ----------
(function installGearEvo34Fx() {
    if (!FEATURE_EVO34 || typeof GearProcFx === 'undefined') return;
    const draw = GearProcFx.prototype.draw;
    GearProcFx.prototype.draw = function () {
        if (!this.active || typeof this.kind !== 'string' || this.kind.indexOf('g34') !== 0) return draw.apply(this, arguments);
        const k = 1 - this.life / this.max, a = Math.max(0, 1 - k), x = this.x, y = this.y;
        ctx.save();
        ctx.strokeStyle = this.c; ctx.fillStyle = this.c; ctx.shadowColor = this.c; ctx.shadowBlur = 10;
        ctx.globalAlpha = a;
        switch (this.kind) {
            case 'g34rage': // tàn lửa Nộ bốc lên
                for (let i = 0; i < 6; i++) {
                    const an = i / 6 * Math.PI * 2 + this.seed, d = 14 + k * 8;
                    ctx.beginPath(); ctx.arc(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.5 - k * 26, 3 * a + 0.5, 0, Math.PI * 2); ctx.fill();
                }
                break;
            case 'g34sand': { // đồng hồ cát lật
                ctx.translate(x, y - 26); ctx.rotate(k * Math.PI); ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(-7, 9); ctx.lineTo(7, 9); ctx.closePath(); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(-4, 9); ctx.lineTo(0, 9 - 6 * k); ctx.lineTo(4, 9); ctx.fill();
                break;
            }
            case 'g34bell': // sóng chuông
                ctx.lineWidth = 2.5;
                for (let i = 0; i < 3; i++) {
                    const r = 16 + ((k + i / 3) % 1) * 34;
                    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke();
                    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
                }
                break;
            case 'g34chain': // vòng xích xoay
                ctx.lineWidth = 2;
                for (let i = 0; i < 8; i++) {
                    const an = i / 8 * Math.PI * 2 + k * 3, r = 24 + k * 10;
                    ctx.save(); ctx.translate(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.rotate(an + (i % 2 ? Math.PI / 2 : 0));
                    ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
                }
                break;
            case 'g34heart': { // trái tim nở ra + nhịp tim
                const s = 0.8 + k * 1.6;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(x, y + 10 * s);
                ctx.bezierCurveTo(x - 16 * s, y, x - 12 * s, y - 14 * s, x, y - 6 * s);
                ctx.bezierCurveTo(x + 12 * s, y - 14 * s, x + 16 * s, y, x, y + 10 * s);
                ctx.stroke();
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.lineTo(x - 3, y - 9); ctx.lineTo(x + 3, y + 8); ctx.lineTo(x + 8, y); ctx.lineTo(x + 26, y); ctx.stroke();
                break;
            }
            case 'g34scythe': { // lưỡi hái quét ngang
                ctx.lineWidth = 4 * a + 1;
                const st = -Math.PI * 0.9 + k * Math.PI * 1.2;
                ctx.beginPath(); ctx.arc(x, y, 30, st, st + Math.PI * 0.7); ctx.stroke();
                ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 24, st + 0.1, st + Math.PI * 0.6); ctx.stroke();
                break;
            }
            case 'g34amulet': { // bùa lục giác loé
                ctx.lineWidth = 2.5;
                const r = 18 + k * 20;
                ctx.beginPath();
                for (let i = 0; i <= 6; i++) { const an = i / 6 * Math.PI * 2 + Math.PI / 6; ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
                ctx.stroke();
                ctx.font = "800 14px 'Orbitron', Arial"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('1', x, y);
                break;
            }
        }
        ctx.restore();
    };
    // Bản Đồ Chiến Thuật Nộ: viền Nộ của đối thủ khi ≥ 80
    const pdraw = Player.prototype.draw;
    Player.prototype.draw = function () {
        const r = pdraw.apply(this, arguments);
        const opp = this.id === 1 ? p2 : p1;
        if (this.hp > 0 && (this.rage || 0) >= 80 && gear34Has(opp, 'gear_rage_radar_s') && gameState.phase === 'playing') {
            const t = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000, beat = 0.5 + 0.5 * Math.sin(t * 8);
            ctx.save();
            ctx.strokeStyle = this.rage >= 100 ? '#ef4444' : '#f97316';
            ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10 + 8 * beat;
            ctx.lineWidth = 2 + beat * 1.5; ctx.globalAlpha = 0.6 + 0.4 * beat;
            ctx.strokeRect(this.x - 5, this.y - 5, this.w + 10, this.h + 10);
            ctx.fillStyle = ctx.strokeStyle; ctx.font = "800 10px 'Orbitron', Arial"; ctx.textAlign = 'center';
            ctx.fillText(`NỘ ${this.rage}`, this.x + this.w / 2, this.id === 1 ? this.y + this.h + 16 : this.y - 9);
            ctx.restore();
        }
        return r;
    };
})();
