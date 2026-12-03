# Cổng Không Gian (`portal`) — Evo 3/4

Lô D theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#12). Bộ kỹ năng hiện có (xuyên biên, Cổng Bắn Evo 1, Gia Tốc Evo 2) giữ nguyên.

## Nội dung

- **Evo 3 Đạn Xuyên Biên ($120)**: đạn chạm biên trái/phải sẽ chui ra ở biên đối diện, giống cách xe xuyên biên. Mỗi lần xuyên được +20% dame, tối đa 3 lần.
  - Thêm so với kế hoạch: đạn thường bắn thẳng dọc nên gần như không bao giờ chạm biên. Vì vậy, trong 1s sau khi xe xuyên biên (hoặc dùng Skill), đạn được bắn chéo 14° về phía biên gần nhất để có thể xuyên. Phần này buff cơ chế xuyên biên có sẵn.
- **Evo 4 Gấp Không Gian ($150, CD 7s)**: dịch chuyển tức thì sang vị trí đối xứng (X → W−X).
  - Kích hoạt luôn hiệu ứng xuyên biên (Evo 1 đạn nổ, Evo 2 hồi đạn + tốc), được tính là 1 lần xuyên biên.
  - Nộ: +8 mỗi lần xe xuyên biên, +6 mỗi đạn đã xuyên biên trúng địch.
- **Tuyệt Kỹ KHÔNG GIAN GẤP KHÚC (4s)**: sân nứt thành ô kính tím, hai viền biên nhấp nháy màu cổng.
  - Cứ 0.3s, một khe cổng mở ở mép sân sau lưng làn địch, quanh vị trí địch ±55px, kèm vạch cảnh báo đỏ.
  - 0.33s sau, một viên đạn 60% dame từ khe bay ngược về địch.
  - Trần sát thương 60% Max HP (`EvoA.budget` + `EvoA.cap`).
  - **Lệch kế hoạch:** kế hoạch ghi "xen kẽ đạn thường". Bản này dùng đạn tự sinh để Tuyệt Kỹ vẫn có tác dụng khi người chơi không bắn. Đạn thường vẫn bắn bình thường.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Đạn Cổng Bắn cũng xuyên biên. |
| 1+4 | Gấp Không Gian nạp sẵn đạn nổ. |
| 2+3 | Gấp Không Gian hồi đầy đạn. |
| 3+4 | Gấp Không Gian mở cửa sổ bắn chéo xuyên biên 1.5s. |
| 1+2+3+4 | Không Gian Gấp Khúc kéo dài 6s, đạn sau lưng nổ. |

Tổ hợp 1+4 và 3+4 được định nghĩa riêng để bỏ phần thưởng chung +1 khiên.

## Cân bằng (32 hiệp/cặp, vs basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.5, dame ×0.6 | 84.4% | 53.1% |
| 1+3 | HP ×0.5, dame ×0.5 | 90.6% | 50.0% |
| 1+4 | HP ×0.5, dame ×0.55 | 93.8% | 59.4% |
| 2+3 | HP ×1.6, dame ×1.5 | 12.5% | 46.9% |
| 2+4 | — | 59.4% | 59.4% |
| 3+4 | HP ×1.4, dame ×1.35 | 25.0% | 53.1% |
| 1+2+3+4 | HP ×0.15, dame ×0.15, st nhận ×4 | 100% | 59.4% |

Cổng Bắn tự động của Evo 1 là nguồn sức mạnh chính, nên các cặp có Evo 1 bị hạ mạnh. Các cặp không có Evo 1 (2+3, 3+4) thì được tăng.
