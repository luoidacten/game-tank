# Cao Bồi (`revolver`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Xoay Ổ ($110)

NHẤP ĐÚP: xoay ổ — viên kế tiếp nhảy thẳng tới viên thứ 6 (đạn đồng x2, xuyên khiên), bỏ các viên giữa.

## Evo 4: Nạp Một Tay ($150)

Skill (CD 9s): nạp đầy ổ ngay không cần bắn cạn; viên đầu của ổ mới cũng là đạn đồng. Nộ: +5 mỗi viên trúng, +15 mỗi lần trúng 6/6. Tuyệt Kỹ GIỜ NGỌ (cần ổ đầy 6 viên): thời gian chậm 1.5s, 6 hồng tâm khắc lên địch rồi 6 phát đạn đồng tự trúng (trần 60% Max HP địch); sau phát 6 địch ≤ 35% → kết liễu. Tiêu cả ổ.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Đạn Độc Đắc: viên 6 nhảy tới bằng Xoay Ổ nổ lớn và choáng 0.6s. |
| 2+4 | Rút Súng: Giờ Ngọ xong hồi đầy ổ. |
| 1+2+3+4 | Giờ Ngọ 12 hồng tâm, kết liễu khi địch ≤ 40%. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Xoay ổ / nạp: ổ 6 viên xoay quanh xe, viên đồng sáng. Tuyệt Kỹ: nhuộm nâu cổ điển + tối viền + thanh điện ảnh, mặt trời đỏ ở mép phía mình, bụi cỏ lăn ngang sân, 6 hồng tâm đỏ khắc dần lên địch, rồi 6 vệt đạn đồng + chữ BANG.

## Điều chỉnh so với gợi ý kế hoạch

Giờ Ngọ: 6 phát tổng 2.7× dame xe (trần 60% Max HP địch) thay vì 6 phát đầy đủ; tiêu cả ổ trừ tổ hợp 2+4. Thời gian chậm làm bằng chậm địch 85% và giảm tốc đạn địch (không đổi nhịp toàn trận để giữ đồng bộ online).

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 88.8% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | dame × 0.45, nhận × 1.55 | 62.5% | 25-15 | 40 | 0 |
| 1+3 | HP × 1.3, dame × 1.3 | 50% | 20-20 | 40 | 0 |
| 1+4 | dame × 0.65, nhận × 1.3 | 57.5% | 23-17 | 40 | 0.1 |
| 2+3 | dame × 0.9 | 62.5% | 25-15 | 40 | 0 |
| 2+4 | dame × 0.9 | 50% | 20-20 | 40 | 0.03 |
| 3+4 | dame × 0.85 | 50% | 20-20 | 40 | 0.05 |
| 1+2+3+4 | HP × 0.5, dame × 0.4, nhận × 1.8 | 65% | 26-14 | 40 | 0.2 |



## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Cao Bồi — Tuyệt Kỹ, 390×844](images/revolver.png)
