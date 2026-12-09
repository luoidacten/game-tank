# 🔁 Bàn giao (để phiên làm việc mới tiếp tục)

## Trạng thái
- Nhánh làm việc: `claude/peaceful-goodall-w1qjps` — mọi thứ đã push.
- 67 body + **Hệ thống 150 Lõi Công Nghệ G.E.A.R (`#1 – #150`)** tại `js/data/gears.js` & `js/game/gear-system.js` (chi tiết nhật ký ở `NOTE_Antigravity.md`).
- Danh sách việc còn lại: **`docs/TODO.md`** (theo thứ tự ưu tiên).
- Cẩm nang body (tự sinh): `docs/BODIES.md`. Các bản đặc tả người dùng gửi đã làm xong và đã xoá khỏi `docs/` (xem lịch sử git nếu cần).
- Người dùng muốn: **làm từng việc một** (tiết kiệm token), xong việc nào thì gộp → smoke test → push → cập nhật `docs/TODO.md` + `docs/BODIES.md`, rồi tự làm việc kế tiếp.

## Công cụ (thư mục `tools/`)
| File | Dùng để |
|---|---|
| `tools/smoke.js` | Chạy thử mọi body (Playwright, bắn/đi ngẫu nhiên). In `done N` là không có lỗi trang. Chạy: `node tools/smoke.js` |
| `tools/sim.js` | Chứa chuỗi `INIT` (đồng hồ giả: `window.__advance(ms)`, `__clearTimers`) để viết test tất định. |
| `tools/docs/extract.js` + `tools/docs/gen.py` | Tạo lại `docs/BODIES.md`: `node tools/docs/extract.js && python3 tools/docs/gen.py tools/docs/simavg.json` |
| `tools/docs/changes.json` | Ghi chú thay đổi theo body (hiện trong BODIES.md). Thêm/sửa khi đổi body. |
| `tools/union.py` | Gộp xung đột kiểu "cả 2 nhánh cùng thêm vào cuối danh sách" (index.html, modules.js, evolutions.js, netstate.js, smart-bot.js). |
| `tools/agents/common.md` | Hướng dẫn cho agent khi **thêm body mới**. |
| `tools/agents/mod.md` | Hướng dẫn cho agent khi **sửa body có sẵn**. |
| `tools/agents/art.md` + `art-spec.md` | Hướng dẫn & đặc tả vẽ xe/đạn (registerTankArt / registerBulletArt). |

Chromium: `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`, Playwright: `require('/opt/node22/lib/node_modules/playwright')`.

## Kiến trúc nhanh
- Script thường (không module), thứ tự nạp trong `index.html`. Body: `js/characters/<id>/logic.js` + `render.js` (+ `summons.js`).
- Hook: `CharHooks.register(id, {setup, update, shoot, draw, ...})`, `BulletHooks`.
- Thực thể dùng chung: mảng `bodyEffects` (mỗi class mới phải thêm vào `NET_CLASSES` trong `js/online/netstate.js` để online đồng bộ).
- **Online mặc định = ROLLBACK NETCODE** (kiểu GGPO, `js/online/rollback.js`): trong lúc đánh cả 2 máy cùng mô phỏng xác định
  (`js/core/sim.js`: RNG sfc32 seed chung, đồng hồ theo tick, setTimeout -> hẹn giờ theo tick; `js/core/snapshot.js`: lưu/khôi phục tại chỗ
  + băm; `js/core/sim-hooks.js`: tách hiệu ứng khỏi RNG mô phỏng, không phát lại khi mô phỏng lại, đặt lại biến ẩn đầu phiên).
  START_ROUND của host kèm `rb:{seed, base, gs}`; gói RBI = phím theo tick (hex, kèm tick chưa xác nhận), RBH = băm mỗi 60 tick,
  RBW = ảnh chụp sửa lệch (captureWorld), RBX = về chế độ cũ. Trễ phím 1–2 tick, dự đoán tối đa 8 tick, máy chạy trước tự chậm lại.
  Kết thúc hiệp chỉ chốt khi tick đó đã chắc chắn (host gọi endRound thật -> ROUND_END như cũ). Khán giả vẫn nhận SYNC từ host.
  Cờ: `localStorage.cy_netcode = 'host'` để dùng chế độ cũ (host quyết định). HUD góc dưới trái: ping · tick lùi TB/max · trễ · chờ · lệch (nhấp để ẩn, `cy_rbhud`).
- Chế độ cũ (dự phòng): host quyết định, guest chỉ vẽ → state phải là dữ liệu thuần (không hàm/Map).
  Gói SYNC 30/giây = keyframe (~5s/lần hoặc khi guest xin `SYNC_KEY`) + delta: chỉ gửi trường Player / mảng gốc / key gameState có chuỗi mã hoá đổi
  (`NetState.captureSync/applySync`); mốc Date.now() mã hoá theo mốc cố định của host nên không tự đổi mỗi gói. Guest nội suy x/y của xe đối thủ,
  đạn và thực thể có `_nid` theo thời gian host với độ trễ đệm (`NetSmooth`). Trường Player chỉ của máy cục bộ: `NET_LOCAL_PLAYER_KEYS` / `NET_SKIP_PLAYER_KEYS`.
  Phòng: Công khai (hiện trong danh sách, sổ phòng serverless `js/online/lobby.js`: ID cố định `cytank-v1-lobby-0..4`, máy giành được ID làm sổ phòng, quảng cáo TTL 20s) / Riêng tư (mã + mật khẩu, chủ phòng kiểm tra). Bầu máy chủ `js/online/election.js` (DeviceBench): máy mạnh hơn làm host, đổi vai trong sảnh (`swapRole`). `?net=local` = LocalPeer qua BroadcastChannel để thử nhiều tab.
  Giải đấu ONLINE `js/online/tourney-net.js` (TourneyNet): chủ giải mở peer `CYT-xxxxx`, quảng cáo key `'tour'` (🏆) trên sổ phòng; thành viên nối kênh giải (TJOIN/TSTATE/TCALL/TREPORT/TCHAT); mỗi trận 2 máy tự vào phòng riêng tư (`onlineManager.createRoom({code,pw,...})` / `joinRoom`) rồi cả 2 báo kết quả, lệch -> chủ giải xử.
  Lịch đấu `st.sched`: 'seq' Từng trận (gọi 1 trận/lần, tự gọi trận kế; máy rảnh kể cả chủ giải tự XEM) / 'par' Song song (nút 👁 XEM trên bảng giải). Chủ giải cũng là người chơi (slot 0, TCALL gửi cho chính mình). Xem trận `js/online/spectate.js` (NetSpec): máy chủ trận mở peer `CYW-<mã trận>` (≤10 khán giả), chuyển tiếp nguyên gói SYNC/START_ROUND/ROUND_END/LOADOUT/CHAT/EMOTE/PAUSE_STATE (stringify 1 lần); khán giả = `onlineManager.spectator` (guest không gửi gì, NetSmooth nội suy cả 2 xe).
- Đồ hoạ thích ứng `js/core/quality.js` (`Quality.level` high/medium/low: DPR, shadowBlur, số hạt `Quality.particleMult`).
- Vẽ xe: `js/render/tank-art.js` (`registerTankArt`), nhóm art ở `js/render/tank-art/*.js`. Đạn: `js/render/bullet-art.js` (`registerBulletArt`).
- HUD: `js/render/tank-hud.js` (thanh máu/đạn/trạng thái, `hudRowY`), `js/render/empower-hud.js` + `empower-providers.js` (vòng & biểu tượng trên nút bắn, `registerEmpowerHUD`).
- Đạn tự tìm dùng chung `homingTurnScale()` trong `js/core/hooks.js`.
- Đòn hitscan phải có cảnh báo (`scheduleHitscan`) và bị tường Sniper chặn (`sniperWallBlockY`).

## Việc kế tiếp
Xem `docs/TODO.md`. Đang chờ người dùng chơi thử các mục ở phần "Ghi chú / cần xác nhận"; hệ thống G.E.A.R mới cần kiểm tra lỗi & bổ sung hình ảnh hiệu ứng.

## Khung Evo 3/4 (issue #1)

Xem `docs/EVO_FRAMEWORK.md` và comment mới nhất của issue. Body mẫu là `big_bullet`; `basic` không được thêm Evo 3/4 trong giai đoạn này. Khung nằm ở `js/game/evo-system.js`, API dữ liệu/tổ hợp ở `js/data/evolutions.js`. Nút Skill sát Bắn thành cặp đối xứng với hai nút di chuyển.

## Thí điểm Evo 3/4 (issue #2)

Đã triển khai đúng 10 body trong comment cập nhật. Xem [báo cáo, số liệu và giới hạn kiểm chứng](EVO_PILOT_RESULTS.md). API body thí điểm: `js/game/evo-body-kit.js`; module riêng: `js/characters/<body>/evo.js`. Chơi thử thêm các matchup hồi máu/phản đòn và mạng WebRTC giữa hai máy.
- **Bố cục PC 2 người 1 máy (máy tính)**: sân DỌC y như điện thoại (không xoay thế giới) đặt giữa màn hình, phóng `PcLayout.k` cho vừa chiều cao cửa sổ (`PcLayout.fit()` trong `js/core/pc-layout.js`, `updateCanvasDimensions` đặt bề rộng `#gameContainer`); cột TRÁI = P1, cột PHẢI = P2 (`#p1-controls` / `#p2-controls`: thẻ tên body + máu, bảng phím, nút Bắn/tụ lực, nút Skill/Nộ). `js/game/pc-layout-ui.js`: phím A/D di chuyển·S/Space bắn·W skill – ←/→·↓/Enter·↑ (theo `e.code`, `PC_2P_KEYS`), Cài Đặt "Bố cục 2 người" Tự động / PC / Điện thoại (`localStorage.cy_layout2p` = auto|pc|phone). CSS `pc-2p.css` (`body.pc-2p`). Tự bật khi 2 người cùng máy (không bot/online/Phòng Tập/PvE), cửa sổ ngang ≥ 860×460, chuột (hoặc chọn PC). Hai người ngồi cạnh nhau -> `PcLayout.on` thì MỌI thứ của P2 để xuôi: `hudTextFlip()` trả false, chữ nổi (`effects.js`), `FeelOpts.dual()` (đếm ngược / băng rôn thắng hiệp 1 bản), băng Tuyệt Kỹ (`evo-banner-flat`), shop / chọn body / nhánh Evo / Rank (`RankMode.land()`) chia trái/phải không lật. Chữ mới trong body: lật cho P2 thì dùng `hudTextFlip(p)` (đừng tự kiểm `botAI`/`id === 2`). Điện thoại giữ nguyên (P2 lật 180°).
- **Chọn Tự Do + Rank** (`js/game/body-picker.js` lưới chọn body dùng chung, `js/game/match-modes.js` MatchModes/RankMode, `modes.css`): menu Chế độ → 🎯 CHỌN TỰ DO / 🏅 RANK → Bot / 2 người 1 máy / Online. Hiệp 1 chặn ở `renderStandardCards` (`MatchModes.renderPick`), chốt body qua `commitBodyPick` (shop-ui.js). Rank: draft A cấm2·B cấm2·A chọn·B chọn ×3 (vòng 2 đảo lượt), 5 set BO3/5/3/5/7, thắng 3 set; mỗi set chọn bí mật đồng thời 1/3 body (dùng hết 3 mới mở lại). Hết set: hook `RankMode.onMatchEnd` trong `endRound` / `guestEndRound`. Online: tin nhắn ngoài trận `RK_STATE` (máy chủ) / `RK_ACT` (khách) / `MM_MODE`, START_MATCH kèm `mm`; state ở `RankMode.s`, không vào SYNC/Snapshot.
