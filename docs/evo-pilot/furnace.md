# Lò Nung (`furnace`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Than Hồng ($120)

Mỗi vụ NỔ tầng Đốt để lại bãi than hồng 3s trên làn địch: đứng trên than +1 tầng Đốt mỗi giây (tối đa 2 tầng — vẫn cần 1 phát trúng để nổ).

## Evo 4: Mở Cửa Lò ($150)

Skill (CD 10s): địch có ≥ 2 tầng Đốt → kích nổ ngay, 1 dame mỗi tầng rồi xoá tầng. Nộ: +10 mỗi vụ Nổ, +1 mỗi tầng Đốt. Tuyệt Kỹ LÒ LUYỆN NGỤC 5s: nội năng vô hạn, mỗi đòn +2 tầng Đốt, địch trong 200px bị kéo về trục X của bạn; Nổ trong Tuyệt Kỹ 3 dame (trần 60% Max HP địch), Nổ lên địch ≤ 25% máu → kết liễu.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Than hồng cháy 5s. |
| 2+3 | Tích Tụ: bãi than to hơn 40% và cháy 4s. |
| 3+4 | Mở Cửa Lò cũng để lại bãi than. |
| 1+2+3+4 | Lò Luyện Ngục kéo dài 7s. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Bãi than: hố đen viền đỏ, khe dung nham nhấp nháy, tàn lửa bay lên. Vụ nổ: quầng cam + vòng + tia. Skill: cửa lò sáng trắng mở trên xe, cột lửa 3 lớp phun tới địch rồi nổ, chữ MỞ CỬA LÒ ×tầng. Tuyệt Kỹ: màn đỏ cam, mép phía mình rực lửa, vòng lửa nhiều lưỡi quanh xe, tia lửa phun lên trời lúc mở nắp, xe nung đỏ, xích nhiệt kéo địch, sóng nhiệt lăn ngang.

## Điều chỉnh so với gợi ý kế hoạch

Code thực tế nổ ở 3 tầng Đốt (không phải 5): bãi than chỉ đặt tối đa 2 tầng để vẫn cần một phát trúng. Trong Tuyệt Kỹ, Nổ chỉ 3 dame và có trần 60% Max HP địch (Nổ 5 dame mỗi 2 phát là quá mạnh). Tổ hợp 2+3 của gợi ý cần Skill (Evo 4) nên đổi thành bãi than to hơn 40% + 4s; thêm 3+4 (Mở Cửa Lò để lại than).

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 61.3% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | HP × 0.8, nhận × 1.25 | 57.5% | 23-17 | 40 | 0 |
| 1+3 | HP × 0.85, nhận × 1.2 | 62.5% | 25-15 | 40 | 0 |
| 1+4 | HP × 0.65, nhận × 1.45 | 50% | 20-20 | 40 | 0.05 |
| 2+3 | HP × 1.5 | 52.5% | 21-19 | 40 | 0 |
| 2+4 | HP × 1.15 | 55% | 22-18 | 40 | 0.33 |
| 3+4 | HP × 1.45 | 37.5% | 15-25 | 40 | 0.47 |
| 1+2+3+4 | HP × 0.45, nhận × 2 | 40% | 16-24 | 40 | 0.2 |

Lò Nung có dame cố định (Nổ 5) nên chủ yếu chỉnh HP.

## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Lò Nung — Tuyệt Kỹ, 390×844](images/furnace.png)
