# Âm Dương Sư (`am_duong_su`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#23).

## Nội dung

- **Evo 3 Đảo Cực ($130)** — buff cặp bùa có sẵn, **tự động**: địch đang mang ≥ 2 lá bùa CÙNG loại (không có lá ngược) → lá mới nhất tự đảo cực Âm ↔ Dương và kích nổ cặp ngay. Hai phát trúng bất kỳ = 1 vụ nổ bùa (bình thường phải trúng xen kẽ Âm rồi Dương).
  - **Lệch kế hoạch**: kế hoạch gốc là "giữ 0.4s đảo cực mọi bùa". Âm Dương Sư bắn liên tục khi giữ nút nên thao tác giữ đụng việc bắn; bùa chỉ sống 1.25s nên người chơi khó canh. Bản tự động giữ đúng ý tưởng (ép cặp lệch thành cặp nổ) mà dễ hiểu.
- **Evo 4 Thái Cực Đồ ($160, CD 14s)**: pháp đồ âm dương 3s ngay trước xe (bán kính 80): đạn địch vào nửa Âm (trái) chậm 60%, vào nửa Dương (phải) bị đảo ngược về chủ (`reflectBulletClone`). Nộ: +10 mỗi cặp bùa nổ (bọc `Talisman.prototype.combine`), +0.7/s, +6/HP mất.
- **Tuyệt Kỹ CỬU VĨ THỨC THẦN (5s)**: đầu hồ ly trắng trên xe, 9 đuôi xoè quạt mang bùa Âm/Dương xen kẽ; mỗi 0.5s một đuôi phóng lá bùa vào **vị trí địch lúc phóng** (bay 0.3s — né được). Mỗi cặp lá trúng nổ 12% Max HP; trần 60%. **Kết liễu**: lá thứ 9 trúng khi địch ≤ 30%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Đảo cực gây choáng 0.3s. |
| 2+4 | Thái Cực Đồ hết giờ để lại Pháp Trận. |
| 1+2+3+4 | Cửu Vĩ có 12 đuôi bùa. |

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.6, dame ×0.7 | 84.4% | 59.4% |
| 1+3 | HP ×1.6, dame ×1.35 | 18.8% | 46.9% |
| 1+4 | HP ×0.5, dame ×0.55 | 87.5% | 46.9% |
| 2+3 | HP ×1.6, dame ×1.35 | 28.1% | 46.9% |
| 2+4 | HP ×1.6, dame ×1.35 | 31.3% | 43.8% |
| 3+4 | HP ×1.5, dame ×1.3 | 25.0% | 46.9% |
| 1+2+3+4 | HP ×0.2, dame ×0.25, st nhận ×2.5 | 100% | 46.9% |

Các cặp không có Evo 1 (bùa sống ngắn, nổ nhỏ) yếu hẳn nên được bù HP/dame; 1+2+3+4 cần hệ số nặng vì Pháp Trận Full Evo (câm lặng + chậm) có dame cố định.
