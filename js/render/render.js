// ==========================================
// Vẽ toàn bộ khung hình
// ==========================================


function drawRain() {
    ctx.strokeStyle = 'rgba(43, 128, 255, 0.46)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const nRain = Math.round(50 * ((typeof Quality !== 'undefined') ? Quality.particleMult : 1));
    for (let i = 0; i < nRain; i++) { // Vẽ 50 hạt mưa mỗi frame (ít hơn khi đồ hoạ thấp)
        let rx = Math.random() * canvas.width;
        let ry = Math.random() * canvas.height;
        let rlen = 10 + Math.random() * 20;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + rlen); // Mưa rơi chéo
    }
    ctx.stroke();
}

let worldViewTransform = null;

// ==========================================
// CAMERA KẾT LIỄU dùng chung: finisherCam = {x, y, zoom} (dữ liệu thuần, tính lại mỗi khung hình
// từ tick của thực thể kết liễu -> guest online thấy y hệt host). Kết liễu nào muốn lia camera thì có
// phương thức camPath() trả về {x, y, zoom} (toạ độ thế giới); fcamKeys() giúp nội suy theo các mốc.
// Chỉ áp cho lớp thế giới (không áp HUD / băng rôn); kẹp để không bao giờ lộ ra ngoài sân.
// ==========================================
let finisherCam = null;
function fcamEase(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
// keys: [[t, x, y, zoom], ...] theo t tăng dần; giữa 2 mốc nội suy êm (ease in/out)
function fcamKeys(t, keys) {
    let a = keys[0];
    if (t <= a[0]) return { x: a[1], y: a[2], zoom: a[3] };
    for (let i = 1; i < keys.length; i++) {
        const b = keys[i];
        if (t <= b[0]) {
            const e = fcamEase((t - a[0]) / Math.max(1, b[0] - a[0]));
            return { x: a[1] + (b[1] - a[1]) * e, y: a[2] + (b[2] - a[2]) * e, zoom: a[3] + (b[3] - a[3]) * e };
        }
        a = b;
    }
    return { x: a[1], y: a[2], zoom: a[3] };
}
function fcamClamp(c) {
    const W = canvas.width, H = canvas.height, z = Math.max(1, c.zoom || 1);
    const hw = W / (2 * z), hh = H / (2 * z);
    return { x: Math.max(hw, Math.min(W - hw, c.x)), y: Math.max(hh, Math.min(H - hh, c.y)), zoom: z };
}
function computeFinisherCam() {
    if (!fatalCinematic.active) return null;
    if (typeof bodyEffects !== 'undefined') {
        for (const e of bodyEffects) {
            if (!e || !e.active || typeof e.camPath !== 'function') continue;
            const c = e.camPath();
            if (c) return fcamClamp(c);
        }
    }
    // mặc định (như cũ): zoom nhẹ dần vào nạn nhân khi băng rôn hiện
    const progress = 1 - (fatalCinematic.timer / fatalCinematic.maxTimer);
    const zoom = 1 + 0.20 * Math.sin(Math.min(progress * 2.5, 1) * Math.PI / 2);
    return fcamClamp({ x: fatalCinematic.victimX, y: fatalCinematic.victimY, zoom });
}

function renderFrame() {
    if (gameState.phase !== 'playing' && !fatalCinematic.active) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply Screen Shake & Camera Jump
    ctx.save();
    const isGuestView = (typeof onlineManager !== 'undefined' && onlineManager.isOnline && onlineManager.role === 'guest');
    if (isGuestView) {
        ctx.translate(canvas.width, canvas.height);
        ctx.rotate(Math.PI);
    }
    // Camera kết liễu: kết liễu có camPath() (lia theo đòn) hoặc zoom nhẹ vào nạn nhân như cũ; luôn kẹp trong sân
    finisherCam = computeFinisherCam();
    if (finisherCam) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.scale(finisherCam.zoom, finisherCam.zoom);
        ctx.translate(-finisherCam.x, -finisherCam.y);
    }
    // Rung mượt (nhiễu sin, giảm dần) + camera "thở" / giật zoom nhẹ - js/game/game-feel.js
    if (typeof GameFeel !== 'undefined') GameFeel.applyCamera(ctx, !!finisherCam);
    else if (screenShake.duration > 0) {
        let sMag = screenShake.intensity * (screenShake.duration / 10);
        screenShake.x = (Math.random() - 0.5) * sMag;
        screenShake.y = (Math.random() - 0.5) * sMag;
        ctx.translate(screenShake.x, screenShake.y);
    } else {
        screenShake.x = 0; screenShake.y = 0;
    }
    // Khung nhìn thế giới (xoay guest + zoom kết liễu + rung) – lớp HUD vẽ sau renderFrame dùng lại cho khớp
    worldViewTransform = ctx.getTransform();

    // NỀN SÀN ĐẤU (vẽ trong world-space để rung màn hình đồng bộ)
    const floorCv = getArenaFloor();
    if (floorCv && floorCv.width > 0 && floorCv.height > 0) ctx.drawImage(floorCv, 0, 0, canvas.width, canvas.height);
    // Mảnh Ký Ức: đường ray + đoàn tàu nằm ngay trên nền sân (js/render/train-art.js)
    if (typeof trainDrawUnder === 'function') trainDrawUnder();

    // VẼ TRỜI MƯA NẾU CÓ STORM FULL EVO
    if (isRaining) drawRain();

    // Nền BÀNH TRƯỚNG LÃNH ĐỊA (Sukuna / Gojo) - js/render/tank-art/curse.js
    if (typeof curseFxUnder === 'function') curseFxUnder();
    // Sân Khấu Idol: nhuộm màu nền sân + spotlight - js/characters/idol/render.js
    if (typeof idolFxUnder === 'function') idolFxUnder();

    // VẼ SÀN TỐI & ĐÈN PHA NEON NẾU CÓ SHADOW HUNTER FULL EVO
    let hasFullEvoShadow = (p1 && p1.weapon === 'shadow_hunter' && hasLegacyFullEvo(p1, 'shadow_hunter')) ||
                           (p2 && p2.weapon === 'shadow_hunter' && hasLegacyFullEvo(p2, 'shadow_hunter'));
    if (hasFullEvoShadow) {
        drawShadowHunterAmbiance();
    }

    // VẼ BÃO SẤM U ÁM NẾU CÓ THUNDER FULL EVO
    let hasFullEvoThunder = (p1 && p1.weapon === 'thunder' && hasFullEvo(p1, 'thunder')) ||
                            (p2 && p2.weapon === 'thunder' && hasFullEvo(p2, 'thunder'));
    if (hasFullEvoThunder) {
        ctx.fillStyle = "rgba(10, 20, 45, 0.25)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const now = Date.now();
    let timePlayed = now - gameState.roundStartTime;
    const zs = (typeof getZoneState === 'function') ? getZoneState(timePlayed) : null;
    if (zs) {
        const H = canvas.height, W = canvas.width;
        const blink = 0.5 + 0.5 * Math.sin(now / 160);
        ctx.save();
        // Phủ đỏ mờ vùng nguy hiểm (ngoài bo)
        ctx.fillStyle = 'rgba(255, 30, 60, 0.13)';
        if (zs.x0 > 0) ctx.fillRect(0, 0, zs.x0, H);
        if (zs.x1 < W) ctx.fillRect(zs.x1, 0, W - zs.x1, H);
        // Vùng sắp tới (vàng chấm) để người chơi kịp di chuyển
        if (zs.next && (Math.abs(zs.next.x0 - zs.x0) > 2 || Math.abs(zs.next.x1 - zs.x1) > 2)) {
            ctx.strokeStyle = `rgba(255, 215, 64, ${0.35 + 0.35 * blink})`; ctx.lineWidth = 2;
            ctx.setLineDash([4, 8]); ctx.lineDashOffset = -now / 40;
            ctx.strokeRect(zs.next.x0, 2, zs.next.x1 - zs.next.x0, H - 4);
            ctx.fillStyle = 'rgba(255, 215, 64, 0.05)';
            ctx.fillRect(zs.next.x0, 0, zs.next.x1 - zs.next.x0, H);
        }
        // Viền bo hiện tại
        ctx.setLineDash([10, 10]); ctx.lineDashOffset = 0;
        ctx.strokeStyle = 'red'; ctx.lineWidth = 2;
        ctx.shadowColor = '#ff1744'; ctx.shadowBlur = 8;
        ctx.strokeRect(zs.x0, 0, zs.x1 - zs.x0, H);
        ctx.setLineDash([]); ctx.shadowBlur = 0;
        // Nhãn giai đoạn (giữa sân, chữ nhỏ)
        if (zs.label) {
            ctx.font = "bold 11px 'Orbitron', Arial"; ctx.textAlign = 'center';
            ctx.fillStyle = zs.phase === 1.5 || zs.phase === 3 ? `rgba(255, 215, 64, ${0.6 + 0.4 * blink})` : 'rgba(255, 82, 82, 0.9)';
            const lx = Math.max(60, Math.min(W - 60, (zs.x0 + zs.x1) / 2));
            if (typeof drawWorldText === 'function') drawWorldText(ctx, '⚠ ' + zs.label, lx, H * 0.4);
            else ctx.fillText('⚠ ' + zs.label, lx, H * 0.4);
        }
        ctx.restore();
    }

    if (movingObstacle && movingObstacle.active) {
        movingObstacle.draw();
    }

    bastions.forEach(b => b.draw());
    magnetNodes.forEach(m => drawMagnetNode(m));
    thunderPlantedSpears.forEach(s => drawThunderPlantedSpear(s));

    // Tia sét cảnh báo Thu Thương & Cột cảnh báo Lôi Minh
    [p1, p2].forEach(p => {
        if (p && p.weapon === 'thunder' && p.thunderIsRecallWarning) {
            let mySpears = thunderPlantedSpears.filter(s => s.owner === p);
            ctx.save();
            ctx.strokeStyle = "rgba(255, 255, 0, 0.85)";
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            mySpears.forEach(s => {
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(p.x + p.w / 2, p.y + p.h / 2);
                ctx.stroke();
            });
            ctx.setLineDash([]);
            ctx.restore();
        }
        // Cột cảnh báo Lôi Minh (0.25s)
        if (p && p.weapon === 'thunder' && (p.thunderRaycastWarningTimer || 0) > 0) {
            let rx = p.thunderRaycastX || (p.x + p.w / 2);
            ctx.save();
            ctx.fillStyle = "rgba(255, 235, 59, 0.3)";
            ctx.fillRect(rx - 14, 0, 28, canvas.height);
            ctx.strokeStyle = "rgba(255, 50, 0, 0.85)";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 6]);
            ctx.strokeRect(rx - 14, 0, 28, canvas.height);
            ctx.setLineDash([]);
            ctx.restore();
        }
    });

    artilleryHazards.forEach(h => h.draw());
    ghostDecoys.forEach(d => d.draw());

    crates.forEach(c => c.draw());
    moneyTrucks.forEach(t => t.draw());

    // Cạm bẫy & Biển lửa dưới chân xe
    shortgunFireZones.forEach(fz => fz.draw());
    shadowTraps.forEach(trap => trap.draw());

    explosions.forEach(e => e.draw());
    arrowRains.forEach(ar => ar.draw());
    arrowDrops.forEach(drop => drop.draw());
    radiationZones.forEach(r => r.draw());
    iceZones.forEach(z => z.draw());
    floatingSwords.forEach(fs => fs.draw());
    voidZones.forEach(vz => vz.draw());
    talismans.forEach(t => t.draw());
    spellZones.forEach(s => s.draw());
    turrets.forEach(t => t.draw());
    sniperWalls.forEach(sw => sw.draw());
    windWalls.forEach(w => w.draw());
    beams.forEach(b => b.draw());

    // Bóng đổ dưới các vật triệu hồi & xe
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    turrets.forEach(t => drawSoftShadow(t));
    creatorTurrets.forEach(t => drawSoftShadow(t));
    creatorRobots.forEach(r => drawSoftShadow(r));
    necroMinions.forEach(m => drawSoftShadow(m));
    [p1, p2].forEach(p => {
        if (!p) return;
        if (p.hp > 0) drawSoftShadow(p, 1.1);
        if (p.drones) p.drones.forEach(d => drawSoftShadow(d, 0.8));
        if (p.creatorDrone) drawSoftShadow(p.creatorDrone, 0.8);
    });
    ctx.restore();

    // Màn mở Tuyệt Kỹ Evo 4: tối nền dưới hiệu ứng / xe - js/render/evo-fx.js
    if (typeof evoFxUnder === 'function') evoFxUnder();
    bodyEffects.forEach(e => e.draw());
    confinementCages.forEach(c => c.draw());
    creatorTurrets.forEach(t => t.draw());
    creatorRobots.forEach(r => r.draw());
    if (typeof necroMinions !== 'undefined') {
        necroMinions.forEach(m => m.draw());
    }
    [p1, p2].forEach(p => {
        if (p && p.creatorShield) p.creatorShield.draw();
        if (p && p.creatorDrone) p.creatorDrone.draw();
    });
    // Vật đang bị ăn mòn axit (sủi bọt xanh) / thiêu / điện giật - js/game/world-hit.js
    if (typeof drawWorldHitFx === 'function') drawWorldHitFx();

    // Vệt sáng đạn nhanh + hạt vụn đạn chạm mép sân - js/game/game-feel.js
    if (typeof GameFeel !== 'undefined') GameFeel.drawUnder();
    p1.draw(); p2.draw();
    // Độ lực khi trúng đòn: chớp theo hướng đạn, tia lửa, vòng xung kích, gợn khiên - js/render/impact-fx.js
    if (typeof ImpactFx !== 'undefined') ImpactFx.draw();

    // Tụ lực Lôi Thần (3 giai đoạn): vòng 3 ô cạnh xe + biểu tượng trên nút Bắn (js/render/empower-providers.js)

    // Vẽ pháo nổ trên đầu người chơi
    mortars.forEach(m => m.draw());

    // Lớp phủ Lãnh địa & ấn Ràng Buộc - js/render/tank-art/curse.js
    if (typeof curseFxOver === 'function') curseFxOver();
    // Màn mở Tuyệt Kỹ Evo 4: vạch tập trung, sóng xung kích - js/render/evo-fx.js
    if (typeof evoFxOver === 'function') evoFxOver();
    // Lớp phủ kết liễu Hoa Ảnh (chớp màn hình, nhát chém ngang) - js/characters/flower_shadow/render.js
    if (typeof fsFxOver === 'function') fsFxOver();
    // Lớp phủ kết liễu Tsukiyo (Nguyệt Trảm) - js/characters/tsukiyo/render.js
    if (typeof tsFxOver === 'function') tsFxOver();
    // Lớp phủ kết liễu Joker (ALL IN) - js/characters/joker/render.js
    if (typeof jkFxOver === 'function') jkFxOver();
    // Lớp phủ kết liễu Juggernaut (PHÁ XIỀNG) - js/characters/juggernaut/render.js
    if (typeof jgFxOver === 'function') jgFxOver();
    // Lớp phủ kết liễu Pháo Phân Mảnh (PHÂN MẢNH) - js/characters/cluster_gun/render.js
    if (typeof cgFxOver === 'function') cgFxOver();
    // Lớp phủ kết liễu Nhân Bản (VÔ HẠN) - js/characters/clone/render.js
    if (typeof clFxOver === 'function') clFxOver();
    // Lớp phủ kết liễu Phi Công (BÁ CHỦ BẦU TRỜI) - js/characters/jet_pilot/render.js
    if (typeof jpFxOver === 'function') jpFxOver();
    // Lớp phủ kết liễu Phong Trảm (PHONG TRẢM) - js/characters/wind_slash/render.js
    if (typeof wsFxOver === 'function') wsFxOver();
    // Lớp phủ kết liễu Cuồng Phong (CUỒNG PHONG / THIÊN PHONG) - js/characters/storm/render.js
    if (typeof stFxOver === 'function') stFxOver();
    // Lớp phủ Tất Sát (slow-motion, Chém Nát Màn Hình, kết liễu NHẤT KIẾM TẤT SÁT!) - js/characters/tat_sat/render.js
    if (typeof tatFxOver === 'function') tatFxOver();
    // Lớp phủ kết liễu Nhất Quyền (CÚ ĐẤM RẼ ĐÔI BẦU TRỜI) - js/characters/one_punch/render.js
    if (typeof opFxOver === 'function') opFxOver();
    // Lớp phủ kết liễu Boomerang (KHÔNG LỐI THOÁT) - js/characters/boomerang/render.js
    if (typeof bmFxOver === 'function') bmFxOver();
    // Lớp phủ kết liễu Nhện Độc (HÓA KÉN KẾT LIỄU) - js/characters/arachnid/render.js
    if (typeof arFxOver === 'function') arFxOver();
    // Lớp phủ kết liễu Siêu Năng (TÂM NIỆM NGHIỀN NÁT) - js/characters/psychokinesis/render.js
    if (typeof psyFxOver === 'function') psyFxOver();
    // Lớp phủ kết liễu Thợ May (ĐƯỜNG KIM MŨI CHỈ) - js/characters/tailor/render.js
    if (typeof tlFxOver === 'function') tlFxOver();
    // Lớp phủ kết liễu Jack - 6 Lỗ (JACKPOT 777!) - js/characters/jack_6_lo/render.js
    if (typeof jlFxOver === 'function') jlFxOver();
    // Lớp phủ kết liễu Kusarigama (HUYẾT LIÊM ĐOẠT MỆNH) - js/characters/kusarigama/render.js
    if (typeof kgFxOver === 'function') kgFxOver();
    // Lớp phủ kết liễu chung cho các thân còn lại - js/entities/body-finisher.js
    if (typeof bodyFinisherFxOver === 'function') bodyFinisherFxOver();
    // Lớp phủ Time Zone & kết liễu The Clock (ĐỒNG HỒ ĐIỂM 12 GIỜ) - js/characters/the_clock/render.js
    if (typeof tcFxOver === 'function') tcFxOver();
    // Lớp phủ kết liễu COC (ĐỊNH MỆNH AN BÀI) - js/characters/coc/render.js
    if (typeof cocFxOver === 'function') cocFxOver();
    // Kết liễu Phản Chiếu (VẠN KÍNH QUY QUANG) - js/characters/prism/render.js
    if (typeof prFxOver === 'function') prFxOver();
    // Lớp phủ kết liễu The Adapter (PHÂN TÍCH HOÀN TẤT: 100% LỖI) - js/characters/the_adapter/render.js
    if (typeof adFxOver === 'function') adFxOver();
    // Kết liễu Tỉnh (NGƯNG ĐỌNG VĨNH HẰNG) - js/characters/tinh/render.js
    if (typeof tnFxOver === 'function') tnFxOver();
    // Lớp phủ kết liễu Wind (TAN VÀO HƯ KHÔNG) - js/characters/wind/render.js
    if (typeof wdFxOver === 'function') wdFxOver();
    // Kết liễu Diệp Thanh Phong (PHONG THẦN TUYỆT TỨC) - js/characters/diep_thanh_phong/render.js
    if (typeof dtpFxOver === 'function') dtpFxOver();
    // Lớp phủ kết liễu Railgun (LEVEL 5: RAILGUN) - js/characters/railgun/render.js
    if (typeof rgFxOver === 'function') rgFxOver();
    // Kết liễu Skinwalker (THÔN PHỆ ĐỒNG HÓA) - js/characters/skinwalker/render.js
    if (typeof swFxOver === 'function') swFxOver();
    // Kết liễu Idol (GRAND FINALE — BỨC MÀN NHUNG KHÉP LẠI) - js/characters/idol/logic.js + render.js
    if (typeof idolFxOver === 'function') idolFxOver();
    // Kết liễu Sấm Chớp (LÔI THẦN GIÁNG THẾ) - js/characters/thunder/finisher.js
    if (typeof thfFxOver === 'function') thfFxOver();
    // Kết liễu Cơ Bản dạng MAIN (THỨC TỈNH) - js/characters/basic/finisher.js
    if (typeof mnfFxOver === 'function') mnfFxOver();
    // Kết liễu Dynamite (SẬP HẦM MỎ VÀNG) - js/characters/dynamite/logic.js + render.js
    if (typeof dynFxOver === 'function') dynFxOver();
    // Kết liễu Hai Nòng (SONG XẠ GIAO THOA) - js/characters/twin_gun/render.js
    if (typeof tgFxOver === 'function') tgFxOver();
    // Kết liễu Mortar (TỌA ĐỘ HỦY DIỆT) - js/characters/mortar/logic.js + render.js
    if (typeof mrFxOver === 'function') mrFxOver();
    // Kết liễu Batter (HOME RUN) - js/characters/batter/logic.js + render.js
    if (typeof btFxOver === 'function') btFxOver();
    // Kết liễu Kẻ Thu Thập (ĐÓNG HỘP SƯU TẦM) - js/characters/collector/summons.js + render.js
    if (typeof colFxOver === 'function') colFxOver();
    // Kết liễu The Admin (SYSTEM SHUTDOWN) - js/characters/the_admin/logic.js + render.js
    if (typeof tadFxOver === 'function') tadFxOver();
    // Kết liễu Hellrider (HIGHWAY TO HELL) - js/characters/hellrider/logic.js + render.js
    if (typeof hlFxOver === 'function') hlFxOver();
    // Kết liễu Pháo Lửa (HỎA NGỤC THIÊU RỤI) - js/characters/fire_cannon/finisher.js
    if (typeof fcfFxOver === 'function') fcfFxOver();
    if (typeof pdfFxOver === 'function') pdfFxOver(); // Pháo Điện: LÔI KIẾP
    if (typeof akfFxOver === 'function') akfFxOver(); // Ảnh Kiếm: NHẤT THIỂM
    if (typeof khfFxOver === 'function') khfFxOver(); // Kính Hoa Thủy Nguyệt: KÍNH VỠ · TRĂNG TAN
    if (typeof hlyFxOver === 'function') hlyFxOver(); // Hồ Ly: CỬU VĨ · HỒ HỎA TÁNG HOA
    if (typeof njaFxOver === 'function') njaFxOver(); // Rút Kiếm Ra!: NHẤT ĐAO · THU KIẾM

    // Particles & Floating Numbers
    updateAndDrawParticles();
    updateAndDrawFloatingTexts();

    ctx.restore(); // Restore from Screen Shake & Camera Jump & Guest Viewport Inversion

    // Tiền hiển thị trong bảng điểm (HTML) – không vẽ lên canvas để khỏi đè lên xe ở làn dưới

    // Update Header Coin Counters
    let p1CoinEl = document.getElementById('p1-coin-val');
    let p2CoinEl = document.getElementById('p2-coin-val');
    // Chỉ ghi DOM khi giá trị đổi (tránh tính lại layout mỗi khung hình trên điện thoại)
    if (p1CoinEl && p1CoinEl.textContent !== String(gameState.p1Coins)) p1CoinEl.textContent = gameState.p1Coins;
    if (p2CoinEl && p2CoinEl.textContent !== String(gameState.p2Coins)) p2CoinEl.textContent = gameState.p2Coins;

    // Fatal Cinematic Victory Sequence
    // Có hiệu ứng kết liễu -> băng rôn THẮNG hiện 3s SAU khi hiệu ứng diễn xong (mốc do host tính trong
    // fatalCinematic.bannerAt, xem fatalCinematicStep ở js/game/physics.js); không có kết liễu: như cũ.
    if (fatalCinematic.active && fatalCinematic.bannerAt >= 0) {
        drawVictoryBanner(fatalCinematic.winnerId, Math.max(0, fatalCinematic.timer), VICTORY_BANNER_SPAN);
    }
}

// Băng rôn thắng hiệp: hiện trong VICTORY_BANNER_SPAN tick rồi hết hiệp
const VICTORY_BANNER_SPAN = 87;
const VICTORY_FX_DELAY = 0;        // kết liễu diễn xong là hiện màn thắng ngay
const VICTORY_TOTAL_CAP = 600;     // tối đa 10s cho cả màn kết hiệp (không bao giờ treo)
const FINISHER_FX_CLASSES = ['FsFinisher', 'TsFinisher', 'JkFinisher', 'JgFinisher', 'CgFinisher', 'ClFinisher', 'JpFinisher', 'WsFinisher', 'StFinisher', 'TatFinisher', 'OpFinisher', 'BmFinisher', 'ArFinisher', 'PsyFinisher', 'TlFinisher', 'JlFinisher', 'KgFinisher', 'BodyFinisher', 'TcFinisher', 'CocFinisher', 'PrFinisher', 'AdFinisher', 'TnFinisher', 'WdFinisher', 'DtpFinisher', 'RgFinisher', 'SwFinisher', 'IdolFinisher', 'ThFinisher', 'MainFinisher', 'DynFinisher', 'TgFinisher', 'MrFinisher', 'FcFinisher', 'BtFinisher', 'HlFinisher', 'ColFinisher', 'TadFinisher', 'PdFinisher', 'AkFinisher', 'KhFinisher', 'HoLyFinisher', 'NjaFinisher'];
function finisherFxActive() {
    if (typeof bodyEffects === 'undefined') return false;
    for (const e of bodyEffects) {
        if (!e || !e.active || !e.constructor) continue;
        if (FINISHER_FX_CLASSES.includes(e.constructor.name)) return true;
    }
    return false;
}
