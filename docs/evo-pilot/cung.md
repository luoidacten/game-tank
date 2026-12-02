# Cung (`cung`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#27).

## Nội dung

- **Evo 3 Chuyển Thế ($110)** — thay Tên Ghim (mất cân bằng), buff cơ chế 3 kiểu bắn có sẵn thay vì thêm nội tại mới. Đổi kiểu (giữ 0.5s rồi nhả; giữ tới Ngắm 2.5s không tính) **sau khi đã bắn ≥1 phát ở kiểu cũ** → tung đòn đặc biệt của kiểu vừa rời + 3 phát kế tiếp được cường hoá. Hồi 3s. Không tốn tên.
  - Rời Tụ Lực → **Phá Giáp Tiễn**: mũi khổng lồ căng tối đa, xuyên thủng, x3 dame, bay x2.2.
  - Rời Liên Hoàn → **Liên Châu**: 8 mũi tự nhắm địch (mỗi 3 tick), 35% dame/mũi.
  - Rời 3 Mũi → **Quạt Tiễn**: 9 mũi quạt ±0.56 rad, 70% (giữa) / 50% dame.
  - Phát cường hoá (+30% dame, mũi có vầng sáng hồng, chấm đếm trên xe): Tụ Lực căng tối đa ngay + xuyên; Liên Hoàn +2 mũi (40% dame, bay nhanh hơn); 3 Mũi +2 mũi khép giữa.
  - Code: móc `BowEvo3.onSwitch` (logic.js) gán ở evo.js; trạng thái `p.bowEmp/bowUsed/bowSwCD/bowSBurst` là số trên player (đồng bộ online). Bot: đã bắn ở kiểu hiện tại & hết hồi → giữ 0.5s đổi kiểu.
- **Evo 4 Lùi Bước Bắn Tỉa ($140, CD 9s)**: lướt ngang 80px tránh xa cột địch (bóng mờ xanh), bắn 3 mũi nhắm địch (70% dame), bật Nhạy Bén ngay. Nộ: +10 mỗi lần Nhạy Bén né, +6 mỗi mũi Tụ Lực trúng, +0.8/s, +6/HP mất.
- **Tuyệt Kỹ VẠN TIỄN XUYÊN VÂN**: cung giương lên trời trên xe; 3 Thiên Tiễn rơi từ lỗ mây xoáy ở mép sân sau lưng địch. Hồng tâm vàng bám địch, rồi KHOÁ ĐỎ + vòng co 0.5s trước mỗi mũi (luật 11 — né được). Bán kính 64/46/30px, sát thương 16/20/24% Max HP (trần 60%). **Kết liễu**: mũi 3 trúng địch ≤ 25%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Vạn Tiễn toàn sân). |
| 1+3 | Đòn đặc biệt +30%, cường hoá 5 phát. |
| 2+4 | Mưa Tên trút theo cả 3 Thiên Tiễn. |
| 1+2+3+4 | Lùi Bước không hồi chiêu trong Vạn Tiễn. |

## Điều chỉnh

- Xe chỉ chạy ngang nên "lướt lùi" = lướt ngang tránh cột địch.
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

### Chuyển Thế (thay Tên Ghim) — mô phỏng nhanh 16 hiệp/cặp, AI nhấp/giữ ngẫu nhiên, vs basic Evo 1+2

| Cặp | Tên Ghim | Chuyển Thế | Đòn đặc biệt/16 hiệp |
|---|---:|---:|---:|
| 1+3 | 6.3% | 12.5% | 61 |
| 2+3 | 0.0% | 12.5% | 56 |
| 3+4 | 12.5% | 31.3% | 71 |

(AI ngẫu nhiên đánh Cung kém hơn bảng trên; chỉ dùng so sánh tương đối — vẫn dưới trần ~60%.)
