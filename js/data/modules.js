// ==========================================
// Dữ liệu Body / Module
// ==========================================



// --- MODULES & DATA ---
const MODULES = {
    BODY: [
        { id: 'basic', name: 'Cơ Bản', desc: 'HP:9 | Dame:1.2 | Đạn:8 | Tốc +10%. Nạp đạn nhanh hơn 20%, đạn bay nhanh. Evo mua trong shop như thường. BẢN MAIN (8% mỗi trận, Phòng Tập chọn được thẳng): THIÊN PHÚ BẨM SINH có sẵn Full Evo + HỒI ỨC: lần đầu trong trận bị hạ gục -> hồi sinh 100% máu, sóng xung kích, bất tử 3s, Thức Tỉnh vĩnh viễn dạng MAIN (x2 Max HP, +1 Dame/viên, 10 đạn). CƠ HỘI CUỐI (MAIN, hiệp quyết định): tốc chạy/tốc bắn/HP/khiên tăng, đạn Hợp Nhất to + xuyên, làm chậm + thiêu đốt + nổ lan, chạm đúp ←/→ để lướt. MAIN có sẵn đủ 4 Evo (không tốn ô) + tổ hợp 1+2+3+4: Evo 3 Bước Chân Chính Diện (lướt mọi hiệp), Evo 4 Skill Đạn Hợp Nhất (dồn cả băng thành 1 viên khổng lồ, CD 10s), Nộ từ nhận sát thương + NÉ SÁT, Tuyệt Kỹ LỬA CHƯA TÀN (Cơ Hội Cuối 8s ở mọi hiệp, kết bằng Hợp Nhất nửa sân, kết liễu ≤25%). Shop MAIN bày 2 Evo MAIN: Hào Quang Nhân Vật Chính, Ký Ức Thứ Hai. MAIN xuất hiện -> đối thủ +$200 & 1 G.E.A.R Vàng.', type: 'body', role: ['Đối Đầu', 'Sinh Tồn'], size: { w: 30, h: 30 }, stats: { hp: 9, dmg: 1.2, ammo: 8, speedMult: 1.1 } },
        { id: 'money_tank', name: 'Xe Tiền', desc: 'HP:2 | Dame:1.5 | Đạn:2. Farm tiền, mua CẤP ĐỘ trong shop (mỗi cấp +1 HP, đạn bay nhanh hơn; Cấp 3: Khiên +2 HP, Cấp 6: +3 HP, Cấp 4: Xuyên +0.5 dame, Cấp 5: Đạn nổ, Cấp 6: Đế Chế Tiền Tệ). Lợi Tức & tiền nhặt x2. Evo 3 Bắn Bằng Vàng: giữ 0.5s bật/tắt đạn vàng ($1/phát, +40% dame). Evo 4 Mua Chuộc: Skill tiêu $30 đổi đạn địch ở nửa sân mình thành xu; đầy Nộ tung THU MUA THÙ ĐỊCH (mưa bao tiền cướp $).', type: 'body', role: ['Sinh Tồn', 'Đối Đầu'], size: { w: 28, h: 28 }, stats: { hp: 2, dmg: 1.5, ammo: 2 } },
        { id: 'tank', name: 'Xe TANK', desc: 'HP:4.5 (+5 máu xe lớn) | Dame:2.5 | Tốc: Khá. Nhấn Bắn: Lao húc (1.1x dame, hồi chiêu 2s; tông hòm tiếp tế không mất máu; khi lao chỉ nhận 65% sát thương). Nội tại: tự hồi khiên mỗi 6s, nội tại tối đa 1 (vòng quanh xe báo tiến độ). Evo 3: Cần Lái Thủy Lực: giữ Bắn húc 1.5s, trái/phải để bẻ lái; giảm 3.5 Max HP. Evo 4: Xả Khiên Dự Phòng (CD 12s); Nộ từ húc/nhận dame khi lao; XE ỦI kết liễu địch ≤20%.', type: 'body', role: ['Đối Đầu', 'Cơ Động'], size: { w: 38, h: 38 }, stats: { hp: 4.5, dmg: 2.5, ammo: 0 } },
        { id: 'ice', name: 'Pháo Băng', desc: 'HP:6 | Dame:1 | Đạn:5 (Làm chậm). Mỗi 3 phát: đạn băng tạo VÙNG BĂNG 4s. Nội tại HÀN BĂNG: đạn băng trúng +1 tầng, ĐỨNG trong vùng băng mỗi 1s +1 tầng; mỗi tầng −6% tốc chạy & tốc bắn của địch, tối đa 5 tầng; 4s không được cộng thì tan dần. Từ 5 tầng: đạn trúng gây CHOÁNG 0.5s (miễn 1.5s); đứng trong vùng băng liên tục 1.5s -> ĐÓNG BĂNG 1s (miễn 4s). Evo 3: Hơi Thở Băng Giá: Giữ 1s, nhả bắn mũi băng xuyên và tạo làn băng trượt 4s. Evo 4: Đông Cứng Tức Thì: Đóng băng địch đang chậm 0.8s (CD 12s). Nộ: +10/lần chậm mới, +20/Bão Tuyết. Tuyệt Kỹ ĐỘ KHÔNG TUYỆT ĐỐI: băng 2s rồi vỡ (tối đa 3 dame); kết liễu địch đóng băng ≤20%.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 6, dmg: 1, ammo: 5 } },
        { id: 'big_bullet', name: 'Đạn Lớn', desc: 'HP:5 | Dame:2 | Đạn:2. Quả cầu đạn khổng lồ (gấp đôi cỡ cũ, Evo 1 & Full Evo càng to hơn). Full Evo 1+2: từ lần nảy thứ 2 hóa Xuyên Thấu, nổ mảnh. Evo 3: giữ ôm cầu chặn đạn, nhả sút. Evo 4: bẻ lái cầu; đầy Nộ tung Hành Tinh. Evo 3: Ôm Bóng: giữ nuốt đạn rồi nhả sút; Full Evo 1+3 tăng cỡ, 2+3 tăng nảy. Evo 4: Bẻ Lái/Hành Tinh; Full Evo 3+4 sút cầu đã nuốt đạn giảm CD Skill tối đa 1.5s; 1234 Hành Tinh nảy 3 lần.', type: 'body', role: ['Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 2, ammo: 2 } },
        { id: 'shotgun', name: 'Shotgun', desc: 'HP:5.5 | Dame:1 | Đạn:2. Mỗi phát tỏa 5 viên bay nhanh. Evo 3 Song Phát: giữ 0.4s dồn 2 đạn thành 1 phát 10 viên, giật trượt ngang né đòn. Evo 4 Bão Đạn Treo: Skill treo 9 viên chì thành vòng cung chặn đạn rồi lao hội tụ vào địch; đầy Nộ tung MIỆNG RỒNG (đầu rồng phun nón chì-lửa, ép địch vào tường).', type: 'body', role: ['Đối Đầu'], size: { w: 26, h: 26 }, stats: { hp: 5.5, dmg: 1, ammo: 2 } },
        { id: 'overload', name: 'Cuộn Quá Tải', desc: 'HP:4.5 | Dame:0.7-7 (Tự tụ) | Đạn:6. Thanh năng lượng tự tụ 2.4s; đầy -> phát kế tiếp là Đạn Sạc nổ xung kích điện (vụ nổ 0.5 dame, Full Evo 1.25) + EMP phạm vi nhỏ 1s khi trúng (Evo 2: vòng EMP lớn 2s). Evo 3 Trữ Áp: thanh đầy giữ Bắn đẩy điện áp tới 200%, nhả bắn Đạn Sạc quá áp. Evo 4 Đoản Mạch: Skill xả năng lượng thành vòng điện xoá đạn + sét giáng cột địch; đầy Nộ tung SIÊU TÂN TINH ĐIỆN (4s mọi phát là Đạn Sạc).', type: 'body', role: ['Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 4.5, dmg: 0.7, ammo: 6 } },
        { id: 'smg', name: 'Tiểu Liên', desc: 'HP:5 | Dame:0.9 | Băng 18 viên (Lắc). Giữ để sấy; hết băng -> nạp nguyên băng 1.8s (vòng nạp quanh xe). Nghỉ bắn 2.5s tự thay băng. Evo 3 Thay Băng Chiến Thuật: nhấp đúp thay băng sớm, còn ≤3 viên thì băng mới có đầu đạn nổ. Evo 4 Ném Băng Rỗng: Skill ném băng như lựu đạn (choáng) và nạp đầy; đầy Nộ tung SẤY KHÔNG NGHỈ (5s băng vô hạn, không lắc).', type: 'body', role: ['Đối Đầu'], size: { w: 24, h: 24 }, stats: { hp: 5, dmg: 0.9, ammo: 12 } },
        { id: 'lazer_charge', name: 'Lazer Xuyên Phá', desc: 'HP:4 | Đạn:12. Năng lượng TỰ NẠP đầy sau 5s -> nhấp phóng Tia Xuyên Phá 20 dame. Giữ 0.4s: bật/tắt Tự Nạp (tắt: nhấp bắn đạn thường 0.01 dame, năng lượng ngừng nạp). Full Evo: tia hạ gục ngay bất kể máu, xuyên khiên. Evo 3 Tách Tia: đầy năng lượng giữ 0.4s rồi nhả, tách thành 3 tia có cảnh báo. Evo 4 Nạp Khẩn Cấp: Skill đổi 0.5 HP lấy năng lượng đầy (tia kế có cảnh báo); đầy Nộ tung ĐƯỜNG CHÂN TRỜI (tia quét ngang cả làn địch, kết liễu ≤30%).', type: 'body', role: ['Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 4, dmg: 0.5, ammo: 12 } },
        { id: 'lazer_auto', name: 'Lazer Pháo', desc: 'HP:5 | Dame:1 | Không cần đạn: GIỮ bắn xả dòng laser xuyên thấu, nhịp bắn tăng dần (0.43s -> 0.17s/tia). Mỗi tia +9% Nhiệt; Nhiệt >= 60%: tia Nóng Đỏ +35% dame. Đầy 100% -> QUÁ NHIỆT khóa bắn 1.5s. Nhả nút để hạ nhiệt; hòm đạn xả sạch nhiệt. Evo 3 Xả Van: nhả nút khi Nhiệt 80–95% phun sóng hơi nóng 0.8 dame, Nhiệt về 0. Evo 4 Quá Nhiệt Có Chủ Đích: Skill 3s tia Nóng Trắng không khoá; đầy Nộ tung LÕI NÓNG CHẢY (tia đỏ dày + rãnh nham thạch).', type: 'body', role: ['Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 1, ammo: 6 } },
        { id: 'rocket', name: 'Pháo Tên Lửa', desc: 'HP:5 | Dame:1.15 (Nổ lan) | Đạn:3 Evo 3 Đầu Dò Lái Tay: giữ Bắn sau khi phóng để lái tên lửa bằng ←/→. Evo 4 Kích Nổ Từ Xa: Skill cho mọi tên lửa nổ ngay (bán kính ×1.3); đầy Nộ tung TÊN LỬA LIÊN LỤC ĐỊA (lái điểm rơi 2s, khoá 0.5s rồi nổ 3 dame).', type: 'body', role: ['Đối Đầu', 'Kiểm Soát'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 1.15, ammo: 3 } },
        { id: 'portal', name: 'Cổng Không Gian', desc: 'HP:5 | Dame:1 | Đạn:7 (Dịch chuyển) Evo 3 Đạn Xuyên Biên (đạn wrap biên +20% dame), Evo 4 Gấp Không Gian (dịch chuyển đối xứng) + Tuyệt Kỹ KHÔNG GIAN GẤP KHÚC.', type: 'body', role: ['Cơ Động', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 1, ammo: 7 } },
        { id: 'wind_slash', name: 'Phong Trảm', desc: 'HP:4 | Tụ lực bắn Kiếm Khí (Phá đạn) Evo 3 Tra Kiếm Vào Vỏ: giữ Bắn đứng yên tụ nhanh gấp 3, nhả Bạt Đao. Evo 4 Nhất Thiểm: Skill chém ngay 1 nhát lực tối đa không tốn thanh tụ; đầy Nộ tung VẠN PHONG TRẢM (8 kiếm khí đan chéo xoá đạn, kết liễu ≤20%).', type: 'body', role: ['Đối Đầu', 'Kiểm Soát'], size: { w: 30, h: 30 }, stats: { hp: 4, dmg: 0.9, ammo: 1 } },
        { id: 'storm', name: 'Cuồng Phong', desc: 'HP:3.5 | Giữ tụ lực 3.5s, nhả -> Lao lên làn địch (phản đạn). <50%: Chém. 50%: Gió Lốc 2s. 100%: Lôi Bão 4s (ẩn, bất tử) rồi chém chẻ đôi lốc. Lốc trống 0.75s tự tan về làn; đang ẩn nhấp Bắn để kết thúc sớm Evo 3 Gió Đổi Chiều (lái cú lao bằng ←/→, đạn phản +50%), Evo 4 Hồi Phong (phóng lốc tức thì / chém kết bay về) + Tuyệt Kỹ CUỒNG PHONG LÔI BẠO.', type: 'body', role: ['Cơ Động', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 3.5, dmg: 2, ammo: 0 } },
        { id: 'acid', name: 'Axit Hóa', desc: 'HP:4 | Dame:0.5 | Đạn:1. Ăn mòn Max HP (Max HP<=1 nhận 4 Dame). Mỗi viên thứ 5 (đạn cường hóa) tạo VÙNG ĂN MÒN tím: rút cả HP lẫn Max HP & làm chậm. Mọi đạn/vùng Axit gây x10 dame + 50% Max HP lên vật cản, công trình, xe tiền/phương tiện & vật triệu hồi. Evo 3 Hũ Axit (giữ 0.5s ném hũ tạo vũng ăn mòn), Evo 4 Rút Tinh Chất + Tuyệt Kỹ MƯA AXIT.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 4, dmg: 0.5, ammo: 1 } },
        { id: 'engineer', name: 'Kỹ Sư', desc: 'HP:3 (+2 máu xe lớn) | Dame:0.5 | Đạn:2. Tự tạo Ụ Thường. Giữ 1s đặt Ụ Thông Minh. Ụ tồn tại quá 10s tự mất máu chậm; tối đa 3 ụ thường + 3 ụ thông minh. Ụ súng gây sát thương/hạ gục -> Phụ Tùng 🔩, mở Kho Phụ Tùng nâng cấp ụ (máu, dame, tốc bắn, Ụ Hàn Băng...). Evo 3: Ụ Gắn Nóc: Nhấp đúp gắn/thả ụ nóc, bắn khi di chuyển ở 60% tốc độ; giảm 1.5 Max HP. Evo 4: Đồng Loạt Khai Hỏa: Mọi ụ bắn ngay loạt x2 dame và hồi 30% HP (CD 10s). Nộ: +6/Phụ Tùng, +1/s/ụ. PHÁO ĐÀI cần ≥3 ụ: hợp thể 6s bắn tia cảnh báo mỗi 0.6s rồi tách lại đầy máu.', type: 'body', role: ['Kiểm Soát', 'Sinh Tồn'], size: { w: 34, h: 34 }, stats: { hp: 3, dmg: 0.5, ammo: 2 } },
        { id: 'ghost', name: 'Ghost', desc: 'HP:2.5 | Tốc: Rất Nhanh | Đạn:4. Vô Ảnh 2s (CD 3s). Tàn Ảnh phân thân. Evo 3 Nhập Hồn (nhấp đúp đổi chỗ với tàn ảnh), Evo 4 Vô Ảnh Tức Thì + Tuyệt Kỹ QUỶ NHẬP TRÀNG.', type: 'body', role: ['Cơ Động', 'Đối Đầu'], size: { w: 24, h: 24 }, stats: { hp: 2.5, dmg: 1.75, ammo: 4 } },
        { id: 'aaa', name: 'Pháo Cao Xạ', desc: 'HP:3.5 (+4 máu xe lớn) | Tốc: Chậm | Dame:1.15 Pháo Kích (1.5s nổ) + Xả nhanh khi có đạn. Tự bắn mỗi 4s (vòng đếm ngược quanh xe để canh thời điểm). Evo 3 Hiệu Chỉnh Toạ Độ (giữ để dời vòng pháo), Evo 4 Khai Hoả Ngay + Tuyệt Kỹ LƯỚI PHÒNG KHÔNG.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 37, h: 37 }, stats: { hp: 3.5, dmg: 1.15, ammo: 1 } },
        { id: 'blade_god', name: 'Kiếm Tôn', desc: 'HP:5 | Dame:1.05 | Đạn:4. Luân phiên: Quang Kiếm (lơ lửng tại chỗ, ngắm 2s rồi tự phóng tia sáng 0.5×Dame+1.1) / Ám Kiếm (kiếm bay 0.85×Dame, nổ + câm lặng). Nhát thứ 10: Phá Thiên Kiếm (nạp 0.9s bám theo cột địch, khoá 0.35s rồi giáng 4×Dame). Evo 3 Kiếm Ý (nhát trúng +1 bộ đếm Phá Thiên, Phá Thiên +25%), Evo 4 Kiếm Quang Ám (gọi Quang + Ám Kiếm, nhấp Bắn để hợp kiếm) + Tuyệt Kỹ VẠN KIẾM QUY TÔNG.', type: 'body', role: ['Đối Đầu', 'Kiểm Soát'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 1.05, ammo: 4 } },
        { id: 'van_kiem', name: 'Kiếm Trận', desc: 'HP:4.5 | Dame:0.6 | Đạn: Vô Hạn. Tự gọi kiếm. Giữ bắn để vào Kiếm Thế. Evo 3 Tâm Kiếm (Kiếm Thế sau 3s, nhả ra Đại Kiếm), Evo 4 Vạn Kiếm Quy Nhất (mọi kiếm hợp thành Đại Kiếm) + Tuyệt Kỹ KIẾM THẾ VẠN TƯỢNG.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 26, h: 26 }, stats: { hp: 4.5, dmg: 0.6, ammo: 999 } },
        { id: 'water_gun', name: 'Súng Nước', desc: 'HP:4 (+2 máu xe lớn) | Dame:1.5 Đạn: Nội năng (100%). Bấm: Tia nước. Giữ 1s: Laser nước (hiện cột cảnh báo 0.5s rồi mới bắn). Evo 3 Nén Áp (Laser nước 0.6s, tốn 35%), Evo 4 Áp Suất Cực Đại (Laser nước tức thì) + Tuyệt Kỹ SÓNG THẦN.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 34, h: 34 }, stats: { hp: 4, dmg: 1.5, ammo: 0 } },
        { id: 'furnace', name: 'Lò Nung', desc: 'HP:6 (+3 máu xe lớn) | Chậm | Dame:0.25 Đạn: Nội năng. Gây Đốt. Đủ tầng Đốt -> Nổ 5 dame. Evo 3 Than Hồng (nổ để lại bãi than), Evo 4 Mở Cửa Lò + Tuyệt Kỹ LÒ LUYỆN NGỤC.', type: 'body', role: ['Đối Đầu', 'Kiểm Soát'], size: { w: 36, h: 36 }, stats: { hp: 6, dmg: 0.25, ammo: 0 } },
        { id: 'am_duong_su', name: 'Âm Dương Sư', desc: 'HP:5 | Dame:0.5 | Đạn:4. Luân phiên Âm/Dương chú. Bùa kích nổ nhanh. Evo 3 Đảo Cực (giữ Bắn đảo cực bùa, bùa lâu gấp đôi, 3 bùa cùng cực chồng thành Ấn: Âm trói / Dương thiêu), Evo 4 Thái Cực Đồ (pháp đồ làm chậm/đảo đạn) + Tuyệt Kỹ CỬU VĨ THỨC THẦN.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 5, dmg: 0.5, ammo: 4 } },
        { id: 'six_barrel', name: '6 Nòng', desc: 'HP:6 (+3 máu xe lớn) | Dame:0.4 | Đạn: Vô hạn. Giữ 0.5s khởi động nòng rồi mới bắn (đã quay thì nhấp vẫn bắn). Bắn liên tục tăng Nhiệt, đi chậm. Quá nhiệt gây câm lặng. Evo 3 Quay Không Tải (nhấp đúp rồi giữ: lá chắn quay), Evo 4 Xả Nhiệt Thành Đạn + Tuyệt Kỹ BÃO KIM LOẠI.', type: 'body', role: ['Đối Đầu', 'Sinh Tồn'], size: { w: 36, h: 36 }, stats: { hp: 6, dmg: 0.4, ammo: 999 } },
        { id: 'the_strongest', name: 'Kẻ Mạnh Nhất', type: 'body', role: ['Sinh Tồn', 'Đối Đầu'], size: { w: 30, h: 30 }, desc: 'HP 1. Dùng Chú Lực vô hiệu sát thương. Nhấp: Xanh (Thương, 15 CL). Giữ 1s: tia Đỏ (Hách, 50 CL, cảnh báo 0.5s - đứng yên). Bấm lúc hồi chiêu được xếp hàng. Nhấp đúp nhanh: Hắc Thiểm (1.3 dame + choáng 0.3s, 20 CL, hồi 6s). Bị câm lặng ngắt niệm (phải nhả nút). Giữ niệm mọc Khiên Chú Lực đỡ đòn (vỡ thì mất khiên, vẫn niệm tiếp). Evo 3 Hắc Thiểm Liên Hoàn (Hắc Thiểm trúng -> nhấp nối thêm, tối đa 2), Evo 4 Dịch Chuyển (Skill CD 5s: dịch chuyển tức thì theo hướng giữ / né đạn / áp cột địch) + Tuyệt Kỹ HƯ THỨC: TỬ — CỰC ĐẠI (Lam kéo địch + tia Tử rộng xuyên sân).', stats: { hp: 1, dmg: 0.5, ammo: 999 } },
        { id: 'sniper', name: 'Sniper', desc: 'HP:3 | Dame:2 | Đạn:5. Tốc chậm. Giữ bắn tạo tường chặn MỌI đòn địch (cả tia hitscan & đạn xuyên); đạn mình bay qua. Tường tự mục sau 5s. Xuyên giảm dame. Đạn bay cực nhanh, tia ngắm chỉ đúng hướng bắn. Hết đạn nạp cả băng (vòng nạp). Evo 3: Lỗ Châu Mai: Đạn qua tường mình +40% dame, +30% tốc; chỉ nhận buff một lần. Evo 4: Dời Tường: Dời tường gần nhất về trục xe (CD 6s). +12 Nộ/phát trúng, +6/đòn tường chặn. ĐIỂM ĐẦU cần trúng ≥2 lần: khóa ngắm 2.5s rồi tia xuyên tường; kết liễu khi ≤40%.', type: 'body', role: ['Đối Đầu', 'Kiểm Soát'], size: { w: 24, h: 24 }, stats: { hp: 3, dmg: 2, ammo: 5 } },
        {
            id: 'cung',
            name: 'Bow',
            desc: 'HP:3 | Dame:0.5 | Đạn:3 | Tốc: Nhanh. Nhấp: bắn theo kiểu hiện tại. Giữ 0.5s: đổi kiểu — Tụ Lực (cung tự kéo, căng càng lâu mũi càng to/mạnh, nhịp chậm) / Liên Hoàn (loạt 5 mũi nhanh, dame thấp) / Bắn 3 Mũi (3 hướng, bay nhanh). Giữ 2.5s: NGẮM — hồng tâm đuổi địch & thu hẹp (tối đa 5s), nhả: Thiên Tiễn từ trời (khóa đỏ 0.5s, x2-x5 dame, hồi 8s). Nội tại Nhạy Bén: Tự né 1 đòn mỗi 8s. Evo 3 Chuyển Thế: đổi kiểu sau khi đã bắn -> tung đòn đặc biệt của kiểu vừa rời + cường hoá 3 phát kế tiếp. Evo 4 Lùi Bước Bắn Tỉa: Skill lướt né + 3 mũi + bật Nhạy Bén; đầy Nộ tung VẠN TIỄN XUYÊN VÂN (3 Thiên Tiễn khoá đỏ 0.5s, mũi 3 kết liễu ≤25%).',
            type: 'body', role: ['Cơ Động', 'Đối Đầu'],
            size: { w: 24, h: 24 },
            stats: { hp: 3, dmg: 0.5, ammo: 3, speedMult: 1.25 }
        },
        {
            id: 'mirror',
            name: 'Mirror',
            desc: 'HP:5.5 | Dame:1.3 | Đạn:6. Tạo bản sao đối xứng bắn cùng lúc (50% dame). Giữ bắn 1s để hoán đổi vị trí. Evo 3 Ảnh Kép (bắn nhanh sau Đổi kèm viên ảnh đối xứng), Evo 4 Vỡ Gương (Đổi tức thì + 6 mảnh kính) + Tuyệt Kỹ MÊ CUNG GƯƠNG.',
            type: 'body', role: ['Cơ Động', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 1.3, ammo: 6 }
        },
        {
            id: 'sukuna',
            name: 'Vua Đầu Bếp',
            desc: 'HP:3.5 (+3 máu xe lớn) | Chú Lực tấn công. Nhấp: nhát Giải 0.3 dame (9 CL, hồi 0.7s). Giữ 1.2s: Phản Chuyển (+0.6 HP, 22 CL). Nhấp đúp nhanh: Hắc Thiểm (1.1 dame + choáng 0.3s, 15 CL, hồi 6s). Giữ niệm mọc Khiên Chú Lực đỡ đòn (vỡ thì mất khiên, vẫn niệm tiếp). Evo 3 Giải Lưới (giữ sau nhát Giải -> 3 nhát lưới chéo), Evo 4 Phách Thích Ứng (0.3 + 8% Max HP, xuyên khiên) + Tuyệt Kỹ TỨ THỦ LƯỠNG DIỆN (chân thân 4 tay vạch đường cắt, nổ Vết Chém).',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 36, h: 36 },
            stats: { hp: 3.5, dmg: 2.0, ammo: 999 }
        },
        {
            id: 'paradox',
            name: 'Paradox',
            desc: 'HP:7 | Dame:1.35 | Đạn:5 | Nhịp bắn 0.4s. DƯ ÂM: mỗi phát bắn được thời gian lặp lại 1 lần sau 0.33s từ đúng chỗ đã bắn (40% dame; Evo 2: 50%; Full: 60%). Có bóng đi sau 3s. Giữ 0.2s tua ngược & tự xả đạn lặp lại (CD: 9s/5.5s); tua ngược / về neo = NGOÀI DÒNG THỜI GIAN: giải mọi hiệu ứng xấu + miễn nhiễm 0.6s. Giữ tới mốc trống cuối: đặt Neo Thời Không (10s, CD 20s) - lần tua tới về neo (vị trí, máu, đạn). Mỗi lần tua ngược/về neo để lại 1 Vết Nứt Thời Gian (10s, tối đa 3): khi đặt neo, tua ngược hoặc bóng 3s tái hiện phát bắn, mọi vết nứt cùng khai hoả (tụ sáng 0.2s, 35% dame; Full Evo 60%). Evo 3: Dấu Nhân Quả: Dư Âm trúng khắc tối đa 4 Dấu; lần tua/về neo kế tiếp nổ 0.3 dame mỗi Dấu. Evo 4: Quy Neo: Về Neo ngay, chưa có thì đặt Neo (CD 12s). +10 Nộ/lần tua, +4/Dư Âm trúng. VÒNG LẶP VÔ TẬN kéo địch về vị trí 5s trước, tái hiện loạt đạn 5s qua với trần ngân sách dame.',
            type: 'body', role: ['Sinh Tồn', 'Cơ Động', 'Kiểm Soát'],
            size: { w: 30, h: 30 },
            stats: { hp: 7, dmg: 1.35, ammo: 5 }
        },
        {
            id: 'magician',
            name: 'Nhà Ảo Thuật',
            desc: 'HP:3 | Dame:1 | Rất Nhanh | Đạn:7. Đánh thường: Phóng Bài (lá bài xoay). Giữ bắn 0.5s tạo Phân Ảnh + Khiên (CD riêng 10s): +Đi = Lướt & Tàng hình, Đứng = Vô địch. Phân ảnh giống hệt bản thể (cùng hình, thanh máu, đạn, khiên). Có >= 2 phân ảnh: địch thấy Khiên Giả & Số Đạn Giả. Thoát Chết: đòn chí mạng -> dịch chuyển đi chỗ khác, để lại phân ảnh mồi (1 lần/hiệp). Mưa mũ ảo thuật khi tạo bóng. Evo 3 Lá Bài Giấu Tay (phân ảnh bị phá nổ lá bài choáng), Evo 4 Màn Nhung (rèm tàng hình rồi xáo vị trí) + Tuyệt Kỹ ĐẠI DIỄN: MÀN BIẾN MẤT.',
            type: 'body', role: ['Cơ Động', 'Sinh Tồn'],
            size: { w: 26, h: 26 },
            stats: { hp: 3, dmg: 1.0, ammo: 7, speedMult: 1.35 }
        },
        {
            id: 'inventor',
            name: 'Nhà Phát Minh',
            desc: 'HP:5.5 | Tốc: 0.8x | Dame:0.7 | Đạn: 4. Dùng Linh Kiện (LK) nâng cấp. Sở hữu Drone Không Kích. Evo 3 Drone 1021 (drone mạnh hơn, xe & drone kháng EMP/khống chế, giữ Bắn lái drone), Evo 4 Drone Cảm Tử (drone lao vào địch nổ 2 dame) + Tuyệt Kỹ PHÁT MINH THẾ KỶ.',
            type: 'body', role: ['Kiểm Soát', 'Sinh Tồn'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 0.7, ammo: 4, speedMult: 0.8 }
        },
        {
            id: 'shadow_hunter',
            name: 'Shadow Hunter',
            desc: 'HP:2 | Dame:1 | Đạn:6. Vô Hình (Nhấn Bắn: +40% Tốc, +50% Dame, Đòn Cường Hóa). Chảy máu & Chậm. Evo 3 Dấu Máu: Chảy Máu 1.5s, Đòn Cường Hoá tự lái về kẻ chảy máu (+30%). Evo 4 Màn Đêm: Skill phủ bóng tối nửa sân địch, đạn chìm trong đêm; đầy Nộ tung SĂN ĐÊM (5s Vô Hình, mọi phát là Đòn Cường Hoá, kết liễu ≤25% đang chảy máu).',
            type: 'body', role: ['Cơ Động', 'Đối Đầu'],
            size: { w: 24, h: 24 },
            stats: { hp: 2, dmg: 1, ammo: 6, speedMult: 1.3 }
        },
        {
            id: 'shortgunATK',
            name: 'Shortgun',
            desc: 'HP:3.5 | Dame:1.3 | Đạn:2. Quét 180px -> Lao áp sát (cách 40px) -> Nón bộc phá 0.5s. Nhấp đúp: x2 đạn & x2 dame. Phá hủy hồi 1 đạn. Evo 3 Rút Lui Chiến Thuật (giữ Bắn sau nón -> bật về, bắn 1 viên), Evo 4 Đột Kích Thẳng (lướt về cột địch rồi Xung Phong) + Tuyệt Kỹ CHIẾN TRANH CHỚP NHOÁNG.',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 34, h: 34 },
            stats: { hp: 3.5, dmg: 1.3, ammo: 2, speedMult: 1.25 }
        },
        {
            id: 'thunder',
            name: 'Sấm Chớp',
            desc: 'HP:2 | Dame:1 | Đạn:0 (3 Lôi Phong Thương). Nhấp: Phóng thương cắm tường nổ AoE. Giữ 0.5-1s: Thu thương. Giữ >1s: Lôi Trảm (hồi 12s, Evo 2: 8s; chém ở từng cây thương, càng nhiều thương càng nhanh, tối đa 3s; xong được buff tốc chạy + sát thương ngắn & 1-3 thương rơi từ trời xuống địch, báo trước 3s). Mất hết thương: hồi lại sau 5s. Lôi Minh chỉ tích khi Thu thương, Lôi Trảm, hoặc thương phóng trúng địch. Thiên Kiếp (Lôi Minh 3/3): Nhấp = Lôi Độn (hóa sét 0.5s báo trước rồi lao tới, hút nhẹ địch, chém nhanh, bất tử); kết thúc bằng Thiên Lôi Giáng (bay lên trời, lái vòng chậm, vòng KHÓA 0.75s rồi giáng 1.5 dame + choáng 0.9s). Evo 3 Lưới Dẫn Lôi (thương cắm nối dây sét phá đạn), Evo 4 Triệu Thương (thu thương tức thì + Lôi Minh) + Tuyệt Kỹ LÔI ĐỘN VẠN DẶM.',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 26, h: 26 },
            stats: { hp: 2, dmg: 1, ammo: 0, speedMult: 1.3 }
        },
        {
            id: 'magnet',
            name: 'Nam Châm',
            desc: 'HP:4.5 | Dame:0.5 | Đạn:6. Giữ: Đổi Cực Âm/Dương (+/-). Bắn cắm Cột Từ Trường (mạnh 2s đầu rồi yếu dần); kẻ địch chạm vùng từ bị NHIỄM TỪ (chỉ bị hút/đẩy). Đạn trúng trực tiếp gắn ẤN TỪ 6s (mang cực của đạn, tự toả vùng từ nhỏ). Bản thân không bị từ trường của mình tác động. Nhấp khi phía trước có Cột của mình / kẻ địch mang Ấn Từ KHÁC CỰC: Lướt Cực Tính (hồi 3s) — lao tới Cột húc nổ rồi bay về; hoặc hai xe hút nhau va chạm giữa sân (1.5 dame, tiêu hao Ấn Từ) rồi cùng bay về làn. Evo 3 Lá Chắn Từ (cột cùng cực bẻ lệch đạn địch), Evo 4 Đảo Cực Toàn Sân (đảo cực mọi cột & Ấn Từ) + Tuyệt Kỹ SIÊU HỐ TỪ.',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động'],
            size: { w: 34, h: 34 },
            stats: { hp: 4.5, dmg: 0.5, ammo: 6, speedMult: 1.0 }
        },
        {
            id: 'evolution',
            name: 'Tiến Hóa',
            desc: 'HP:2 | Dame:1 | Đạn:1 (Thuần Farm). Ăn/Phá Rương & Xe cộng vĩnh viễn chỉ số (Thùng Băng: tỉ lệ làm chậm khi bắn trúng; Miễn Nhiễm: +HP & lượt miễn nhiễm đầu hiệp; Tốc: +tốc chạy; Lazer: +ST; Khống Chế: +HP; Giáp Ảo: +HP & Giáp Trắng đầu hiệp; Giảm ST: giảm sát thương nhận vĩnh viễn (tối đa 10%); Xe Buff/Hồi Máu/Tấn Công: +ST/+HP/+tốc). Rương Giả Mạo (Mimic). Late game bất khả chiến bại.',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 2, dmg: 1, ammo: 1, speedMult: 1.0 }
        },
        {
            id: 'death_lock',
            name: 'Trối Chết (DeathLock)',
            desc: 'HP:6 (+2 máu xe lớn) | Dame:0.8 | Đạn:3 | Tốc: 0.8x. Nội tại Ràng Buộc: 4 tầng ấn (tầng 3: Choáng 1.5s + KHÓA CƠ ĐỘNG - cấm lướt/nhảy/lao/bay/dịch chuyển tới khi hết ấn hoặc nổ tầng 4). Đạn Cấm Chế: Lồng Xích hút & giam giữ; địch trong Lồng luôn bị Khóa Cơ Động (trừ Juggernaut).',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 34, h: 34 },
            stats: { hp: 6, dmg: 0.8, ammo: 3, speedMult: 0.8 }
        },
        {
            id: 'creator',
            name: 'Kẻ Sáng Tạo',
            desc: 'HP:3 | Dame:0.25 | Đạn:1 | Tốc: 1.0x. Bản Thiết Kế Toàn Năng: Ụ Súng Tự Ngắm (max 2), Khiên Thép Chắn Đạn (5 HP), Drone Không Kích. Vật triệu hồi gây sát thương/hạ gục -> Tinh Hoa ✦, mở Xưởng Sáng Chế nâng cấp ụ súng, khiên, drone, robot.',
            type: 'body', role: ['Kiểm Soát', 'Sinh Tồn'],
            size: { w: 24, h: 24 },
            stats: { hp: 3, dmg: 0.25, ammo: 1, speedMult: 1.0 }
        },
        {
            id: 'necromancer',
            name: 'Chiêu Hồn Sư',
            desc: 'HP:1 | Dame:1 | Đạn:1 | Tốc: 0.8x. Linh Minh Hộ Thể: Khởi đầu 6 Linh Hồn (Linh Giáp đỡ đòn). Tụ lực phím Bắn triệu hồi 3 mốc Vong Linh.',
            type: 'body', role: ['Kiểm Soát', 'Sinh Tồn'],
            size: { w: 32, h: 32 },
            stats: { hp: 1, dmg: 1, ammo: 1, speedMult: 0.8 }
        },
        {
            id: 'genius',
            name: 'Thiên Tài',
            desc: 'HP:2.5 | Dame:1 | Đạn:1 | Tốc: 1.3x. Thu thập Bánh Răng ⚙️ (hòm tiếp tế, +1 mỗi 10s, tối thiểu 6/hiệp). Tiêu Bánh Răng ở Chợ Đen Robot (mua/đổi hàng) để nâng cấp Mecha. Đủ Bánh Răng nhấn giữ để trực tiếp Lái Mecha!',
            type: 'body', role: ['Sinh Tồn', 'Kiểm Soát'],
            size: { w: 24, h: 24 },
            stats: { hp: 2.5, dmg: 1, ammo: 1, speedMult: 1.3 }
        },
        {
            id: 'kiem_khach',
            name: 'Kiếm Khách',
            desc: 'HP:3 | Dame:1.2 | Đạn:3. Bắn phi kiếm. Mất khiên -> Tập Trung 3s (né mọi đòn). Làm 3 Bài Tập Luyện Kiếm cùng lúc (+1 ô mỗi hiệp), đầu trận tự nhận 3 bài ngẫu nhiên; xong bài tăng sức mạnh vĩnh viễn.',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 3, dmg: 1.2, ammo: 3, speedMult: 1.0 }
        },
        {
            id: 'sprayer',
            name: 'Bình Phun',
            desc: 'HP:5 (+2 xe lớn) | Năng lượng. Nhấp: Bật/Tắt phun hình nón (khi phun: -18% tốc chạy, nhận thêm 12% st; hết năng lượng chỉ cần hồi 20% là phun lại). Giữ 0.37s: đổi chất Lửa/Axit/Băng. Lớp phủ đầy 100% -> Nổ / Câm Lặng / Đóng Băng. NGẤM SÂU: mỗi lần lớp phủ bùng -> địch +1 tầng Ngấm (tối đa 3, 8s): mỗi tầng +15% tốc phủ & +10% st lớp phủ / Nổ; đủ 3 tầng lớp phủ không còn phai — đổi chất xoay vòng để dồn tầng. Axit ăn mòn mọi vật không phải body (thùng, xe tiền, triệu hồi, công trình): x10 dame + mất 50% Max HP mỗi giây hứng luồng; xe tiền/xe bị đốt nhanh gấp 3. Vật cản chặn luồng phun.',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 34, h: 34 },
            stats: { hp: 5, dmg: 0, ammo: 0, speedMult: 0.825 }
        },
        {
            id: 'customize',
            name: 'Tùy Biến',
            desc: 'HP:6 | Dame:1.5. Xe lắp ghép: mỗi hiệp nhận 2+ Điểm Tùy Chỉnh (thua / chuỗi thua nhận thêm) để lắp & nâng cấp Lối Bắn (Tap, Loạt, Shotgun, SMG, Tích Tụ, Tiến Công), Dạng Đạn, Tính Chất (Nổ, Xuyên, Chí Mạng, Hút Máu, Song Nòng, Vũng...), Kích Thước và Chỉ Số nâng mãi.',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 30, h: 30 },
            stats: { hp: 6, dmg: 1.5, ammo: 1, speedMult: 1.0 }
        },
        {
            id: 'kiem_su',
            name: 'Kiếm Sư',
            desc: 'HP:4 | Dame:1 | Đạn:5 | Tốc: 1.1x. Ngũ Hành: mỗi phi kiếm mang 1 nguyên tố ngẫu nhiên (Kim tiền, Mộc trói, Hỏa nổ, Thổ dựng đá, Thủy hồi máu). Evo 3 Ngũ Hành Hộ Thể: trúng đủ 5 nguyên tố -> Khiên Ngũ Hành. Evo 4 Vòng Tương Sinh: Skill phóng 5 phi kiếm tương sinh; đầy Nộ tung NGŨ HÀNH ĐẠI TRẬN (5 trụ nguyên tố kích lần lượt, trụ Kim kết liễu ≤25%).',
            type: 'body', role: ['Đối Đầu', 'Kiểm Soát'],
            size: { w: 28, h: 28 },
            stats: { hp: 4, dmg: 1, ammo: 5, speedMult: 1.1 }
        },
        {
            id: 'revolver',
            name: 'Cao Bồi',
            desc: 'HP:3.5 | Dame:1.25 | Đạn:6 (ổ cố định) | Tốc: 1.2x. "6 viên là đủ!" Chỉ nạp khi bắn cạn cả ổ (1.8s). Nhấp: đạn xuyên thủng; viên thứ 6 là đạn đồng x2 dame, xuyên khiên. Giữ 0.4s: Quạt Cò — khóa hồng tâm 1s rồi xả hết ổ (0.1s/viên). Evo 3 Xoay Ổ (nhấp đúp nhảy tới viên 6), Evo 4 Nạp Một Tay + Tuyệt Kỹ GIỜ NGỌ.',
            type: 'body',
            role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 26, h: 26 },
            stats: { hp: 3.5, dmg: 1.25, ammo: 6, speedMult: 1.2 }
        },
        {
            id: 'dj',
            name: 'DJ',
            desc: 'HP:4 | Dame:0.75 | Đạn:2 (∞ khi đúng nhịp) | Tốc: 1.15x. "Lắng nghe nhịp điệu nào!" Nút Bắn đổi màu theo nhịp Xanh -> Vàng -> Đỏ: bấm lúc ĐỎ (vùng rộng, dễ bấm trên điện thoại) = Cảm Âm Hoàn Hảo (sóng âm rộng, không tốn đạn, làm chậm, +1 Combo). Bấm lúc VÀNG = vẫn bắn sóng âm nhưng KHÔNG cộng Combo. Bấm sai = Loạn Âm (đứt combo, nửa dame, tốn đạn). Để nốt trôi qua vùng mà không bấm = LỠ NHỊP: mất phát bắn (tốn 1 đạn) & đứt Combo. Hết đạn khóa 1.5s. Giữ 0.4s: đổi bản nhạc Dễ (nốt chậm, thưa, Hoàn Hảo rất dễ) / Trung Bình (vừa phải, thỉnh thoảng Nốt Đôi: bấm 2 lần liên tiếp) / Khó (nhanh, cho người đã luyện). Combo tăng tốc & dame; mỗi 30 combo +1 Khiên, mỗi 45 combo +1 HP.',
            type: 'body',
            role: ['Đối Đầu', 'Cơ Động', 'Sinh Tồn'],
            size: { w: 28, h: 28 },
            stats: { hp: 4, dmg: 0.75, ammo: 2, speedMult: 1.15 }
        },
        {
            id: 'steel_hook',
            name: 'Móc Thép',
            desc: 'HP:3 (+3 xe lớn) | Dame:2 | Đạn:1 | Chậm. Móc lắc trái-phải ±70° trước mũi xe. Giữ Bắn tụ lực 4 mốc (+2 lần nảy mỗi mốc, tối đa 9), nhả để phóng xích nảy tường; giữ càng lâu móc bay càng nhanh (đi hết đường xích trong 1.25s -> 0.5s); đã tụ ≥1 mốc thì khi nhả xích khoá hướng, hiện đường cảnh báo đỏ 0.33s rồi mới phóng (đối thủ kịp né). Xuyên & phá hòm, 2 dame lên triệu hồi/công trình, ghim Xe Tiền làm trụ phản xạ (hết lượt nảy: ngoạm & spam Bắn để kéo về ăn tiền). Móc dừng: Bắn lần nữa -> Đu Dây Đột Kích (lao theo xích húc mọi thứ, nổ 2 dame) hoặc Lôi Xích Hành Hình nếu trúng địch (kéo địch ngược đường xích, +1 dame mỗi vật bị đập, nổ 2 dame). Móc đã neo: giữ Bắn 0.75s để tự cắt xích và phóng lại. Đầu móc có máu = 50% máu xe: bắn trúng sẽ đứt xích.',
            type: 'body',
            role: ['Kiểm Soát', 'Đối Đầu', 'Sinh Tồn'],
            size: { w: 36, h: 36 },
            stats: { hp: 3, dmg: 2, ammo: 1, speedMult: 0.85 }
        },
        {
            id: 'flower_shadow',
            name: 'Hoa Ảnh',
            desc: '"Khiêu vũ nào!" HP:3 | Dame:0.5 | Thanh Hoa 100% (hồi sau 0.5s không múa) | Tốc: 1.35x. Giữ Bắn 0.25s đổi Vũ Điệu Khai → Phá → Thiên, nhấp để múa. KHAI (10%): 3 cánh hoa bay tới cuối sân, nghỉ 3s rồi trôi về (gây dame, mỗi cánh về tới hoàn 5%); tối đa 12 cánh trên sân. Cánh bay ra / thu về chạm vật cản, công trình, triệu hồi, xe tiền thì gây dame rồi vỡ; cánh đang nằm trên sân địch bị xe địch lăn qua sẽ nát. PHÁ (25%): lướt xuyên thẳng tới cuối sân rồi về, 1s sau mọi mục tiêu bị xuyên chịu 5 nhát chém. THIÊN (50%): biến mất, lái Vòng Cảnh Báo (hút & làm chậm) tối đa 5s, nhấp để đáp: vòng khóa đỏ 0.5s rồi giáng 2.7 dame + choáng 1.5s. Tiêu hao 75% Hoa: vũ điệu kế tiếp được Cường Hóa (Bách Hoa Nở Rộ: cánh hoa hồng nhạt ánh kim, không thể bị chặn hay đè nát, xuyên vật cản cả lượt bay ra lẫn lượt thu về), đòn cường hóa không tính vào bộ đếm và bộ đếm về 0 sau đó.',
            type: 'body',
            role: ['Cơ Động', 'Đối Đầu', 'Kiểm Soát'],
            size: { w: 24, h: 24 },
            stats: { hp: 3, dmg: 0.5, ammo: 0, speedMult: 1.35 }
        },
        {
            id: 'kiem_vu',
            name: 'Kiếm Vũ',
            desc: 'HP:1.5 | Dame:1.5 | Đạn:1 (Bản Mệnh Kiếm). Nhấp: phóng kiếm tới trục X của địch rồi cắm xuống; nhấp lần 2: thu kiếm về (dame cả 2 lượt). Chỉ phóng được khi kiếm trên tay hoặc đã thu về nửa sân mình (đang bay về mà qua giữa sân -> nhấp để phóng lại ngay). Đứng yên tích Tâm Định (chỉ hồi sau 1.25s không dùng kỹ năng / tiêu Tâm Định): trúng đòn khi đứng yên (≥25%) -> phản đạn & Tập Trung 0.5s (đạn tiếp theo tự phản). Phản đạn tích Sát Ý; đầy 100% -> Tâm Kiếm hitscan xuyên Khiên & Tường.',
            type: 'body',
            size: { w: 28, h: 28 },
            stats: { hp: 1.5, dmg: 1.5, ammo: 1, speedMult: 1.0 },
            role: ['Đối Đầu', 'Sinh Tồn', 'Kiểm Soát']
        },
        {
            id: 't_zero',
            name: 'T-Zero',
            desc: 'HP:4.5 (+2 xe lớn) | Dame:1 | Năng Lượng | Tốc: 0.9x. "Hệ Thống KÍCH HOẠT: T-ZERO ON". Giữ nhẹ Bắn 0.25s đổi Thiết Luật: THỦ (ném Khiên Boomerang 5% NL, 0.85 dame; khiên trên tay phản đạn địch 15%+dame×10% NL; NHẶT LẠI KHIÊN -> nổ bán kính 70: 0.35 dame + CHOÁNG NHẸ 0.4s địch ở gần (hồi 2.5s) và nhận KHIÊN CHỐNG ĐẠN 0.5s; đang LAO (Công) chạm khiên bay về là chụp lấy ngay -> combo ném khiên rồi lao tới nhặt) -> CÔNG (tăng tốc & dame, lao đấm như Xe TANK 12% NL, 0.78 dame, hồi 1.2s) -> THIÊN LUẬT THỨC (bay lên 28% NL, duy trì 9%/s và GẤP ĐÔI mỗi 2.5s bay, trên cao không thể bị bắn (lúc cất cánh & lúc hạ về làn vẫn trúng đòn), tự dội pháo 0.35; nhấp lần nữa -> tâm ngắm KHÓA 0.5s rồi đáp xuống nổ 0.9 dame + choáng 0.5s; đáp xong chờ 4s mới bay lại). Mỗi lần tiêu hao khóa hồi NL 1s.',
            type: 'body',
            role: ['Sinh Tồn', 'Đối Đầu', 'Kiểm Soát'],
            size: { w: 34, h: 34 },
            stats: { hp: 4.5, dmg: 1, ammo: 0, speedMult: 0.9 }
        },
        {
            id: 'raven_oca',
            name: 'Raven - Oca',
            desc: '"Cuộc săn bắt đầu, Oca tìm chúng!" HP:4 | Dame:0.5 (Tiểu Liên) / 4 (Sniper) | Đạn:10 / 4 | Tốc: 3.8. Giữ Bắn 0.4s đổi súng (hồi 4s). TIỂU LIÊN: nhấp xả loạt 3 viên; đổi sang -> lướt ngang. SNIPER: nhấp -> đứng yên ngắm 0.4s rồi bắn đạn cực nhanh; đổi sang -> thả Bom Khói 2s (đứng trong khói né mọi đạn). OCA (máu = 50% Raven, tự hồi sinh): khi cầm Tiểu Liên thì tàng hình, định kỳ khóa vị trí địch (vạch ngắm đỏ) rồi lao THẲNG tới điểm đó cắn gây dame + làm chậm (không đổi hướng giữa chừng -> né được); dính EMP thì Oca bị vô hiệu tạm thời; khi cầm Sniper thì bay cao đánh dấu radar -> đạn Sniper tự khóa mục tiêu, xuyên vật thể & bay nhanh hơn.',
            type: 'body',
            role: ['Đối Đầu', 'Cơ Động', 'Kiểm Soát'],
            size: { w: 26, h: 26 },
            stats: { hp: 4, dmg: 0.5, ammo: 10, speedMult: 1.086 }
        },
        {
            id: 'lazer_beam',
            name: 'Tia Lazer',
            desc: 'HP:3 | Dame:0.2/tick (6 tick/s) | Năng Lượng | Tốc: 3.8. Giữ Bắn: tích tụ 0.5s -> cảnh báo 0.5s -> chiếu tia liên tục (chậm khi chiếu, tụt Năng Lượng; nghỉ 0.5s mới hồi). Tường Sniper địch chặn tia. Evo 3 Bẻ Tia: tia tự bẻ theo địch ±22°. Evo 4 Tụ Quang Nổ: Skill nén toàn bộ Năng Lượng thành cầu sáng; đầy Nộ tung NHẬT THỰC (vòng sáng từ trời bám địch, kết liễu ≤20% đứng trong vòng 1s).',
            type: 'body', role: ['Đối Đầu'],
            size: { w: 28, h: 28 },
            stats: { hp: 3, dmg: 0.2, ammo: 0, speedMult: 1.086 }
        },
        {
            id: 'healer',
            name: 'Y Sư',
            desc: 'HP:3.5 | Dame:0.75 | Đạn:4 | Tốc: 3.5. "Hồi Phục": 3s không mất máu +0.5 HP. Đạn Hấp Huyết +0.25 HP (hồi 20s). Mọi lượng máu được hồi nạp Năng Lượng Sinh Mệnh -> đầy: phát kế tiếp là Đạn Cường Hóa (50% MaxHP + dame, nổ lan). Evo 3: Kim Đảo Mệnh, +2 Max HP dự trữ, giữ đổi HP thành kim xuyên khiên. Evo 4: Truyền Máu Khẩn, đầy Nộ đảo hồi máu của địch thành dame.',
            type: 'body', role: ['Sinh Tồn', 'Kiểm Soát'],
            size: { w: 30, h: 30 },
            stats: { hp: 3.5, dmg: 0.75, ammo: 4, speedMult: 1.0 }
        },
        {
            id: 'chrononeo',
            name: 'Chrono & Neo',
            desc: '"Hai thời đại, một dòng chảy!" HP:4.5 | Dame:1 | Đạn:3 (Chrono) / 8 (Neo) | Tốc: 3.3. THAM FARM: phá thùng, xe tiền, triệu hồi địch & qua mỗi hiệp -> băng đạn tăng vĩnh viễn (Chrono 3->7, Neo 8->14). Giữ Bắn 0.4s đổi thế (hồi 6s), 2 băng riêng (băng kia tự nạp ngầm). CHRONO: đạn đồng x1.5 xuyên vật cản, Xé Giáp; vào thế -> sóng đẩy lùi + giảm 25% sát thương 1.5s. NEO: nhấp bắn 2 viên x0.75, nhanh hơn; vào thế -> lướt ngang +40% tốc 1.5s. THỜI KHẮC: giữ 1 thế 4s -> phát kế tiếp cường hóa: Chrono radar khóa mọi mục tiêu & xả cả băng đạn tự tìm (không thể cản phá); Neo chùm 6-8 viên hình nón (Xé Giáp, chậm 35%) + Ảnh Chiếu bất tử 5s tự bắn. Evo 3 Dư Âm Thời Đại: đổi thế bắn miễn phí 1 loạt của thế cũ, đổi thế hồi nhanh hơn. Evo 4 Song Thời Đại: Skill 3s dùng cả hai thế cùng lúc; đầy Nộ tung HỘI TỤ THỜI KHÔNG (radar xả băng đầy + Mưa Đạn + Ảnh Chiếu 5s).',
            type: 'body',
            role: ['Đối Đầu', 'Cơ Động', 'Sinh Tồn'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 1, ammo: 4, speedMult: 0.943 }
        },
        {
            id: 'gemini',
            name: 'Gemini',
            desc: '"Hai cá thể, một ý thức!" HP:3.8 x2 xe | Dame:0.85 | Đạn:4 | Tốc: 3.6 | Nhịp bắn 0.43s. SONG HƯỞNG: đạn của Alpha & Beta lần lượt trúng địch trong 1.25s -> phát sau nổ cộng hưởng thêm 50% dame (xuyên khiên). TÍNH CÁCH: Bản Sao ALPHA đánh liều, chủ động áp sát trục địch, hai xe chơi gần nhau, XẢ ĐẠN nhịp nhanh, mải đánh nên cứu muộn; Bản Sao BETA chắc chắn, bắt vị trí ÉP GÓC, tách xa bạn để tránh chết chùm, GIỮ ĐẠN (chừa 1 viên, chỉ bắn khi chắc trúng hoặc đủ kết liễu), ưu tiên cứu & né đạn (đổi xe là đổi tính cách AI). Làn của bạn có thêm Bản Sao AI (chỉ số 100% như bạn, kể cả module chân) tự né đạn (nhưng biết MỆT: né liên tục sẽ chậm & phản xạ kém dần, hồi khi nghỉ; né tia/hitscan kém hơn), phá thùng/xe tiền & bắn địch. Về 0 HP -> GỤC: đồng đội đứng trong Vòng Cứu 2s để hồi sinh 50% HP (rời vòng >1s thanh tụt; mỗi lần cứu thời gian x2). Chỉ thua khi CẢ HAI cùng gục. Giữ Bắn 0.4s: Chuyển Giao Ý Thức — đổi quyền điều khiển sang xe kia (hồi 3s). Evo 3 Lá Chắn Song Sinh: 2 xe gần nhau chia đôi sát thương, Song Hưởng mạnh hơn. Evo 4 Cộng Hưởng Cưỡng Bức: Skill 3s mọi viên tự kích Song Hưởng; đầy Nộ tung NHẤT THỂ (2 xe nhập làm 1, HP gộp, bắn đôi).',
            type: 'body', role: ['Sinh Tồn', 'Kiểm Soát', 'Đối Đầu'],
            size: { w: 26, h: 26 },
            stats: { hp: 3.8, dmg: 0.85, ammo: 4, speedMult: 1.029 }
        },
        {
            id: 'blood_lord',
            name: 'Huyết Ma',
            desc: '"Máu = sức mạnh!" HP:3 | Dame:0.25 | Đạn:6 (nghỉ 0.4s mới hồi) | Tốc: 4.0. HÚT MÁU 10% mọi sát thương gây ra. HUYẾT TẾ (nội tại): +5% hút máu cho mỗi 2 Max HP thưởng (vượt HP gốc 3, từ trang bị/Evo...), hiện cạnh xe. BỂ MÁU (tối đa MaxHP x2): tăng khi bạn hồi máu, đánh trúng địch hoặc BẤT KỲ mục tiêu nào trên sân mất máu; 8s yên ổn -> rút ra hồi HP (3 Bể Máu = 1 HP). Kỹ năng tốn máu chỉ dùng được khi trừ xong vẫn còn >= 0.5 HP (THIẾU MÁU -> nút xám). ĐỔI DẠNG: giữ Bắn 0.25s -> đổi đúng 1 dạng (nổ màu + chữ lớn), phải THẢ nút mới đổi tiếp; huy hiệu cạnh xe hiện icon/màu/tên dạng hiện tại + dạng kế tiếp. 4 dạng: ĐẠN MÁU đỏ (1 đạn) | HUYẾT PHÁ cam (2 đạn + 1 HP): hóa dơi bất tử lao thẳng lên (0.8 st), chạm mục tiêu -> vùng Bầy Dơi TRÒN 2s (bán kính lớn, hút vào tâm, làm chậm, hút máu thêm 15%) rồi giật về (kẻ địch đứng trong đủ 2s -> +1.5 HP) | HUYẾT TIỄN hồng (3 đạn + 1 HP): cảnh báo rồi tia máu xuyên dọc sân (1.5 st) | HUYẾT CẦU vàng (toàn bộ đạn + toàn bộ Bể Máu): cầu máu xuyên mọi thứ, nổ ở biên đối diện; từ 50% Bể Máu trở lên cầu to & mạnh và mở BÓNG MA MÀN ĐÊM: lần bắn kế tiếp bay lên trời (không thể bị nhắm), lái vòng cảnh báo rộng, bấm để đáp (1.3 st) -> hóa thành Đại Tiệc Máu TRÒN 3s (ẩn, không thể bị nhắm, hút máu thêm 25%) rồi về chỗ cũ. Vùng Dơi / Đại Tiệc trống 0.75s thì tan sớm; nhấp Bắn khi đang hóa dơi để kết thúc ngay; hồi 1.2 HP, không nạp Bể Máu và khóa tích Bể Máu 5s. Evo 3 Hiến Huyết: trả máu cho kỹ năng nạp +30% Bể Máu. Evo 4 Rút Huyết Ngay: Skill đổi ngay Bể Máu thành HP; đầy Nộ tung HUYẾT NGUYỆT (Bể Máu không trần, địch rỉ máu, kết thúc bằng Huyết Cầu khổng lồ, kết liễu ≤25%).',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 3, dmg: 0.25, ammo: 6, speedMult: 1.143 }
        },
        {
            id: 'berserker',
            name: 'Cuồng Chiến Binh',
            desc: '"Càng đau càng mạnh!" HP:6 | Dame:0.25 | Đạn: Vô hạn | Tốc: 4.2. CUỒNG CHIẾN (mốc thay thế nhau theo % Max HP): <=75%: +15% tốc bắn, -10% st nhận, +8% tốc chạy, +15% dame | <=50%: +30%/-20%/+15%/+30% và mở SẤY LIÊN THANH (giữ bắn càng lâu càng nhanh, toả tới 28° sau 1.5s) | <=25%: +50%/-30%/+25%/+50%. Trên 50% HP: bắn nhấp. ĐÁNH TRẢ: nhận >=0.25 st (kể cả mất Khiên) -> +25% tốc chạy 1.5s, +12 Huyết Chiến, viên kế tiếp thành HUYẾT ĐẠN (16x16, x3 dame). HUYẾT CHIẾN (0-100, +4 mỗi phát trúng): đầy mà nhận đòn chí tử -> không chết, khoá máu, giải khống chế; sát thương x10 trừ vào thanh, -12/s, +2 mỗi phát trúng, ngoài vùng an toàn của Bo -40/s; luôn mốc <=25% +35% tốc bắn, +20% tốc chạy, +30% dame. Hết thanh -> chết. NHIỆT (0-100): mỗi phát +3 (Huyết Đạn +6, Huyết Chiến -25%); ngừng bắn 0.4s thì nguội nhanh (35/s khi vẫn giữ nút, 55/s khi thả; luôn tự nguội 5/s). Sấy liên thanh liên tục ~3-4s là QUÁ NHIỆT: không bắn được 1.5s, nhiệt tụt về 40. Evo 3: Tự Rạch: Nhấp đúp (hồi 1s): mất 0.5 HP, không dưới 1; +12 Huyết Chiến và chuẩn bị Huyết Đạn. Evo 4: Gào Thét: Hưởng buff mốc ≤25% trong 4s (CD 18s). Nộ từ dame nhận x1.5 và dame gây. CUỒNG HUYẾT VÔ TẬN cần HP≤50%: vào Huyết Chiến, giữ thanh 100 bốn giây, mỗi hit hồi 0.1 HP; Huyết Đạn kết liễu ≤20%.',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 30, h: 30 },
            stats: { hp: 6, dmg: 0.25, ammo: 999, speedMult: 1.2 }
        },
        {
            id: 'kazuki',
            name: 'Kazuki',
            desc: '"Song kiếm vô niệm!" (Collab) HP:5 | Dame:1 | Ý Niệm 100 (+6/s) | Tốc: 3.8. Nhấp: TẢ TRẢM [A] (kiếm khí nón 0.85 dame, gạt vỡ đạn nhỏ, 10 Ý Niệm). Giữ 0.25s rồi nhả: HỮU TRẢM [B] (nhát chém rộng 1.25 dame, 15). Đủ 2 nhịp -> lần bấm kế tung KIẾM THẾ QUYẾT (25, +1 Kiếm Ý): AA Toàn Phong Trảm (lốc kiếm xóa đạn, 1.6) | AB Đột Kích Điểm Huyệt (cảnh báo rồi đâm cột 1.5 + choáng 1s) | BA Thập Tự Trảm (chữ X 1.8 + Vết Thương Sâu: chảy máu, -60% hồi máu 4s) | BB Ảnh Bộ Xuyên Phá (bất tử lướt xuyên địch 1.6 + choáng 1s). Có >=5 Kiếm Ý: Kiếm Thế Quyết hóa LOẠN VŨ HƯ ẢNH (-5 Kiếm Ý): 5 Hư Ảnh khóa chân 1.5s, tổng 2.5 dame, hất tung, -4s hồi Nghịch Trảm. Giữ 0.6s: VÔ TƯỚNG NGHỊCH TRẢM (hồi 14s) thủ thế 0.6s: đỡ trúng -> chặn đòn, choáng địch 1s, Hư Ảnh nổ 2 dame sau 2s, +5 Kiếm Ý & Kiếm Thế Quyết sẵn sàng; đỡ hụt -> khựng 0.3s. Evo 3 Tàn Ảnh Kiếm: Hư Ảnh tự lặp lại mỗi Kiếm Thế Quyết (50%). Evo 4 Nhất Niệm: Skill tung ngay Kiếm Thế Quyết theo hướng; đầy Nộ + Kiếm Ý ≥5 tung VÔ TƯỚNG KIẾM VỰC (bản thể + 2 Hư Ảnh tung cả 4 thế, kết liễu ≤25%).',
            type: 'body', role: ['Đối Đầu', 'Cơ Động', 'Kiểm Soát'],
            size: { w: 28, h: 28 },
            stats: { hp: 5, dmg: 1, ammo: 0, speedMult: 1.086 }
        },
        {
            id: 'tsukiyo',
            name: 'Tsukiyo',
            desc: '"Nhận Lệnh!" Nhẫn Giả Thích Ứng. HP:4 | Dame:0.4 | Nội Năng 100 (tự hồi chậm) | Tốc: 3.4. Giữ Bắn 0.75s: đổi 3 PHONG CÁCH (ĐỔI PHONG CÁCH CÓ THƯỞNG: đòn kế tiếp trong 10s +30% dame & hoàn 30% Nội Năng, có hào quang báo hiệu). ✦ KỸ THUẬT: nhấp ném Phi Tiêu (3 NN, trúng +8 NN, trượt 0). 🔥 BÍ THUẬT: nhấp (25 NN) đứng yên 0.5s Kết Ấn rồi phun Hỏa Cầu nổ lớn (2.2x dame). ⚔ TẤT SÁT: nhấp (30 NN) lướt vút lên chém xuyên mục tiêu 3.5x dame (Bất Tử khi lướt). NHẪN ĐẠO: MỌI module chân đều tính 1 cấp, loại chân quyết định mốc: TỐC (Động Cơ) | CÔNG (Bánh Xích, Phá Công Trình) | THỦ (Giáp Thép, Giáp Gia Cố, Khiên Khởi Đầu, Giảm Sát Thương, Tự Hồi Máu, Kháng Khống Chế); Lợi Tức tính vào mốc đang thấp nhất. Mỗi mốc đủ 2 cấp (Evo 2: 1 cấp; Evo 2 & Full Evo tính thêm 1 cấp mỗi mốc) -> chọn 1 trong 3 nhánh (Kỹ Thuật / Bí Thuật / Tất Sát) cho mốc đó trong nút NHẪN ĐẠO ở shop. Hạ gục địch -> kết liễu NGUYỆT TRẢM. Evo 3 Liên Hoàn Nhẫn Thuật: ra chiêu 2–3 phong cách liền tay -> Nhẫn Thuật Tổng Hợp miễn phí. Evo 4 Phi Lôi Thần: Skill ném kunai, bấm lại để dịch chuyển chém; đầy Nộ tung NGUYỆT ẢNH (5 lướt Tất Sát dưới trăng, kết liễu ≤25%).',
            type: 'body', role: ['Cơ Động', 'Đối Đầu', 'Kiểm Soát'],
            size: { w: 26, h: 26 },
            stats: { hp: 4, dmg: 0.4, ammo: 0, speedMult: 0.971 }
        },
        {
            id: 'joker',
            name: 'Joker',
            desc: '"Lá bài của ta là JOKER!" (Collab) HP:3.5 | Dame:1 | Đạn: tay bài 5 lá | Tốc: 4.4. RÚT BÀI ĐỊNH MỆNH: hết bài -> xào 1.5s rút tay mới (thấy được bài cạnh xe & trên nút Bắn). Nhấp: PHI BÀI theo chất — Rỗng 15% (không hiệu ứng) | ♥ Cơ 10% (trúng +0.25 HP) | ♦ Rô 25% (trúng +$5, phá thùng +$5, x10 dame lên xe tiền) | ♣ Chuồn 20% (nổ AoE đẩy lùi khi trúng / bay qua làn địch) | ♠ Bích 25% (xuyên thấu + Chảy Máu) | 🃏 JOKER 5% (bay cực nhanh lượn cong, cả 4 hiệu ứng, x2 dame). LÁ BÀI A (nội tại): đầu hiệp đọc Vai Trò Chính của body địch -> chất tương ứng +5% tỉ lệ rút (Rỗng còn 10%) & được cường hóa (huy hiệu A trên HUD): địch Đối Đầu -> ♠ +0.25 st xuyên giáp, Chảy Máu 3s, địch -15% tốc bắn 3s | Kiểm Soát -> ♣ nổ to +35%, để vùng làm chậm 2s, x3 st lên Vật Triệu Hồi/Tường, xóa Vũng mặt đất của địch tại tâm nổ | Cơ Động -> ♦ bay nhanh +25%, homing nhẹ, làm chậm 30% 1.5s | Sinh Tồn -> ♥ hồi +0.4 HP & địch -50% hồi máu 4s (Evo 2 x1.25, Full Evo x1.5). Giữ 0.35s: TRÁO BÀI (hồi 4s) lướt ngắn + đổi lá kế tiếp sang chất khác. THOÁT HIỂM (1 lần/hiệp): nhận đòn chí tử -> dịch chuyển, để lại hình nhân (địch bắn trúng bị choáng 1.25s), bất tử 2s. Hạ gục địch -> kết liễu ALL IN.',
            type: 'body', role: ['Cơ Động', 'Kiểm Soát', 'Đối Đầu'],
            size: { w: 26, h: 26 },
            stats: { hp: 3.5, dmg: 1, ammo: 0, speedMult: 1.257 }
        },
        {
            id: 'juggernaut',
            name: 'Juggernaut',
            desc: '"Đơn giản là miễn nhiễm!" HP:5.5 (+3 máu xe lớn) | Dame:1.2 | Đạn:4 | Tốc: 3.4. BÁ THỂ TUYỆT ĐỐI: miễn nhiễm 100% khống chế (Chậm, Đóng Băng, Choáng, Trói, Hút/Đẩy/Kéo, Câm Lặng, Mù HUD, Loạn Phím) và đi xuyên lồng giam / tường giới hạn. Mỗi lần hấp thụ khống chế -> MIỄN NHIỄM! (hồi 2s): +0.25 HP, +20% tốc 1.5s, +1 Bá Khí (tối đa 3). Nhấp: ĐẠN PHÁ XIỀNG 1.2 dame; có Bá Khí -> ĐẠN BÁ KHÍ (to x1.5, cực nhanh, +0.8 sát thương chuẩn xuyên khiên). Giữ 0.5s: GIÁP PHẢN CHẤN 1.5s (hồi 6s) giảm 40% st nhận; bị dính hiệu ứng xấu/DoT khi bật -> gạt phăng & phóng Sóng Phản Chấn (hồi 2s). Hạ gục địch -> kết liễu PHÁ XIỀNG. Evo 3 Bá Khí Chồng Chất: tối đa 5 tầng, từ tầng 3 đạn xuyên tường. Evo 4 Gầm Uy: Skill ngắt tụ lực / cảnh báo của địch, hất đạn; đầy Nộ tung BÁ THỂ GIÁNG LÂM (4s khổng lồ, mọi phát Bá Khí tối đa, −60% st nhận, PHÁ XIỀNG ≤20%).',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu'],
            size: { w: 36, h: 36 },
            stats: { hp: 5.5, dmg: 1.2, ammo: 4, speedMult: 0.971 }
        },
        {
            id: 'cluster_gun',
            name: 'Pháo Phân Mảnh',
            desc: '"Đạn tách ra: 1 thành nhiều!" HP:5 | Dame:1.5 | Đạn:2 | Tốc: 3.5. Giữ Bắn 0.4s: đổi chế độ đạn. ✸ PHÂN MẢNH: đạn gốc tự tách ở giữa sân thành 3 mảnh tỏa hình nón (chia sát thương gốc); đạn đã bay 0.25s -> nhấp Bắn lần nữa để TÁCH SỚM ngay tại chỗ. ◆ DỄ VỠ (đạn trừng phạt, không thể tự tách): bay như đạn thường, chạm tường/vật cản/xe địch chỉ gây st đơn; nhưng nếu bị ĐẠN ĐỊCH bắn trúng -> nổ tung, phá đạn đó và phóng 8 mảnh văng về phía địch. Hạ gục địch -> kết liễu PHÂN MẢNH. Evo 3 Lái Mảnh: giữ Bắn khi đạn đang bay để xoay hướng toả mảnh bằng ←/→. Evo 4 Tách Dây Chuyền: Skill tách mọi mảnh đang bay thêm 1 lần; đầy Nộ tung SAO CHỔI PHÂN MẢNH (viên mẹ giữa sân nhả mảnh 360° trong 3s).',
            type: 'body', role: ['Đối Đầu', 'Kiểm Soát'],
            size: { w: 30, h: 30 },
            stats: { hp: 5, dmg: 1.5, ammo: 2, speedMult: 1 }
        },
        {
            id: 'clone',
            name: 'Nhân Bản',
            desc: '"1 thành 2, sau đó 3 và 4..." HP:6 | Dame:1 | Đạn:4 | Tốc: 3.5. Nhấp: bắn đạn 1 dame (clone bắn dồn theo). Giữ Bắn 1s: tạo 1 CLONE THƯỜNG cạnh xe (giữ tiếp -> mỗi 1s thêm 1, tối đa 6 cùng lúc): 24×24, Máu 30% của bạn (1.8), Đạn 4, mỗi viên 15% dame. AI CLONE (cấp Tinh Anh): tự né đạn & đòn báo trước (cột cảnh báo tia, vòng rơi từ trời, pháo), tản đều quanh địch không chồng nhau, ngắm chỉnh góc đón đầu, BẮN DỒN ngay khi bạn khai hoả, máu thấp thì lùi khỏi trục bắn; chặn và bị đạn địch bắn hạ. GÁNH CHỊU: mỗi Clone Thường bị hạ -> bạn nhận phản phệ = 50% Máu tối đa của clone đó (xuyên khiên). Hạ gục địch -> kết liễu VÔ HẠN.',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu', 'Sinh Tồn'],
            size: { w: 30, h: 30 },
            stats: { hp: 6, dmg: 1, ammo: 4, speedMult: 1 }
        },
        {
            id: 'jet_pilot',
            name: 'Phi Công',
            desc: '"Chuẩn bị cất cánh!" HP:8 (6 + 2 máu xe lớn) | Dame:0.5 | Đạn:3 (Hợp Nhất) / 1 (Chân) / 6 (Phi Ảnh) | Tốc: 3.2. Nhấp: 1 TÊN LỬA chủ lực + 2 đạn phụ kẹp hai bên. Giữ 0.5s: CẤT CÁNH (hồi 20s) – sóng năng lượng phá đạn địch xung quanh, tách thành CHÂN (28×28, đạn 1, ăn đạn như thường) và PHI ẢNH (26×26, đạn 6, bay trên không, MIỄN NHIỄM đạn). Khi tách: giữ 0.5s đổi điều khiển. Tự lái Chân: Đạn Nổ diện rộng; Chân AI: pháo cối đánh dấu rơi xuống đầu địch. Tự lái Phi Ảnh: 3 đợt × 2 viên song song; Phi Ảnh AI: tự nhắm 3 viên/đợt + mỗi 5–8s bay oanh tạc rải bom. Giữ 1s: HỢP NHẤT KHẨN CẤP (hồi 40s) – Phi Ảnh thả thảm bom xuống làn địch rồi ghép lại, +1 Khiên. Mọi bom oanh tạc đều có vòng cảnh báo ⚠ 1s trước khi nổ. Hạ gục địch -> kết liễu BÁ CHỦ BẦU TRỜI.',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động', 'Đối Đầu'],
            size: { w: 34, h: 34 },
            stats: { hp: 6, dmg: 0.5, ammo: 3, speedMult: 0.914 }
        },
        {
            id: 'tat_sat',
            name: 'Tất Sát',
            desc: '"Quên ta rồi sao? NHẤT KIẾM TẤT SÁT!" HP:3.5 | Dame:2 | Năng lượng: Tụ lực (4.5s đầy 100%) | Tốc: 5.0. Giữ Bắn tụ lực, nhả theo mốc: 1–49% LƯỚT CHÉM CẢNH BÁO – lao lên, chạm vật/biên tạo vùng đỏ (32–68px theo lực) nổ sau 0.7s 1x dame, xe giật về chỗ cũ. 50–85% PHÂN ẢNH ĐOẠT MỆNH – slow-motion 0.4s, phóng Phân Ảnh: trúng tướng -> ẩn thân 2s (Bất Tử, không thể bị nhắm) LIÊN HOÀN TRẢM & CHÉM NÁT MÀN HÌNH x3 dame; trúng thứ khác -> 2 vùng đồng tâm (42px Choáng 2s sau 0.4s | 78px nổ 1x sau 0.7s). 86–100% NHẤT KIẾM TẤT SÁT – cột cảnh báo 0.6s (rộng 24px) rồi chém hitscan (Tường Sniper chặn): trúng -> combo ẩn thân 2s x6 dame; trượt -> lướt vút theo đường kiếm rồi về. Hạ gục địch -> kết liễu NHẤT KIẾM TẤT SÁT!',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 30, h: 30 },
            stats: { hp: 3.5, dmg: 2, ammo: 0, speedMult: 1.4286 }
        },
        {
            id: 'one_punch',
            name: 'Nhất Quyền / Một Đấm',
            desc: '"Chỉ cần một đấm." HP:6 | Dame:2.5 | Đạn:1 (nạp 2.7s; mỗi viên đạn cộng thêm -> +20% tốc nạp & +15% st) | Tốc: 3.6. THÚ VỊ: nhận sát thương (tính st gốc) -> +16% Thú Vị mỗi 1 dame; Thú Vị tăng tốc chạy (tối đa +35%) & giảm st nhận (tối đa 20%). 6s không bị đánh -> tiêu Thú Vị hồi máu (10% = +1 HP). Nhấp: ĐẤM THƯỜNG - gồng quyền 0.53s, vạch cảnh báo đỏ đậm + dấu "!" khoá trục X lúc nhấp (né được!) rồi phóng cột áp lực dọc sân: tâm 0.8 st, đẩy lùi & phá 1 lớp Khiên; rìa 0.28 st; xoá đạn thường trên đường quyền, x3 st lên Tường/Vật triệu hồi. Giữ 1.25s khi Thú Vị >= 65% (hồi 17s): ĐẤM NGHIÊM TÚC - khi tụ giảm 50% st nhận, miễn đẩy/kéo, hiện đường cảnh báo đỏ rộng; nhả -> tiêu hết Thú Vị nhận GIÁP ẢO (tối đa 2.5, giảm dần 12s), hitscan 1.8 st xuyên MỌI tường, xoá đạn/triệu hồi/vũng trên đường. Hạ gục địch -> kết liễu CÚ ĐẤM RẼ ĐÔI BẦU TRỜI. Evo 3: Chạy Bộ Mỗi Ngày: Di chuyển liên tục 3s tăng 5% Thú Vị; đổi lại giảm 2 Max HP. Evo 4: Né Bình Thường: Bước ngang né 0.25s, +10% Thú Vị (CD 6s). +1 Nộ/1% Thú Vị tăng. ĐẤM NGHIÊM TÚC: CHẾT ĐI cần Thú Vị 100%, cảnh báo 0.8s rồi tia rộng 1/3 sân xuyên tường; kết liễu ≤50%, còn lại 3 dame.',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 30, h: 30 },
            stats: { hp: 6, dmg: 2.5, ammo: 1, speedMult: 1.0286 }
        },
        {
            id: 'boomerang',
            name: 'Boomerang',
            desc: '"Ném đi... và luôn quay về!" HP:4.5 | Dame:1.0 | Đạn: 2 Boomerang độc lập | Tốc: 3.9. Nhấp: ném chiếc đang chọn; giữ 0.4s: đổi chiếc. TRỌNG LUÂN (Thẳng): bay dọc theo trục x cố định gây 0.75x mọi thứ xuyên qua, tới làn địch dừng lại phóng to (r=46) xoay 2s (0.18x mỗi 0.2s, làm chậm nhẹ), rồi bay ngược về cùng trục x gây 0.75x (vạch chỉ đường xanh lá). BẮT được khi nó về -> hồi 0.5s + HỨNG KHỞI 3s (+20% tốc chạy & dame cả 2 chiếc); để lọt qua lưng -> rơi mất, hồi 8s. NGUYỆT LUÂN (Vòng Cung): bay theo quỹ đạo ELIP cố định (hiện vạch nét đứt) — 2 đỉnh là chỗ bạn ném và mép xa làn địch, phình ra 1 cánh (ưu tiên phía địch / hướng đang chạy); nửa đi 0.9x, nửa về 0.6x, ~1.5s một vòng. Đứng ở đỉnh ném khi nó về -> BẮT, về tay ngay; bỏ đi chỗ khác -> TRƯỢT, hồi 2s. Hạ gục địch -> kết liễu KHÔNG LỐI THOÁT.',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 1.0, ammo: 2, speedMult: 1.1143 }
        },
        {
            id: 'arachnid',
            name: 'Nhện Độc',
            desc: '"Hóa kén... rồi kết liễu!" HP:5.5 | Dame:1.1 | Đạn:3 | Tốc: 3.8. Nhấp: ĐẠN TƠ ĐỘC 1.1 st -> để lại VÙNG TƠ NHỆN 4s (chậm 30%) dưới chân địch & +1 tầng TƠ QUẤN (6s). Đạn chạm biên / vật cản cũng tạo Vùng Tơ (tối đa 3 vùng); Nhện đứng trên tơ +25% tốc chạy. Đủ 4 tầng -> HÓA KÉN 1.75s: choáng hoàn toàn (không đi, không bắn, không kỹ năng) & Lộ Điểm Yếu +25% st nhận (Juggernaut vẫn bị bọc kén nhưng miễn choáng). Giữ 0.5s (hồi 9s): CÚ VỒ ĐOẠT MỆNH - lao thẳng lên cắn 1.5 st, +2 tầng Tơ, hồi 0.5 HP rồi bật về làn. Khi địch trong Kén: khoá mục tiêu 100% (bất tử khi lao), xé kén 2.5x dame + 15% máu đã mất, hút 1.25 HP, hoàn 50% hồi chiêu; máu địch < 15% Max HP -> XỬ TỬ (xuyên Khiên). Hạ gục địch -> kết liễu HÓA KÉN KẾT LIỄU.',
            type: 'body', role: ['Đối Đầu', 'Kiểm Soát'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 1.1, ammo: 3, speedMult: 1.0857 }
        },
        {
            id: 'psychokinesis',
            name: 'Siêu Năng',
            desc: '"Tất cả... dừng lại cho ta!" HP:4 | Dame:0.85 | Đạn:6 (nạp 1.2s/viên) | Tốc: 3.65. Nhấp: ĐẠN NIỆM LỰC trôi lệch sang bên, lơ lửng giảm tốc 0.45s rồi vút đi (tốc 12); xả liên tiếp được nhiều viên. Giữ 1s (hồi 11s): VÙNG NIỆM LỰC r=135 theo xe tối đa 5s (xe -20% tốc): MỌI đạn đạo của địch (đạn thường/lớn, tên lửa, pháo cối, bom, phi kiếm, cầu lửa/băng, mìn bay, kim, boomerang, liềm xích... cả đạn Xe Tấn Công & chùm đạn Thùng Đạn) lọt vào bị thắng phanh, dừng lơ lửng lệch nhịp, hoá xanh lơ & thuộc về bạn (giữ NGUYÊN BẢN viên đạn: loại, kích thước, hình dạng, hiệu ứng nổ/băng/axit/xuyên/tự tìm...; thực thể bay như boomerang, liềm xích, cánh hoa, huyết cầu, sao được ném trả đúng hình & hiệu ứng trúng đích; tối đa 15 viên). Không chặn: hitscan / tia lazer (mở ở Evo 2). PHẢN CHẤN: địch lao cận chiến mặt đất (Xe TANK, lướt chém, lao húc...) chạm vùng -> bị chặn tại rìa, hất về làn cũ, nhận 1.0 st & Choáng 1.25s (Juggernaut không bị choáng; đòn bổ từ trên trời như Thiên của Hoa Ảnh bỏ qua). Trong vùng: nhấp (hoặc hết giờ) -> PHẢN HỒI NGƯỢC QUỸ ĐẠO +30% tốc; giữ 1s -> KHOÁ TÂM TẤT SÁT: hiện đường ngắm rồi hội tụ về địch (homing nhẹ), hồi chiêu +2s. Hạ gục địch -> kết liễu TÂM NIỆM NGHIỀN NÁT.',
            type: 'body', role: ['Kiểm Soát'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.0, dmg: 0.85, ammo: 6, speedMult: 1.0429 }
        },
        {
            id: 'tailor',
            name: 'Thợ May',
            desc: '"Kim chỉ là vũ khí sao?" HP:4 | Dame:0.8 | Đạn:4 Kim Khâu | Tốc: 3.7. Nhấp: KIM KHÂU bay nhanh -> chạm biên / vật cản / trúng đích cắm thành CỌC CHỈ 8s (tối đa 3, bắn cây thứ 4 cọc cũ nhất mất). ĐƯỜNG CHỈ CĂNG nối Thợ May với các cọc & các cọc với nhau: địch chạm chỉ bị Làm Chậm 35% & 0.25 st/s. Trúng trực tiếp -> MŨI KHÂU 5s nối địch vào cọc gần nhất (chạy xa quá 180px bị giật ngược lại). Giữ 0.6s (hồi 7s): RÚT CHỈ XIẾT CHẶT - mọi cọc phóng về Thợ May cắt xuyên mọi thứ (0.6 st mỗi cây); địch đang Mũi Khâu / chạm chỉ -> KHÂU CHÉO: kéo về tâm các cọc, 1.2 st & Trói Chân 1.25s (Juggernaut miễn kéo/trói/chậm). BÚP BÊ KÉP (bị phá -> hồi sinh 14s): BÚP BÊ TRẮNG HỘ MỆNH trên nửa sân mình (HP = 50% Max HP) gánh thay mọi st từ địch nhưng nhận x2.0; mọi hồi máu của kỹ năng vào Búp Bê trước (tràn -> 50% cho xe); bắn Kim vào Búp Bê -> TRẠM CHỈ nối vào mạng chỉ, mỗi lần mạng chỉ / kim gây st lên địch hồi Búp Bê +0.35 (tối đa 1 lần / 0.75s). BÚP BÊ ĐEN NGUYỀN RỦA trôi chậm trước làn địch (HP 3, đạn địch phá được): Kim trúng -> choáng địch 0.75s (hồi 3.5s, Juggernaut miễn) & cắm Cọc tại đó; sợi chỉ xuyên qua Búp Bê Đen -> st chỉ & Rút Chỉ +40%. Hạ gục địch -> kết liễu ĐƯỜNG KIM MŨI CHỈ.',
            type: 'body', role: ['Kiểm Soát'],
            size: { w: 26, h: 26 },
            stats: { hp: 4.0, dmg: 0.8, ammo: 4, speedMult: 1.0571 }
        },
        {
            id: 'jack_6_lo',
            name: 'Jack - 6 Lỗ',
            desc: '"MỘT VÁN NỮA, CƯỢC ĐI CƯỢC ĐI NÀO HAAHAHA!" HP:4.5 | Dame:1.0 | Đạn:6 (đạn đặc biệt) | Tốc: 3.6. NỘI TẠI CỜ BẠC: Reroll shop đầu tiên mỗi hiệp miễn phí, +1 ô lựa chọn shop & G.E.A.R. CHỈ SỐ BẤT ĐỊNH: đầu hiệp HP/Dame/Tốc random ±30% (tổng cân bằng). TUNG XU mỗi 3s: NGỬA -> LUCK 12s (xóa Nợ, +20% tốc, -15% st nhận, 20% né, Chí Mạng 50%, nạp đạn tốt hơn); ÚP -> +1 NỢ (-4% tốc tối đa -40%, +5% st nhận, nạp đạn xịt hơn). Đạn The Hand bay THẲNG (chỉ lệch rất nhỏ), 25% Chí Mạng x2. Nhấp: THE HAND - ổ 6 viên, mỗi nhấp xả loạt 1–2 viên; mỗi lần nạp (2.2s) random 6 viên từ 12 loại (hiện trên ổ đạn cạnh xe; đạn xịt / phản chủ ra nhiều hơn): 🌟 Hoàng Kim 1.35 cực nhanh, phá 1 Khiên | 🔥 Bộc Phá 1.05 nổ rộng, hất trượt ngang 60px | ⚡ Xuyên Phá 0.95 tốc x2, xuyên vật cản | ❄️ Băng Hàn 0.7, chậm 45% 2s | 🧪 Độc Rỉa 0.6 + độc 0.3 HP/s 3s, -40% hồi máu | 💫 Điện Giật 0.6, Choáng 0.6s & ngắt tụ lực | 💚 Huyết Tệ 0.7, trúng hồi +0.3 HP | 🛡️ Hưng Phấn 0.6, khai hỏa nhận +0.4 Giáp Trắng & +35% tốc 2s | 💨 Khói Mù 0.3, Mù HUD địch 1.2s | 🤡 Nhựa Đồ Chơi 0.2 bay lờ đờ | 💥 Nổ Ngược Nòng: nổ tại nòng, Jack -0.6 HP & khựng 0.25s | 💀 Nguyền Phản Phệ 0.3, Jack chậm 35% & +20% st nhận 2s. Juggernaut miễn khống chế. Giữ 1s: THE BOY - Cò Quay Nga, không thể cất súng, mỗi nhấp bóp 1 lỗ (0.75s/lần); trúng viên thật -> LỤC LIÊN PHÁT: loạt 6 viên xòe quạt, MỌI viên tự ngắm bám theo địch (thôi bẻ lái khi còn ~50px): Phát 1 6 x0.5 (tổng x3) nổ vàng, viên đầu phá 1 Khiên | Phát 2–3 6 x0.34 (tổng x2) nổ, chậm 30% 1.5s | Phát 4–5 6 x0.24 (tổng x1.45) "Nah, chán!" | trống "CẠCH!" | Phát 6 nổ ngược: Choáng 1.6s, tự nhận 2.8 st (bỏ qua khiên), +1 Nợ. Hồi 2s (nổ ngược: 8s). Hạ gục bằng The BOY -> kết liễu JACKPOT 777!',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 1.0, ammo: 6, speedMult: 1.0286 }
        },
        {
            id: 'kusarigama',
            name: 'Kusarigama',
            desc: '"Nếm máu... có vị gì nhỉ?" HP:3 | Dame:0.25 (Tích Lũy x1 -> x3) | Đạn: — (Xích Liêm) | Tốc: 4.5. HÚT MÁU 35% mọi st gây ra; MÁU THẤP (<= 1.0 HP hoặc <= 20%): hút máu còn đắp thêm GIÁP TRẮNG bằng 100% lượng hút; mọi đòn trúng gây CHẢY MÁU 0.2 HP/s trong 3s (cũng hút máu). TÍCH LŨY SÁT Ý: không ra đòn +2 tầng/s (tối đa 5) -> dame x1.0 -> x3.0, ra đòn về 0. Giữ 0.5s: đổi Phong Cách; nhấp: ra đòn. ⚔ TRẢM (hồi 0.6s): ném liềm xuyên tới biên (không st) rồi giật về chém 1.0x; địch đang Chảy Máu -> x2, kéo giật & hút máu x2. ⛓ KHÓA (hồi 1.2s): tạ xích tạo LỐC MÁU r 55->110 tối đa 3s, chậm 35%, 0.5x mỗi 0.25s; nhấp lại thu xích nổ 1.0x. 🌀 LINH (hồi 2.5s): lướt lên (vẫn ăn đạn), chạm địch / vật cản / hết tầm -> Vòng Cảnh Báo 1s r 75->140 rồi xoay 360°: hút mạnh, Choáng 1s, tổng 4.0x, bật về làn (lướt hụt / vòng trống 0.75s -> về làn ngay). CUỒNG HUYẾT (máu chạm 1.0, 1 lần / hiệp): chặn ở 1 HP, giải khống chế, Bất Tử 3s; máu khoá, mọi hút máu / hồi máu -> GIÁP TRẮNG x2.75 (chỉ tụt 0.3/s khi 2s liền không nhận thêm Giáp Trắng & không bị đánh); Tích Lũy nhanh x2, +15% tốc, chiêu cường hoá (Trảm lượt đi 50% st & luôn x2 + vệt máu; Lốc to hơn đuổi theo & hút vào; Linh giảm 50% st khi lướt, cảnh báo 0.5s, +0.5 Giáp Trắng). Juggernaut miễn kéo/choáng/chậm. Hạ gục địch -> kết liễu HUYẾT LIÊM ĐOẠT MỆNH.',
            type: 'body', role: ['Đối Đầu', 'Sinh Tồn'],
            size: { w: 26, h: 26 },
            stats: { hp: 3.0, dmg: 0.25, ammo: 0, speedMult: 1.2857 }
        },
        {
            id: 'the_clock',
            name: 'The Clock',
            desc: '"Tích tắc... Đủ 20 nhịp kim gõ, thời gian sống của ngươi chính thức khép lại!" HP:5 | Dame:0.4 (Time Zone: 0.8) | Đạn:4 | Tốc: 3.8. Nhấp: bắn Kim Giây. ĐẾM NGƯỢC: mỗi phát trúng +1 nhịp trên địch (1 -> 20, giữ cả hiệp): cứ mỗi 3 nhịp CHOÁNG 1s; 9 nhịp mở DƯ CHẤN (mỗi lần Time Zone kết thúc địch khựng 0.45s); 20 nhịp -> KẾT LIỄU TỨC THÌ (xuyên máu, giáp, khiên). Giữ 0.33s (hồi 14s): TIME ZONE 5s toàn sân — địch, vật triệu hồi & đạn địch ngưng đọng, cả thế giới cũng dừng (bo, hòm, xe tiền, xe tiếp tế, chướng ngại; trừ đặc trưng map: Bo Thần Tốc, Giờ Cao Điểm, Thả Hàng, Pháo Kích...); bạn di chuyển & bắn tự do nhưng nạp đạn chậm 50%, đạn bắn ra hóa KIM GIỜ CƯỜNG HÓA (0.8 dame, xuyên vật cản, chậm 35% 1.5s) treo lơ lửng, hết giờ (hoặc giữ 0.3s tắt sớm) đồng loạt phóng đi & tự CHỤM về địch, trúng gõ 2 nhịp; khi Time Zone kết thúc địch luôn khựng 0.2s (TRỄ THỜI GIAN). KIM NGHỊCH CHUYỂN: khi Time Zone kết thúc, tối đa 6 viên đạn thường của địch đang lao về phía bạn (được đánh dấu tím) bị đảo chiều thành Kim Giờ bắn ngược về địch (dame Kim Giờ, tính nhịp Đếm Ngược). Ngoại lệ: Chrono vẫn bắn nhưng không di chuyển, Neo di chuyển nhưng không bắn; Paradox vừa Tua Ngược hoạt động bình thường. Hạ gục -> ĐỒNG HỒ ĐIỂM 12 GIỜ.',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 5, dmg: 0.4, ammo: 4, speedMult: 1.0857 }
        },
        {
            id: 'coc',
            name: 'The Change or Chance — COC',
            desc: '"Vận mệnh trong tay ta nắm!" HP:4.5 | Dame: theo vũ khí | Đạn: theo vũ khí | Tốc: 3.5 (± vũ khí). NỘI TẠI CỜ BẠC: Reroll shop đầu tiên mỗi hiệp miễn phí, +1 ô lựa chọn shop & G.E.A.R. XÚC XẮC VẬN MỆNH: đầu hiệp & mỗi 12s lăn ra 1 trong 6 vũ khí (không trùng mặt vừa dùng): ⚀ SÚNG LỤC 2.0 | 10 viên | tốc 4.5 - bắn chuẩn, sau mỗi phát lướt nhẹ, nạp 1.2s. ⚁ TIỂU LIÊN 0.5 | 20 viên | tốc 4.0 - giữ liên thanh; hết băng: trúng > 10 viên -> hồi đầy ngay, không thì phạt nạp 6s. ⚂ ĐẠI PHÁO 2.0 | 2 viên | tốc 3.0 - đạn nổ lan, x3 st lên vật không phải Body, nạp 1.8s. ⚃ ĐOẢN ĐAO 1.0 | vô hạn (0.6s) | tốc 5.5 - nhấp lao thẳng sang phía địch tới khi chạm vật thể (thùng, xe tiền, triệu hồi, chướng ngại) -> chém vòng tại chỗ (chém vỡ đạn thường & vật thể) rồi bật về; qua vạch giữa sân mà không chạm gì -> ẢNH ĐAO: biến mất, vạch đỏ cảnh báo 0.25s sau lưng địch rồi lao ngược xuyên làn địch về làn mình (trúng địch 1.0). 35% Chí Mạng x3. Bị Sa Lầy không lao được. ⚄ BÚP BÊ SONG SINH | tốc 3.75 - nhấp ra lệnh: L (hồi 5s) cảnh báo 0.5s rồi bắn tia lazer xuyên 2.0; R (hồi 1s) loạt 3 viên 0.5. ⚅ SÚNG VÀNG 5.0 | 1 viên | tốc 3.5 - đạn vàng homing nhẹ, nạp 2.5s. Hạ gục địch -> kết liễu ĐỊNH MỆNH AN BÀI.',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 1.0, ammo: 10, speedMult: 1.0 }
        },
        {
            id: 'prism',
            name: 'Phản Chiếu',
            desc: '"Lazer sao? Hay là đạn xuyên thủng? Nếu không chuẩn xác... ngươi sẽ phải trả giá bằng máu của chính mình!" HP:4.5 | Dame:1.0 | Đạn:5 | Tốc: 3.6. Nhấp: Tia Khúc Xạ bay cực nhanh, nảy tường 1 lần. KÍNH LẤP LÁNH: mọi Khiên hóa Khiên Kính — bị đánh trúng thì bật Kính 1.2s phản mọi đòn (40% dame, bị phạt 0.5 HP mỗi đợt) rồi vỡ. PHẢN NGUYÊN BẢN: đạn chạm Kính bị trả lại CHÍNH viên đạn đó (giữ loại, hình, hiệu ứng nổ/băng/axit/xuyên/tự tìm...) bay ngược về kẻ bắn; hitscan / cận chiến / vụ nổ -> bắn trả 1 tia hitscan dọc cột (không khoá di chuyển). Mỗi viên chỉ bị phản tối đa 3 lần. Giữ 0.4s (hồi 9s): MỞ KÍNH 1.5s (dùng trước mọi khiên khác); 0.25s đầu = CỬA SỔ VÀNG: miễn sát thương, phản 100% + đạn phản tăng tốc. Lazer Xuyên Phá: chỉ phản ngược được trong 0.125s đầu, ngoài ra bị khúc xạ lệch & mất 2.0 HP. Hạ gục -> VẠN KÍNH QUY QUANG. Evo 3: Khúc Xạ Kép: Tia Khúc Xạ nảy thêm một lần; lần nảy đầu tách đôi (mỗi tia 50% dame). Evo 4: Lăng Kính Tức Thì: Bật Cửa Sổ Vàng 0.35s, không tiêu CD Mở Kính (CD Skill 10s). +10 Nộ/đòn phản, +20/phản vàng. VẠN KÍNH QUY QUANG: 4s phản x1.5, cuối chiêu hội tụ tia cảnh báo 0.4s; kết liễu ≤25%.',
            type: 'body', role: ['Sinh Tồn', 'Kiểm Soát'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 1.0, ammo: 5, speedMult: 1.0286 }
        },
        {
            id: 'the_adapter',
            name: 'The Adapter',
            desc: '"Ngươi càng ra đòn, ta càng bất bại. Đánh càng lâu... tử huyệt của ngươi càng phơi bày!" HP:5.5 | Dame:1.0 (tăng dần) | Đạn:4 | Tốc:3.6. THÍCH ỨNG VAI TRÒ (đầu hiệp, theo vai trò chính của địch): Đối Đầu +0.5 Max HP & đạn đẩy lùi ngang; Kiểm Soát đạn x2.5 lên vật triệu hồi/tường & -35% Làm Chậm nhận vào; Cơ Động +0.3 tốc & đạn nhanh hơn 30%; Sinh Tồn địch -35% hồi máu & +0.3 dame vào Giáp Trắng. VÒNG XOAY THÍCH ỨNG (tối đa 6 nấc): +1 nấc mỗi 3.5s hoặc mỗi 1.0 sát thương nhận vào; mỗi nấc -6% sát thương nhận, +0.12 dame, +5% tốc chạy & tốc nạp. Lên nấc khi đang bị Đốt/Chảy Máu -> xoá hiệu ứng; khi đang ăn đạn liên thanh -> +0.3 Giáp Trắng. PHÂN TÍCH TỬ HUYỆT: địch bắn đủ 4 lần hoặc bạn bắn trúng 2 lần -> +1 tầng Lộ Điểm Yếu (tối đa 5): địch nhận +7% sát thương từ bạn, đạn địch chậm 4% & nạp đạn chậm 4% mỗi tầng. Giữ 0.4s (hồi 7.5s) ÉP XUNG BẮT BÀI: +1 nấc, hồi 0.3 HP, lướt ngang né đạn & bắn Đạn Khai Thác Tử Huyệt (1.1 + 0.2/tầng dame, Làm Chậm 30% 1.5s). Hạ gục -> PHÂN TÍCH HOÀN TẤT: 100% LỖI.',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 1.0, ammo: 4, speedMult: 1.0286 }
        },
        {
            id: 'tinh',
            name: 'Tỉnh',
            desc: '"Ngươi đang cố chạy sao?" HP:5.5 | Dame:1.1 | Đạn:4 | Tốc:3.4. KHÓ CHỊU (0-10): địch Lướt/Lao/Dịch Chuyển -> +2; địch đi > 160px trong 1.2s -> +1. Mỗi hành động gây khó chịu đóng +1 tầng NGƯNG lên địch (5s, -20% tốc mỗi tầng); đủ 3 tầng: CHOÁNG CỨNG 3s + 0.8 sát thương chuẩn (miễn tích lại 1.5s sau khi tỉnh). ĐẠN CẤM CHẾ: khi Khó Chịu >= 5, phát bắn kế tiếp tự tiêu 5 điểm (hoặc giữ 0.4s để nạp sẵn, nhả để bắn): to x1.5, nhanh x2, x1.6 dame, xuyên vật cản; trúng/chạm biên sân địch mở VÙNG CẤM CHẾ r125 trong 4s — địch bên trong bị nhốt, không thể bước hay lướt ra (trừ Juggernaut). Hạ gục -> NGƯNG ĐỌNG VĨNH HẰNG.',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 1.1, ammo: 4, speedMult: 0.9714 }
        },
        {
            id: 'wind',
            name: 'Wind',
            desc: '"Cơn gió mỏng manh... chạm vào là tan biến, ngưng đọng là cuồng phong!" HP:4.5 | Dame:1.1 | Đạn:6 | Tốc: 4.4. GIÓ NHẸ: ngừng bắn 0.3s thì NGƯNG PHONG tích +50% dame/giây (tối đa x2.5, đạn gió to, bay nhanh, đẩy lùi); bắn liên tục (cách nhau <1.33s) tích LIÊN PHONG tối đa 6 tầng (+15% tốc bắn & +12% tốc nạp mỗi tầng). Giữ 0.3s (hồi 5.5s): HÓA GIÓ tối đa 4s — bất tử, đạn bay xuyên qua, +35%→55% tốc chạy, nạp đạn & tích Ngưng Phong x2; PHẢI di chuyển liên tục (đứng yên 0.3s, bắn hoặc hết giờ là hiện hình). VỆT GIÓ CẮT: lướt trong Hóa Gió để lại vệt nút gió (1.5s) trên làn; địch bước vào cột của nút -> nút bung LƯỠI GIÓ xuyên thấu 0.8x dame lao thẳng tới địch (lướt qua lại dưới địch để rạch liên hoàn). Hiện hình: CUỒNG PHONG TỐC XẠ +50% tốc bắn 2.5s, phát đầu giữ nguyên Ngưng Phong.',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 24, h: 24 },
            stats: { hp: 4.5, dmg: 1.1, ammo: 6, speedMult: 1.2571 }
        },
        {
            id: 'diep_thanh_phong',
            name: 'Diệp Thanh Phong',
            desc: '"Cơn gió nhẹ thoảng qua... nhưng đủ sức cuốn phăng vạn vật!" (Collab) HP:3.6 | Dame:0.9 | Đạn: 100 Gió (hồi 7/s) | Tốc: 3.9. KHÍ ÁP 0-100 (khởi đầu 50): THUẬN PHONG (0-33) +20% tốc, +35% hồi Gió, đòn trúng hoàn 35% Gió | BÃO HÒA (34-66) -25% Gió tiêu hao, +8% dame, +10% tốc, Khí Áp nhạy x1.5, LOẠN PHONG mỗi 12s gạt đạn & +1 Khiên Gió | NGHỊCH PHONG (67-100) +18% dame; ở đủ 8s (hoặc chạm 100: ngay 4s) TOÀN PHONG: địch -20% tốc, +15% st nhận, trúng đòn bị GIÓ CẮT 0.18 HP/s 2.5s. KHIÊN GIÓ: khiên xanh vỡ -> lốc xung kích 110px (Bão Hòa 165px) xoá đạn thường, đẩy lùi, +25% tốc 1.5s. Nhấp: chiêu theo Thế Quạt; giữ 0.3s rồi nhả: đổi Thế (Thuận <-> Nghịch Vũ); giữ tới 0.7s (hồi 9s): ĐỔI KHÍ ÁP sang vùng kế tiếp, +20 Gió. THUẬN PHONG VŨ (-10 Khí Áp, Chuỗi 3 Nhịp): Lốc Xoáy 0.6 (+20% tốc) / Nhịp 3 Đại Cuồng Phong nuốt đạn địch lớn dần, nổ Bão Lớn 2.5s | Khai Phong lưỡi gió 0.8 + lướt / Nhịp 3 Tam Liên Phong Nhận | Phong Vũ lướt thẳng sang phía địch tới khi chạm vật thể / thân địch / rìa làn địch, Vòng Cảnh Báo 1.4s rồi xoay quạt 0.95 (vật thể văng về phía địch nổ 1.0; địch bị đẩy lùi + chậm 40%, có Vòng Cảnh Báo / vùng gió gần -> bị quạt vào vòng, rơi vào thêm 0.6) / Nhịp 3 BÃO QUẠT TUYỆT VŨ hóa lốc phản đạn lao tới, Múa Quạt 2.5s bất tử (hút nhẹ, 0.22/0.4s) rồi nhát chém 1.2 (nhấp Bắn lần nữa để kết thúc sớm). Bản thể Phong Vũ / Bão Quạt / cú đáp Cửu Thiên mà HỤT (0.75s không có địch trong tầm) -> về làn ngay. NGHỊCH PHONG VŨ (+20 Khí Áp, nhấp mở nuôi / nhấp lại phóng): Phong Tụ Cầu (10 + 8/s, 4s) xuyên vật cản 0.8-1.9, nổ Vùng Cuồng Phong chậm 45% | Nuôi Lốc Hộ Thể (12 + 6/s, 5s) Giáp Gió -15% st & +20% tốc, lốc ngoằn ngoèo hất tung choáng 1.1-2.2s, 1.1-2.0 dame | CỬU THIÊN PHONG VŨ (15 + 10/s, 5s): bay lên trời (bất tử) lái Vòng Cảnh Báo; nhấp đáp (vòng KHÓA đỏ 0.67s rồi mới giáng): <2s quét 1.05, 2-4s múa quạt 2s, >4s THIÊN PHONG BÃO VŨ 6s hút, giây thứ 3 bản thể về nhà để Ảo Ảnh Gió múa tiếp; giữ 0.35s trên không: để lại Vòng Cảnh Báo tự nuôi 4s (Ảo Ảnh tự đáp 65%) & dịch chuyển về nhà. HỢP PHONG (Collab — phối 2 Thế để đạt sức mạnh tối đa): ra chiêu Thế này rồi chiêu Thế kia trong 2.5s -> +1 tầng (tối đa 3): +7% dame & +10% hoàn Gió mỗi tầng; đủ 3 tầng -> chiêu kế tiếp HỢP PHONG BỘC PHÁT (+20% dame, Vòng Phong Vũ to hơn). Lặp 1 Thế >= 3 lần liền -> LẶP THẾ: mất 1 tầng, -15% dame mỗi lần lặp (sàn 70%). Nhịp 3 Thuận Phong Vũ chạm Phong Tụ Cầu / Lốc Nuôi / Vòng Cảnh Báo đang hoạt động -> CỘNG HƯỞNG PHONG BẠO (x1.25 bán kính + hút). Hạ gục -> PHONG THẦN TUYỆT TỨC. GIÓ LOÃNG: mọi VÙNG GIÓ (Phong Tụ Cầu nổ ra, Bão Lốc, Múa Quạt, Thiên Phong Bão Vũ, Ảo Ảnh Gió) chỉ gây 55% sát thương; mỗi vùng gió khác của mình đang tồn tại / vừa tạo liên tiếp (giảm dần sau 2s) −20% nữa, tối thiểu còn 40% (đòn Quét Quạt & chiêu khác giữ nguyên).',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động'],
            size: { w: 26, h: 26 },
            stats: { hp: 3.6, dmg: 0.9, ammo: 100, speedMult: 1.1143 }
        },
        {
            id: 'railgun',
            name: 'Railgun',
            desc: '"Only my railgun - Đùa Thôi" HP:4.5 | Dame:0.9 → 2.4 (theo thời gian nạp) | Đạn:4 (nạp 0.9s/viên) | Tốc: 3.6. TỪ TRƯỜNG: nhấp lần 1 (tốn 1 đạn) tạo QUẢ CẦU NĂNG LƯỢNG lơ lửng trước mũi xe, bám theo xe & tự nạp: 1s SƠ CẤP 1.4 st +35% tốc, XUYÊN VẬT THỂ | 2s TRUNG CẤP 1.9 st +70% tốc, XUYÊN GIÁP & KHIÊN | 3s LÕI LAZER 2.4 st. Nhấp lần 2 phóng thẳng; cầu Lazer khoá cột, cảnh báo 0.35s (xe đứng yên) rồi chiếu xuyên toàn sân. Giữ 0.5s (hồi 15s): VÙNG ĐIỆN TÍCH trước mặt 5s — đạn đạo địch lọt vào hoá Cầu Năng Lượng của bạn; hitscan / lazer địch bị chặn ở rìa vùng, kết tinh 1 cầu (vùng -1s / 1 st, về 0 thì đỡ trọn rồi vỡ). FULL EVO: bắt được MỌI đạn (kể cả siêu đạn, Fuga, chém Sukuna, Tím/Lam Gojo, Hư Ảnh Bão, quyền phong Nhất Quyền) và phóng trả CHÍNH viên đạn đó giữ nguyên hình & hiệu ứng (st x1.0 -> x2.0 theo mức nạp). Trong vùng: nhấp thả cầu (phát đầu giữa mặt, sau đó ngẫu nhiên); giữ 0.5s (hoặc hết giờ) đóng vùng & PHÓNG ĐỒNG LOẠT theo cột (Lazer cảnh báo 0.4s); giữ 1.0s KHOÁ MỤC TIÊU: 3 cầu nạp lâu nhất tự ngắm bắn lần lượt cách 0.25s (mỗi viên chiếu hồng tâm 0.25s), vùng vẫn giữ. Hạ gục địch -> kết liễu LEVEL 5: RAILGUN.',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 28, h: 28 },
            stats: { hp: 4.5, dmg: 0.9, ammo: 4, speedMult: 1.0286 }
        },
        {
            id: 'skinwalker',
            name: 'Skinwalker',
            desc: '"Lớp da này... vừa vặn đấy!" HP:5 | Dame:1.1 | Đạn:4 | Tốc:3.7 (đổi theo Hình Thái). Thuần nhấp bắn. SĂN MỒI THÍCH ỨNG: đầu hiệp đánh hơi Vai Trò Chính của địch và biến hình. 🩸 PHÁ GIÁP THỂ (gặp Đối Đầu; 30×30, 6 HP, tốc 3.8): gai xương 1.1 + 5% Máu tối đa địch, phá đạn thường bay ngược chiều; địch đứng đối diện (X±35px) -25% tốc bắn/nạp; địch trong 160px: -30% st nhận & phản 0.8 + chậm 35%. 👁 HƯ KHÔNG THỂ (gặp Kiểm Soát; 26×26, tốc 4.1, 5 đạn): tia cực nhanh xuyên tường/vật cản, x4 dame lên vật triệu hồi/công trình; kháng 50% Làm Chậm, miễn st Vũng mặt đất; phá vật triệu hồi +0.125 HP & +1 đạn. 🕸 TRÓC ẢNH THỂ (gặp Cơ Động; 26×26, tốc 4.4, 2 đạn): 2 nanh móc 0.55 lơ lửng 2s, địch di chuyển là khóa & bẻ lái bám theo tối đa 0.75s (đứng yên thì bay thẳng; địch Lướt/Dịch chuyển -> nanh mất dấu); Bắt Tốc +0.15 tốc/s khi địch nhanh hơn; trúng: Tê Liệt 2s (-20% tốc), địch Lướt/Dịch chuyển khi dính -> RÁCH CƠ 0.7 st chuẩn + Khóa Chân 0.5s. ☣ ĐỘC THỰC THỂ (gặp Sinh Tồn; 28×28, 5.5 HP, dame 1.2): dịch nhầy nổ, Hoại Tử 3s (0.25 + 1% Máu tối đa/s); Trọng Thương -60% hồi máu/Giáp Trắng, hấp thụ 25% lượng địch hồi; đạn vỡ Khiên xuyên thêm 1.0; địch vỡ 3 Khiên -> +1 Khiên. Hạ gục -> THÔN PHỆ ĐỒNG HÓA.',
            type: 'body', role: ['Đối Đầu'],
            size: { w: 28, h: 28 },
            stats: { hp: 5.0, dmg: 1.1, ammo: 4, speedMult: 1.0571 }
        },
        {
            id: 'idol',
            name: 'Idol',
            desc: '"Ánh đèn sân khấu đã bật... Đêm nay, mọi ánh nhìn đều thuộc về ta!" HP:4 | Dame:0.9 | Đạn: 100 Náo Nhiệt (+6/s, +12 khi trúng) | Tốc:3.9. NHẤP: kỹ năng Phong Cách (đang CD -> Đạn Sóng Âm 0.6). GIỮ 0.5s NHẢ: đổi Phong Cách 1 VŨ ĐẠO (20, lướt lên trước nổ 2 VÙNG: vòng trong 1.0 st + đẩy, chậm 35%, choáng 0.5s; vòng ngoài rộng gấp 1.8 không sát thương, QUYẾN RŨ 0.25s; rồi bật về) -> 2 TÂM ĐIỂM (40, hồi 7s, Spotlight cảnh báo 0.7s rồi Lazer xuyên vật cản 1.5 (Evo 2: 1.9); ngay khi bắn phóng Sóng Tâm Điểm tới địch TRƯỚC khi Lazer nổ: QUYẾN RŨ 0.25s -> Lazer trúng sẽ PHÁ MÊ) -> 3 QUYẾN RŨ (30, Trái Tim 1.0 bay nhanh, AIM NHẸ về phía địch, kèm Sóng Mê mỏng & rộng bay nhanh trước: chạm địch QUYẾN RŨ 0.5s; Tim trúng: MÊ HOẶC 1.75s (đang mở Sân Khấu Ballad 2.5s) — địch không bắn được & tự chạy thẳng hàng với Idol; PHÁ MÊ: đòn đầu tiên trúng địch đang Mê Hoặc làm nó tỉnh lại nhưng đòn đó ×1.25 (Tim trong Sân Khấu Rock ×1.5, Evo 2 / Full ×2) thành SÁT THƯƠNG CHUẨN xuyên giáp & khiên (Mê Hoặc hết tự nhiên -> DƯ ÂM 0.75s: đòn đầu tiên vẫn Phá Mê); KHÔNG trúng trực diện -> Tim NỔ khi bay ngang hàng địch/chạm tường: 0.6 st + CHOÁNG 0.75s trong bán kính 80). GIỮ 1.0s: 3 Sân Khấu xoay vòng, NHẤP mở Buổi Trình Diễn 15s (CD 30s): 🔥 Rock (st +20%, Náo Nhiệt x2 khi trúng, địch Suy Yếu; CƯỜNG HOÁ: Sóng Âm 3 tia, Vũ Đạo nhảy đập to + VÒNG LỬA 2s, Lazer to + VỆT LỬA, Tim qua giữa sân tách 3 Tim nhỏ) | 💎 Pop (tốc +25%, CD -20%, đạn địch chậm 20%; CƯỜNG HOÁ: Sóng Âm nhanh/rộng, trúng -0.5s mọi CD; Vũ Đạo lướt 2 lần BẤT TỬ xuyên vật cản; Tâm Điểm +2 tia chéo từ ngoài màn hình, Idol vẫn chạy được & để lại ẢO ẢNH; Tim nảy tường mê thêm 1 lần) | 💜 Ballad (giảm st 20%, hồi máu mỗi kỹ năng, địch chậm 20%; CƯỜNG HOÁ: Sóng Âm chậm + mê 0.3s; Vũ Đạo vòng ×1.5, khống chế lâu hơn; Sóng Tâm Điểm nhanh/rộng/lâu, Lazer choáng + CÂM LẶNG 0.5s; Tim to chậm, nổ VÙNG LÃNG MẠN: chậm 40%, địch gây ít st hơn, Suy Yếu). QUYẾN RŨ 0.5s dùng chung Mê Hoặc (cùng hệ số phá mê) nhưng không ghi đè Mê Hoặc dài hơn. FAN: giữ ≥80 Náo Nhiệt 4s / kỹ năng trúng / thắng hiệp +Fan; CHỈ mất Fan khi bị đánh: mỗi 2 sát thương nhận vào -1 Fan (cộng dồn phần lẻ); THUA hiệp -25% Fan hiện có (tối thiểu 3). Cuối hiệp mỗi Fan = 2💗 mua ở CỬA HÀNG YÊU THÍCH: 16 món (Thường/Hiếm/Huyền Thoại), mỗi hiệp bày ngẫu nhiên 4 món, ĐỔI HÀNG 2💗. Evo 1/2/Full cần mốc Fan (6/12/18); Evo 3/4 KHÔNG cần Fan. Evo 3: A Concert Bùng Nổ (đổi Phong Cách -> sóng DROP; đủ 3 Phong Cách trong 4s -> ENCORE COMBO nổ 1.0 + choáng) | B Thần Tượng Hai Mặt (vòng chọn có 🌗 đổi Idol Sáng/Tối 6s, mỗi lần đổi hồi chiêu, +1 Max HP: Moonwalk lùi xả 4 dải Sóng Tối, Paparazzi chớp mù + câm lặng, Tim Tối 2.0 st không mê). Evo 4: A World Tour (Skill FAN MEETING 3 Fan đỡ đạn & ném Lightstick; Nộ MEGA CONCERT 6s mỗi phách sóng mê cả sân + Phong Cách miễn phí, kết PHÁO HOA) | B Scandal (Skill TIN ĐỒN: 5s sau nổ 50% st địch đã nhận; Nộ HỌP BÁO: Mê Hoặc 4.8s KHÔNG vỡ, mọi đòn ×1.5, kết báo SCANDAL 1.2 st + choáng, kết liễu ≤20%).',
            type: 'body', role: ['Kiểm Soát', 'Cơ Động'],
            size: { w: 26, h: 26 },
            stats: { hp: 4, dmg: 0.9, ammo: 100, speedMult: 1.1143 }
        },
        {
            id: 'dynamite',
            name: 'Dynamite',
            desc: '"Bùm! Hầm càng sâu, vàng càng sáng." HP:5 | Dame:1.5 (bom 1.8) | Đạn:1 bó TNT | Tốc:3.5. NHẤP: Ném Thẳng — nổ khi chạm xe địch / vật cản / vòng cảnh báo của bó đang nằm (1.5 dame; x3 lên mọi công trình, vật triệu hồi, thùng, xe tiền). GIỮ 0.5s THẢ: Ném Cao vòng cung trên không (không gì chặn được) rơi xuống làn địch tại vị trí X của bạn: nằm lại với vòng cảnh báo 55px, hoặc DÍNH vào xe địch nếu rơi trúng. Bó tự nổ sau 6s (1.8 dame + hất trượt ngang). Tối đa 2 bó. NỔ LAN: các bó trong 140px nối dây, 1 bó nổ kéo theo cả chuỗi — MỌI bó trúng địch đều gây sát thương nhưng giảm dần nếu trúng liên tiếp trong 0.6s (100% / 70% / 50% / 35%). ĐÀO VÀNG: phá thùng / xe tiền bằng thuốc nổ +$10; mỗi 3 lần trúng địch +1 Cục Vàng $5. Evo 3 Mìn Chôn: bó nằm lâu chui xuống đất thành mìn, xe địch chạm là nổ. Evo 4 Đào Hầm: Skill chui đất 1.2s bất tử rồi trồi lên nổ quanh xe, xoá đạn, ném bó miễn phí; đầy Nộ tung SIÊU MỎ VÀNG (hàng bó TNT nổ chuỗi trên làn địch, +$5 mỗi bó trúng, SẬP MỎ ≤20%).',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.0, dmg: 1.5, ammo: 1, speedMult: 1.0 }
        },
        {
            id: 'twin_gun',
            name: 'Hai Nòng',
            desc: '"Hai viên song song, lách đi đâu?" HP:5.5 | Dame:0.75 (×2 viên = 1.5) | Đạn:6 | Tốc:3.6. NHẤP: 2 viên bay dọc — viên trái trước rồi viên phải (phát sau đảo lại), cách nhau 24px (vừa khít thân xe). Cả 2 viên cùng 1 phát đều trúng -> phát kế +25% tốc đạn & +0.3 Dame. Evo 3 Khép Nòng (giữ 0.4s: 1 viên x2.2), Evo 4 Gọng Kìm + Tuyệt Kỹ SONG LONG.',
            type: 'body', role: ['Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 0.75, ammo: 6, speedMult: 1.0286 }
        },
        {
            id: 'mortar',
            name: 'Mortar — Pháo Cối Công Thành',
            desc: '"Đừng nhìn phía trước mặt... Hãy ngước nhìn bầu trời trên đầu ngươi kìa!" HP:5.5 | Dame:1.35 (Tâm nổ: 1.65) | Đạn:3 | Tốc:3.4. QUỸ ĐẠO VÒM TRỜI: mọi đạn cối rơi từ trên trời xuống làn địch — không bị chặn bởi Tường, Ụ súng, Búp bê, Khiên chắn, Trường Niệm Lực hay Vùng Điện Tích. HỒNG TÂM: rơi lệch tâm xe địch <= 18px -> +0.3 Dame & phá ngay 1 lớp Khiên. NHẤP: bắn 1 quả theo trục X hiện tại của bạn — Vòng Cảnh Báo đỏ 70px trên làn địch 0.85s rồi nổ 1.35 Dame & hất địch trượt ngang 50px. GIỮ 0.5s: MƯA PHÁO RẢI THẢM (hồi 10s, không tốn đạn) — 3 quả cách 0.2s vào X địch, X-85, X+85 (vòng 55px, 0.75 Dame + chậm 30% 1.5s). Evo 3 Nã Bồi: Hồng Tâm thì rơi bồi thêm 1 quả mini. Evo 4 Bắn Đón Đầu: Skill bắn quả cối vào vị trí dự đoán của địch; đầy Nộ tung CÔNG THÀNH (lưới 9 ô, 3 đợt pháo, chừa 1 ô an toàn, SẬP THÀNH ≤15%).',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 32, h: 32 },
            stats: { hp: 4.5, dmg: 1.35, ammo: 3, speedMult: 0.9714 }
        },
        { id: 'fire_cannon', name: 'Pháo Lửa', desc: '"Băng làm chậm, lửa thiêu rụi." HP:4 | Dame:1 | Đạn:5 (Thiêu đốt). Đạn trúng địch gây ĐỐT 1.5s (0.05 dame mỗi 0.5s). Mỗi phát thứ 3 là HỎA CẦU bay nhanh, để lại VÙNG LỬA trên làn địch 3s (0.1 dame mỗi 0.5s, đứng trong lửa luôn bị Đốt). Evo 1: +1 Máu, vùng lửa to, lâu & nóng hơn, cứ 2 vùng có 1 vùng ĐẠI HỎA (rất to, 5s, dame x3). Evo 2: x1.4 dame lên địch đang cháy, Đốt cộng dồn 3 tầng; Hỏa Cầu trúng địch đang cháy KÍCH NỔ các tầng (0.35 dame/tầng). Full Evo: vùng lửa gần nhau hợp nhất thành TƯỜNG LỬA; mỗi 7s HỎA NGỤC dựng lửa dưới chân địch & Đốt tối đa. Evo 3 Hoả Cầu Chủ Động (giữ 0.5s), Evo 4 Tường Lửa Phòng Thủ + Tuyệt Kỹ HOẢ NGỤC TRẬN.', type: 'body', role: ['Kiểm Soát', 'Đối Đầu'], size: { w: 30, h: 30 }, stats: { hp: 4, dmg: 1, ammo: 5 } },
        {
            id: 'batter',
            name: 'Batter — Vua Bóng Chày',
            desc: '"Home Run! Trả lại viên đạn cho ngươi này!" HP:6.0 | Dame:1.1 | Đạn:4 | Tốc:3.8. NHẤP: ném Bóng Chày; pitch thứ 4 là Bóng Lửa (x2 tốc, 1.6 dame). GIỮ 0.35s: Vung Gậy (CD 4.5s) quét cung rộng 0.45s — trúng đạn địch = HOME RUN (đập ngược x2 tốc, +0.7 dame, hồi 0.3 HP); không có đạn thì đánh ra Bóng Vàng 1.4 dame. Evo 3 Cú Vung Ngược: nhấp ngay sau cú vung để vung ngược lần 2 không tốn hồi chiêu. Evo 4 Bóng Xoáy: Skill ném curveball đuổi địch xuyên khiên; đầy Nộ tung HOME RUN DERBY (4s vung liên tục, đạn phản hoá Bóng Lửa, OUT! ≤20%).',
            type: 'body', role: ['Sinh Tồn', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 6.0, dmg: 1.1, ammo: 4, speedMult: 1.0857 }
        },
        {
            id: 'hellrider',
            name: 'Hellrider — Chiến Xa Địa Ngục',
            desc: '"Tốc độ chính là sát thương!" HP:5.5 | Dame:1.0 | Đạn:4 | Tốc:3.0 -> 5.8+. GIỮ CHẠY: tích gia tốc tới 5.6. Mỗi 0.2 tốc vượt 3.0 (cả đồ Shop/Nitro): đạn +0.07 dame, +5% tốc đạn, +4% cỡ đạn. Chạm tường biên tự Drift đảo chiều giữ nguyên đà (+0.4 tốc 1.5s). Tốc >= 4.8: BỐC LỬA (giảm 25% sát thương, đạn Thiêu Đốt 0.2 HP/s). GIỮ 0.4s: Rồ Ga Nitro (CD 5s) +30% tốc 2.5s, +1 đạn, phát sau là Đạn Xích Lửa xuyên vật cản. Kết liễu: HIGHWAY TO HELL.',
            type: 'body', role: ['Cơ Động', 'Đối Đầu'],
            size: { w: 30, h: 30 },
            stats: { hp: 5.5, dmg: 1.0, ammo: 4, speedMult: 0.8571 }
        },
        {
            id: 'collector',
            name: 'Kẻ Thu Thập — Bảo Tàng Chiến Tranh',
            desc: '"Mọi chiến binh từng bước qua đấu trường này... đều nằm trong bộ sưu tập của ta!" HP:5 | Dame:1.0 | Đạn:5 (đổi theo loại đạn) | Tốc:3.6. Nội tại: mỗi 2–8s mở cổng dữ liệu triệu hồi 1 Hologram (1 trong 10 body cơ bản, 70% dame, không chặn đạn, không bị nhắm) thực hiện đúng 1 lượt tấn công rồi tan. GIỮ BẮN 0.5s: Khui Kho Vũ Khí (CD 12s) — nạp đầy & đổi sang 1 loại đạn ngẫu nhiên (Băng, Lửa, Đạn Lớn, Shotgun, Tên Lửa, Sniper, Axit, Phi Kiếm, Phân Mảnh, Bài Phóng), đổi luôn số đạn & tốc nạp.',
            type: 'body', role: ['Đối Đầu', 'Kiểm Soát'],
            size: { w: 30, h: 30 },
            stats: { hp: 5, dmg: 1.0, ammo: 5, speedMult: 1.0286 }
        },
        {
            id: 'the_admin',
            name: 'The Admin — Hệ Thống Kiến Tạo Luật Lệ',
            desc: '"My Game, My Rules!" HP:5 | Dame:1.1 | Đạn:4 (Đạn Mã Nguồn) | Tốc:3.7. Tự lập trình LUẬT trong ADMIN TERMINAL (thẻ trong shop): mỗi Luật gồm các ĐIỀU KIỆN (IF) và KẾT QUẢ (THEN) — một ĐK bất kỳ nổ là chạy đồng loạt mọi KQ. CHIẾN THUẬT: mỗi ĐK có NHỊP (Nhanh ×0.7 · Vừa ×1 · Chậm ×1.3 · Hiếm ×1.7 hiệu lực KQ — ĐK càng khó nổ, KQ càng mạnh; nhiều ĐK lấy Nhịp nhanh nhất), ĐK & KQ chia 5 NHÓM (⚔ Tấn Công · 🛡 Phòng Thủ · 🏃 Cơ Động · 👁 Khống Chế · ⚙ Hệ Thống) — KQ hợp nhóm với mọi ĐK được ĐỒNG BỘ +25%; KQ đang hồi chiêu thì xếp hàng, hồi xong tự chạy. 29 ĐK, 35 KQ (vùng Băng/Lửa/Axit, Khiên, Vô Hình, Đạn Nguyên Tố, Bản Sao, Phân Ảnh Chém/Lazer, Không Kích...); giá x2 sau mỗi lần mua, XÓA hoàn 50%, ĐỔI khe tốn 50% giá khe. Chọn tự do mọi ĐK/KQ đã mở (lọc theo Nhóm, xem trước hiệu lực). NỘI TẠI CỜ BẠC: Reroll đầu tiên mỗi hiệp miễn phí, +1 ô shop & G.E.A.R, mỗi hiệp 1 lần ĐỔI khe Luật miễn phí. Luật #1 miễn phí (tự chọn ở shop đầu). GIỮ BẮN 0.4s: /execute — lướt né + ép chạy mọi Luật 1 lần (CD 8s).',
            type: 'body', role: ['Sinh Tồn', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 5, dmg: 1.1, ammo: 4, speedMult: 1.0571 }
        },
        {
            id: 'phao_dien',
            name: 'Pháo Điện',
            desc: '"Đứng yên trong cột điện thì chỉ có cháy đen." HP:4 | Dame:1 | Tốc: Vừa. GIỮ Bắn: PHÓNG ĐIỆN — cột điện trước mũi xe dài hết sân (tốn Năng Lượng, ~4.5s cạn, nhả hồi đầy ~2s; cạn hẳn thì Quá Tải 1s). Địch ở trong cột 0.5s thì tia sét nối vào: ĐIỆN TÍCH tụ dần 0→100% trong 2s, sát thương tăng từ 0.01 lên 1.5/giây; ra khỏi cột Điện Tích giảm dần. Tường chặn tia. Nội tại SÉT LAN: mọi thứ trong cột bị giật (hộp tiếp tế, vật triệu hồi, công trình — dame cũng tăng dần theo thời gian bị giật, 60% sát thương), sét nhảy tiếp 2 bước sang mục tiêu trong 110px — xe địch đứng cạnh vật bị giật cũng dính (75% sát thương); đạn thường của địch bay vào cột bị đốt. Nội tại CỘT THU LÔI: Điện Tích đầy -> địch Nhiễm Điện 2s (gây −20% sát thương, chạy chậm 15%), hồi 4s. Evo 3 Điện Nối Cao Thế: nhấp nhanh tốn 60 năng lượng phóng luồng điện cực mạnh gây EMP 3s. Evo 4 Cầu Sét: cầu điện đứng trên làn địch 5s, EMP địch bên trong và tẩy đạn địch; đầy Nộ tung LÔI ĐÌNH VẠN QUÂN (sét giáng liên tục + Thiên Lôi kết liễu).',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 28, h: 28 },
            stats: { hp: 4, dmg: 1, ammo: 0, speedMult: 1 }
        },
        {
            id: 'anh_kiem',
            name: 'Ảnh Kiếm',
            desc: '"Rút kiếm trước — địch không kịp bắn." HP:5 | Dame:1.3 | Đạn:4 | Tốc: Nhanh. Mỗi phát bắn RÚT KIẾM 0.25s rồi mới ra đạn. Nội tại ĐOẠT KIẾM (1 lớp, hồi 5s, hiện VÙNG CẢNH BÁO cho cả 2 bên): địch trong vùng trước mũi xe (lệch trái/phải chút vẫn tính), bạn bấm bắn trước và trong 0.25s rút kiếm địch cũng bắn -> đòn của địch bị HUỶ, địch Câm Lặng 0.25s, đạn bạn ra ngay và bay cực nhanh. Hồi lớp ngay khi bắn trúng địch hoặc nhận lá chắn. Nội tại ĐOẠT NHỊP: đạn trúng -> địch bị TRÓI 0.33s (hồi 1s); địch đang Câm Lặng nhận thêm 20% sát thương. Nội tại LƯỚT ẢNH: đổi hướng trái/phải thật nhanh -> lướt ngang, đạn xuyên qua (Né Sát +1 đạn), hồi 2.5s; sau lướt 1.5s rút kiếm nhanh, hồi đạn nhanh, đạn bay nhanh hơn. Evo 3 Đoạt Đạn: cướp phát bắn của địch để bắn trả. Evo 4 Tĩnh Tâm: tra kiếm chém tan mọi đòn rồi NHẤT THIỂM; đầy Nộ tung THIÊN ẢNH TRẢM.',
            type: 'body', role: ['Đối Đầu', 'Cơ Động'],
            size: { w: 28, h: 28 },
            stats: { hp: 5, dmg: 1.3, ammo: 4, speedMult: 1.15 }
        },
        {
            id: 'kinh_hoa',
            name: 'Kính Hoa Thủy Nguyệt',
            desc: '"Bóng Hoa Trong Kính Tỏa Sáng Dưới Ánh Nguyệt Phản Chiếu Trên Mặt Nước!" (Collab) HP:5 | Dame:0.5 | Đạn:5 | Tốc: Vừa. Nội tại HOA TRONG KÍNH: mỗi phát bắn đẩy vòng đời hoa sang dạng kế tiếp (lặp lại) — MẦM (đạn nhanh) -> NỤ (nổ lan khi chạm) -> NỞ (tới giữa sân bung 5 cánh) -> TÀN (bay chập chờn, ẩn/hiện theo nhịp) -> BÓNG HOA (nhát chém trăng khuyết x2 dame, để lại MẢNH GƯƠNG chặn đạn địch 4s, mỗi mảnh chặn 1 viên). Kỹ năng TRĂNG TRONG NƯỚC (GIỮ Bắn 1s; nhả sớm = bắn thường; đang hồi thì giữ Bắn = bắn liên tục): mặt gương vỡ, bạn HOÁ THÀNH BẢN SAO KẺ ĐỊCH — dùng body + Evo 1/2 của địch nhưng giữ máu, dame, tốc, khiên của mình; có KÍNH MÁU = 25% máu tối đa địch chịu đòn trước, kính vỡ thì trở về. Tối đa 20s, hồi 20s. Địch có Evo 3/4 (không chép được) -> BÙ GƯƠNG +10% kính máu & dame mỗi Evo. Gặp Kính Hoa khác: gương chạm gương chỉ vỡ gây sát thương nhỏ.',
            type: 'body', role: ['Kiểm Soát', 'Đối Đầu'],
            size: { w: 28, h: 28 },
            stats: { hp: 5, dmg: 0.5, ammo: 5, speedMult: 1.0286 }
        },
        {
            id: 'ho_ly',
            name: 'Hồ Ly',
            desc: '"Lửa cáo dẫn lối — hồn đã thuộc về ta." HP:4 | Dame:0.9 | Đạn:3 | Tốc: Nhanh (4.0). NHẤP: bắn HỒ HỎA CHÂU (cầu lửa cáo bay nhanh, nạp đạn nhanh hơn 30%), trúng +18% Mê Hồn. LỬA HỒ LY: lửa lam-tím CỘNG DỒN bay quanh xe thành nhiều vòng (tối đa 9 ngọn; Evo 1: 12), mỗi ngọn +6% tốc chạy (tối đa +18%). Tự xuất hiện thêm 3 ngọn mỗi 10s; đầu hiệp có sẵn 3 ngọn. Cứ 3s một ĐỢT: tối đa 3 ngọn cũ nhất DỪNG 0.25s (tia ngắm mảnh cảnh báo) rồi lao vào kẻ thù (bám nhẹ 0.5s đầu) — mỗi ngọn 0.45 dame + 25% Mê Hồn + ĐỐT Hồ Hỏa (cộng dồn tối đa 3 tầng, 0.1 dame/tầng/s, không tự hạ gục). PHI HỒ: GIỮ Bắn 0.25s rồi nhả (trong 0.25–1s) — lướt nhẹ ~90px theo hướng đang chạy (đứng yên thì về phía địch), bất tử 0.3s, gọi THÊM 3 ngọn lửa (cộng vào lửa đang có). Hồi 6s, mỗi ngọn lửa trúng địch hồi nhanh 1s; Phi Hồ chưa hồi thì nhả nút vẫn bắn cầu lửa. Nội tại HÚT HỒN (chỉ dạng Người): địch đứng TRƯỚC MẶT trong dải hẹp ±22px quanh tâm xe (Evo 2: ±40px) -> thanh Mê Hồn của địch tăng 12%/s (hiện vệt sáng mờ cột hút hồn). Nội tại MÊ HOẶC: trúng đòn tích thanh MÊ HỒN trên đầu địch; 3s không bị đánh thì giảm 5%/s. Đủ 100% -> MÊ HỒN DẪN 2.5s: địch bị mê hoặc (tự đi về phía Hồ Ly, không bắn được), sau đó miễn Mê Hồn 3s. PHÁ MÊ: đòn đầu tiên trúng địch đang Mê Hồn Dẫn làm nó tỉnh lại nhưng đòn đó ×1.4 (Evo 1/2 ×1.45, Full ×1.65, Nộ Mê Hồn Trận ×2) thành SÁT THƯƠNG CHUẨN xuyên giáp & khiên (đốt / sát thương theo thời gian không phá mê). Hết Mê Hồn Dẫn tự nhiên -> DƯ ÂM 0.75s: đòn đầu tiên trúng vẫn Phá Mê.',
            type: 'body', role: ['Cơ Động', 'Kiểm Soát'],
            size: { w: 26, h: 26 },
            stats: { hp: 4, dmg: 0.9, ammo: 3, speedMult: 1.1429 }
        },
        {
            id: 'ninja',
            name: 'Rút Kiếm Ra!',
            desc: '"Rút kiếm ra — một nhát là đủ." (Ninja) HP:4 | Dame:0.9 | Đạn:3 | Tốc: Rất nhanh (4.2). NHẤP: ném chuỗi 3 PHI TIÊU liên tiếp (mỗi chiếc 0.32 dame). Nội tại RÚT KIẾM: GIỮ Bắn 0.5s -> rút kiếm vào TẬP TRUNG 2s (Evo 1: 4s), tốc +25%, vẫn chạy được. Khi Tập Trung: đạn bay tới bị CHÉM ĐÔI (huỷ, chỉ nhận 25% sát thương viên đó, vẫn Tập Trung); đòn CẬN CHIẾN bị PHẢN lại kẻ tấn công (bạn nhận 50%, vẫn Tập Trung); mỗi lần chém đạn hoặc phản đòn thành công LÀM MỚI Tập Trung về đủ thời lượng; LASER / tia / đòn tầm xa khác -> ném BOM KHÓI dịch chuyển ngang né hẳn rồi thoát Tập Trung. NHẤP Bắn khi Tập Trung: thoát và LAO LÊN chém 1 nhát mạnh (1.2 dame, Evo 1: 1.5, bất tử khi lao) rồi về làn. Rút Kiếm hồi 10s tính từ lúc kết thúc; đang hồi thì nhấn Bắn là ném phi tiêu ngay. Evo 3 Tật Phong Trảm: chém địch dưới 30% máu -> hồi Rút Kiếm ngay, phi tiêu thứ 3 bay xiên nảy tường. Evo 4 (2 nhánh): Chấp Đạo Bất Cương / Nộ NHẤT KIẾM (Diệt Long Trảm) hoặc Thế Thân Thuật / Nộ BÁCH ẢNH PHI TIÊU.',
            type: 'body', role: ['Cơ Động', 'Đối Đầu'],
            size: { w: 26, h: 26 },
            stats: { hp: 4, dmg: 0.9, ammo: 3, speedMult: 1.2 }
        },
    ],
    FEET: [
        { id: 'speed', name: 'Động Cơ', desc: 'Tăng tốc độ di chuyển. Tối đa 3 lần.', type: 'feet', cost: 35 },
        { id: 'armor', name: 'Giáp Thép', desc: '+1 Máu tối đa.', type: 'feet', cost: 20 },
        { id: 'damage', name: 'Bánh Xích', desc: 'x1.25 Sát thương (3 lần đầu), sau đó giảm dần.', type: 'feet', cost: 25 },
        { id: 'interest', name: 'Lợi Tức', desc: 'Sau mỗi hiệp nhận Lãi Cố Định tăng tiến (45$/108$/189$/288$...; Xe Tiền x2) + Lãi Tiết Kiệm: +15% số tiền đang giữ trong ví mỗi tầng (tối đa +35$/tầng).', type: 'feet', cost: 25 },
        { id: 'ccres', name: 'Kháng Khống Chế', desc: 'Giảm 35% thời gian bị choáng / đóng băng / câm lặng. Tối đa 2 lần.', type: 'feet', cost: 30 },
        { id: 'regen', name: 'Tự Hồi Máu', desc: 'Hồi 0.12 máu/giây sau 3s không bị trúng đòn. Tối đa 3 lần.', type: 'feet', cost: 30 },
        { id: 'plate', name: 'Giáp Gia Cố', desc: 'Mỗi đòn nhận vào giảm 0.08 sát thương (tối thiểu 0.05). Tối đa 3 lần.', type: 'feet', cost: 25 },
        { id: 'startshield', name: 'Khiên Khởi Đầu', desc: 'Đầu mỗi hiệp có sẵn 1 khiên chặn đòn. Tối đa 2 lần.', type: 'feet', cost: 35 },
        { id: 'dmgcut', name: 'Giảm Sát Thương', desc: 'Giảm 10% sát thương nhận vào. Tối đa 3 lần.', type: 'feet', cost: 30 },
        { id: 'breaker', name: 'Phá Công Trình', desc: 'x1.8 sát thương lên tường, trụ,vật triệu hồi, thùng, xe tiền, chướng ngại vật. Tối đa 1 lần.', type: 'feet', cost: 20 }
    ]
};
