# Tiểu Liên — Evo 3/4 (lô A)

## Evo 3: Thay Băng Chiến Thuật ($100)

Nhấp nhanh 2 lần (nhấp đầu ≤0.1s, cách nhau ≤0.17s) để thay băng sớm. Thay khi còn ≤3 viên = **ĐÚNG LÚC**: vòng vàng + băng mới trượt vào, 6 viên đầu là đầu đạn nổ (0.3 dame lan 22px, có vạch đếm dưới xe), +10 Nộ. Giữ sấy bình thường không kích hoạt nhầm.

Điều chỉnh: điều kiện "nhấp đúp" được siết (nhấp đầu phải ngắn) vì Tiểu Liên là body giữ-sấy — bản đầu cho bot/người nhấp nhả liên tục tự thay băng liên tục.

## Evo 4: Ném Băng Rỗng ($130, CD 9s)

Ném băng đang dùng như lựu đạn về cột địch lúc tung (bay 0.6s, vòng cảnh báo trên làn địch, khoá đỏ cuối): 1.2 dame + choáng 0.4s (Juggernaut miễn choáng), băng nạp đầy ngay.

- Nộ: +1 mỗi 2 viên trúng, +10 mỗi lần thay đúng lúc, +4/HP mất, nền +1.5/s.
- Tuyệt Kỹ **SẤY KHÔNG NGHỈ** (5s): màn tối ánh đồng, nòng đỏ rực, chớp lửa liên tục, vỏ đạn vàng văng ra rồi phủ đầy làn mình. Băng vô hạn, không lắc, nhịp bắn 100ms → 40ms (×2.5) trong 2s, đạn xuyên. Sát thương trong 5.7s bị trừ vào ngân sách 60% Max HP địch.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Thay đúng lúc còn +20% tốc bắn 3s. |
| 2+3 | Băng Đạn X: 10 viên đầu nổ. |
| 3+4 | Thay đúng lúc giảm 2s hồi chiêu Skill. |
| 1+2+3+4 | Hết Sấy Không Nghỉ tự ném 3 băng rỗng (giữa và ±55px). |

## Cân bằng

Cách đo như [báo cáo thí điểm](../EVO_PILOT_RESULTS.md), 80 hiệp/cặp.

| Cặp | Max HP | Dame | Sát thương nhận | Thắng | Tuyệt Kỹ/hiệp | Skill/hiệp |
|---|---:|---:|---:|---:|---:|---:|
| 1+2 | ×1 | ×1 | ×1 | 53.8% | – | – |
| 1+3 | ×1.1 | ×1 | ×1 | 58.8% | – | – |
| 1+4 | ×0.6 | ×0.8 | ×1 | 51.3% | 0.13 | 3.24 |
| 2+3 | ×1.6 | ×1 | ×1 | 51.3% | – | – |
| 2+4 | ×0.8 | ×0.85 | ×1 | 51.3% | 0.28 | 3.54 |
| 3+4 | ×1.2 | ×1 | ×1 | 48.8% | 0.45 | 3.86 |
| 1+2+3+4 | ×0.4 | ×0.5 | ×1.6 | 67.5% | 0.03 | 2.15 |

Trước chỉnh (12 seed): 1+3 18.8%, 1+4 75%, 2+3 22.9%, 2+4 70.8%, 3+4 29.2%, 1234 100%. Ném Băng (nạp đầy + choáng) rất mạnh trước basic nên cặp có Evo 4 bị giảm chỉ số; cặp có Evo 3 thiếu Evo 1 được tăng máu.

## Kiểm chứng

P1/P2: nhấp đúp còn 3 viên → thay đúng lúc + 6 đầu nổ, đạn hook `smgTip`; Skill nạp đầy, lựu đạn trúng/choáng; Tuyệt Kỹ giữ băng, trong trần; không lỗi trang.

![Sấy Không Nghỉ P1 (trên) và Ném Băng Rỗng P2 (dưới)](images/smg.jpg)
