# Axit Hóa (`acid`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Hũ Axit ($110)

Giữ Bắn 0.5s: ném hũ axit vòng cung (bay qua vật cản) vào làn địch, vỡ thành vũng ăn mòn 3s (−0.25 Max HP/s, chậm, tan khiên). Hồi hũ 4s; nhấp vẫn bắn thường.

## Evo 4: Rút Tinh Chất ($160)

Skill (CD 14s): hút 75% Max HP địch bị ăn mòn trong 6s gần nhất thành Max HP tạm cho bạn (tối đa +1.5, hồi một phần tư; hết hiệp mất). Nộ: +3 mỗi 0.25 Max HP ăn mòn. Tuyệt Kỹ MƯA AXIT 4s: mây độc phủ làn địch −0.2 Max HP/s, khiên tan, chậm 12%; có Độc Hại (Evo 2) và Max HP địch còn ≤ 2 → TAN CHẢY (kết liễu); không có Độc Hại thì Max HP ≤ 2 chỉ bị thiêu máu nhanh hơn.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Hũ vỡ thành vũng cỡ Bào Mòn, ăn mòn gấp đôi. |
| 2+4 | Độc Hại: ngưỡng tan chảy của Mưa Axit thành 2.5 Max HP. |
| 3+4 | Hũ vỡ trúng địch giảm 4s hồi Skill. |
| 1+2+3+4 | Mưa Axit kéo dài 6s. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Hũ thủy tinh xoay bay vòng cung (phóng to theo độ cao, bóng đổ, vòng đích nét đứt), vỡ thành vũng lục lượn sóng có bọt sủi và mảnh kính. Skill: ba dải tinh chất tím → lục cong chảy từ địch về xe, xoáy hút quanh địch, vòng sáng khi nhận. Tuyệt Kỹ: màn tối tím, mây độc khép từ hai mép vào làn địch, mưa chéo lục/tím, gợn nước trên sàn, sét lục giáng xuống; số Max HP còn lại hiện cạnh địch; tan chảy là quầng lục + tia tím.

## Điều chỉnh so với gợi ý kế hoạch

Kết liễu TAN CHẢY chỉ khi có Độc Hại (Evo 2) — ngưỡng 2 Max HP (2+4: 2.5). Không có Evo 2 thì Max HP ≤ 2 chỉ bị thiêu máu nhanh hơn và mưa không ăn mòn xuống dưới 2: đo thấy 1+4 thắng 84% vì mưa kéo Max HP về 1 để đạn axit gây 4 dame. Skill lấy 75% lượng ăn mòn, tối đa +1.5 (gợi ý: toàn bộ). Nộ +3/0.25 Max HP (gợi ý +8) vì Bào Mòn ăn mòn 2 Max HP mỗi phát. Thêm tổ hợp 3+4 (hũ trúng giảm 4s hồi Skill).

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 81.3% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | HP × 0.7, nhận × 1.3 | 62.5% | 25-15 | 40 | 0 |
| 1+3 | HP × 0.75, nhận × 1.3 | 50% | 20-20 | 40 | 0 |
| 1+4 | HP × 0.45, nhận × 1.8 | 57.5% | 23-17 | 40 | 0.75 |
| 2+3 | HP × 0.65, nhận × 1.4 | 62.5% | 25-15 | 40 | 0 |
| 2+4 | — | 57.5% | 23-17 | 40 | 0.8 |
| 3+4 | — | 57.5% | 23-17 | 40 | 0.7 |
| 1+2+3+4 | HP × 0.2, nhận × 3.5 | 57.5% | 23-17 | 40 | 0.57 |

Đạn axit có dame cố định nên chỉ chỉnh được HP và sát thương nhận.

## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Axit Hóa — Tuyệt Kỹ, 390×844](images/acid.png)
