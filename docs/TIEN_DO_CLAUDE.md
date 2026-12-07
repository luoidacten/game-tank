# Tiến độ & ghi nhớ cho phiên Claude tiếp theo

> Đọc file này + `AGENTS.md` trước khi làm tiếp. Nhánh làm việc: `claude/peaceful-goodall-w1qjps` (push sau mỗi việc, không tạo PR nếu không được yêu cầu). Trả lời người dùng bằng **tiếng Việt**.

## Luật làm việc người dùng đặt
- Tiết kiệm token: **tối đa 2 agent cùng lúc, tốt nhất 1**; làm việc dễ trước, push từng phần.
- Agent hay bị ngắt vì giới hạn 5 giờ → dặn agent **commit từng body ngay khi xong**; người dùng nhắn "tiếp tục/thử lại" thì `SendMessage` cho agent cũ (không tạo mới). Nếu phiên mới không còn agent cũ: vào worktree `.claude/worktrees/agent-*`, xem `git log`/`git status`, gộp phần đã commit rồi giao lại phần còn thiếu.
- Codex (ChatGPT) cũng có thể được giao việc qua GitHub issue; mình là người quản lý / kiểm tra / gộp.
- Mọi việc cần: `for f in js/*/*.js js/*/*/*.js; do node --check $f || echo BAD $f; done` và `node tools/smoke.js` (in `done 91`). Playwright: `require('/opt/node22/lib/node_modules/playwright')`, `chromium.launch()`.

## Việc đang dở (ưu tiên)
1. **Evo 3/4 đợt C: XONG & đã gộp** (shadow_hunter, kiem_su, cung, juggernaut, cluster_gun, batter, mortar, dynamite + theme lô A/B). Còn lệch: shadow_hunter 1+3 yếu (25%); 1234 của cluster_gun 65.6%, cung/shadow_hunter 62.5%; mortar các cặp ~62.5%.
2. **Evo 3/4 55 body còn lại — 2 agent song song (worktree, commit từng body, chưa push)**:
   - Đợt D: storm blade_god van_kiem water_gun am_duong_su the_strongest mirror sukuna magician inventor shortgunATK thunder magnet evolution death_lock creator necromancer genius kiem_khach sprayer customize dj steel_hook flower_shadow kiem_vu t_zero raven_oca
   - Đợt E: lazer_beam chrononeo gemini blood_lord kazuki tsukiyo joker clone jet_pilot tat_sat boomerang arachnid psychokinesis tailor jack_6_lo kusarigama the_clock coc the_adapter tinh wind diep_thanh_phong railgun skinwalker idol hellrider collector the_admin
   - Bị ngắt: SendMessage agent cũ; mất agent thì vào `.claude/worktrees/agent-*` xem git log, gộp phần đã commit, giao lại phần thiếu. Khi xong: `git merge` từng nhánh (xung đột ở evolutions.js/modules.js/body-guides.js/index.html: giữ cả hai), smoke, push.
   - Luật mới người dùng: Evo 3 có thể là BUFF cơ chế cũ thay vì nội tại mới (mẫu: Bow Chuyển Thế).
   - **portal** chưa làm: cần làm lại bộ kỹ năng trước (`docs/DANH_GIA_2D_MOVE.md`).
3. **The Train (Mảnh Ký Ức 1)**: Phase 1 chạy được, đã buff (máu x1.6, dame +35%, Cuồng Nộ ≤30%). Còn: biến thể Phase 2.1–3.3 thật sự (hiện là Phase 1 tăng chỉ số), Thiêu Đốt, online; sửa: vài body gần như 0 dame lên tàu (the_strongest, sprayer, steel_hook, magnet, thunder, the_clock, one_punch, blood_lord…), Explosion chỉ trúng 1 toa, tia lazer_beam xuyên tàu đang chạy. Thiết kế: `docs/MANH_KY_UC_THE_TRAIN.md`. Code: `js/game/train/*`, `js/render/train-art.js`.

## Việc người dùng hỏi nhưng chưa làm / chờ quyết
- MAIN (Cơ Bản) thắng ~88.8% bot-vs-bot — chưa quyết có hạ không (nên đụng HP/Hồi Ức hoặc tỉ lệ 8%).
- Thiên Tài: người dùng báo "không mở được cửa hàng, robot lỗi nhỏ" — chưa tái hiện được, chờ mô tả/ảnh.
- 2D MOVE (game riêng trên Unity, điều khiển kiểu Brawl Stars 360°, map rộng camera bám xe): **tạm hoãn**. Đánh giá body: `docs/DANH_GIA_2D_MOVE.md`. Unity chạy trên máy người dùng (Remote Control) khi bắt đầu.
- Chế độ offline mới (đã chọn thứ tự): Zombie Rush → Mảnh Ký Ức (boss, đang làm The Train) → nâng cấp bot (bot đánh & mua đồ kém) → Lore.

## Đã làm gần đây (để khỏi làm lại)
- **Đồ hoạ xe động (`js/render/tank-fx.js`, mở rộng `game-feel.js`)**: hoạt ảnh bắn theo KIỂU VŨ KHÍ (`FIRE_STYLE_BY_BODY`, ghi đè `registerFireStyle(id,{style,color,muzzles,amp,dur,draw})`; giật nòng theo kiểu, âm = lao tới), xích chạy theo quãng đường (`TA.treadT`), bụi + vệt bánh, lửa phản lực/quầng lơ lửng (`TANK_LOCOMOTION`), nghiêng lò xo; ngoại hình Evo 1/2/3/4 + 7 huy hiệu tổ hợp + Full 1234 (vàng, hào quang) cho mọi body, `registerEvoLook(id,{e1..e4,combo})`, 47 body có phụ kiện Evo riêng (`EVO_SIGNATURE`). Vẽ lại wind, hellrider, collector, twin_gun, railgun, batter. Chỉ đọc state, hạt trong bể riêng.
- **Cảm giác chơi / chuyển cảnh / HUD**: `js/game/round-countdown.js` (đếm ngược HIỆP N → 3·2·1·CHIẾN!, đóng băng tickPhysics ~2.6s rồi dời mốc bo/thùng; bỏ qua ở Phòng Tập; `FeelOpts` cài đặt ⏱ đếm ngược / 🌀 giảm rung; smoke đặt `window.__noCountdown`), `js/render/transitions.js` (NeonWipe quét neon, băng rôn THẮNG HIỆP mới + bản xoay cho P2, chớp kết liễu, tỉ số chung cuộc thật), `js/game/game-feel.js` (hit-stop/slow-mo chỉ offline, rung mượt, camera thở, giật nòng, loé sáng khi trúng, nghiêng xe, vệt đạn, hạt vụn mép sân, viền máu thấp). HUD: vệt trễ máu + số sát thương gộp (`js/render/tank-hud.js`, `js/core/effects.js`).
- **Body mới Ảnh Kiếm (`anh_kiem`, body #93)**: rút kiếm 0.25s mỗi phát (nhấp hoặc giữ); ĐOẠT KIẾM (vùng cảnh báo cả 2 bên thấy; địch bắn trong lúc rút kiếm -> huỷ đòn, Câm Lặng, đạn ra ngay; hồi khi trúng/nhận khiên); ĐOẠT NHỊP (trói 0.33s, hồi 1s; địch Câm nhận +20%); LƯỚT ẢNH (đổi hướng nhanh). Evo 1 Bộ Pháp Vô Ảnh, Evo 2 Phong Ấn Kiếm, Evo 3 Đoạt Đạn, Evo 4 Tĩnh Tâm/Nhất Thiểm, Nộ THIÊN ẢNH TRẢM, kết liễu NHẤT THIỂM · ĐOẠN ẢNH. `rootTimer` (Trói) giờ có tác dụng chung trong js/player/update.js. Mô phỏng: base 45.7%, evo 36.1% (bot không dùng Skill/Nộ). Ý tưởng gốc: `docs/Y_TUONG_BODY.md`.
- **Body mới Pháo Điện (`phao_dien`, body #92)**: giữ Bắn = cột điện, Điện Tích tụ dần 0.01→1.5 dame/s, Sét Lan (giật mọi thứ trong cột rồi nhảy sang mục tiêu gần), Cột Thu Lôi (Nhiễm Điện). Evo 1 Cao Áp, Evo 2 Giáp Điện Cao Thế (chặn nổ), Full Siêu Dẫn. Mô phỏng base 61.3%. Evo 3/4 ĐÃ LÀM (Điện Nối Cao Thế, Cầu Sét, LÔI ĐÌNH VẠN QUÂN; Skill lần 2 dừng cầu; Sét Lan) — `docs/evo-pilot/phao_dien.md`. **EMP chung đã sửa**: `applyEMP` (js/core/hooks.js) tắt mọi nội tại/Skill/Nộ, Cuộn Quá Tải dùng chung.
- **Luật mới**: làm Evo 3/4 bằng 1 agent, 5 body mỗi lần push (tiết kiệm token).
- **Người dùng muốn**: Evo 3 không nhất thiết là nội tại mới, có thể buff cơ chế cũ. Bow: bỏ Tên Ghim (mất cân bằng) → **Chuyển Thế** (đổi kiểu sau khi đã bắn → đòn đặc biệt của kiểu vừa rời + cường hoá 3 phát; hồi 3s). Xem `docs/evo-pilot/cung.md`.
- Online: 2 kiểu kết nối **🌍 ONLINE (WebSocket qua MQTT, `js/online/relay.js`, ưu tiên `demo.tbmq.io:443`)** và **📡 LAN (P2P)**; đã bỏ TURN. Môi trường cloud `game-tank` mở sẵn các host MQTT để test.
- Gojo/Sukuna: bỏ "trúng đòn ngắt niệm" → **Khiên Chú Lực** khi giữ niệm (`jjkShieldTick` trong `js/player/combat.js`).
- Đối thủ MAIN / Con Đường Tiến Hóa: lượt chọn lõi Vàng bồi thường hiện khi mở shop (`js/game/evo-system.js`).
- Phòng Tập: nút EVO qua Evo 3/4/Full 3+4/1234, nút ⚡ ĐẦY NỘ, ⏱ SKILL KHÔNG HỒI (`js/ai/bot.js`).
- 16 G.E.A.R Evo 3/4 (`js/game/gear-evo34.js`, #153–#168). Shotgun Skill mới **Bão Đạn Treo**. Huyết Ma Đại Tiệc Máu sửa; các chiêu lao sang sân địch hụt thì về làn, chiêu bất tử nhấp Bắn để kết sớm.
- Tsukiyo: Nhẫn Đạo đếm mọi món FEET theo loại; buff dame; đổi phong cách +30%.
- Làm đẹp Evo 3/4 dùng chung: `js/render/evo-fx.js` (nút Skill canvas, vòng Nộ, băng tên, màn mở Tuyệt Kỹ).
- Sửa lỗi canvas 0px (drawImage) khi khung sân ẩn.
