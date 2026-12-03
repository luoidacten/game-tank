# Ý tưởng body (CHƯA LÀM — chờ người dùng duyệt)

## A. Ảnh Kiếm — Đối Đầu / Cơ Động (bản 2 — ĐÃ LÀM: js/characters/anh_kiem/)
Xe nhanh, HP thấp (~3.5), băng 3 viên. Mỗi phát bắn có **độ trễ rút kiếm 0.25s** (bấm -> 0.25s sau đạn mới ra).
- **Đoạt Kiếm (1 lớp, hồi 5s):** cùng trục với địch, bạn bấm bắn TRƯỚC; trong 0.25s rút kiếm đó địch cũng bắn
  -> phát bắn của địch bị HUỶ, địch Câm Lặng 0.25s, đạn của bạn ra ngay (bay nhanh hơn). Tốn 1 lớp.
  Hồi lớp NGAY LẬP TỨC khi bạn bắn trúng địch hoặc khi bạn nhận lá chắn.
- **Đoạt Nhịp (sửa):** đạn trúng -> địch bị Trói (không di chuyển được) trong thời gian ngắn; địch đang Câm Lặng nhận thêm sát thương (1s).
- **Lướt Ảnh:** đổi hướng nhanh -> lướt ~60px, 0.2s xuyên đạn, hồi 2.5s. Sau khi lướt: tăng tốc bắn + tốc độ bay của đạn.
- **Né Sát:** đạn sượt qua lúc lướt -> hồi 1 viên.
- Evo 1: lướt xa hơn, hồi 1.8s, viên kế sau lướt xuyên giáp.
- Evo 2 (sửa): Câm Lặng dài hơn; khi địch bị Câm Lặng bạn tăng sát thương; địch Câm Lặng bị chặn dùng Skill.
- Evo 3 (đề xuất) **Đoạt Đạn:** Đoạt Kiếm thành công -> CƯỚP phát bắn của địch: viên kế tiếp của bạn bắn ngược lại chính viên đó (giữ hiệu ứng đạn địch). Tích tối đa 2 lớp Đoạt Kiếm.
- Evo 4 (đề xuất) Skill **Tĩnh Tâm (CD 12s):** tra kiếm vào vỏ 1s (đứng yên, phát sáng). Mọi đòn địch nhắm vào bạn trong lúc này bị chém tan; hết 1s -> NHẤT THIỂM: lướt tức thời tới trục X của địch và chém 1 nhát (dame theo số đòn đã chém tan) + Câm Lặng.
- Nộ **THIÊN ẢNH TRẢM** (đề xuất hình ảnh): màn hình hoá mực đen-trắng, thời gian chậm lại; 7 bóng kiếm lướt chéo qua làn địch thành hình ngôi sao, để lại vệt mực đỏ; khựng 0.5s im lặng -> tra kiếm "cạch" -> mọi vệt chém nổ cùng lúc (sát thương + Câm Lặng). Địch ≤ 20% -> kết liễu "NHẤT THIỂM" (cắt đôi xe, chữ thư pháp).
- Tổ hợp gợi ý: 1+3 Đoạt Kiếm cũng kích hoạt khi đang lướt; 2+4 Tĩnh Tâm Câm Lặng 2s; 3+4 đạn cướp được nhân đôi; 1+2+3+4 Thiên Ảnh Trảm 9 nhát.

## B. Hoàng Kim — Đối Đầu (trúng đích -> đòn sau thêm giáo)
Bắn giáo vàng. Mỗi đòn trúng -> đòn tiếp theo +1 mũi (1 -> tối đa 5, xoè quạt hẹp). Mỗi mũi ~0.35 dame (đủ 5 mũi ≈ 1.75). Trượt hết -> về 1 mũi.
- **Kim Thương Tích Luỹ:** số mũi hiện trên xe, vàng sáng dần; đạt 5 -> tung Thánh Giáo (giáo lớn xuyên tường) rồi về 1.
- Evo 1: tối đa 7 mũi, giáo xuyên vật triệu hồi.
- Evo 2: trượt chỉ mất 1 mũi; đòn trúng đủ mũi +1 xu.
- Evo 3: giáo trượt cắm xuống sân thành bẫy vàng 3s (làm chậm).
- Evo 4 Skill Kim Thuẫn: khiên vàng 1.5s, đạn chặn được -> +mũi giáo. Nộ VẠN GIÁO QUY TÔNG: mưa giáo phủ làn địch + Thánh Giáo kết liễu.
