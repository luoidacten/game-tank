# Tiến độ & ghi nhớ cho phiên Claude tiếp theo

> Đọc file này + `AGENTS.md` trước khi làm tiếp. Nhánh làm việc: `claude/peaceful-goodall-w1qjps` (push sau mỗi việc, không tạo PR nếu không được yêu cầu). Trả lời người dùng bằng **tiếng Việt**.

## Luật làm việc người dùng đặt
- Tiết kiệm token: **tối đa 2 agent cùng lúc, tốt nhất 1**; làm việc dễ trước, push từng phần.
- Agent hay bị ngắt vì giới hạn 5 giờ → dặn agent **commit từng body ngay khi xong**; người dùng nhắn "tiếp tục/thử lại" thì `SendMessage` cho agent cũ (không tạo mới). Nếu phiên mới không còn agent cũ: vào worktree `.claude/worktrees/agent-*`, xem `git log`/`git status`, gộp phần đã commit rồi giao lại phần còn thiếu.
- Codex (ChatGPT) cũng có thể được giao việc qua GitHub issue; mình là người quản lý / kiểm tra / gộp.
- Mọi việc cần: `for f in js/*/*.js js/*/*/*.js; do node --check $f || echo BAD $f; done` và `node tools/smoke.js` (in `done 91`). Playwright: `require('/opt/node22/lib/node_modules/playwright')`, `chromium.launch()`.

## Việc đang dở (ưu tiên)
1. **Evo 3/4 đợt C** (agent đang chạy, nhánh `worktree-agent-a5e1de49bda44f3ab`): đã gộp theme lô A/B + shadow_hunter, kiem_su, cung. Còn **juggernaut, cluster_gun, batter, mortar, dynamite** → khi xong: `git merge` nhánh đó (xung đột thường ở `index.html`, `js/data/evolutions.js`, `modules.js`: giữ cả hai phía), chạy smoke, push.
2. **Evo 3/4 các body còn lại (~51 body)**: làm theo đợt 8 body, 1 agent/lần, theo `docs/KE_HOACH_EVO_3_4.md` mục 3. Mỗi body: `js/characters/<id>/evo.js` (EvoBodyKit.register + **EvoFx.theme** màu/icon/khẩu hiệu), mô tả ở `evolutions.js` / `modules.js` / `body-guides.js`, bảng cân bằng `docs/evo-pilot/<id>.md` (mục tiêu ≤ ~60% vs basic Evo 1+2), ảnh tự kiểm. Mẫu prompt agent: xem các đợt trước (đọc AGENTS.md, EVO_FRAMEWORK.md, KE_HOACH mục 1+3; Tuyệt Kỹ trần 60% Max HP; kết liễu qua `EvoBodyKit.hit` để G.E.A.R Lưỡi Hái/Bùa Hộ Mệnh chạy; P1/P2; NET_CLASSES; bot).
   - Danh sách còn thiếu: chạy lệnh in body chưa có `evo.js`:
     `node -e "global.window=global;const fs=require('fs');eval(fs.readFileSync('js/data/modules.js','utf8').replace(/^const MODULES/m,'global.MODULES'));const h=new Set(fs.readdirSync('js/characters').filter(d=>fs.existsSync('js/characters/'+d+'/evo.js')));console.log(MODULES.BODY.map(b=>b.id).filter(i=>!h.has(i)&&i!=='basic').join(' '))"`
   - **portal** cần LÀM LẠI cả bộ kỹ năng trước (xem `docs/DANH_GIA_2D_MOVE.md`: Xuyên Không qua vật cản, đạn xuyên tường, cặp cổng).
3. **The Train (Mảnh Ký Ức 1)**: Phase 1 chạy được, đã buff (máu x1.6, dame +35%, Cuồng Nộ ≤30%). Còn: biến thể Phase 2.1–3.3 thật sự (hiện là Phase 1 tăng chỉ số), Thiêu Đốt, online; sửa: vài body gần như 0 dame lên tàu (the_strongest, sprayer, steel_hook, magnet, thunder, the_clock, one_punch, blood_lord…), Explosion chỉ trúng 1 toa, tia lazer_beam xuyên tàu đang chạy. Thiết kế: `docs/MANH_KY_UC_THE_TRAIN.md`. Code: `js/game/train/*`, `js/render/train-art.js`.

## Việc người dùng hỏi nhưng chưa làm / chờ quyết
- MAIN (Cơ Bản) thắng ~88.8% bot-vs-bot — chưa quyết có hạ không (nên đụng HP/Hồi Ức hoặc tỉ lệ 8%).
- Thiên Tài: người dùng báo "không mở được cửa hàng, robot lỗi nhỏ" — chưa tái hiện được, chờ mô tả/ảnh.
- 2D MOVE (game riêng trên Unity, điều khiển kiểu Brawl Stars 360°, map rộng camera bám xe): **tạm hoãn**. Đánh giá body: `docs/DANH_GIA_2D_MOVE.md`. Unity chạy trên máy người dùng (Remote Control) khi bắt đầu.
- Chế độ offline mới (đã chọn thứ tự): Zombie Rush → Mảnh Ký Ức (boss, đang làm The Train) → nâng cấp bot (bot đánh & mua đồ kém) → Lore.

## Đã làm gần đây (để khỏi làm lại)
- **Người dùng muốn**: Evo 3 không nhất thiết là nội tại mới, có thể buff cơ chế cũ. Bow: bỏ Tên Ghim (mất cân bằng) → **Chuyển Thế** (đổi kiểu sau khi đã bắn → đòn đặc biệt của kiểu vừa rời + cường hoá 3 phát; hồi 3s). Xem `docs/evo-pilot/cung.md`.
- Online: 2 kiểu kết nối **🌍 ONLINE (WebSocket qua MQTT, `js/online/relay.js`, ưu tiên `demo.tbmq.io:443`)** và **📡 LAN (P2P)**; đã bỏ TURN. Môi trường cloud `game-tank` mở sẵn các host MQTT để test.
- Gojo/Sukuna: bỏ "trúng đòn ngắt niệm" → **Khiên Chú Lực** khi giữ niệm (`jjkShieldTick` trong `js/player/combat.js`).
- Đối thủ MAIN / Con Đường Tiến Hóa: lượt chọn lõi Vàng bồi thường hiện khi mở shop (`js/game/evo-system.js`).
- Phòng Tập: nút EVO qua Evo 3/4/Full 3+4/1234, nút ⚡ ĐẦY NỘ, ⏱ SKILL KHÔNG HỒI (`js/ai/bot.js`).
- 16 G.E.A.R Evo 3/4 (`js/game/gear-evo34.js`, #153–#168). Shotgun Skill mới **Bão Đạn Treo**. Huyết Ma Đại Tiệc Máu sửa; các chiêu lao sang sân địch hụt thì về làn, chiêu bất tử nhấp Bắn để kết sớm.
- Tsukiyo: Nhẫn Đạo đếm mọi món FEET theo loại; buff dame; đổi phong cách +30%.
- Làm đẹp Evo 3/4 dùng chung: `js/render/evo-fx.js` (nút Skill canvas, vòng Nộ, băng tên, màn mở Tuyệt Kỹ).
- Sửa lỗi canvas 0px (drawImage) khi khung sân ẩn.
