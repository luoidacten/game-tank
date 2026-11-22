# Ghost (`ghost`) — Evo 3/4

Lô B (8 body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Evo 3: Nhập Hồn ($110)

Mỗi lần Vô Ảnh bật/tắt để lại 1 Ấn Hồn (tàn ảnh câm 2.5s). NHẤP ĐÚP: đổi chỗ tức thì với tàn ảnh gần nhất (hồi 3s) và Vô Ảnh 0.5s, chỗ cũ hóa tàn ảnh.

## Evo 4: Vô Ảnh Tức Thì ($140)

Skill (CD 9s): vào Vô Ảnh ngay 1.5s bất kể chu kỳ; phát kế tiếp xuyên và +30% dame. Nộ: +10 mỗi phát trúng khi vô hình, +5 mỗi đạn địch sượt qua trong 30px. Tuyệt Kỹ QUỶ NHẬP TRÀNG 2.5s: hồn nhập bóng xe địch — địch bị đảo trái/phải (Juggernaut miễn), mất 0.4 dame mỗi 0.5s; thoát ra nổ đẩy lùi, kết liễu địch ≤ 20%. Xác Ghost đứng yên, chỉ Vô Ảnh 1.5s đầu.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Nhập Hồn kích Vô Ảnh 1s sau khi đổi chỗ. |
| 2+4 | Ảo Ảnh: 2 Tàn Ảnh hiện dưới xe địch bị nhập và nã đạn vào nó. |
| 3+4 | Đổi chỗ bằng Nhập Hồn +12 Nộ. |
| 1+2+3+4 | Quỷ Nhập Tràng kéo dài 3.5s. |

Cặp chưa khai báo nhận thưởng chung của framework (+1 Max HP, +10% dame, 1 khiên). Cặp chốt theo 2 Evo mua đầu; 1234 chỉ khi đủ 4 Evo + Con Đường Tiến Hóa.

## Hình ảnh & dàn cảnh

Ấn Hồn vẽ thành hồn xanh mờ có trăng khuyết; đổi chỗ để lại hai làn khói xoắn nối hai điểm. Skill: vòng sương bung + hạt hồn. Tuyệt Kỹ: hồn bay theo đường cong sang địch (mở màn 0.3s), màn ngả lam tối, quỷ áo choàng trùm lên xe địch với tay bóng siết thân xe, đôi mắt trắng chớp, ký tự thì thầm xoay quanh, dây hồn nét đứt nối về xác; thoát ra là sóng nổ trắng xanh.

## Điều chỉnh so với gợi ý kế hoạch

Không có Evo 2 thì không có Tàn Ảnh, nên Evo 3 tự để lại Ấn Hồn (tàn ảnh câm) mỗi lần Vô Ảnh bật/tắt; đổi chỗ cho thêm Vô Ảnh 0.5s (1+3: 1s). Đạn Ghost vốn đã xuyên khi vô hình nên Skill cho phát kế +30% dame. Xác Ghost chỉ Vô Ảnh 1.5s đầu của Tuyệt Kỹ (luật miễn nhiễm ≤ 1.5s). Thêm tổ hợp 3+4 (+12 Nộ mỗi lần đổi chỗ).

## Cân bằng

Đối thủ chuẩn: basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng sát thương (1234 dùng Con Đường Tiến Hóa, không FEET). Cách đo như `docs/EVO_PILOT_RESULTS.md` (INIT + RUN của `tools/sim.js`, map classic, 2 hiệp/seed, đổi P1/P2; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). Mốc trước: 1+2 + Full = 50% (20 seed, 80 hiệp).

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L | Hiệp | Tuyệt Kỹ/hiệp |
|---|---|---:|---:|---:|---:|
| 1+2 | — | 55% | 22-18 | 40 | 0 |
| 1+3 | HP × 2, dame × 1.3 | 50% | 20-20 | 40 | 0 |
| 1+4 | HP × 1 | 55% | 22-18 | 40 | 0.55 |
| 2+3 | HP × 0.7, dame × 0.55, nhận × 1.5 | 42.5% | 17-23 | 40 | 0 |
| 2+4 | dame × 0.7, nhận × 1.3 | 60% | 24-16 | 40 | 0.5 |
| 3+4 | HP × 1.4, dame × 1.15 | 62.5% | 25-15 | 40 | 1.13 |
| 1+2+3+4 | HP × 0.35, dame × 0.35, nhận × 2 | 55% | 22-18 | 40 | 0.95 |

1+3 / 3+4 yếu vì thiếu Tàn Ảnh bắn của Evo 2 nên được tăng HP/dame.

## Kiểm chứng

Ca Playwright riêng (ngoài repo): mua Evo 3 + 4 + Full, thao tác Evo 3, Skill, đầy Nộ → Tuyệt Kỹ, kết liễu; chạy cả P1 (dưới) và P2 (trên), không lỗi trang. `node tools/smoke.js` in `done 91`.

![Ghost — Tuyệt Kỹ, 390×844](images/ghost.png)
