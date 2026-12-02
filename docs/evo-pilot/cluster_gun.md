# Pháo Phân Mảnh (`cluster_gun`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#63).

## Nội dung

- **Evo 3 Lái Mảnh ($130)**: có đạn Phân Mảnh đang bay (≥ 0.25s) thì GIỮ Bắn 10 tick → chế độ lái: xe đứng yên, đạn chậm còn 30%, ←/→ xoay nón toả mảnh (±63°, nón cam + mũi tên vàng vẽ trên viên đạn); NHẢ = tách theo hướng đó. Nhấp nhanh vẫn tách sớm thẳng; không có đạn bay thì giữ vẫn đổi chế độ như cũ.
- **Evo 4 Tách Dây Chuyền ($160, CD 10s)**: mọi mảnh đang bay tách thêm 1 lần (3 mảnh con 60% dame, toả ±20°), vòng sáng vàng-tím tại từng mảnh. Không có mảnh → không tốn CD. Nộ: +2/mảnh trúng, +15/Dễ Vỡ nổ, +0.8/s, +6/HP mất.
- **Tuyệt Kỹ SAO CHỔI PHÂN MẢNH (3.3s)**: viên mẹ khổng lồ có đuôi sao chổi hiện giữa sân, vết nứt sáng lan dần, vành mảnh quay quanh; mỗi 4 tick nhả 3 mảnh (2 mảnh nhắm địch ±13°, 1 mảnh xoắn ốc 360°), 35% dame/mảnh, trần 60% Max HP địch. Không kết liễu (kế hoạch không yêu cầu).

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Bão Mảnh Hủy Diệt). |
| 1+3 | Vỡ Vụn: mảnh lái tay nhanh x1.4. |
| 2+3 | Phân Chia: Tách Dây Chuyền mỗi mảnh → 5. |
| 1+2+3+4 | Sao Chổi vỡ tung cuối cùng thành 24 mảnh về địch. |

## Điều chỉnh

- Lái mảnh làm đạn chậm lại (nếu không, đạn tự tách giữa sân trước khi kịp lái).
- 1+3 "nhanh x2" giảm còn x1.4: mảnh 6px bay quá nhanh dễ xuyên qua xe (không trúng).
- `cgFull` dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 56.3% | 56.3% |
| 1+3 | HP ×2.6, dame ×1.5 | 0% | 53.1% |
| 1+4 | — | 50% | 50% |
| 2+3 | HP ×1.6, dame ×1.2 | 25% | 53.1% |
| 3+4 | HP ×1.1 | 40.6% | 53.1% |
| 1+2+3+4 | HP ×0.3, dame ×0.4, st nhận ×1.5 | 100% | 65.6% |

Evo 3 thao tác giữ/lái bất lợi với bot nhấp-giữ ngẫu nhiên của mô phỏng nên hệ số 1+3/2+3 lớn; người chơi thật lái được sẽ mạnh hơn — nên đo lại bằng tay.
