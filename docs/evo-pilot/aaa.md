# Pháo Cao Xạ (`aaa`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Hiệu Chỉnh Toạ Độ ($130)

GIỮ Bắn: thả vòng pháo kích lên làn địch, vòng bám theo trục X của BẠN tối đa 1.5s; NHẢ: vòng khoá đỏ 0.35s rồi nổ (thay cho pháo kích tự nhắm).

## Evo 4: Khai Hoả Ngay ($140)

Skill (CD 8s): kích ngay chu kỳ tự bắn 4s, loạt này x1.5 dame, vòng đếm bắt đầu lại. Nộ: +6 mỗi đòn trúng, +4 mỗi vật thể bay bị bắn hạ. Tuyệt Kỹ LƯỚI PHÒNG KHÔNG 4s: lưới cao xạ tự bắn hạ đạn & drone địch, 8 quả pháo kích (cảnh báo 0.9s) rơi theo địch.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Vòng hiệu chỉnh nổ to hơn 30%. |
| 2+4 | Lưới Phòng Không kèm 2 đợt Mưa Tên Lửa (3 quả mỗi đợt). |
| 1+2+3+4 | Mỗi vật thể bị bắn hạ rơi thành 1 quả pháo kích lên địch (tối đa 6). |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Evo 3: thước ngắm vàng chia độ xoay, tia quét radar, đường dò nét đứt từ xe; nhả thì vòng khoá đỏ co lại. Skill: loé nòng, tia toả, vỏ đạn văng. Tuyệt Kỹ: trời báo động đỏ, còi nhấp nháy ở hai mép, hai đèn pha quét trời từ góc sân phía mình, pháo sáng đỏ rơi chậm, lưới đạn vạch bắn chéo lên, mỗi vật bị bắn hạ có vệt đạn + chùm nổ, đếm số vật bị hạ.

## Điều chỉnh so với gợi ý kế hoạch

Nộ +6 mỗi đòn trúng (không tách được pháo kích với đạn tự bắn vì Explosion không gắn nguồn). Quả pháo Tuyệt Kỹ 0.4× dame xe, không nổ bồi, cảnh báo 0.9s.

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 98.8% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | HP × 0.5, dame × 0.22, nhận × 2 | 50% | 20-20 | 40 | 0 |
| 1+3 | HP × 0.6, dame × 0.35, nhận × 1.6 | 52.5% | 21-19 | 40 | 0 |
| 1+4 | HP × 0.3, dame × 0.08, nhận × 2.8 | 52.5% | 21-19 | 40 | 2.05 |
| 2+3 | HP × 0.55, dame × 0.25, nhận × 1.9 | 50% | 20-20 | 40 | 0 |
| 2+4 | HP × 0.5, dame × 0.22, nhận × 2 | 47.5% | 19-21 | 40 | 1.27 |
| 3+4 | HP × 0.6, dame × 0.35, nhận × 1.6 | 60% | 24-16 | 40 | 0.75 |
| 1+2+3+4 | HP × 0.3, dame × 0.15, nhận × 2.8 | 50% | 20-20 | 40 | 1.27 |

Pháo Cao Xạ vốn thắng 98.8% trước basic (bot basic không né được pháo kích ghim mục tiêu), nên mọi cặp nhận hệ số dame rất thấp.

## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Pháo Cao Xạ — Tuyệt Kỹ, 390×844](images/aaa.png)
