# Tsukiyo (`tsukiyo`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Nội dung

- **Evo 3 Liên Hoàn Nhẫn Thuật ($150)**: bọc `tsCast`. Ra 2 phong cách KHÁC NHAU trong 3s → Nhẫn Thuật Tổng Hợp: 3 phi tiêu lửa toả quạt miễn phí; đủ cả 3 phong cách (1+3: chỉ cần 2) → thêm 1 lướt chém Tất Sát miễn phí (`tsStartDash`, sau 0.3s). Hồi 4s. Chấm màu dưới xe hiện chuỗi đang có.
- **Evo 4 Phi Lôi Thần ($180, CD 10s)**: bấm lần 1 ném kunai (đạn hook `tsKunai`, trúng địch → dấu bám theo địch; lần này không tiêu CD), bấm lần 2 trong 4s → dịch chuyển tới cột kunai + lướt chém Tất Sát. Kunai hết hạn → CD 8s.
- **Nộ**: +8 mỗi phi tiêu trúng, +12 mỗi Hỏa Cầu trúng (+ nguồn chung).
- **Tuyệt Kỹ NGUYỆT ẢNH**: trăng bạc + chữ 月, địch chậm 60%, Tsukiyo dịch chuyển & lướt Tất Sát 5 lần liên tiếp (1234: 7), tốc lướt ×2.4, không tốn Nội Năng. Trần 60% Max HP địch (`EvoA.budget` + `EvoA.cap`).
- **Kết liễu**: lướt trúng địch ≤ 25% khi đang Nguyệt Ảnh → "NGUYỆT TRẢM" qua `EvoA.hit`.
- Thực thể: đạn hook `tsukiyo`/`tsKunai` + `EvoPilotFx` kind `tsMoon`, `tsBlink`, `tsFuse`, `tsKunai` (chấm chuỗi vẽ qua `EvoFx.body`).

| Cặp | Hiệu ứng |
|---|---|
| 1+3 | Sắc Bén: Tổng Hợp chỉ cần 2 phong cách là có lướt chém. |
| 2+4 | Nhẫn Đạo: kunai trúng địch hồi 20 Nội Năng. |
| 1+2+3+4 | Nguyệt Ảnh 7 lần lướt. |

## Lệch kế hoạch

- Evo 3 dùng điều kiện "2 phong cách khác nhau trong 3s" thay vì đủ chuỗi cố định, để buff thẳng cơ chế Nhẫn Thuật cũ, không thêm phím.
- Phi Lôi Thần bấm 2 lần trên cùng phím Skill: lần 1 `skill()` trả false (không tiêu CD), CD chỉ tính khi dịch chuyển hoặc kunai hết hạn.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.6, dame ×0.65 | 87.5% | 56.3% |
| 1+3 | — | 59.4% | 59.4% |
| 1+4 | HP ×0.5, dame ×0.55 | 84.4% | 46.9% |
| 2+3 | — | 53.1% | 53.1% |
| 2+4 | — | 53.1% | 53.1% |
| 3+4 | HP ×0.85, dame ×0.85 | 81.3% | 53.1% |
| 1+2+3+4 | HP ×0.25, dame ×0.3, st nhận ×1.6 | 100% | 56.3% |

Tsukiyo gốc (1+2) thắng ~88% bot mô phỏng nên hạ cả 1+2.
