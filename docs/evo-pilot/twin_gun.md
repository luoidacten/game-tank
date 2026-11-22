# Hai Nòng (`twin_gun`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Khép Nòng ($120)

GIỮ Bắn 0.4s: bật/tắt khép nòng — 2 viên chồng thành 1 viên giữa x2.2 dame (mất kẹp hai bên, không Song Trúng). Có Evo 3 thì giữ nút không tự xả liên tục: nhấp để bắn.

## Evo 4: Gọng Kìm ($150)

Skill (CD 8s): 2 viên xoè chéo rồi khép lại cắt nhau đúng vị trí địch lúc bắn; trúng cả 2 → choáng 0.4s. Nộ: +10 mỗi lần cả 2 viên trúng. Tuyệt Kỹ SONG LONG 4s: 2 dòng đạn rồng xanh – rồng hồng uốn lượn quấn nhau, kẹp địch từ hai phía (trần dame 60% Max HP địch).

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Nòng Xoay: khép nòng x2.5. |
| 2+4 | Từ Tính: Song Long hút địch về giữa hai dòng rồng. |
| 1+2+3+4 | Song Long kéo dài 6s. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Khép nòng: hai đốm xanh/hồng chập vào nhau, viên khép có lõi vàng viền xanh – hồng. Gọng Kìm: hai mũi tên sáng xoè ra rồi khép, trúng cả hai có dấu X xanh – hồng. Tuyệt Kỹ: hai dòng đạn được vẽ thành rồng xanh và rồng hồng (thân phát sáng 3 lớp, vảy, đầu rồng có sừng, râu, mắt) uốn lượn quấn nhau.

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 20% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | HP × 1.3, dame × 1.25 | 52.5% | 21-19 | 40 | 0 |
| 1+3 | HP × 1.4, dame × 1.3 | 52.5% | 21-19 | 40 | 0 |
| 1+4 | HP × 1, dame × 1 | 40% | 16-24 | 40 | 0.05 |
| 2+3 | HP × 1.4, dame × 1.3 | 47.5% | 19-21 | 40 | 0 |
| 2+4 | HP × 1.35, dame × 1.25 | 42.5% | 17-23 | 40 | 0.33 |
| 3+4 | HP × 1.3, dame × 1.2 | 57.5% | 23-17 | 40 | 0.23 |
| 1+2+3+4 | HP × 0.65, dame × 0.65, nhận × 1.4 | 42.5% | 17-23 | 40 | 0.38 |

Hai Nòng vốn yếu trước bot ngẫu nhiên (1+2: 20%) nên các cặp được tăng HP/dame.

## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Hai Nòng — Tuyệt Kỹ, 390×844](images/twin_gun.png)
