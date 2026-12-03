# Shortgun (`shortgunATK`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#34).

## Nội dung

- **Evo 3 Rút Lui Chiến Thuật ($120)**: buff Xung Phong có sẵn, đúng kế hoạch. Giữ Bắn ngay khi nón vừa nổ thì xe bật ngay về chỗ cũ và bắn 1 viên ngắm địch từ giữa đường lùi (100% dame, có Đốt nếu có Evo 1).
- **Evo 4 Đột Kích Thẳng ($150, CD 10s)**: lướt ngang về cột của địch rồi Xung Phong ngay, không tốn đạn. Lượt Xung Phong vẫn dừng theo quét tầm sẵn có.
  - Nộ: +12 mỗi nón trúng (1 lần mỗi nón), +4 mỗi lần Xung Phong.
  - **Lệch kế hoạch:** kế hoạch ghi "+6 mỗi lần phá huỷ". Sự kiện phá huỷ nằm trong closure của `combat.js`, không hook được nên đổi thành +4 mỗi lần Xung Phong.
- **Tuyệt Kỹ CHIẾN TRANH CHỚP NHOÁNG (4s)**: mỗi nhấp Bắn là một lần lướt chéo tối đa 90px về phía địch rồi Xung Phong.
  - Không hồi chiêu, không tốn đạn, bất tử 0.2s mỗi lần lao.
  - Hình ảnh: viền màn đỏ cam rung, vệt lửa zig-zag nối các điểm lao, chữ "BREACH!".
  - Trần sát thương 60% Max HP (`EvoA.cap`).
  - Kết liễu: địch ≤ 30% máu mà dính nón.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Dragon Strike: đường lùi để lại Biển Lửa. |
| 1+4 | Đột Kích Thẳng bất tử 0.33s. |
| 2+3 | Rút lui hồi 1 đạn. |
| 2+4 | Tàn Phá: Đột Kích Thẳng kèm Double Tap. |
| 3+4 | Rút lui giảm 2s hồi chiêu Đột Kích. |
| 1+2+3+4 | Chiến Tranh Chớp Nhoáng 5s. |

**Lệch kế hoạch ở tổ hợp:** kế hoạch ghi `'24'` là "xác bị hạ văng nổ trong Ultimate", nhưng việc này đã có sẵn ở Evo 2 nên đổi thành Đột Kích kèm Double Tap. Tổ hợp 1+4, 2+3 và 3+4 được định nghĩa riêng để bỏ phần thưởng chung +1 khiên.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

Bộ cũ vốn áp đảo basic (1+2 thắng 100%), nên mọi cặp đều bị hạ mạnh.

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.4, dame ×0.42 | 100% | 46.9% |
| 1+3 | HP ×0.4, dame ×0.42 | 93.8% | 40.6% |
| 1+4 | HP ×0.4, dame ×0.4 | 96.9% | 50.0% |
| 2+3 | HP ×0.7, dame ×0.7 | 81.3% | 50.0% |
| 2+4 | HP ×0.85, dame ×0.85 | 62.5% | 59.4% |
| 3+4 | HP ×0.65, dame ×0.65 | 93.8% | 43.8% |
| 1+2+3+4 | HP ×0.25, dame ×0.25, st nhận ×2.5 | 100% | 56.3% |
