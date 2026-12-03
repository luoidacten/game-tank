# Gương (`mirror`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Nội dung

- **Evo 3 Ảnh Kép ($120)** — buff Đổi + Bắn Nhanh có sẵn: trong 1.5s bắn nhanh sau khi Đổi, mỗi viên kèm 1 viên ẢNH bắn ra từ vị trí đối xứng của sân (60% dame). **Lệch kế hoạch:** body không có bản sao của chính mình để "bắn cùng", nên Evo 3 dựa vào cửa sổ Bắn Nhanh sau Đổi (cơ chế có sẵn) thay vì thêm bản sao mới.
- **Evo 4 Vỡ Gương ($150, CD 10s)**: Đổi ngay không cần giữ 1s (không tốn hồi chiêu Đổi; vẫn có buff Evo 1), chỗ cũ vỡ thành 6 mảnh kính bay về địch (35% dame/mảnh). Nộ: +8 mỗi viên Ảnh trúng, +6 mỗi lần Đổi.
- **Tuyệt Kỹ MÊ CUNG GƯƠNG (5s)**: sân tách 4 ô gương (vạch kính dọc + ngang qua tâm), 3 bóng gương của bạn ở các vị trí đối xứng (bóng ở nửa sân địch được kéo về gần tâm 45%) cùng bắn 50% dame về địch mỗi 0.4s; đạn địch chạm bóng gương bị phản lại 50% dame. Mọi dame trong lúc Tuyệt Kỹ bị `EvoA.cap` giới hạn 60% Max HP địch.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Ảnh Kép 100% dame. |
| 2+4 | Vỡ Gương tạo Ảnh chiếu địch như Evo 2. |
| 1+2+3+4 | Mê Cung Gương 6s, bóng gương bắn 70% dame. |

Lệch kế hoạch: tổ hợp `'13'` x1.8 hạ còn 100% (viên ảnh đã bắn rất dày trong 1.5s), `'23'` → `'24'` (mảnh kính tạo Ảnh chiếu gắn với Skill Vỡ Gương), `'1234'` đổi thành kéo dài Mê Cung (bóng gương không phải thực thể nên không Hoán Đổi).

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.55, dame ×0.7 | 78.1% | 59.4% |
| 1+3 | HP ×1.6, dame ×1.35 | 25.0% | 59.4% |
| 1+4 | HP ×0.6, dame ×0.7 | 75.0% | 59.4% |
| 2+3 | HP ×1.4, dame ×1.25 | 31.3% | 59.4% |
| 2+4 | — | 46.9% | 46.9% |
| 3+4 | HP ×0.7, dame ×0.8 | 81.3% | 46.9% |
| 1+2+3+4 | HP ×0.15, dame ×0.15, st nhận ×4 | 100% | 53.1% |

Full Evo cũ (Ảnh chiếu động bất tử, dame x1.5) là nguồn sức mạnh chính của 1+2+3+4 nên cần hệ số nặng.
