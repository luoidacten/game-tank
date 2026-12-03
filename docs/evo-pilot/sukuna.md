# Vua Đầu Bếp (`sukuna`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#29).

## Nội dung

- **Evo 3 Giải Lưới ($150)**: buff nhát Giải có sẵn, đúng kế hoạch. Chém Giải rồi **giữ tiếp ~0.17s** thì 3 nhát Giải (trái chéo, giữa, phải chéo) tự cắt thành lưới. Tốn 3× Chú Lực một nhát (27, hoặc 21 khi có Evo 2). Nếu giữ lâu hơn thì vẫn vào Phản Chuyển như cũ.
- **Evo 4 Phách Thích Ứng ($200, CD 9s)**: một nhát chém lớn (rộng 96px) gây 0.3 + 8% Max HP địch và xuyên khiên.
  - Nộ: +1 mỗi Chú Lực tiêu, +12 mỗi Hắc Thiểm.
- **Tuyệt Kỹ PHỤC MA NGỰ TRÙ TỬ** (điều kiện: Chú Lực ≥ 60, không tiêu Chú Lực): Lĩnh Vực 4s.
  - Hình ảnh: một miếu thờ xương đỏ mọc ở góc mép làn địch, đặt phía xa xe địch để không che xe. Làn địch phủ đỏ, vết chém trắng xuất hiện khắp nơi.
  - Sát thương: làn địch bị Giải liên tục 0.15 dame mỗi 0.25s, xuyên khiên, không thể chặn hay phản. Toàn bộ nằm trong trần 60% Max HP qua `EvoA.hit`/`EvoA.cap`.
  - Kết liễu: địch ≤ 25% máu bị băm nát (`EvoA.hit` với execute 0.25).

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Fuga: nhát Giải Lưới trúng để lại lửa 2s (0.1 dame/0.5s). |
| 1+4 | Phách trúng hoàn 15 Chú Lực. |
| 2+3 | Nhát Giải Lưới rộng gấp đôi. |
| 2+4 | Phách Diện Rộng: Lĩnh Vực xoá đạn thường của địch. |
| 3+4 | Phách kèm 2 nhát Giải chéo hai bên. |
| 1+2+3+4 | Lĩnh Vực 5s, kết thúc bằng 1 Fuga miễn phí (vẫn trong trần sát thương). |

Thêm so với kế hoạch: tổ hợp 1+4, 2+3 và 3+4 được định nghĩa riêng để bỏ phần thưởng chung (+1 HP, +10% dame, +1 khiên). Với body có hồi máu và Chú Lực đỡ đòn, phần thưởng này làm thắng ~100%.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.45, dame ×0.55 | 93.8% | 56.3% |
| 1+3 | HP ×0.7, dame ×0.7 | 84.4% | 43.8% |
| 1+4 | HP ×0.65, dame ×0.65 | 84.4% | 59.4% |
| 2+3 | HP ×0.45, dame ×0.5 | 100% | 46.9% |
| 2+4 | HP ×0.25, dame ×0.3, st nhận ×1.3 | 100% | 53.1% |
| 3+4 | HP ×0.65, dame ×0.65 | 87.5% | 53.1% |
| 1+2+3+4 | HP ×0.2, dame ×0.2, st nhận ×3 | 100% | 53.1% |

Bộ cũ (Phản Chuyển hồi máu, Chú Lực đỡ đòn, Fuga 2.1) vốn đã rất mạnh trước basic, nên mọi cặp đều cần hạ.
