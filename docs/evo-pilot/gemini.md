# Gemini (`gemini`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#56).

## Nội dung

- **Evo 3 Lá Chắn Song Sinh ($130)**: 2 xe cách ≤ 100px (1+3: 140px) → sát thương 1 xe nhận được chia đôi cho xe kia; Song Hưởng nổ thêm 30% dame (tổng 80% thay 50%). Sợi xoắn ADN xanh-hồng nối 2 xe khi trong tầm.
- **Evo 4 Cộng Hưởng Cưỡng Bức ($160, CD 12s)**: 3s mọi viên trúng của Alpha/Beta tự kích Song Hưởng. Vòng vàng nhịp quanh cả 2 xe.
- **Nộ**: +8 mỗi Song Hưởng, +15 mỗi lần cứu đồng đội (không tính tự khởi động lại), +0.5/s, +6/HP mất.
- **Tuyệt Kỹ NHẤT THỂ (6s)**: điều kiện tung riêng — cả 2 xe đang đứng (1234 không cần, nhập là hồi sinh luôn). Bản Sao bị hai sợi xoắn kéo vào xe (ẩn, không nhận đòn, không tự bắn), HP gộp (Max HP tạm x2), mỗi phát bắn 2 viên Alpha + Beta → tự Song Hưởng. Hết giờ (hoặc xe gục) tách ra chia đều máu. Trần 60% Max HP địch trong suốt chiêu (`EvoA.cap`). Không có kết liễu (kế hoạch không đặt).
- Thực thể: `GeminiTwin` (đã có trong `NET_CLASSES`, thêm cờ thuần `gmMerged`) + `EvoPilotFx` kind `gmForce`, `gmMerge`, `gmSplit`.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Siêu Trí Tuệ Song Hành). |
| 1+3 | Liên Kết: lá chắn tầm 140px. |
| 2+4 | Đệ Quy: mỗi lần Nhất Thể +1 tầng Đệ Quy. |
| 1+2+3+4 | Nhất Thể 8s, hồi sinh đồng đội đang gục. |

## Lệch kế hoạch

- Lá Chắn Song Sinh thêm Song Hưởng +30% để Evo 3 có giá trị tấn công (chia sát thương đơn thuần không tăng tổng máu).
- Nhất Thể không phóng to xe x1.4 (đổi hitbox gây lỗi va chạm), thay bằng vòng hào quang to x1.4.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — (bản gốc) | 100% | 100% |
| 1+3 | HP ×0.45, dame ×0.55 | 100% | 56.3% |
| 1+4 | HP ×0.22, dame ×0.35, st nhận ×1.5 | 96.9% | 68.8% |
| 2+3 | HP ×0.35, dame ×0.45, st nhận ×1.5 | 100% | 65.6% |
| 2+4 | HP ×0.3, dame ×0.3, st nhận ×2.5 | 96.9% | 71.9% |
| 3+4 | HP ×0.35, dame ×0.45, st nhận ×1.5 | 100% | 56.3% |
| 1+2+3+4 | HP ×0.13, dame ×0.25, st nhận ×2 | 100% | 56.3% |

**Còn lệch**: Gemini gốc (1+2) thắng 100% bot mô phỏng — bot sim chỉ nhắm xe chính, Bản Sao AI né đạn và cứu nhau liên tục nên hạ HP/dame gần như không đổi kết quả (thử dame ×0.22 vẫn 96.9%). 1+4 / 2+4 (có Evo 1/2 hồi sinh mạnh) kẹt ~70%. Cần cân bằng lại body gốc (vòng cứu / Bản Sao) trước, không nên ép thêm hệ số.
