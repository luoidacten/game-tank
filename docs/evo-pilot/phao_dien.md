# Pháo Điện (`phao_dien`) — Evo 3/4

Body mới #92, lấy cảm hứng Tess (Bullet Echo: Tesla Rifle nảy chuỗi, Lightning Ball khoá kỹ năng trong vùng).

## Nội dung
- **Evo 3 Điện Nối Cao Thế ($140)**: nhấp nhanh (<0.2s) khi Năng Lượng ≥ 60 → tốn 60, HitscanWarning 0.3s dọc cột, luồng điện 1.5 dame + **EMP 3s**. Hồi 8s (tránh khoá EMP liên tục). Tường chặn.
- **Evo 4 Cầu Sét ($160, CD 12s)**: cầu bay chậm (4px/tick) xuyên tường tới làn địch tại trục X, đứng yên 5s, bán kính 70px. Không sát thương; địch trong cầu bị EMP liên tục (`noSilence`: vẫn bắn đạn thường, chỉ tắt nội tại/Skill/Nộ); vật triệu hồi bị `empDisabled`. Đạn địch qua cầu: `isExplosive/isRocket/explosionRadius` → nổ ngay tại chỗ; còn lại → tẩy thành đạn thường (`pdStripped`, tốc chuẩn, dame ≤ dame xe).
- **Nộ**: +6/s khi tia nối với Điện Tích đầy, +10 mỗi EMP của Evo 3 (+ mặc định).
- **Tuyệt Kỹ LÔI ĐÌNH VẠN QUÂN (4s)**: mây giông sau lưng địch; mỗi 0.3s một tia sét (vòng cảnh báo 0.5s, lệch ±55px quanh địch) 7% Max HP + EMP 0.7s, giật vật xung quanh; cuối: THIÊN LÔI bám địch 0.5s rồi khoá 0.5s, 72px, 20% Max HP, kết liễu ≤20% (CHÁY ĐEN). Cột điện không tốn năng lượng; `EvoA.cap` gom vào trần 60%.
- Skill: bấm lần 2 khi cầu đang bay → cầu dừng tại chỗ (`stopBall`).
- Nội tại Sét Lan (`pdChainGraph`): mọi thứ trong cột là gốc, BFS nhảy 2 bước (Full 4) trong 110px (Evo 1 140px); địch qua lan nhận 75%.

| Combo | Hiệu ứng |
|---|---|
| 1+3 | Điện Nối Cao Thế rộng x1.5, hồi 6s |
| 2+3 | Hồi Lưu: Điện Nối Cao Thế trúng → +2 lớp Giáp Điện, hoàn 30 Năng Lượng |
| 1+4 | Cầu 90px, tích 2 lượt (12s/lượt); 2 cầu cách <240px hút vào nhau rồi nổ 2 dame vùng 130px + EMP 3s |
| 2+4 | Dùng Cầu Sét nhận ngay 2 lớp Giáp Điện |
| 3+4 | Cầu Sét dẫn điện: chiếu cột vào cầu → cầu nở 105px, giật địch trong cầu 50% dame cơ bản/giây |
| 1+2+3+4 | Lôi Đình Vạn Quân 5.5s, sét dày hơn |

## EMP chung (sửa toàn game)
`applyEMP(target, ticks)` (js/core/hooks.js): Câm Lặng + `empT`. Khi `empT > 0`, `CharHooks.call` bỏ qua mọi hook trừ setup/draw/drawUI/roundEnd/shopButtons (speed trả nguyên tốc, shoot bị nuốt) → tắt nội tại, tích năng lượng, đạn đặc biệt; `EvoSystem.blocked` chặn Skill/Nộ/Evo; Nhạy Bén (Cung) và Ghost phasing tắt. Cuộn Quá Tải Evo 2 dùng chung. Giới hạn: logic cũ viết cứng trong `js/player/*.js` (không qua hook) có thể vẫn chạy.

## Cân bằng (16 hiệp/cặp, AI ngẫu nhiên, vs basic Evo 1+2)
| 1+2 | 1+3 | 2+3 | 3+4 | 1+4 | 2+4 |
|---|---|---|---|---|---|
| 43.8 | 43.8 | 37.5 | 50 | 43.8 | 50 |
