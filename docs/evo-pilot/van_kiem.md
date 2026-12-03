# Kiếm Trận (`van_kiem`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#20).

## Nội dung

- **Evo 3 Tâm Kiếm ($130)** — buff Kiếm Thế có sẵn: vào Kiếm Thế chỉ sau **3s giữ** (thay vì 6s). Chưa có Evo 2 thì nhả từ Kiếm Thế vẫn phóng 1 Đại Kiếm cỡ nửa (x5 dame).
  - **Lệch kế hoạch**: bỏ *Kiếm Trận Hộ Thân* (nhấp → kiếm treo xoay quanh xe chặn đạn). Kiếm Trận gọi kiếm bằng GIỮ, kiếm chỉ treo 0.5s trước khi bay nên "kiếm đang treo" gần như không có — nhấp gần như vô dụng. 6s giữ để vào Kiếm Thế là điểm yếu lớn nhất của body, rút xuống 3s dễ hiểu và đáng tiền.
- **Evo 4 Vạn Kiếm Quy Nhất ($160, CD 12s)**: mọi kiếm đang treo/bay của bạn hợp thành 1 Đại Kiếm xuyên phóng thẳng, dame x(1 + 0.3/kiếm), tối đa x4. Nộ: +1 mỗi kiếm trúng, +10 mỗi lần vào Kiếm Thế, +0.7/s, +6/HP mất.
- **Tuyệt Kỹ KIẾM THẾ VẠN TƯỢNG (4s)**: Kiếm Thế tối đa không cần giữ, đi lại tự do; 3 vòng trận pháp (vàng/xanh) xoay trước mũi xe, mỗi 8 tick mỗi cửa phóng 1 kiếm tốc x3 (36px/tick); kết thúc bằng 1 Đại Kiếm x6. Mọi sát thương trong Tuyệt Kỹ tính vào ngân sách 60% Max HP địch (`EvoA.cap`). Không có kết liễu.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Mưa Kiếm gọi nhanh gấp đôi khi đang Kiếm Thế. |
| 2+3 | Vào Kiếm Thế chỉ sau 2s. |
| 2+4 | Vạn Kiếm Quy Nhất hồi chiêu 8s. |
| 1+2+3+4 | Kiếm Thế Vạn Tượng mở 5 cửa trận. |

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 53.1% | 53.1% |
| 1+3 | HP ×1.3, dame ×1.2 | 25.0% | 59.4% |
| 1+4 | — | 46.9% | 46.9% |
| 2+3 | HP ×1.5, dame ×1.25 | 15.6% | 43.8% |
| 2+4 | HP ×1.7, dame ×1.3 | 18.8% | 56.3% |
| 3+4 | HP ×1.3, dame ×1.2 | 25.0% | 40.6% |
| 1+2+3+4 | HP ×0.35, dame ×0.5, st nhận ×1.4 | 96.9% | 50.0% |

Bot mô phỏng giữ nút ngẫu nhiên (≤1.6s) nên gần như không vào Kiếm Thế — Tâm Kiếm bị đánh giá thấp trong sim; người chơi thật sẽ mạnh hơn bảng.
