// ==========================================
// Kiếm Tôn (blade_god) — Logic (cập nhật, bắn, kỹ năng)
// Luân phiên: Quang Kiếm (lơ lửng 2s rồi phóng tia) / Ám Kiếm (kiếm bay). Nhát thứ 10: Phá Thiên Kiếm.
// Evo 1: Quang Kiếm tự rải trên sân + nội tại Quang Kiếm Loạn Ảnh.
// Evo 2: Ám Kiếm tạo hố đen + nội tại Ám Kiếm Tuyệt Diệt.
// Full Evo: Quang/Ám Kiếm tự xuất hiện & tự phóng, hai nội tại được cường hoá.
// ==========================================

const BG_PT_DELAY = 54, BG_PT_LOCK = 21;

Object.assign(Player.prototype, {
    // [setupForNewRound] Kiếm Tôn
    setupBladeGod() {
        if (this.weapon === 'blade_god') {
            this.bladeShotCount = 0; // Đếm số lần bắn để gọi Phá Thiên
            this.huVoStack = 0;
            this.swordShieldActive = false;
            this.swordShieldHits = 0;
            this.swordShieldTimer = 0;
            this.bgRandTimer = 150;   // Evo 1 / Full: kiếm tự xuất hiện
            this.bgGuardTimer = 240;  // Evo 1: Loạn Ảnh
            this.bgDoomTimer = 480;   // Evo 2: Tuyệt Diệt
        }
    },

    // [handleShooting] Kiếm Tôn — trả về true nếu cần dừng handleShooting()
    shootBladeGod(inp, now) {
        if (this.weapon !== 'blade_god') return;
        const isReloaded = (now - this.lastShot > 700);
        if (inp.s && this.ammo > 0 && isReloaded) {
            this.bladeShotCount++;
            const dirY = (this.id === 1) ? -1 : 1;
            const cx = this.x + this.w / 2;

            if (this.bladeShotCount % 10 === 0) {
                // 1. Phá Thiên Kiếm (Phát thứ 10)
                let spawnY = this.y + ((this.id === 1) ? 50 : -50);
                if (spawnY > canvas.height - 125) spawnY = canvas.height - 125;
                if (spawnY < 5) spawnY = 5;
                // [BUFF] nạp 0.9s (thay 2s), bám cột địch rồi khoá 0.35s cuối, rộng 72, 4× dame (thay 3.5×)
                const gs = new FloatingSword(cx - 36, spawnY, 72, 120, 0, dirY * 26, BG_PT_DELAY, this.damage * 4, true, false, this, true);
                gs.bgTrack = 1;
                floatingSwords.push(gs);
            } else if (this.bladeShotCount % 2 !== 0) {
                // 2. Quang Kiếm: lơ lửng tại chỗ trên đầu, 2s sau tự phóng tia (buff: 0.45x+1 → 0.5x+1.1)
                const y = this.id === 1 ? this.y - 30 : this.y + this.h + 30;
                bodyEffects.push(new BgLightSword(this, cx, y, this.damage * 0.5 + 1.1, 120));
            } else {
                // 3. Ám Kiếm: kiếm bay (buff: 0.75x → 0.85x)
                bgSpawnDark(this, cx, this.id === 1 ? this.y - 18 : this.y + this.h + 18, 0, dirY * (C.bulletSpeed + 2), this.damage * 0.85);
            }
            if (soundSystem && !soundSystem.muted && soundSystem.playClick) soundSystem.playClick();
            this.ammo--; this.lastShot = now; inp.s = false;
        }
        return true;
    },

    // Vị trí ngẫu nhiên trên nửa sân của mình (gần làn địch theo trục X)
    bgRandomSpot(spreadX = 110) {
        const e = bgEnemy(this);
        const x = e ? laneTargetPoint(e, spreadX).x : 30 + Math.random() * (canvas.width - 60);
        const dirY = this.id === 1 ? -1 : 1;
        const y = this.y + this.h / 2 + dirY * (80 + Math.random() * canvas.height * 0.25);
        return { x, y };
    },

    updateBladeGodPassives() {
        if (gameState.phase !== 'playing' || this.hp <= 0) return;
        // Phá Thiên Kiếm: bám theo cột địch khi đang nạp, khoá BG_PT_LOCK tick cuối
        const foe = bgEnemy(this);
        for (const s of floatingSwords) {
            if (!s.active || s.owner !== this || !s.bgTrack || !(s.delay > BG_PT_LOCK) || !foe) continue;
            const tx = foe.x + foe.w / 2 - s.w / 2;
            s.x += Math.max(-3.2, Math.min(3.2, tx - s.x));
        }
        const e1 = this.hasUpgrade('evo_blade_1'), e2 = this.hasUpgrade('evo_blade_2'), full = e1 && e2 && hasFullEvo(this, 'blade_god');
        // Evo 1: Quang Kiếm tự rải; Full Evo: thêm Ám Kiếm tự xuất hiện
        if (e1 && --this.bgRandTimer <= 0) {
            this.bgRandTimer = full ? 150 : 200;
            const a = this.bgRandomSpot();
            bodyEffects.push(new BgLightSword(this, a.x, a.y, this.damage * 0.45 + 0.5, 120, 0.85));
            if (full) {
                const b = this.bgRandomSpot(140);
                bodyEffects.push(new BgDarkHover(this, b.x, b.y, this.damage * 0.6, 120));
            }
        }
        // Evo 1: Quang Kiếm Loạn Ảnh
        if (e1 && --this.bgGuardTimer <= 0) {
            this.bgGuardTimer = full ? 420 : 600;
            const life = full ? 240 : 180;
            bodyEffects.push(new BgGuardian(this, life, 0));
            if (full) bodyEffects.push(new BgGuardian(this, life, Math.PI));
            addFloatingText(this.x + this.w / 2, this.id === 1 ? this.y - 18 : this.y + this.h + 22, 'LOẠN ẢNH', '#ffd84d', 12);
        }
        // Evo 2: Ám Kiếm Tuyệt Diệt
        if (e2 && --this.bgDoomTimer <= 0) {
            // Đã giảm: hồi 15s (Full 12s), ít kiếm hơn, cảnh báo lâu hơn (nhỏ 0.75s, khổng lồ 1.5s)
            this.bgDoomTimer = full ? 720 : 900;
            const n = full ? 6 : 4;
            for (let i = 0; i < n; i++) bodyEffects.push(new BgSkySword(this, 1 + Math.round(i * 150 / n), 45, false));
            bodyEffects.push(new BgSkySword(this, 190, 90, true, full));
            addFloatingText(this.x + this.w / 2, this.id === 1 ? this.y - 18 : this.y + this.h + 22, 'TUYỆT DIỆT', '#d946ef', 12);
        }
    },
});

CharHooks.register('blade_god', {
    update() { this.updateBladeGodPassives(); },
});

// Phá Thiên Kiếm đang nạp: cột cảnh báo (vàng = đang bám, đỏ nhấp nháy = đã khoá) — bọc sau tank-art/swords.js
window.addEventListener('load', function () {
    if (typeof FloatingSword !== 'function') return;
    const draw = FloatingSword.prototype.draw;
    FloatingSword.prototype.draw = function () {
        if (this.active && this.bgTrack && this.delay > 0 && this.owner) {
            const locked = this.delay <= BG_PT_LOCK, up = this.owner.id === 1;
            const cx = this.x + this.w / 2, y0 = up ? 0 : this.y + this.h, y1 = up ? this.y : canvas.height;
            ctx.save();
            ctx.globalAlpha = locked ? ((this.delay >> 2) % 2 ? 0.45 : 0.9) : 0.45;
            ctx.fillStyle = locked ? 'rgba(255,60,60,0.16)' : 'rgba(255,216,77,0.1)';
            ctx.fillRect(cx - this.w / 2, Math.min(y0, y1), this.w, Math.abs(y1 - y0));
            ctx.strokeStyle = locked ? '#ff4d4d' : '#ffd84d'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 5]);
            ctx.beginPath(); ctx.moveTo(cx - this.w / 2, y0); ctx.lineTo(cx - this.w / 2, y1); ctx.moveTo(cx + this.w / 2, y0); ctx.lineTo(cx + this.w / 2, y1); ctx.stroke();
            ctx.restore();
        }
        return draw.apply(this, arguments);
    };
});
