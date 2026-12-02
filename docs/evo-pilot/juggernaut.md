# Juggernaut (`juggernaut`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#62).

## Nội dung

- **Evo 3 Bá Khí Chồng Chất ($130)**: Bá Khí tối đa 5 tầng (chấm vàng thêm dưới xe). Đạn Bá Khí bắn khi đang ≥ 3 tầng xuyên tường/vật cản.
- **Evo 4 Gầm Uy ($160, CD 12s)**: 3 vòng sóng cam-vàng + vạch sóng âm hình nón; huỷ mọi `HitscanWarning` của địch, câm địch 0.5s (ngắt tụ lực), hất ngược đạn địch trong 170px, +1 Bá Khí. Nộ: +15 mỗi lần MIỄN NHIỄM, +8/HP mất, +0.8/s.
- **Tuyệt Kỹ BÁ THỂ GIÁNG LÂM (4s)**: xiềng xích vỡ tung, mặt đất nứt quanh xe, hào quang thân x1.5; mọi phát là Đạn Bá Khí tối đa to hơn và xuyên vật cản (hồi bắn 10 tick), sát thương nhận −60%. Trần 60% Max HP địch. **Kết liễu PHÁ XIỀNG**: trúng địch ≤ 20%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Thần Chiến Bất Bại). |
| 1+3 | Kháng Thể: đủ 5 tầng miễn DoT. |
| 2+3 | Gậy Ông: Gầm Uy trả ngược khống chế đã hấp thụ (mặc định choáng). |
| 1+2+3+4 | Bá Thể 6s. |

## Điều chỉnh

- Không đổi kích thước hitbox x1.5 (dễ kẹt va chạm / online) — chỉ hào quang khổng lồ.
- `jgFull` dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2; lệch ±10% giữa các lần chạy)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.45, dame ×0.65 | 96.9% | 65.6% |
| 1+3 | HP ×1.25 | 40.6% | 43.8% |
| 1+4 | — | 46.9% | 46.9% |
| 2+3 | HP ×1.3 | 28.1% | 53.1% |
| 3+4 | HP ×1.05 | 37.5% | 50% |
| 1+2+3+4 | HP ×0.3, dame ×0.4, st nhận ×1.5 | 100% | 59.4% |
