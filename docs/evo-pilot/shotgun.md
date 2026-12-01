# Shotgun — Evo 3/4 (lô A)

## Evo 3: Song Phát ($120)

Giữ Bắn 0.4s (cần 2 đạn): hai vỏ đạn sáng dần ở nòng, nhả bắn 1 phát 10 viên (quạt ±0.4) tiêu 2 đạn. Lực giật đẩy xe **trượt ngang** 60px theo hướng đang bấm (không bấm thì trượt về phía rộng hơn). Nhấp vẫn bắn thường (bắn khi nhả).

Điều chỉnh so với gợi ý: kế hoạch ghi "giật lùi 60px", nhưng xe chỉ đi ngang trong làn và P1 đã sát mép dưới, nên lực giật đổi thành trượt ngang — vẫn giữ ý "vừa bắn vừa lùi né".

## Evo 4: Bão Đạn Treo ($140, CD 9s) — thay Giật Báng Áp Sát (chủ game chê chán)

9 viên chì treo thành vòng cung trước mũi xe 1.2s, chặn đạn địch (mỗi viên chặn được +50% dame, tối đa 2 lần), rồi lao hội tụ vào địch (0.3 dame gốc mỗi viên).

### Bản cũ

Bắn 1 phát ra sau lưng (luồng lửa sau đuôi), lực giật phóng xe lao lên 120px theo trục dọc, tới đỉnh tự khai hỏa 1 phát miễn phí rồi về đúng làn (≈0.6s). Bị Sa Lầy thì không tung, không tốn CD.

- Nộ: +3/viên trúng, thêm +6 khi ≥3 viên của cùng loạt trúng; +6/HP mất (trần 18), nền +1/s. Kế hoạch đo "cự ly < 150px" không áp được vì hai làn cách nhau ~500px, nên dùng "nhiều viên cùng loạt trúng" làm dấu hiệu áp sát.
- Tuyệt Kỹ **MIỆNG RỒNG** (2.7s): xe lao lên 1/3 khoảng cách hai làn, đầu rồng đỏ (sừng, bờm gai, mắt vàng, hàm há) mọc ở nòng và phun nón chì-lửa 2s (30 nhịp, mỗi nhịp 0.16 dame). Nón bám chậm theo địch (0.9px/tick) nên chạy ra được; đốt đạn địch trong nón, mỗi nhịp đẩy địch dạt ra mép nón về phía tường. Trần 60% Max HP. Kết liễu: nhịp cuối, địch ≤25% máu và đang cách tường < 30px.

## Full Evo

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản. |
| 1+3 | Song Phát 12 viên. |
| 2+4 | Bão Đạn Treo nạp đầy băng. |
| 3+4 | Mỗi Song Phát giảm 2s hồi chiêu Skill. |
| 1+2+3+4 | Miệng Rồng hút địch vào tâm nón, nhịp cuối thổi bay 26px. |

## Cân bằng

Cách đo như [báo cáo thí điểm](../EVO_PILOT_RESULTS.md) (basic Evo 1+2, Giáp + dame cả hai bên, classic, đổi phía, 20 seed × 2 hiệp × 2 phía = 80 hiệp/cặp, bot body bật).

| Cặp | Max HP | Dame | Sát thương nhận | Thắng | Tuyệt Kỹ/hiệp | Skill/hiệp |
|---|---:|---:|---:|---:|---:|---:|
| 1+2 | ×1 | ×1 | ×1.2 | 46.3% | – | – |
| 1+3 | ×1.05 | ×1 | ×1 | 52.5% | – | – |
| 1+4 | ×0.7 | ×0.8 | ×1 | 61.3% | 0.45 | 4.06 |
| 2+3 | ×1.05 | ×1 | ×1 | 52.5% | – | – |
| 2+4 | ×1 | ×1 | ×1 | 56.3% | 0.45 | 4.01 |
| 3+4 | ×1.1 | ×1 | ×1 | 46.3% | 0.44 | 4.54 |
| 1+2+3+4 | ×0.5 | ×0.6 | ×1.4 | 75% | 0.41 | 5.01 |

Trước chỉnh (12 seed): 1+2 66.7%, 1+3 39.6%, 1+4 75%, 2+3 35.4%, 2+4 58.3%, 3+4 31.3%, 1234 100%. Song Phát được thu quạt (±0.5 → ±0.4) để 10 viên tụ hơn; 1+4 vẫn sát ngưỡng ~60%. 1234 cao vì phép đo không mô phỏng bồi thường của Con Đường Tiến Hóa.

## Kiểm chứng

P1/P2: Song Phát bắn ≥10 viên và trừ 2 đạn; Skill lao >100px rồi về đúng y gốc; Tuyệt Kỹ lao lên, gây sát thương trong trần và về làn; không lỗi trang. `FEATURE_EVO34 = false` chạy không lỗi.

![Miệng Rồng P1 (trên) và P2 (dưới)](images/shotgun.jpg)
