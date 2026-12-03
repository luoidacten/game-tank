# Chrono & Neo (`chrononeo`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#55).

## Nội dung

- **Evo 3 Dư Âm Thời Đại ($140)**: đổi thế → bắn **miễn phí** 1 loạt của thế vừa rời (rời Chrono: 1 viên đồng x1.5 xuyên, Xé Giáp; rời Neo: 3 viên quạt 0.7x) và hồi chiêu đổi thế −1.5s. Vòng màu thế cũ loé quanh xe + chữ "DƯ ÂM ĐỒNG/NEO".
- **Evo 4 Song Thời Đại ($170, CD 14s)**: 3s dùng **cả hai thế** — mỗi phát Chrono kèm 2 viên Neo (0.9x), mỗi loạt Neo kèm 1 viên đồng (0.8x), không tốn thêm đạn. 2 chấm đồng/bạc quay ngược chiều quanh xe khi đang hoạt động.
- **Nộ**: +8 mỗi Thời Khắc, +6 mỗi lần đổi thế, +0.5/s, +6/HP mất.
- **Tuyệt Kỹ HỘI TỤ THỜI KHÔNG**: radar Chrono xả nguyên băng đầy (`cnMaxC`) đạn tự tìm + Mưa Đạn Neo (nón) + Ảnh Chiếu bất tử 5s tự bắn, cùng lúc. Trần 60% Max HP địch trong 5.3s (`EvoA.cap`). Dấu ấn: 2 mặt đồng hồ đồng-bạc chồng nhau quay ngược chiều ở phía người tung. Không có kết liễu (kế hoạch không đặt).
- Thực thể dùng lại `CnRadar`, `CnEcho`, `CnRing` (đã có trong `NET_CLASSES`) + `EvoPilotFx` kind `cnEcho3`, `cnDual`, `cnUlt`. Bot: Skill khi còn ≥ 2 đạn và gần thẳng hàng.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Bước Thời Gian: đổi thế nạp thêm +2 đạn vào băng mới. |
| 2+4 | Dòng Chảy: radar Hội Tụ Thời Không +3 viên. |
| 1+2+3+4 | Song Thời Đại kéo dài 5s. |

## Lệch kế hoạch

- Kế hoạch Evo 3 "viên đầu của thế mới kế thừa hiệu ứng thế cũ" khó thấy trong trận. Đổi thành **buff Đổi Thế**: đổi thế là bắn ngay 1 loạt miễn phí của thế cũ + đổi thế hồi nhanh hơn (cùng tinh thần mẫu Bow Chuyển Thế) — người chơi thấy rõ phần thưởng mỗi lần đổi.
- Combo `'13'` (đổi thế giữa loạt nạp đầy băng) rút còn +2 đạn để không lặp Đổi Thế Hoàn Hảo của Evo 1.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 50.0% | 50.0% |
| 1+3 | HP ×1.8, dame ×1.4 | 21.9% | 50.0% |
| 1+4 | HP ×1.25, dame ×1.1 | 34.4% | 50.0% |
| 2+3 | HP ×1.1 | 43.8% | 46.9% |
| 2+4 | HP ×1.4, dame ×1.15 | 25.0% | 50.0% |
| 3+4 | HP ×1.2, dame ×1.05 | 28.1% | 59.4% |
| 1+2+3+4 | HP ×0.4, dame ×0.5, st nhận ×1.4 | 100% | 53.1% |
