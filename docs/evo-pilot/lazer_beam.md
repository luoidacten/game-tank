# Tia Lazer (`lazer_beam`) — Evo 3/4

Đợt E theo `docs/KE_HOACH_EVO_3_4.md` mục 3 (#53).

## Nội dung

- **Evo 3 Bẻ Tia ($130)**: đang cảnh báo/chiếu, tia **tự bẻ theo địch** tối đa ±22° (xoay tối đa ~0.8°/tick). Tia xiên vẫn bị tường Sniper / ụ / xe tiền / thùng / khiên chặn (dò theo đường xiên). Vẽ bằng cách xoay tia cũ quanh miệng nòng.
- **Evo 4 Tụ Quang Nổ ($150, CD 10s)**: cần ⚡ ≥ 20%. Ngắt tia, toàn bộ Năng Lượng còn lại nén thành 1 cầu sáng (đạn `hook: 'lbOrb'`), dame 0.5 + 1.3 × %NL (theo hệ số dame của xe), cỡ theo NL; nổ khi trúng. NL về 0.
- **Nộ**: +0.35 mỗi nhịp tia trúng (~2/giây), +8 mỗi cầu sáng trúng, +0.5/s, +6/HP mất.
- **Tuyệt Kỹ NHẬT THỰC (3.5s)**: sân tối lại chừa 1 vòng sáng bám theo địch (1.7px/tick); 0.5s đầu là vòng cảnh báo co lại (không đốt). Sau đó mỗi 10 tick địch trong vòng nhận 3.5% Max HP (trần 60%), trúng liên tục thì vòng nở to (30 → 58px). Mép phía người tung có mặt trời bị che thành vành nhật hoa; cột sáng rọi từ trời xuống vòng.
- **Kết liễu NHẬT THỰC TOÀN PHẦN**: địch ≤ 20% đứng trong vòng 1s liên tục (vòng trắng đếm quanh vòng sáng) → `EvoA.hit` (qua `EvoBodyKit.hit`).
- Thực thể: `EvoPilotFx` kind `lbCharge`, `lbEclipse`; trạng thái thuần `p.lbTilt`, `p.evoPilot`. Bot: Skill khi NL ≥ 55% và thẳng hàng.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (Quá Tải Quang Học). |
| 1+3 | Năng Lượng Xanh: chiếu tia không giảm tốc. |
| 2+4 | Khuếch Đại: cầu sáng Thiêu Đốt 3s. |
| 1+2+3+4 | Nhật Thực 5s. |

## Lệch kế hoạch

- Kế hoạch: "bấm ←/→ để quét tia xiên". Trong game xe chỉ chạy ngang, ←/→ đã là nút di chuyển nên quét tay sẽ vừa xiên vừa chạy, rất khó dùng. Đổi thành **buff tia cũ: tia tự bẻ theo địch** (cùng tên Bẻ Tia) — dễ hiểu, sửa đúng điểm yếu "chiếu tia bị chậm 50%, địch lách ngang là trượt".
- Combo `'23'` (cầu sáng Thiêu Đốt) chuyển sang `'2+4'` vì tổ hợp 2+3 không có Skill.

## Cân bằng (32 hiệp/cặp, basic Evo 1+2)

| Cặp | Hệ số | Trước | Sau |
|---|---|---:|---:|
| 1+2 | HP ×1.5, dame ×1.2 | 28.1% | 53.1% |
| 1+3 | HP ×1.9, dame ×1.35 | 12.5% | 53.1% |
| 1+4 | HP ×1.5, dame ×1.25 | 18.8% | 46.9% |
| 2+3 | HP ×1.4, dame ×1.15 | 31.3% | 53.1% |
| 2+4 | HP ×1.9, dame ×1.45 | 9.4% | 50.0% |
| 3+4 | HP ×1.8, dame ×1.35 | 9.4% | 46.9% |
| 1+2+3+4 | HP ×0.5, dame ×0.65 | 93.8% | 59.4% |

Bot mô phỏng giữ/nhả Bắn ngẫu nhiên nên tia (cần giữ ≥1s) rất thiệt; body gốc 1+2 chỉ 28% → các cặp được nâng HP/dame bù.
