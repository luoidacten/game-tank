# Batter (`batter`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#88).

## Nội dung

- **Evo 3 Cú Vung Ngược ($130)**: trong 0.4s sau khi Vung Gậy kết thúc (vòng xanh nhạt quanh xe), NHẤP Bắn → vung ngược chiều lần 2 (vệt quét xanh ngược chiều), không tốn hồi chiêu, vẫn Home Run.
- **Evo 4 Bóng Xoáy ($150, CD 9s)**: ném ngay 1 curveball (vệt xoáy vàng) bẻ cong đón đầu địch (lái tối đa 0.14px/tick² — vẫn né được), 1.2 dame, xuyên khiên. Nộ: +9/Home Run, +0.6/s, +6/HP mất.
- **Tuyệt Kỹ HOME RUN DERBY (4s)**: 2 cột đèn sân vận động rọi chéo, khán đài nhấp nhô giơ tay ở mép màn phía người tung, chữ DERBY; gậy vung liên tục không hồi chiêu, mọi đạn đập trúng hoá Bóng Lửa lao thẳng về địch; hết giờ dội tối đa 12 đạn địch trên sân về địch. Trần 60% Max HP địch. **Kết liễu OUT!**: Bóng Lửa trúng địch ≤ 20%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Gậy Nhôm: cú vung ngược quét rộng hơn 40%. |
| 2+4 | Grand Slam: Bóng Xoáy ném 2 bóng. |
| 1+2+3+4 | Derby 6s. |

## Điều chỉnh

- Bóng Xoáy ném NGAY khi bấm (không chờ "pitch kế tiếp") cho đúng tinh thần "nút đã tay"; giảm 1.6 → 1.2 dame và CD 7 → 9s vì đo 100% thắng.
- Nộ Home Run 14 → 9 (Derby xuất hiện ~0.8 lần/hiệp là quá nhiều).
- 2+4 đổi từ "Ultimate phản TẤT CẢ đạn" (Derby vốn đã quét mỗi tick) sang Bóng Xoáy 2 bóng.
- `btFull` dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 46.9% | 46.9% |
| 1+3 | — | 50% | 50% |
| 1+4 | HP ×0.75 | 100% | 56.3% |
| 2+3 | — | 53.1% | 53.1% |
| 3+4 | HP ×0.5, dame ×0.8 | 100% | 62.5% |
| 1+2+3+4 | HP ×0.25, dame ×0.4, st nhận ×1.6 | 100% | 56.3% |

"Trước" của 1+4/3+4/1234 là bản đầu (1.6 dame, CD 7s, +14 Nộ).
