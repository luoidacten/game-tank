# Kiếm Tôn (`blade_god`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#19).

## Nội dung

- **Evo 3 Kiếm Ý ($130)** — buff bộ đếm Phá Thiên có sẵn: mỗi nhát kiếm trúng địch **+1 bộ đếm** (tối đa 1 lần/0.5s, không bao giờ nhảy qua nhát thứ 10) → Phá Thiên Kiếm tới nhanh gần gấp đôi khi đánh trúng; Phá Thiên Kiếm +25% dame.
  - **Lệch kế hoạch**: bỏ *Kiếm Tâm Tự Chọn* (giữ 0.4s chọn loại kiếm). Kiếm Tôn bắn tự động khi giữ nút (mỗi 0.7s) nên "giữ 0.4s" đụng thao tác bắn; chọn loại kiếm cũng khó hiểu và lợi ích nhỏ. Buff bộ đếm dễ hiểu, thưởng người đánh trúng.
- **Evo 4 Quy Tông ($170, CD 10s)**: mọi Quang Kiếm đang lơ lửng phóng tia sau 0.3s (cột ngắm chuyển đỏ nhấp nháy = cảnh báo có sẵn của Quang Kiếm) + gọi thêm 1 Quang Kiếm ngắm thẳng cột địch (phóng sau 0.5s). Nộ: +4 mỗi nhát trúng (≤1 lần/0.5s), +12 mỗi Phá Thiên, +0.6/s, +6/HP mất.
- **Tuyệt Kỹ PHÁ THIÊN GIÁNG THẾ** — **điều kiện: bộ đếm ≥ 5/10** (chấm đếm 10 vạch trên xe, nút hiện "cần đếm 5/10"). Trời nứt vàng sau lưng địch, thanh kiếm vàng-đen khổng lồ treo giữa sân chĩa vào địch, vòng ngắm bám địch 0.8s rồi KHOÁ ĐỎ 0.5s và giáng: 45% Max HP + câm lặng 2s; bộ đếm về 0. Trần 60% Max HP. **Kết liễu**: địch ≤ 30% → CHÉM ĐÔI.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Phá Thiên Kiếm kéo theo 2 Quang Kiếm hai bên. |
| 2+4 | Quy Tông gọi 2 Quang Kiếm; Giáng Thế kéo theo 4 kiếm Tuyệt Diệt. |
| 1+2+3+4 | Sau Tuyệt Kỹ bộ đếm bắt đầu ở 5. |

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.5, dame ×0.6 | 100% | 56.3% |
| 1+3 | HP ×0.75 | 71.9% | 59.4% |
| 1+4 | HP ×0.55, dame ×0.75 | 90.6% | 59.4% |
| 2+3 | HP ×0.95 | 62.5% | 53.1% |
| 2+4 | HP ×0.6, dame ×0.8 | 84.4% | 46.9% |
| 3+4 | HP ×0.8 | 65.6% | 59.4% |
| 1+2+3+4 | HP ×0.2, dame ×0.15, st nhận ×3 | 100% | 56.3% |

1+2+3+4 cần hệ số rất nặng vì các nội tại Full Evo (kiếm tự rải, Tuyệt Diệt) có dame cố định không theo `p.damage`.
