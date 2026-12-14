// ==========================================
// Dữ liệu Tiến hoá (Evo) của từng nhân vật
// Đã cân bằng kinh tế: Phân tầng Đầu Game / Giữa Game / Cuối Game & Phá Game ($60 -> $480)
// ==========================================

// --- EVOLUTIONS ---
const EVOLUTIONS = {
    basic: [
        { id: 'evo_basic_1', name: 'Công Thủ Toàn Diện', desc: 'HP +2, Dame ×1.25 (bản MAIN: có sẵn từ đầu trận)', cost: 60, type: 'evo' },
        { id: 'evo_basic_2', name: 'Bản Lĩnh', desc: '+2 đạn, nạp đạn nhanh hơn 15%. (Bản MAIN 8%/trận: có sẵn và thay bằng HỒI ỨC — lần đầu trong trận bị hạ gục -> hồi sinh 100% máu, Thức Tỉnh MAIN vĩnh viễn: x2 Max HP, +1 Dame, 10 đạn, bất tử 3s)', cost: 140, type: 'evo' }
    ],
    money_tank: [
        { id: 'evo_money_atk', name: 'Tiền Tấn Công', desc: 'Mỗi 8s phóng 1 xe tiền trên 1 cột dọc ngẫu nhiên quanh địch, lao thẳng từ làn bạn sang (có CẢNH BÁO đường chạy 2s trước khi lao để né; tông trúng 1.5 dame, chạm tường nổ 1.5 dame, phá xe tiền/thùng trên đường). Phá xe tiền bằng đạn -> bắn chùm đạn vào địch.', cost: 260, type: 'evo' },
        { id: 'evo_money_2', name: 'Sức Mạnh Đồng Tiền', desc: 'Mọi nâng cấp giảm 25%. Mỗi 100$ tiêu (tối đa 2500$, tính từ lúc mua) nhận 1 mốc thưởng vĩnh viễn: HP, Dame, Đạn, Tốc, Khiên. FULL EVO: mọi mặt hàng giảm 50%, thêm xe tiền trên sân, mỗi 5s phóng 3 xe tấn công LẦN LƯỢT (cách nhau 1s, mỗi xe 1 cột ngẫu nhiên, đều cảnh báo 2s, mạnh hơn).', cost: 480, type: 'evo' }
    ],
    tank: [
        { id: 'evo_tank_1', name: 'Không Thể Cản Phá', desc: 'Lao húc x1.5 dame, không bị phản chấn khi tông tường/vật thể, khi lao chỉ nhận 40% sát thương', cost: 170, type: 'evo' },
        { id: 'evo_tank_2', name: 'Tàn Phá!!!', desc: 'Húc nổ 0.5×dame + băng khi còn khiên. Hồi khiên 6s -> 5s, tối đa 1 khiên nội tại. Full Evo 1+2: hồi khiên 4s, +6 HP trước hệ số cân bằng. Cặp 1+2 hồi húc 5s.', cost: 280, type: 'evo' }
    ],
    ice: [
        { id: 'evo_ice_1', name: 'Bão Tuyết', desc: 'Mỗi 3 lần kích hoạt -> Tạo vùng Băng Cực Đại. Hàn Băng: tối đa 10 tầng (−60% tốc chạy & tốc bắn), giữ 6s mới tan (thay vì 4s).', cost: 230, type: 'evo' },
        { id: 'evo_ice_2', name: 'Hàn Băng', desc: 'x1.5 Dame lên kẻ bị chậm, Vùng băng gây dame', cost: 130, type: 'evo' }
    ],
    big_bullet: [
        { id: 'evo_big_1', name: 'To Hơn Nữa', desc: 'Đạn siêu to khổng lồ (gấp đôi: 32px). Full Evo: từ lần nảy thứ 2 đạn hóa Xuyên Thấu (xuyên mọi vật cản, vẫn trúng địch) và vẫn nảy tiếp', cost: 150, type: 'evo' },
        { id: 'evo_big_2', name: 'Bóng Cao Su', desc: 'Đạn nảy tường tối đa 7 lần (Full Evo 9), càng nảy càng to; nảy đủ thì tự nổ khi tới giữa sân. Full Evo: đạn kết thúc/bị phá sẽ nổ thành vòng mảnh đạn 360° (chỉ hại địch)', cost: 290, type: 'evo' }
    ],
    shotgun: [
        { id: 'evo_shot_1', name: 'Mưa Đạn', desc: 'Tỏa 6 viên; ngay sau mỗi phát bắn thêm đợt 2 gồm 3 viên tụm giữa', cost: 220, type: 'evo' },
        { id: 'evo_shot_2', name: 'Đạn Dự Phòng', desc: 'Băng đạn 4 viên', cost: 120, type: 'evo' }
    ],
    overload: [
        { id: 'evo_over_1', name: 'Thanh Năng Lượng Phụ', desc: '+1 thanh phụ, nạp sau khi thanh chính đầy. Đầy -> trữ 2 Đạn Sạc, bắn liền 2 phát.', cost: 160, type: 'evo' },
        { id: 'evo_over_2', name: 'Vụ Nổ EMP', desc: 'Đạn Sạc nổ phát vòng EMP rộng hơn vụ nổ: không gây dame nhưng EMP địch 2s (Câm Lặng + tắt mọi nội tại, tích năng lượng, Skill, Nộ) & đóng băng trụ/drone/robot/bẫy/xe... của địch 2s (đứng im, không bắn, không di chuyển). Trúng EMP vào CHỦ -> TOÀN BỘ vật triệu hồi của chủ cũng bị đóng băng. FULL EVO (Lõi Tứ Quá Tải): +4 thanh phụ (5 thanh nạp đồng thời), vụ nổ & vòng EMP to hơn hẳn.', cost: 300, type: 'evo' }
    ],
    smg: [
        { id: 'evo_smg_1', name: 'Hỏa Lực +++', desc: 'Sấy càng lâu: Dame tăng (tối đa +0.5), Tốc bắn tăng gấp đôi, Đạn bay nhanh. Băng 22 viên, dame gốc ×0.9.', cost: 130, type: 'evo' },
        { id: 'evo_smg_2', name: 'Băng Đạn X', desc: 'Băng 30 viên, nạp băng 1.2s. FULL EVO: nạp 0.8s, 6 viên đầu mỗi băng xuyên thấu.', cost: 240, type: 'evo' }
    ],
    lazer_charge: [
        { id: 'evo_lazer_c_1', name: 'Pháo Diệt Tinh', desc: 'Tia Xuyên Phá to gấp 3, lưu ảnh 2s', cost: 460, type: 'evo' },
        { id: 'evo_lazer_c_2', name: 'Năng Lượng Xanh', desc: 'Tự Nạp nhanh hơn (4s), đạn thường nạp 0.4s/viên. FULL EVO: Tự Nạp 3.5s, Tia Xuyên Phá HẠ GỤC NGAY bất kể máu & xuyên khiên.', cost: 180, type: 'evo' }
    ],
    lazer_auto: [
        { id: 'evo_lazer_a_1', name: 'Xuyên Phá', desc: 'Laser bay cực nhanh, nhịp bắn tối đa 0.13s/tia. FULL EVO: mỗi tia chỉ +7% Nhiệt, Quá Nhiệt chỉ 0.8s.', cost: 120, type: 'evo' },
        { id: 'evo_lazer_a_2', name: 'Phá Hủy', desc: 'Dame ×1.5, laser to hơn, Nóng Đỏ từ 50% Nhiệt.', cost: 230, type: 'evo' }
    ],
    rocket: [
        { id: 'evo_rocket_1', name: 'Đầu Đạn Hạt Nhân', desc: 'Vùng nổ siêu rộng + Phóng xạ', cost: 380, type: 'evo' },
        { id: 'evo_rocket_2', name: 'Đầu Đạn Lớn', desc: 'Tăng dame nổ + Phạm vi', cost: 150, type: 'evo' }
    ],
    portal: [
        { id: 'evo_portal_1', name: 'Cổng Cường Hóa', desc: 'Dịch chuyển nhận đạn nổ. Tự mở Cổng Bắn trên NỬA SÂN CỦA MÌNH (hồi chiêu 5s, tối đa 2 cổng cùng lúc). Mỗi cổng hiện tia ngắm rồi khoá hướng 0.4s trước mỗi phát (3 phát) -> địch có thể né. FULL EVO: tối đa 3 cổng.', cost: 240, type: 'evo' },
        { id: 'evo_portal_2', name: 'Cổng Gia Tốc', desc: 'Dịch chuyển hồi đầy đạn + Tốc', cost: 130, type: 'evo' }
    ],
    wind_slash: [
        { id: 'evo_wind_1', name: 'Cuồng Phong Tích Tụ', desc: 'Mỗi phát bắn thứ 5 -> Tự động Full Lực', cost: 290, type: 'evo' },
        { id: 'evo_wind_2', name: 'Nghịch Phong', desc: 'Chém vào đạn địch -> Phản lại về phía địch', cost: 170, type: 'evo' }
    ],
    storm: [
        { id: 'evo_storm_1', name: 'Mắt Bão', desc: 'Tụ >50% + Khiên: Xóa đạn quanh người. Nhát chém chẻ lốc hút địch. Tụ 100%: +2 Khiên.', cost: 180, type: 'evo' },
        { id: 'evo_storm_2', name: 'Phong Ảnh Trảm', desc: 'Mỗi 3-8s Phân Thân lao lên chém, cuối đường lao để lại Cơn Lốc Nhỏ (0.3 dame, chậm 25%). Lôi Bão + Khiên: chém bồi nhát 2 (+50%). Full Evo: tụ 2.5s, Phân Thân 3-5s.', cost: 340, type: 'evo' }
    ],
    acid: [
        { id: 'evo_acid_1', name: 'Bào Mòn', desc: 'Vùng Ăn Mòn rộng hơn & tồn tại lâu hơn, tốc độ rút HP / Max HP gấp đôi.', cost: 150, type: 'evo' },
        { id: 'evo_acid_2', name: 'Độc Hại', desc: 'Ngưỡng kết liễu tăng lên 2 Max HP.', cost: 280, type: 'evo' }
    ],

    engineer: [
        { id: 'evo_eng_1', name: 'Cải Tiến Hệ Thống', desc: 'Ụ súng thường VIP (75% chỉ số). Ụ súng thông minh VIP tối đa 3 cái, đạn Xuyên. Tương tác Mạng LAN.', cost: 180, type: 'evo' },
        { id: 'evo_eng_2', name: 'Quá Tải / Mạng LAN', desc: 'Vòng Mạng LAN hồi máu & giúp ụ thường tự ngắm. Giữ bắn 2s bật Quá Tải 600s (-1 Max HP, Ụ thông minh bắn Raycast mỗi 2s). Hết quá tải câm lặng 1s & chậm 5s (CD 8s).', cost: 350, type: 'evo' }
    ],
    ghost: [
        { id: 'evo_ghost_1', name: 'Bóng Mờ', desc: 'Vô ảnh: 2s (Hồi 1s). Đạn tàng hình khi buff. Đạn chớp tắt giữa map.', cost: 130, type: 'evo' },
        { id: 'evo_ghost_2', name: 'Ảo Ảnh', desc: 'Chu kỳ Vô ảnh nhanh hơn. Tàn Ảnh (mỗi 1.5s) tự bắn 2 phát phụ về phía địch.', cost: 250, type: 'evo' }
    ],
    aaa: [
        { id: 'evo_aaa_1', name: 'Nhắm Đánh Dấu', desc: 'Pháo kích tự ghim mục tiêu. Tự bắn thường: 3 tia liên tiếp. FULL EVO: pháo kích KHÔNG tự đuổi nữa nhưng rơi thêm 2 quả phụ 2 bên mục tiêu.', cost: 175, type: 'evo' },
        { id: 'evo_aaa_2', name: 'Mưa Tên Lửa', desc: 'Tự bắn -> Rơi 3 bom ngẫu nhiên trên làn địch. Pháo kích nổ bồi 1 lần tại chỗ (có cảnh báo, 50% dame). FULL EVO: nổ bồi 2 lần, nổ nhanh hơn (0.8s), không tự đuổi, +2 quả phụ quanh mục tiêu.', cost: 330, type: 'evo' }
    ],
    blade_god: [
        { id: 'evo_blade_1', name: 'Kiếm Thế Vô Chủ', desc: 'Quang Kiếm tự rải ngẫu nhiên trên sân. Nội tại Quang Kiếm Loạn Ảnh: mỗi 10s 1 Quang Kiếm VIP bay quanh xe 3s, lao tới chém tan mọi loại đạn bay. Full Evo: Quang & Ám Kiếm tự xuất hiện, lơ lửng 2s rồi tự phóng; 2 nội tại mạnh hơn.', cost: 205, type: 'evo' },
        { id: 'evo_blade_2', name: 'Kiếm Thể Phòng Hộ', desc: 'Ám Kiếm tạo hố đen nhỏ hút nhẹ về tâm. Nội tại Ám Kiếm Tuyệt Diệt: mỗi 15s (Full Evo 12s) 4 kiếm (Full 6) cảnh báo 0.75s rơi xuống địch; sau ~3s 1 Ám Kiếm khổng lồ cảnh báo 1.5s rồi giáng, cắm 2s hút nhẹ + gây sát thương nhỏ.', cost: 380, type: 'evo' }
    ],
    van_kiem: [
        { id: 'evo_vk_1', name: 'Mưa Kiếm', desc: 'Tự động gọi kiếm ngẫu nhiên sau lưng. Gọi càng nhanh khi đã bắn nhiều kiếm.', cost: 230, type: 'evo' },
        { id: 'evo_vk_2', name: 'Kiếm Thế Hoàn Chỉnh', desc: 'Trong Kiếm Thế: Có thể di chuyển siêu chậm, đạn xuyên thấu. Nhả nút phóng Đại Kiếm.', cost: 400, type: 'evo' }
    ],
    water_gun: [
        { id: 'evo_water_1', name: 'Vòi Rồng', desc: 'Giữ bắn: sau phát Laser nước mở màn (to, mạnh) -> Vòi Rồng phun liên tục như tia laser (hitscan dọc cột, 0.125 dame/0.1s, 2%/0.1s nội năng; cột tia trễ theo nòng nên né được, tường Sniper chặn), vừa đi vừa phun chậm. Nghỉ bắn hồi nội năng nhanh (15%/s).', cost: 165, type: 'evo' },
        { id: 'evo_water_2', name: 'Vòi Cao Áp', desc: 'Tự hồi nội năng (0.5%/s) kể cả khi đang bắn. Đạn & tia Vòi Rồng làm chậm và xuyên thấu.', cost: 290, type: 'evo' }
    ],
    furnace: [
        { id: 'evo_furnace_1', name: 'Nhiệt Năng', desc: 'Giữ bắn 1s -> Bắn tia lửa liên tục, hao năng lượng cực nhanh.', cost: 170, type: 'evo' },
        { id: 'evo_furnace_2', name: 'Tích Tụ', desc: 'Đốt kéo dài 6s. Cứ tiêu hao 30% nội năng -> Đạn kế tiếp gây nổ tạo Vùng Lửa.', cost: 310, type: 'evo' }
    ],
    am_duong_su: [
        { id: 'evo_ads_1', name: 'Pháp Chú', desc: 'Nổ/Choáng rộng và lâu hơn. Bùa tồn tại lâu hơn.', cost: 160, type: 'evo' },
        { id: 'evo_ads_2', name: 'Pháp Trận', desc: 'Bùa kết hợp nổ để lại Pháp Trận sát thương liên tục.', cost: 280, type: 'evo' }
    ],
    six_barrel: [
        { id: 'evo_six_1', name: 'Bão Đạn', desc: 'Nhiệt >50%: Bắn 2 viên. Nhiệt >75%: Bắn 3 viên.', cost: 160, type: 'evo' },
        { id: 'evo_six_2', name: 'Quá Nhiệt', desc: 'Nhiệt >50% đã gây Đốt. Hạ nhiệt cực nhanh khi <50%. Lâu quá tải hơn. Nhược điểm: Quá tải trừ 5 Max HP.', cost: 290, type: 'evo' }
    ],
    the_strongest: [
        { id: 'evo_strongest_1', name: 'Hư Thức: Tử (Tím)', type: 'evo', desc: 'Đã dùng cả Xanh & Đỏ: lần ra chiêu kế tiếp còn >= 60% Chú Lực tung HƯ THỨC: TỬ (tụ 0.75s có cột cảnh báo + thông báo, xuyên thấu 2.9 dame, nổ tường 3.9 bán kính lớn). Giữ 5s: Bành Trướng Lãnh Địa Vô Lượng Không Xứ (75% CL) — 5s địch câm lặng & chậm 50% (choáng 1s đầu); bạn đứng yên niệm 4s, 1s cuối mới di chuyển / ra chiêu.', cost: 480 },
        { id: 'evo_strongest_2', name: 'Lục Nhãn (Mắt Xanh)', type: 'evo', desc: 'Tăng max & hồi Chú lực. Nhấp: Đạn Xanh hút địch. Giữ: Tia Đỏ choáng.', cost: 240 }
    ],
    // THÊM TIẾN HÓA SNIPER VÀO ĐÂY:
    sniper: [
        { id: 'evo_sniper_1', name: 'Tường Thép', type: 'evo', desc: 'Tường HP x5. Đạn Sniper đi qua tường phe mình KHÔNG bị giảm sát thương. Full Evo: tường dài & cứng hơn (HP x7), không tự mục, bất tử 2s đầu, đạn phe mình không làm hại tường.', cost: 165 },
        { id: 'evo_sniper_2', name: 'Xuyên Thủng', type: 'evo', desc: '25% đạn thành tia Raycast (chạm tường/chướng ngại vật sẽ thành đạn thường).', cost: 300 }
    ],
    cung: [
        { id: 'evo_cung_1', name: 'Cung Thần', desc: 'Tụ Lực kéo nhanh hơn & nhịp nhanh hơn, căng tối đa thì Xuyên Thủng. Liên Hoàn: loạt 7 mũi. Bắn 3 Mũi -> 5 mũi tỏa.', cost: 135, type: 'evo' },
        { id: 'evo_cung_2', name: 'Mưa Tên', desc: 'Thiên Tiễn kéo theo trận Mưa Tên trút xuống hồng tâm 1.5s. Hồi Ngắm 7s. FULL EVO (Vạn Tiễn): Mưa Tên phủ KHẮP sân mỗi 12s — điểm cảnh báo rải toàn bản đồ, nhiều mũi trên làn địch (số mũi tăng theo dame), Ngắm hồi 5s, Nhạy Bén hồi 5s.', cost: 260, type: 'evo' }
    ],
    mirror: [
        { id: 'evo_mirror_1', name: 'Tái Lập', desc: 'CD Đổi còn 3s. Sau khi đổi: Tăng Tốc, Dame và Bất tử 0.5s.', cost: 160, type: 'evo' },
        { id: 'evo_mirror_2', name: 'Hình Chiếu', desc: 'Tạo Ảnh chiếu cho địch. Đánh vào Ảnh chiếu địch chịu 50% dame.', cost: 280, type: 'evo' }
    ],
    sukuna: [
        { id: 'evo_sukuna_1', name: 'Hỏa Mũi Tên (Fuga)', desc: 'Bấm khi Chú Lực >= 60 để nạp Fuga (vòng lửa cam, trúng đòn không bị ngắt), giữ 1.5s rồi nhả: phóng mũi tên lửa 2.1 dame, tốn 60 Chú Lực. Full Evo: giữ 5s mở Lãnh Địa (50 CL); đã mở Lãnh Địa + phóng >= 2 Fuga trong hiệp -> giữ 8s khoá mục tiêu, 9s Nhát Chém Thế Giới kết liễu (1 lần/hiệp, trúng đòn là ngắt).', cost: 450, type: 'evo' },
        { id: 'evo_sukuna_2', name: 'Phách Diện Rộng', desc: 'Nhát chém to gấp đôi (7 CL/nhát), có thể triệt tiêu đạn thường của kẻ địch.', cost: 230, type: 'evo' }
    ],
    paradox: [
        { id: 'evo_paradox_1', name: 'Dấu Ấn Thời Gian', type: 'evo', desc: 'Bắn trúng địch tích ấn (Max 3). Đủ ấn tạo Bóng Đứng Yên + Choáng. Kích hoạt tua ngược kéo địch về Bóng Đứng.', cost: 185 },
        { id: 'evo_paradox_2', name: 'Nghịch Đảo', type: 'evo', desc: 'Hồi chiêu Tua Ngược còn 5.5s; bóng 3s tái hiện phát bắn 60% dame; Dư Âm 50% dame. Kéo địch về gây Làm Chậm. Đủ 2 Evo: Kéo địch về Bóng 5s (Choáng 0.5s) hoặc Bóng Đứng (Choáng 1.5s, 2 hit tạo bóng). Đủ 2 Evo: Vết Nứt Thời Gian bắn 60% dame (gốc 35%), bóng tái hiện 100% dame, Dư Âm 60% dame.', cost: 340 }
    ],
    magician: [
        { id: 'evo_mag_1', name: 'Hoán Đổi Chủ Động', type: 'evo', desc: 'Bản thể & phân ảnh phóng 3 lá bài nối đuôi theo trục dọc (mỗi lá 50% dame). Giữ bắn 1s: Tàng hình & Đổi vị trí với Phân ảnh (+1 Khiên, dùng chung hồi chiêu 10s với Phân Ảnh). Đổi với bóng Đứng: Bóng tự đi. Đổi bóng Đi: Cả hai tăng tốc. Đủ 2 Evo: Thoát Chết 2 lần/hiệp.', cost: 185 },
        { id: 'evo_mag_2', name: 'Loạn Ảnh & Suy Yếu', type: 'evo', desc: 'Đầu hiệp tạo 1 Ảo Ảnh Hoàn Hảo (50% máu & dame, tự đi, tự phóng bài, đôi khi đứng im giả dạng; bị phá hồi sinh sau 30s). Bắn trúng +1, Địch phá bóng +3 stack Suy Yếu (Nhận thêm dame). Đủ 3 stack: Địch bị Slow. Đạn trúng địch gây Loạn Phím. Đủ 2 Evo: 2 Ảo Ảnh Hoàn Hảo (hồi sinh 20s), Thoát Chết 2 lần/hiệp.', cost: 350 }
    ],
    inventor: [
        { id: 'evo_inv_1', name: 'Cải Tiến Và Tiến Hóa', desc: 'Drone nhận 75% chỉ số. Drone hồi sinh nhanh. Thắng +6 LK, Crate +2 LK, Xe tiền +3 LK.', cost: 170, type: 'evo' },
        { id: 'evo_inv_2', name: 'Bản Thiết Kế ++', desc: 'Có 2 Drone. Hồi sinh 8s. Mở khóa Tụ Gió & Khiên Drone trong Chợ LK.', cost: 320, type: 'evo' }
    ],
    shadow_hunter: [
        { id: 'evo_sh_1', name: 'Bóng Mờ', desc: 'Đòn cường hóa xuyên thấu. Gây Mù HUD điều khiển đối thủ trong 1.5s.', cost: 140, type: 'evo' },
        { id: 'evo_sh_2', name: 'Phục Kích', desc: 'Vào Vô Hình: Nạp đầy đạn, +60% tốc, +100% dame. Đạn câm lặng 1.5s. Rải 2 cạm bẫy bóng đêm.', cost: 260, type: 'evo' }
    ],
    shortgunATK: [
        { id: 'evo_sg_1', name: 'Dragon Strike', desc: 'Đạn gây Đốt 2 tầng. Vùng nón cảnh báo để lại Vùng Biển Lửa (FireZone) 3s.', cost: 140, type: 'evo' },
        { id: 'evo_sg_2', name: 'Tàn Phá', desc: 'Tiêu diệt mục tiêu biến xác thành đạn pháo quán tính văng thẳng phía trước nổ AoE.', cost: 270, type: 'evo' }
    ],
    thunder: [
        { id: 'evo_thun_1', name: 'Phá Sấm', desc: 'Nổ tường & Lôi Trảm gây Choáng 0.5s (1 lần mỗi chuỗi); càng gom nhiều thương, nhát Lôi Trảm chính càng to & mạnh (tối đa x1.3); nhát chém cuối Lôi Độn gây Choáng 0.33s. Full Evo: Thiên Lôi Giáng để lại Lôi Vực & sét trời ngẫu nhiên (báo trước 1.5s, vùng nhỏ) đánh nửa sân địch mỗi 5.5-8s.', cost: 185, type: 'evo' },
        { id: 'evo_thun_2', name: 'Rẽ Mây', desc: 'Lôi Trảm hồi 8s (thay vì 12s). Mỗi nhát Lôi Trảm, mọi cây thương còn lại trên sân chém phụ (cảnh báo 0.67s, 40% sát thương). Thiên Kiếp kéo dài 8s & 3 lần miễn nhiễm sát thương. Full Evo: chém phụ 70% sát thương nhát chính.', cost: 350, type: 'evo' }
    ],
    magnet: [
        { id: 'evo_mag_net_1', name: 'Từ Trường Tăng Cường', desc: 'Giật điện từ trường gây 0.5 dame (x2); Lướt Cực Tính: húc 1.5 dame, nổ cột 2 dame, va chạm giữa sân 2 dame.', cost: 160, type: 'evo' },
        { id: 'evo_mag_net_2', name: 'Lưới Từ Cực', desc: 'Tối đa 3 Cột Từ Trường, lực hút/đẩy x1.5, Ấn Từ kéo dài 8s. FULL EVO: 4 cột, bán kính từ trường & vùng Ấn Từ lớn hơn, nổ va chạm to hơn, đảo cực giật kẻ địch lại gần.', cost: 290, type: 'evo' }
    ],
    evolution: [
        { id: 'evo_evo_1', name: 'Mưa Tiến Hóa', desc: 'Tăng mạnh tỉ lệ rương; Chỉ số nhận từ thùng đồ tăng +30%.', cost: 190, type: 'evo' },
        { id: 'evo_evo_2', name: 'Dị Thể Cộng Hưởng', desc: 'Mảnh văng Mimic x2 số lượng & gây 100% Dame của xe.', cost: 380, type: 'evo' }
    ],
    death_lock: [
        { id: 'evo_dl_1', name: 'Trói', desc: 'Thời gian duy trì ấn Ràng Buộc tăng từ 5s lên 8s (Full Evo: 12s).', cost: 165, type: 'evo' },
        { id: 'evo_dl_2', name: 'Quản Chế', desc: 'Lực kéo tâm xích mạnh & xa hơn; Chiều rộng Lồng thu hẹp còn 140px (Full: 100px).', cost: 290, type: 'evo' }
    ],
    creator: [
        { id: 'evo_cr_1', name: 'Sản Phẩm Mới', desc: 'Ụ súng và Khiên thép nhận 100% chỉ số (Ụ súng x2 dame, Khiên 10 HP).', cost: 185, type: 'evo' },
        { id: 'evo_cr_2', name: 'Robot Tự Động', desc: 'Sau 10s xuất xưởng Robot Chiến Đấu (36x36, 10 HP, SMG/Rocket/Dash, Hồi sinh 30s).', cost: 350, type: 'evo' }
    ],
    necromancer: [
        { id: 'evo_necro_1', name: 'Linh Thể', desc: 'Tốc độ hồi Linh Hồn nhanh hơn (3 Linh Hồn mỗi 3s).', cost: 180, type: 'evo' },
        { id: 'evo_necro_2', name: 'Thống Trị', desc: '+4 Linh Hồn tối đa. Quái triệu hồi nhận nội tại bổ sung (Cảm Tử +50% bán kính nổ; Xạ Thủ bắn đạn Xuyên; Cao Cấp có khiên đỡ 3 đòn).', cost: 340, type: 'evo' }
    ],
    genius: [
        { id: 'evo_gen_1', name: 'Tối Ưu Hóa', desc: 'Giảm tiêu hao Bánh Răng vào Mecha còn 6 BR; Kỹ năng giảm 1 NL; Hoàn lại 4 BR khi Mecha vỡ; Hồi 2 NL/s khi không dùng kỹ năng 2s.', cost: 180, type: 'evo' },
        { id: 'evo_gen_2', name: 'Vũ Trang Hóa', desc: 'Bắn thường Mecha có Xuyên Thấu. Trang bị 4 module tự động (Bắn phụ 3s, Radar AAA 8s, Chấn Động 10s, Pháo Thủy Lực 8 NL).', cost: 340, type: 'evo' }
    ],
    kiem_khach: [
        { id: 'evo_kk_1', name: 'Lấy Tâm Luyện Kiếm', desc: 'Giảm 50% yêu cầu của mọi bài tập. Tập Trung khi mất khiên kéo dài 5s (thay vì 3s).', cost: 180, type: 'evo' },
        { id: 'evo_kk_2', name: 'Thí Luyện', desc: '+1 ô bài tập làm cùng lúc. Đầu mỗi hiệp nhận sẵn 1 Khiên. FULL EVO: +2 ô bài tập, yêu cầu giảm sâu, mở 5 Bài Tập Cuối -> Hóa Thần.', cost: 360, type: 'evo' }
    ],
    sprayer: [
        { id: 'evo_spray_1', name: 'Năng Lượng Xanh', desc: 'Hồi năng lượng nhanh hơn 50%, phun tiêu hao chậm hơn ~26%.', cost: 160, type: 'evo' },
        { id: 'evo_spray_2', name: 'Dấu Vết Độc Địa', desc: 'Lớp phủ bám lâu hơn. Phun liên tục để lại vũng Lửa/Axit/Băng 3s. FULL EVO: phun cùng lúc cả 3 chất, góc phun rộng hơn, phun lâu hơn; Nổ 7 dmg lan, Axit ăn mòn x2 & câm thêm 1s, Đóng băng 2.5s.', cost: 300, type: 'evo' }
    ],
    customize: [
        { id: 'evo_cu_1', name: 'Gói VIP', desc: 'Mọi mô-đun đã lắp lên +1 cấp ngay, +2 Điểm Tùy Chỉnh, cấp tối đa +1. Mở mô-đun VIP: Tự Ngắm, Đạn Hút (kéo & làm chậm), Nảy Tường (bắn chéo, +dame mỗi lần nảy).', cost: 175, type: 'evo' },
        { id: 'evo_cu_2', name: 'Cá Nhân Hóa', desc: 'Nổ, Vũng, Hút Máu, Đạn Hút, Nảy Tường, Tiến Công mạnh hơn 30%. +1 Điểm Tùy Chỉnh mỗi hiệp. FULL EVO: chọn miễn phí 1 Nội Tại Độc Quyền (Hồi Sinh, Vô Ảnh, Tập Trung, Phản Lực).', cost: 340, type: 'evo' }
    ],
    kiem_su: [
        { id: 'evo_ks_1', name: 'Điều Tức Chuyển Khí', desc: 'Cường hóa mọi nguyên tố. Giữ Bắn 0.25s: đổi chỗ viên đạn hiện tại và viên kế tiếp (trùng màu thì tự đổi màu).', cost: 165, type: 'evo' },
        { id: 'evo_ks_2', name: 'Ngũ Hành Giao Thoa', desc: '2 phi kiếm liên tiếp tạo phản ứng: Đồng nguyên tố / Tương sinh / Tương khắc (15 phản ứng). FULL EVO: mỗi phát kèm 2 kiếm hộ tống, phản ứng mạnh hơn.', cost: 300, type: 'evo' }
    ],
    revolver: [
        { id: 'evo_rev_1', name: 'Đạn Độc Đắc', desc: 'Viên 1-5 có 50% Nổ khi trúng đích. Viên thứ 6 luôn Nổ lớn và gây Choáng.', cost: 140, type: 'evo' },
        { id: 'evo_rev_2', name: 'Rút Súng Thần Tốc', desc: 'Nạp ổ còn 0.9s. Bắn điểm xạ trúng 6/6 -> hồi đầy ổ ngay + 1 dame cho ổ kế tiếp. Quạt Cò trúng >= 50% -> hồi đầy ổ. FULL EVO: Ổ Đạn Ngũ Sắc (viên 1-2 Chậm, 3-4 Chảy Máu, 5 Choáng 0.3s, 6 Chí Mạng x2.5), nạp nhanh hơn nữa, Quạt Cò Song Lục (gấp đôi đạn) & mọi đạn quạt đều Xuyên Thấu.', cost: 260, type: 'evo' }
    ],
    dj: [
        { id: 'evo_dj_1', name: 'Cảm Âm Dung Sai', desc: 'Được bấm sai / lỡ nhịp tối đa 3 lần mới mất chuỗi Combo. Hồi lại đủ 3 lượt bảo hộ sau mỗi 30 Combo.', cost: 160, type: 'evo' },
        { id: 'evo_dj_2', name: 'Giai Điệu Thăng Hoa', desc: 'Sóng Âm mở khóa theo Combo: 15 Xuyên Thấu, 30 Phát Nổ, 60 để lại Vùng Âm Nhiệt (thiêu đốt + làm chậm), 120 hóa tia Hitscan. FULL EVO: vào hiệp sẵn 30 Combo, bấm chuẩn Combo x2, buff mạnh hơn; sai 6 lần, lần thứ 6 tự đánh chuẩn; 2 Loa nổi bắn sóng phụ mỗi nhịp; mở Bản Nhạc Huyền Thoại (rất nhanh, dày đặc Nốt Đôi - thử thách cực hạn).', cost: 310, type: 'evo' }
    ],
    steel_hook: [
        { id: 'evo_hook_1', name: 'Tời Thủy Lực', desc: 'Đu dây & kéo nhanh hơn. Tụ lực tối đa 15 lần nảy (mạng nhện xích kín bản đồ).', cost: 180, type: 'evo' },
        { id: 'evo_hook_2', name: 'Quặp Sắt Trọng Lực', desc: 'Đầu móc to gấp rưỡi. Va đập khi kéo địch x2 (+2 dame/vật thể). Mỗi 7s móc phụ tự quặp Xe Tiền/vật thể trên sân rồi ném thẳng vào địch gây nổ lớn. FULL EVO: x2 Máu tối đa, đầu móc máu 100%, tối đa 17 lần nảy, mỗi lần phóng 3 móc cùng lúc (2 móc phụ chỉ có 25% máu, dễ bắn đứt hơn).', cost: 330, type: 'evo' }
    ],
    flower_shadow: [
        { id: 'evo_flw_1', name: 'Hoa Ảnh Song Hành', desc: 'Thanh Hoa hồi nhanh hơn mạnh. Tối đa 24 cánh Khai trên sân. Kho Hoa mở rộng 200% (phần trên 100% chỉ nạp được bằng thu hồi cánh hoa). Bách Hoa Nở Rộ chỉ cần tiêu hao 50% Hoa. 1 Bóng Hoa đi theo đường cũ của bạn, lặp lại Vũ Điệu bạn vừa múa sau 3 giây.', cost: 175, type: 'evo' },
        { id: 'evo_flw_2', name: 'Hương Sắc Tuyệt Trần', desc: 'Khai: cánh hoa nằm nghỉ tỏa phấn làm chậm. Phá: chém nát đạn thường của địch trên đường lướt. Thiên: hút & làm chậm mạnh hơn, +1 dame. FULL EVO: không giới hạn cánh Khai, cánh nằm nghỉ 2s rồi thu về, Kho Hoa tự hồi tới 200% và thu hồi cánh nạp được tới 300%, cánh bay ra xuyên vật cản (lượt thu về vẫn bị chặn), Bách Hoa Nở Rộ trọn vẹn (Khai 5 cánh x1.5, Phá 2 bản sao, Ngôi Sao Trảm 2s); hoa rơi khắp màn hình, định kỳ hoa tự ngắm lao vào địch, mọi Vũ Điệu mạnh hơn, thêm Bóng Hoa thứ hai trễ 5s.', cost: 320, type: 'evo' }
    ],
    kiem_vu: [
        { id: 'evo_kv_1', name: 'Tâm Nhãn', desc: 'Tâm Định đầy nhanh hơn (0.8s, vẫn chờ 1.25s sau khi dùng kỹ năng), +50% Sát Ý mỗi lần phản đạn. Bản Mệnh Kiếm cắm trên sân địch tỏa kiếm khí làm chậm đối thủ đi ngang qua.', cost: 175, type: 'evo' },
        { id: 'evo_kv_2', name: 'Lưu Thủy Phản Chiếu', desc: 'Tập Trung kéo dài 1.0s. Đạn phản bay thẳng chuẩn xác về phía địch. Vẫn điều khiển Bản Mệnh Kiếm khi đang Tập Trung. FULL EVO (Vạn Kiếm Quy Tâm): kiếm bay nhanh hơn, dame x1.15 + Chảy Máu; đi ngang chậm khi Tập Trung; mỗi 5 lần Điều Kiếm, lần kế tiếp triệu hồi 4 Kiếm Phụ tấn công rồi tự thu về.', cost: 320, type: 'evo' }
    ],
    t_zero: [
        { id: 'evo_tzero_1', name: 'Năng Lượng Xanh', desc: 'Hồi NL nhanh hơn (15%/s thay vì 12%/s, sau 1s nghỉ). Giảm mọi tiêu hao: Ném khiên 3%, Phản đạn 10% + dame×7%, Đấm 9%, Bay lên 22% và duy trì 6%/s (vẫn gấp đôi mỗi 2.5s bay).', cost: 175, type: 'evo' },
        { id: 'evo_tzero_2', name: 'Trạng Thái Hủy Diệt', desc: 'THỦ: khiên to & nhanh hơn (+15% dame), để lại vệt điện làm chậm. CÔNG: cú đấm tạo sóng xung kích 0.35 dame nổ lan phía trước. THIÊN: dội pháo dày hơn, choáng khi đáp 0.6s, để lại vùng từ trường 2.5s đốt máu & hút địch. FULL EVO: định kỳ (6.3s) phóng tên lửa tầm nhiệt 0.25 dame bay RẤT chậm, rẽ nhẹ (né được; đạn địch bắn hạ được) và tên lửa KHÔNG KÍCH 0.5 dame (mỗi 7s) vút lên trời, hiện ra ở cạnh trái/phải mục tiêu rồi bay chậm dọc làn tới vòng cảnh báo (2s, thấy rõ đường bay) mới cắm xuống; THỦ: khi khiên đang bay tự xả Tiểu Liên (1% NL/s).', cost: 320, type: 'evo' }
    ],
    raven_oca: [
        { id: 'evo_raven_1', name: 'Chiến Thuật Đặc Nhiệm', desc: 'Đạn Răng Cưa: mọi viên đạn (cả 2 súng) gây Chảy Máu. Khói Đặc Quánh: Bom Khói +2s (4s). Bộ Pháp Xung Kích: cầm Tiểu Liên tăng mạnh tốc độ. Thay Đạn Tức Thì: đổi súng là nạp đầy băng súng mới.', cost: 200, type: 'evo' },
        { id: 'evo_raven_2', name: 'Hỏa Lực Không Kích', desc: 'Oca máu 80% Raven & định kỳ hiện vòng cảnh báo đỏ ⚠ (ít nhất 1s) rồi thả Bom xuống địch. Tiểu Liên xả loạt 5 viên, băng 15. Sniper bay nhanh hơn, mạnh hơn & gây Trọng Thương: máu bị mất do Sniper không thể hồi trong 10s. FULL EVO: Oca Bất Tử (không bị tiêu diệt, không chặn đạn), đổi súng hồi 2s, Oca vừa lao cắn làm chậm vừa thả mưa bom liên hoàn vừa giữ khóa mục tiêu vĩnh viễn cho cả 2 súng (Tiểu Liên tự ngắm vào vị trí hiện tại, không đón đầu, hơi tản -> di chuyển là né được).', cost: 380, type: 'evo' }
    ],
    lazer_beam: [
        { id: 'evo_beam_1', name: 'Năng Lượng Xanh', desc: 'Tích tụ khởi động chỉ 0.125s. Chiếu tia tiêu hao chậm hơn, hồi Năng Lượng nhanh hơn.', cost: 115, type: 'evo' },
        { id: 'evo_beam_2', name: 'Khuếch Đại Nhiệt Quang', desc: 'Tia phình rộng dần khi chiếu lâu. Trúng liên tục -> sát thương tăng tiến (tới x2.5) & Thiêu Đốt. FULL EVO: Quá Tải Quang Học — không còn giảm tốc khi chiếu; mỗi 2s chiếu liên tục phóng thêm 1 Tia Bùng Nổ (1.5 dmg).', cost: 240, type: 'evo' }
    ],
    healer: [
        { id: 'evo_heal_1', name: 'Hồi Phục Vượt Ngưỡng', desc: 'Đầy máu: lượng hồi dư chuyển thành Giáp Trắng (tối đa 4 + 50% MaxHP), đỡ đòn trước máu. Đạn Cường Hóa mạnh hơn (65% MaxHP, nổ lan 30%).', cost: 165, type: 'evo' },
        { id: 'evo_heal_2', name: 'Nghịch Lý Y Đạo', desc: 'Mỗi lần được hồi máu (mọi nguồn, kể cả vào Giáp Trắng) phóng 1 Tia Xung tự ngắm gây dame = lượng vừa hồi. Giảm Năng Lượng cần cho Đạn Cường Hóa. FULL EVO: Bất Tử Y Thần — Tái Tạo nhanh gấp đôi (1.5s); đạn gắn ấn Kháng Hồi Phục 5s: địch hồi máu bị cướp sang bạn; Đạn Cường Hóa = 100% MaxHP + dame.', cost: 310, type: 'evo' }
    ],
    chrononeo: [
        { id: 'evo_cn_1', name: 'Bước Thời Gian', desc: 'Thời Khắc chỉ cần giữ thế 2.5s. Đổi Thế Hoàn Hảo: đổi thế trong 3s sau đòn Thời Khắc -> băng thế mới nạp đầy ngay; nếu đang có Ảnh Chiếu -> hoán đổi vị trí với nó.', cost: 210, type: 'evo' },
        { id: 'evo_cn_2', name: 'Dòng Chảy Hội Tụ', desc: 'Đầu hiệp +2 đạn Chrono / +3 đạn Neo; điểm Thời Đại từ thùng & xe tiền x2. Liên Xạ +2 viên, viên cuối nổ choáng 0.5s. Mưa Đạn bắn 2 đợt, Ảnh Chiếu 8s bắn đạn làm chậm. FULL EVO: Liên Hoa Thời Gian — băng tối đa ngay (7/14), đổi thế hồi 4s; Phân Thân Nghịch Đảo (AI cầm thế ngược trên làn bạn, đổi thế đồng bộ kèm hiệu ứng); cứ 2 lần Thời Khắc -> 2.5s bão đạn Liên Hoa rồi 3 cột đại pháo Nở Rộ (có cảnh báo, có khe để né).', cost: 400, type: 'evo' }
    ],
    gemini: [
        { id: 'evo_gem_1', name: 'Liên Kết Thần Kinh', desc: 'AI phối hợp: giữ giãn cách tránh nổ lan, bắn ép góc, ưu tiên chạy lại cứu bạn (bám vòng cứu). Chuyển Giao hồi chỉ 1.2s; thanh cứu không bị tụt khi rời vòng. Vòng cứu rộng +50%; lần cứu đầu tiên mỗi hiệp chỉ 1s và không tính nhân đôi.', cost: 190, type: 'evo' },
        { id: 'evo_gem_2', name: 'Đệ Quy Vô Tận', desc: 'Cả 2 xe tăng dần tốc chạy & tốc bắn theo thời gian giao tranh; mỗi hiệp đã qua cộng dồn +0.25 MaxHP, +6% dame, đạn to hơn (tối đa 8 tầng). Sau Chuyển Giao: 1s cả 2 xe +50% tốc chạy, x1.8 tốc bắn, x1.3 dame. FULL EVO: Siêu Trí Tuệ Song Hành — AI tối thượng (tự cân đối cứu / kết liễu); lần gục đầu tiên của mỗi xe tự khởi động lại, các lần sau thanh cứu tự tăng tới 99% (chạm là dậy); 0.5s sau Chuyển Giao đạn của xe bạn điều khiển tự khoá mục tiêu.', cost: 360, type: 'evo' }
    ],
    blood_lord: [
        { id: 'evo_bd_1', name: 'Huyết Ảnh Đào Thoát', desc: 'Tích Bể Máu nhanh hơn (x1.4). Khi nhận sát thương chí tử: hóa dơi dịch chuyển sang vị trí khác, Bất Tử 2s và hồi ngay 50% Bể Máu (1 lần/hiệp).', cost: 190, type: 'evo' },
        { id: 'evo_bd_2', name: 'Huyết Thể Cường Hóa', desc: '+2 Max HP (Bể Máu x2 theo; Huyết Tế +5% hút máu). Kỹ năng chỉ tốn 0.5 HP, vùng Bầy Dơi & vòng Bóng Ma rộng hơn. Tự hồi máu sau 6s với tỉ lệ 2.5 Bể Máu = 1 HP. FULL EVO: Huyết Tổ Bất Diệt — thêm +1 Max HP, tích Bể Máu x1.6 (kẻ địch hồi máu cũng nạp), vùng kỹ năng rộng nhất; đổi lại sát thương kỹ năng x0.85 (đã hút máu rất mạnh nhờ Huyết Tế); Đào Thoát hồi 100% Bể Máu; tự hồi sau 5s; Đại Tiệc Máu không khóa tích Bể Máu sau khi tan; HỒI SINH tại chỗ (50% HP) 1 lần/trận khi chết lúc Bể Máu đầy.', cost: 360, type: 'evo' }
    ],
    berserker: [
        { id: 'evo_bers_1', name: 'Khát Máu Cực Hạn', desc: 'Cuồng Chiến mạnh x1.5 (giảm st nhận tối đa 45%). Tích Huyết Chiến nhanh hơn 25%. Vừa vào Huyết Chiến: thanh giữ nguyên 100 (không tụt, không bị trừ) trong 1s đầu. Tản nhiệt nhanh hơn 25% sau khi ngừng bắn.', cost: 180, type: 'evo' },
        { id: 'evo_bers_2', name: 'Đấu Trường Huyết Địa', desc: 'Khi Huyết Chiến: dựng 2 bức tường biên (vùng 260px quanh xe). Cả 2 xe không thể đi/lướt ra ngoài; Cổng Không Gian không thể mở cổng hay xuyên ra ngoài. FULL EVO: Chiến Thần Bất Tử — Cuồng Chiến x1.8 (tối đa -50% st), giữ thanh 1.5s, vùng 220px & làm chậm địch 25%; TÀN HƠI CUỐI CÙNG: hết Huyết Chiến không chết mà còn 0.5 HP (tối đa 2 lần/hiệp), sau đó mỗi phát trúng chỉ +1 Huyết Chiến; tản nhiệt nhanh hơn 50% và QUÁ NHIỆT chỉ khoá 1.2s.', cost: 340, type: 'evo' }
    ],
    kazuki: [
        { id: 'evo_kaz_1', name: 'Vô Niệm Lưu Thủy', desc: 'Hồi Ý Niệm +10/s, mọi thức kiếm tốn ít hơn 25%. Kiếm Thế Quyết +2 Kiếm Ý. Nghịch Trảm hồi 10s, thủ thế 0.8s, đỡ hụt không bị khựng.', cost: 220, type: 'evo' },
        { id: 'evo_kaz_2', name: 'Bách Biến Kiếm Thế', desc: 'AA: lốc kiếm to gấp rưỡi & phản đạn nhỏ. AB: xuyên mọi vật cản & 100% Khiên. BA: để lại vệt kiếm 3s (Làm Chậm + Cấm Hồi Máu). BB: để lại 1 Hư Ảnh chém bồi 1 nhát nổ. Loạn Vũ Hư Ảnh: bản thân Bất Tử. FULL EVO (Vạn Cảnh Trảm Vực): vào hiệp sẵn 5 Kiếm Ý, Tốc 4.2; Loạn Vũ / Nghịch Trảm thành công mở Trảm Vực 4s quanh địch (sát thương liên tục, hút về tâm, cấm lướt/dịch chuyển).', cost: 450, type: 'evo' }
    ],
    tsukiyo: [
        { id: 'evo_tsu_1', name: 'Thích Ứng Sắc Bén', desc: 'Nội Năng tối đa 150, mọi kỹ năng tốn ít hơn 25%, đổi phong cách chỉ cần giữ 0.5s, Phi Tiêu ném trượt vẫn hồi +2 Nội Năng.', cost: 220, type: 'evo' },
        { id: 'evo_tsu_2', name: 'Nhẫn Đạo Hoàn Chỉnh', desc: 'Yêu cầu Nhẫn Đạo giảm 50% (mỗi mốc Tốc / Công / Thủ chỉ cần 1 cấp chân cùng loại, bản thân Evo cũng tính 1 cấp cho mỗi mốc), +1 Max HP, +0.25 Tốc, +25% Dame, Phi Tiêu trúng hồi +12 Nội Năng, mọi nhánh Nhẫn Đạo mạnh hơn. FULL EVO (Đỉnh Cao Nhẫn Giả): Nội Năng 200, thêm 1 bậc chỉ số; Phi Tiêu +40% tốc, xuyên 1 mục tiêu, trúng +15 / trượt +4; Kết Ấn 0.25s, Hỏa Cầu nhanh +35%, nổ rộng +30% & Vũng Lửa 2.5s; lướt nhanh +50%, chém vỡ đạn, Chảy Máu 3s & xuyên 50% Khiên; 9 nhánh Nhẫn Đạo lên bản Tuyệt Đỉnh.', cost: 480, type: 'evo' },
    ],
    joker: [
        { id: 'evo_joker_1', name: 'Gian Lận Tinh Vi', desc: 'Tay bài 10 lá, mỗi lần ném 2 lá liên tiếp (mỗi lá 0.6 dame). Joker hóa JOKER ĐỎ (nổ lớn + hồi +0.5 HP + choáng 0.5s) hoặc JOKER ĐEN (Câm Lặng 1s + vùng câm lặng 2s). 5 lần ném không ra Joker -> lần kế chắc chắn Joker. Tráo Bài rút thêm 2 lá & Tàng Hình 0.5s.', cost: 210, type: 'evo' },
        { id: 'evo_joker_2', name: 'Sao Chép Tuyệt Kỹ', desc: 'Xào bài chỉ 0.75s. Thoát Hiểm hồi lại sau 60s (mỗi Joker trúng -2s). Lá Bài A mạnh x1.25. WILDCARD COPY: Joker trúng địch -> chép Vai Trò Chính của body địch cho TOÀN BỘ tay bài nạp kế tiếp (cả Lá Rỗng nhận hiệu ứng chung; Joker kích hoạt cả 4 chất). ĐỐI ĐẦU (mỗi lá +4% Max HP địch): ♥ +0.5 HP & st theo % máu | ♦ +$10, chí mạng x1.5 xuyên khiên | ♣ nổ 2 lần, đẩy lùi + choáng 0.4s | ♠ chảy máu theo % Max HP & địch nhận +20% st 3s. KIỂM SOÁT (vùng làm chậm 35% 2.5s): ♥ +0.25 HP, vùng to +30% gây chảy máu | ♦ +$5, Khóa Chân 0.75s | ♣ vùng sát thương liên tục + EMP 1.5s (câm, xóa khiên) | ♠ vùng chậm 50% + Câm Lặng 2s. CƠ ĐỘNG (ném -> lướt nhẹ, +25% tốc 1s): ♥ +0.25 HP khi ném & giải Làm Chậm | ♦ đạn x2 tốc tự khóa mục tiêu, +$5, Tráo Bài -1s | ♣ để lại Phân Ảnh Bài 2s (máu = 25% máu hiện tại) tự ném bài rồi lao lên cảm tử | ♠ kèm 1 lá Bích phụ xuyên thấu, trúng +40% tốc 1.5s. SINH TỒN (ném -> giảm 25% st nhận 2s): ♥ +1 HP & 1 Khiên khi ném | ♦ +$5, giảm thêm 15% st 3s | ♣ địch bị cấm hồi máu & nhận khiên 3s | ♠ hút máu 100%, cướp 1 buff của địch & giải 1 hiệu ứng xấu. FULL EVO (Sòng Bạc Hoàng Gia): hiệu ứng lá bài, Lá Bài A & Sao Chép x1.5; xào bài 10% ra BỘ BÀI TOÀN JOKER; Tráo Bài 30% ra Joker; Thoát Hiểm tích tối đa 2 (hồi 45s); 5 lá Joker trúng xe địch (kể cả bị chặn, hiện tiến độ 0/5 trên HUD) -> PHÁN QUYẾT JOKER (hồi 25s): lá bài khổng lồ lật trên đầu địch nổ SHOWDOWN, rút ngay 50% máu hiện tại (bỏ qua bất tử/khiên), xóa Khiên & buff, +1 Thoát Hiểm (có thể vượt giới hạn, tối đa 3).', cost: 460, type: 'evo' },
    ],
    juggernaut: [
        { id: 'evo_jug_1', name: 'Kháng Thể Tuyệt Đối', desc: 'Giảm 25% sát thương theo thời gian (Đốt, Chảy Máu, Axit); không thể bị ăn mòn Max HP bởi Axit hay khóa máu bởi Trọng Thương. Mỗi lần kích hoạt MIỄN NHIỄM! nạp ngay 1 viên đạn.', cost: 175, type: 'evo' },
        { id: 'evo_jug_2', name: 'Gậy Ông Đập Lưng Ông', desc: 'Đạn Bá Khí lưu giữ khống chế đã hấp thụ (Chậm, Choáng, Đóng băng, Câm lặng, Kéo/Hút, Mù...) và trả ngược lên địch khi trúng. Giáp Phản Chấn giảm 60% st nhận. FULL EVO (Thần Chiến Bất Bại): +3 Max HP, tự tích 1 Bá Khí mỗi 3s, giảm DoT 50%, Đạn Bá Khí KHÔNG THỂ CẢN PHÁ (không bị xóa/phản, xuyên mọi tường/khiên).', cost: 320, type: 'evo' },
    ],
    cluster_gun: [
        { id: 'evo_frag_1', name: 'Vỡ Vụn', desc: 'GIA TỐC MẢNH VĂNG: sau khi đạn tách (Phân Mảnh tách hoặc Dễ Vỡ bị đạn địch bắn nổ), mọi mảnh đạn con bay nhanh hơn 50%.', cost: 150, type: 'evo' },
        { id: 'evo_frag_2', name: 'Phân Chia', desc: 'Phân Mảnh vỡ thành 5 mảnh, Dễ Vỡ phóng 12 mảnh. Mọi mảnh con nảy tường 2 lần. FULL EVO (Bão Mảnh Hủy Diệt): Phân Mảnh vỡ 8 mảnh, Dễ Vỡ nổ tung 360° phóng 36 mảnh càn quét khắp sân; mảnh con bay cực nhanh & nảy tường 4 lần.', cost: 340, type: 'evo' },
    ],
    clone: [
        { id: 'evo_clone_1', name: 'Nhân Bản Song Song', desc: 'CLONE HOÀN HẢO: đầu mỗi hiệp tự tạo 1 Clone Hoàn Hảo cùng kích thước, 100% Máu của bạn, Đạn 4, mỗi viên 50% dame; dùng chung AI né/tản/ngắm/bắn dồn của clone. Khi bạn nhận đòn chí mạng -> HỒI SINH vào vị trí Clone Hoàn Hảo (máu = máu còn lại của clone), clone đó biến mất. Còn Clone Hoàn Hảo -> nó gánh thay phản phệ Gánh Chịu của clone thường.', cost: 185, type: 'evo' },
        { id: 'evo_clone_2', name: 'Khuếch Đại Bản Sao', desc: 'Clone Thường có 50% Máu của bạn, mỗi viên 20% dame; AI clone lên cấp Cao Thủ. Miễn trừ phản phệ: 2 lần đầu có Clone bị tiêu diệt mỗi hiệp không gây sát thương Gánh Chịu. FULL EVO (Quân Đoàn Bất Tử): miễn 4 lần Gánh Chịu mỗi hiệp; 2 Clone Hoàn Hảo cùng lúc (hồi sinh tới 2 lần, mỗi viên 35% dame); Clone Thường có 60% Máu của bạn; AI clone phản xạ cấp Huyền Thoại.', cost: 350, type: 'evo' },
    ],
    jet_pilot: [
        { id: 'evo_pilot_1', name: 'Phi Đội Ánh Sao', desc: 'CƯỜNG HÓA TOÀN DIỆN: mọi hỏa lực của Hợp Nhất, Chân & Phi Ảnh +15% sát thương, AI bắn/pháo cối dày hơn, sóng Cất Cánh rộng hơn. VỆT LỬA THIÊU ĐỐT: bom của Phi Ảnh (oanh tạc định kỳ lẫn khi Hợp Nhất) để lại Vệt Lửa đốt máu theo thời gian.', cost: 195, type: 'evo' },
        { id: 'evo_pilot_2', name: 'AI Tự Hành', desc: 'HỎA LỰC TOÀN PHẦN: AI của cả Chân lẫn Phi Ảnh LUÔN bật kể cả khi bạn đang lái (pháo cối + tự nhắm + oanh tạc), Chân nạp đạn nhanh hơn. AI CHIẾN THUẬT: lái Phi Ảnh -> Chân tự lách né đạn; lái Chân -> Phi Ảnh tự bay ép góc sát sườn địch. FULL EVO (Bá Chủ Bầu Trời): +2 Max HP (10 HP), +25% sát thương, hồi Cất Cánh 15s / Hợp Nhất 30s, oanh tạc 3.5–5.5s/lần với bom dày hơn, thảm bom Hợp Nhất 7 quả.', cost: 360, type: 'evo' },
    ],
    tat_sat: [
        { id: 'evo_ts_1', name: 'Thuấn Kiếm Sát Ý', desc: 'Tụ đầy chỉ còn 3.5s. Khi đang tụ >= 50%: giảm 30% sát thương nhận vào. Chém trượt tướng địch ở Nhánh 2 hoặc 3 được hoàn 35% thanh tụ lực.', cost: 210, type: 'evo' },
        { id: 'evo_ts_2', name: 'Phá Vọng Đoạt Hồn', desc: 'Nhánh 1: vùng nổ xóa đạn thường & Làm Chậm 35% 2s. Nhánh 2: Phân Ảnh xuyên Thùng Tiếp Tế / Xe Tiền, Vùng 1 phá hủy vật triệu hồi, Vùng 2 hút nhẹ địch vào tâm. Nhánh 3: tia rộng 32px & Xuyên 100% Khiên. FULL EVO (Vô Thượng Nhất Kiếm): +1.5 Max HP, mỗi lần Chém Nát Màn Hình thành công hồi +1 HP, ngưỡng Nhánh 3 giảm còn 75%, Nhánh 3 trượt vẫn để lại 2 vùng cảnh báo (Choáng 2s + Nổ dame) tại cuối đường kiếm.', cost: 390, type: 'evo' },
    ],
    one_punch: [
        { id: 'evo_punch_1', name: 'Đấm Bồi Hai Tay', desc: 'Nạp đạn chỉ 2.0s. Trong 0.4s sau Đấm Thường, nhấp tiếp -> phóng thêm 4 luồng quyền phong nhỏ liên tiếp (tổng +0.8 st). Thú Vị tích +22% mỗi 1 dame nhận; hồi máu chỉ tốn 7% Thú Vị / 1 HP.', cost: 220, type: 'evo' },
        { id: 'evo_punch_2', name: 'Nhảy Liên Hoàn Nghiêm Túc', desc: 'Khi đang tụ Đấm Nghiêm Túc: bấm Trái/Phải -> bật nhảy ngang 120px, đường cảnh báo di chuyển theo. FULL EVO (DEATH PUNCH): giữ chỉ 0.8s, hồi 12s, Thú Vị +30% mỗi 1 dame; Thú Vị không giảm khi hồi máu (6s không bị đánh tự hồi +0.25 HP/s); Giáp Ảo giảm dần chậm (20s); khi tụ hút nhẹ địch về tâm đường cảnh báo; địch trúng tâm cú Đấm Nghiêm Túc mà máu <= 20% -> "DEATH (TỬ)" HẠ GỤC NGAY (xuyên Khiên & Bất tử tạm thời).', cost: 460, type: 'evo' },
    ],
    boomerang: [
        { id: 'evo_boom_1', name: 'Thuần Thục Đón Gió', desc: 'Đổi chiếc chỉ cần giữ 0.25s, ném xong tự chuyển sang chiếc còn trên tay. TRỌNG LUÂN: phạm vi bắt +25px (hút nhẹ vào tay); bắt trúng -> buff 3.5s (+30% tốc chạy & dame, hồi 0.25 HP); rơi mất chỉ hồi 4.5s. NGUYỆT LUÂN: bay nhanh hơn 35% (~1.1s một vòng elip), phạm vi bắt +25px, nửa đi trúng địch -> Làm Chậm 35% 1.5s.', cost: 160, type: 'evo' },
        { id: 'evo_boom_2', name: 'Cộng Hưởng Song Luân', desc: 'TRỌNG LUÂN đang xoay: Hút Nhẹ địch vào tâm & Xé Giáp (+15% st nhận). NGUYỆT LUÂN: ném cùng lúc 2 chiếc bay 2 elip đối xứng hai cánh (trượt cả cặp mới về tay sau 2s). ĐIỂM GIAO CẮT: Nguyệt Luân chạm Trọng Luân đang xoay -> Bão Kiếm Khí nổ 85px 1.35x dame, Choáng 0.75s, Trọng Luân xoay thêm 1s. FULL EVO (Vạn Luân Quy Tông): Trọng Luân & Nguyệt Luân bay về bẻ lái nhẹ về phía bạn, xoay 2.5s & phá mọi đạn nhỏ bay vào tâm xoay; buff bắt trúng cộng dồn 2 tầng (+50%) và cấp 1 Khiên Gió (hồi 6s); mỗi Điểm Giao Cắt bắn 6 lưỡi gió 360°.', cost: 300, type: 'evo' },
    ],
    arachnid: [
        { id: 'evo_spider_1', name: 'Tơ Trói Thần Kinh', desc: 'Chỉ cần 3 tầng Tơ Quấn là Hóa Kén. Tầng Tơ duy trì 8s. Địch đứng trên Vùng Tơ Nhện quá 2s liên tục -> +1 tầng. Phá Kén bằng Cú Vồ: địch bị Câm Lặng thêm 1.5s và nhiễm Kịch Độc (0.3 HP/s trong 3s).', cost: 145, type: 'evo' },
        { id: 'evo_spider_2', name: 'Ổ Nhện Phục Kích', desc: 'Băng đạn 4 viên. Mỗi Vùng Tơ Nhện xuất hiện hoặc khi địch bị Hóa Kén -> nở 2 Nhện Con (HP 0.5, bò chậm, bẻ lái ngang kém nên dễ né; cắn 0.2 st & làm mới thời gian tầng Tơ; tối đa 3 con). FULL EVO (Nữ Hoàng Nhện Độc): đầu hiệp rải sẵn 2 Vùng Tơ lớn bên sân địch; đứng trên tơ giảm 25% st nhận; Hóa Kén kéo dài 2.25s & xoá sạch Khiên; ngưỡng Xử Tử của Cú Vồ tăng lên 25% Max HP; địch chưa trong kén nhưng có >= 2 tầng Tơ -> Cú Vồ bẻ lái tìm mục tiêu và đóng kén ngay khi chạm.', cost: 270, type: 'evo' },
    ],
    psychokinesis: [
        { id: 'evo_psy_1', name: 'Tâm Ý Tương Thông', desc: 'Đạn Niệm Lực chỉ lơ lửng 0.3s, trong lúc lơ lửng tự khoá góc nhắm thẳng vào địch và +0.25 st. Bật Vùng Niệm Lực -> gọi sẵn 3 viên Đạn Niệm Lực của bản thân vào đám đạn bắt giữ. Khoá Tâm Tất Sát chỉ cần giữ 0.5s.', cost: 165, type: 'evo' },
        { id: 'evo_psy_2', name: 'Trường Lực Tuyệt Đối', desc: 'Vùng r=175, không còn giảm tốc chạy, hồi 8s, bắt tối đa 25 viên. Đạn phóng trả (giữ nguyên hình & hiệu ứng gốc) +35% st, +50% tốc & Làm Chậm 30% 1.5s. ÁP LỰC TÂM LINH: xe địch lọt vào vùng bị Làm Chậm 40%; lúc phóng trả phát sóng xung kích đẩy lùi & gây 1.0 st trong vùng (cả vật triệu hồi). CHẶN TIA: hitscan / tia lazer / raycast của địch bị chặn đứng tại rìa vùng - đổi lại mất 1.0s thời gian vùng mỗi 1.0 st chặn (về 0 -> vùng đỡ trọn đòn đó rồi VỠ); tia bị chặn ngưng tụ thành 1 Đạn Năng Lượng (tối đa 3 st) để ném trả. FULL EVO (Thần Niệm Chưởng Khống): cứ 4 phát, phát kế tiếp gọi 3 viên; vùng kéo dài 6.5s, hồi 6.5s, mở vùng nhận 1 Khiên Tâm Linh (mất khi tắt vùng); Khoá Tâm bắn dồn lệch nhịp 0.06s/viên như mưa thiên thạch, xuyên 1 mục tiêu.', cost: 310, type: 'evo' },
    ],
    tailor: [
        { id: 'evo_tailor_1', name: 'Chỉ Tơ Hoàng Kim', desc: 'Tối đa 4 Cọc Chỉ, tồn tại 12s. Đường Chỉ Căng làm chậm 50% và làm chậm 30% tốc độ bay của đạn thường địch xuyên qua màn chỉ. Rút Chỉ Xiết Chặt: mỗi Cọc Chỉ thu về +0.25 Giáp Ảo (tối đa 2.0).', cost: 175, type: 'evo' },
        { id: 'evo_tailor_2', name: 'Búp Bê Thế Mạng', desc: 'Búp Bê Kép hồi sinh nhanh hơn: 8s (thay 14s). Rút Chỉ: Búp Bê Trắng phóng kim về phía địch. FULL EVO (Tuyệt Tác Định Mệnh): Búp Bê Trắng HP = 75% Max HP, chỉ nhận x1.5 st, Trạm Chỉ hồi +0.55; Búp Bê Đen HP 4, sợi chỉ xuyên qua -> st chỉ & Rút Chỉ +65%; tối đa 5 Cọc Chỉ, băng đạn 5 Kim; >= 3 Cọc bên sân địch tạo LĨNH VỰC CẮT MAY (cấm lướt/dịch chuyển, rút 0.4 HP/s); Rút Chỉ hồi 4.5s, cọc không mất mà chụm quanh địch rồi bung ngược ra.', cost: 330, type: 'evo' },
    ],
    jack_6_lo: [
        { id: 'evo_jack_1', name: 'Thú Vị Hơn', desc: 'Luck 16s (+30% tốc, né 30%, giảm 25% st nhận); mỗi tầng Nợ phạt nặng hơn (-5% tốc, +8% st nhận). The BOY (mỗi viên trong loạt 6): Phát 1 x0.6 (tổng x3.6); Phát 2–3 x0.42 (tổng x2.5); Phát 4–5 x0.3 (tổng x1.8); nổ ngược Phát 6 tự nhận 4.5 st & Choáng 2.2s.', cost: 170, type: 'evo' },
        { id: 'evo_jack_2', name: 'High Risk, High Reward', desc: 'Chí Mạng x3.0 nhưng đạn The Hand không chí mạng chỉ gây 50% dame. Kích hoạt Luck nhận 1 Khiên. Mỗi tầng Nợ đốt 0.01 HP/s (không dưới 0.25 HP). ĐỔI ĐỜI (mỗi viên trong loạt 6): Phát 1 +(1 + Nợ)/6; Phát 2–3 +Nợ/12. Ra đạn khi đang Nợ -> XÓA SẠCH NỢ; nổ ngay Phát 1 -> Luck 12s x số Nợ. Nổ ngược: tự nhận 2.6 x số Nợ st (tối thiểu như thường). ĐỘC ĐẮC: >= 10 Nợ mà ra đạn Phát 1 -> siêu đạn x100 KHÔNG THỂ NÉ, khóa chết mục tiêu, xuyên mọi tường & khiên. FULL EVO (THÚ VỊ HƠN NỮA!!!): tung xu mỗi 2s; rút The BOY rồi giữ lố thêm mỗi 0.3s -> vay nóng +1 Nợ; The Hand nạp nhanh 1.5s, đạn chí mạng nảy tường 1 lần; bóp cò 0.43s/lần; Độc Đắc chỉ cần >= 7 Nợ; nổ ngược tạo vụ nổ lớn, địch đứng gần chịu chung 100% st.', cost: 330, type: 'evo' },
    ],
    coc: [
        { id: 'evo_coc_1', name: 'Reroll — Đổi Vận', desc: 'Giữ bắn 0.6s để chủ động ReRoll vũ khí (hồi 10s): không ra lại vũ khí đang cầm, làm mới đạn / hồi chiêu và bộ đếm 12s.', cost: 150, type: 'evo' },
        { id: 'evo_coc_2', name: '1 Và 6 — Đỉnh Cao Vận Mệnh', desc: '1) Cường hóa 6 vũ khí: Lục lướt xa hơn, phát thứ 3 mỗi chuỗi xuyên khiên; SMG chỉ cần trúng >= 7 viên là hồi đầy, phạt nạp 2.5s; Pháo băng 3 viên, để lại vùng lửa 2s; Dao lao nhanh hơn, vòng chém to hơn, Chí Mạng 50% & hồi 0.25 HP khi chí mạng; Búp Bê L hồi 3.5s (tia to hơn), R bắn 4 viên làm chậm nhẹ; Súng Vàng xuyên mọi vật cản, nạp 1.8s, trúng địch +$10. 2) XÚC XẮC NỘI TẠI: mỗi lần roll vũ khí lăn kèm 1 nội tại 12s (không trùng lượt trước): ⚀ KHIÊN PHẢN CHẤN (+1 Khiên, tối đa 2; vỡ -> sóng xóa đạn thường 120px, +30% tốc 2s, bắn trả tia 1.0) | ⚁ HUYẾT MẠCH (+0.5 HP / đầy máu +0.75 Giáp Trắng; Hút Máu 25%, hồi máu +30%) | ⚂ HÀN BĂNG (chậm 35% 2s; trúng địch đang chậm 3 lần (Pháo / Búp Bê L / Súng Vàng: 1 lần) -> Đóng Băng 0.75s + 0.5 st chuẩn, hồi 4s) | ⚃ HỎA NGỤC (đốt 0.25 HP/s 3s, tối đa 2 tầng + Xé Giáp +15% st nhận; vệt lửa khi di chuyển +15% tốc, đốt vật triệu hồi) | ⚄ GIÁP GAI (-20% st nhận, miễn Làm Chậm; bị đánh -> phản 35% st bằng tia sét đỏ không thể né, giảm 0.5s hồi ReRoll) | ⚅ HOÀNG KIM (+30% tốc bắn, +40% tốc nạp / hồi chiêu, +25% tốc đạn; trúng địch 35% +$5 (Vàng / Pháo 100%), 20% không tốn đạn). FULL EVO (Bậc Thầy Định Mệnh): mỗi lần roll tung 2 xúc xắc phụ -> 2 nội tại song song, mọi nội tại mạnh hơn 25%; PHÂN ẢNH VŨ KHÍ cầm 1 vũ khí khác chiến đấu bên cạnh (60% st), thừa hưởng 100% nội tại.', cost: 320, type: 'evo' },
    ],
    kusarigama: [
        { id: 'evo_kusa_1', name: 'Huyết Xích Khát Máu', desc: 'Hút Máu 35% -> 65% (cộng dồn với Evo 2). Tích Lũy nạp nhanh hơn 40% (1.5s đầy 5 tầng), hệ số tầng 5 lên x3.5. Đổi Phong Cách chỉ cần giữ 0.3s và không mất tầng Tích Lũy. Chảy Máu cộng dồn tối đa 3 tầng (0.6 HP/s) & làm chậm địch 20%.', cost: 190, type: 'evo' },
        { id: 'evo_kusa_2', name: 'Bất Tử Huyết Ma', desc: 'Hút Máu +30% (chỉ Evo 2: 65%). Cuồng Huyết: ngoài 3s Bất Tử nhận ngay 2.0 Giáp Trắng, Giáp Trắng chỉ tụt 0.15/s (vẫn cần 2s không nhận giáp & không bị đánh), đổi Hút Máu -> Giáp Trắng x3.3; máu thấp đắp thêm 120% lượng hút thành Giáp Trắng. LINH: khi đang hiện Vòng Cảnh Báo nhận 50% Giảm Sát Thương & Miễn Khống Chế. FULL EVO (Tu La Huyết Liêm): Hút Máu 120%; đầy máu thì 50% lượng hút dư thành Giáp Trắng; trong Cuồng Huyết Tích Lũy luôn còn tối thiểu 2 tầng sau khi ra đòn, tầng 5 đạt x4.0; TAM THỨC HỢP NHẤT: Trảm phóng 2 lưỡi liềm chéo, Khóa thu về kéo giật địch trong lốc theo, Linh khi xoay bắn tỏa 8 tia huyết kiếm.', cost: 360, type: 'evo' },
    ],
    the_clock: [
        { id: 'evo_clock_1', name: 'Dây Cót Dư Trữ', desc: 'Băng đạn +1 (5 viên), nạp đạn thường nhanh hơn 25%. Kích hoạt Time Zone: hồi ngay +2 viên & +35% tốc chạy ngang trong lúc ngưng đọng.', cost: 140, type: 'evo' },
        { id: 'evo_clock_2', name: 'Kim Giờ Gia Tốc', desc: 'Hồi Time Zone 14s -> 10s. Kim Giờ Cường Hóa bay nhanh hơn 45%, Làm Chậm 45%. NHẢY KIM: mỗi lần Choáng 3 nhịp mà địch đang bị chậm bởi Kim Giờ -> hồi +1 viên. FULL EVO (Chúa Tể Thời Không — Án Tử 12 Giờ): Dư Chấn mở từ 7 nhịp (khựng 0.6s), KẾT LIỄU chỉ cần 16 nhịp; chủ động tắt sớm Time Zone: mỗi 1s còn dư giảm 1.2s hồi chiêu.', cost: 260, type: 'evo' },
    ],
    prism: [
        { id: 'evo_prism_1', name: 'Lăng Kính Khuếch Đại', desc: 'Phản thường 40% -> 70% dame, phạt khi phản 0.5 -> 0.25 HP. Cửa Sổ Vàng phản 125%. Mở Kính kéo dài 2.5s, hồi chiêu 7s. Đạn bị phản (giữ nguyên bản gốc) tự bẻ góc nhẹ về phía địch.', cost: 155, type: 'evo' },
        { id: 'evo_prism_2', name: 'Gương Vỡ Tái Sinh', desc: 'Đầu hiệp nhận sẵn 1 Khiên Kính Lấp Lánh. Cửa sổ phản ngược Lazer Xuyên Phá 0.125s -> 0.2s. Kính vỡ bắn 5 mảnh kính (0.35 dame mỗi mảnh). FULL EVO (Thần Quang Vạn Tượng — Bất Hoại Lăng Kính): miễn hoàn toàn phạt máu khi phản; phản thường 100% dame; Cửa Sổ Vàng phản 150% + đạn gốc bị phản tăng tốc cực đại (x1.8).', cost: 290, type: 'evo' },
    ],
    wind: [
        { id: 'evo_wind_breeze_1', name: 'Thuận Chiều Gió Thổi', desc: 'Ngưng Phong tích nhanh hơn 40% (~2.5s đạt x2.5), phát tích đầy XUYÊN THẤU vật cản. Liên Phong tối đa 8 tầng (+120% tốc bắn & +100% tốc nạp); ở tầng tối đa mỗi phát bắn +15% tốc chạy. Bắn phát Ngưng Phong (>=50%) nhận ngay 3 tầng Liên Phong.', cost: 140, type: 'evo' },
        { id: 'evo_wind_breeze_2', name: 'Vô Hình Phong Thể', desc: 'Hóa Gió hồi 4s, duy trì tối đa 5s. Mỗi viên đạn địch bay xuyên qua luồng gió: -0.5s hồi chiêu, +1 đạn, +25% Ngưng Phong. Hiện hình nổ vòng gió đẩy lùi đạn thường ở gần; Cuồng Phong Tốc Xạ 3.5s (+75% tốc bắn). FULL EVO (Tinh Linh Gió — Cơn Gió Vĩnh Cửu): phát Ngưng Phong chỉ tiêu 50% lượng tích; Hóa Gió lướt qua đạn nhỏ của địch sẽ làm lệch/xóa sổ chúng, lướt đủ 2s rồi hiện hình nhận 1 Khiên Gió 4s; mỗi 6 viên trúng địch giảm 1.5s hồi Hóa Gió.', cost: 260, type: 'evo' },
    ],
    the_adapter: [
        { id: 'evo_adapter_1', name: 'Học Sâu Thời Gian Thực', desc: 'Vòng Xoay Thích Ứng tối đa 6 -> 8 nấc (48% Giảm Sát Thương, +0.96 dame). Tự xoay mỗi 2.5s thay vì 3.5s. Mỗi khi địch dùng Kỹ năng Giữ Bắn: +1 nấc ngay & +1 tầng Lộ Điểm Yếu lên địch.', cost: 170, type: 'evo' },
        { id: 'evo_adapter_2', name: 'Phá Giải Hoàn Toàn', desc: 'Lộ Điểm Yếu tối đa 5 -> 7 tầng (+49% sát thương nhận, -28% tốc đạn/nạp đạn của địch). Từ 4 tầng trở lên: mỗi phát bắn thường trúng hút +0.15 HP & cướp 10% tốc chạy ngang của địch trong 1.5s. FULL EVO (Thần Cơ Bất Bại): đầu hiệp có sẵn 2 nấc & địch bị gắn sẵn 1 tầng; TRẠNG THÁI HOÀN MỸ (8/8 nấc): đạn thường to gấp rưỡi, xuyên vật cản, mỗi 6s tự tạo 1 lớp Khiên Thích Ứng, đòn trúng địch đủ 7 tầng nổ thêm 0.4 sát thương chuẩn.', cost: 320, type: 'evo' },
    ],
    tinh: [
        { id: 'evo_tinh_1', name: 'Ánh Nhìn Áp Chế', desc: 'Khó Chịu tối đa 10 -> 15. Đi bộ chỉ cần 120px trong 1.2s là bị tính Khó Chịu. Tầng Ngưng tồn tại 7s; mỗi tầng Ngưng làm địch nhận thêm +10% sát thương từ Tỉnh. Địch đứng im quá 2.5s -> +1 Khó Chịu mỗi giây.', cost: 160, type: 'evo' },
        { id: 'evo_tinh_2', name: 'Lĩnh Vực Tĩnh Lặng', desc: 'Đạn Cấm Chế chỉ tốn 4 Khó Chịu. Vùng Cấm Chế r155, 5s, rút 0.3 HP/s & đạn địch bắn từ trong vùng chậm 35%. Địch bị Choáng do 3 tầng Ngưng -> Tỉnh hồi đầy đạn, +1 Khiên, phát bắn kế tiếp Chí Mạng x2. FULL EVO (Tuyệt Đối Tĩnh Lặng): Đạn Cấm Chế trúng trực tiếp +1 tầng Ngưng; địch trong vùng hoặc >= 2 tầng Ngưng -> vật triệu hồi của địch chậm 50%.', cost: 300, type: 'evo' },
    ],
    diep_thanh_phong: [
        { id: 'evo_dtp_1', name: 'Khí Lưu Tuần Hoàn', desc: 'Gió tối đa 130, hồi Gió +30%. Giữ đổi Thế Quạt 0.3s -> 0.18s; Đổi Khí Áp hồi 9s -> 7s và mỗi lần đổi nhận 1 Khiên Gió. CỘNG HƯỞNG PHONG BẠO mạnh hơn: bán kính x1.25 -> x1.5, hút địch mạnh hơn. Phong Vũ: Vòng Cảnh Báo 1.0s. Giữ 0.35s trên không để lại vòng: hoàn 10 Gió & +25% tốc 1.5s.', cost: 185, type: 'evo' },
        { id: 'evo_dtp_2', name: 'Phong Thần Giáng Thế', desc: 'Thuận Phong: Cơn Lốc Lớn nổ ở tường bắn trả toàn bộ đạn đã nuốt thành lưỡi gió tự ngắm. Bão Hòa: Loạn Phong mỗi 10s; Lốc Nuôi hút đạn địch để lớn nhanh. Nghịch Phong: Toàn Phong sau 4.5s, Gió Cắt cộng dồn 3 tầng & -40% hồi máu địch; Cửu Thiên chỉ cần 2.8s để đạt Đại Bão Tố, Ảo Ảnh giữ 100% uy lực, Vòng Cảnh Báo để lại tự nuôi 3s với 85% hiệu quả. FULL EVO (Vạn Lý Trường Phong — Thiên Nhân Hợp Nhất): ở Bão Hòa hưởng thêm 30% nội tại Thuận & Nghịch Phong; Đổi Khí Áp giữ buff vùng cũ 2.5s; chiêu đặc biệt Thuận Phong Vũ chỉ cần 2 Nhịp; Khiên Gió vỡ phóng 3 Lốc Nhỏ truy kích (0.3 dame) & hồi 15 Gió.', cost: 350, type: 'evo' },
    ],
    railgun: [
        { id: 'evo_rail_1', name: 'Cuộn Cảm Siêu Dẫn', desc: 'Cầu Năng Lượng (Nội tại & trong Vùng Điện Tích) tự nạp nhanh hơn 35%: 0.65s Xuyên Vật Thể, 1.3s Xuyên Giáp-Khiên, 2.0s hóa LAZER. Khi giữ 1 cầu lơ lửng trước mặt: +20% tốc chạy ngang và vẫn nạp đạn trong băng như bình thường.', cost: 155, type: 'evo' },
        { id: 'evo_rail_2', name: 'Lưới Điện Cao Thế', desc: 'Vùng Điện Tích hồi 15s -> 11s, tồn tại 6s; vừa mở vùng tự tạo miễn phí 1 Cầu Năng Lượng trước mặt. Giữ 1.0s Khoá Mục Tiêu bắn 4 viên liên tiếp, trúng đích Làm Chậm 30% 1.2s. Địch lao cận chiến mặt đất chạm vùng -> bị giật điện chặn đứng, hất về làn cũ, 1.0 st & Choáng 1.25s. FULL EVO (Pháo Điện Từ Hủy Diệt — Bão Từ Trường): QUÁ TẢI (mốc 4.0s) — cầu trúng đích nổ xung +0.5 st AoE & TÊ LIỆT (khoá Giữ Bắn của địch 1s); HOÀN NĂNG LƯỢNG — mỗi 2 đạn địch bị bắt trong vùng: +0.25 HP & -1s hồi Vùng; BẮT TOÀN BỘ — vùng bắt mọi loại đạn (kể cả siêu đạn bị loại trừ: Fuga, chém Sukuna, Tím/Lam Gojo, Hư Ảnh Bão, quyền phong...), giữ đạn gốc trong cầu và phóng trả nguyên bản (hình, hook, hiệu ứng), st x1.0 -> x2.0 theo mức nạp.', cost: 290, type: 'evo' },
    ],
    skinwalker: [
        { id: 'evo_skin_1', name: 'Gen Tiến Hóa Cực Hạn', desc: 'Cường hóa Hình Thái Chính. 🩸 Phá Giáp: đạn 1.1 + 8% Máu tối đa, giảm st cận chiến 45%, địch đối diện -35% tốc bắn. 👁 Hư Không: miễn nhiễm 100% Làm Chậm, phá vật triệu hồi +0.25 HP & +1 đạn, đạn để lại vệt hư không xóa 1 đạn thường của địch. 🕸 Tróc Ảnh: 3 đạn, nanh bám lâu hơn (1s), Bắt Tốc +0.3 tốc/s, Rách Cơ 1.2 st chuẩn + Khóa Chân 0.75s. ☣ Độc Thực: Trọng Thương -75% hồi máu, hấp thụ 40%, chỉ cần địch vỡ 2 Khiên -> +1 Khiên.', cost: 150, type: 'evo' },
        { id: 'evo_skin_2', name: 'Kết Hợp Song Thể — Thay Da', desc: 'Đầu hiệp Thay Da theo Vai Trò Phụ của địch (1 vai trò: nhận luôn; >=2: gacha; 0: không gì). Lớp Da Phụ ~50% hiệu ứng gốc: Phá Giáp +0.5 HP, đạn +2.5% Máu tối đa, -15% st khi địch áp sát, -12% tốc bắn đối diện | Hư Không +0.2 tốc, x2 dame lên vật triệu hồi, -50% st Vũng, phá vật +0.06 HP | Tróc Ảnh: đạn bẻ lái nhẹ vào địch đang chạy, chậm 10%, 0.35 st chuẩn khi địch Lướt | Độc Thực: độc 0.125 HP/s 2s, -30% hồi máu, hấp thụ 12.5%. FULL EVO (Apex Skinwalker): Da Phụ 80% sức mạnh; địch thuần 1 vai trò -> nhân đôi Hình Thái Chính +35% hiệu lực; lần đầu tụt dưới 25% máu: LỘT BỎ LỚP DA CŨ — xóa khống chế, lướt ẩn thân bất tử 1.25s, hồi 1.5 HP, đầy đạn.', cost: 280, type: 'evo' },
    ],
    fire_cannon: [
        { id: 'evo_fc_1', name: 'Hỏa Diệm Sơn', desc: '+1 Máu tối đa. Vùng lửa rộng hơn 15%, cháy 3.5s, dame x1.5. Cứ 2 vùng thì 1 vùng là ĐẠI HỎA: rộng hơn 60%, cháy 5s, dame x3. Hỏa Cầu to hơn.', cost: 170, type: 'evo' },
        { id: 'evo_fc_2', name: 'Bạo Viêm', desc: 'x1.4 Dame lên kẻ đang cháy. Đốt mạnh hơn (0.08 mỗi nhịp mỗi tầng). Đốt cộng dồn tới 3 tầng (đứng trong vùng lửa +1 tầng mỗi giây). Hỏa Cầu trúng địch đang cháy -> KÍCH NỔ toàn bộ tầng Đốt (0.35 dame mỗi tầng). FULL EVO: vùng lửa gần nhau HỢP NHẤT thành TƯỜNG LỬA (dài, cháy 6s, dame x1.5), Kích Nổ +20%, mỗi 7s HỎA NGỤC: dựng vùng lửa dưới chân địch & Đốt 3 tầng.', cost: 300, type: 'evo' }
    ],
    idol: [
        { id: 'evo_idol_1', name: 'Chuyến Lưu Diễn Toàn Cầu', desc: 'CẦN ≥ 6 FAN (tụt dưới 6 -> tạm khóa). CD Buổi Trình Diễn 30s -> 22s; giữ mở Sân Khấu 1.0s -> 0.6s. Giữ đổi Phong Cách 0.5s -> 0.25s, mỗi lần đổi giảm 1.0s CD của Phong Cách vừa chuyển tới. Fan bền hơn: phải nhận 3 sát thương (thay vì 2) mới mất 1 Fan. Đạn Sóng Âm hồi nhanh 0.4s -> 0.3s.', cost: 140, type: 'evo' },
        { id: 'evo_idol_2', name: 'Hiện Tượng Mạng', desc: 'CẦN ≥ 12 FAN (tụt dưới 12 -> tạm khóa). Cứ mỗi 2 Fan +2% Sát thương & +1.5% tốc chạy ngang (tối đa ở 20 Fan: +20% / +15%). Lazer Tâm Điểm +0.4 st (1.5 -> 1.9). Ba Phong Cách tách thành 3 CD riêng (combo Tim -> Lazer -> Vũ Đạo). PHÁ MÊ mạnh hơn: đòn phá Mê Hoặc ×2 (thay vì ×1.25/×1.5) sát thương chuẩn. FULL EVO (Huyền Thoại Sân Khấu, duy trì ≥ 18 Fan): Buổi Trình Diễn = 100% Sân Khấu đã chọn + 50% của 2 Sân Khấu còn lại; mỗi 5s khi Sân Khấu mở ném về làn Idol 1 Hộp Quà Fan (+0.4 HP & +20 Náo Nhiệt) và 1 Lightstick Phát Nổ xuống vị trí địch (cảnh báo 0.8s, 1.0 st + chậm 30%).', cost: 260, type: 'evo' },
    ],
    dynamite: [
        { id: 'evo_dyn_1', name: 'Kho Thuốc Nổ Mở Rộng', desc: '+1 bó (2 đạn). Ném Cao bay nhanh hơn 30%. Bó tồn tại 6s -> 9s, tối đa 2 -> 3 bó. Tầm Nổ Lan +40% (196px).', cost: 150, type: 'evo' },
        { id: 'evo_dyn_2', name: 'Thuốc Nổ Nhiệt Nhôm', desc: 'Bó bị kích nổ sớm (Nhấp Bắn / Nổ Lan): bán kính nổ +35%, sát thương 2.2. Bó đang DÍNH trên xe địch bị Nhấp Bắn kích sớm -> Choáng 0.6s. FULL EVO (Vua Mỏ Vàng): bó tồn tại 12s, tối đa 5 bó, +1 bó nữa (3 đạn), x5 sát thương lên công trình / vật triệu hồi; mỗi bó nổ rơi +$5 và để lại Khói Đen làm chậm 30% trong 2s.', cost: 280, type: 'evo' },
    ],
    twin_gun: [
        { id: 'evo_twin_1', name: 'Nòng Xoay Liên Thanh', desc: '+2 đạn (thành 8 phát) và tốc độ nạp đạn nhanh hơn 30%.', cost: 160, type: 'evo' },
        { id: 'evo_twin_2', name: 'Đạn Từ Tính', desc: 'Nếu chỉ trúng 1 trong 2 viên: viên trúng đẩy lệch nhẹ kẻ địch sang ngang về phía đường bay của viên còn lại. FULL EVO: mỗi phát bắn thứ 3 bắn kèm viên đạn thứ 3 ở chính giữa (xuyên vật cản).', cost: 290, type: 'evo' },
    ],
    mortar: [
        { id: 'evo_mortar_1', name: 'Thuốc Phóng Áp Suất Cao', desc: 'Thời gian đạn rơi (vòng cảnh báo) 0.85s -> 0.65s. +1 đạn (thành 4 quả) và tốc độ nạp đạn nhanh hơn 25% (so với nạp gốc đã chậm đi 15%).', cost: 160, type: 'evo' },
        { id: 'evo_mortar_2', name: 'Đạn Cối Nhiệt Nhôm', desc: 'Mỗi quả bắn thường nổ xong để lại Hố Đạn Nóng Đỏ (65px) trên làn địch 2.5s: đốt 0.2 HP/s & làm chậm 25%. Hồi chiêu Mưa Pháo Rải Thảm 10s -> 7s. FULL EVO (Pháo Đài Bầu Trời): mỗi phát bắn thường thứ 3 là Đại Pháo Cối (vòng 90px, 1.8 Dame), chạm đất nảy 2 Đạn Chùm sang Trái/Phải ±70px (nổ sau 0.35s, 0.6 Dame/quả). Mỗi lần Hồng Tâm: +0.3 Giáp Trắng & giảm 1.0s hồi chiêu Rải Thảm.', cost: 290, type: 'evo' },
    ],
    batter: [
        { id: 'evo_bat_1', name: 'Gậy Nhôm Siêu Nhẹ', desc: 'Hồi chiêu Vung Gậy 4.5s -> 3.0s, cung vung rộng hơn, +20% tốc chạy trong 1.5s sau khi vung.', cost: 160, type: 'evo' },
        { id: 'evo_bat_2', name: 'Grand Slam', desc: 'Home Run: đạn bay ngược to gấp rưỡi, xuyên vật cản, tặng Batter Khiên Bóng Chày 2s. FULL EVO: 1 cú vung phản TẤT CẢ đạn địch trong tầm và thưởng +$5 mỗi Home Run.', cost: 290, type: 'evo' },
    ],
    hellrider: [
        { id: 'evo_hell_1', name: 'Bộ Tăng Áp Vô Cấp', desc: 'Gia tốc khi chạy ngang nhanh hơn 50% (0.8s đạt tối đa). Mỗi 0.2 tốc vượt 3.0 cho +0.09 sát thương (thay vì +0.07). Mỗi lần Drift chạm tường: +1 đạn và +0.6 tốc bứt phá (1.5s).', cost: 160, type: 'evo' },
        { id: 'evo_hell_2', name: 'Bánh Xe Bất Khuất', desc: 'Trần tốc chạy 5.6 -> 6.2 (Nitro vượt 7.5). Khi Bốc Lửa (tốc >= 4.8): MIỄN NHIỄM Làm Chậm, giảm sát thương nhận 25% -> 35%. FULL EVO (Ác Quỷ Tốc Độ): mỗi Drift chạm tường / mỗi Rồ Ga Nitro phun 2 Cầu Lửa ống xả (50% sát thương đạn); tốc >= 6.0 đạn xuyên khiên 50%.', cost: 290, type: 'evo' },
    ],
    collector: [
        { id: 'evo_col_1', name: 'Bộ Sưu Tập Mở Rộng', desc: 'Hồi chiêu Khui Kho Vũ Khí 12s -> 6s. Mỗi lần đổi đạn: +25% tốc chạy 1.5s và 2 phát đầu +30% sát thương. Băng đạn mọi loại +1 viên, nạp nhanh hơn 25%.', cost: 160, type: 'evo' },
        { id: 'evo_col_2', name: 'Triển Lãm Hologram', desc: 'Hologram gọi mỗi 1.5–4.5s (thay vì 2–8s), sát thương 100% (thay vì 70%) và mang hiệu ứng Evo 1 của body gốc (Lazer Xuyên tia to x3, Sniper 25% Raycast, Lazer Pháo tia Nóng Đỏ...). Mỗi lần Khui Kho gọi ngay thêm 1 Hologram. FULL EVO (Bảo Tàng Sống): mỗi lần gọi có 50% ra CÙNG LÚC 2 Hologram ở 2 vị trí; đạn Khui Kho mang hiệu ứng FULL EVO của body gốc.', cost: 290, type: 'evo' },
    ],
    the_admin: [
        { id: 'evo_admin_1', name: 'Mở Rộng Cổng Lập Trình', desc: 'Mỗi Luật gắn tối đa 2 Điều Kiện + 2 Kết Quả. Hồi chiêu /execute 8s -> 5.5s. Đầu mỗi hiệp nhận thêm +$15 ngân sách hệ thống.', cost: 160, type: 'evo' },
        { id: 'evo_admin_2', name: 'Quyền Quản Trị Cấp Cao', desc: 'Tối đa 5 Luật, mỗi Luật 3 ĐK + 3 KQ. Mở khóa 8 ĐK mới (13-18, 25 Trúng 1 Hit, 29 Nhận Sát Thương) và 11 KQ mới (13-16, Vùng Axit, Vô Hình, Bất Tử 1s, Bản Sao, Vùng Phản Đạn, Không Kích). Mọi ĐK cơ bản nhạy hơn 25%. ĐỒNG BỘ +40% (thay vì +25%). FULL EVO (Đấng Sáng Tạo): VÔ HẠN Luật & khe ĐK/KQ, mở 3 ĐK Lớn (19-21) + 5 KQ Lớn (/ban, /godmode, /sudo_jackpot, Phân Ảnh Chém, Phân Ảnh Lazer), tặng miễn phí 1 ĐK/KQ Lớn, hồi chiêu mọi KQ −25%.', cost: 290, type: 'evo' },
    ],
    phao_dien: [
        { id: 'evo_pd_1', name: 'Cao Áp', desc: 'Cột điện rộng 60px -> 90px. Điện Tích đầy sau 1.3s (thay vì 2s).', cost: 150, type: 'evo' },
        { id: 'evo_pd_2', name: 'Giáp Điện Cao Thế', desc: 'Cứ 2s phóng điện liên tục nhận 1 lớp Giáp Điện (tối đa 3): mỗi lớp giảm 10% sát thương nhận; đòn NỔ bị vô hiệu hoàn toàn (tốn 1 lớp). Ngừng phóng thì mất dần 1 lớp mỗi 2s. Điện Tích lên ≥ 60% -> địch NHIỄM ĐIỆN: EMP 0.5s (vẫn bắn đạn thường nhưng tắt nội tại / Skill / Nộ), hồi 4s. FULL EVO (Siêu Dẫn): không còn Quá Tải (cạn năng lượng vẫn phóng với 50% sát thương), Điện Tích tối đa 130%, sét lan 4 bước.', cost: 240, type: 'evo' },
    ],
    anh_kiem: [
        { id: 'evo_ak_1', name: 'Bộ Pháp Vô Ảnh', desc: 'Lướt Ảnh xa hơn (60px -> 90px), hồi 1.8s (thay vì 2.5s). Phát bắn đầu tiên sau khi lướt +60% sát thương. Đạn bay nhanh hơn 15%.', cost: 140, type: 'evo' },
        { id: 'evo_ak_2', name: 'Phong Ấn Kiếm', desc: 'Đoạt Kiếm Câm Lặng 0.75s (thay vì 0.25s). Địch đang Câm Lặng -> bạn +25% sát thương. Đoạt Kiếm cộng thêm 2s hồi Skill của địch. FULL EVO (Kiếm Thánh): Đoạt Kiếm hồi 3s, Đoạt Kiếm thành công làm mới Lướt Ảnh, +20% sát thương.', cost: 220, type: 'evo' },
    ],
    kinh_hoa: [
        { id: 'evo_kh_1', name: 'Liên Hoa Kính Thủy Họa', desc: 'Phần HOA TRONG KÍNH: mỗi nhát Bóng Hoa tạo 1 LIÊN HOA KÍNH bay quanh nửa sân của bạn (tối đa 3). Lớn dần theo tuổi: 0–4s chỉ bay; 5–9s bay nhanh hơn và bắn đạn; từ 10s cứ 4s NỞ bắn đạn ra 8 hướng. Liên Hoa có máu, bị phá thì nổ ra 6 viên đạn. Phần TRĂNG TRONG NƯỚC: trong lúc là bản sao, gọi 2 VẬT TRIỆU HỒI GƯƠNG ngẫu nhiên (Kính Pháo bắn đạn, Kính Thuẫn chặn đạn trước mũi xe, Kính Liên trôi sang làn địch rồi nổ); mỗi con sống 10s (có thể bị phá), con mới xuất hiện sau 5s.', cost: 160, type: 'evo' },
        { id: 'evo_kh_2', name: 'Kính Nguyệt Song Chiếu', desc: 'Mảnh gương của Bóng Hoa PHẢN đạn địch trở lại (80% dame) thay vì chỉ chặn. Trăng Trong Nước chỉ cần giữ 0.6s, kính máu 35% máu tối đa địch. Kính vỡ -> mảnh gương bắn toả về phía địch (7 mảnh, mỗi mảnh 45% dame). FULL EVO (MÃN NGUYỆT): Liên Hoa tối đa 5, gọi 3 vật triệu hồi gương; mỗi lần đổi dạng hoa (hoặc đổi dạng bản sao) +1 tầng ÁNH GƯƠNG: +6% sát thương, tối đa 5 tầng (4s không đổi dạng thì mất hết).', cost: 260, type: 'evo' },
    ],
    ho_ly: [
        { id: 'evo_hl_1', name: 'Cửu Vĩ Sơ Khai', desc: 'Lửa Hồ Ly: mỗi đợt gọi / phóng 4 ngọn (thay vì 3), giữ tối đa 12 ngọn (thay vì 9). Lửa +20% sát thương, mỗi ngọn trúng +30% Mê Hồn (thay vì 25%). Phá Mê ×1.45 (thay vì ×1.4). Xe mọc thêm 2 đuôi cáo.', cost: 150, type: 'evo' },
        { id: 'evo_hl_2', name: 'Hồ Hỏa Lưu Tinh', desc: 'Phi Hồ hồi 5s (thay vì 6s). Lửa Hồ Ly tự xuất hiện mỗi 6s (thay vì 10s). HÚT HỒN rộng hơn: dải ±40px (thay vì ±22px). Lướt để lại VỆT LỬA CÁO 1.5s trên làn: đốt tối đa 4 viên đạn thường của địch bay qua, mỗi viên đốt phụt lại 1 đốm lửa nhỏ (0.25 dame + 5% Mê Hồn); địch chạm vệt lửa bị bỏng nhẹ. Phá Mê ×1.45 (thay vì ×1.4). FULL EVO (Hồ Hỏa Cửu U): mỗi đợt 5 ngọn lửa, Mê Hồn Dẫn kéo dài 3s, Phá Mê ×1.65, mỗi lần Mê Hồn Dẫn kích hoạt -> Phi Hồ hồi ngay.', cost: 230, type: 'evo' },
    ],
    ninja: [
        { id: 'evo_nja_1', name: 'Ảnh Bộ', desc: 'Chuỗi phi tiêu 4 chiếc (thay vì 3). Tập Trung kéo dài 4s (thay vì 2s). Nhát chém lao 1.5 dame (thay vì 1.2). Chém đôi đạn khi Tập Trung chỉ nhận 10% sát thương (thay vì 25%). Khăn choàng dài hơn, giáp vai gai bạc.', cost: 150, type: 'evo' },
        { id: 'evo_nja_2', name: 'Tâm Kiếm', desc: 'Rút Kiếm hồi 9s (thay vì 10s); mỗi viên đạn chém đôi trong Tập Trung giảm 0.33s hồi lần sau (tối đa −4s). Nhát chém lao XUYÊN qua địch (lướt ra sau lưng), vùng chém rộng hơn và xuyên khiên. Mang song kiếm. FULL EVO: MIỄN sát thương khi chém đạn trong Tập Trung.', cost: 260, type: 'evo' },
    ],
};

// ==========================================
// KHOÁ FULL EVO: các body có Full Evo quá mạnh phải mua thêm 1 thẻ "FULL EVO"
// (chỉ xuất hiện trong Shop khi đã có đủ Evo 1 + Evo 2). Body không có trong bảng:
// Full Evo vẫn tự kích hoạt khi có đủ 2 Evo như cũ.
// ==========================================
// GIÁ GỐC của 8 body đầu tiên được giữ nguyên; các body còn lại: round(evo2 x 0.6 / 10) x 10, kẹp $150-260.
const FULL_EVO_GATE = {
    steel_hook: 220,   // Móc Thép
    tank: 250,         // Full Evo ~99% thắng trong mô phỏng
    one_punch: 250,
    gemini: 220,
    kusarigama: 220,
    blood_lord: 200,   // Full Evo nhảy vọt mạnh nhất (+42% tỉ lệ thắng)
    genius: 200,
    psychokinesis: 180,
    batter: 170,
    hellrider: 170,
    collector: 180,
    the_admin: 180,
};
// MỌI body (trừ basic: dạng MAIN tự có Full Evo) đều phải mua thẻ FULL EVO
for (const body in EVOLUTIONS) {
    if (body === 'basic' || FULL_EVO_GATE[body] || EVOLUTIONS[body].length < 2) continue;
    const evo2 = EVOLUTIONS[body][1].cost || 260;
    FULL_EVO_GATE[body] = Math.max(150, Math.min(260, Math.round(evo2 * 0.6 / 10) * 10));
}
for (const body in FULL_EVO_GATE) {
    if (!EVOLUTIONS[body]) continue;
    // Mô tả Evo có nhắc Full Evo -> ghi chú cần thẻ FULL EVO
    EVOLUTIONS[body].forEach(e => { if (/full\s*evo/i.test(e.desc)) e.desc += ' (🔒 Full Evo cần mua thêm thẻ ★ FULL EVO ★ — chỉ bày bán khi đã có bất kỳ 2 Evo)'; });
    EVOLUTIONS[body].push({
        id: 'evo_' + body + '_full', name: '★ FULL EVO ★', cost: FULL_EVO_GATE[body], type: 'evo', fullEvoGate: true,
        desc: 'Mở khoá sức mạnh FULL EVO của body này (có Evo 1 + Evo 2 vẫn CHƯA đủ — phải mua thêm thẻ này mới kích hoạt Full Evo).'
    });
}
// Khung Evo 3/4: chỉ body đã khai báo mới có thêm thẻ; basic chỉ có Evo 3/4 + 2 Evo đặc biệt ở dạng MAIN.
const FEATURE_EVO34 = window.FEATURE_EVO34 !== false;
const FULL_EVO_COMBOS = {};
const EVO_PATH_CONFIG = { damagePerEvo: 0.12, hpTotals: [0, 3, 5, 6, 10], reductionPerEvo: 0.04, speedPerEvo: 0.03, ccPerEvo: 0.07 };
const MAIN_EVO_RESERVED = { body: 'basic', slots: [1, 2, 3, 4], combo: '1+2+3+4', specialSlots: ['main_1', 'main_2'] };
for (const body in EVOLUTIONS) {
    EVOLUTIONS[body].filter(e => !e.fullEvoGate).forEach((e, i) => { e.evoSlot = i + 1; });
}
if (FEATURE_EVO34) {
    const list = EVOLUTIONS.big_bullet;
    list.splice(list.findIndex(e => e.fullEvoGate), 0,
        { id: 'evo_big_3', evoSlot: 3, name: 'Ôm Bóng', desc: 'Giữ Bắn: ôm cầu trước mũi xe để nuốt đạn địch, cầu lớn dần. Nhả Bắn: sút cầu đi; tốn 1 đạn.', cost: 140, type: 'evo' },
        { id: 'evo_big_4', evoSlot: 4, name: 'Cú Sút Bẻ Lái', desc: 'Mở nút Skill: bẻ mọi cầu đang bay về phía địch, thêm 1 lần nảy (CD 9s). Đầy Nộ: HÀNH TINH lăn qua làn địch, ăn đạn và nổ mảnh khi chạm biên.', cost: 150, type: 'evo',
          skill: { name: 'Cú Sút Bẻ Lái', cooldown: 9, ultimateName: 'HÀNH TINH', ultimateTicks: 240, rageTime: 0.5, rageDamage: 0 } });
    FULL_EVO_COMBOS.big_bullet = {
        '1+2': { legacy: true, desc: 'Xuyên thấu sau lần nảy thứ 2 và nổ mảnh 360°.' },
        '1+3': { desc: 'Cầu đang ôm lớn gấp rưỡi.', holdSize: 1.5 },
        '2+3': { desc: 'Mỗi đạn nuốt cho cầu thêm 1 lần nảy.' },
        '1+2+3+4': { legacy: true, desc: 'Hành Tinh nảy 3 lần giữa hai biên.', planetBounces: 3 }
    };
}
// CƠ BẢN — dạng MAIN: Evo 3/4 có sẵn (không tốn ô) + 2 Evo MAIN đặc biệt bày bán (không tính ô).
// Bản Cơ Bản thường không thấy / không mua được các thẻ này (mainOnly).
function evoIsMainBasic(p) { return !!p && p.weapon === 'basic' && !!(p.mainEgg || p.mainAwakened || p.isMainChar); }
const MAIN_ONLY_EVOS = ['evo_basic_3', 'evo_basic_4', 'evo_basic_main_1', 'evo_basic_main_2'];
if (FEATURE_EVO34) {
    EVOLUTIONS.basic.push(
        { id: 'evo_basic_3', evoSlot: 3, mainOnly: true, name: 'Bước Chân Chính Diện', cost: 150, type: 'evo',
          desc: 'MAIN (có sẵn): chạm đúp ← / → để Lướt ở MỌI hiệp (hồi 2.5s); 0.15s đầu lướt xuyên đạn.' },
        { id: 'evo_basic_4', evoSlot: 4, mainOnly: true, name: 'Đạn Hợp Nhất', cost: 200, type: 'evo',
          desc: 'MAIN (có sẵn) — Skill (CD 10s): dồn toàn bộ đạn trong băng thành 1 viên Hợp Nhất khổng lồ xuyên thấu (dame = tổng × 0.8, tối đa ×1.8 phát thường). Nộ: nhận sát thương + NÉ SÁT (đạn địch lướt qua trong 20px: +6). Tuyệt Kỹ LỬA CHƯA TÀN: bật Cơ Hội Cuối 6s ở bất kỳ hiệp nào (tốc +20%, đạn Hợp Nhất, +1 khiên), kết thúc bằng một Hợp Nhất cỡ nửa sân (cảnh báo trước); kết liễu địch ≤25% máu.',
          skill: { name: 'Đạn Hợp Nhất', cooldown: 10, ultimateName: 'LỬA CHƯA TÀN', ultimateTicks: 480, rageTime: 0.5, rageDamage: 6 } },
        { id: 'evo_basic_main_1', mainOnly: true, mainSpecial: true, name: '✦ Hào Quang Nhân Vật Chính', cost: 220, type: 'evo',
          desc: 'Evo MAIN (không tính ô): mỗi lần NÉ SÁT +1 Hào Quang (tối đa 5, trúng đòn mất 1 tầng): +6% dame & tốc mỗi tầng. Đủ 5 tầng: ánh đèn sân khấu rọi xuống — phát kế tiếp là Hợp Nhất (to, xuyên, làm chậm, nổ lan) + hồi 1 khiên.' },
        { id: 'evo_basic_main_2', mainOnly: true, mainSpecial: true, name: '✦ Ký Ức Thứ Hai', cost: 260, type: 'evo',
          desc: 'Evo MAIN (không tính ô): sau khi HỒI ỨC đã dùng, mỗi hiệp thắng +1 Mảnh Ký Ức; đủ 2 mảnh -> HỒI ỨC nạp lại MỘT lần (bị hạ gục: hồi sinh 50% máu, bất tử 1.5s, không thức tỉnh thêm).' }
    );
    FULL_EVO_COMBOS.basic = {
        '1+2': { legacy: true, desc: 'Full Evo nguyên bản.' },
        '1+2+3+4': { legacy: true, desc: 'MAIN: Đạn Hợp Nhất của Skill nổ lan + làm chậm; Lửa Chưa Tàn kéo dài 8s.' }
    };
}
// Ẩn hẳn khỏi shop (không phải chỉ khoá): thẻ chỉ dành cho MAIN khi xe không phải MAIN; Evo 3/4 MAIN đã có sẵn.
function evoShopHidden(p, e) { return !!(e && e.mainOnly && (!evoIsMainBasic(p) || !e.mainSpecial)); }
function fullEvoGateId(body) { return FULL_EVO_GATE[body] ? 'evo_' + body + '_full' : null; }
function bodyEvos(body) { return (EVOLUTIONS[body] || []).filter(e => !e.fullEvoGate && !e.mainSpecial); }
function ownedEvos(p, body = p && p.weapon) { return p ? bodyEvos(body).filter(e => typeof p.hasUpgrade === 'function' ? p.hasUpgrade(e.id) : (p.upgrades || []).includes(e.id)) : []; }
function evoSlots(p) {
    if (!FEATURE_EVO34) return 4;
    if (p.hasGear && p.hasGear('gear_evo_path_p')) return 4;
    return p.hasGear && p.hasGear('gear_evo_again_p') ? 3 : 2;
}
function fullEvoCombo(p, body = p && p.weapon) {
    if (!p) return null;
    const owned = ownedEvos(p, body);
    if (owned.length < 2) return null;
    if (FEATURE_EVO34 && owned.length >= 4 && ((p.hasGear && p.hasGear('gear_evo_path_p')) || (body === 'basic' && evoIsMainBasic(p)))) return '1+2+3+4';
    const ids = owned.map(e => e.id);
    const order = [...new Set([...(p.evoOrder || []), ...(p.upgrades || []), ...ids])].filter(id => ids.includes(id));
    return order.slice(0, 2).map(id => owned.find(e => e.id === id).evoSlot).sort((a,b) => a-b).join('+');
}
function hasFullEvo(p, body = p && p.weapon) {
    if (!p || typeof p.hasUpgrade !== 'function' || ownedEvos(p, body).length < 2) return false;
    const gate = fullEvoGateId(body);
    return !gate || p.hasUpgrade(gate);
}
function evoPurchaseLock(p, e) {
    if (!e) return null;
    if (!FEATURE_EVO34 && e.evoSlot > 2) return 'Chưa bật Evo 3/4';
    if (e.mainOnly) return !evoIsMainBasic(p) ? 'Chỉ dành cho dạng MAIN' : (e.mainSpecial ? null : 'MAIN có sẵn');
    if (e.fullEvoGate) return ownedEvos(p).length >= 2 ? null : 'Cần có bất kỳ 2 Evo';
    if (FEATURE_EVO34 && !p.hasUpgrade(e.id) && ownedEvos(p).length >= evoSlots(p)) return 'Hết ô Evo — cần G.E.A.R Lăng Kính';
    return null;
}
function evoShopAvailable(p, e) { return !evoPurchaseLock(p, e); }
function fullEvoDescription(p, e) {
    if (!e.fullEvoGate) return e.desc;
    const key = fullEvoCombo(p), combo = (FULL_EVO_COMBOS[p.weapon] || {})[key];
    const budget = typeof EvoBodyKit !== 'undefined' && EvoBodyKit.bodies[p.weapon] && EvoBodyKit.bodies[p.weapon].balance && (EvoBodyKit.bodies[p.weapon].balance[key] || (key === '1+2+3+4' ? EvoBodyKit.bodies[p.weapon].balance['1+2'] : null));
    const tParts = budget ? [budget.hp && `HP ×${budget.hp}`, budget.damage && `dame ×${budget.damage}`, budget.taken && `sát thương nhận ×${budget.taken}`].filter(Boolean) : [];
    const tuning = tParts.length ? ' Lối ghép: ' + tParts.join(', ') + '.' : '';
    return `Tổ hợp ${key || '?'}: ${combo ? combo.desc : (key === '1+2' ? 'Sức mạnh Full Evo nguyên bản.' : '+1 Max HP, +10% sát thương và 1 khiên đầu hiệp.')}${tuning}`;
}

// API đăng ký Evo 3/4 và hiệu ứng Full Evo theo cặp mua đầu.
function addPilotEvos(body, evo3, evo4, combos) {
    if (!FEATURE_EVO34) return;
    const list = EVOLUTIONS[body], index = list.findIndex(e => e.fullEvoGate);
    list.splice(index < 0 ? list.length : index, 0, { ...evo3, type: 'evo', evoSlot: 3 }, { ...evo4, type: 'evo', evoSlot: 4 });
    FULL_EVO_COMBOS[body] = { '1+2': { legacy: true, desc: 'Full Evo nguyên bản.' }, ...combos };
}
function hasLegacyFullEvo(p, body = p && p.weapon) {
    return hasFullEvo(p, body) && ['1+2', '1+2+3+4'].includes(fullEvoCombo(p, body));
}
// PILOT tank BEGIN
addPilotEvos('tank',
    { id: 'evo_tank_3', name: 'Cần Lái Thủy Lực', cost: 130, desc: 'Giữ Bắn để húc tối đa 1.5s, bẻ lái bằng trái/phải; nhả để trở về làn. Đổi lại −3.5 Max HP.' },
    { id: 'evo_tank_4', name: 'Xả Khiên Dự Phòng', cost: 150, desc: 'Skill: +1 khiên và đẩy đạn quanh xe (CD 12s). Nộ từ húc trúng/nhận dame khi lao. Tuyệt Kỹ XE ỦI: lao xuyên sân, ép địch; kết liễu khi địch ≤20%.', skill: { name: 'Xả Khiên Dự Phòng', cooldown: 12, ultimateName: 'XE ỦI', ultimateTicks: 180, rageTime: 0.5, rageDamage: 0 } },
    { '1+3': { desc: 'Thủy Lực không mất tốc khi bẻ lái.' }, '2+4': { desc: 'Khiên Skill nổ kèm vùng băng.' }, '1+2+3+4': { desc: 'Xe Ủi để lại hai vệt băng.' } });
// PILOT tank END

// PILOT ice BEGIN
addPilotEvos("ice",
    {"id": "evo_ice_3", "name": "Hơi Thở Băng Giá", "cost": 100, "desc": "Giữ 1s, nhả bắn mũi băng xuyên và tạo làn băng trượt 4s."},
    {"id": "evo_ice_4", "name": "Đông Cứng Tức Thì", "cost": 140, "desc": "Đóng băng địch đang chậm 0.8s (CD 12s). Nộ: +10/lần chậm mới, +20/Bão Tuyết. Tuyệt Kỹ ĐỘ KHÔNG TUYỆT ĐỐI: băng 2s rồi vỡ (tối đa 3 dame); kết liễu địch đóng băng ≤20%.", "skill": {"name": "Đông Cứng Tức Thì", "cooldown": 12, "ultimateName": "ĐỘ KHÔNG TUYỆT ĐỐI", "ultimateTicks": 120, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Bão Tuyết nở dọc làn băng."}, "2+4": {"desc": "Hàn Băng tăng 50% dame lên địch đóng băng."}, "1+2+3+4": {"desc": "Ultimate đóng băng mọi đạn địch đang bay."}});
// PILOT ice END

// PILOT paradox BEGIN
addPilotEvos("paradox",
    {"id": "evo_paradox_3", "name": "Thời Khắc", "cost": 160, "desc": "Nhận đòn chí tử -> tua về trạng thái 5s trước (vị trí, máu), 1 lần/hiệp. Địch trúng đạn bạn nhận NHIỄU LOẠN (-8% tốc chạy, -7% dame mỗi tầng, tối đa 5 tầng, mỗi tầng tan sau 2s); đạn bay qua Vết Nứt Thời Gian +1 tầng khi trúng; mỗi lần tua / về neo +2 tầng. Giữ Dấu Nhân Quả: Dư Âm trúng khắc tối đa 4 Dấu, lần tua/về neo kế tiếp nổ 0.3 dame mỗi Dấu."},
    {"id": "evo_paradox_4", "name": "Quy Neo", "cost": 200, "desc": "Skill (CD 12s): về Neo ngay không cần giữ, chưa có Neo thì đặt Neo tại chỗ. Nộ: +10 mỗi lần tua/về neo, +4 mỗi Dư Âm trúng. Tuyệt Kỹ THỜI KHÔNG NGHỊCH ĐẢO: TỰ kích hoạt khi bạn nhận đòn chí tử lúc Nộ đầy — kéo ngược cả ván (2 xe: vị trí, máu, đạn và mọi viên đạn trên sân) về 10s trước, hồi ĐẦY máu bạn, rồi Vòng Lặp tái hiện loạt đạn 5s qua (trần 55% Max HP địch). Mỗi lần hồi sinh bằng Nộ, lần sau cần nạp GẤP ĐÔI Nộ (x2, x4... cả trận). MỘT LẦN NỮA: nếu đó là hiệp quyết định (địch chỉ còn 1 hiệp là thắng trận) -> tua lại TOÀN BỘ hiệp từ đầu, chỉ 1 lần mỗi trận. Bấm tay: tua vị trí + đạn cả sân về 10s trước, máu bạn = max(hiện tại, 10s trước), địch giữ máu hiện tại.", "skill": {"name": "Quy Neo", "cooldown": 12, "ultimateName": "THỜI KHÔNG NGHỊCH ĐẢO", "ultimateTicks": 60, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Dấu Nhân Quả cũng tích Ấn Thời Gian."}, "2+4": {"desc": "Vòng Lặp tái hiện thêm bóng 3s."}, "1+2+3+4": {"desc": "Mọi Vết Nứt khai hỏa theo Vòng Lặp."}});
// PILOT paradox END

// PILOT prism BEGIN
addPilotEvos("prism",
    {"id": "evo_prism_3", "name": "Khúc Xạ Kép", "cost": 120, "desc": "Tia Khúc Xạ nảy thêm một lần; lần nảy đầu tách đôi (mỗi tia 50% dame)."},
    {"id": "evo_prism_4", "name": "Lăng Kính Tức Thì", "cost": 170, "desc": "Bật Cửa Sổ Vàng 0.35s, không tiêu CD Mở Kính (CD Skill 10s). +10 Nộ/đòn phản, +20/phản vàng. VẠN KÍNH QUY QUANG: 4s phản x1.5, cuối chiêu hội tụ tia cảnh báo 0.4s; kết liễu ≤25%.", "skill": {"name": "Lăng Kính Tức Thì", "cooldown": 10, "ultimateName": "VẠN KÍNH QUY QUANG", "ultimateTicks": 264, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Hai tia tách đôi gây 70% dame mỗi tia."}, "2+4": {"desc": "Kết thúc Ultimate bắn thêm 5 mảnh kính."}, "1+2+3+4": {"desc": "Lăng Kính Tức Thì kéo dài 0.5s."}});
// PILOT prism END

// PILOT engineer BEGIN
addPilotEvos("engineer",
    {"id": "evo_eng_3", "name": "Ụ Gắn Nóc", "cost": 150, "desc": "Nhấp đúp để gắn/thả ụ thông minh gần nhất lên nóc; bắn khi di chuyển ở 60% tốc độ; xe mang ụ giảm 1.5 Max HP."},
    {"id": "evo_eng_4", "name": "Đồng Loạt Khai Hỏa", "cost": 160, "desc": "Mọi ụ bắn ngay loạt x2 dame và hồi 30% HP (CD 10s). Nộ: +6/Phụ Tùng, +1/s/ụ. PHÁO ĐÀI cần ≥3 ụ: hợp thể 6s bắn tia cảnh báo mỗi 0.6s rồi tách lại đầy máu.", "skill": {"name": "Đồng Loạt Khai Hỏa", "cooldown": 10, "ultimateName": "PHÁO ĐÀI", "ultimateTicks": 360, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Ụ gắn nóc bắn đủ 100% tốc độ."}, "2+4": {"desc": "Siêu Pháo có vòng LAN hồi máu chủ."}, "1+2+3+4": {"desc": "Tia Siêu Pháo xuyên tường."}});
// PILOT engineer END

// PILOT sniper BEGIN
addPilotEvos("sniper",
    {"id": "evo_sniper_3", "name": "Lỗ Châu Mai", "cost": 130, "desc": "Đạn qua tường mình +40% dame, +30% tốc; chỉ nhận buff một lần."},
    {"id": "evo_sniper_4", "name": "Dời Tường", "cost": 150, "desc": "Dời tường gần nhất về trục xe (CD 6s). +12 Nộ/phát trúng, +6/đòn tường chặn. Tuyệt Kỹ ĐIỂM ĐẦU (3.3s): ống ngắm BÁM theo địch (địch bị ngắm chậm 25%), bắn 3 phát xuyên tường lần lượt — mỗi phát khoá cột của tâm ngắm, báo đỏ 0.25s (né được), 0.6 + 0.5×Dame, trúng liên tiếp +30%; phát cuối HEADSHOT x2 dame xuyên khiên, kết liễu địch ≤ 40% (trần 60% Max HP).", "skill": {"name": "Dời Tường", "cooldown": 6, "ultimateName": "ĐIỂM ĐẦU", "ultimateTicks": 200, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Lỗ Châu Mai tăng 60% dame."}, "2+3": {"desc": "Đạn qua tường thành raycast có cảnh báo."}, "1+2+3+4": {"desc": "Điểm Đầu bắn 4 phát (phát cuối vẫn là Headshot)."}});
// PILOT sniper END

// PILOT berserker BEGIN
addPilotEvos("berserker",
    {"id": "evo_bers_3", "name": "Tự Rạch", "cost": 110, "desc": "Nhấp đúp (hồi 1s): mất 0.5 HP, không dưới 1; +12 Huyết Chiến và chuẩn bị Huyết Đạn."},
    {"id": "evo_bers_4", "name": "Gào Thét", "cost": 170, "desc": "Hưởng buff mốc ≤25% trong 4s (CD 18s). Nộ từ dame nhận x1.5 và dame gây. CUỒNG HUYẾT VÔ TẬN cần HP≤50%: vào Huyết Chiến, giữ thanh 100 bốn giây, mỗi hit hồi 0.1 HP; Huyết Đạn kết liễu ≤20%.", "skill": {"name": "Gào Thét", "cooldown": 18, "ultimateName": "CUỒNG HUYẾT VÔ TẬN", "ultimateTicks": 240, "rageTime": 0.5, "rageDamage": 12}},
    {"1+3": {"desc": "Tự Rạch còn +10% tốc bắn trong 3s."}, "2+4": {"desc": "Ultimate dựng Đấu Trường Huyết Địa bản mạnh."}, "1+2+3+4": {"desc": "Gào Thét không CD trong Ultimate."}});
// PILOT berserker END

// PILOT healer BEGIN
addPilotEvos("healer",
    {"id": "evo_heal_3", "name": "Kim Đảo Mệnh", "cost": 120, "desc": "+2 Max HP dự trữ máu. Giữ 0.5s, nhả: đổi 0.5 HP thành kim 1 dame xuyên khiên; không tự hạ dưới 1 HP."},
    {"id": "evo_heal_4", "name": "Truyền Máu Khẩn", "cost": 160, "desc": "Hồi ngay 1 HP (CD 16s); Năng Lượng Sinh Mệnh ≥50% thì nạp đầy. +10 Nộ/0.5 HP hồi thực. SINH TỬ ĐẢO NGƯỢC: 4s hồi máu địch thành dame, dame địch nhận hồi bạn 50%.", "skill": {"name": "Truyền Máu Khẩn", "cooldown": 16, "ultimateName": "SINH TỬ ĐẢO NGƯỢC", "ultimateTicks": 240, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Kim Đảo Mệnh trả Giáp Trắng trước khi trả HP."}, "2+4": {"desc": "Lượng hồi từ Ultimate tạo Tia Xung."}, "3+4": {"desc": "Kim trúng hoàn lại 0.5 HP; giữ thưởng chung +1 HP, +10% dame, 1 khiên."}, "1+2+3+4": {"desc": "Ultimate kéo dài 6s."}});
// PILOT healer END

// PILOT one_punch BEGIN
addPilotEvos("one_punch",
    {"id": "evo_punch_3", "name": "Chạy Bộ Mỗi Ngày", "cost": 110, "desc": "Di chuyển liên tục 3s tăng 5% Thú Vị; đổi lại giảm 2 Max HP."},
    {"id": "evo_punch_4", "name": "Né Bình Thường", "cost": 150, "desc": "Bước ngang né 0.25s, +10% Thú Vị (CD 6s). +1 Nộ/1% Thú Vị tăng. ĐẤM NGHIÊM TÚC: CHẾT ĐI cần Thú Vị 100%, cảnh báo 0.8s rồi tia rộng 1/3 sân xuyên tường; kết liễu ≤50%, còn lại 3 dame.", "skill": {"name": "Né Bình Thường", "cooldown": 6, "ultimateName": "ĐẤM NGHIÊM TÚC: CHẾT ĐI", "ultimateTicks": 48, "rageTime": 0.5, "rageDamage": 0}},
    {"1+3": {"desc": "Chạy bộ tăng 8% Thú Vị."}, "2+4": {"desc": "Bật ngang trước khi khóa cảnh báo Ultimate."}, "1+2+3+4": {"desc": "Điều kiện Ultimate giảm còn 80% Thú Vị."}});
// PILOT one_punch END

// PILOT big_bullet BEGIN
if (FEATURE_EVO34) {
    FULL_EVO_COMBOS.big_bullet['3+4'] = { desc: 'Sút cầu đã nuốt đạn giảm 0.5s CD Skill mỗi đạn, tối đa 1.5s/lần sút.' };
    EVOLUTIONS.big_bullet.find(e => e.evoSlot === 4).desc += ' Full Evo 3+4: sút cầu đã nuốt đạn giảm CD Skill (tối đa 1.5s).';
}
// PILOT big_bullet END

// LÔ A money_tank BEGIN
addPilotEvos('money_tank',
    { id: 'evo_money_3', name: 'Bắn Bằng Vàng', cost: 110, desc: 'Giữ Bắn 0.5s: bật/tắt ĐẠN VÀNG — mỗi phát tốn $1, +40% dame; đạn vàng phá xe tiền rơi gấp đôi tiền. Hết tiền tự tắt.' },
    { id: 'evo_money_4', name: 'Mua Chuộc', cost: 170, desc: 'Skill (CD 16s): tiêu $30 -> mọi đạn địch đang ở nửa sân bạn hoá đồng xu bay về xe ($1/viên). Nộ: +1/$ tiêu, +0.5/$ nhặt, +1.5/dame gây. Tuyệt Kỹ THU MUA THÙ ĐỊCH: 4s trời trút bao tiền xuống làn địch (cảnh báo 0.8s), mỗi bao 1 dame + cướp $5 (tổng tối đa 60% Max HP địch).', skill: { name: 'Mua Chuộc', cooldown: 16, ultimateName: 'THU MUA THÙ ĐỊCH', ultimateTicks: 250, rageTime: 0.8, rageDamage: 0 } },
    { '1+3': { desc: 'Đạn vàng chỉ tốn $0.5/phát.' }, '2+4': { desc: 'Mua Chuộc miễn phí khi đang có ≥ $300.' }, '3+4': { desc: 'Đạn vàng trúng địch +4 Nộ.' }, '1+2+3+4': { desc: 'Suốt Tuyệt Kỹ, 3 xe tiền Evo 1 lao kèm (có cảnh báo).' } });
// LÔ A money_tank END

// LÔ A shotgun BEGIN
addPilotEvos('shotgun',
    { id: 'evo_shot_3', name: 'Song Phát', cost: 120, desc: 'Giữ Bắn 0.4s (cần 2 đạn): nạp cả 2 đạn vào 1 phát 10 viên, lực giật đẩy xe trượt ngang 60px theo hướng đang bấm (vừa bắn vừa né). Nhấp vẫn bắn thường.' },
    { id: 'evo_shot_4', name: 'Bão Đạn Treo', cost: 140, desc: 'Skill (CD 9s): bắn 9 viên chì đỏ rực treo lơ lửng thành vòng cung trước mũi xe 1.2s — chặn mọi đạn địch chạm vào (mỗi viên chặn được +50% dame, tối đa 2 lần), rồi cả 9 viên lao hội tụ vào địch. Nộ: +3/viên trúng, +6 khi ≥3 viên cùng loạt trúng, +2/đạn chặn được, + sát thương nhận. Tuyệt Kỹ MIỆNG RỒNG: lao lên, đầu rồng phun nón chì-lửa 2s, đẩy địch dạt vào tường, đốt đạn địch trong nón (trần 60% Max HP); kết liễu địch ≤25% máu đang bị ép sát tường.', skill: { name: 'Bão Đạn Treo', cooldown: 9, ultimateName: 'MIỆNG RỒNG', ultimateTicks: 162, rageTime: 1, rageDamage: 6 } },
    { '1+3': { desc: 'Song Phát 12 viên.' }, '2+4': { desc: 'Bão Đạn Treo nạp đầy băng.' }, '3+4': { desc: 'Mỗi Song Phát giảm 2s hồi chiêu Skill.' }, '1+2+3+4': { desc: 'Miệng Rồng hút địch vào tâm nón, nhịp cuối thổi bay.' } });
// LÔ A shotgun END

// LÔ A overload BEGIN
addPilotEvos('overload',
    { id: 'evo_over_3', name: 'Trữ Áp', cost: 150, desc: 'Thanh chính đầy: GIỮ Bắn đẩy điện áp 100% -> 200% (1.5s), nhả bắn Đạn Sạc quá áp to hơn, nổ thêm vòng xung kích theo điện áp. Trên 150% xe tự giật 0.2 HP/s (không tự hạ dưới 0.6 HP). Giữ tụ áp chạy chậm 45%.' },
    { id: 'evo_over_4', name: 'Đoản Mạch', cost: 160, desc: 'Skill (CD 10s): xả toàn bộ năng lượng đang có thành vòng điện quanh xe (xoá đạn địch trong 130px), 0.4s sau sét giáng cột địch (có cảnh báo) 0.4 + 1.1 × % năng lượng dame. Nộ: +12/Đạn Sạc trúng, +6/s khi quá áp > 150%. Tuyệt Kỹ SIÊU TÂN TINH ĐIỆN (5s): đứng yên tụ sao 0.75s (hút đạn địch quanh xe) rồi BÙNG NỔ — EMP TOÀN BỘ: địch EMP 3s + mất điện (băng đạn về 0) + 1 dame; mọi vật triệu hồi/ụ súng/drone địch tê liệt 4s; mọi đạn địch trên sân bị xoá; bẫy/mìn/vùng/laser chờ của địch bị phá. Sau đó 4.25s thanh luôn đầy, giữ Bắn xả Đạn Sạc không tốn đạn + mỗi 0.6s Sét Tàn Tinh giáng cột địch (báo trước 0.33s, 0.35 dame). Trần 60% Max HP địch.', skill: { name: 'Đoản Mạch', cooldown: 10, ultimateName: 'SIÊU TÂN TINH ĐIỆN', ultimateTicks: 300, rageTime: 1.5, rageDamage: 4 } },
    { '1+3': { desc: 'Trữ Áp nhanh gấp đôi (0.75s lên 200%).' }, '2+4': { desc: 'Sét Đoản Mạch câm lặng địch 1s.' }, '3+4': { desc: 'Giữ quá áp > 150% hồi Skill nhanh gấp đôi.' }, '1+2+3+4': { desc: 'Mỗi Đạn Sạc nổ dây chuyền thêm 1 lần về phía địch.' } });
// LÔ A overload END

// LÔ A smg BEGIN
addPilotEvos('smg',
    { id: 'evo_smg_3', name: 'Thay Băng Chiến Thuật', cost: 100, desc: 'Nhấp nhanh 2 lần để thay băng sớm. Thay khi còn ≤3 viên = ĐÚNG LÚC: băng mới có 6 viên đầu đạn nổ nhỏ (0.3 dame lan) và +10 Nộ.' },
    { id: 'evo_smg_4', name: 'Ném Băng Rỗng', cost: 130, desc: 'Skill (CD 9s): ném băng đang dùng như lựu đạn về cột địch (vòng cảnh báo 0.6s): 1.2 dame + choáng 0.4s, và nạp đầy băng ngay. Nộ: +1 mỗi 2 viên trúng, +10 mỗi lần thay đúng lúc. Tuyệt Kỹ SẤY KHÔNG NGHỈ: 5s băng vô hạn, không lắc, tốc bắn tăng dần tới x2.5, đạn xuyên (trần 60% Max HP địch).', skill: { name: 'Ném Băng Rỗng', cooldown: 9, ultimateName: 'SẤY KHÔNG NGHỈ', ultimateTicks: 300, rageTime: 1.5, rageDamage: 4 } },
    { '1+3': { desc: 'Thay đúng lúc còn +20% tốc bắn 3s.' }, '2+3': { desc: 'Băng Đạn X: 10 viên đầu nổ thay vì 6.' }, '3+4': { desc: 'Thay đúng lúc giảm 2s hồi chiêu Skill.' }, '1+2+3+4': { desc: 'Hết Sấy Không Nghỉ tự ném 3 băng rỗng.' } });
// LÔ A smg END

// LÔ A lazer_charge BEGIN
addPilotEvos('lazer_charge',
    { id: 'evo_lazer_c_3', name: 'Tách Tia', cost: 150, desc: 'Năng lượng đầy: GIỮ 0.4s rồi nhả -> lăng kính tách thành 3 tia song song cách 64px, mỗi tia cảnh báo riêng 0.3s, 35% dame (trần 60% Max HP). Khi đầy, giữ dùng để tách tia (tắt Tự Nạp bằng cách giữ lúc chưa đầy).' },
    { id: 'evo_lazer_c_4', name: 'Nạp Khẩn Cấp', cost: 200, desc: 'Skill (CD 18s): đổi 0.5 HP lấy năng lượng đầy ngay (không dùng trong 5s đầu hiệp); tia kế tiếp có cảnh báo 0.5s. Nộ: +25/Tia Xuyên Phá trúng, +10/tia tách trúng, nền +0.5/s. Tuyệt Kỹ ĐƯỜNG CHÂN TRỜI: màn tối, vạch chân trời cảnh báo 0.6s rồi tia trắng quét ngang làn địch trái -> phải 1.2s (xe đứng yên): 2.2 dame (trần 60%); kết liễu địch ≤30% máu.', skill: { name: 'Nạp Khẩn Cấp', cooldown: 18, ultimateName: 'ĐƯỜNG CHÂN TRỜI', ultimateTicks: 114, rageTime: 0.5, rageDamage: 0 } },
    { '1+3': { desc: 'Mỗi tia tách gây 50% dame.' }, '1+4': { desc: 'Nạp Khẩn Cấp chỉ tốn 0.25 HP.' }, '2+3': { desc: 'Sau Tách Tia năng lượng còn lại 30%.' }, '2+4': { desc: 'Cột trúng Đường Chân Trời lưu ảnh 2s: đứng trong mỗi 0.5s nhận 0.5 dame.' }, '3+4': { desc: 'Mỗi tia tách trúng giảm 3s hồi chiêu Skill.' }, '1+2+3+4': { desc: 'Đường Chân Trời quét 2 lượt (đi + về), mỗi lượt 1.4 dame.' } });
// LÔ A lazer_charge END

// LÔ A lazer_auto BEGIN
addPilotEvos('lazer_auto',
    { id: 'evo_lazer_a_3', name: 'Xả Van', cost: 110, desc: 'Nhả nút khi Nhiệt ở 80–95% (vùng vàng quanh xe): phun sóng hơi nóng rộng 0.8 dame xuyên thấu, Nhiệt về 0 ngay.' },
    { id: 'evo_lazer_a_4', name: 'Quá Nhiệt Có Chủ Đích', cost: 150, desc: 'Skill (CD 14s): Nhiệt 100% mà không khoá: 3s tia Nóng Trắng +70% dame, hết giờ khoá 1.5s. Nộ: +1/tia bắn khi Nhiệt ≥ 60%, +15/lần Xả Van đúng vùng. Tuyệt Kỹ LÕI NÓNG CHẢY: 4s Nhiệt khoá 99%, giữ Bắn xả tia đỏ dày xuyên mọi thứ, để lại rãnh nham thạch trên làn địch (bỏng + chậm); trần 60% Max HP địch.', skill: { name: 'Quá Nhiệt Có Chủ Đích', cooldown: 14, ultimateName: 'LÕI NÓNG CHẢY', ultimateTicks: 240, rageTime: 0.5, rageDamage: 4 } },
    { '1+3': { desc: 'Sóng Xả Van đẩy địch dạt ngang và xoá đạn địch chạm phải.' }, '2+3': { desc: 'Sóng Xả Van trúng địch để lại vũng nham thạch 1.5s.' }, '2+4': { desc: 'Rãnh nham thạch của Tuyệt Kỹ rộng gần gấp đôi.' }, '3+4': { desc: 'Xả Van đúng vùng giảm 3s hồi chiêu Skill.' }, '1+2+3+4': { desc: 'Hết Lõi Nóng Chảy tự Xả Van miễn phí.' } });
// LÔ A lazer_auto END

// LÔ A rocket BEGIN
addPilotEvos('rocket',
    { id: 'evo_rocket_3', name: 'Đầu Dò Lái Tay', cost: 130, desc: 'Giữ Bắn sau khi phóng: lái tên lửa vừa phóng bằng ←/→ (xe đứng yên khi lái); nhả là bay thẳng tiếp.' },
    { id: 'evo_rocket_4', name: 'Kích Nổ Từ Xa', cost: 140, desc: 'Skill (CD 6s): mọi tên lửa đang bay nổ ngay tại chỗ, bán kính ×1.3 (không có tên lửa thì không tốn CD). Nộ: +12 mỗi vụ nổ trúng địch. Tuyệt Kỹ TÊN LỬA LIÊN LỤC ĐỊA: tên lửa khổng lồ bay khỏi màn, 2s lái điểm rơi bằng ←/→ (vòng cảnh báo co dần), khoá đỏ 0.5s rồi rơi: 3 dame ở tâm, giảm dần ra mép (trần 60% Max HP địch).', skill: { name: 'Kích Nổ Từ Xa', cooldown: 6, ultimateName: 'TÊN LỬA LIÊN LỤC ĐỊA', ultimateTicks: 180, rageTime: 0.5, rageDamage: 4 } },
    { '1+3': { desc: 'Tên lửa đang lái +50% dame.' }, '2+4': { desc: 'Tâm nổ Tên Lửa Liên Lục Địa để lại phóng xạ.' }, '3+4': { desc: 'Kích nổ tên lửa đang lái: bán kính ×1.6.' }, '1+2+3+4': { desc: 'Tên Lửa Liên Lục Địa tách 3 đầu đạn.' } });
// LÔ A rocket END

// LÔ A wind_slash BEGIN
addPilotEvos('wind_slash',
    { id: 'evo_wind_3', name: 'Tra Kiếm Vào Vỏ', cost: 120, desc: 'GIỮ Bắn: đứng yên tra kiếm, thanh tụ nhanh gấp 3; nhả = Bạt Đao chém ngay (nhấp vẫn chém thường).' },
    { id: 'evo_wind_4', name: 'Nhất Thiểm', cost: 150, desc: 'Skill (CD 14s): tung ngay một nhát kiếm khí lực tối đa mà không tiêu thanh tụ / đạn đang có. Nộ: +2 mỗi đạn bị kiếm khí phá/phản, +15 mỗi nhát lực tối đa (trừ Nhất Thiểm). Tuyệt Kỹ VẠN PHONG TRẢM: 8 kiếm khí full lực đan chéo từ hai biên, xoá mọi đạn địch trên sân, mỗi nhát 0.8 dame (trần 60% Max HP); nhát cuối kết liễu địch ≤20% máu.', skill: { name: 'Nhất Thiểm', cooldown: 14, ultimateName: 'VẠN PHONG TRẢM', ultimateTicks: 150, rageTime: 0.5, rageDamage: 4 } },
    { '1+3': { desc: 'Bạt Đao giữ ≥1s luôn Full Lực.' }, '2+3': { desc: 'Bạt Đao phản cả đạn xuyên thấu.' }, '2+4': { desc: 'Kiếm khí Vạn Phong Trảm phản đạn bị chém về địch.' }, '3+4': { desc: 'Mỗi nhát lực tối đa giảm 4s hồi chiêu Skill.' }, '1+2+3+4': { desc: 'Vạn Phong Trảm 12 nhát.' } });
// LÔ A wind_slash END
// EVO34 acid BEGIN
addPilotEvos('acid',
    { id: 'evo_acid_3', name: 'Hũ Axit', cost: 110, desc: 'Giữ Bắn 0.5s: ném hũ axit vòng cung (bay qua vật cản) vào làn địch, vỡ thành vũng ăn mòn 3s (−0.25 Max HP/s, chậm, tan khiên). Hồi hũ 4s; nhấp vẫn bắn thường.' },
    { id: 'evo_acid_4', name: 'Rút Tinh Chất', cost: 160, desc: 'Skill (CD 14s): hút 75% Max HP địch bị ăn mòn trong 6s gần nhất thành Max HP tạm cho bạn (tối đa +1.5, hồi một phần tư; hết hiệp mất). Nộ: +3 mỗi 0.25 Max HP ăn mòn. Tuyệt Kỹ MƯA AXIT 4s: mây độc phủ làn địch −0.2 Max HP/s, khiên tan, chậm 12%; có Độc Hại (Evo 2) và Max HP địch còn ≤ 2 → TAN CHẢY (kết liễu); không có Độc Hại thì Max HP ≤ 2 chỉ bị thiêu máu nhanh hơn.',
      skill: { name: 'Rút Tinh Chất', cooldown: 14, ultimateName: 'MƯA AXIT', ultimateTicks: 240, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Hũ vỡ thành vũng cỡ Bào Mòn, ăn mòn gấp đôi.' }, '2+4': { desc: 'Độc Hại: ngưỡng tan chảy của Mưa Axit thành 2.5 Max HP.' }, '3+4': { desc: 'Hũ vỡ trúng địch giảm 4s hồi Skill.' }, '1+2+3+4': { desc: 'Mưa Axit kéo dài 6s.' } });
// EVO34 acid END

// EVO34 ghost BEGIN
addPilotEvos('ghost',
    { id: 'evo_ghost_3', name: 'Nhập Hồn', cost: 110, desc: 'Mỗi lần Vô Ảnh bật/tắt để lại 1 Ấn Hồn (tàn ảnh câm 2.5s). NHẤP ĐÚP: đổi chỗ tức thì với tàn ảnh gần nhất (hồi 3s) và Vô Ảnh 0.5s, chỗ cũ hóa tàn ảnh.' },
    { id: 'evo_ghost_4', name: 'Vô Ảnh Tức Thì', cost: 140, desc: 'Skill (CD 9s): vào Vô Ảnh ngay 1.5s bất kể chu kỳ; phát kế tiếp xuyên và +30% dame. Nộ: +10 mỗi phát trúng khi vô hình, +5 mỗi đạn địch sượt qua trong 30px. Tuyệt Kỹ QUỶ NHẬP TRÀNG 2.5s: hồn nhập bóng xe địch — địch bị đảo trái/phải (Juggernaut miễn), mất 0.4 dame mỗi 0.5s; thoát ra nổ đẩy lùi, kết liễu địch ≤ 20%. Xác Ghost đứng yên, chỉ Vô Ảnh 1.5s đầu.',
      skill: { name: 'Vô Ảnh Tức Thì', cooldown: 9, ultimateName: 'QUỶ NHẬP TRÀNG', ultimateTicks: 168, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Nhập Hồn kích Vô Ảnh 1s sau khi đổi chỗ.' }, '2+4': { desc: 'Ảo Ảnh: 2 Tàn Ảnh hiện dưới xe địch bị nhập và nã đạn vào nó.' }, '3+4': { desc: 'Đổi chỗ bằng Nhập Hồn +12 Nộ.' }, '1+2+3+4': { desc: 'Quỷ Nhập Tràng kéo dài 3.5s.' } });
// EVO34 ghost END

// EVO34 aaa BEGIN
addPilotEvos('aaa',
    { id: 'evo_aaa_3', name: 'Hiệu Chỉnh Toạ Độ', cost: 130, desc: 'GIỮ Bắn: thả vòng pháo kích lên làn địch, vòng bám theo trục X của BẠN tối đa 1.5s; NHẢ: vòng khoá đỏ 0.35s rồi nổ (thay cho pháo kích tự nhắm).' },
    { id: 'evo_aaa_4', name: 'Khai Hoả Ngay', cost: 140, desc: 'Skill (CD 8s): kích ngay chu kỳ tự bắn 4s, loạt này x1.5 dame, vòng đếm bắt đầu lại. Nộ: +6 mỗi đòn trúng, +4 mỗi vật thể bay bị bắn hạ. Tuyệt Kỹ LƯỚI PHÒNG KHÔNG 4s: lưới cao xạ tự bắn hạ đạn & drone địch, 8 quả pháo kích (cảnh báo 0.9s) rơi theo địch.',
      skill: { name: 'Khai Hoả Ngay', cooldown: 8, ultimateName: 'LƯỚI PHÒNG KHÔNG', ultimateTicks: 240, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Vòng hiệu chỉnh nổ to hơn 30%.' }, '2+4': { desc: 'Lưới Phòng Không kèm 2 đợt Mưa Tên Lửa (3 quả mỗi đợt).' }, '1+2+3+4': { desc: 'Mỗi vật thể bị bắn hạ rơi thành 1 quả pháo kích lên địch (tối đa 6).' } });
// EVO34 aaa END

// EVO34 furnace BEGIN
addPilotEvos('furnace',
    { id: 'evo_furnace_3', name: 'Than Hồng', cost: 120, desc: 'Mỗi vụ NỔ tầng Đốt để lại bãi than hồng 3s trên làn địch: đứng trên than +1 tầng Đốt mỗi giây (tối đa 2 tầng — vẫn cần 1 phát trúng để nổ).' },
    { id: 'evo_furnace_4', name: 'Mở Cửa Lò', cost: 150, desc: 'Skill (CD 10s): địch có ≥ 2 tầng Đốt → kích nổ ngay, 1 dame mỗi tầng rồi xoá tầng. Nộ: +10 mỗi vụ Nổ, +1 mỗi tầng Đốt. Tuyệt Kỹ LÒ LUYỆN NGỤC 5s: nội năng vô hạn, mỗi đòn +2 tầng Đốt, địch trong 200px bị kéo về trục X của bạn; Nổ trong Tuyệt Kỹ 3 dame (trần 60% Max HP địch), Nổ lên địch ≤ 25% máu → kết liễu.',
      skill: { name: 'Mở Cửa Lò', cooldown: 10, ultimateName: 'LÒ LUYỆN NGỤC', ultimateTicks: 300, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Than hồng cháy 5s.' }, '2+3': { desc: 'Tích Tụ: bãi than to hơn 40% và cháy 4s.' }, '3+4': { desc: 'Mở Cửa Lò cũng để lại bãi than.' }, '1+2+3+4': { desc: 'Lò Luyện Ngục kéo dài 7s.' } });
// EVO34 furnace END

// EVO34 six_barrel BEGIN
addPilotEvos('six_barrel',
    { id: 'evo_six_3', name: 'Quay Không Tải', cost: 120, desc: 'NHẤP ĐÚP RỒI GIỮ: nòng quay sẵn mà không bắn, không tăng Nhiệt, tạo lá chắn quay gạt đạn nhỏ trước mũi xe (đi chậm 30%). Nhả ra là bắn ngay không cần khởi động.' },
    { id: 'evo_six_4', name: 'Xả Nhiệt Thành Đạn', cost: 150, desc: 'Skill (CD 10s): cần Nhiệt ≥ 20% — tiêu toàn bộ Nhiệt bắn 1 quạt đạn nóng chảy (Nhiệt/8 viên, tối đa 12), Nhiệt về 0, không câm lặng. Nộ: +1 mỗi 0.5s bắn liên tục, nhận sát thương. Tuyệt Kỹ BÃO KIM LOẠI 5s: không sinh Nhiệt, đi tốc thường, 6 nòng tách 3 hướng quạt (trần dame 60% Max HP địch).',
      skill: { name: 'Xả Nhiệt Thành Đạn', cooldown: 10, ultimateName: 'BÃO KIM LOẠI', ultimateTicks: 300, rageTime: 0.5, rageDamage: 8 } },
    { '1+3': { desc: 'Lá chắn quay hất đạn bị gạt ngược thành mảnh 0.2 dame.' }, '2+4': { desc: 'Quá Nhiệt: đạn nóng chảy gây Đốt.' }, '1+2+3+4': { desc: 'Bão Kim Loại bắn 4 hướng.' } });
// EVO34 six_barrel END

// EVO34 fire_cannon BEGIN
addPilotEvos('fire_cannon',
    { id: 'evo_fc_3', name: 'Hoả Cầu Chủ Động', cost: 120, desc: 'GIỮ Bắn 0.5s rồi nhả: bắn ngay HỎA CẦU (bỏ đếm phát thứ 3), bộ đếm về 0; giữ quá 1s tự bắn. Nhấp: bắn thường khi nhả nút.' },
    { id: 'evo_fc_4', name: 'Tường Lửa Phòng Thủ', cost: 150, desc: 'Skill (CD 12s): dựng tường lửa ngang trước làn mình 2s — đạn thường của địch bay qua bị thiêu tan (đạn lớn/xuyên đặc biệt vẫn qua). Nộ: +1 mỗi giây địch đang cháy, +4 mỗi Hoả Cầu trúng (+8 nếu kích nổ Bạo Viêm). Tuyệt Kỹ HOẢ NGỤC TRẬN 4s: mỗi 0.5s một thiên thạch lửa rơi dưới chân địch (vòng cảnh báo 0.5s), để lại vùng Đại Hoả 1.5s.',
      skill: { name: 'Tường Lửa Phòng Thủ', cooldown: 12, ultimateName: 'HOẢ NGỤC TRẬN', ultimateTicks: 252, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Hoả Cầu chủ động luôn tạo vùng ĐẠI HỎA.' }, '2+3': { desc: 'Hoả Cầu chủ động trúng địch đang cháy +1 tầng Đốt trước khi kích nổ.' }, '1+2+3+4': { desc: 'Kết thúc Hoả Ngục Trận dựng TƯỜNG LỬA chắn ngang làn địch.' } });
// EVO34 fire_cannon END

// EVO34 twin_gun BEGIN
addPilotEvos('twin_gun',
    { id: 'evo_twin_3', name: 'Khép Nòng', cost: 120, desc: 'GIỮ Bắn 0.4s: bật/tắt khép nòng — 2 viên chồng thành 1 viên giữa x2.2 dame (mất kẹp hai bên, không Song Trúng). Có Evo 3 thì giữ nút không tự xả liên tục: nhấp để bắn.' },
    { id: 'evo_twin_4', name: 'Gọng Kìm', cost: 150, desc: 'Skill (CD 8s): 2 viên xoè chéo rồi khép lại cắt nhau đúng vị trí địch lúc bắn; trúng cả 2 → choáng 0.4s. Nộ: +10 mỗi lần cả 2 viên trúng. Tuyệt Kỹ SONG LONG 4s: 2 dòng đạn rồng xanh – rồng hồng uốn lượn quấn nhau, kẹp địch từ hai phía (trần dame 60% Max HP địch).',
      skill: { name: 'Gọng Kìm', cooldown: 8, ultimateName: 'SONG LONG', ultimateTicks: 240, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Nòng Xoay: khép nòng x2.5.' }, '2+4': { desc: 'Từ Tính: Song Long hút địch về giữa hai dòng rồng.' }, '1+2+3+4': { desc: 'Song Long kéo dài 6s.' } });
// EVO34 twin_gun END

// EVO34 revolver BEGIN
addPilotEvos('revolver',
    { id: 'evo_rev_3', name: 'Xoay Ổ', cost: 110, desc: 'NHẤP ĐÚP: xoay ổ — viên kế tiếp nhảy thẳng tới viên thứ 6 (đạn đồng x2, xuyên khiên), bỏ các viên giữa.' },
    { id: 'evo_rev_4', name: 'Nạp Một Tay', cost: 150, desc: 'Skill (CD 9s): nạp đầy ổ ngay không cần bắn cạn; viên đầu của ổ mới cũng là đạn đồng. Nộ: +5 mỗi viên trúng, +15 mỗi lần trúng 6/6. Tuyệt Kỹ GIỜ NGỌ (cần ổ đầy 6 viên): thời gian chậm 1.5s, 6 hồng tâm khắc lên địch rồi 6 phát đạn đồng tự trúng (trần 60% Max HP địch); sau phát 6 địch ≤ 35% → kết liễu. Tiêu cả ổ.',
      skill: { name: 'Nạp Một Tay', cooldown: 9, ultimateName: 'GIỜ NGỌ', ultimateTicks: 146, rageTime: 0.5, rageDamage: 6 } },
    { '1+3': { desc: 'Đạn Độc Đắc: viên 6 nhảy tới bằng Xoay Ổ nổ lớn và choáng 0.6s.' }, '2+4': { desc: 'Rút Súng: Giờ Ngọ xong hồi đầy ổ.' }, '1+2+3+4': { desc: 'Giờ Ngọ 12 hồng tâm, kết liễu khi địch ≤ 40%.' } });
// EVO34 revolver END
// EVO34C shadow_hunter BEGIN
addPilotEvos('shadow_hunter',
    { id: 'evo_sh_3', name: 'Dấu Máu', cost: 120, desc: 'Chảy Máu do bạn gây kéo dài 1.5s và rỉ vệt máu. Đòn Cường Hoá tự lái nhẹ về kẻ đang Chảy Máu và gây +30% dame lên kẻ đó.' },
    { id: 'evo_sh_4', name: 'Màn Đêm', cost: 160, desc: 'Skill (CD 14s): 2.5s bóng tối nuốt nửa sân địch, chỉ chừa vòng sáng nhỏ quanh xe địch — đạn của bạn chìm trong bóng tối tới khi vào vòng sáng; địch bị Mù HUD 2s. Nộ: +10 mỗi Đòn Cường Hoá trúng. Tuyệt Kỹ SĂN ĐÊM 5s: Vô Hình liên tục, mỗi nhấp Bắn (0.3s) là một Đòn Cường Hoá không tốn đạn, Chảy Máu liên tục (cả máu chảy tính vào trần 60% Max HP địch); Đòn Cường Hoá trúng địch ≤ 25% máu đang Chảy Máu -> kết liễu.',
      skill: { name: 'Màn Đêm', cooldown: 14, ultimateName: 'SĂN ĐÊM', ultimateTicks: 300, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Dấu Máu kéo dài Mù HUD đang có lên 2.5s mỗi lần gây Chảy Máu.' }, '2+4': { desc: 'Phục Kích: Săn Đêm rải 4 cạm bẫy bóng đêm.' }, '1+2+3+4': { desc: 'Săn Đêm tự bật Màn Đêm ngay khi tung.' } });
// EVO34C shadow_hunter END
// EVO34C kiem_su BEGIN
addPilotEvos('kiem_su',
    { id: 'evo_ks_3', name: 'Ngũ Hành Hộ Thể', cost: 130, desc: 'Mỗi phi kiếm nguyên tố trúng địch thêm 1 hạt nguyên tố (khác loại) xoay quanh xe; đủ 5 hạt Kim-Mộc-Thủy-Hỏa-Thổ -> Khiên Ngũ Hành +1 máu, hạt làm lại từ đầu.' },
    { id: 'evo_ks_4', name: 'Vòng Tương Sinh', cost: 160, desc: 'Skill (CD 12s): phóng 5 phi kiếm cùng lúc theo thứ tự tương sinh Mộc → Hỏa → Thổ → Kim → Thủy (60% dame mỗi kiếm), mỗi kiếm kích hiệu ứng nguyên tố. Nộ: +10 mỗi phản ứng nguyên tố, +4 mỗi hạt hộ thể, +12 khi đủ bộ 5. Tuyệt Kỹ NGŨ HÀNH ĐẠI TRẬN 4s: ngôi sao ngũ hành vẽ lên làn địch, 5 trụ dựng quanh trận (trận trôi chậm theo địch — chạy ra khỏi trận để né), mỗi 0.8s một trụ kích: Mộc trói chậm, Hỏa nổ, Thổ đá hất, Thủy hồi 0.8 HP cho bạn, Kim chém (trần 60% Max HP địch); trụ Kim hạ địch ≤ 25% -> kết liễu.',
      skill: { name: 'Vòng Tương Sinh', cooldown: 12, ultimateName: 'NGŨ HÀNH ĐẠI TRẬN', ultimateTicks: 240, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Điều Tức: Khiên Ngũ Hành +2 máu.' }, '2+3': { desc: 'Giao Thoa: 5 kiếm của Vòng Tương Sinh tạo 4 phản ứng nối nhau.' }, '1+2+3+4': { desc: 'Đại Trận 2 vòng: trụ kích mỗi 0.4s.' } });
// EVO34C kiem_su END
// EVO34C cung BEGIN
addPilotEvos('cung',
    { id: 'evo_cung_3', name: 'Chuyển Thế', cost: 110, desc: 'Đổi kiểu bắn (giữ 0.5s rồi nhả) sau khi đã bắn ở kiểu cũ -> tung ĐÒN ĐẶC BIỆT của kiểu vừa rời và CƯỜNG HOÁ 3 phát kế tiếp (+30% dame; Tụ Lực căng tối đa ngay + xuyên, Liên Hoàn +2 mũi, 3 Mũi +2 mũi). Rời Tụ Lực: Phá Giáp Tiễn (mũi khổng lồ xuyên, x3 dame). Rời Liên Hoàn: Liên Châu (8 mũi tự nhắm địch). Rời 3 Mũi: Quạt Tiễn (9 mũi quạt rộng). Hồi 3s. 1+3: đòn đặc biệt +30%, cường hoá 5 phát.' },
    { id: 'evo_cung_4', name: 'Lùi Bước Bắn Tỉa', cost: 140, desc: 'Skill (CD 9s): lướt ngang 80px tránh xa cột địch, bắn ngay 3 mũi nhắm địch và bật Nhạy Bén ngay (né đòn kế tiếp) dù chưa hồi. Nộ: +10 mỗi lần Nhạy Bén né, +6 mỗi mũi Tụ Lực trúng. Tuyệt Kỹ VẠN TIỄN XUYÊN VÂN: 3 Thiên Tiễn liên tiếp từ lỗ mây sau lưng địch — hồng tâm bám địch rồi KHOÁ ĐỎ 0.5s trước mỗi mũi (né được), mũi sau mạnh hơn nhưng hồng tâm hẹp hơn (trần 60% Max HP địch); mũi 3 hạ địch ≤ 25% -> kết liễu.',
      skill: { name: 'Lùi Bước Bắn Tỉa', cooldown: 9, ultimateName: 'VẠN TIỄN XUYÊN VÂN', ultimateTicks: 200, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Chuyển Thế: đòn đặc biệt +30%, cường hoá 5 phát.' }, '2+4': { desc: 'Mưa Tên trút theo cả 3 Thiên Tiễn.' }, '1+2+3+4': { desc: 'Lùi Bước không hồi chiêu trong Vạn Tiễn.' } });
// EVO34C cung END
// EVO34C juggernaut BEGIN
addPilotEvos('juggernaut',
    { id: 'evo_jug_3', name: 'Bá Khí Chồng Chất', cost: 130, desc: 'Bá Khí tối đa 5 tầng (gốc 3). Đạn Bá Khí bắn khi đang có ≥ 3 tầng xuyên tường và vật cản.' },
    { id: 'evo_jug_4', name: 'Gầm Uy', cost: 160, desc: 'Skill (CD 12s): sóng chấn động ngắt mọi đòn tụ lực / cảnh báo tia địch đang chuẩn bị (câm 0.5s, huỷ cảnh báo), hất ngược đạn địch trong 170px, +1 Bá Khí. Nộ: +15 mỗi lần MIỄN NHIỄM hấp thụ khống chế, + sát thương nhận. Tuyệt Kỹ BÁ THỂ GIÁNG LÂM 4s: hoá khổng lồ, mọi phát là Đạn Bá Khí tối đa xuyên vật cản, sát thương nhận −60% (trần 60% Max HP địch); Đạn Bá Khí trúng địch ≤ 20% -> PHÁ XIỀNG (kết liễu).',
      skill: { name: 'Gầm Uy', cooldown: 12, ultimateName: 'BÁ THỂ GIÁNG LÂM', ultimateTicks: 240, rageTime: 0.8, rageDamage: 8 } },
    { '1+3': { desc: 'Kháng Thể: đủ 5 tầng Bá Khí miễn mọi sát thương theo thời gian.' }, '2+3': { desc: 'Gậy Ông: Gầm Uy trả ngược khống chế đã hấp thụ lên địch.' }, '1+2+3+4': { desc: 'Bá Thể Giáng Lâm kéo dài 6s.' } });
// EVO34C juggernaut END
// EVO34C cluster_gun BEGIN
addPilotEvos('cluster_gun',
    { id: 'evo_frag_3', name: 'Lái Mảnh', cost: 130, desc: 'Khi có đạn Phân Mảnh đang bay: GIỮ Bắn -> vào chế độ lái (xe đứng yên), ←/→ xoay hướng toả mảnh (nón ngắm hiện trên viên đạn), NHẢ = tách theo hướng đã chọn. Nhấp nhanh vẫn tách sớm thẳng; không có đạn bay thì giữ vẫn đổi chế độ.' },
    { id: 'evo_frag_4', name: 'Tách Dây Chuyền', cost: 160, desc: 'Skill (CD 10s): mọi mảnh đang bay tách thêm 1 lần (mỗi mảnh -> 3, mỗi mảnh con 60% dame). Không có mảnh -> không tốn hồi chiêu. Nộ: +2 mỗi mảnh trúng, +15 mỗi lần Dễ Vỡ bị kích nổ. Tuyệt Kỹ SAO CHỔI PHÂN MẢNH: viên mẹ khổng lồ treo giữa sân 3s, nứt sáng dần và liên tục nhả mảnh 360° (2/3 về phía địch; trần 60% Max HP địch).',
      skill: { name: 'Tách Dây Chuyền', cooldown: 10, ultimateName: 'SAO CHỔI PHÂN MẢNH', ultimateTicks: 200, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Vỡ Vụn: mảnh lái tay bay nhanh x1.4.' }, '2+3': { desc: 'Phân Chia: Tách Dây Chuyền mỗi mảnh -> 5.' }, '1+2+3+4': { desc: 'Sao Chổi vỡ tung cuối cùng thành 24 mảnh lao về địch.' } });
// EVO34C cluster_gun END
// EVO34C batter BEGIN
addPilotEvos('batter',
    { id: 'evo_bat_3', name: 'Cú Vung Ngược', cost: 130, desc: 'Trong 0.4s sau khi Vung Gậy kết thúc (vòng xanh quanh xe), NHẤP Bắn -> vung ngược chiều lần 2, không tốn hồi chiêu, vẫn Home Run được.' },
    { id: 'evo_bat_4', name: 'Bóng Xoáy', cost: 150, desc: 'Skill (CD 9s): ném ngay 1 curveball bẻ cong đuổi theo địch, 1.2 dame, xuyên khiên. Nộ: +9 mỗi Home Run. Tuyệt Kỹ HOME RUN DERBY 4s: đèn sân vận động bật, khán đài reo ở mép màn; gậy vung liên tục không hồi chiêu, mọi đạn đập trúng hoá Bóng Lửa lao thẳng về địch; hết giờ dội tối đa 12 đạn địch trên sân về địch (trần 60% Max HP địch). Bóng Lửa trúng địch ≤ 20% -> OUT! (kết liễu).',
      skill: { name: 'Bóng Xoáy', cooldown: 9, ultimateName: 'HOME RUN DERBY', ultimateTicks: 240, rageTime: 0.6, rageDamage: 6 } },
    { '1+3': { desc: 'Gậy Nhôm: cú vung ngược quét rộng hơn 40%.' }, '2+4': { desc: 'Grand Slam: Bóng Xoáy ném 2 bóng.' }, '1+2+3+4': { desc: 'Home Run Derby kéo dài 6s.' } });
// EVO34C batter END
// EVO34C mortar BEGIN
addPilotEvos('mortar',
    { id: 'evo_mortar_3', name: 'Nã Bồi', cost: 130, desc: 'Quả cối trúng Hồng Tâm (lệch ≤ 18px) -> 0.5s sau rơi bồi 1 quả mini (0.6 dame) đúng chỗ đó.' },
    { id: 'evo_mortar_4', name: 'Bắn Đón Đầu', cost: 150, desc: 'Skill (CD 9s): bắn ngay 1 quả cối (không tốn đạn) vào VỊ TRÍ DỰ ĐOÁN của địch theo vận tốc hiện tại (vòng cảnh báo vẫn hiện). Nộ: +12 mỗi Hồng Tâm, +3 mỗi quả trúng. Tuyệt Kỹ CÔNG THÀNH: làn địch chia lưới 9 ô, 3 đợt pháo trong 3s rơi lần lượt 8 ô, chừa 1 ô AN TOÀN (viền xanh) — đọc ra thì sống (mỗi quả 14% Max HP, trần 60%). Pháo Công Thành trúng địch ≤ 15% -> SẬP THÀNH (kết liễu).',
      skill: { name: 'Bắn Đón Đầu', cooldown: 9, ultimateName: 'CÔNG THÀNH', ultimateTicks: 240, rageTime: 0.6, rageDamage: 6 } },
    { '1+3': { desc: 'Áp Suất Cao: Nã Bồi rơi 2 quả.' }, '2+3': { desc: 'Nhiệt Nhôm: quả Nã Bồi để lại Hố Nóng Đỏ.' }, '1+2+3+4': { desc: 'Ô an toàn đổi chỗ 1 lần trước đợt pháo cuối (nhấp nháy báo trước).' } });
// EVO34C mortar END
// EVO34C dynamite BEGIN
addPilotEvos('dynamite',
    { id: 'evo_dyn_3', name: 'Mìn Chôn', cost: 120, desc: 'Bó TNT nằm trên sân (không dính xe) quá 2s chui xuống đất thành MÌN: mất vòng cảnh báo, chỉ còn ụ đất + đèn đỏ, sống thêm 10s; xe địch chạm vào -> nổ ngay.' },
    { id: 'evo_dyn_4', name: 'Đào Hầm', cost: 150, desc: 'Skill (CD 11s): chui xuống đất 1.2s (bất tử, không bắn, tốc x2.2) rồi trồi lên: nổ quanh xe 70px (1.2 dame), xoá đạn địch trong 90px và ném miễn phí 1 bó Ném Cao vào X địch. Nộ: +10 mỗi Nổ Lan, +4 mỗi lần đào được vàng. Tuyệt Kỹ SIÊU MỎ VÀNG: 8 bó TNT nối dây rơi thành hàng trên làn địch, cảnh báo 1s rồi nổ chuỗi trái -> phải; mỗi bó trúng 12% Max HP và +$5 (trần 60% Max HP). Bó Siêu Mỏ trúng địch ≤ 20% -> SẬP MỎ (kết liễu).',
      skill: { name: 'Đào Hầm', cooldown: 11, ultimateName: 'SIÊU MỎ VÀNG', ultimateTicks: 130, rageTime: 0.6, rageDamage: 6 } },
    { '1+3': { desc: 'Kho Mở Rộng: +1 bó tối đa trên sân (thêm mìn).' }, '2+3': { desc: 'Nhiệt Nhôm: Mìn Chôn nổ trúng gây choáng 0.5s.' }, '1+2+3+4': { desc: 'Siêu Mỏ Vàng 12 bó.' } });
// EVO34C dynamite END
// EVO34 phao_dien BEGIN
addPilotEvos('phao_dien',
    { id: 'evo_pd_3', name: 'Điện Nối Cao Thế', cost: 140, desc: 'NHẤP nhanh khi Năng Lượng ≥ 60: tốn 60 Năng Lượng, vạch cảnh báo 0.3s dọc cột rồi phóng luồng điện cực mạnh — trúng địch 1.5 dame + EMP 3s (Câm Lặng, tắt mọi nội tại / tích năng lượng / Skill / Nộ). Hồi 8s. Tường chặn.' },
    { id: 'evo_pd_4', name: 'Cầu Sét', cost: 160, desc: 'Skill (CD 12s): quả cầu điện bay chậm xuyên tường về phía làn địch tại trục X của bạn (bấm Skill lần 2 để cầu DỪNG ngay tại chỗ), rồi đứng yên 5s (bán kính 70px). Không gây sát thương: địch trong cầu bị giật liên tục -> EMP (vẫn bắn được đạn thường nhưng ngắt tụ lực, tắt mọi nội tại / Skill / Nộ), vật triệu hồi bị vô hiệu. Đạn địch bay qua cầu bị TẨY thành đạn thường không hiệu ứng; đạn nổ phát nổ ngay tại chỗ chạm. Nộ: +6/giây khi Điện Tích đầy, +10 mỗi lần EMP bằng Điện Nối Cao Thế. Tuyệt Kỹ LÔI ĐÌNH VẠN QUÂN (4s): mây giông phủ sau lưng địch, sét đánh liên tục xuống làn địch (vòng cảnh báo 0.5s, né được) — mỗi đòn 7% Max HP + EMP và giật vật xung quanh; cột điện không tốn năng lượng; cuối cùng THIÊN LÔI khổng lồ bám địch rồi khoá 0.5s: 20% Max HP, địch ≤ 20% -> CHÁY ĐEN (trần 60% Max HP).',
      skill: { name: 'Cầu Sét', cooldown: 12, ultimateName: 'LÔI ĐÌNH VẠN QUÂN', ultimateTicks: 240, rageTime: 0.6, rageDamage: 6 } },
    { '1+3': { desc: 'Điện Nối Cao Thế rộng x1.5, hồi 6s.' }, '2+3': { desc: 'Hồi Lưu: Điện Nối Cao Thế trúng -> +2 lớp Giáp Điện và hoàn 30 Năng Lượng.' }, '1+4': { desc: 'Cầu Sét to hơn (90px), tích trữ 2 lượt (hồi 12s/lượt). Hai cầu gần nhau từ từ hút vào nhau rồi PHÁT NỔ: 2 dame vùng 130px + EMP 3s.' }, '2+4': { desc: 'Dùng Cầu Sét nhận ngay 2 lớp Giáp Điện.' }, '3+4': { desc: 'Cầu Sét DẪN ĐIỆN: chiếu cột điện vào cầu -> cầu nở to (105px) và phóng điện vào địch trong cầu 50% sát thương cơ bản / giây.' }, '1+2+3+4': { desc: 'Lôi Đình Vạn Quân kéo dài 5.5s, sét đánh dày hơn.' } });
// EVO34 phao_dien END
// EVO34 anh_kiem BEGIN
addPilotEvos('anh_kiem',
    { id: 'evo_ak_3', name: 'Đoạt Đạn', cost: 140, desc: 'Tích tối đa 2 lớp Đoạt Kiếm. Đoạt Kiếm thành công -> CƯỚP phát bắn của địch: phát kế tiếp của bạn bắn trả lại chính viên đó (giữ hình dạng, dame, nổ). Cướp tia -> kiếm khí lớn 1.5 dame xuyên.' },
    { id: 'evo_ak_4', name: 'Tĩnh Tâm', cost: 160, desc: 'Skill (CD 12s): tra kiếm 1s (đứng yên) — mọi đòn nhắm vào bạn bị chém tan (tối đa 5). Hết 1s -> NHẤT THIỂM: lướt tức thời tới trục của địch, chém kiếm khí 0.6 + 0.3 × số đòn đã chém tan, địch Câm Lặng 0.5s. Nộ: +12 mỗi Đoạt Kiếm, +3 mỗi đòn trúng, +4 mỗi đòn chém tan. Tuyệt Kỹ THIÊN ẢNH TRẢM: thế giới hoá mực, địch bị trói; 7 bóng kiếm lướt chéo qua địch thành hình ngôi sao, khựng lặng rồi tra kiếm "CẠCH" -> mọi vệt chém nổ cùng lúc: 4% Max HP mỗi vệt + Câm Lặng 1s; địch ≤ 20% -> NHẤT THIỂM kết liễu (trần 60% Max HP).',
      skill: { name: 'Tĩnh Tâm', cooldown: 12, ultimateName: 'THIÊN ẢNH TRẢM', ultimateTicks: 180, rageTime: 1, rageDamage: 3 } },
    { '1+3': { desc: 'Đoạt Đạn thành công làm mới Lướt Ảnh.' }, '2+3': { desc: 'Đoạt Đạn Câm Lặng địch thêm 0.5s.' }, '1+4': { desc: 'Nhất Thiểm xong được tăng tốc + làm mới Lướt Ảnh.' }, '2+4': { desc: 'Nhất Thiểm Câm Lặng địch 2s.' }, '3+4': { desc: 'Đạn bị chém tan trong Tĩnh Tâm thành đạn cướp; đạn cướp +50% dame.' }, '1+2+3+4': { desc: 'Thiên Ảnh Trảm 9 nhát.' } });
// EVO34 anh_kiem END
// EVO34D storm BEGIN
addPilotEvos('storm',
    {"id": "evo_storm_3", "name": "Gió Đổi Chiều", "cost": 130, "desc": "Đang lao lên làn địch: giữ ←/→ để LÁI cú lao theo địch. Đạn bị phản trên đường lao +50% dame."},
    {"id": "evo_storm_4", "name": "Hồi Phong", "cost": 150, "desc": "Skill (CD 10s): đang đứng -> phóng ngay GIÓ LỐC không cần tụ lực; đang ẩn trong Gió Lốc / Lôi Bão -> chém kết ngay rồi bay về làn, chém thêm 1 nhát trên đường về. Nộ: +10 mỗi cú lao phản được đạn. Tuyệt Kỹ CUỒNG PHONG LÔI BẠO (4s): mây đen kéo ngang trời, lốc khổng lồ trên làn địch đi theo xe bạn (lái bằng ←/→), hút địch, nuốt đạn địch, sét giáng mỗi 0.5s (9% Max HP, trần 60%); bất tử 1.5s đầu. Sét trúng địch ≤ 25% -> LỐC NUỐT (kết liễu).", "skill": {"name": "Hồi Phong", "cooldown": 10, "ultimateName": "CUỒNG PHONG LÔI BẠO", "ultimateTicks": 240, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Mắt Bão: lái nhanh hơn 50%, bẻ lái xoá đạn quanh xe."}, "1+4": {"desc": "Hồi Phong hồi chiêu nhanh hơn 25%."}, "2+3": {"desc": "Mỗi cú lao kéo theo 1 Phân Thân."}, "3+4": {"desc": "Đang ẩn trong lốc: giữ ←/→ lái cả cơn lốc."}, "2+4": {"desc": "Lôi Bạo kèm Phân Thân lao chém mỗi 1s."}, "1+2+3+4": {"desc": "Hồi Phong không hồi chiêu trong Lôi Bạo."}});
// EVO34D storm END
// EVO34D blade_god BEGIN
addPilotEvos('blade_god',
    {"id": "evo_blade_3", "name": "Kiếm Ý", "cost": 130, "desc": "Mỗi nhát kiếm trúng địch +1 bộ đếm Phá Thiên (tối đa 1 lần/0.5s, không bỏ qua nhát thứ 10) -> Phá Thiên Kiếm tới nhanh gấp đôi; Phá Thiên Kiếm +25% dame."},
    {"id": "evo_blade_4", "name": "Kiếm Quang Ám", "cost": 170, "desc": "Skill (CD 10s): gọi 1 Quang Kiếm + 1 Ám Kiếm lơ lửng trước xe 1.5s. NHẤP Bắn trong lúc đó -> HỢP KIẾM: Kiếm Quang Ám ngắm địch bay ra mang CẢ 2 hiệu ứng (sát thương Quang 0.5×Dame+1.1 + Ám 0.85×Dame, nổ Ám, vùng câm lặng, hố đen nếu có Evo 2, cột sáng). Không bấm -> 2 kiếm tự phóng riêng (Quang khoá cột địch phóng tia sau 0.5s, Ám ngắm rồi bay). Nộ: +4 mỗi nhát trúng, +12 mỗi Phá Thiên, +10 mỗi Hợp Kiếm trúng. Tuyệt Kỹ VẠN KIẾM QUY TÔNG (3.5s): đứng yên niệm kiếm và BẤT TỬ; 5 Kiếm Quang Ám tự aim địch lần lượt phóng (0.6 + nổ Ám + câm lặng mỗi thanh), rồi gọi PHÁ THIÊN KIẾM khổng lồ bám địch, khoá 0.5s rồi giáng 35% Max HP + câm lặng 2s; địch ≤ 30% -> CHÉM ĐÔI (trần 60% Max HP).", "skill": {"name": "Kiếm Quang Ám", "cooldown": 10, "ultimateName": "VẠN KIẾM QUY TÔNG", "ultimateTicks": 210, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Phá Thiên Kiếm kéo theo 2 Quang Kiếm hai bên."}, "2+4": {"desc": "Hợp Kiếm để lại hố đen lớn; Phá Thiên của Tuyệt Kỹ kéo theo 4 kiếm Tuyệt Diệt."}, "1+2+3+4": {"desc": "Sau Tuyệt Kỹ bộ đếm bắt đầu ở 5."}});
// EVO34D blade_god END
// EVO34D van_kiem BEGIN
addPilotEvos('van_kiem',
    {"id": "evo_vk_3", "name": "Tâm Kiếm", "cost": 130, "desc": "Vào Kiếm Thế chỉ sau 3s giữ (thay vì 6s). Chưa có Evo 2 thì nhả từ Kiếm Thế vẫn phóng 1 Đại Kiếm cỡ nửa (x5 dame)."},
    {"id": "evo_vk_4", "name": "Vạn Kiếm Quy Nhất", "cost": 160, "desc": "Skill (CD 12s): mọi kiếm đang treo/bay của bạn hợp thành 1 Đại Kiếm xuyên phóng thẳng, dame x(1 + 0.3 mỗi kiếm), tối đa x4. Nộ: +1 mỗi kiếm trúng, +10 mỗi lần vào Kiếm Thế. Tuyệt Kỹ KIẾM THẾ VẠN TƯỢNG (4s): Kiếm Thế tối đa không cần giữ và đi lại tự do, kiếm phóng tốc x3 từ 3 cửa trận sau lưng (trái/giữa/phải), kết thúc bằng 1 Đại Kiếm (trần 60% Max HP địch).", "skill": {"name": "Vạn Kiếm Quy Nhất", "cooldown": 12, "ultimateName": "KIẾM THẾ VẠN TƯỢNG", "ultimateTicks": 240, "rageTime": 0.7, "rageDamage": 6}},
    {"1+3": {"desc": "Mưa Kiếm gọi nhanh gấp đôi khi đang Kiếm Thế."}, "2+3": {"desc": "Vào Kiếm Thế chỉ sau 2s."}, "2+4": {"desc": "Vạn Kiếm Quy Nhất hồi chiêu 8s."}, "1+2+3+4": {"desc": "Kiếm Thế Vạn Tượng mở 5 cửa trận."}});
// EVO34D van_kiem END
// EVO34D water_gun BEGIN
addPilotEvos('water_gun',
    {"id": "evo_water_3", "name": "Nén Áp", "cost": 120, "desc": "Laser nước chỉ cần giữ 0.6s (thay vì 1s) và chỉ tốn 35% nội năng. Cột cảnh báo 0.5s giữ nguyên."},
    {"id": "evo_water_4", "name": "Áp Suất Cực Đại", "cost": 140, "desc": "Skill (CD 8s): bắn Laser nước ngay không cần giữ, không tốn nội năng (vẫn cột cảnh báo 0.5s). Nộ: +8 mỗi Laser/phát mạnh trúng, +2 mỗi giây Vòi Rồng trúng. Tuyệt Kỹ SÓNG THẦN: mực nước dâng ở mép phía bạn rồi bức tường nước toàn sân tràn sang làn địch: xoá mọi đạn địch trên đường, trúng địch 30% Max HP và đẩy ép về biên gần nhất.", "skill": {"name": "Áp Suất Cực Đại", "cooldown": 8, "ultimateName": "SÓNG THẦN", "ultimateTicks": 150, "rageTime": 0.7, "rageDamage": 6}},
    {"1+3": {"desc": "Laser nước Nén Áp chỉ tốn 25% nội năng."}, "2+4": {"desc": "Sóng Thần làm chậm 2s."}, "1+2+3+4": {"desc": "Sóng dội ngược lần 2 về phía địch (thêm 15% Max HP)."}});
// EVO34D water_gun END
// EVO34D am_duong_su BEGIN
addPilotEvos('am_duong_su',
    {"id": "evo_ads_3", "name": "Đảo Cực", "cost": 130, "desc": "GIỮ Bắn 0.4s (hồi 1s): mọi bùa đang dán trên địch đảo Âm <-> Dương (trừ lá cũ nhất) -> chồng bùa cùng cực thành cặp lệch và kích nổ ngay. Bùa tồn tại lâu gấp đôi. CHỒNG BÙA: 2 lá cùng cực dán chồng hoá ấn — 2 Âm = BĂNG PHONG ẤN (trói 1s, chậm 2s, vùng băng, 0.3 dame; vụ nổ gây CÂM LẶNG + EMP 2s); 2 Dương = LIỆT DƯƠNG THIÊU (nổ 1.5 dame xuyên khiên + CHOÁNG 0.8s, thiêu 0.12 dame/0.5s trong 3s)."},
    {"id": "evo_ads_4", "name": "Thái Cực Đồ", "cost": 160, "desc": "Skill (CD 14s): đặt pháp đồ âm dương 3s trước xe: đạn địch vào nửa Âm chậm 60%, vào nửa Dương bị đảo ngược về chủ. Nộ: +10 mỗi cặp bùa nổ. Tuyệt Kỹ CỬU VĨ THỨC THẦN (5s): hồ ly trắng chín đuôi hiện sau xe, mỗi 0.5s một đuôi phóng 1 lá Hồ Phù (Âm/Dương xen kẽ) TỰ ĐUỔI theo địch và dán lên địch; mỗi cặp Âm-Dương nổ liên hoàn (nổ bùa 1.25 + choáng + câm, thêm 7% Max HP). Lá thứ 9 dán khi địch ≤ 30% -> kết liễu (trần 60% Max HP).", "skill": {"name": "Thái Cực Đồ", "cooldown": 14, "ultimateName": "CỬU VĨ THỨC THẦN", "ultimateTicks": 300, "rageTime": 0.7, "rageDamage": 6}},
    {"1+3": {"desc": "Đảo cực gây choáng 0.3s."}, "2+4": {"desc": "Thái Cực Đồ hết giờ để lại Pháp Trận."}, "1+2+3+4": {"desc": "Cửu Vĩ có 12 đuôi bùa."}});
// EVO34D am_duong_su END
// EVO34E lazer_beam BEGIN
addPilotEvos('lazer_beam',
    {"id": "evo_beam_3", "name": "Bẻ Tia", "cost": 130, "desc": "Đang chiếu, tia TỰ BẺ theo địch tối đa ±22° (xoay có giới hạn tốc độ) — địch chạy ngang vẫn bị tia bám theo."},
    {"id": "evo_beam_4", "name": "Tụ Quang Nổ", "cost": 150, "desc": "Skill (CD 10s, cần ⚡ ≥ 20%): ngắt tia, TOÀN BỘ Năng Lượng còn lại nén thành 1 cầu sáng (0.5 + 1.3 × %NL dame, to theo NL) nổ khi trúng. Nộ: ~+2/giây tia trúng, +8 mỗi cầu sáng trúng. Tuyệt Kỹ NHẬT THỰC 3.5s: sân tối lại, vòng sáng từ trời bám theo địch (cảnh báo co lại 0.5s rồi mới đốt), trúng liên tục vòng nở to; mỗi nhịp 3.5% Max HP địch (trần 60%). Địch ≤ 20% đứng trong vòng 1s liên tục -> NHẬT THỰC TOÀN PHẦN (kết liễu).", "skill": {"name": "Tụ Quang Nổ", "cooldown": 10, "ultimateName": "NHẬT THỰC", "ultimateTicks": 210, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Năng Lượng Xanh: chiếu tia không còn giảm tốc."}, "2+4": {"desc": "Khuếch Đại: cầu sáng Thiêu Đốt địch 3s."}, "1+2+3+4": {"desc": "Nhật Thực kéo dài 5s."}});
// EVO34E lazer_beam END
// EVO34E chrononeo BEGIN
addPilotEvos('chrononeo',
    {"id": "evo_cn_3", "name": "Dư Âm Thời Đại", "cost": 140, "desc": "Đổi thế -> bắn MIỄN PHÍ 1 loạt của thế vừa rời (rời Chrono: 1 viên đồng x1.5 xuyên, Xé Giáp; rời Neo: 3 viên quạt) và hồi chiêu đổi thế giảm 1.5s."},
    {"id": "evo_cn_4", "name": "Song Thời Đại", "cost": 170, "desc": "Skill (CD 14s): 3s CẢ HAI thế cùng lúc — mỗi phát Chrono kèm 2 viên Neo, mỗi loạt Neo kèm 1 viên đồng (không tốn thêm đạn). Nộ: +8 mỗi Thời Khắc, +6 mỗi lần đổi thế. Tuyệt Kỹ HỘI TỤ THỜI KHÔNG: radar Chrono xả nguyên băng đầy đạn tự tìm + Mưa Đạn Neo + Ảnh Chiếu bất tử 5s tự bắn, cùng lúc (trần 60% Max HP địch).", "skill": {"name": "Song Thời Đại", "cooldown": 14, "ultimateName": "HỘI TỤ THỜI KHÔNG", "ultimateTicks": 300, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Bước Thời Gian: đổi thế nạp thêm +2 đạn vào băng mới."}, "2+4": {"desc": "Dòng Chảy: radar Hội Tụ Thời Không +3 viên."}, "1+2+3+4": {"desc": "Song Thời Đại kéo dài 5s."}});
// EVO34E chrononeo END
// EVO34E gemini BEGIN
addPilotEvos('gemini',
    {"id": "evo_gem_3", "name": "Lá Chắn Song Sinh", "cost": 130, "desc": "2 xe cách nhau ≤ 100px (sợi liên kết xanh-hồng) -> sát thương 1 xe nhận được CHIA ĐÔI cho xe kia, và Song Hưởng nổ thêm 80% dame (thay vì 50%)."},
    {"id": "evo_gem_4", "name": "Cộng Hưởng Cưỡng Bức", "cost": 160, "desc": "Skill (CD 12s): 3s mọi viên trúng của Alpha/Beta TỰ KÍCH Song Hưởng (không cần lần lượt trúng). Nộ: +8 mỗi Song Hưởng, +15 mỗi lần cứu đồng đội. Tuyệt Kỹ NHẤT THỂ 6s (cần cả 2 xe đang đứng): Bản Sao nhập vào xe, HP gộp làm một, mỗi phát bắn 2 viên Alpha + Beta tự Song Hưởng; hết giờ tách ra chia máu đều (trần 60% Max HP địch).", "skill": {"name": "Cộng Hưởng Cưỡng Bức", "cooldown": 12, "ultimateName": "NHẤT THỂ", "ultimateTicks": 360, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Liên Kết: lá chắn song sinh tầm 140px."}, "2+4": {"desc": "Đệ Quy: mỗi lần Nhất Thể +1 tầng Đệ Quy."}, "1+2+3+4": {"desc": "Nhất Thể 8s và hồi sinh luôn đồng đội đang gục."}});
// EVO34E gemini END
// EVO34E blood_lord BEGIN
addPilotEvos('blood_lord',
    {"id": "evo_bd_3", "name": "Hiến Huyết", "cost": 120, "desc": "Mỗi lần trả máu cho Huyết Phá / Huyết Tiễn -> +30% Bể Máu (của tối đa): máu đã hiến thành nhiên liệu cho Huyết Cầu."},
    {"id": "evo_bd_4", "name": "Rút Huyết Ngay", "cost": 170, "desc": "Skill (CD 14s, cần ≥ 1 Bể Máu): chuyển NGAY Bể Máu thành HP (tỉ lệ như cũ), không cần 8s yên ổn. Nộ: +1 mỗi 0.1 HP hút được. Tuyệt Kỹ HUYẾT NGUYỆT 5s: trăng máu mọc, Bể Máu không trần & tích x2, mỗi 0.5s địch rỉ 4% Max HP (vẫn hút máu); hết trăng bắn MIỄN PHÍ 1 Huyết Cầu khổng lồ theo Bể Máu (trần 60% Max HP địch). Huyết Cầu trúng địch ≤ 25% -> HUYẾT NGUYỆT TẬN (kết liễu).", "skill": {"name": "Rút Huyết Ngay", "cooldown": 14, "ultimateName": "HUYẾT NGUYỆT", "ultimateTicks": 300, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Đào Thoát: Bể Máu ≥ 50% thì Bể trả thay HP khi hiến huyết."}, "2+4": {"desc": "Cường Hóa: Huyết Nguyệt mở Bóng Ma Màn Đêm."}, "1+2+3+4": {"desc": "Huyết Nguyệt kéo dài 7s."}});
// EVO34E blood_lord END
// EVO34E kazuki BEGIN
addPilotEvos('kazuki',
    {"id": "evo_kaz_3", "name": "Tàn Ảnh Kiếm", "cost": 160, "desc": "Mỗi Kiếm Thế Quyết -> 0.5s sau 1 Hư Ảnh tím TỰ LẶP LẠI đúng đòn đó với 50% dame (không tốn Ý Niệm, không cộng Kiếm Ý; Loạn Vũ không lặp)."},
    {"id": "evo_kaz_4", "name": "Nhất Niệm", "cost": 200, "desc": "Skill (CD 12s): tung NGAY 1 Kiếm Thế Quyết không cần 2 nhịp, không tốn Ý Niệm — chọn theo hướng đang giữ: ← AA, → BA, không giữ AB, giữ cả 2 BB. Nộ: +6 mỗi Kiếm Thế Quyết, +15 mỗi Nghịch Trảm đỡ trúng. Tuyệt Kỹ VÔ TƯỚNG KIẾM VỰC (cần Kiếm Ý ≥ 5, tiêu 5): mực tàu loang trên sân, bản thân + 2 Hư Ảnh tung liền cả 4 Kiếm Thế Quyết trong 2s (trần 60% Max HP địch). Kết thúc mà địch ≤ 25% -> kết liễu.", "skill": {"name": "Nhất Niệm", "cooldown": 12, "ultimateName": "VÔ TƯỚNG KIẾM VỰC", "ultimateTicks": 150, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Vô Niệm: Tàn Ảnh 70% dame."}, "2+4": {"desc": "Bách Biến: Kiếm Vực có 3 Hư Ảnh."}, "1+2+3+4": {"desc": "Sau Kiếm Vực, Nghịch Trảm hồi xong ngay."}});
// EVO34E kazuki END
// EVO34D the_strongest BEGIN
addPilotEvos('the_strongest',
    {"id": "evo_strongest_3", "name": "Hắc Thiểm Liên Hoàn", "cost": 160, "desc": "Hắc Thiểm trúng -> 0.5s cửa sổ (vòng đỏ quanh xe): NHẤP Bắn tung Hắc Thiểm nữa không hồi chiêu, không tốn Chú Lực (tối đa 2 lần nối)."},
    {"id": "evo_strongest_4", "name": "Dịch Chuyển", "cost": 200, "desc": "Skill (CD 5s): dịch chuyển tức thì, không tốn Chú Lực, không ngắt niệm — giữ ←/→ nhảy 150px theo hướng đó; không giữ: có đạn sát xe thì né sang phía an toàn, không có thì hiện ra đúng cột địch. Vô Hạn 0.3s khi hiện ra, chỗ cũ để tàn ảnh Lam 0.5s nuốt đạn địch; bắn trong 1s sau đó +25% dame. Nộ: +0.5 mỗi Chú Lực tiêu, +10 mỗi đòn bị Chú Lực đỡ, +4 mỗi lần dịch chuyển né đạn. Tuyệt Kỹ HƯ THỨC: TỬ — CỰC ĐẠI (cần & tốn 60% Chú Lực, 2.5s, đứng yên niệm, Vô Hạn tự duy trì): LAM CỰC ĐẠI mở điểm kỳ dị xanh trên làn địch 1.15s — kéo địch về tâm, hút nghiền mọi đạn địch; rồi HÁCH CỰC ĐẠI lao gặp Lam -> cột tím rộng 100px (báo trước 0.6s, né được): tia TỬ xuyên cả sân 2.4 dame (sượt mép 0.8), xoá đạn, phá hòm; kết liễu địch ≤ 20% (trần 60% Max HP).", "skill": {"name": "Dịch Chuyển", "cooldown": 5, "ultimateName": "HƯ THỨC: TỬ — CỰC ĐẠI", "ultimateTicks": 150, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Hư Thức Tử: mỗi lần Hắc Thiểm nối hoàn 30 Chú Lực."}, "2+3": {"desc": "Hắc Thiểm nối +30% dame."}, "2+4": {"desc": "Lục Nhãn: Tử Cực Đại xong hồi đầy Chú Lực."}, "1+2+3+4": {"desc": "Tử Cực Đại bắn thêm tia thứ 2 khoá theo vị trí mới của địch."}});
// EVO34D the_strongest END
// EVO34D mirror BEGIN
addPilotEvos('mirror',
    {"id": "evo_mirror_3", "name": "Ảnh Kép", "cost": 120, "desc": "Trong 1.5s bắn nhanh sau khi Đổi, mỗi viên kèm 1 viên ẢNH bắn ra từ vị trí đối xứng của sân (60% dame)."},
    {"id": "evo_mirror_4", "name": "Vỡ Gương", "cost": 150, "desc": "Skill (CD 10s): Đổi ngay không cần giữ 1s (không tốn hồi chiêu Đổi), chỗ cũ vỡ thành 6 mảnh kính bay về địch (35% dame/mảnh). Nộ: +8 mỗi viên Ảnh trúng, +6 mỗi lần Đổi. Tuyệt Kỹ MÊ CUNG GƯƠNG (5s): 2 vách gương dựng hai bên địch thành XÀ LIM GƯƠNG rộng 104px (địch không ra được, chậm 30%); đạn của bạn trong làn địch chạm vách thì dội lại (tối đa 3 lần, +15% dame mỗi lần); 3 bóng gương ở các vị trí đối xứng mỗi 0.33s bắn quạt 3 viên 55% dame phủ kín xà lim; đạn địch chạm bóng gương bị phản 50%. Cuối chiêu GƯƠNG VỠ: mảnh kính dồn vào giữa 0.5 + 6% Max HP (trần 60% Max HP địch).", "skill": {"name": "Vỡ Gương", "cooldown": 10, "ultimateName": "MÊ CUNG GƯƠNG", "ultimateTicks": 300, "rageTime": 0.7, "rageDamage": 6}},
    {"1+3": {"desc": "Ảnh Kép 100% dame."}, "2+4": {"desc": "Vỡ Gương tạo Ảnh chiếu địch như Evo 2."}, "1+2+3+4": {"desc": "Mê Cung Gương 6s, bóng gương bắn 70% dame."}});
// EVO34D mirror END
// EVO34D sukuna BEGIN
addPilotEvos('sukuna',
    {"id": "evo_sukuna_3", "name": "Giải Lưới", "cost": 150, "desc": "Chém Giải rồi GIỮ tiếp -> 3 nhát Giải tự cắt thành lưới chéo (tốn 3× Chú Lực một nhát)."},
    {"id": "evo_sukuna_4", "name": "Phách Thích Ứng", "cost": 200, "desc": "Skill (CD 9s): nhát chém lớn 0.3 + 8% Max HP địch, xuyên khiên. Nộ: +1 mỗi Chú Lực tiêu, +12 mỗi Hắc Thiểm. Tuyệt Kỹ CHÂN THÂN: TỨ THỦ LƯỠNG DIỆN (cần Chú Lực ≥ 60, 4s): hiện chân thân 4 tay; mỗi 0.33s một tay vạch 1 đường cắt dốc xuyên qua vị trí địch (vạch đỏ báo trước 0.4s, lách ngang để né) rồi Giải cắt 0.35 dame + 1 Vết Chém (tối đa 6). Hết chiêu mặt thứ hai mở mắt: LƯỠNG DIỆN · PHÁCH nổ mọi Vết Chém 0.25 dame/vết xuyên khiên; địch ≤ 25% bị băm nát (trần 60% Max HP).", "skill": {"name": "Phách Thích Ứng", "cooldown": 9, "ultimateName": "TỨ THỦ LƯỠNG DIỆN", "ultimateTicks": 240, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Fuga: nhát Giải Lưới trúng để lại lửa 2s."}, "1+4": {"desc": "Phách trúng hoàn 15 Chú Lực."}, "2+3": {"desc": "Nhát Giải Lưới rộng gấp đôi."}, "3+4": {"desc": "Phách kèm 2 nhát Giải chéo hai bên."}, "2+4": {"desc": "Phách Diện Rộng: đường cắt Tứ Thủ xoá đạn thường của địch nằm trên nó."}, "1+2+3+4": {"desc": "Tứ Thủ 5s, kết thúc bằng 1 Fuga miễn phí."}});
// EVO34D sukuna END
// EVO34D magician BEGIN
addPilotEvos('magician',
    {"id": "evo_mag_3", "name": "Lá Bài Giấu Tay", "cost": 130, "desc": "Phân ảnh bị địch phá -> nổ thành 2 lá bài bay về địch (50% dame, trúng choáng 0.5s)."},
    {"id": "evo_mag_4", "name": "Màn Nhung", "cost": 160, "desc": "Skill (CD 13s): rèm đỏ phủ làn mình 1.5s — bạn & phân ảnh tàng hình; rèm mở, bạn và mọi phân ảnh xáo vị trí. Nộ: +10 mỗi lần địch phá phân ảnh (+5 khi bắn trúng Ảo Ảnh Hoàn Hảo), +15 khi Thoát Chết. Tuyệt Kỹ ĐẠI DIỄN: MÀN BIẾN MẤT (4s): sân khấu dựng lên (rèm, đèn chiếu, bóng đèn). 2.5s MƯA MŨ: mỗi 0.3s một chiếc mũ rơi vào làn địch (vòng báo 0.45s, né được) trúng 0.4 dame, mỗi mũ thả 2 bồ câu tự đuổi 25% dame. 1.5s cuối HỘP BIẾN MẤT nhốt địch (không đi, không bắn) rồi TA-DA: nổ 1 + 8% Max HP xuyên khiên; địch ≤ 25% máu -> BIẾN MẤT (trần 60% Max HP).", "skill": {"name": "Màn Nhung", "cooldown": 13, "ultimateName": "ĐẠI DIỄN: MÀN BIẾN MẤT", "ultimateTicks": 240, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Lá Bài Giấu Tay nổ 3 lá, 100% dame."}, "1+4": {"desc": "Màn Nhung hồi đầy đạn."}, "2+3": {"desc": "Lá bài trúng +1 tầng Suy Yếu."}, "2+4": {"desc": "Loạn Ảnh: Màn Nhung sinh thêm 1 Ảo Ảnh Hoàn Hảo."}, "3+4": {"desc": "Màn Nhung giảm 3s hồi chiêu Phân Ảnh."}, "1+2+3+4": {"desc": "Hộp Biến Mất nhốt 3s (Tuyệt Kỹ 5.5s)."}});
// EVO34D magician END
// EVO34D portal BEGIN
addPilotEvos('portal',
    {"id": "evo_portal_3", "name": "Đạn Xuyên Biên", "cost": 120, "desc": "Đạn chạm biên trái/phải chui ra biên đối diện (như xe), +20% dame mỗi lần xuyên (tối đa 3). Sau khi xe xuyên biên, 1s đầu đạn bắn chéo về phía biên vừa đi qua."},
    {"id": "evo_portal_4", "name": "Gấp Không Gian", "cost": 150, "desc": "Skill (CD 7s): dịch chuyển tức thì sang vị trí đối xứng ở biên kia (X -> W−X), kích hoạt luôn hiệu ứng xuyên biên (Evo 1/2). Nộ: +8 mỗi lần xe xuyên biên, +6 mỗi đạn đã xuyên biên trúng địch. Tuyệt Kỹ KHÔNG GIAN GẤP KHÚC (6s): mở dãy 5 cổng SAU LƯNG BẠN; lần lượt từng cổng khoá vị trí địch (vạch ngắm đỏ 0.33s, né được) rồi bắn đạn chéo về đó (55% dame, nhanh x1.35); nửa sau 2 cổng/lượt, cuối chiêu mọi cổng cùng khai hoả (trần 60% Max HP).", "skill": {"name": "Gấp Không Gian", "cooldown": 7, "ultimateName": "KHÔNG GIAN GẤP KHÚC", "ultimateTicks": 360, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Đạn Cổng Bắn cũng xuyên biên."}, "1+4": {"desc": "Gấp Không Gian nạp sẵn đạn nổ."}, "2+3": {"desc": "Gấp Không Gian hồi đầy đạn."}, "3+4": {"desc": "Gấp Không Gian mở cửa sổ bắn chéo xuyên biên 1.5s."}, "1+2+3+4": {"desc": "Không Gian Gấp Khúc mở 7 cổng, đạn cổng nổ."}});
// EVO34D portal END
// EVO34D inventor BEGIN
addPilotEvos('inventor',
    {"id": "evo_inv_3", "name": "Drone 1021", "cost": 130, "desc": "Drone thế hệ mới: +50% Máu, +40% dame, KHÁNG EMP & mọi khống chế. Xe bạn cũng KHÁNG EMP & khống chế (choáng, đóng băng, trói, chậm, câm lặng, mù, loạn, kéo/đẩy). GIỮ Bắn > 0.2s = lái drone bằng ←/→ (xe đứng yên, không bắn); drone đang lái bắn mỗi 0.35s (60% dame)."},
    {"id": "evo_inv_4", "name": "Drone Cảm Tử", "cost": 150, "desc": "Skill (CD 12s): 1 drone lao vào địch nổ 2 dame, hồi sinh sau 4s. Nộ: +6 mỗi Linh Kiện, +8 mỗi phát drone trúng. Tuyệt Kỹ PHÁT MINH THẾ KỶ (6s): dựng Pháo Tesla trên làn mình, nối sét với mọi drone thành lưới điện; mỗi drone phóng cột sét dọc về làn địch — địch chạm cột 0.25 dame + choáng 0.6s (trần 60% Max HP).", "skill": {"name": "Drone Cảm Tử", "cooldown": 12, "ultimateName": "PHÁT MINH THẾ KỶ", "ultimateTicks": 360, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Drone lái tay bắn 100% dame."}, "1+4": {"desc": "Drone Cảm Tử nổ rộng hơn."}, "2+3": {"desc": "Mọi drone cùng lái theo đội hình."}, "3+4": {"desc": "Lái drone hồi 1s hồi chiêu Drone Cảm Tử mỗi phát trúng."}, "1+2+3+4": {"desc": "Lưới điện chặn đạn thường của địch."}});
// EVO34D inventor END
// EVO34D shortgunATK BEGIN
addPilotEvos('shortgunATK',
    {"id": "evo_sg_3", "name": "Rút Lui Chiến Thuật", "cost": 120, "desc": "GIỮ Bắn khi nón vừa nổ -> bật ngay về chỗ cũ, bắn 1 viên ngắm địch trên đường lùi (100% dame)."},
    {"id": "evo_sg_4", "name": "Đột Kích Thẳng", "cost": 150, "desc": "Skill (CD 10s): lướt ngang về cột của địch rồi Xung Phong ngay (không tốn đạn). Nộ: +12 mỗi nón trúng, +4 mỗi lần Xung Phong. Tuyệt Kỹ CHIẾN TRANH CHỚP NHOÁNG (4s): mỗi nhấp Bắn là lướt chéo về phía địch + Xung Phong không hồi chiêu, không tốn đạn, bất tử 0.2s mỗi lần lao (trần 60% Max HP). Kết liễu: địch ≤ 30% dính nón.", "skill": {"name": "Đột Kích Thẳng", "cooldown": 10, "ultimateName": "CHIẾN TRANH CHỚP NHOÁNG", "ultimateTicks": 240, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Dragon Strike: đường lùi để lại Biển Lửa."}, "1+4": {"desc": "Đột Kích Thẳng bất tử 0.33s."}, "2+3": {"desc": "Rút lui hồi 1 đạn."}, "2+4": {"desc": "Tàn Phá: Đột Kích Thẳng kèm Double Tap."}, "3+4": {"desc": "Rút lui giảm 2s hồi chiêu Đột Kích."}, "1+2+3+4": {"desc": "Chiến Tranh Chớp Nhoáng 5s."}});
// EVO34D shortgunATK END
// EVO34D thunder BEGIN
addPilotEvos('thunder',
    {"id": "evo_thun_3", "name": "Lưới Dẫn Lôi", "cost": 150, "desc": "Thương cắm trên sân nối sét với cây gần nhất; đạn thường của địch đi qua dây sét bị phá, địch chạm dây 0.2 dame (mỗi 0.5s)."},
    {"id": "evo_thun_4", "name": "Triệu Thương", "cost": 160, "desc": "Skill (CD 9s): mọi thương trên sân bay về tay ngay (chém trên đường về) + 1 Lôi Minh. Nộ: +10 mỗi Lôi Minh, +5 mỗi thương trúng. Tuyệt Kỹ LÔI ĐỘN VẠN DẶM (3s, bất tử): hoá sét nhảy qua lại giữa các cây thương và làn địch; mỗi đường nhảy báo trước 0.25s, trúng địch 0.6 dame (trần 60% Max HP, kết liễu ≤ 25%); kết thúc bằng Thiên Lôi Giáng.", "skill": {"name": "Triệu Thương", "cooldown": 9, "ultimateName": "LÔI ĐỘN VẠN DẶM", "ultimateTicks": 180, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Phá Sấm: chạm dây sét choáng 0.3s."}, "1+4": {"desc": "Triệu Thương bất tử 0.5s."}, "2+3": {"desc": "Dây sét gây 0.3 dame."}, "2+4": {"desc": "Rẽ Mây: mỗi đường nhảy Lôi Độn 0.8 dame."}, "3+4": {"desc": "Lưới Dẫn Lôi phá cả đạn đặc biệt."}, "1+2+3+4": {"desc": "Vào Thiên Kiếp ngay sau Tuyệt Kỹ."}});
// EVO34D thunder END
// EVO34D magnet BEGIN
addPilotEvos('magnet',
    {"id": "evo_mag_net_3", "name": "Lá Chắn Từ", "cost": 130, "desc": "Đạn địch đi trong vùng Cột Từ CÙNG CỰC với bạn bị bẻ lệch ngang khỏi xe."},
    {"id": "evo_mag_net_4", "name": "Đảo Cực Toàn Sân", "cost": 150, "desc": "Skill (CD 7s): mọi Cột Từ của bạn và Ấn Từ / Nhiễm Từ trên địch đảo cực ngay (hút thành đẩy, đẩy thành hút); cột mạnh lại 1s. Nộ: +10 mỗi Lướt Cực Tính, +6 mỗi Ấn Từ gắn. Tuyệt Kỹ SIÊU HỐ TỪ (3s): tâm làn địch thành hố từ hút địch, đạn địch và thùng đồ; rồi nổ 0.5 dame đẩy văng địch, va tường +1 dame (trần 60% Max HP).", "skill": {"name": "Đảo Cực Toàn Sân", "cooldown": 7, "ultimateName": "SIÊU HỐ TỪ", "ultimateTicks": 180, "rageTime": 0.6, "rageDamage": 6}},
    {"1+3": {"desc": "Lá Chắn Từ đẩy đạn ngược về địch (60% dame)."}, "1+4": {"desc": "Đảo Cực Toàn Sân hồi ngay Lướt Cực Tính."}, "2+3": {"desc": "Lưới Từ Cực: đảo cực giật điện địch trong vùng cột (0.3 dame)."}, "2+4": {"desc": "Đảo Cực Toàn Sân giật điện địch trong vùng cột."}, "3+4": {"desc": "Lá Chắn Từ bẻ lệch mạnh gấp đôi."}, "1+2+3+4": {"desc": "Siêu Hố Từ 2 lần liên tiếp."}});
// EVO34D magnet END
// EVO34E tsukiyo BEGIN
addPilotEvos('tsukiyo',
    {"id": "evo_tsu_3", "name": "Liên Hoàn Nhẫn Thuật", "cost": 150, "desc": "Ra chiêu 2 phong cách KHÁC NHAU liên tiếp trong 3s -> NHẪN THUẬT TỔNG HỢP: 3 phi tiêu lửa toả quạt miễn phí; đủ cả 3 phong cách -> thêm 1 lướt chém Tất Sát miễn phí (hồi 4s). Chấm màu dưới xe cho biết chuỗi đang có."},
    {"id": "evo_tsu_4", "name": "Phi Lôi Thần", "cost": 180, "desc": "Skill (CD 10s): bấm lần 1 ném kunai đánh dấu (trúng địch -> dấu bám theo địch); bấm lần 2 trong 4s -> dịch chuyển tới cột của kunai và lướt chém Tất Sát miễn phí. Nộ: +8 mỗi phi tiêu trúng, +12 mỗi Hỏa Cầu trúng. Tuyệt Kỹ NGUYỆT ẢNH: trăng bạc mọc, thời gian chậm (địch chậm 60%), Tsukiyo dịch chuyển & lướt Tất Sát 5 lần liên tiếp không tốn Nội Năng, bất tử khi lướt (trần 60% Max HP địch). Lướt trúng địch ≤ 25% -> NGUYỆT TRẢM (kết liễu).", "skill": {"name": "Phi Lôi Thần", "cooldown": 10, "ultimateName": "NGUYỆT ẢNH", "ultimateTicks": 240, "rageTime": 0.5, "rageDamage": 6}},
    {"1+3": {"desc": "Sắc Bén: Tổng Hợp chỉ cần 2 phong cách là có cả lướt chém."}, "2+4": {"desc": "Nhẫn Đạo: kunai trúng địch hồi 20 Nội Năng."}, "1+2+3+4": {"desc": "Nguyệt Ảnh 7 lần lướt."}});
// EVO34E tsukiyo END

// ==========================================
// EVO 3 / EVO 4 CÓ LỰA CHỌN NHÁNH (hệ thống chung — body nào khai báo EVO_BRANCHES[body][slot] sẽ dùng)
// ------------------------------------------
// Mua thẻ Evo 3 (hoặc Evo 4) -> mở HUB "CHỌN NHÁNH TIẾN HÓA" (js/game/evo-branch.js) chọn 1 trong 2 nhánh.
// Lựa chọn lưu ở trường thuần p.evoBranch = { 3: 'a'|'b', 4: 'a'|'b' } (có trong NET_LOADOUT_KEYS).
// Chưa chọn (bot, Phòng Tập, dữ liệu cũ) -> mặc định nhánh 'a'.
// Mỗi nhánh: { id, name, icon, desc, skill? } — `skill` (chỉ Evo 4) thay cấu hình Skill/Nộ của thẻ khi chọn nhánh đó.
// ==========================================
const EVO_BRANCHES = {};
function evoBranchList(body, slot) { return (EVO_BRANCHES[body] && EVO_BRANCHES[body][slot]) || null; }
function evoBranch(p, slot, body = p && p.weapon) {
    const list = evoBranchList(body, slot);
    if (!list) return null;
    const v = p && p.evoBranch && p.evoBranch[slot];
    return list.some(b => b.id === v) ? v : list[0].id;
}
function evoBranchInfo(p, slot, body = p && p.weapon) {
    const list = evoBranchList(body, slot), id = evoBranch(p, slot, body);
    return list ? list.find(b => b.id === id) : null;
}
// Đã chọn nhánh thật sự chưa (dùng cho HUB / chặn Sẵn Sàng)
function evoBranchChosen(p, slot) { return !!(p && p.evoBranch && p.evoBranch[slot]); }

// EVO34 idol BEGIN
addPilotEvos('idol',
    { id: 'evo_idol_3', name: 'Idol · Chọn Nhánh Evo 3', cost: 150, desc: 'KHÔNG cần mốc Fan. Mua xong chọn 1 trong 2 nhánh: 🎆 CONCERT BÙNG NỔ (đổi Phong Cách -> nhịp DROP; đủ 3 Phong Cách trong 4s -> ENCORE COMBO) hoặc 🌗 THẦN TƯỢNG HAI MẶT (giữ 1s đổi Idol Sáng ⇄ Idol Tối).' },
    { id: 'evo_idol_4', name: 'Idol · Skill & Nộ', cost: 170, desc: 'KHÔNG cần mốc Fan. Mở nút Skill + Nộ. Mua xong chọn 1 trong 2 nhánh: 🌍 WORLD TOUR (Skill Fan Meeting · Nộ MEGA CONCERT) hoặc 📰 SCANDAL (Skill Tin Đồn · Nộ HỌP BÁO).',
      skill: { name: 'Fan Meeting', cooldown: 12, ultimateName: 'MEGA CONCERT', ultimateTicks: 360, rageTime: 0.8, rageDamage: 6 } },
    { '1+2+3+4': { legacy: true, desc: 'Huyền Thoại Sân Khấu + mọi nhánh.' } });
if (typeof EVOLUTIONS !== 'undefined' && FEATURE_EVO34) EVO_BRANCHES.idol = {
    3: [
        { id: 'a', icon: '🎆', name: 'Concert Bùng Nổ', desc: 'Mỗi lần ĐỔI Phong Cách -> nhịp DROP: sóng âm rộng bay về phía địch 0.25 st (hồi 1.5s). Dùng đủ 3 Phong Cách (Vũ Đạo, Tâm Điểm, Quyến Rũ) trong 4s -> ENCORE COMBO: vòng cảnh báo 0.8s dưới chân địch rồi nổ lớn 1.0 st + choáng 0.5s (hồi 5s).' },
        { id: 'b', icon: '🌗', name: 'Thần Tượng Hai Mặt', desc: 'GIỮ 1s khi Sân Khấu chưa sẵn (hoặc chọn 🌗 trong vòng chọn Sân Khấu) -> đổi Idol Sáng ⇄ Idol TỐI (Tối kéo dài 6s rồi tự về Sáng; nhánh này +1 Max HP); ĐỔI MẶT làm mọi Phong Cách hồi xong ngay + 20 Náo Nhiệt (mỗi 6s 1 lần). Idol Tối: Quyến Rũ -> GHEN TUÔNG (Tim đen to & nhanh 2.0 st, không Mê Hoặc, vẫn kèm sóng Quyến Rũ) · Vũ Đạo -> MOONWALK (lướt ngang lùi xa địch 0.5s, xả 4 dải Sóng Tối rộng 0.7 st về làn địch); Sóng Âm thường +30% st khi Tối · Tâm Điểm -> PAPARAZZI (đèn flash rộng cảnh báo 0.25s: 1.6 st, choáng 0.3s, MÙ 2s, câm lặng 0.75s).' },
    ],
    4: [
        { id: 'a', icon: '🌍', name: 'World Tour', desc: 'Skill FAN MEETING (CD 12s): 3 Fan nhỏ đứng trước xe 5s, mỗi Fan đỡ 1 viên đạn địch và cứ 1.2s ném Lightstick (0.3 st) vào địch. Nộ MEGA CONCERT (6s): sân khấu toàn sân, mỗi phách (0.75s) toả sóng mê 0.5s rộng cả sân + tung 1 Phong Cách MIỄN PHÍ (Tim -> Lazer -> Vũ Đạo...), kết thúc PHÁO HOA 1.0 st (kết liễu ≤ 15%). Trần 60% máu địch.',
          skill: { name: 'Fan Meeting', cooldown: 12, ultimateName: 'MEGA CONCERT', ultimateTicks: 360, rageTime: 0.8, rageDamage: 6 } },
        { id: 'b', icon: '📰', name: 'Scandal', desc: 'Skill TIN ĐỒN (CD 12s): ném tờ báo lá cải; trúng địch -> 5s Tin Đồn dồn mọi sát thương Idol gây ra, hết giờ NỔ LẠI 50% (tối đa 2.5). Nộ HỌP BÁO (6s): máy ảnh chớp liên tục KHOÁ địch 4.8s — Mê Hoặc KHÔNG VỠ, mỗi đòn của Idol trúng ×1.5; kết thúc TÍT BÁO đập xuống 1.2 st + choáng 0.5s (kết liễu ≤ 20%). Trần 60% máu địch.',
          skill: { name: 'Tin Đồn', cooldown: 12, ultimateName: 'HỌP BÁO', ultimateTicks: 240, rageTime: 0.8, rageDamage: 6 } },
    ],
};
// EVO34 idol END
// EVO34 kinh_hoa BEGIN
addPilotEvos('kinh_hoa',
    { id: 'evo_kh_3', name: 'Kính Hoa · Chọn Nhánh', cost: 150, desc: 'Mua xong chọn 1 trong 2 nhánh: 🌸 SẮC HOA NỞ RỘ (thay đạn hoa bằng combo CHÉM LƯỚT 3 đòn + Vạn Hoa Nở) hoặc 🌙 TRĂNG MỜ ẢO ẢNH (sao chép để lại bản sao Hoa Kính tự bắn).' },
    { id: 'evo_kh_4', name: 'Kính Hoa · Skill & Nộ', cost: 170, desc: 'Mở nút Skill + Nộ (Nộ đổi theo nhánh Evo 3). Mua xong chọn 1 trong 2 nhánh: 🪞 KÍNH ẢO ẢNH (Nộ KÍNH VẠN HOA · Nở Rộ / Kính Phản Chiếu) hoặc 🌊 MẶT NƯỚC PHẢN CHIẾU · CHUYỂN (Nộ MỘNG ẢO KÍNH HOA / · Khai).',
      skill: { name: 'Kính Ảo Ảnh', cooldown: 14, ultimateName: 'KÍNH VẠN HOA · NỞ RỘ', ultimateTicks: 380, rageTime: 0.8, rageDamage: 6 } },
    { '1+2+3+4': { legacy: true, desc: 'MÃN NGUYỆT + mọi nhánh: Ánh Gương tối đa 7 tầng; Liên Hoa nở mỗi 3s.' } });
if (typeof EVOLUTIONS !== 'undefined' && FEATURE_EVO34) EVO_BRANCHES.kinh_hoa = {
    3: [
        { id: 'a', icon: '🌸', name: 'Sắc Hoa Nở Rộ', desc: 'THAY HẲN đạn hoa bằng CHÉM LƯỚT — nút Bắn là chuỗi 3 đòn (mỗi đòn 1 đạn, đều có cảnh báo): ① NGUYỆT LƯỚT TRẢM lướt thẳng lên làn địch chém rồi về làn · ② SONG ẢNH TRẢM 2 ảnh bất tử bay đường cong sang sân địch chém · ③ HỒI ẢNH TRẢM biến mất (bất tử), cảnh báo SAU LƯNG địch rồi hiện ra chém ngược, lướt về (để lại 2 mảnh gương; Evo 1 gọi Liên Hoa). Đủ 3 chuỗi -> lần bấm kế là VẠN HOA NỞ: 3 phân thân lướt chém liên tục cả 3 đòn, rồi 3s TÀNG HÌNH bất tử (chạy nhanh, tự chọn vị trí, nhấp Bắn để ra đòn sớm) -> MÃN KHAI NHẤT TRẢM: cột cảnh báo rộng 0.5s rồi lướt lên chém cực mạnh, cực rộng.' },
        { id: 'b', icon: '🌙', name: 'Trăng Mờ Ảo Ảnh', desc: 'Khi hoá bản sao (Trăng Trong Nước) để lại 1 BẢN SAO CỦA BẠN dạng Kính Hoa tại chỗ cũ (có máu): tự lướt theo địch trên làn bạn và bắn đủ vòng đời hoa 5 dạng (45% dame). Kính máu 40%. Kính vỡ -> bạn tàng hình 1.5s và bản sao Hoa Kính nổ thành mảnh gương bay về phía địch.' },
    ],
    4: [
        { id: 'a', icon: '🪞', name: 'Kính Ảo Ảnh', desc: 'Skill (CD 14s): 2 ẢNH GƯƠNG hai bên trên làn, 5s — Evo 3A: mỗi đòn chém lướt, 2 ảnh cùng lướt chém (40% dame) · khác: ảnh bắn cùng dạng hoa (40%), khi bạn là bản sao thì ảnh PHẢN CHIẾU mỗi phát của bản sao (28%). Nộ theo nhánh Evo 3 — 3A / chưa có Evo 3: KÍNH VẠN HOA · NỞ RỘ: ném kiếm lên trời và biến mất (bất tử, tự chọn chỗ đáp); tại chỗ cũ hiện KÍNH TÂM (máu = máu tối đa của bạn, ×2 nếu có Evo 2) — rất nhiều ảo ảnh chém & bắn hoa; địch PHÁ được Kính Tâm -> bạn đáp xuống chém về chỗ cũ (yếu); không phá được trong 5s -> cảnh báo rồi CHÉM TOÀN MAP. 3B: KÍNH VẠN HOA · KÍNH PHẢN CHIẾU: đường hầm gương 2s, nhiều ảnh kẻ địch bắn vào địch, rồi SAO CHÉP NỘ của địch và tự dùng (địch không có Nộ / chưa thoả điều kiện -> dùng Nở Rộ). Tổng ≤ 60% máu tối đa địch.',
          skill: { name: 'Kính Ảo Ảnh', cooldown: 14, ultimateName: 'KÍNH VẠN HOA (Nở Rộ / Kính Phản Chiếu)', ultimateTicks: 380, rageTime: 0.8, rageDamage: 6 } },
        { id: 'b', icon: '🌊', name: 'Mặt Nước Phản Chiếu · Chuyển', desc: 'Bản sao VĨNH VIỄN. Skill (CD 6s): CHUYỂN DẠNG tức thì Kính Hoa ⇄ bản sao (chưa có bản sao thì chép ngay). Kính máu giữ nguyên khi chuyển; kính vỡ -> về dạng thường, Skill khoá 20s. Nộ theo nhánh Evo 3 — 3A: MỘNG ẢO KÍNH HOA · KHAI (7s): khoá dạng Kính Hoa, nhanh hơn; nút Bắn = kiếm khí 3 nhịp: KÍNH HOA TRẢM (chém thẳng quét) · MÃN NGUYỆT HOÀNH (chém ngang rộng) · KÍNH LỰC · VIÊN TRẢM (lướt lên chém TRÒN, choáng, rất đau); ảo ảnh tung đòn ngẫu nhiên của cả 2 bộ combo; kết: bạn biến mất, CHÉM LIÊN TỤC 10 nhát vào địch (mỗi nhát có cảnh báo), nhịp nhanh dần. 3B / chưa có Evo 3: MỘNG ẢO KÍNH HOA (8s): mặt nước + trăng tròn, +25% dame, −20% nhận; 5 loại KIẾM GƯƠNG rơi xuống làn địch (Trăng Khuyết, Thủy Kính cột dọc, Song Ảnh đôi, Hoa Kính nổ cánh hoa, Mãn Nguyệt to) hoặc cắm xuống làn bạn — nhặt: Trăng Khuyết lớn / Đâm Xuyên / Song Ảnh / Skill hồi ngay + vá kính / +1 khiên; Skill Chuyển Dạng hồi gấp đôi trong & 2s sau Lãnh Địa.',
          skill: { name: 'Chuyển Dạng', cooldown: 6, ultimateName: 'MỘNG ẢO KÍNH HOA (· Khai nếu Evo 3A)', ultimateTicks: 480, rageTime: 0.8, rageDamage: 6 } },
    ],
};
// EVO34 kinh_hoa END
// EVO34 ho_ly BEGIN
addPilotEvos('ho_ly',
    { id: 'evo_hl_3', name: 'Hồ Biến', cost: 150, desc: 'GIỮ Bắn 1s -> biến hình qua lại dạng NGƯỜI ⇄ CÁO (nhả trong 0.25–1s vẫn là Phi Hồ). Dạng CÁO (mất Hút Hồn): không bắn đạn; NHẤP = hiện vòng cảnh báo trước mặt rồi cáo lướt lên phía địch QUẤT ĐUÔI thành vòng tròn (1.1 dame, +12% Mê Hồn, tốn 1 đạn) rồi lùi về làn; tốc +30%. HỎA HỒ KHÔNG tự bay ra mà được TÍCH TRỮ quay quanh cáo (lửa tự sinh + thêm 1 ngọn mỗi 2s); ĐÒN QUẤT ĐUÔI HẤP THU TOÀN BỘ (lửa bị hút xoáy vào đuôi): mỗi ngọn hấp thu +6% PHẠM VI quất, mốc 6 thêm +8%, mốc 9 thêm +10% (×3 ≈ +18%, ×6 ≈ +44%, ×9 ≈ +72%) · ≥3 ngọn: ra đòn nhanh hơn (cảnh báo 0.17s) + dame ×1.3 & Đốt · ≥6: dame ×1.5, MIỄN ĐẠN trong lúc ra đòn (~0.6s) · ≥9: dame ×1.75 + để lại VÙNG LỬA 2.5s (0.18 dame/0.5s + Đốt). PHI HỒ dạng Cáo không gọi lửa mà tạo HỎA KHIÊN = 25% máu tối đa + (số Hỏa Hồ đã tạo trong hiệp)/3 máu (mỗi lớp tối đa 50% máu tối đa), cộng dồn tối đa 2 lớp; 0.5s không nhận sát thương thì khiên phai 15%/s; khiên bị đánh VỠ -> NỔ quanh cáo (0.8 dame, bán kính 60) và địch +50% Mê Hồn. CẢ 2 DẠNG: cứ 3 đòn thường trúng -> đòn thứ 4 CƯỜNG HOÁ — Người: HỒ MỊ TIỄN (mũi tên lửa xuyên, 2× dame, +40% Mê Hồn, nổ hoa lửa) · Cáo: CỬU VĨ TOÀN (vòng đuôi lớn hơn, 2× dame, kéo địch vào tâm, +40% Mê Hồn).' },
    { id: 'evo_hl_4', name: 'Cửu Vĩ Hồ Thuật', cost: 180, desc: 'Mở nút Skill (CD 12s) — theo dạng đang dùng: Người = SÓNG MÊ HỒN (phóng 1 cơn sóng rộng ±80px XUYÊN vật thể; trúng địch 0.6 dame + tạo TÀN HỒN DẪN 2 máu ở trước mặt địch, lệch ngang — địch bắn phá được; còn Tàn Hồn Dẫn thì Mê Hồn địch tăng LIÊN TỤC 20%/s, tối đa 6s) · Cáo = ĐẠI HỎA CẦU (cáo lao lên phía trước, phóng quả cầu lửa lớn về vòng cảnh báo đặt tại vị trí địch lúc phóng: nổ bán kính 72, 2.2 dame + 30% Mê Hồn + Đốt). Nộ: +10 mỗi lần Mê Hồn Dẫn, +3 mỗi đòn thường / Phi Hồ, +2 mỗi lửa trúng. Tuyệt Kỹ — Người: CỬU VĨ MÊ HỒN TRẬN (9 đuôi xoè, mưa cánh hoa lửa toàn sân, địch MÊ HỒN DẪN ngay 3s — PHÁ MÊ ×2 sát thương chuẩn, 9 ngọn lửa lần lượt đâm vào) · Cáo: CỬU VĨ THIÊN HỒ (hoá cáo 9 đuôi khổng lồ 6s: mỗi nhấp quất vòng đuôi lớn không tốn đạn; kết thúc bằng CÚ VỒ có vòng cảnh báo 0.6s, 3 dame). Tổng sát thương Tuyệt Kỹ ≤ 60% máu tối đa địch.',
      skill: { name: 'Sóng Mê Hồn / Hỏa Cầu', cooldown: 12, ultimateName: 'CỬU VĨ MÊ HỒN TRẬN', ultimateTicks: 240, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Dạng Cáo: tích thêm 1 Hỏa Hồ mỗi 1.5s (thay vì 2s).' }, '2+3': { desc: 'Vệt lửa Phi Hồ và đòn cường hoá cùng mạnh: đòn cường hoá +15% Mê Hồn.' },
      '1+4': { desc: 'Sóng Mê Hồn rộng ±104px; Đại Hỏa Cầu nổ bán kính 86.' }, '2+4': { desc: 'Mỗi lần Mê Hồn Dẫn: Skill hồi nhanh 3s.' },
      '3+4': { desc: 'Mỗi lần Hồ Biến đổi dạng: +8 Nộ.' }, '1+2+3+4': { desc: 'Mê Hồn Trận 12 ngọn lửa; Thiên Hồ kéo dài 8s.' } });
// EVO34 ho_ly END
// EVO34 ninja BEGIN
addPilotEvos('ninja',
    { id: 'evo_nja_3', name: 'Tật Phong Trảm', cost: 150, desc: 'Nhát chém lao (Tập Trung / Chấp Đạo đòn 3) làm địch còn dưới 30% máu -> HỒI NGAY Rút Kiếm. Phi tiêu thứ 3 của mỗi chuỗi bay XIÊN về phía địch và nảy tường 1 lần.' },
    { id: 'evo_nja_4', name: 'Rút Kiếm · Skill & Nộ', cost: 180, desc: 'Mở nút Skill + Nộ. Mua xong chọn 1 trong 2 nhánh: 🗡 CHẤP ĐẠO BẤT CƯƠNG (Skill Chấp Đạo: chém rộng & kiếm khí, đòn 3 cường hoá · Nộ NHẤT KIẾM: Katana thật, phản ×3, kết thúc DIỆT LONG TRẢM) hoặc 🌫 ẢNH PHÂN THÂN (Skill Thế Thân Thuật · Nộ BÁCH ẢNH PHI TIÊU).',
      skill: { name: 'Chấp Đạo', cooldown: 12, ultimateName: 'NHẤT KIẾM', ultimateTicks: 360, rageTime: 0.8, rageDamage: 6 } },
    { '1+3': { desc: 'Phi tiêu xiên nảy tường 2 lần.' }, '2+3': { desc: 'Tật Phong Trảm kích hoạt khi địch dưới 35% máu.' },
      '1+4': { desc: 'Ảnh Bộ + nhánh Evo 4: sức mạnh như mô tả nhánh.' }, '2+4': { desc: 'Tâm Kiếm + nhánh Evo 4: sức mạnh như mô tả nhánh.' },
      '3+4': { desc: 'Tật Phong Trảm + nhánh Evo 4.' }, '1+2+3+4': { desc: 'Full Evo nguyên bản + mọi nhánh.' } });
if (typeof EVOLUTIONS !== 'undefined' && FEATURE_EVO34) EVO_BRANCHES.ninja = {
    4: [
        { id: 'a', icon: '🗡', name: 'Chấp Đạo Bất Cương', desc: 'Skill CHẤP ĐẠO (CD 12s): 6s — nhấp Bắn = lao CHÉM RỘNG (±54px, 1.25× dame, tốn 1 đạn); bấm Skill lần nữa = KIẾM KHÍ xuyên (0.85× dame). LẦN DÙNG THỨ 3 (bất kể 2 lần trước): đòn thường -> CHÉM NHANH 2.4× dame · Skill -> 3 nhát: 2 kiếm khí nhỏ + 1 kiếm khí LỚN. Nộ NHẤT KIẾM (6s, rút Katana thật): luôn Tập Trung; chém đạn -> GỬI TRẢ ×3 dame; cận chiến -> địch CHOÁNG KHỰNG, bạn lướt qua với trăm nhát chém; laser -> PHẢN TIA về kẻ bắn & cường hoá nhát chém kế; bấm Skill = kiếm khí lớn xuyên. Kết thúc DIỆT LONG TRẢM: nhảy lên gọi 2 rồng năng lượng lao vào địch.',
          skill: { name: 'Chấp Đạo', cooldown: 12, ultimateName: 'NHẤT KIẾM', ultimateTicks: 360, rageTime: 0.8, rageDamage: 6 } },
        { id: 'b', icon: '🌫', name: 'Ảnh Phân Thân', desc: 'Skill THẾ THÂN THUẬT (CD 12s): bom khói, lướt ngang 80px, TÀNG HÌNH 1.5s (đạn lướt qua), để lại KHÚC GỖ thế thân hút 1 viên đạn rồi nổ tung 4 phi tiêu về địch. Nộ BÁCH ẢNH PHI TIÊU (6s): 2 phân thân ném phi tiêu cùng bạn, nhấp Bắn = QUẠT 5 phi tiêu (không tốn đạn); kết thúc: PHI TIÊU KHỔNG LỒ xoay cắt ngang cả làn địch.',
          skill: { name: 'Thế Thân Thuật', cooldown: 12, ultimateName: 'BÁCH ẢNH PHI TIÊU', ultimateTicks: 360, rageTime: 0.8, rageDamage: 6 } },
    ],
};
// EVO34 ninja END
