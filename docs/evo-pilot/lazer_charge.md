# Lazer Xuyên Phá — Evo 3/4 (lô A)

## Evo 3: Tách Tia ($150)

Năng lượng đầy, giữ Bắn 0.4s: 3 vạch ngắm mở quạt + lăng kính xoay ở nòng; nhả → lăng kính tách năng lượng thành **3 tia song song cách 64px**, mỗi tia cảnh báo riêng 0.3s (`scheduleHitscan`, lệch nhau 2 tick), 35% dame (7, qua `EvoBodyKit.hit` nên trần 60% Max HP). Tường Sniper chặn tia. Khi đầy, giữ dùng để tách tia; muốn tắt Tự Nạp thì giữ lúc chưa đầy.

Điều chỉnh: kế hoạch ghi "3 tia quạt"; khung cảnh báo `HitscanWarning` chỉ hỗ trợ cột dọc nên tia tách là 3 cột song song (vẫn đúng tinh thần: phủ rộng hơn, mỗi tia yếu hơn, có cảnh báo để né).

## Evo 4: Nạp Khẩn Cấp ($200, CD 18s)

Đổi 0.5 HP lấy năng lượng đầy ngay (hạt đỏ hút vào xe), tia kế tiếp có cảnh báo 0.5s. Không dùng trong 5s đầu hiệp, cần HP > 0.75.

Điều chỉnh: gợi ý ghi cảnh báo "dài hơn 0.2s". Tia gốc 20 dame hạ gục ngay nên đo thấy Skill tung từ giây đầu = thắng hiệp (1+4 97.9%); vì vậy cảnh báo 0.5s và khoá 5s đầu hiệp — Skill thành "phát thứ hai nhanh sau khi trượt".

- Nộ: +25/Tia Xuyên Phá trúng, +10/tia tách trúng, nền +0.5/s (không lấy Nộ từ dame nhận).
- Tuyệt Kỹ **ĐƯỜNG CHÂN TRỜI** (1.9s): màn tối sập, vạch chân trời trắng nhấp nháy trên làn địch + cột cảnh báo chuẩn ở mép trái 0.6s (người bắn đứng yên), rồi tia trắng-hồng từ nòng quét ngang làn địch trái → phải 1.2s, vệt cháy để lại sau điểm quét, chớp trắng kết thúc. 2.2 dame (trần 60%), kết liễu địch ≤30% máu. Hạ ngưỡng kết liễu 50% → 30% vì tia quét toàn làn gần như không né được.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Mỗi tia tách 50% dame. |
| 1+4 | Nạp Khẩn Cấp chỉ tốn 0.25 HP. |
| 2+3 | Sau Tách Tia năng lượng còn 30%. |
| 2+4 | Cột trúng Đường Chân Trời lưu ảnh 2s: đứng trong mỗi 0.5s nhận 0.5 dame. |
| 3+4 | Mỗi tia tách trúng giảm 3s hồi chiêu Skill. |
| 1+2+3+4 | Đường Chân Trời quét 2 lượt (đi + về), mỗi lượt 1.4 dame. |

## Cân bằng

Cách đo như [báo cáo thí điểm](../EVO_PILOT_RESULTS.md), 80 hiệp/cặp. Thân gốc hạ gục bằng 1 tia nên đòn bẩy là độ bền (Max HP, sát thương nhận).

| Cặp | Max HP | Dame | Sát thương nhận | Thắng | Skill/hiệp |
|---|---:|---:|---:|---:|---:|
| 1+2 | ×1 | ×1 | ×2.3 | 58.8% | – |
| 1+3 | ×0.5 | ×1 | ×3.5 | 62.5% | – |
| 1+4 | ×0.5 | ×1 | ×4 | 56.3% | 0.55 |
| 2+3 | ×0.5 | ×1 | ×4 | 58.8% | – |
| 2+4 | ×1 | ×1 | ×2.6 | 53.8% | 0.45 |
| 3+4 | ×0.5 | ×1 | ×4 | 60% | 0.59 |
| 1+2+3+4 | ×0.3 | ×1 | ×3 | 53.8% | 0.49 |

Trước chỉnh (12 seed): 1+2 79.2%, 1+3 79.2%, 1+4 97.9%, 2+3 93.8%, 2+4 87.5%, 3+4 95.8%, 1234 97.9%. Hiệp trong mô phỏng chỉ ~9–11s (một tia là xong) nên Tuyệt Kỹ hầu như không kịp đầy; Nộ của body này dồn cho hiệp dài trong PvP thật. 1+3 còn 62.5% — sát ngưỡng.

## Kiểm chứng

P1/P2: 3 cảnh báo khi tách tia và trúng trong trần; Skill trừ 0.5 HP, đầy năng lượng, tia sau có cảnh báo và trúng; Tuyệt Kỹ xe đứng yên, quét trúng trong trần, kết liễu khi ≤30%; không lỗi trang.

![Đường Chân Trời P1 (trên) và Tách Tia P2 (dưới)](images/lazer_charge.jpg)
