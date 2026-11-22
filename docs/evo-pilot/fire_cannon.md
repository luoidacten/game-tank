# Pháo Lửa (`fire_cannon`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Hoả Cầu Chủ Động ($120)

GIỮ Bắn 0.5s rồi nhả: bắn ngay HỎA CẦU (bỏ đếm phát thứ 3), bộ đếm về 0; giữ quá 1s tự bắn. Nhấp: bắn thường khi nhả nút.

## Evo 4: Tường Lửa Phòng Thủ ($150)

Skill (CD 12s): dựng tường lửa ngang trước làn mình 2s — đạn thường của địch bay qua bị thiêu tan (đạn lớn/xuyên đặc biệt vẫn qua). Nộ: +1 mỗi giây địch đang cháy, +4 mỗi Hoả Cầu trúng (+8 nếu kích nổ Bạo Viêm). Tuyệt Kỹ HOẢ NGỤC TRẬN 4s: mỗi 0.5s một thiên thạch lửa rơi dưới chân địch (vòng cảnh báo 0.5s), để lại vùng Đại Hoả 1.5s.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Hoả Cầu chủ động luôn tạo vùng ĐẠI HỎA. |
| 2+3 | Hoả Cầu chủ động trúng địch đang cháy +1 tầng Đốt trước khi kích nổ. |
| 1+2+3+4 | Kết thúc Hoả Ngục Trận dựng TƯỜNG LỬA chắn ngang làn địch. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Evo 3: hoả cầu tụ dần ở miệng nòng, đủ lực có vòng xoay. Skill: hàng lưỡi lửa dựng dọc làn mình, đạn địch bị thiêu thành khói, đếm số viên bị thiêu. Tuyệt Kỹ: trời đỏ cam, tro bay ngược, mỗi thiên thạch kéo vệt lửa 3 lớp từ mép phía địch lao xuống vòng cảnh báo rồi bùng lửa.

## Điều chỉnh so với gợi ý kế hoạch

Tổ hợp 2+3 của gợi ý (tường lửa đốt địch) cần Evo 4 nên đổi thành Hoả Cầu chủ động +1 tầng trước khi kích nổ. Vùng lửa Tuyệt Kỹ 1.5s (power 1.5) để 8 vùng chồng nhau không vượt trần.

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 62.5% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | dame × 0.7, nhận × 1.2 | 50% | 20-20 | 40 | 0 |
| 1+3 | — | 42.5% | 17-23 | 40 | 0 |
| 1+4 | — | 57.5% | 23-17 | 40 | 0.3 |
| 2+3 | dame × 0.75 | 60% | 24-16 | 40 | 0 |
| 2+4 | dame × 0.7, nhận × 1.2 | 45% | 18-22 | 40 | 0.03 |
| 3+4 | dame × 0.7, nhận × 1.2 | 52.5% | 21-19 | 40 | 0.25 |
| 1+2+3+4 | HP × 0.5, dame × 0.35, nhận × 2.1 | 52.5% | 21-19 | 40 | 0.1 |



## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Pháo Lửa — Tuyệt Kỹ, 390×844](images/fire_cannon.png)
