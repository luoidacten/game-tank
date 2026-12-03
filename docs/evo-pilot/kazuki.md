# Kazuki (`kazuki`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#59).

## Nội dung

- **Evo 3 Tàn Ảnh Kiếm ($160)**: mỗi Kiếm Thế Quyết (trừ Loạn Vũ) → 0.5s sau 1 Hư Ảnh tím hiện tại cột vừa đánh, tự lặp lại đúng thế đó với 50% dame (1+3: 70%), không tốn Ý Niệm, không cộng Kiếm Ý. AA = lốc kiếm nhỏ (3 nhịp), AB = đâm cột có cảnh báo (`scheduleHitscan` qua `EvoBodyKit.ray`), BA = chữ X (Vết Thương Sâu), BB = nhát xuyên phá bay (bản thể không lao lại).
- **Evo 4 Nhất Niệm ($200, CD 12s)**: tung ngay 1 Kiếm Thế Quyết, không cần 2 nhịp, không tốn Ý Niệm. Chọn theo hướng đang giữ: ← AA, → BA, không giữ AB, giữ cả 2 BB (xe chỉ chạy ngang nên không có ↑/↓ như kế hoạch). Vẫn cộng Kiếm Ý / thành Loạn Vũ nếu đủ 5 như thường.
- **Nộ**: +6 mỗi Kiếm Thế Quyết, +15 mỗi Nghịch Trảm đỡ trúng, +0.5/s, +6/HP mất. **Điều kiện tung: Kiếm Ý ≥ 5** (tiêu 5).
- **Tuyệt Kỹ VÔ TƯỚNG KIẾM VỰC (2.5s)**: mực tàu loang khắp sân, 2 Hư Ảnh đứng ±60px; 4 nhịp AA → AB → BA → BB, mỗi nhịp bản thể (80%) + mỗi Hư Ảnh (60%) cùng ra thế. Chữ "無" hiện dần cùng 2 nét kiếm chéo. Trần 60% Max HP địch.
- **Kết liễu**: hết Kiếm Vực mà địch ≤ 25% → "VÔ TƯỚNG — 無!" `EvoA.hit`.
- Thực thể: `KazTornado`, `HitscanWarning`, đạn hook `kazuki` (đã có) + `EvoPilotFx` kind `kzGhost`, `kzFocus`, `kzDomain`.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Vạn Cảnh Trảm Vực). |
| 1+3 | Vô Niệm: Tàn Ảnh 70%. |
| 2+4 | Bách Biến: Kiếm Vực có 3 Hư Ảnh. |
| 1+2+3+4 | Sau Kiếm Vực Nghịch Trảm hồi xong ngay. |

## Lệch kế hoạch

- Kế hoạch Evo 3 "sau Kiếm Thế Quyết giữ 0.4s → Hư Ảnh lặp lại": giữ Bắn đã dùng cho Hữu Trảm (0.25s) và Nghịch Trảm (0.6s), thêm mốc 0.4s sẽ đè lên nhau. Đổi thành **tự lặp lại** (buff Kiếm Thế Quyết), không thêm thao tác.
- Nhất Niệm dùng ←/→/không/cả hai thay cho 4 hướng.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.45, dame ×0.5 | 93.8% | 59.4% |
| 1+3 | HP ×0.5, dame ×0.55 | 90.6% | 56.3% |
| 1+4 | HP ×0.35, dame ×0.42 | 100% | 46.9% |
| 2+3 | HP ×0.55, dame ×0.6 | 90.6% | 53.1% |
| 2+4 | HP ×0.65, dame ×0.7 | 87.5% | 56.3% |
| 3+4 | HP ×0.55, dame ×0.6 | 93.8% | 59.4% |
| 1+2+3+4 | HP ×0.2, dame ×0.25, st nhận ×1.8 | 100% | 56.3% |

Kazuki gốc thắng ~94% bot mô phỏng (gạt đạn + choáng) nên mọi cặp, kể cả 1+2, phải hạ mạnh.
