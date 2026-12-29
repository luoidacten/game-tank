# THÔNG TIN 4 XE CYBER TANK: HOA ẢNH · IDOL · HỒ LY · JUGGERNAUT

> Trích nguyên văn từ dữ liệu game (`js/data/modules.js`, `evolutions.js`, `body-guides.js`), bản hiện tại trên nhánh `claude/peaceful-goodall-w1qjps`.
> Đơn vị trong game tank: **HP / Dame** tính theo "máu xe" (xe thường khoảng 3–6 HP); **Tốc** là hệ số chạy ngang; thời gian theo giây (60 tick = 1s); khoảng cách theo px (sân dọc, P1 ở dưới bắn lên, P2 ở trên bắn xuống).
> Cách điều khiển: **NHẤP** = bấm Bắn, **GIỮ** = giữ nút Bắn, **Skill** = phím skill (mở ở Evo 4), **Nộ** = thanh nộ đầy thì tung tuyệt kỹ.

## Tóm tắt nhanh

| Xe | id | Vai trò | HP | Dame | Đạn | Tốc | Evo |
|---|---|---|---|---|---|---|---|
| Hoa Ảnh | `flower_shadow` | Cơ Động · Đối Đầu · Kiểm Soát | 3 | 0.5 | Thanh Hoa 100% | 1.35× | Evo 1, 2, Full (chưa có Evo 3/4) |
| Idol | `idol` | Kiểm Soát · Cơ Động | 4 | 0.9 | 100 Náo Nhiệt | 3.9 | Evo 1–4, Evo 3/4 có 2 nhánh A/B |
| Hồ Ly | `ho_ly` | Cơ Động · Kiểm Soát | 4 | 0.9 | 3 | 4.0 | Evo 1–4 |
| Juggernaut | `juggernaut` | Sinh Tồn · Đối Đầu | 5.5 (+3 xe lớn) | 1.2 | 4 | 3.4 | Evo 1–4 |

## Hoa Ảnh (`flower_shadow`)

- Vai trò: Cơ Động · Đối Đầu · Kiểm Soát
- Chỉ số gốc: HP 3 · Dame 0.5 · Đạn 0 · Hệ số tốc 1.35 · kích thước 24×24
- Nhãn hướng dẫn: Vũ công hoa: 3 điệu múa · Độ khó: 5

### Mô tả đầy đủ trong game

"Khiêu vũ nào!" HP:3 | Dame:0.5 | Thanh Hoa 100% (hồi sau 0.5s không múa) | Tốc: 1.35x. Giữ Bắn 0.25s đổi Vũ Điệu Khai → Phá → Thiên, nhấp để múa. KHAI (10%): 3 cánh hoa bay tới cuối sân, nghỉ 3s rồi trôi về (gây dame, mỗi cánh về tới hoàn 5%); tối đa 12 cánh trên sân. Cánh bay ra / thu về chạm vật cản, công trình, triệu hồi, xe tiền thì gây dame rồi vỡ; cánh đang nằm trên sân địch bị xe địch lăn qua sẽ nát. PHÁ (25%): lướt xuyên thẳng tới cuối sân rồi về, 1s sau mọi mục tiêu bị xuyên chịu 5 nhát chém. THIÊN (50%): biến mất, lái Vòng Cảnh Báo (hút & làm chậm) tối đa 5s, nhấp để đáp: vòng khóa đỏ 0.5s rồi giáng 2.7 dame + choáng 1.5s. Tiêu hao 75% Hoa: vũ điệu kế tiếp được Cường Hóa (Bách Hoa Nở Rộ: cánh hoa hồng nhạt ánh kim, không thể bị chặn hay đè nát, xuyên vật cản cả lượt bay ra lẫn lượt thu về), đòn cường hóa không tính vào bộ đếm và bộ đếm về 0 sau đó.

### Điều khiển

| Thao tác | Tên | Tác dụng |
|---|---|---|
| TAP | Múa | Dùng Vũ Điệu đang chọn |
| HOLD 0.25s | Đổi Vũ Điệu | Khai → Phá → Thiên |
| ←/→ | Lái Vòng (Thiên) | Trên trời lái vòng, nhấp để đáp |

### Nội tại

- Khai 10%: cánh hoa · Phá 25%: lướt · Thiên 50%: giáng
- Tiêu 75% Hoa -> Bách Hoa Nở Rộ

### Tiến hóa

| Evo | Tên | Giá | Tác dụng |
|---|---|---|---|
| 1 | Hoa Ảnh Song Hành | 175 | Thanh Hoa hồi nhanh hơn mạnh. Tối đa 24 cánh Khai trên sân. Kho Hoa mở rộng 200% (phần trên 100% chỉ nạp được bằng thu hồi cánh hoa). Bách Hoa Nở Rộ chỉ cần tiêu hao 50% Hoa. 1 Bóng Hoa đi theo đường cũ của bạn, lặp lại Vũ Điệu bạn vừa múa sau 3 giây. |
| 2 | Hương Sắc Tuyệt Trần | 320 | Khai: cánh hoa nằm nghỉ tỏa phấn làm chậm. Phá: chém nát đạn thường của địch trên đường lướt. Thiên: hút & làm chậm mạnh hơn, +1 dame. FULL EVO: không giới hạn cánh Khai, cánh nằm nghỉ 2s rồi thu về, Kho Hoa tự hồi tới 200% và thu hồi cánh nạp được tới 300%, cánh bay ra xuyên vật cản (lượt thu về vẫn bị chặn), Bách Hoa Nở Rộ trọn vẹn (Khai 5 cánh x1.5, Phá 2 bản sao, Ngôi Sao Trảm 2s); hoa rơi khắp màn hình, định kỳ hoa tự ngắm lao vào địch, mọi Vũ Điệu mạnh hơn, thêm Bóng Hoa thứ hai trễ 5s. (🔒 Full Evo cần mua thêm thẻ ★ FULL EVO ★ — chỉ bày bán khi đã có bất kỳ 2 Evo) |
| FULL | ★ FULL EVO ★ | 190 | Mở khoá sức mạnh FULL EVO của body này (có Evo 1 + Evo 2 vẫn CHƯA đủ — phải mua thêm thẻ này mới kích hoạt Full Evo). |

### Tóm tắt Evo (sách hướng dẫn)

- **e1:** Kho Hoa 200%, Bóng Hoa lặp điệu
- **e2:** Cánh làm chậm, Phá chém đạn
- **full:** Hoa vô hạn, 2 Bóng Hoa

### Mẹo chơi

- Rải Khai trước, Thiên đáp choáng để kết


## Idol (`idol`)

- Vai trò: Kiểm Soát · Cơ Động
- Chỉ số gốc: HP 4 · Dame 0.9 · Đạn 100 · Hệ số tốc 1.1143 · kích thước 26×26
- Nhãn hướng dẫn: Ngôi sao sân khấu, kéo Fan · Độ khó: 4

### Mô tả đầy đủ trong game

"Ánh đèn sân khấu đã bật... Đêm nay, mọi ánh nhìn đều thuộc về ta!" HP:4 | Dame:0.9 | Đạn: 100 Náo Nhiệt (+6/s, +12 khi trúng) | Tốc:3.9. NHẤP: kỹ năng Phong Cách (đang CD -> Đạn Sóng Âm 0.6). GIỮ 0.5s NHẢ: đổi Phong Cách 1 VŨ ĐẠO (20, lướt lên trước nổ 2 VÙNG: vòng trong 1.0 st + đẩy, chậm 35%, choáng 0.5s; vòng ngoài rộng gấp 1.8 không sát thương, QUYẾN RŨ 0.25s; rồi bật về) -> 2 TÂM ĐIỂM (40, hồi 7s, Spotlight cảnh báo 0.7s rồi Lazer xuyên vật cản 1.5 (Evo 2: 1.9); ngay khi bắn phóng Sóng Tâm Điểm tới địch TRƯỚC khi Lazer nổ: QUYẾN RŨ 0.25s -> Lazer trúng sẽ PHÁ MÊ) -> 3 QUYẾN RŨ (30, Trái Tim 1.0 bay nhanh, AIM NHẸ về phía địch, kèm Sóng Mê mỏng & rộng bay nhanh trước: chạm địch QUYẾN RŨ 0.5s; Tim trúng: MÊ HOẶC 1.75s (đang mở Sân Khấu Ballad 2.5s) — địch không bắn được & tự chạy thẳng hàng với Idol; PHÁ MÊ: đòn đầu tiên trúng địch đang Mê Hoặc làm nó tỉnh lại nhưng đòn đó ×1.25 (Tim trong Sân Khấu Rock ×1.5, Evo 2 / Full ×2) thành SÁT THƯƠNG CHUẨN xuyên giáp & khiên (Mê Hoặc hết tự nhiên -> DƯ ÂM 0.75s: đòn đầu tiên vẫn Phá Mê); KHÔNG trúng trực diện -> Tim NỔ khi bay ngang hàng địch/chạm tường: 0.6 st + CHOÁNG 0.75s trong bán kính 80). GIỮ 1.0s: 3 Sân Khấu xoay vòng, NHẤP mở Buổi Trình Diễn 15s (CD 30s): 🔥 Rock (st +20%, Náo Nhiệt x2 khi trúng, địch Suy Yếu; CƯỜNG HOÁ: Sóng Âm 3 tia, Vũ Đạo nhảy đập to + VÒNG LỬA 2s, Lazer to + VỆT LỬA, Tim qua giữa sân tách 3 Tim nhỏ) | 💎 Pop (tốc +25%, CD -20%, đạn địch chậm 20%; CƯỜNG HOÁ: Sóng Âm nhanh/rộng, trúng -0.5s mọi CD; Vũ Đạo lướt 2 lần BẤT TỬ xuyên vật cản; Tâm Điểm +2 tia chéo từ ngoài màn hình, Idol vẫn chạy được & để lại ẢO ẢNH; Tim nảy tường mê thêm 1 lần) | 💜 Ballad (giảm st 20%, hồi máu mỗi kỹ năng, địch chậm 20%; CƯỜNG HOÁ: Sóng Âm chậm + mê 0.3s; Vũ Đạo vòng ×1.5, khống chế lâu hơn; Sóng Tâm Điểm nhanh/rộng/lâu, Lazer choáng + CÂM LẶNG 0.5s; Tim to chậm, nổ VÙNG LÃNG MẠN: chậm 40%, địch gây ít st hơn, Suy Yếu). QUYẾN RŨ 0.5s dùng chung Mê Hoặc (cùng hệ số phá mê) nhưng không ghi đè Mê Hoặc dài hơn. FAN: giữ ≥80 Náo Nhiệt 4s / kỹ năng trúng / thắng hiệp +Fan; CHỈ mất Fan khi bị đánh: mỗi 2 sát thương nhận vào -1 Fan (cộng dồn phần lẻ); THUA hiệp -25% Fan hiện có (tối thiểu 3). Cuối hiệp mỗi Fan = 2💗 mua ở CỬA HÀNG YÊU THÍCH: 16 món (Thường/Hiếm/Huyền Thoại), mỗi hiệp bày ngẫu nhiên 4 món, ĐỔI HÀNG 2💗. Evo 1/2/Full cần mốc Fan (6/12/18); Evo 3/4 KHÔNG cần Fan. Evo 3: A Concert Bùng Nổ (đổi Phong Cách -> sóng DROP; đủ 3 Phong Cách trong 4s -> ENCORE COMBO nổ 1.0 + choáng) | B Thần Tượng Hai Mặt (vòng chọn có 🌗 đổi Idol Sáng/Tối 6s, mỗi lần đổi hồi chiêu, +1 Max HP: Moonwalk lùi xả 4 dải Sóng Tối, Paparazzi chớp mù + câm lặng, Tim Tối 2.0 st không mê). Evo 4: A World Tour (Skill FAN MEETING 3 Fan đỡ đạn & ném Lightstick; Nộ MEGA CONCERT 6s mỗi phách sóng mê cả sân + Phong Cách miễn phí, kết PHÁO HOA) | B Scandal (Skill TIN ĐỒN: 5s sau nổ 50% st địch đã nhận; Nộ HỌP BÁO: Mê Hoặc 4.8s KHÔNG vỡ, mọi đòn ×1.5, kết báo SCANDAL 1.2 st + choáng, kết liễu ≤20%).

### Điều khiển

| Thao tác | Tên | Tác dụng |
|---|---|---|
| TAP | Phong Cách | Vũ Đạo (2 vòng nổ) / Tâm Điểm (sóng mê + Lazer) / Quyến Rũ (Tim aim nhẹ + sóng mê) |
| HOLD 0.5s | Đổi Phong Cách | Giữ rồi nhả: đổi kiểu |
| HOLD 1s | Sân Khấu | Chọn Rock/Pop/Ballad, nhấp mở 15s |

### Nội tại

- Trúng chiêu & thắng hiệp: +Fan
- Mỗi 2 sát thương nhận vào -1 Fan; thua hiệp -25% Fan (≥3)
- Evo cần đủ mốc Fan (6/12/18)
- Mê Hoặc dễ vỡ: đòn đầu tiên trúng địch đang Mê Hoặc phá mê, ×1.25 (Rock ×1.5, Evo 2/Full ×2) sát thương CHUẨN xuyên giáp/khiên

### Tiến hóa

| Evo | Tên | Giá | Tác dụng |
|---|---|---|---|
| 1 | Chuyến Lưu Diễn Toàn Cầu | 140 | CẦN ≥ 6 FAN (tụt dưới 6 -> tạm khóa). CD Buổi Trình Diễn 30s -> 22s; giữ mở Sân Khấu 1.0s -> 0.6s. Giữ đổi Phong Cách 0.5s -> 0.25s, mỗi lần đổi giảm 1.0s CD của Phong Cách vừa chuyển tới. Fan bền hơn: phải nhận 3 sát thương (thay vì 2) mới mất 1 Fan. Đạn Sóng Âm hồi nhanh 0.4s -> 0.3s. |
| 2 | Hiện Tượng Mạng | 260 | CẦN ≥ 12 FAN (tụt dưới 12 -> tạm khóa). Cứ mỗi 2 Fan +2% Sát thương & +1.5% tốc chạy ngang (tối đa ở 20 Fan: +20% / +15%). Lazer Tâm Điểm +0.4 st (1.5 -> 1.9). Ba Phong Cách tách thành 3 CD riêng (combo Tim -> Lazer -> Vũ Đạo). PHÁ MÊ mạnh hơn: đòn phá Mê Hoặc ×2 (thay vì ×1.25/×1.5) sát thương chuẩn. FULL EVO (Huyền Thoại Sân Khấu, duy trì ≥ 18 Fan): Buổi Trình Diễn = 100% Sân Khấu đã chọn + 50% của 2 Sân Khấu còn lại; mỗi 5s khi Sân Khấu mở ném về làn Idol 1 Hộp Quà Fan (+0.4 HP & +20 Náo Nhiệt) và 1 Lightstick Phát Nổ xuống vị trí địch (cảnh báo 0.8s, 1.0 st + chậm 30%). (🔒 Full Evo cần mua thêm thẻ ★ FULL EVO ★ — chỉ bày bán khi đã có bất kỳ 2 Evo) |
| 3 | Idol · Chọn Nhánh Evo 3 | 150 | KHÔNG cần mốc Fan. Mua xong chọn 1 trong 2 nhánh: 🎆 CONCERT BÙNG NỔ (đổi Phong Cách -> nhịp DROP; đủ 3 Phong Cách trong 4s -> ENCORE COMBO) hoặc 🌗 THẦN TƯỢNG HAI MẶT (giữ 1s đổi Idol Sáng ⇄ Idol Tối). |
| 4 | Idol · Skill & Nộ | 170 | KHÔNG cần mốc Fan. Mở nút Skill + Nộ. Mua xong chọn 1 trong 2 nhánh: 🌍 WORLD TOUR (Skill Fan Meeting · Nộ MEGA CONCERT) hoặc 📰 SCANDAL (Skill Tin Đồn · Nộ HỌP BÁO). *(Skill: Fan Meeting, hồi 12s; Nộ: MEGA CONCERT)* |
| FULL | ★ FULL EVO ★ | 160 | Mở khoá sức mạnh FULL EVO của body này (có Evo 1 + Evo 2 vẫn CHƯA đủ — phải mua thêm thẻ này mới kích hoạt Full Evo). |

### Nhánh Evo 3 / Evo 4

- **Evo 3A 🎆 Concert Bùng Nổ:** Mỗi lần ĐỔI Phong Cách -> nhịp DROP: sóng âm rộng bay về phía địch 0.25 st (hồi 1.5s). Dùng đủ 3 Phong Cách (Vũ Đạo, Tâm Điểm, Quyến Rũ) trong 4s -> ENCORE COMBO: vòng cảnh báo 0.8s dưới chân địch rồi nổ lớn 1.0 st + choáng 0.5s (hồi 5s).
- **Evo 3B 🌗 Thần Tượng Hai Mặt:** GIỮ 1s khi Sân Khấu chưa sẵn (hoặc chọn 🌗 trong vòng chọn Sân Khấu) -> đổi Idol Sáng ⇄ Idol TỐI (Tối kéo dài 6s rồi tự về Sáng; nhánh này +1 Max HP); ĐỔI MẶT làm mọi Phong Cách hồi xong ngay + 20 Náo Nhiệt (mỗi 6s 1 lần). Idol Tối: Quyến Rũ -> GHEN TUÔNG (Tim đen to & nhanh 2.0 st, không Mê Hoặc, vẫn kèm sóng Quyến Rũ) · Vũ Đạo -> MOONWALK (lướt ngang lùi xa địch 0.5s, xả 4 dải Sóng Tối rộng 0.7 st về làn địch); Sóng Âm thường +30% st khi Tối · Tâm Điểm -> PAPARAZZI (đèn flash rộng cảnh báo 0.25s: 1.6 st, choáng 0.3s, MÙ 2s, câm lặng 0.75s).
- **Evo 4A 🌍 World Tour:** Skill FAN MEETING (CD 12s): 3 Fan nhỏ đứng trước xe 5s, mỗi Fan đỡ 1 viên đạn địch và cứ 1.2s ném Lightstick (0.3 st) vào địch. Nộ MEGA CONCERT (6s): sân khấu toàn sân, mỗi phách (0.75s) toả sóng mê 0.5s rộng cả sân + tung 1 Phong Cách MIỄN PHÍ (Tim -> Lazer -> Vũ Đạo...), kết thúc PHÁO HOA 1.0 st (kết liễu ≤ 15%). Trần 60% máu địch.
- **Evo 4B 📰 Scandal:** Skill TIN ĐỒN (CD 12s): ném tờ báo lá cải; trúng địch -> 5s Tin Đồn dồn mọi sát thương Idol gây ra, hết giờ NỔ LẠI 50% (tối đa 2.5). Nộ HỌP BÁO (6s): máy ảnh chớp liên tục KHOÁ địch 4.8s — Mê Hoặc KHÔNG VỠ, mỗi đòn của Idol trúng ×1.5; kết thúc TÍT BÁO đập xuống 1.2 st + choáng 0.5s (kết liễu ≤ 20%). Trần 60% máu địch.

### Tổ hợp Full Evo

- **1+2:** Full Evo nguyên bản.
- **1+2+3+4:** Huyền Thoại Sân Khấu + mọi nhánh.

### Tóm tắt Evo (sách hướng dẫn)

- **e1:** Cần 6 Fan: Show hồi nhanh, 3 st mới mất 1 Fan
- **e2:** Cần 12 Fan: +dame theo Fan
- **e3:** A Concert Bùng Nổ: đổi Phong Cách bắn sóng DROP, đủ 3 Phong Cách trong 4s -> ENCORE COMBO. B Thần Tượng Hai Mặt: 🌗 đổi Idol Tối (Moonwalk / Paparazzi / Tim Tối)
- **e4:** A World Tour: Fan Meeting (3 Fan đỡ đạn), Nộ MEGA CONCERT + pháo hoa. B Scandal: Tin Đồn (nổ theo st đã nhận), Nộ HỌP BÁO: Mê Hoặc không vỡ, đòn ×1.5
- **full:** Cần 18 Fan: Show trọn cả 3

### Mẹo chơi

- Sóng Mê (Tim, Tâm Điểm, vòng ngoài Vũ Đạo): Quyến Rũ 0.5s kéo địch về thẳng hàng Idol
- Tâm Điểm tự combo: sóng mê tới trước, Lazer trúng = PHÁ MÊ sát thương chuẩn
- Quyến Rũ (tim) khóa bắn địch 1.75s (Ballad 2.5s) — tranh thủ ra đòn phá mê; hết mê còn DƯ ÂM 0.75s vẫn Phá Mê được; trượt thì Tim nổ khi bay ngang hàng địch -> choáng
- Địch Mê Hoặc: đòn đầu tiên trúng sẽ PHÁ MÊ ×1.5 (Rock ×1.75, Evo 2 ×2) sát thương chuẩn — để dành Lazer Tâm Điểm
- Mỗi Sân Khấu cường hoá cả 4 chiêu: Rock dồn sát thương, Pop cơ động & né, Ballad khống chế lâu
- Cửa Hàng Yêu Thích ngẫu nhiên — ĐỔI HÀNG 2💗 để tìm món hợp Sân Khấu


## Hồ Ly (`ho_ly`)

- Vai trò: Cơ Động · Kiểm Soát
- Chỉ số gốc: HP 4 · Dame 0.9 · Đạn 3 · Hệ số tốc 1.1429 · kích thước 26×26
- Nhãn hướng dẫn: Lửa cáo tự lao, tích Mê Hồn để dẫn dắt địch · Độ khó: 3

### Mô tả đầy đủ trong game

"Lửa cáo dẫn lối — hồn đã thuộc về ta." HP:4 | Dame:0.9 | Đạn:3 | Tốc: Nhanh (4.0). NHẤP: bắn HỒ HỎA CHÂU (cầu lửa cáo bay nhanh, nạp đạn nhanh hơn 30%), trúng +18% Mê Hồn. LỬA HỒ LY: lửa lam-tím CỘNG DỒN bay quanh xe thành nhiều vòng (tối đa 9 ngọn; Evo 1: 12), mỗi ngọn +6% tốc chạy (tối đa +18%). Tự xuất hiện thêm 3 ngọn mỗi 10s; đầu hiệp có sẵn 3 ngọn. Cứ 3s một ĐỢT: tối đa 3 ngọn cũ nhất DỪNG 0.25s (tia ngắm mảnh cảnh báo) rồi lao vào kẻ thù (bám nhẹ 0.5s đầu) — mỗi ngọn 0.45 dame + 25% Mê Hồn + ĐỐT Hồ Hỏa (cộng dồn tối đa 3 tầng, 0.1 dame/tầng/s, không tự hạ gục). PHI HỒ: GIỮ Bắn 0.25s rồi nhả (trong 0.25–1s) — lướt nhẹ ~90px theo hướng đang chạy (đứng yên thì về phía địch), bất tử 0.3s, gọi THÊM 3 ngọn lửa (cộng vào lửa đang có). Hồi 6s, mỗi ngọn lửa trúng địch hồi nhanh 1s; Phi Hồ chưa hồi thì nhả nút vẫn bắn cầu lửa. Nội tại HÚT HỒN (chỉ dạng Người): địch đứng TRƯỚC MẶT trong dải hẹp ±22px quanh tâm xe (Evo 2: ±40px) -> thanh Mê Hồn của địch tăng 12%/s (hiện vệt sáng mờ cột hút hồn). Nội tại MÊ HOẶC: trúng đòn tích thanh MÊ HỒN trên đầu địch; 3s không bị đánh thì giảm 5%/s. Đủ 100% -> MÊ HỒN DẪN 2.5s: địch bị mê hoặc (tự đi về phía Hồ Ly, không bắn được), sau đó miễn Mê Hồn 3s. PHÁ MÊ: đòn đầu tiên trúng địch đang Mê Hồn Dẫn làm nó tỉnh lại nhưng đòn đó ×1.4 (Evo 1/2 ×1.45, Full ×1.65, Nộ Mê Hồn Trận ×2) thành SÁT THƯƠNG CHUẨN xuyên giáp & khiên (đốt / sát thương theo thời gian không phá mê). Hết Mê Hồn Dẫn tự nhiên -> DƯ ÂM 0.75s: đòn đầu tiên trúng vẫn Phá Mê.

### Điều khiển

| Thao tác | Tên | Tác dụng |
|---|---|---|
| TAP | Hồ Hỏa Châu | Cầu lửa cáo bay nhanh, trúng +18% Mê Hồn (nhả trước 0.25s) |
| GIỮ 0.25s → NHẢ | Phi Hồ | Lướt ~90px theo hướng đang chạy (đứng yên -> về phía địch), bất tử 0.3s, gọi THÊM 3 lửa (cộng dồn). Hồi 6s, mỗi lửa trúng −1s; chưa hồi thì nhả = bắn cầu lửa |
| GIỮ 1s (Evo 3) | Hồ Biến | Đổi dạng Người ⇄ Cáo. Dạng Cáo nhấp = lướt lên quất đuôi vòng tròn (có cảnh báo), hấp thu mọi Hỏa Hồ tích trữ; Phi Hồ dạng Cáo = Hỏa Khiên |
| SKILL (Evo 4) | Sóng Mê Hồn / Đại Hỏa Cầu | Người: sóng rộng xuyên vật, trúng -> Tàn Hồn Dẫn (Mê Hồn +20%/s tới khi bị phá, tối đa 6s) · Cáo: lao lên phóng cầu lửa lớn nổ vòng cảnh báo |

### Nội tại

- Hút Hồn (dạng Người): địch đứng trước mặt trong dải ±22px (Evo 2: ±40px) -> Mê Hồn +12%/s
- Lửa Hồ Ly cộng dồn quanh xe (tối đa 9, nhiều vòng; +6% tốc mỗi ngọn, tối đa +18%), tự sinh thêm 3 ngọn mỗi 10s. Cứ 3s tối đa 3 ngọn dừng 0.25s (tia ngắm) rồi lao vào địch: 0.45 dame + 25% Mê Hồn + Đốt Hồ Hỏa (cộng dồn 3 tầng)
- Mê Hoặc: trúng đòn tích MÊ HỒN trên đầu địch; 3s không bị đánh -> −5%/s. Đủ 100% -> MÊ HỒN DẪN 2.5s (địch tự đi về phía bạn, không bắn được), rồi miễn 3s. Juggernaut kháng
- Phá Mê: đòn đầu tiên trúng địch đang Mê Hồn Dẫn làm nó tỉnh, đòn đó ×1.4 (Evo 1/2 ×1.45, Full ×1.65, Nộ Mê Hồn Trận ×2) sát thương CHUẨN xuyên giáp/khiên; đốt không phá mê; hết mê tự nhiên còn DƯ ÂM 0.75s vẫn Phá Mê được

### Tiến hóa

| Evo | Tên | Giá | Tác dụng |
|---|---|---|---|
| 1 | Cửu Vĩ Sơ Khai | 150 | Lửa Hồ Ly: mỗi đợt gọi / phóng 4 ngọn (thay vì 3), giữ tối đa 12 ngọn (thay vì 9). Lửa +20% sát thương, mỗi ngọn trúng +30% Mê Hồn (thay vì 25%). Phá Mê ×1.45 (thay vì ×1.4). Xe mọc thêm 2 đuôi cáo. |
| 2 | Hồ Hỏa Lưu Tinh | 230 | Phi Hồ hồi 5s (thay vì 6s). Lửa Hồ Ly tự xuất hiện mỗi 6s (thay vì 10s). HÚT HỒN rộng hơn: dải ±40px (thay vì ±22px). Lướt để lại VỆT LỬA CÁO 1.5s trên làn: đốt tối đa 4 viên đạn thường của địch bay qua, mỗi viên đốt phụt lại 1 đốm lửa nhỏ (0.25 dame + 5% Mê Hồn); địch chạm vệt lửa bị bỏng nhẹ. Phá Mê ×1.45 (thay vì ×1.4). FULL EVO (Hồ Hỏa Cửu U): mỗi đợt 5 ngọn lửa, Mê Hồn Dẫn kéo dài 3s, Phá Mê ×1.65, mỗi lần Mê Hồn Dẫn kích hoạt -> Phi Hồ hồi ngay. (🔒 Full Evo cần mua thêm thẻ ★ FULL EVO ★ — chỉ bày bán khi đã có bất kỳ 2 Evo) |
| 3 | Hồ Biến | 150 | GIỮ Bắn 1s -> biến hình qua lại dạng NGƯỜI ⇄ CÁO (nhả trong 0.25–1s vẫn là Phi Hồ). Dạng CÁO (mất Hút Hồn): không bắn đạn; NHẤP = hiện vòng cảnh báo trước mặt rồi cáo lướt lên phía địch QUẤT ĐUÔI thành vòng tròn (1.1 dame, +12% Mê Hồn, tốn 1 đạn) rồi lùi về làn; tốc +30%. HỎA HỒ KHÔNG tự bay ra mà được TÍCH TRỮ quay quanh cáo (lửa tự sinh + thêm 1 ngọn mỗi 2s); ĐÒN QUẤT ĐUÔI HẤP THU TOÀN BỘ (lửa bị hút xoáy vào đuôi): mỗi ngọn hấp thu +6% PHẠM VI quất, mốc 6 thêm +8%, mốc 9 thêm +10% (×3 ≈ +18%, ×6 ≈ +44%, ×9 ≈ +72%) · ≥3 ngọn: ra đòn nhanh hơn (cảnh báo 0.17s) + dame ×1.3 & Đốt · ≥6: dame ×1.5, MIỄN ĐẠN trong lúc ra đòn (~0.6s) · ≥9: dame ×1.75 + để lại VÙNG LỬA 2.5s (0.18 dame/0.5s + Đốt). PHI HỒ dạng Cáo không gọi lửa mà tạo HỎA KHIÊN = 25% máu tối đa + (số Hỏa Hồ đã tạo trong hiệp)/3 máu (mỗi lớp tối đa 50% máu tối đa), cộng dồn tối đa 2 lớp; 0.5s không nhận sát thương thì khiên phai 15%/s; khiên bị đánh VỠ -> NỔ quanh cáo (0.8 dame, bán kính 60) và địch +50% Mê Hồn. CẢ 2 DẠNG: cứ 3 đòn thường trúng -> đòn thứ 4 CƯỜNG HOÁ — Người: HỒ MỊ TIỄN (mũi tên lửa xuyên, 2× dame, +40% Mê Hồn, nổ hoa lửa) · Cáo: CỬU VĨ TOÀN (vòng đuôi lớn hơn, 2× dame, kéo địch vào tâm, +40% Mê Hồn). |
| 4 | Cửu Vĩ Hồ Thuật | 180 | Mở nút Skill (CD 12s) — theo dạng đang dùng: Người = SÓNG MÊ HỒN (phóng 1 cơn sóng rộng ±80px XUYÊN vật thể; trúng địch 0.6 dame + tạo TÀN HỒN DẪN 2 máu ở trước mặt địch, lệch ngang — địch bắn phá được; còn Tàn Hồn Dẫn thì Mê Hồn địch tăng LIÊN TỤC 20%/s, tối đa 6s) · Cáo = ĐẠI HỎA CẦU (cáo lao lên phía trước, phóng quả cầu lửa lớn về vòng cảnh báo đặt tại vị trí địch lúc phóng: nổ bán kính 72, 2.2 dame + 30% Mê Hồn + Đốt). Nộ: +10 mỗi lần Mê Hồn Dẫn, +3 mỗi đòn thường / Phi Hồ, +2 mỗi lửa trúng. Tuyệt Kỹ — Người: CỬU VĨ MÊ HỒN TRẬN (9 đuôi xoè, mưa cánh hoa lửa toàn sân, địch MÊ HỒN DẪN ngay 3s — PHÁ MÊ ×2 sát thương chuẩn, 9 ngọn lửa lần lượt đâm vào) · Cáo: CỬU VĨ THIÊN HỒ (hoá cáo 9 đuôi khổng lồ 6s: mỗi nhấp quất vòng đuôi lớn không tốn đạn; kết thúc bằng CÚ VỒ có vòng cảnh báo 0.6s, 3 dame). Tổng sát thương Tuyệt Kỹ ≤ 60% máu tối đa địch. *(Skill: Sóng Mê Hồn / Hỏa Cầu, hồi 12s; Nộ: CỬU VĨ MÊ HỒN TRẬN)* |
| FULL | ★ FULL EVO ★ | 150 | Mở khoá sức mạnh FULL EVO của body này (có Evo 1 + Evo 2 vẫn CHƯA đủ — phải mua thêm thẻ này mới kích hoạt Full Evo). |

### Tổ hợp Full Evo

- **1+2:** Full Evo nguyên bản.
- **1+3:** Dạng Cáo: tích thêm 1 Hỏa Hồ mỗi 1.5s (thay vì 2s).
- **2+3:** Vệt lửa Phi Hồ và đòn cường hoá cùng mạnh: đòn cường hoá +15% Mê Hồn.
- **1+4:** Sóng Mê Hồn rộng ±104px; Đại Hỏa Cầu nổ bán kính 86.
- **2+4:** Mỗi lần Mê Hồn Dẫn: Skill hồi nhanh 3s.
- **3+4:** Mỗi lần Hồ Biến đổi dạng: +8 Nộ.
- **1+2+3+4:** Mê Hồn Trận 12 ngọn lửa; Thiên Hồ kéo dài 8s.

### Tóm tắt Evo (sách hướng dẫn)

- **e1:** Cửu Vĩ Sơ Khai: đợt 4 ngọn, tối đa 12 ngọn, lửa +20% dame & +30% Mê Hồn
- **e2:** Hồ Hỏa Lưu Tinh: Phi Hồ hồi 5s, lửa tự sinh mỗi 6s, vệt lửa cáo 1.5s đốt đạn địch & phụt đốm lửa; Phá Mê ×1.45
- **full:** Hồ Hỏa Cửu U: đợt 5 ngọn lửa, Mê Hồn Dẫn 3s, Mê Hồn Dẫn làm mới Phi Hồ, Phá Mê ×1.65
- **e3:** Hồ Biến: giữ 1s đổi Người ⇄ Cáo. Cáo: quất đuôi vòng tròn, tốc +30%, Hỏa Hồ tích trữ (+1 mỗi 2s) bị đòn quất HẤP THU: ≥3 nhanh + dame, ≥6 miễn đạn + vòng to, ≥9 vùng lửa; Phi Hồ = HỎA KHIÊN 2 lớp (vỡ -> nổ, địch +50% Mê Hồn). 3 đòn thường trúng -> đòn 4 cường hoá (Hồ Mị Tiễn / Cửu Vĩ Toàn)
- **e4:** Skill Sóng Mê Hồn (Tàn Hồn Dẫn) / Đại Hỏa Cầu. Nộ: CỬU VĨ MÊ HỒN TRẬN (Người: Mê Hồn Dẫn 3s + 9 lửa, Phá Mê ×2) / CỬU VĨ THIÊN HỒ (Cáo khổng lồ 6s + cú vồ 3 dame)

### Mẹo chơi

- Phi Hồ né đòn lớn — vừa bất tử vừa gọi thêm lửa; lửa càng dồn nhiều, đợt phóng càng dày và địch cháy càng lâu
- Lửa lao theo vị trí địch lúc bắn: dồn địch vào góc trước khi lửa bay
- Địch gần đầy Mê Hồn: bắn thêm 1 phát để kéo nó vào vùng đạn của bạn
- Evo 3: đứng thẳng hàng thì hoá Cáo quất đuôi, lệch xa thì về Người bắn cầu lửa
- Dạng Cáo: để dành 6–9 Hỏa Hồ rồi mới quất — vừa miễn đạn vừa đốt cả vùng
- Đối đầu Hồ Ly: bị Sóng Mê Hồn trúng thì bắn ngay Tàn Hồn Dẫn trước mặt


## Juggernaut (`juggernaut`)

- Vai trò: Sinh Tồn · Đối Đầu
- Chỉ số gốc: HP 5.5 · Dame 1.2 · Đạn 4 · Hệ số tốc 0.971 · kích thước 36×36
- Nhãn hướng dẫn: Miễn nhiễm mọi khống chế · Độ khó: 2

### Mô tả đầy đủ trong game

"Đơn giản là miễn nhiễm!" HP:5.5 (+3 máu xe lớn) | Dame:1.2 | Đạn:4 | Tốc: 3.4. BÁ THỂ TUYỆT ĐỐI: miễn nhiễm 100% khống chế (Chậm, Đóng Băng, Choáng, Trói, Hút/Đẩy/Kéo, Câm Lặng, Mù HUD, Loạn Phím) và đi xuyên lồng giam / tường giới hạn. Mỗi lần hấp thụ khống chế -> MIỄN NHIỄM! (hồi 2s): +0.25 HP, +20% tốc 1.5s, +1 Bá Khí (tối đa 3). Nhấp: ĐẠN PHÁ XIỀNG 1.2 dame; có Bá Khí -> ĐẠN BÁ KHÍ (to x1.5, cực nhanh, +0.8 sát thương chuẩn xuyên khiên). Giữ 0.5s: GIÁP PHẢN CHẤN 1.5s (hồi 6s) giảm 40% st nhận; bị dính hiệu ứng xấu/DoT khi bật -> gạt phăng & phóng Sóng Phản Chấn (hồi 2s). Hạ gục địch -> kết liễu PHÁ XIỀNG. Evo 3 Bá Khí Chồng Chất: tối đa 5 tầng, từ tầng 3 đạn xuyên tường. Evo 4 Gầm Uy: Skill ngắt tụ lực / cảnh báo của địch, hất đạn; đầy Nộ tung BÁ THỂ GIÁNG LÂM (4s khổng lồ, mọi phát Bá Khí tối đa, −60% st nhận, PHÁ XIỀNG ≤20%).

### Điều khiển

| Thao tác | Tên | Tác dụng |
|---|---|---|
| TAP | Đạn Phá Xiềng | Có Bá Khí: đạn to, xuyên khiên |
| HOLD 0.5s | Giáp Phản Chấn | 1.5s giảm 40% st, hồi 6s |

### Nội tại

- Miễn Chậm, Choáng, Trói, Câm Lặng...
- Hấp thụ khống chế -> +HP, +tốc, +Bá Khí

### Tiến hóa

| Evo | Tên | Giá | Tác dụng |
|---|---|---|---|
| 1 | Kháng Thể Tuyệt Đối | 175 | Giảm 25% sát thương theo thời gian (Đốt, Chảy Máu, Axit); không thể bị ăn mòn Max HP bởi Axit hay khóa máu bởi Trọng Thương. Mỗi lần kích hoạt MIỄN NHIỄM! nạp ngay 1 viên đạn. |
| 2 | Gậy Ông Đập Lưng Ông | 320 | Đạn Bá Khí lưu giữ khống chế đã hấp thụ (Chậm, Choáng, Đóng băng, Câm lặng, Kéo/Hút, Mù...) và trả ngược lên địch khi trúng. Giáp Phản Chấn giảm 60% st nhận. FULL EVO (Thần Chiến Bất Bại): +3 Max HP, tự tích 1 Bá Khí mỗi 3s, giảm DoT 50%, Đạn Bá Khí KHÔNG THỂ CẢN PHÁ (không bị xóa/phản, xuyên mọi tường/khiên). (🔒 Full Evo cần mua thêm thẻ ★ FULL EVO ★ — chỉ bày bán khi đã có bất kỳ 2 Evo) |
| 3 | Bá Khí Chồng Chất | 130 | Bá Khí tối đa 5 tầng (gốc 3). Đạn Bá Khí bắn khi đang có ≥ 3 tầng xuyên tường và vật cản. |
| 4 | Gầm Uy | 160 | Skill (CD 12s): sóng chấn động ngắt mọi đòn tụ lực / cảnh báo tia địch đang chuẩn bị (câm 0.5s, huỷ cảnh báo), hất ngược đạn địch trong 170px, +1 Bá Khí. Nộ: +15 mỗi lần MIỄN NHIỄM hấp thụ khống chế, + sát thương nhận. Tuyệt Kỹ BÁ THỂ GIÁNG LÂM 4s: hoá khổng lồ, mọi phát là Đạn Bá Khí tối đa xuyên vật cản, sát thương nhận −60% (trần 60% Max HP địch); Đạn Bá Khí trúng địch ≤ 20% -> PHÁ XIỀNG (kết liễu). *(Skill: Gầm Uy, hồi 12s; Nộ: BÁ THỂ GIÁNG LÂM)* |
| FULL | ★ FULL EVO ★ | 190 | Mở khoá sức mạnh FULL EVO của body này (có Evo 1 + Evo 2 vẫn CHƯA đủ — phải mua thêm thẻ này mới kích hoạt Full Evo). |

### Tổ hợp Full Evo

- **1+2:** Full Evo nguyên bản.
- **1+3:** Kháng Thể: đủ 5 tầng Bá Khí miễn mọi sát thương theo thời gian.
- **2+3:** Gậy Ông: Gầm Uy trả ngược khống chế đã hấp thụ lên địch.
- **1+2+3+4:** Bá Thể Giáng Lâm kéo dài 6s.

### Tóm tắt Evo (sách hướng dẫn)

- **e1:** Giảm DoT 25%, miễn nhiễm nạp đạn
- **e2:** Trả ngược khống chế lên địch
- **e3:** Bá Khí Chồng Chất: tối đa 5 Bá Khí, từ tầng 3 Đạn Bá Khí xuyên tường
- **e4:** Gầm Uy (CD 12s): ngắt tụ lực/cảnh báo địch, hất đạn gần, +1 Bá Khí. Nộ từ MIỄN NHIỄM. BÁ THỂ GIÁNG LÂM: 4s khổng lồ, đạn Bá Khí tối đa, −60% st nhận, PHÁ XIỀNG ≤20%
- **full:** Đạn Bá Khí không thể cản phá

### Mẹo chơi

- Khắc chế tướng khống chế

