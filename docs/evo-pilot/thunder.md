# Sấm Chớp (`thunder`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#35).

## Nội dung

- **Evo 3 Lưới Dẫn Lôi ($150)**: buff thương cắm có sẵn, đúng kế hoạch. Mỗi thương cắm trên sân nối dây sét với cây gần nhất (≤ 420px, tối đa 6 dây).
  - Đạn thường của địch đi qua dây sét bị phá.
  - Địch chạm dây nhận 0.2 dame, tối đa 1 lần mỗi 0.5s.
  - Dây vẽ bằng `EvoFx.body`, không tạo thực thể.
- **Evo 4 Triệu Thương ($160, CD 9s)**: mọi thương trên sân bay về tay ngay (gọi `executeThunderRecall`, chém trên đường về) và +1 Lôi Minh.
  - Nộ: +10 mỗi Lôi Minh, +5 mỗi thương trúng.
- **Tuyệt Kỹ LÔI ĐỘN VẠN DẶM (3s, bất tử)**: sân tối, chớp loé, các thương nối nhau bằng sét chữ chi.
  - Xe hoá sét nhảy xen kẽ giữa cây thương (hoặc mép làn mình) và một điểm quanh địch.
  - Mỗi đường nhảy được báo trước 0.25s bằng vạch đỏ nét đứt rồi mới cắt qua. Trúng địch 0.6 dame.
  - Trần 60% Max HP, kết liễu khi địch ≤ 25%. Kết thúc bằng Thiên Lôi Giáng (`startThunderSky`).
  - **Lệch kế hoạch:** sát thương tính theo đường nhảy có báo trước. Thân xe vẫn đứng ở làn mình (chỉ hiệu ứng nhảy), để không đưa xe sang làn địch.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Phá Sấm: chạm dây sét choáng 0.3s. |
| 1+4 | Triệu Thương bất tử 0.5s. |
| 2+3 | Dây sét gây 0.3 dame. |
| 2+4 | Rẽ Mây: mỗi đường nhảy Lôi Độn 0.8 dame. |
| 3+4 | Lưới Dẫn Lôi phá cả đạn đặc biệt (trừ Tuyệt Kỹ). |
| 1+2+3+4 | Vào Thiên Kiếp ngay sau Tuyệt Kỹ (Thiên Lôi Giáng ở cuối Thiên Kiếp). |

Tổ hợp 1+4, 2+3 và 3+4 được định nghĩa riêng để bỏ phần thưởng chung +1 khiên.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 59.4% | 59.4% |
| 1+3 | HP ×1.4, dame ×1.3 | 31.3% | 53.1% |
| 1+4 | HP ×1.15, dame ×1.1 | 43.8% | 46.9% |
| 2+3 | — | 56.3% | 56.3% |
| 2+4 | HP ×0.8, dame ×0.8 | 62.5% | 56.3% |
| 3+4 | HP ×1.5, dame ×1.4 | 25.0% | 56.3% |
| 1+2+3+4 | HP ×0.3, dame ×0.3, st nhận ×2 | 100% | 56.3% |
