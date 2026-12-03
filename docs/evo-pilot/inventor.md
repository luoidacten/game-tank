# Nhà Phát Minh (`inventor`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#32).

## Nội dung

- **Evo 3 Tay Cầm Điều Khiển ($130)**: buff drone có sẵn.
  - Cách dùng: **giữ Bắn > 0.2s** để lái drone trực tiếp bằng ←/→. Lúc đó xe đứng yên và không bắn.
  - Drone đang lái tự bắn mỗi 0.35s, 60% dame.
  - **Lệch kế hoạch:** kế hoạch ghi "nhấp khi đang lái = drone bắn". Vì nút Bắn đang được giữ để lái nên đổi thành drone tự bắn.
- **Evo 4 Drone Cảm Tử ($150, CD 12s)**: drone gần địch nhất lao vào địch, nổ 2 dame trong vùng 40px, rồi hồi sinh sau 4s. Hết drone thì không dùng được.
  - Nộ: +6 mỗi Linh Kiện, +8 mỗi phát drone trúng.
- **Tuyệt Kỹ PHÁT MINH THẾ KỶ (6s)**:
  - Hình ảnh: bản vẽ xanh trải trên sân rồi Pháo Tesla bật lên ở làn mình. Sét nối Tesla với mọi drone và nối các drone với nhau thành lưới điện.
  - Đòn đánh: mỗi drone phóng một cột sét dọc về làn địch. Địch chạm cột nhận 0.25 dame và choáng 0.6s, tối đa 1 lần mỗi giây. Trần 60% Max HP.
  - **Lệch kế hoạch:** lưới nằm hẳn trong làn mình nên địch không bao giờ chạm được. Vì vậy thêm cột sét dọc từ mỗi drone để lưới có tác dụng.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Drone lái tay bắn 100% dame. |
| 1+4 | Drone Cảm Tử nổ rộng hơn (65px). |
| 2+3 | Mọi drone cùng lái theo đội hình. |
| 3+4 | Phát bắn trúng khi đang lái giảm 1s hồi chiêu Drone Cảm Tử. |
| 1+2+3+4 | Lưới điện chặn đạn thường của địch. |

Tổ hợp 1+4 và 3+4 được định nghĩa riêng để bỏ phần thưởng chung +1 khiên. Bot ở Evo 3 lái drone 1.5s trong mỗi chu kỳ 4s, thời gian còn lại nhấp bắn.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

Trong mô phỏng không mua đồ Chợ Linh Kiện, nên body yếu hẳn khi không có Full Evo.

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×1.8, dame ×1.7 | 15.6% | 59.4% |
| 1+3 | HP ×1.8, dame ×1.6 | 0% | 50.0% |
| 1+4 | HP ×1.3, dame ×1.1 | 18.8% | 59.4% |
| 2+3 | HP ×1.7, dame ×1.5 | 3.1% | 50.0% |
| 2+4 | HP ×0.85, dame ×0.85 | 65.6% | 43.8% |
| 3+4 | HP ×1.6, dame ×1.5 | 28.1% | 53.1% |
| 1+2+3+4 | HP ×0.45, dame ×0.45, st nhận ×1.6 | 100% | 46.9% |
