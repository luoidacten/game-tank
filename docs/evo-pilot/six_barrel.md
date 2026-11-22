# 6 Nòng (`six_barrel`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Quay Không Tải ($120)

NHẤP ĐÚP RỒI GIỮ: nòng quay sẵn mà không bắn, không tăng Nhiệt, tạo lá chắn quay gạt đạn nhỏ trước mũi xe (đi chậm 30%). Nhả ra là bắn ngay không cần khởi động.

## Evo 4: Xả Nhiệt Thành Đạn ($150)

Skill (CD 10s): cần Nhiệt ≥ 20% — tiêu toàn bộ Nhiệt bắn 1 quạt đạn nóng chảy (Nhiệt/8 viên, tối đa 12), Nhiệt về 0, không câm lặng. Nộ: +1 mỗi 0.5s bắn liên tục, nhận sát thương. Tuyệt Kỹ BÃO KIM LOẠI 5s: không sinh Nhiệt, đi tốc thường, 6 nòng tách 3 hướng quạt (trần dame 60% Max HP địch).

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Lá chắn quay hất đạn bị gạt ngược thành mảnh 0.2 dame. |
| 2+4 | Quá Nhiệt: đạn nóng chảy gây Đốt. |
| 1+2+3+4 | Bão Kim Loại bắn 4 hướng. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Lá chắn quay: các nan thép xoay trước mũi xe, gạt đạn có tia bạc. Skill: hơi nóng xả hai bên, quạt đạn nóng chảy hình giọt cam. Tuyệt Kỹ: 6 nòng xoè như cánh hoa thép phát sáng đầu nòng, trục quay trắng nóng, mưa vỏ đạn vàng hai bên, đạn vạch vàng – trắng.

## Điều chỉnh so với gợi ý kế hoạch

Đạn nóng chảy Nhiệt/8 viên (tối đa 12) thay cho Nhiệt/5 để giữ dame Skill trong mức. Tổ hợp 2+3 của gợi ý (đạn nóng chảy) cần Evo 4 nên chuyển thành 2+4; 1+3 hất đạn bị gạt thành mảnh 0.2 dame thay vì dame chạm (hai xe không chạm nhau).

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 65% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | dame × 0.85, nhận × 1.1 | 42.5% | 17-23 | 40 | 0 |
| 1+3 | — | 62.5% | 25-15 | 40 | 0 |
| 1+4 | dame × 0.8 | 50% | 20-20 | 40 | 0.35 |
| 2+3 | dame × 0.7, nhận × 1.3 | 52.5% | 21-19 | 40 | 0 |
| 2+4 | dame × 0.8 | 50% | 20-20 | 40 | 0.72 |
| 3+4 | dame × 0.5, nhận × 1.5 | 55% | 22-18 | 40 | 0.55 |
| 1+2+3+4 | HP × 0.6, dame × 0.5, nhận × 1.7 | 55% | 22-18 | 40 | 0.65 |



## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![6 Nòng — Tuyệt Kỹ, 390×844](images/six_barrel.png)
