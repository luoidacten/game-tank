# Cung (`cung`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#27).

## Nội dung

- **Evo 3 Tên Ghim ($110)**: mũi tên bay hết sân (trượt địch) cắm lại ở mép sân sau lưng địch 4s (tối đa 4 mũi, rung khi cắm). Mũi tên sau chạm mũi ghim → tách 3 mũi (1+3: 5) bắn ngược về địch từ sau lưng, 55% dame/mũi.
- **Evo 4 Lùi Bước Bắn Tỉa ($140, CD 9s)**: lướt ngang 80px tránh xa cột địch (bóng mờ xanh), bắn 3 mũi nhắm địch (70% dame), bật Nhạy Bén ngay. Nộ: +10 mỗi lần Nhạy Bén né, +6 mỗi mũi Tụ Lực trúng, +0.8/s, +6/HP mất.
- **Tuyệt Kỹ VẠN TIỄN XUYÊN VÂN**: cung giương lên trời trên xe; 3 Thiên Tiễn rơi từ lỗ mây xoáy ở mép sân sau lưng địch. Hồng tâm vàng bám địch, rồi KHOÁ ĐỎ + vòng co 0.5s trước mỗi mũi (luật 11 — né được). Bán kính 64/46/30px, sát thương 16/20/24% Max HP (trần 60%). **Kết liễu**: mũi 3 trúng địch ≤ 25%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Vạn Tiễn toàn sân). |
| 1+3 | Mũi ghim tách 5. |
| 2+4 | Mưa Tên trút theo cả 3 Thiên Tiễn. |
| 1+2+3+4 | Lùi Bước không hồi chiêu trong Vạn Tiễn. |

## Điều chỉnh

- Xe chỉ chạy ngang nên "lướt lùi" = lướt ngang tránh cột địch.
- Tên Ghim chỉ ghim ở mép sân (biên), không ghim vào tường giữa sân (tường có hook riêng của nhiều body).
- `bowFull` và hồi Nhạy Bén trong combat.js dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×1.6, dame ×1.2 | 12.5% | 34.4% |
| 1+3 | HP ×1.15 | 43.8% | 43.8% |
| 1+4 | HP ×1.5, dame ×1.2 | 21.9% | 43.8% |
| 2+3 | HP ×1.35, dame ×1.1 | 31.3% | 40.6% |
| 3+4 | HP ×1.15 | 46.9% | 56.3% |
| 1+2+3+4 | HP ×0.35, dame ×0.5, st nhận ×1.4 | 100% | 62.5% |
