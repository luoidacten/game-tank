# Mortar (`mortar`) — Evo 3/4

Lô C theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#86).

## Nội dung

- **Evo 3 Nã Bồi ($130)**: quả cối trúng Hồng Tâm (lệch ≤ 18px) → chữ thập vàng loé, 0.5s sau rơi bồi 1 quả mini (0.6 dame, có vòng cảnh báo riêng) đúng chỗ đó. Quả bồi không bồi tiếp.
- **Evo 4 Bắn Đón Đầu ($150, CD 9s)**: bắn ngay 1 quả cối (không tốn đạn) vào vị trí dự đoán = X địch + vận tốc hiện tại × thời gian rơi; vệt nét đứt + mũi tên vàng chỉ từ địch tới điểm rơi, vòng cảnh báo vẫn hiện. Nộ: +12/Hồng Tâm, +3/quả trúng, +0.6/s, +6/HP mất.
- **Tuyệt Kỹ CÔNG THÀNH (~3.3s)**: làn địch chia lưới 9 ô (viền đỏ), 1 ô AN TOÀN viền xanh + chữ; 3 đợt pháo (0s / 1.1s / 2.2s), mỗi đợt 8 ô rơi lần lượt trái → phải (cảnh báo 0.67s + 4 tick/ô). Mỗi quả 14% Max HP địch, trần 60%. Mép phía người tung có chữ CÔNG THÀNH + bản đồ chiến thuật mini 9 ô + "ĐỢT n/3". Đứng giữa ô an toàn thì không trúng (vòng nổ = nửa ô − 5px).
- **Kết liễu SẬP THÀNH**: quả Công Thành trúng địch ≤ 15% Max HP → `EvoA.hit` (đi qua `EvoBodyKit.hit`, Lưỡi Hái / Bùa Hộ Mệnh hoạt động).
- Thực thể dùng lại `MrShell` / `MrCrater` (đã có trong `NET_CLASSES`), hiệu ứng `EvoPilotFx` kind `mrLead`, `mrRebound`, `mrSiege`. Bot: dùng Skill khi địch đang chạy (|vx| > 1.2); né Công Thành nhờ `botThreat` sẵn có của `MrShell`.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Pháo Đài Bầu Trời). |
| 1+3 | Áp Suất Cao: Nã Bồi rơi 2 quả. |
| 2+3 | Nhiệt Nhôm: quả Nã Bồi để lại Hố Nóng Đỏ. |
| 1+2+3+4 | Ô an toàn đổi chỗ 1 lần trước đợt 3 (ô mới nhấp nháy 0.5s trước, chữ "Ô AN TOÀN ĐỔI!"). |

## Điều chỉnh

- Bắn Đón Đầu bắn NGAY khi bấm (không chờ "quả kế tiếp") cho đúng tinh thần nút Skill; CD 7 → 9s, Nộ/quả trúng 4 → 3 vì đo quá mạnh.
- Công Thành 3 đợt thay vì 1 đợt 8 quả: mỗi đợt phủ kín làn trừ ô an toàn, buộc địch đọc ô an toàn thay vì chạy vào ô vừa nổ.
- Combo 2+3 đổi từ "mỗi ô Công Thành để Hố Nóng Đỏ" sang "quả Nã Bồi để Hố Nóng Đỏ": tổ hợp 2+3 không có Evo 4 nên không thể tung Công Thành.
- `mrFull` dùng `hasLegacyFullEvo`.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 62.5% | 62.5% |
| 1+3 | HP ×0.65 | 75% | 53.1% |
| 1+4 | HP ×0.45, dame ×0.85 | 78.1% | 62.5% |
| 2+3 | HP ×0.85 | 65.6% | 62.5% |
| 3+4 | HP ×0.35, dame ×0.7 | 87.5% | 62.5% |
| 1+2+3+4 | HP ×0.15, dame ×0.3, st nhận ×1.8 | 100% | 59.4% |

Mốc của body gốc (1+2) đã là 62.5%; các cặp mới được kéo về ngang mốc đó. "Trước" là bản đầu (CD 7s, 20% Max HP/quả, +4 Nộ/quả trúng, chưa có hệ số).
