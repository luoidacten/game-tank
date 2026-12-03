# Cuồng Phong (`storm`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#14).

## Nội dung

- **Evo 3 Gió Đổi Chiều ($130)** — buff cú lao có sẵn: đang lao lên làn địch, giữ ←/→ để **lái** cú lao (6px/tick) theo địch; đạn bị phản trên đường lao +50% dame. Cú lao phản được đạn → +10 Nộ.
  - Kế hoạch gốc là "bẻ góc 1 lần thành chữ V"; đổi thành lái liên tục vì xe chỉ chạy ngang — chữ V chỉ là một cách lái lệch ngang, lái liên tục dễ hiểu hơn và dùng được cho bot.
- **Evo 4 Hồi Phong ($150, CD 10s)** — "nút đã tay" cho cơ chế tụ lực:
  - Đang đứng: phóng ngay **Gió Lốc** (như nhả ở 60%) không cần tụ 1.75s.
  - Đang ẩn trong Gió Lốc / Lôi Bão: chém kết ngay (đủ nhát chẻ lốc) rồi bay về làn; địch nằm trên cột bay về ăn thêm 0.6 dame.
  - Nộ: +0.6/s, +6/HP mất, +10 mỗi cú lao phản được đạn.
- **Tuyệt Kỹ CUỒNG PHONG LÔI BẠO (4s)** — mây đen kéo ngang trời, phễu lốc khổng lồ chóp chạm làn địch, loe về giữa sân, **đi theo xe người tung** (lái bằng ←/→). Hút địch về tâm (1.3px/tick), nuốt đạn địch quanh lốc, sét giáng mỗi 0.5s (9% Max HP + chậm). Bất tử 1.5s đầu. Trần 60% Max HP địch. **Kết liễu**: sét trúng địch ≤ 25% → LỐC NUỐT.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Mắt Bão: lái nhanh hơn 50%, bẻ lái xoá đạn quanh xe. |
| 1+4 | Hồi Phong hồi chiêu nhanh hơn 25%. |
| 2+3 | Mỗi cú lao kéo theo 1 Phân Thân. |
| 2+4 | Lôi Bạo kèm Phân Thân lao chém mỗi 1s. |
| 3+4 | Đang ẩn trong lốc: giữ ←/→ lái cả cơn lốc. |
| 1+2+3+4 | Hồi Phong không hồi chiêu trong Lôi Bạo (+ mọi cờ trên). |

Ghi chú: các cặp 1+4 / 2+3 / 3+4 được định nghĩa riêng để không nhận phần chung (+1 HP, +1 khiên) — khiên thêm làm Cuồng Phong (vốn hay bất tử khi ẩn) thắng 94–100%.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2, `bal.js` 8 seed × 2 phía × 2 hiệp)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.6, st nhận ×1.4 | 81.3% | 65.6% |
| 1+3 | — | 56.3% | 56.3% |
| 1+4 | HP ×0.7, st nhận ×1.4 | 100% | 53.1% |
| 2+3 | HP ×0.6, st nhận ×1.4 | 96.9% | 53.1% |
| 2+4 | HP ×0.6, st nhận ×1.35 | 90.6% | 56.3% |
| 3+4 | st nhận ×1.17 | 100% | 65.6% |
| 1+2+3+4 | HP ×0.35, st nhận ×2 | 100% | 59.4% |

Kết quả nhảy bậc (34% ↔ 66%) theo số phát chịu được nên 1+2 / 3+4 dừng ở 65.6% (mức kế dưới là 34%).
