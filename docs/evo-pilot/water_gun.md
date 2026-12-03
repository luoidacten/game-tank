# Súng Nước (`water_gun`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#21).

## Nội dung

- **Evo 3 Nén Áp ($120)** — buff Laser nước có sẵn: chỉ cần giữ **0.6s** (thay vì 1s) và chỉ tốn **35%** nội năng (thay vì 50%). Cột cảnh báo 0.5s (scheduleHitscan) giữ nguyên.
  - **Lệch kế hoạch**: bỏ *Phản Lực Nước* (đang phun bấm ←/→ lướt ngang tốn nội năng). Xe vốn đã chạy ngang được khi giữ, lướt thêm khó cảm nhận và dễ lẫn với di chuyển thường; điểm yếu thật của Súng Nước là 1s giữ + 50% nội năng cho mỗi Laser.
- **Evo 4 Áp Suất Cực Đại ($140, CD 8s)**: bắn Laser nước ngay không cần giữ, không tốn nội năng; vẫn cột cảnh báo 0.5s (`scheduleHitscan`, người bắn đứng yên). Dame x1.5 (Laser giữ là x3 — Skill ≤ 1.5 phát chuẩn). Nộ: +8 mỗi Laser/phát mạnh trúng, +2/s Vòi Rồng trúng, +0.7/s, +6/HP mất.
- **Tuyệt Kỹ SÓNG THẦN**: 0.5s đầu mực nước dâng ở mép màn phía người tung, rồi bức tường nước toàn sân (mép bọt trắng) tràn sang làn địch trong 1.3s: xoá mọi đạn địch trên đường, trúng địch 30% Max HP và đẩy ép về biên gần nhất 0.5s. Trần 60% Max HP. Không kết liễu.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Laser Nén Áp chỉ tốn 25% nội năng. |
| 2+4 | Sóng Thần làm chậm 2s. |
| 1+2+3+4 | Sóng dội ngược lần 2 về phía địch (+15% Max HP). |

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 56.3% | 56.3% |
| 1+3 | HP ×1.15 | 43.8% | 53.1% |
| 1+4 | HP ×0.5, dame ×0.45 | 96.9% | 50.0% |
| 2+3 | HP ×1.15 | 43.8% | 46.9% |
| 2+4 | HP ×0.75, dame ×0.7 | 96.9% | 53.1% |
| 3+4 | HP ×0.6, dame ×0.6 | 100% | 43.8% |
| 1+2+3+4 | HP ×0.35, dame ×0.4, st nhận ×1.5 | 100% | 56.3% |

"Trước" ở 1+4/2+4/3+4 đo với Skill x3 dame; đã hạ Skill về x1.5 rồi mới chỉnh hệ số. Bot mô phỏng không né cột cảnh báo nên Laser tức thì rất mạnh trong sim.
