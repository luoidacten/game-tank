# Xe Tiền — Evo 3/4 (lô A)

## Evo 3: Bắn Bằng Vàng ($110)

Giữ Bắn 0.5s để bật/tắt ĐẠN VÀNG; nhấp vẫn là bắn (bắn khi nhả). Đạn vàng tốn $1/phát, +40% dame, hình đồng xu xoay có vệt vàng; phá xe tiền trung lập rơi thêm 60$ (gấp đôi). Hết tiền tự tắt. Khi bật, 6 đồng xu xoay quanh xe để đối thủ nhận ra.

## Evo 4: Mua Chuộc ($170, CD 16s)

Skill tiêu $30: mọi đạn địch đang ở nửa sân mình biến thành đồng xu bay vòng về xe ($1/viên). Sóng vàng quét nửa sân. Thiếu $30 thì không tiêu CD.

- Nộ: +1/$ tiêu, +0.5/$ nhặt (tối đa 12 mỗi lần), +1.5/dame gây; nền +0.8/s, không lấy Nộ từ dame nhận.
- Tuyệt Kỹ **THU MUA THÙ ĐỊCH** (4.2s): màn tối ánh vàng, ký hiệu $ lớn xoay trên xe, mưa tiền. Cứ 0.38s một bao tiền / xe tiền mini rơi xuống quanh địch: cột sáng + vòng cảnh báo 0.8s (khoá đỏ 0.3s cuối), chạm 1 dame + cướp $5. Tổng sát thương tối đa 60% Max HP địch, không kết liễu.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Đạn vàng chỉ tốn $0.5/phát. |
| 2+4 | Mua Chuộc miễn phí khi đang có ≥ $300. |
| 3+4 | Đạn vàng trúng địch +4 Nộ. |
| 1+2+3+4 | Suốt Tuyệt Kỹ, 3 xe tiền Evo 1 lao kèm (có cảnh báo 2s như cũ). |

Cặp khác nhận thưởng chung của framework.

## Cân bằng

Cách đo như [báo cáo thí điểm](../EVO_PILOT_RESULTS.md): INIT + vòng vật lý của `tools/sim.js`, đối thủ basic Evo 1+2 (tắt MAIN), cả hai có Giáp Thép + nâng dame, map classic, đổi phía P1/P2, 2 hiệp/seed, 20 seed = 80 hiệp/cặp; bot body bật qua `EvoBodyKit.bot`. Riêng Xe Tiền đo ở **Cấp 1** (mua $15) vì bản sắc body là mua Cấp Độ; ở Cấp 0 (2 HP) mọi cặp không có Evo 1 đều < 10%, còn Cấp 3 thì mọi cặp > 80%.

Hệ số lối ghép (khai báo trong `js/characters/money_tank/evo.js`, áp dụng khi có cặp Evo):

| Cặp | Max HP | Dame | Sát thương nhận | Thắng (80 hiệp) | Tuyệt Kỹ/hiệp | Skill/hiệp |
|---|---:|---:|---:|---:|---:|---:|
| 1+2 | ×1 | ×1 | ×1.25 | 52.5% | – | – |
| 1+3 | ×1 | ×0.8 | ×1.3 | 55% | – | – |
| 1+4 | ×0.5 | ×0.7 | ×1.5 | 56.3% | 0.29 | 0.71 |
| 2+3 | ×1.9 | ×1 | ×1 | 46.3% | – | – |
| 2+4 | ×2.35 | ×1 | ×1 | 51.3% | 0.78 | 0.86 |
| 3+4 | ×1.9 | ×1 | ×1 | 48.8% | 0.89 | 0.78 |
| 1+2+3+4 | ×0.4 | ×0.55 | ×1.6 | 73.8% | 0.38 | 0.65 |

Trước khi chỉnh (Cấp 1, 20 seed): 1+2 66.3%, 1+3 68.8%, 1+4 66.3%, 2+3 56.3%, 2+4 36.3%, 3+4 42.5%, 1234 100%. Evo 1 (xe tiền tấn công) là nguồn sát thương chính nên các cặp có Evo 1 bị giảm máu/tăng sát thương nhận; cặp không có Evo 1 được tăng Max HP để bù thân 2 HP. 1+2+3+4 vẫn cao vì phép đo không mô phỏng bồi thường $200 + lõi Vàng cho đối thủ của Con Đường Tiến Hóa.

## Kiểm chứng

- P1 và P2: bật/tắt vàng, đạn vàng tốn tiền, Mua Chuộc chỉ đổi đạn ở nửa sân mình và trả xu về xe, Tuyệt Kỹ gây sát thương trong trần và cướp tiền; không lỗi trang.
- `FEATURE_EVO34 = false`: chỉ còn 2 Evo cũ, chạy 600 tick hai phía không lỗi.

![Xe Tiền: Tuyệt Kỹ (trên) và Mua Chuộc (dưới)](images/money_tank.jpg)
