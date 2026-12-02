# Dynamite (`dynamite`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#84).

## Nội dung

- **Evo 3 Mìn Chôn ($120)**: bó TNT nằm trên sân (không dính xe) quá 2s chui xuống đất thành MÌN: mất vòng cảnh báo, chỉ còn ụ đất + đèn đỏ nhấp nháy, sống thêm 10s; xe địch chạm (≤ 26px) → chữ "MÌN!", nổ sau 0.13s (tính là kích nổ sớm). Nổ Lan / Nhấp kích vẫn kích được mìn.
- **Evo 4 Đào Hầm ($150, CD 11s)**: chui xuống đất 1.2s (ụ đất + đèn mũ thợ mỏ, bất tử, không bắn, tốc ×2.2) rồi trồi lên: nổ quanh xe 70px (1.2 dame), xoá đạn địch trong 90px, ném miễn phí 1 bó Ném Cao vào X địch. Nộ: +10/Nổ Lan, +4/lần đào được vàng, +0.6/s, +6/HP mất.
- **Tuyệt Kỹ SIÊU MỎ VÀNG**: 8 bó TNT nối dây rơi thành hàng trên làn địch (vòng cảnh báo 1s), nổ chuỗi trái → phải mỗi 5 tick (không bị Nổ Lan kích sớm); mỗi bó trúng 12% Max HP (qua `EvoA.hit`, trần 60%) và +$5. Tia vàng toả từ mép phía người tung, vàng lấp lánh rơi, dây ngòi lửa chạy dọc hàng, chữ SIÊU MỎ VÀNG.
- **Kết liễu SẬP MỎ**: bó Siêu Mỏ trúng địch ≤ 20% Max HP → `EvoA.hit` (đi qua `EvoBodyKit.hit`).
- Thực thể: dùng lại `DynBomb` / `DynLob` (đã có trong `NET_CLASSES`) với cờ thuần `dynBuried` / `dynUlt`; hiệu ứng `EvoPilotFx` kind `dynDig`, `dynSurface`, `dynGoldRush`. Bot: Đào Hầm khi có đạn địch trong 120px (hoặc máu < 40%).

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Kho Mở Rộng: +1 bó tối đa (thêm mìn). |
| 2+3 | Nhiệt Nhôm: Mìn Chôn nổ trúng gây choáng 0.5s. |
| 1+2+3+4 | Siêu Mỏ Vàng 12 bó. |

## Điều chỉnh

- Combo 2+3 đổi từ "Đào Hầm trồi lên gây choáng" sang "Mìn Chôn nổ gây choáng": tổ hợp 2+3 không có Evo 4 nên không có Đào Hầm.
- 1+3 "mìn chôn tối đa 3" làm thành +1 bó tối đa (mìn chính là bó đã chôn).
- Siêu Mỏ Vàng: sát thương theo % Max HP (12%/bó) thay vì 1.8 dame/bó, vì hàng bó phủ kín làn — địch chỉ trúng 2–3 bó, ~25–36% Max HP.
- `dynFull` dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 59.4% | 59.4% |
| 1+3 | HP ×0.9 | 62.5% | 46.9% |
| 1+4 | HP ×0.6, dame ×0.85 | 62.5% | 59.4% |
| 2+3 | — | 56.3% | 56.3% |
| 3+4 | HP ×0.8 | 65.6% | 59.4% |
| 1+2+3+4 | HP ×0.25, dame ×0.45, st nhận ×1.6 | 100% | 50% |

"Trước" là bản đầu chưa có hệ số (bot lúc đó chưa dùng Đào Hầm).
