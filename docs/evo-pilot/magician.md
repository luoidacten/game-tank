# Nhà Ảo Thuật (`magician`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#31).

## Nội dung

- **Evo 3 Lá Bài Giấu Tay ($130)**: buff Bẫy Nổ có sẵn. Khi phân ảnh bị địch phá, ngoài Bẫy Nổ cũ nó còn nổ thành 2 lá bài bay về địch (50% dame, trúng thì choáng 0.5s).
  - **Lệch kế hoạch:** kế hoạch ghi "nổ thành lá bài choáng 0.5s". Bẫy Nổ cũ đã choáng 1s, nên Evo 3 thêm lá bài bay (có dame) để không trùng.
- **Evo 4 Màn Nhung ($160, CD 13s)**: rèm đỏ phủ làn mình 1.5s, bạn và mọi phân ảnh tàng hình. Khi rèm mở, bạn và mọi phân ảnh **xáo vị trí ngang**, và mũ rơi ở từng vị trí.
  - Nộ: +10 mỗi lần địch phá phân ảnh, +5 mỗi đòn trúng Ảo Ảnh Hoàn Hảo, +15 khi Thoát Chết.
- **Tuyệt Kỹ CƯA NGƯỜI**: hộp ảo thuật sọc đỏ vàng rơi xuống nhốt địch 2s (không đi, không bắn; Juggernaut chỉ chậm 50%).
  - Đòn đánh: 3 lưỡi cưa lần lượt trượt xuyên hộp, mỗi lưỡi 0.8 dame, xuyên khiên. Tổng nằm trong trần 60% Max HP qua `EvoA.budget`/`EvoA.hit`.
  - Kết liễu: ở lưỡi cuối, địch ≤ 25% máu thì "BIẾN MẤT!".
  - Dấu ấn: sân tối, 2 đèn sân khấu chiếu xuống hộp, mưa mũ và bồ câu trắng.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Lá Bài Giấu Tay nổ 3 lá, 100% dame. |
| 1+4 | Màn Nhung hồi đầy đạn. |
| 2+3 | Lá bài trúng +1 tầng Suy Yếu. |
| 2+4 | Loạn Ảnh: Màn Nhung sinh thêm 1 Ảo Ảnh Hoàn Hảo (tối đa 2; Full Evo: 3). |
| 3+4 | Màn Nhung giảm 3s hồi chiêu Phân Ảnh. |
| 1+2+3+4 | Hộp nhốt 3s. |

- Tổ hợp 1+4, 2+3 và 3+4 không có trong kế hoạch. Chúng được định nghĩa riêng để bỏ phần thưởng chung +1 khiên.
- Về `'13'`: kế hoạch ghi "lá bài Hoán Đổi Chủ Động 3 lá", được hiểu thành Lá Bài Giấu Tay nổ 3 lá.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.6, dame ×0.7 | 84.4% | 59.4% |
| 1+3 | HP ×1.1, dame ×1.1 | 40.6% | 53.1% |
| 1+4 | — | 56.3% | 59.4% |
| 2+3 | — | 62.5% | 62.5% |
| 2+4 | HP ×0.5, dame ×0.4, st nhận ×2 | 68.8% | 59.4% |
| 3+4 | — | 50.0% | 53.1% |
| 1+2+3+4 | HP ×0.1, dame ×0.08, st nhận ×8 | 100% | 53.1% |

- Hệ số HP và dame ít tác dụng với body này, vì Thoát Chết và phân ảnh mới là nguồn sống sót chính. Full Evo có 2 lần Thoát Chết và 2 Ảo Ảnh Hoàn Hảo, nên cần hệ số rất nặng.
- Đo riêng ở cặp 2+4: tắt Skill còn 50%, tắt Tuyệt Kỹ còn 50%. Cả hai đóng góp ngang nhau.
