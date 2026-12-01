# Kiếm Sư (`kiem_su`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#45).

## Nội dung

- **Evo 3 Ngũ Hành Hộ Thể ($130)**: mỗi phi kiếm nguyên tố trúng địch thêm 1 hạt (khác loại) xoay quanh xe; đủ 5 hạt Kim-Mộc-Thủy-Hỏa-Thổ → Khiên Ngũ Hành +1 (vòng sao vàng loé), hạt làm lại.
- **Evo 4 Vòng Tương Sinh ($160, CD 12s)**: 5 phi kiếm cùng lúc Mộc → Hỏa → Thổ → Kim → Thủy (60% dame/kiếm), mỗi kiếm kích hiệu ứng nguyên tố. Nộ: +10/phản ứng, +4/hạt hộ thể, +12/đủ bộ, +0.8/s, +6/HP mất.
- **Tuyệt Kỹ NGŨ HÀNH ĐẠI TRẬN (4s)**: ngôi sao ngũ hành tự vẽ trên làn địch, 5 trụ nguyên tố mọc ở 5 đỉnh; trận trôi chậm theo địch (0.9px/tick) nên chạy ra khỏi trận là né được. Mỗi 0.8s một trụ kích: Mộc trói chậm 60% 1s (8%), Hỏa nổ (14%), Thổ đá hất (12%), Thủy hồi 0.8 HP cho bạn (5%), Kim chém (16%). Trần 60% Max HP địch. **Kết liễu**: trụ Kim hạ địch ≤ 25% (qua `EvoA.hit`/`EvoBodyKit.hit`).

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (2 kiếm hộ tống, phản ứng mạnh hơn). |
| 1+3 | Điều Tức: Khiên Ngũ Hành +2. |
| 2+3 | Giao Thoa: 5 kiếm Vòng Tương Sinh tạo 4 phản ứng nối nhau. |
| 1+2+3+4 | Đại Trận 2 vòng (trụ kích mỗi 0.4s). |

## Điều chỉnh

- Trụ không "dựng quanh địch cố định" mà trận trôi chậm theo địch — có cửa sổ né, tránh 60% Max HP chắc chắn trúng.
- `ksFull` chuyển sang `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, đối thủ basic Evo 1+2, cách đo như `docs/EVO_PILOT_RESULTS.md`)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×0.6 | 71.9% | 56.3% |
| 1+3 | HP ×2.2, dame ×1.4 | 6.3% | 34.4% |
| 1+4 | — | 59.4% | 59.4% |
| 2+3 | HP ×1.3 | 40.6% | 56.3% |
| 3+4 | HP ×1.15 | 37.5% | 46.9% |
| 1+2+3+4 | HP ×0.3, dame ×0.4, st nhận ×1.4 | 100% | 59.4% |

Tuyệt Kỹ/hiệp: 0.2–0.7. 1+3 (không Skill, Evo 3 thụ động) vẫn thấp.
