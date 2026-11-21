# Cuộn Quá Tải — Evo 3/4 (lô A)

## Evo 3: Trữ Áp ($150)

Khi thanh chính đầy, nhấn-GIỮ Bắn để đẩy điện áp 100% → 200% trong 1.5s (đồng hồ vòng quanh xe, vạch hồng 150%, tia điện quấn xe; tụ áp chỉ chạy 55% tốc). Nhả: Đạn Sạc quá áp to hơn, nổ thêm vòng xung kích tím (bán kính và dame theo điện áp). Trên 150% xe tự giật 0.2 HP/s nhưng không tự hạ dưới 0.6 HP. Thanh chưa đầy thì nhấp vẫn bắn thường như cũ.

## Evo 4: Đoản Mạch ($160, CD 10s)

Xả toàn bộ năng lượng (thanh chính, thanh phụ, quá áp) thành vòng điện 130px quanh xe xoá đạn địch, rồi 0.4s sau sét giáng cột địch đã khoá (cảnh báo `scheduleHitscan`, người bắn đứng yên): 0.4 + 1.1 × % năng lượng. Không có điện thì không tốn CD.

- Nộ: +12/Đạn Sạc trúng, +6/s khi quá áp > 150%, +4/HP mất, nền +1.5/s.
- Tuyệt Kỹ **SIÊU TÂN TINH ĐIỆN** (4s): màn tím tối, sét chạy dọc hai viền sân, cuộn dây ba vòng xoay quanh xe. Thanh luôn đầy, giữ Bắn xả Đạn Sạc liên tục (0.23s/phát) không tốn đạn; tia sét nối các vụ nổ. Mọi sát thương của xe trong 5s bị trừ vào ngân sách 60% Max HP địch.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Trữ Áp nhanh gấp đôi (0.75s lên 200%). |
| 2+4 | Sét Đoản Mạch câm lặng địch 1s. |
| 3+4 | Giữ quá áp > 150% hồi Skill nhanh gấp đôi. |
| 1+2+3+4 | Mỗi Đạn Sạc nổ dây chuyền thêm 1 lần về phía địch. |

## Cân bằng

Cách đo như [báo cáo thí điểm](../EVO_PILOT_RESULTS.md), 80 hiệp/cặp.

| Cặp | Max HP | Dame | Sát thương nhận | Thắng | Tuyệt Kỹ/hiệp | Skill/hiệp |
|---|---:|---:|---:|---:|---:|---:|
| 1+2 | ×1 | ×1 | ×1 | 52.5% | – | – |
| 1+3 | ×1 | ×1 | ×1 | 56.3% | – | – |
| 1+4 | ×0.7 | ×0.8 | ×1 | 52.5% | 0.11 | 0.75 |
| 2+3 | ×0.75 | ×0.85 | ×1 | 62.5% | – | – |
| 2+4 | ×1 | ×1 | ×1 | 50% | 0.10 | 0.61 |
| 3+4 | ×1.2 | ×1 | ×1 | 60% | 0.17 | 0.95 |
| 1+2+3+4 | ×0.55 | ×0.65 | ×1.35 | 73.8% | 0.24 | 0.88 |

Trước chỉnh (12 seed): 1+4 85.4%, 2+3 79.2%, 3+4 39.6%, 1234 97.9% — hai cặp đầu mạnh chủ yếu nhờ thưởng chung của framework (+1 HP, +10% dame, 1 khiên) trên thân bắn Đạn Sạc ~7 dame. Nộ nền nâng 0.6 → 1.5/s vì bot hiếm khi tung Tuyệt Kỹ. 2+3 còn 62.5% (ngưỡng ~60%, mẫu 80 hiệp).

## Kiểm chứng

P1/P2: giữ lên 200%, tự giật máu, Đạn Sạc quá áp; Skill xoá đạn, về 0 năng lượng, sét trúng; Tuyệt Kỹ giữ trong trần; không lỗi trang.

![Siêu Tân Tinh Điện (trên) và Đoản Mạch (dưới)](images/overload.jpg)
