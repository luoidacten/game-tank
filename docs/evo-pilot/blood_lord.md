# Huyết Ma (`blood_lord`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#57).

## Nội dung

- **Evo 3 Hiến Huyết ($120)**: mỗi lần trả máu cho Huyết Phá / Huyết Tiễn → +30% Bể Máu (của tối đa), giọt máu xoáy vào xe + chữ "HIẾN HUYẾT +30%". Máu đã hiến thành nhiên liệu đưa Bể lên ≥ 50% để mở Huyết Cầu lớn / Bóng Ma Màn Đêm.
- **Evo 4 Rút Huyết Ngay ($170, CD 14s)**: cần ≥ 1 Bể Máu, đang thiếu máu và không hoá dơi; chuyển ngay Bể Máu thành HP theo tỉ lệ cũ (3 hoặc 2.5 Bể = 1 HP), không cần 8s yên ổn.
- **Nộ**: +10 mỗi 1 HP hút được (+1 mỗi 0.1 HP), +0.5/s, +6/HP mất.
- **Tuyệt Kỹ HUYẾT NGUYỆT (5s)**: màn nhuộm đỏ, trăng máu ở góc phía người tung, giọt máu bay ngược lên trời. Bể Máu không trần (tối đa x4) và tích x2; mỗi 0.5s địch rỉ 4% Max HP (hút máu như thường). Hết trăng → bắn miễn phí 1 Huyết Cầu Nguyệt khổng lồ theo Bể Máu. Trần 60% Max HP địch.
- **Kết liễu HUYẾT NGUYỆT TẬN**: Huyết Cầu Nguyệt trúng địch ≤ 25% → `EvoA.hit` (qua `EvoBodyKit.hit`).
- Thực thể: `BdOrb` (đã có trong `NET_CLASSES`, cờ thuần `bdUlt`/`bdDone`) + `EvoPilotFx` kind `bdOffer`, `bdDrain`, `bdMoon`. Bot: Skill khi Bể ≥ 2 và HP < 60%.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Huyết Tổ Bất Diệt). |
| 1+3 | Đào Thoát: Bể ≥ 50% thì Bể Máu trả thay HP khi hiến huyết. |
| 2+4 | Cường Hóa: Huyết Nguyệt mở Bóng Ma Màn Đêm. |
| 1+2+3+4 | Huyết Nguyệt 7s. |

## Lệch kế hoạch

- Kế hoạch Evo 3 "nhấp đúp tiêu 0.5 HP → +30% Bể Máu": nhấp của Huyết Ma đã là ra chiêu (nhấp đúp sẽ bắn 2 lần). Đổi thành **buff giá máu sẵn có**: mỗi lần kỹ năng đòi máu thì được +30% Bể — cùng ý tưởng, không thêm thao tác.
- Huyết Nguyệt thêm nhịp rỉ máu 4%/0.5s để Tuyệt Kỹ có sát thương trong lúc trăng (kế hoạch chỉ có hút máu từ mục tiêu mất máu).

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | — | 56.3% | 56.3% |
| 1+3 | HP ×0.7, dame ×0.9 | 62.5% | 53.1% |
| 1+4 | HP ×0.6, dame ×0.75 | 93.8% | 50.0% |
| 2+3 | HP ×0.75, dame ×0.9 | 75.0% | 50.0% |
| 2+4 | HP ×0.75, dame ×0.85 | 78.1% | 50.0% |
| 3+4 | HP ×0.6, dame ×0.75 | 90.6% | 59.4% |
| 1+2+3+4 | HP ×0.2, dame ×0.3, st nhận ×1.6 | 100% | 53.1% |

Lưu ý: Huyết Tế tính hút máu theo Max HP thưởng, nên hạ HP cũng hạ hút máu — kết quả nhảy mạnh (2+3: HP ×0.7 → 34%, ×0.75 → 50%).
