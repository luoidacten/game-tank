# AUTO BATTLE — 5 TƯỚNG MỚI LẤY TỪ CYBER TANK

> Bản ý tưởng cho `Auto-bat_VIP`, viết theo khuôn `6_TUONG_MAU.md` và `VAI_TRO_VA_TRANG_BI.md`. **Không có code.**
> Số ghi `a/b/c/d/e` là theo cấp chiêu 1→5; chiêu cuối theo 3 cấp. `đv` ≈ bề ngang một tướng. Quãng đẩy ghi ở chiêu nào thì đúng bằng chừng đó; đánh thường không đẩy.
> Mọi con số là khởi điểm, cần chạy `can.py` / `tl2.py` để dò lại.
> Dưới bảng chiêu của mỗi tướng có mục **🔧 Lấy từ xe nào**, để nhìn vào là nhận ra chiêu nào của xe nào và chỗ nào là ghép hay chế mới.
> Đã đối chiếu `js/sim/tuong/*` và `DOT_*.md`: không trùng cơ chế với tướng có sẵn. Aria có mê hoặc nhưng chỉ là khống chế thường; ở đây Mê Hoặc là "đi theo người mê + Phá Mê bằng sát thương chuẩn + Dư Âm".

## 0. Hiểu game & vì sao chọn 5 tướng này

**Auto Battle** là game **đấu tướng tự động 3D**. Bạn đóng vai **huấn luyện viên**, không tự đánh:
- Bạn mua đồ, chọn nhánh tiến hóa ở cấp 3/6/9/12, chọn lối đánh và ra mệnh lệnh.
- Tướng máy tự đánh theo bộ chiêu kiểu MOBA: nội tại, S1–S3, chiêu cuối, chiêu phụ, phép bổ trợ.
- Điểm riêng của game là **đẩy lùi, đập tường và rớt đài**.

| Chế độ | Cách chơi |
|---|---|
| ⚔ Solo 1v1 | Đấu 5 hiệp |
| 🏟 Võ Đài | 4 đội, mỗi đội 2 tướng |
| 🎮 Tự Điều Khiển | Bạn tự điều khiển tướng |

Theo `VAI_TRO_VA_TRANG_BI.md` mục 3, **Sát Thủ PT đang mỏng nhất** (4 tướng), còn Đấu Sĩ VL thừa (13 tướng). Năm tướng dưới đây chọn để lấp chỗ mỏng, đồng thời không trùng với các tướng đã chuyển từ Cyber Tank (Tsukiyo, Kazuki, Joker, Chrono & Neo, Jack, Raven, Roxie/T-Zero, Thanh Phong, Batter, Sniper).

| # | Tướng | Xe gốc (Cyber Tank) | Vai trò | Ai chọn | Vì sao |
|---|---|---|---|---|---|
| 1 | **Idol** | `idol` | 💚 SP Buff *(lối phụ: 💥 Pháp Sư Dồn)* | Bạn | Mê Hoặc, 3 Sân Khấu buff, hợp Võ Đài 2v2 |
| 2 | **Hoa Ảnh** | `flower_shadow` + `kinh_hoa` | 🩸 Đấu Sĩ PT | Bạn | Múa liên tục, cánh hoa bào máu, cú giáng từ trời |
| 3 | **Hồ Ly** | `ho_ly` | 🌘 Sát Thủ PT | Claude | Lấp vai mỏng nhất. Hai dạng Người/Cáo, Mê Hồn Dẫn rồi Phá Mê bằng sát thương chuẩn |
| 4 | **Hayate** *("Rút Kiếm Ra!")* | `ninja` + `kiem_vu` | 🗡 Sát Thủ VL | Claude | Chém đôi đạn, phản cận chiến, bom khói né tia. Khắc chế Xạ Thủ và Pháp Sư Cấu Rỉa |
| 5 | **Juggernaut** | `juggernaut` + `steel_hook` + `tank` | 🛡 SP Tank | Claude | Miễn khống chế, hợp game đẩy/đập tường. Là "đáp án" cho tướng sống bằng đẩy |

**Năm tướng tạo một vòng khắc chế:**
- Hayate thắng Xạ Thủ và Pháp Sư Cấu, nhưng thua tia/laser và khống chế cứng.
- Juggernaut thắng tướng khống chế và tướng đẩy, nhưng thua sát thương chuẩn và bị thả diều.
- Idol và Hồ Ly có Phá Mê sát thương chuẩn, nên trị được Juggernaut.
- Hoa Ảnh có cú giáng Thiên Vũ, và cánh hoa của cô không bị Hayate chém (vì không phải đạn bay tới).

---

## Chỉ số gốc *(cấp 1, và mức tăng mỗi cấp)*
| Tướng | Vai trò | Máu | SMVL | Giáp | Kháng phép | Tốc đánh | Tốc chạy | Tầm | Tài nguyên |
|---|---|---|---|---|---|---|---|---|---|
| **Idol** | SP Buff | 1400 +155 | 52 +2.7 | 26 +3.8 | 31 +1.8 | 0.64 +1.5% | 3.35 | 5.5 | Náo Nhiệt 100 |
| **Hoa Ảnh** | Đấu Sĩ PT | 1500 +168 | 54 +2.9 | 29 +3.8 | 32 +1.8 | 0.70 +2.5% | 3.6 | 2.0 | Thanh Hoa 100 |
| **Hồ Ly** | Sát Thủ PT | 1400 +160 | 53 +2.8 | 25 +3.6 | 30 +1.6 | 0.68 +2% | 3.5 | 5.0 | Mana 380 +45 |
| **Hayate** | Sát Thủ VL | 1460 +166 | 58 +3.2 | 28 +3.6 | 30 +1.6 | 0.74 +2.8% | 3.7 | 4.0 * | Không dùng mana |
| **Juggernaut** | SP Tank | 1620 +182 | 66 +3.6 | 36 +4.2 | 33 +2.0 | 0.62 +1.5% | 3.4 | 2.5 | Bá Khí 0–3 |

\* **Hayate ra khỏi khung Sát Thủ VL** (tầm 1.3–2.3), vì đánh thường là ném phi tiêu. Bù lại, SMVL ở mức thấp nhất khung và mỗi phi tiêu chỉ gây 40% đòn đánh. Cận chiến thật của Hayate nằm ở Nhất Trảm và chiêu cuối.

---

## 1. IDOL — Thần tượng sân khấu
*Kéo đối thủ vào ánh đèn, Mê Hoặc rồi Phá Mê bằng sát thương chuẩn. Ở Võ Đài, Sân Khấu buff cả đồng đội.*

**Đòn Phép (SP Buff, mỗi đòn, ít):** mỗi đòn đánh là một nốt nhạc gây thêm `10 +2/cấp +15% SMPT` sát thương phép và +4 Náo Nhiệt.

| Ô | Chiêu | Hồi (s) | Náo Nhiệt | Tác dụng |
|---|---|---|---|---|
| NT | **Ánh Đèn & Fan** | — | — | **Náo Nhiệt 0–100:** hồi 6/s, +12 khi chiêu trúng. **Fan:** chiêu trúng tướng +1 Fan (tối đa 20 mỗi trận), mỗi Fan +1% SMPT. Mỗi 300 sát thương nhận vào mất 1 Fan; thua hiệp mất 25% Fan. **Mê Hoặc** (dùng chung với Hồ Ly): mục tiêu không đánh, không dùng chiêu được và tự đi về phía Idol. Đòn đầu tiên trúng sẽ **Phá Mê**: mục tiêu tỉnh lại, đòn đó ×1.25 thành **sát thương chuẩn**. Mê hết tự nhiên thì có **Dư Âm** 0.75s, trong lúc đó đòn đầu tiên vẫn Phá Mê. Sau Mê Hoặc, mục tiêu miễn Mê 4s |
| S1 | **Vũ Đạo** | 9/8.5/8/7.5/7 | 20 | Lướt 3 đv rồi nổ 2 vòng. **Vòng trong** (2 đv): 70/105/140/175/210 +60% SMPT, **đẩy 1.5 đv**, chậm 35% trong 1s. **Vòng ngoài** (3.6 đv): không sát thương, **Quyến Rũ 0.5s** (Mê Hoặc ngắn). Xong thì bật về chỗ cũ |
| S2 | **Tâm Điểm** | 10/9.5/9/8.5/8 | 40 | Spotlight cảnh báo 0.7s tại một điểm trong 7 đv. Ngay khi bấm, **Sóng Tâm Điểm** bay tới trước, Quyến Rũ 0.5s. Sau đó Lazer xuyên vật cản gây 90/135/180/225/270 +75% SMPT. Lazer trúng mục tiêu đang Quyến Rũ thì Phá Mê |
| S3 | **Quyến Rũ** | 14/13/12/11/10 | 30 | Trái Tim bay 8 đv, hơi bám theo mục tiêu: 60/90/120/150/180 +50% SMPT, **Mê Hoặc 1.25/1.4/1.5/1.6/1.75s**. Trượt thì Tim nổ khi bay ngang mục tiêu hoặc chạm tường: 2 đv, 50% sát thương, choáng 0.5s |
| S4 | **Buổi Trình Diễn** | 90/75/60 | 0 | Mở 1 trong 3 **Sân Khấu**, kéo dài 10/12/15s. Máy chọn theo thế trận. 🔥 **Rock:** +20% sát thương, mục tiêu trúng chiêu bị Suy Yếu (−15% giáp/kháng); S3 qua giữa đường tách 3 Tim nhỏ. 💎 **Pop:** +25% tốc chạy, chiêu trúng giảm 0.5s mọi hồi chiêu; S1 lướt 2 lần, bất tử khi lướt. 💜 **Ballad:** mỗi chiêu hồi 3% máu tối đa, địch trong 6 đv chậm 20%; Mê Hoặc +0.75s; S2 thêm câm lặng 0.5s. **Võ Đài:** đồng đội trong 5 đv nhận 50% hiệu ứng Sân Khấu |
| P | **Fan Meeting** | 18 | 0 | 3 Fan cầm lightstick đứng quanh Idol 4s. Mỗi Fan chặn 1 đòn đánh thường hoặc 1 viên đạn chiêu |

| Cấp | Nhánh 1 | Nhánh 2 | Nhánh 3 |
|---|---|---|---|
| **3** | **Show Chạy Sô:** S1, S2 hồi nhanh hơn 1s | **Hit Mới:** đánh thường thứ 3 liên tiếp bắn Sóng Âm xuyên 6 đv, 100% Đòn Phép | **Trái Tim Pha Lê:** Mê Hoặc +0.4s |
| **6** | **Concert Bùng Nổ:** dùng đủ S1, S2, S3 trong 4s thì nổ **ENCORE**: sóng 4 đv, 120 +60% SMPT, đẩy 2 đv | **Idol Hai Mặt:** chiêu phụ đổi thành Moonwalk (lùi 3 đv, để lại ảo ảnh hút 1 chiêu) | **Đồng Ca:** đồng đội đánh trúng mục tiêu đang Mê thì cũng Phá Mê được |
| **9** | **Siêu Sao:** Phá Mê ×1.6 (thay vì ×1.25) | **Dư Âm Kéo Dài:** Dư Âm 1.5s | **Hào Quang:** S2 bắn thêm 2 tia chéo từ ngoài sân, mỗi tia 40% |
| **12** | **Scandal:** chiêu cuối thêm **Họp Báo**: 3s Mê Hoặc **không vỡ**, Phá Mê cộng dồn rồi nổ một lần ×2 lúc hết | **World Tour:** trong chiêu cuối, mỗi 4s đổi sang Sân Khấu kế tiếp, mang theo cả ba | **Fan Cuồng:** từ 15 Fan trở lên, Fan Meeting thành 3 lính chạy theo đánh (mỗi đòn 20 +15% SMPT) |

**Hoạt ảnh**
| Chiêu | Lấy đà | Tung | Trúng | Thu chiêu |
|---|---|---|---|---|
| Đánh thường | Xoay micro | Nốt nhạc hồng bay vòng cung | Nốt vỡ thành ngôi sao nhỏ | Nháy mắt |
| S1 | 0.1s, chân nhón | Lướt kèm vệt kim tuyến, đập sàn hai vòng sáng | Vòng ngoài có tim hồng lơ lửng trên đầu mục tiêu | Bật về, xoay váy |
| S2 | Chỉ tay lên trời | Đèn spotlight hình nón rọi xuống, rồi cột lazer trắng hồng | Màn hình chớp nhẹ, chữ "♡" in trên sàn | Thổi micro |
| S3 | Hai tay tạo hình tim | Trái tim to bay lượn nhẹ | Mục tiêu có mắt hình tim, bước đều về phía Idol | Hôn gió |
| S4 | 0.6s, sân tối, đèn sân khấu bật | Sân đổi màu theo Sân Khấu: đỏ lửa / xanh pha lê / tím trăng | Loa và pháo giấy rơi | Cúi chào |
| P | Vẫy tay | 3 fan chibi giơ lightstick | Lightstick gãy khi đỡ đòn | Fan tan thành kim tuyến |

**🔧 Lấy từ xe nào:**

| Chiêu | Nguồn |
|---|---|
| NT | Xe **Idol** (`idol`): Náo Nhiệt, Fan, Mê Hoặc + Phá Mê + Dư Âm. Dùng chung với Hồ Ly |
| S1 Vũ Đạo, S2 Tâm Điểm, S3 Quyến Rũ | Xe **Idol**: ba Phong Cách, giữ nguyên combo "sóng mê tới trước rồi Lazer Phá Mê" |
| S4 Buổi Trình Diễn | Xe **Idol**: 3 Sân Khấu Rock / Pop / Ballad và phần cường hóa của chúng |
| P Fan Meeting | Xe **Idol** Evo 4A (World Tour) |
| Nhánh 12 Scandal / World Tour | Xe **Idol** Evo 4B / 4A |
| Đồng Ca, Fan Cuồng, buff đồng đội ở Võ Đài | **Chế mới** cho chế độ 2v2 |

**Dáng thắng:** cúi chào, pháo giấy bắn. **Lệnh riêng:** 🎤 "Lên sân khấu!" (tung chiêu cuối ngay, đổi Sân Khấu theo lệnh HLV).

---

## 2. HOA ẢNH — Vũ công cánh hoa
*Ba điệu múa nối tiếp Khai → Phá → Thiên. Cánh hoa rải khắp sân, bay đi rồi trôi về cắt mục tiêu hai lần.*

**Đòn Phép (Đấu Sĩ PT, mỗi đòn, vừa):** mỗi đòn đánh gây thêm `18 +3/cấp +30% SMPT` sát thương phép. Cứ 3 đòn thì đặt 1 cánh hoa xuống sân.

| Ô | Chiêu | Hồi (s) | Thanh Hoa | Tác dụng |
|---|---|---|---|---|
| NT | **Thanh Hoa & Bách Hoa** | — | — | **Thanh Hoa 0–100:** hồi 25/s khi 0.5s không múa. Tiêu **tổng 75 Hoa** thì điệu múa kế tiếp là **Bách Hoa Nở Rộ**: cánh hoa ánh kim, +40% sát thương, xuyên tường, không bị chặn hay phá. Điệu Bách Hoa không tính vào bộ đếm. **Cánh hoa trên sân:** tối đa 12. Mỗi cánh nằm 3s rồi trôi về Hoa Ảnh, gây sát thương trên đường về và hoàn 5 Hoa. Đối thủ bước lên cánh hoa thì cánh vỡ |
| S1 | **Khai Vũ** | 3 | 10 | 3 cánh hoa bay thẳng 7 đv rồi nằm lại. Mỗi cánh gây 35/50/65/80/95 +25% SMPT **mỗi lượt** (lượt bay ra và lượt trôi về) |
| S2 | **Phá Vũ** | 9/8.5/8/7.5/7 | 25 | Lướt xuyên 6 đv rồi lướt về. 1s sau, mọi mục tiêu bị xuyên chịu **5 nhát chém**, mỗi nhát 20/30/40/50/60 +15% SMPT |
| S3 | **Thiên Vũ** | 16/15/14/13/12 | 50 | Biến mất (không thể bị chọn) tối đa 2.5s, lái **Vòng Cảnh Báo** 3 đv: hút nhẹ, chậm 30%. Đáp xuống: vòng khóa đỏ 0.5s rồi giáng 120/170/220/270/320 +80% SMPT, **choáng 1s**, **đẩy 1 đv** ra mép vòng |
| S4 | **Bách Hoa Thần Vũ** | 100/85/70 | 0 | 8s mọi điệu múa không tốn Hoa và đều là Bách Hoa. Hết giờ: **bão 24 cánh hoa** xoáy quanh 4 đv trong 2s, hút về tâm, mỗi cánh 30/45/60 +15% SMPT |
| P | **Bóng Hoa Trong Kính** | 8 | 0 | Chém **trăng khuyết** 3 đv trước mặt: 150% đòn đánh + 100% Đòn Phép. Để lại **Mảnh Gương** 4s, chặn 1 viên đạn. Đồng thời gọi mọi cánh hoa trên sân về ngay; mỗi cánh trúng tướng hồi 1% máu tối đa |

| Cấp | Nhánh 1 | Nhánh 2 | Nhánh 3 |
|---|---|---|---|
| **3** | **Hoa Gai:** cánh hoa trúng thì chậm 15% (cộng dồn 3 lần) | **Bước Nhẹ:** +10% tốc chạy khi Hoa ≥ 50 | **Sương Sớm:** hồi Hoa nhanh hơn 30% |
| **6** | **Phá Vũ Song Hành:** S2 để lại ảo ảnh múa lặp lại 50% sát thương | **Cánh Hoa Bám:** cánh hoa nằm trên tướng thay vì trên sân, trôi về từ người đó | **Thiên Vũ Kép:** S3 đáp xuống 2 lần (lần sau 60%) |
| **9** | **Vũ Điệu Liên Hoàn:** đủ Khai → Phá → Thiên trong 6s thì giảm 6s hồi chiêu cuối | **Hút Hồn Hoa:** cánh hoa trôi về hút máu phép 12% | **Vòng Cấm:** Vòng Cảnh Báo hút mạnh gấp đôi, đập tường thì choáng thêm 0.5s |
| **12** | **Hoa Trong Kính:** S1 đi theo vòng đời hoa, mỗi lần dùng đổi dạng kế tiếp: **Mầm** (cánh bay nhanh ×1.5) → **Nụ** (nổ lan 1.5 đv khi chạm) → **Nở** (tới cuối đường bung 5 cánh) → **Tàn** (cánh chập chờn, ẩn hiện nên khó né) → **Bóng Hoa** (chiêu phụ hồi ngay) | **Mưa Hoa Vô Tận:** tối đa 20 cánh, cánh nằm 2s thay vì 3s | **Bế Mạc:** bão hoa của chiêu cuối hất tung 1s và kéo dài 3.5s |

**Hoạt ảnh**
| Chiêu | Lấy đà | Tung | Trúng | Thu chiêu |
|---|---|---|---|---|
| Đánh thường | Xoay một vòng nhẹ | Chém cánh tay, rơi vệt hoa | Một cánh hoa cắm xuống sàn | Dáng ballet |
| S1 | 0.1s, hai tay mở | 3 cánh hoa xoay tròn bay thẳng | Vết cắt hồng mảnh | Cánh hoa nằm lấp lánh |
| S2 | Hạ thấp người | Người thành vệt lụa hồng xuyên qua mục tiêu | 1s sau, 5 vệt chém sáng cùng lúc | Đáp chân, váy xòe |
| S3 | Tan thành cánh hoa | Vòng hoa đỏ lượn trên sàn | Giáng xuống thành đóa sen nở | Tà áo rơi chậm |
| S4 | 0.5s, hoa nở khắp người | Cánh hoa ánh kim | Bão hoa cuộn lên trời | Cúi chào, cánh hoa rơi |

**🔧 Lấy từ xe nào** (kết hợp **Hoa Ảnh** + **Kính Hoa Thủy Nguyệt**):

| Chiêu | Nguồn |
|---|---|
| NT, S1 Khai, S2 Phá, S3 Thiên | Xe **Hoa Ảnh** (`flower_shadow`): Thanh Hoa, ba vũ điệu, Bách Hoa Nở Rộ, cánh hoa nằm sân rồi trôi về, xe đè vỡ cánh |
| P Bóng Hoa Trong Kính | Xe **Kính Hoa Thủy Nguyệt** (`kinh_hoa`): nhát chém trăng khuyết ×2 và Mảnh Gương chặn đạn |
| Nhánh 12 Hoa Trong Kính | Xe **Kính Hoa**: vòng đời Mầm → Nụ → Nở → Tàn → Bóng Hoa, ghép vào S1 |
| S4 Bách Hoa Thần Vũ | **Chế mới**: Bách Hoa liên tục, kết bằng bão hoa |

**Dáng thắng:** xoay người, cánh hoa rơi như mưa. **Lệnh riêng:** 💃 "Khiêu vũ nào!" (xả ngay chuỗi Khai → Phá → Thiên).

---

## 3. HỒ LY — Hồ tiên lửa ma *(Sát Thủ PT)*
*Lửa lam-tím quây quanh người. Tích Mê Hồn tới 100% thì kéo đối thủ đi theo mình rồi Phá Mê. Hóa cáo để lao vào.*

**Đòn Phép (Sát Thủ PT, mỗi đòn ít, đòn đúng lúc rất đau):**
- Mỗi đòn: `8 +1/cấp +10% SMPT` và +10% Mê Hồn.
- Đòn đầu tiên sau Phi Hồ: `60 +40% SMPT`.

| Ô | Chiêu | Hồi (s) | Mana | Tác dụng |
|---|---|---|---|---|
| NT1 | **Lửa Hồ Ly** | — | — | Lửa lam-tím bay quanh người, tối đa 9 ngọn. Mỗi 6s có thêm 3 ngọn; đầu hiệp sẵn 3 ngọn. Mỗi ngọn +2% tốc chạy (tối đa +18%). Mỗi 3s, 3 ngọn cũ nhất lao vào kẻ địch gần nhất trong 6 đv: mỗi ngọn `25 +5/cấp +12% SMPT`, +15% Mê Hồn và **đốt** (3 tầng, mỗi tầng `5 +1/cấp` mỗi giây, không tự hạ gục) |
| NT2 | **Mê Hồn & Hút Hồn** | — | — | Chiêu và lửa trúng thì tích **Mê Hồn** trên đầu đối thủ. 3s không bị đánh thì giảm 5%/s. **Đủ 100%:** **Mê Hồn Dẫn 1.5s** (Mê Hoặc như Idol), Phá Mê ×1.4 sát thương chuẩn, có Dư Âm 0.75s, sau đó miễn Mê Hồn 6s. **Hút Hồn** (chỉ dạng Người): đối thủ đứng trong quạt 30° trước mặt, cách tối đa 6 đv, thì Mê Hồn +10%/s |
| S1 | **Hồ Hỏa Châu** | 5/4.75/4.5/4.25/4 mỗi lượt, giữ 2 lượt | 30 | **Người:** cầu lửa 8 đv, 70/105/140/175/210 +60% SMPT, +20% Mê Hồn. **Cáo:** cầu lửa không bay mà **tích trữ** quanh đuôi; đánh thường kế tiếp hấp thu hết |
| S2 | **Phi Hồ** | 10/9.5/9/8.5/8 | 40 | Lướt 4 đv theo hướng chạy, bất tử 0.3s, gọi thêm 3 ngọn lửa. Mỗi ngọn lửa trúng giảm 1s hồi chiêu này |
| S3 | **Tàn Hồn Dẫn / Hỏa Khiên** | 12/11/10.5/10/9 | 50 | **Người:** sóng rộng 3 đv bay 7 đv, **xuyên tường**: 60/90/120/150/180 +45% SMPT, +35% Mê Hồn, chậm 25%. **Cáo:** **Hỏa Khiên** = 25% máu tối đa + (số lửa đã tạo trong hiệp ÷ 3) × `10 +2/cấp`. Cộng dồn tối đa 2 lần; không nhận đòn thì giảm 0.5%/s. Khiên vỡ thì nổ 2.5 đv (bằng 30% lượng khiên) và Mê Hồn Dẫn của hiệp này dài thêm 50% |
| S4 | **Cửu Vĩ** | 100/85/70 | 100 | **Người — Cửu Vĩ Mê Hồn Trận:** trận đồ 5 đv trong 4s. Kẻ trong trận tích Mê Hồn 30%/s; Mê Hồn Dẫn trong trận kéo dài 2s và Phá Mê ×2. Mở trận có ngay 9 lửa. **Cáo — Cửu Vĩ Thiên Hồ:** hóa cáo khổng lồ 5s: +30% tốc chạy, đánh thường quật đuôi 2.5 đv. Kết thúc bằng cú vồ 6 đv: 250/375/500 +100% SMPT, **đẩy 2 đv** |
| P | **Hóa Cáo** | 4 | 0 | Đổi dạng. **Cáo:** cận chiến (tầm 1.8), +15% tốc chạy, mất Hút Hồn. Đánh thường là **quật đuôi**, hấp thu lửa đang bay quanh người. Hấp thu **3 lửa**: +20% tốc chạy 3s. Hấp thu **6 lửa**: thêm miễn đạn 1s và đuôi dài +1 đv. Hấp thu **9 lửa**: thêm vùng lửa 3 đv trong 3s, +20% sát thương |

| Cấp | Nhánh 1 | Nhánh 2 | Nhánh 3 |
|---|---|---|---|
| **3** | **Cửu Vĩ Sơ Khai:** mỗi đợt thêm 1 ngọn, tối đa 12 | **Hồ Mị:** Hút Hồn rộng 45° | **Thân Pháp Hồ:** Phi Hồ giữ 2 lượt |
| **6** | **Hồ Hỏa Lưu Tinh:** lửa tự sinh mỗi 4s; Phi Hồ để vệt lửa 1.5s đốt đạn bay qua | **Hồ Mị Chi Thuật:** Phá Mê ×1.6 | **Linh Hồ Hộ Thể:** Hỏa Khiên cộng dồn 3 lần |
| **9** | **Hồ Hỏa Cửu U:** Mê Hồn Dẫn 2s, và làm mới Phi Hồ | **Thiên Hồ Trảo:** quật đuôi khi hấp thu 9 lửa thì hất tung 0.5s | **Hồn Tán:** hạ gục khi Mê Hồn Dẫn thì hồi 30% hồi chiêu cuối |
| **12** | **Vĩnh Dạ Hồ Mộng:** Cửu Vĩ Mê Hồn Trận cũng đi theo người, bán kính 4 đv | **Hồ Vương:** Thiên Hồ kéo dài 7s, cú vồ đập tường choáng 1.5s | **Vạn Hồ Triều Bái:** mỗi lần Phá Mê bắn ra 3 lửa ở chỗ mục tiêu |

**Hoạt ảnh**
| Chiêu | Lấy đà | Tung | Trúng | Thu chiêu |
|---|---|---|---|---|
| Đánh thường | Phẩy quạt | Cầu lửa lam nhỏ | Khói tím, chữ phù cổ | Che miệng cười |
| NT1 | — | Lửa lơ lửng thành nhiều vòng quanh người; trước khi lao, ngọn lửa đứng yên 0.25s kèm tia ngắm mảnh | Bùng ngọn lửa tím | — |
| S2 | Chân cáo hiện dưới váy | Lướt kèm 9 đuôi mờ | — | Đáp như mèo |
| S3 Người | Quạt giơ cao | Sóng lửa ma xuyên tường | Mục tiêu bị dây hồn tím nối về Hồ Ly | Gấp quạt |
| P Cáo | Bùng lửa | Hóa cáo 9 đuôi lam-tím | Đuôi phồng to theo số lửa hút | Lắc đầu |
| S4 Người | 0.6s, trận đồ bát quái tím | Mọi ngọn lửa xoay thành vòng | Mắt mục tiêu có vòng xoắn | Hồ Ly ngồi trên đuôi |
| S4 Cáo | Gầm, lửa cuộn | Cáo khổng lồ cao 3 đv | Cú vồ để dấu móng cháy | Thu nhỏ, phủi tay |

**🔧 Lấy từ xe nào:**

| Chiêu | Nguồn |
|---|---|
| NT1 Lửa Hồ Ly | Xe **Hồ Ly** (`ho_ly`): lửa cộng dồn, đợt 3s, tia ngắm, đốt Hồ Hỏa |
| NT2 Mê Hồn, Hút Hồn | Xe **Hồ Ly**: Mê Hồn Dẫn, Phá Mê, Dư Âm; dùng chung luật Mê Hoặc với Idol |
| S1, S2, S3, P | Xe **Hồ Ly**: Hồ Hỏa Châu, Phi Hồ, Tàn Hồn Dẫn, Hỏa Khiên, dạng Cáo hấp thu lửa 3/6/9 |
| S4 hai dạng | Xe **Hồ Ly** Evo 4: Cửu Vĩ Mê Hồn Trận / Cửu Vĩ Thiên Hồ |
| Nhánh 6, 9 | Xe **Hồ Ly** Evo 1, 2, Full Evo |

**Dáng thắng:** ngồi vắt chân trên đuôi cáo, phe phẩy quạt. **Lệnh riêng:** 🦊 "Hóa cáo!" (đổi dạng và lao vào ngay).

---

## 4. HAYATE — "Rút Kiếm Ra!" *(Sát Thủ VL)*
*Ném phi tiêu từ xa. Khi đối thủ xả đòn thì rút kiếm: chém đôi đạn, phản đòn cận chiến, gặp tia thì ném bom khói.*

> Tên gợi ý: **Hayate** (gió lốc). Nhân vật riêng của game, kiểu cyber-ninja khăn choàng lục neon và giáp bạc, không chép tạo hình của game nào.

| Ô | Chiêu | Hồi (s) | Tác dụng |
|---|---|---|---|
| NT | **Phi Tiêu Liên Hoàn** | — | Đánh thường ném **chuỗi 3 phi tiêu** cách nhau 0.08s, tầm 4. Mỗi chiếc gây 40% đòn đánh (tổng 120%) và mỗi chiếc tính đòn trúng riêng (Đòn Phép, hút máu tính 1 lần). Trúng cả 3: đòn kế +20 +10% SMVL |
| S1 | **Ảnh Phi Tiêu** | 6/5.5/5/4.5/4 | Quạt 5 phi tiêu 40°, bay 6 đv: mỗi chiếc 30/45/60/75/90 +35% SMVL (từ chiếc thứ hai chỉ 50%). Trúng ≥ 3 chiếc thì chậm 30% trong 1s |
| S2 | **Rút Kiếm — Tập Trung** | 14/13/12/11/10 | Rút kiếm, vào **Tập Trung 2s**, +25% tốc chạy, vẫn di chuyển được. **Đạn hoặc chiêu bay tới:** chém đôi, chỉ nhận 25%, Tập Trung làm mới về đủ 2s. **Cận chiến:** phản nguyên đòn về kẻ đánh, Hayate nhận 50%, Tập Trung làm mới. **Tia / laser / vùng từ trời:** ném **bom khói**, dịch chuyển ngang 3 đv né hẳn, rồi thoát Tập Trung. **Đánh thường trong Tập Trung:** thoát ra và **Nhất Trảm**, lao 5 đv: 120/170/220/270/320 +100% SMVL. Hồi chiêu tính từ lúc Tập Trung kết thúc |
| S3 | **Thế Thân Thuật** | 15/14/13/12/11 | Lùi 3 đv, tàng hình 1s. Để lại **khúc gỗ** hút đòn hoặc chiêu đầu tiên nhắm vào Hayate trong 1.5s, rồi nổ 2 đv: 50/80/110/140/170 +40% SMVL |
| S4 | **Nhất Kiếm** | 100/85/70 | Rút thanh katana thật: 6s **luôn Tập Trung**. **Đạn:** gửi trả viên đạn về người bắn với ×3 sát thương. **Cận chiến:** đối thủ **choáng 0.5s**, Hayate lướt qua với hàng trăm nhát chém (tổng 150/225/300 +80% SMVL). **Tia:** phản tia về người bắn, và nhát chém kế +50%. **Đánh thường:** kiếm khí xuyên 6 đv, 80/120/160 +60% SMVL. Kết thúc bằng **Diệt Long Trảm**: nhảy lên, 2 rồng năng lượng lao 8 đv, mỗi rồng 250/375/500 +120% SMVL, **đẩy 2.5 đv** |
| P | **Chấp Đạo** | 14 | 4s đánh thường thành **chém rộng** 2 đv trước mặt (125% đòn đánh), mỗi nhát tốn 1 lượt. Nhát **thứ 3** là chém nhanh ×2.4 |

| Cấp | Nhánh 1 | Nhánh 2 | Nhánh 3 |
|---|---|---|---|
| **3** | **Ảnh Bộ:** Tập Trung 4s, chém đạn chỉ nhận 10%, đánh thường thành chuỗi 4 phi tiêu | **Thủ Lý Kiếm:** phản cận chiến chỉ nhận 25% | **Độc Tiêu:** phi tiêu thứ 3 gây chảy máu 2s |
| **6** | **Tâm Kiếm:** mỗi viên chém đôi giảm 0.5s hồi S2. Nhất Trảm xuyên qua mục tiêu ra sau lưng | **Khói Mù:** bom khói làm mù kẻ bắn tia 1s | **Song Thế Thân:** S3 để lại 2 khúc gỗ |
| **9** | **Tật Phong Trảm:** Nhất Trảm làm mục tiêu còn dưới 30% máu thì hồi ngay S2 | **Phi Tiêu Nảy:** phi tiêu thứ 3 bay xiên và nảy tường 1 lần | **Ảnh Sát:** ra khỏi tàng hình thì đòn kế chí mạng |
| **12** | **Chấp Đạo Bất Cương:** chiêu phụ hồi 8s; dùng lại khi đang Chấp Đạo thì chém ra kiếm khí. Lần thứ 3 là S thì chém 3 lần: 2 kiếm khí nhỏ và 1 kiếm khí lớn | **Ảnh Phân Thân:** chiêu cuối thành **Bách Ảnh Phi Tiêu**: 6s có 2 phân thân cùng ném, đánh thường thành quạt phi tiêu. Kết thúc bằng phi tiêu khổng lồ xoay cắt qua đường thẳng 10 đv | **Vô Niệm:** Tập Trung miễn 100% sát thương từ đạn |

**Hoạt ảnh**
| Chiêu | Lấy đà | Tung | Trúng | Thu chiêu |
|---|---|---|---|---|
| Đánh thường | Vung cổ tay | 3 phi tiêu xoay lục neon nối đuôi | 3 tia lửa nhỏ | Khăn choàng bay |
| S2 | Tay đặt chuôi, cúi người 0.1s | Lưỡi kiếm lóe; đạn tới bị chém đôi, hai nửa bay lệch | Bom khói: đám khói xám, Hayate hiện ra cạnh đó | Nhất Trảm: vệt chém lục dày, khựng mạnh |
| S3 | Ném xuống đất | Khói bung, khúc gỗ cắm chữ "身" | Gỗ vỡ vụn | — |
| S4 | 0.5s, rút katana chậm, lưỡi rực lục | Đạn dội ngược; cận chiến: hàng trăm vệt chém | 2 rồng lục neon uốn lượn lao tới | Tra kiếm "cạch", mục tiêu khựng rồi nổ vết chém |

**🔧 Lấy từ xe nào** (kết hợp **Rút Kiếm Ra!** + **Kiếm Vũ**):

| Chiêu | Nguồn |
|---|---|
| NT Phi Tiêu Liên Hoàn | Xe **Rút Kiếm Ra!** (`ninja`): chuỗi 3 phi tiêu |
| S2 Rút Kiếm — Tập Trung | Xe **Rút Kiếm Ra!**: Tập Trung 2s (Evo 4s), chém đôi đạn, phản cận chiến, bom khói né tia, Nhất Trảm. Ý tưởng "đứng vững rồi phản đạn" gốc từ xe **Kiếm Vũ** (`kiem_vu`) |
| S1 Ảnh Phi Tiêu | **Chế mới** từ phi tiêu của ninja, để Hayate có chiêu chủ động tầm xa |
| S3 Thế Thân Thuật | Xe **Rút Kiếm Ra!** Evo 4B |
| S4 Nhất Kiếm + Diệt Long Trảm | Xe **Rút Kiếm Ra!** Nộ Evo 4A |
| P Chấp Đạo, Nhánh 12 Chấp Đạo Bất Cương | Xe **Rút Kiếm Ra!** Evo 4A |
| Nhánh 12 Ảnh Phân Thân | Xe **Rút Kiếm Ra!** Evo 4B (Bách Ảnh Phi Tiêu) |
| Nhánh 3 Ảnh Bộ, 6 Tâm Kiếm, 9 Tật Phong Trảm | Xe **Rút Kiếm Ra!** Evo 1, 2, 3 |

**Dáng thắng:** tra kiếm vào vỏ, quay lưng, khăn choàng tung bay. **Lệnh riêng:** 🗡 "Rút kiếm ra!" (vào Tập Trung ngay khi đối thủ tụ chiêu).

**Ghi chú cho máy đánh:**
- Rút kiếm khi đạn của đối thủ còn 0.3–1s nữa mới tới.
- Không rút trước tướng hệ tia (Dr. Vector, Tesla…). Với các tướng đó thì giữ S2 để bom khói né chiêu lớn.

---

## 5. JUGGERNAUT — Kẻ phá xiềng *(SP Tank)*
*Không gì giữ được nó. Mỗi lần bị khống chế, nó lại mạnh hơn. Là đáp án cho tướng sống bằng đẩy và đập tường.*

| Ô | Chiêu | Hồi (s) | Mana | Tác dụng |
|---|---|---|---|---|
| NT | **Bá Thể** | 8 | — | Mỗi 8s **miễn nhiễm hoàn toàn 1 khống chế**: choáng, chậm, trói, kéo, hất tung, **cả bị đẩy**. Hấp thụ được thì hiện chữ **MIỄN NHIỄM!**, hồi 4% máu tối đa, +20% tốc chạy 1.5s, +1 **Bá Khí** (tối đa 3). Kháng Đẩy gốc 20%. **Đòn Bá Khí:** có Bá Khí thì đánh thường tiêu 1 Bá Khí, thêm `30 +4/cấp` **sát thương chuẩn** xuyên khiên |
| S1 | **Xích Hành Hình** | 10/9.5/9/8.5/8 | 50 | Cảnh báo đường đỏ 0.3s, rồi phóng xích 6 đv, **nảy tường 1 lần**: 80/120/160/200/240 +70% SMVL. **Trúng tướng:** lôi mục tiêu ngược theo đường xích về phía mình; mỗi tường hoặc cột bị lôi đập qua +40 +8/cấp sát thương. **Trúng tường mà không trúng ai:** **Đu Dây Đột Kích**, lao theo xích húc mọi thứ trên đường, nổ 2 đv |
| S2 | **Giáp Phản Chấn** | 12/11/10/9.5/9 | 60 | 1.5s giảm 40% sát thương nhận. Bị dính khống chế hoặc sát thương theo thời gian trong lúc này: gạt bỏ ngay và phóng **Sóng Phản Chấn** 3 đv: 60/90/120/150/180 +6% máu tối đa, **đẩy 2 đv** (mỗi lần kích tối đa 1 sóng/2s) |
| S3 | **Húc Thép** | 14/13/12/11/10 | 60 | Lao 4 đv, cuốn theo mục tiêu đầu tiên: 70/105/140/175/210 +60% SMVL, **đẩy 2.5 đv**. **Khi lao chỉ nhận 65% sát thương.** Đập tường thì choáng thêm 0.5s |
| S4 | **Bá Thể Giáng Lâm** | 100/85/70 | 100 | Hóa khổng lồ 4/5/6s: **miễn mọi khống chế**, nhận ít hơn 40/50/60% sát thương, Bá Khí luôn đầy, đánh thường hất 1 đv. Đối thủ dưới 15/18/20% máu bị đòn Bá Khí **Phá Xiềng** (hạ gục ngay) |
| P | **Gầm Uy** | 16 | 0 | Gầm 4 đv: **ngắt chiêu đang tụ / đang cảnh báo** của đối thủ, hất bay đạn trong vùng, câm lặng 0.5s |

| Cấp | Nhánh 1 | Nhánh 2 | Nhánh 3 |
|---|---|---|---|
| **3** | **Xích Nặng:** S1 chậm 30% 1s | **Da Thép:** +8% máu tối đa | **Bá Khí Bùng:** Bá Thể hồi 6s |
| **6** | **Bá Khí Chồng Chất:** tối đa 5 Bá Khí; từ 3 Bá Khí, đòn Bá Khí xuyên khiên và xuyên tường | **Phản Chấn Dây Chuyền:** Sóng Phản Chấn đập tường choáng 1s | **Xích Nảy:** S1 nảy tường tối đa 3 lần, mỗi lần nảy xích bay nhanh hơn |
| **9** | **Không Lùi Bước:** Kháng Đẩy 50%, đứng mép vực thì không bao giờ bị đẩy ra | **Bất Khuất:** dưới 30% máu thì Giáp Phản Chấn tự bật (1 lần mỗi hiệp) | **Gầm Uy Sư Tử:** Gầm Uy rộng 6 đv, câm lặng 1s |
| **12** | **Xe Ủi:** S3 thành Cần Lái Thủy Lực, húc kéo dài 1.5s, bẻ lái theo mục tiêu; húc mục tiêu dưới 20% máu là hạ gục | **Phá Xiềng Tuyệt Đối:** ngưỡng hạ gục của chiêu cuối +5%. Hạ gục được thì hồi 50% máu | **Thép Không Gỉ:** Bá Thể giữ 2 lượt; S3 kết thúc bằng cú dậm, nứt sàn 4.5 đv, hất tung 0.75s |

**Hoạt ảnh**
| Chiêu | Lấy đà | Tung | Trúng | Thu chiêu |
|---|---|---|---|---|
| Đánh thường | Vung cánh tay xích | Đấm xích | Bá Khí: tia vàng đỏ nổ to gấp 1.5 | Kéo xích về |
| NT | — | Xích quanh người đứt tung, chữ "MIỄN NHIỄM!" vàng | Một mắt xích vàng sáng lên = 1 Bá Khí | — |
| S1 | 0.15s, quay xích | Xích thẳng như mũi tên | Móc kêu "cạch", kéo căng | Đáp mạnh, bụi |
| S2 | Bắt chéo tay | Giáp bùng vân đồng | Sóng vòng tròn màu cam | Hơi nóng bốc |
| S3 | Cúi thấp, chân cào đất | Lao như xe lửa, sàn rạn | Đập tường: tường vỡ vụn | Đứng thở phì |
| S4 | 0.6s, gồng, xích quanh người đứt hết | Cao gấp đôi, mắt rực vàng | Đòn Phá Xiềng: mục tiêu bị xích vàng trói rồi vỡ tan | Thu nhỏ, phủi vai |
| P | Ngửa cổ | Vòng sóng âm đỏ | Đạn trong vùng bật ngược | — |

**🔧 Lấy từ xe nào** (kết hợp **Juggernaut** + **Móc Thép** + **Xe TANK**):

| Chiêu | Nguồn |
|---|---|
| NT Bá Thể, đòn Bá Khí | Xe **Juggernaut** (`juggernaut`): miễn khống chế, MIỄN NHIỄM!, Bá Khí, Đạn Bá Khí sát thương chuẩn |
| S2 Giáp Phản Chấn | Xe **Juggernaut**: giảm 40%, gạt hiệu ứng xấu và phóng Sóng Phản Chấn |
| S4 Bá Thể Giáng Lâm, P Gầm Uy | Xe **Juggernaut** Evo 4: Gầm Uy ngắt tụ lực / cảnh báo, hóa khổng lồ, Phá Xiềng hạ gục ≤20% |
| Nhánh 6 Bá Khí Chồng Chất | Xe **Juggernaut** Evo 3 |
| S1 Xích Hành Hình, Nhánh 6 Xích Nảy | Xe **Móc Thép** (`steel_hook`): đường cảnh báo đỏ, xích nảy tường, Lôi Xích Hành Hình kéo địch đập vật, Đu Dây Đột Kích |
| S3 Húc Thép, Nhánh 12 Xe Ủi | Xe **TANK** (`tank`): lao húc, nhận 65% sát thương khi lao, Cần Lái Thủy Lực, XE ỦI hạ gục ≤20% |

**Dáng thắng:** giật đứt xích trên cổ tay, giơ nắm đấm lên trời. **Lệnh riêng:** ⛓ "Phá xiềng!" (dùng ngay Bá Thể Giáng Lâm khi đối thủ đang tụ chiêu khống chế).

---

## 6. Gợi ý khi đưa vào game

**Phép bổ trợ và trang bị máy nên mang:**

| Tướng | Phép bổ trợ | Trang bị kích hoạt |
|---|---|---|
| Idol | Thanh Tẩy *(để không bị khống chế trước khi kịp mê)* | Thiên về tăng tốc chiêu và SMPT |
| Hoa Ảnh | Tốc Biến | Hút máu phép |
| Hồ Ly | Tốc Biến | Xuyên phép |
| Hayate | Thanh Tẩy *(khống chế cứng là điểm yếu)* | Món phá khiên |
| Juggernaut | Hồi Máu | Không cần Neo Trọng Lực, vì Bá Thể đã chống đẩy |

**Lưu ý chung:**
- **Mê Hoặc dùng chung** giữa Idol và Hồ Ly: một trạng thái, cùng luật Phá Mê và Dư Âm. Nên làm thành hiệu ứng chung, đặt bên cạnh khống chế trong `sim.js`.
- Cả hai cần được khai trong `naodoi.js` (`AN1`/`AN2`) để bộ não đội biết đây là khống chế.
- **Bá Thể của Juggernaut** phải bỏ qua cả luật Trụ Vững và rớt đài, nhưng chỉ cho 1 lần mỗi 8s. Nếu không, tướng này sẽ phá vỡ bản sắc đẩy tường của game.
- **Hayate:** cần gắn nhãn cho từng chiêu của tướng khác là *đạn bay*, *cận chiến* hay *tia/vùng từ trời*, để Tập Trung biết phản ứng thế nào. Chạy `kc_an.py` để rà các chiêu chưa có nhãn.
- **Thứ tự làm nên theo** (dễ trước, khó sau): Juggernaut → Hoa Ảnh → Hồ Ly → Idol → Hayate.
