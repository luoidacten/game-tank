// ==========================================
// Hướng Dẫn Tướng (bản rút gọn, dễ đọc) — hiển thị ở nút "📖 HƯỚNG DẪN" khi chọn Body
// Mỗi entry: { tag, diff (1-5), controls:[{input,name,what}], passive:[], evo:{e1,e2,full}, tips:[] }
// input: 'TAP' | 'TAP x2' (nhấp đúp) | 'TAP lại' | 'HOLD 0.5s' | 'HOLD' (giữ liên tục) | 'AUTO' | '←/→'
// Body thiếu entry -> tự sinh từ desc (xem js/game/body-guide-ui.js)
// ==========================================
const BODY_GUIDES = {
    basic: {
        tag: 'Xe chuẩn mực, dễ chơi nhất', diff: 1,
        controls: [{ input: 'TAP', name: 'Bắn thường', what: 'Đạn bay nhanh, nạp nhanh hơn 20%' },
            { input: '←/→ x2', name: 'Lướt (MAIN)', what: 'Chạm đúp trái/phải: lướt, 0.15s đầu xuyên đạn (hồi 2.5s)' },
            { input: 'SKILL', name: 'Đạn Hợp Nhất (MAIN)', what: 'Dồn cả băng thành 1 viên khổng lồ xuyên thấu (CD 10s); Nộ đầy: LỬA CHƯA TÀN' }],
        passive: ['Máu trâu (9 HP), chạy nhanh +10%', 'Bản MAIN: hồi sinh 1 lần/trận, mạnh gấp đôi', 'MAIN: né sát (đạn lướt qua ≤20px) nạp Nộ'],
        evo: { e1: '+2 HP, Dame x1.25', e2: '+2 đạn, nạp nhanh hơn 15%', e3: 'Chỉ MAIN (có sẵn): Bước Chân Chính Diện — lướt ở mọi hiệp', e4: 'Chỉ MAIN (có sẵn): Đạn Hợp Nhất; Tuyệt Kỹ LỬA CHƯA TÀN 8s, kết bằng Hợp Nhất nửa sân (kết liễu ≤25%)', full: 'Xe toàn diện, máu dày đạn nhiều. MAIN: tổ hợp 1+2+3+4 + 2 Evo MAIN trong shop (Hào Quang Nhân Vật Chính, Ký Ức Thứ Hai)' },
        tips: ['Né đạn trước, bắn sau — xe bền nên cứ đấu tay đôi', 'MAIN: cố né sát để nạp Nộ và Hào Quang; giữ băng đầy trước khi bấm Skill']
    },
    money_tank: {
        tag: 'Farm tiền, càng giàu càng mạnh', diff: 2,
        controls: [{ input: 'TAP', name: 'Bắn thường', what: '2 viên, mạnh dần theo Cấp Độ' }],
        passive: ['Tiền nhặt & Lợi Tức x2', 'Mua CẤP ĐỘ trong shop: +HP, khiên, xuyên, nổ'],
        evo: { e1: 'Mỗi 8s phóng xe tiền húc địch', e2: 'Mọi nâng cấp rẻ 25%, tiêu tiền thành buff', e3: 'Bắn Bằng Vàng: giữ 0.5s bật/tắt đạn vàng — $1/phát, +40% dame, phá xe tiền rơi x2', e4: 'Mua Chuộc (CD 16s, $30): đạn địch ở nửa sân mình hoá xu. Nộ từ tiền tiêu/nhặt + dame. THU MUA THÙ ĐỊCH: mưa bao tiền lên làn địch, mỗi bao 1 dame + cướp $5', full: 'Giảm giá 50%, 3 xe tiền lao liên tục' },
        tips: ['Đầu game rất yếu (2 HP) — ưu tiên né & nhặt tiền', 'Mua Cấp Độ sớm', 'Evo 4: bấm Skill khi địch xả nhiều đạn sang sân mình — vừa đỡ đòn vừa có tiền']
    },
    tank: {
        tag: 'Lao húc cận chiến, tự hồi khiên', diff: 1,
        controls: [{ input: 'TAP', name: 'Lao Húc', what: 'Lao lên húc địch, hồi chiêu 2s' }],
        passive: ['Khi lao chỉ nhận 65% sát thương', 'Tự hồi mỗi 6s, nội tại tối đa 1 khiên'],
        evo: { e3: "Cần Lái Thủy Lực: giữ Bắn húc 1.5s, trái/phải để bẻ lái; giảm 3.5 Max HP.", e4: "Xả Khiên Dự Phòng (CD 12s); Nộ từ húc/nhận dame khi lao; XE ỦI kết liễu địch ≤20%.", e1: 'Húc x1.5 dame, chỉ nhận 40% st', e2: 'Húc nổ lan + băng, hồi khiên 5s, nội tại tối đa 1', full: '1+2: hồi khiên 4s, +6 HP trước cân bằng, húc hồi 5s' },
        tips: ['Canh lúc địch vừa bắn xong rồi mới lao']
    },
    ice: {
        tag: 'Đạn băng làm chậm địch', diff: 1,
        controls: [{ input: 'TAP', name: 'Đạn Băng', what: 'Trúng địch là làm chậm' }],
        passive: ['Địch bị chậm dễ trúng đạn hơn', 'Hàn Băng: đạn trúng / đứng trong vùng băng mỗi 1s +1 tầng (−6% tốc chạy & tốc bắn mỗi tầng, tối đa 5, 4s không cộng thì tan)', '≥5 tầng: đạn trúng CHOÁNG 0.5s (miễn 1.5s); đứng vùng băng liên tục 1.5s -> ĐÓNG BĂNG 1s (miễn 4s)', 'Vùng băng tồn tại 4s'],
        evo: { e3: "Hơi Thở Băng Giá: Giữ 1s, nhả bắn mũi băng xuyên và tạo làn băng trượt 4s.", e4: "Đông Cứng Tức Thì: Đóng băng địch đang chậm 0.8s (CD 12s). Nộ: +10/lần chậm mới, +20/Bão Tuyết. Tuyệt Kỹ ĐỘ KHÔNG TUYỆT ĐỐI: băng 2s rồi vỡ (tối đa 3 dame); kết liễu địch đóng băng ≤20%.", e1: 'Mỗi 3 lần trúng: vùng Băng Cực Đại; Hàn Băng tối đa 10 tầng, giữ 6s', e2: 'x1.5 dame lên địch bị chậm', full: 'Vùng băng gây sát thương' },
        tips: ['Bắn liên tục để địch luôn bị chậm', 'Dồn đủ 5 tầng Hàn Băng rồi ép địch đứng trong vùng băng để đóng băng']
    },
    big_bullet: {
        tag: 'Quả cầu đạn khổng lồ', diff: 1,
        controls: [{ input: 'TAP', name: 'Đạn Lớn', what: 'Cầu đạn to 2 dame, khó né' }],
        passive: ['Chỉ 2 viên — mỗi phát phải giá trị'],
        evo: { e3: "Ôm Bóng: giữ nuốt đạn rồi nhả sút; Full Evo 1+3 tăng cỡ, 2+3 tăng nảy.", e4: "Bẻ Lái/Hành Tinh; Full Evo 3+4 sút cầu đã nuốt đạn giảm CD Skill tối đa 1.5s; 1234 Hành Tinh nảy 3 lần.", e1: 'Đạn to gấp đôi nữa', e2: 'Nảy tường tới 7 lần, càng nảy càng to', full: 'Xuyên thấu + nổ 360° mảnh đạn' },
        tips: ['Bắn khi địch kẹt sát tường', 'Evo 3: giữ Bắn ôm cầu nuốt đạn; nhả để sút. Evo 4: Q hoặc / để bẻ cầu về địch, mỗi lần nảy +8 Nộ, nuốt đạn +15. Đầy Nộ: HÀNH TINH.']
    },
    shotgun: {
        tag: 'Mỗi phát tỏa 5 viên', diff: 1,
        controls: [{ input: 'TAP', name: 'Bắn Tỏa', what: '5 viên xòe quạt, bay nhanh' }],
        passive: ['Đứng thẳng hàng địch để trúng nhiều viên'],
        evo: { e1: '6 viên + đợt 3 viên bồi', e2: 'Băng 4 phát', e3: 'Song Phát: giữ 0.4s (2 đạn) -> 10 viên một phát + trượt ngang 60px theo hướng đang bấm', e4: 'Bão Đạn Treo (CD 9s): 9 viên chì treo vòng cung 1.2s chặn đạn địch (chặn được thì nóng hơn), rồi lao hội tụ vào địch. Nộ từ viên trúng. MIỆNG RỒNG: phun nón lửa 2s, đẩy địch vào tường, kết liễu ≤25% khi bị ép sát tường', full: 'Mưa đạn dày đặc' },
        tips: ['Áp sát cột địch rồi bắn', 'Song Phát vừa bắn vừa né: giữ Bắn + giữ hướng muốn trượt']
    },
    overload: {
        tag: 'Tự tụ điện, phát sạc nổ to', diff: 1,
        controls: [
            { input: 'TAP', name: 'Bắn thường', what: 'Đạn 0.7 dame' },
            { input: 'AUTO', name: 'Đạn Sạc', what: 'Thanh đầy 2.4s -> phát kế nổ điện + EMP nhỏ 1s' }
        ],
        passive: ['Thanh năng lượng tự tụ, không cần giữ'],
        evo: { e3: 'Trữ Áp: thanh đầy, giữ Bắn đẩy 100% -> 200% rồi nhả; >150% tự giật 0.2 HP/s', e4: 'Đoản Mạch (CD 10s): vòng điện xoá đạn quanh xe + sét có cảnh báo vào cột địch. Nộ từ Đạn Sạc trúng/quá áp. SIÊU TÂN TINH ĐIỆN (5s): tụ sao rồi nổ EMP TOÀN SÂN (địch EMP 3s + mất đạn, triệu hồi tê liệt, đạn/bẫy địch bị xoá), sau đó xả Đạn Sạc + Sét Tàn Tinh', e1: 'Thêm thanh phụ, trữ 2 Đạn Sạc', e2: 'Đạn Sạc nổ EMP câm lặng 2s', full: '5 thanh nạp cùng lúc, nổ cực to' },
        tips: ['Trữ Áp: giữ tới ~150% là an toàn, quá thì tự mất máu', 'Chờ thanh đầy rồi mới bắn phát quan trọng']
    },
    smg: {
        tag: 'Giữ nút sấy đạn liên thanh', diff: 1,
        controls: [{ input: 'HOLD', name: 'Sấy Đạn', what: 'Giữ để xả băng 18 viên' }],
        passive: ['Hết băng nạp 1.8s', 'Nghỉ bắn 2.5s tự thay băng'],
        evo: { e3: 'Thay Băng Chiến Thuật: nhấp đúp thay sớm; còn ≤3 viên = ĐÚNG LÚC, 6 viên đầu nổ + 10 Nộ', e4: 'Ném Băng Rỗng (CD 9s): lựu đạn 1.2 dame + choáng 0.4s, nạp đầy ngay. Nộ từ viên trúng & thay đúng lúc. SẤY KHÔNG NGHỈ: 5s băng vô hạn, tốc bắn tới x2.5, xuyên', e1: 'Sấy càng lâu càng mạnh & nhanh', e2: 'Băng 30 viên, nạp 1.2s', full: 'Nạp 0.8s, 6 viên đầu xuyên' },
        tips: ['Evo 3: sấy tới còn 2-3 viên rồi nhấp đúp để có đầu đạn nổ', 'Nhả nút khi địch núp, đừng phí băng']
    },
    lazer_charge: {
        tag: 'Một tia xuyên phá 20 dame', diff: 2,
        controls: [
            { input: 'TAP', name: 'Tia Xuyên Phá', what: 'Năng lượng đầy (5s) -> phóng tia 20 dame' },
            { input: 'HOLD 0.4s', name: 'Bật/Tắt Tự Nạp', what: 'Tắt: bắn đạn thường yếu' }
        ],
        passive: ['Năng lượng tự nạp đầy sau 5s'],
        evo: { e3: 'Tách Tia: đầy năng lượng, giữ 0.4s rồi nhả -> 3 tia song song (mỗi tia 35%) có cảnh báo', e4: 'Nạp Khẩn Cấp (CD 18s): -0.5 HP, năng lượng đầy, tia kế cảnh báo 0.5s, khoá 5s đầu hiệp. Nộ từ tia trúng. ĐƯỜNG CHÂN TRỜI: cảnh báo 0.6s rồi quét ngang làn địch 2.2 dame, kết liễu ≤30%', e1: 'Tia to gấp 3, lưu 2s', e2: 'Tự nạp nhanh hơn (4s)', full: 'Tia hạ gục ngay, xuyên khiên' },
        tips: ['Địch chạy nhiều -> Tách Tia; địch đứng yên -> tia chính', 'Chỉ 1 phát — đợi địch đứng yên hoặc kẹt']
    },
    lazer_auto: {
        tag: 'Giữ xả laser, coi chừng quá nhiệt', diff: 2,
        controls: [{ input: 'HOLD', name: 'Xả Laser', what: 'Giữ để bắn liên tục, càng lúc càng nhanh' }],
        passive: ['Nhiệt ≥60%: tia Nóng Đỏ +35% dame', 'Nhiệt 100% -> khóa bắn 1.5s'],
        evo: { e3: 'Xả Van: nhả nút khi Nhiệt ở vùng vàng 80–95% -> sóng hơi 0.8 dame, Nhiệt về 0', e4: 'Quá Nhiệt Có Chủ Đích (CD 14s): 3s Nóng Trắng +70% dame không khoá, rồi khoá 1.5s. Nộ từ tia nóng & Xả Van. LÕI NÓNG CHẢY: 4s tia đỏ dày, rãnh nham thạch bỏng + chậm', e1: 'Laser cực nhanh, nhịp 0.13s', e2: 'Dame x1.5, laser to hơn', full: 'Ít nóng hơn, quá nhiệt 0.8s' },
        tips: ['Evo 3: nhìn vòng Nhiệt quanh xe, chữ NHẢ! hiện là lúc Xả Van', 'Nhả nút trước khi đầy nhiệt', 'Nhặt hòm đạn để xả nhiệt']
    },
    rocket: {
        tag: 'Tên lửa nổ lan', diff: 1,
        controls: [{ input: 'TAP', name: 'Tên Lửa', what: 'Nổ lan, trúng gần cũng mất máu' }],
        passive: ['Nổ trúng cả mục tiêu đứng cạnh'],
        evo: { e3: 'Đầu Dò Lái Tay: giữ Bắn sau khi phóng, ←/→ lái tên lửa (xe đứng yên)', e4: 'Kích Nổ Từ Xa (CD 6s): mọi tên lửa nổ ngay, bán kính ×1.3. Nộ từ nổ trúng. TÊN LỬA LIÊN LỤC ĐỊA: 2s lái vòng điểm rơi, khoá đỏ 0.5s, nổ 3 dame ở tâm', e1: 'Nổ siêu rộng + phóng xạ', e2: 'Nổ mạnh & rộng hơn', full: 'Bom hạt nhân thật sự' },
        tips: ['Lái tên lửa sát địch rồi bấm Skill kích nổ', 'Bắn vào chỗ địch sắp chạy tới']
    },
    portal: {
        tag: 'Dịch chuyển đạn & cổng bắn', diff: 2,
        controls: [{ input: 'TAP', name: 'Bắn Cổng', what: 'Đạn kèm hiệu ứng dịch chuyển' }],
        passive: ['Cơ động nhờ dịch chuyển'],
        evo: { e3: "Đạn Xuyên Biên: đạn wrap qua biên trái/phải, +20% dame mỗi lần; sau khi xe xuyên biên đạn bắn chéo 1s", e4: "Gấp Không Gian (CD 7s): dịch chuyển X -> W−X, kích hoạt hiệu ứng xuyên biên. Nộ từ xuyên biên. KHÔNG GIAN GẤP KHÚC (6s): 5 cổng sau lưng bạn khoá mục tiêu (vạch đỏ, né được) rồi bắn đạn chéo về địch, cuối chiêu mọi cổng cùng bắn", e1: 'Tự mở Cổng Bắn trên sân mình', e2: 'Dịch chuyển hồi đầy đạn + tốc', full: 'Tối đa 3 cổng bắn' },
        tips: ['Cổng có tia ngắm báo trước — địch né được']
    },
    wind_slash: {
        tag: 'Tụ lực chém kiếm khí phá đạn', diff: 2,
        controls: [
            { input: 'TAP', name: 'Kiếm Khí', what: 'Chờ càng lâu (tối đa 8s) chém càng mạnh' }
        ],
        passive: ['Kiếm khí phá đạn địch trên đường bay'],
        evo: { e3: 'Tra Kiếm Vào Vỏ: giữ Bắn đứng yên tụ nhanh x3, nhả = Bạt Đao', e4: 'Nhất Thiểm (CD 14s): 1 nhát lực tối đa không tốn thanh tụ. Nộ từ phá đạn & nhát tối đa. VẠN PHONG TRẢM: xoá đạn, 8 kiếm khí đan chéo 0.8 dame/nhát, kết liễu ≤20%', e1: 'Mỗi phát thứ 5 tự Full Lực', e2: 'Chém đạn địch -> phản lại', full: 'Phản đạn + Full Lực liên tục' },
        tips: ['Evo 3: tra kiếm khi địch lệch cột, nhả khi thẳng hàng', 'Đừng bắn vội — nghỉ lâu thì phát chém to']
    },
    storm: {
        tag: 'Tụ lực lao lên làn địch chém', diff: 3,
        controls: [
            { input: 'HOLD <1.75s', name: 'Chém', what: 'Nhả sớm (<50%): lao lên chém' },
            { input: 'HOLD 1.75s', name: 'Gió Lốc', what: 'Nhả ở 50%: lốc xoáy 2s' },
            { input: 'HOLD 3.5s', name: 'Lôi Bão', what: 'Đầy 100%: ẩn, bất tử 4s rồi chém' },
            { input: 'TAP lại', name: 'Tan Lốc', what: 'Đang ẩn trong lốc: nhấp Bắn để kết thúc sớm, về làn' }
        ],
        passive: ['Khi lao phản đạn địch', 'Lốc trống 0.75s (địch ngoài tầm) tự tan, về làn'],
        evo: { e3: "Gió Đổi Chiều: đang lao giữ ←/→ lái theo địch, đạn phản +50% dame", e4: "Hồi Phong (CD 10s): phóng Gió Lốc tức thì / đang ẩn thì chém kết + bay về. Nộ từ cú lao phản đạn. CUỒNG PHONG LÔI BẠO: lốc khổng lồ theo xe 4s, hút + sét 9%/0.5s, kết liễu ≤25%", e1: 'Tụ >50% xóa đạn quanh người, +khiên', e2: 'Phân thân tự lao chém mỗi 3-8s', full: 'Tụ chỉ 2.5s, phân thân dày hơn' },
        tips: ['Tụ đầy Lôi Bão để né đòn nguy hiểm']
    },
    acid: {
        tag: 'Ăn mòn Max HP của địch', diff: 2,
        controls: [
            { input: 'TAP', name: 'Đạn Axit', what: 'Trừ cả Max HP địch' },
            { input: 'AUTO', name: 'Vùng Ăn Mòn', what: 'Mỗi viên thứ 5 tạo vùng tím' }
        ],
        passive: ['Địch còn ≤1 Max HP nhận 4 dame', 'x10 dame lên vật cản, triệu hồi, xe tiền'],
        evo: { e3: 'Hũ Axit: giữ Bắn 0.5s ném hũ vòng cung vỡ thành vũng ăn mòn 3s (hồi 4s); 1+3 vũng cỡ Bào Mòn.', e4: 'Rút Tinh Chất (CD 14s): Max HP địch bị ăn mòn 6s qua thành Max HP tạm; MƯA AXIT 4s, có Evo 2 thì tan chảy khi Max HP địch ≤2 (2+4: 2.5); 1234 mưa 6s.', e1: 'Vùng ăn mòn to, lâu, rút x2', e2: 'Kết liễu khi địch ≤2 Max HP', full: 'Ăn mòn cực nhanh' },
        tips: ['Trận càng dài càng có lợi', 'Evo 3: giữ Bắn để ném hũ qua vật cản. Evo 4: Q hoặc / ngay sau loạt ăn mòn để hút Max HP; đầy Nộ: MƯA AXIT phủ cả làn địch.']
    },
    engineer: {
        tag: 'Dựng ụ súng tự bắn', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn thường', what: 'Ụ Thường tự xuất hiện' },
            { input: 'HOLD 1s', name: 'Ụ Thông Minh', what: 'Đặt ụ tự ngắm tại chỗ' },
            { input: 'HOLD 2s', name: 'Quá Tải', what: '(Evo 2) Ụ bắn tia mạnh, -1 Max HP' }
        ],
        passive: ['Ụ sống quá 10s tự mất máu dần'],
        evo: { e3: "Ụ Gắn Nóc: Nhấp đúp gắn/thả ụ nóc, bắn khi di chuyển ở 60% tốc độ; giảm 1.5 Max HP.", e4: "Đồng Loạt Khai Hỏa: Mọi ụ bắn ngay loạt x2 dame và hồi 30% HP (CD 10s). Nộ: +6/Phụ Tùng, +1/s/ụ. PHÁO ĐÀI cần ≥3 ụ: hợp thể 6s bắn tia cảnh báo mỗi 0.6s rồi tách lại đầy máu.", e1: 'Ụ VIP, tối đa 3 ụ thông minh xuyên', e2: 'Mạng LAN hồi máu, mở Quá Tải', full: 'Trận địa ụ súng' },
        tips: ['Đặt ụ ở góc khó bị bắn']
    },
    ghost: {
        tag: 'Siêu nhanh, tàng hình theo chu kỳ', diff: 2,
        controls: [{ input: 'TAP', name: 'Bắn thường', what: '4 viên, dame cao' }],
        passive: ['Vô Ảnh 2s (hồi 3s) — địch khó nhắm', 'Tàn Ảnh phân thân đánh lừa'],
        evo: { e3: 'Nhập Hồn: Vô Ảnh bật/tắt để lại Ấn Hồn; nhấp đúp đổi chỗ với tàn ảnh gần nhất + Vô Ảnh 0.5s (hồi 3s); 1+3 Vô Ảnh 1s.', e4: 'Vô Ảnh Tức Thì (CD 9s), phát kế xuyên +30%; QUỶ NHẬP TRÀNG đảo trái/phải địch 2.5s, kết liễu ≤20% (1234: 3.5s); 2+4 Tàn Ảnh nã đạn.', e1: 'Đạn tàng hình khi đang buff', e2: 'Mỗi 12s gọi Hư Ảnh bắn phụ', full: 'Gần như luôn vô hình' },
        tips: ['Máu ít (2.5) — chạy liên tục, đừng đứng yên', 'Evo 3: nhấp đúp để nhảy vào Ấn Hồn khi đạn sắp trúng. Evo 4: Q hoặc / để tàng hình ngay; đầy Nộ: QUỶ NHẬP TRÀNG — xác đứng yên, chọn lúc an toàn.']
    },
    aaa: {
        tag: 'Pháo kích tự rơi trúng địch', diff: 2,
        controls: [
            { input: 'TAP', name: 'Xả Nhanh', what: 'Bắn liên tiếp khi có đạn' },
            { input: 'AUTO', name: 'Pháo Kích', what: 'Mỗi 4s tự bắn, 1.5s sau nổ' }
        ],
        passive: ['Vòng đếm ngược quanh xe báo lúc pháo tự bắn'],
        evo: { e3: 'Hiệu Chỉnh Toạ Độ: giữ Bắn dời vòng pháo theo trục X của bạn (1.5s), nhả để khoá 0.35s rồi nổ; 1+3 nổ to hơn 30%.', e4: 'Khai Hoả Ngay (CD 8s): tự bắn ngay x1.5; LƯỚI PHÒNG KHÔNG 4s bắn hạ đạn/drone + 8 quả pháo kích; 2+4 kèm Mưa Tên Lửa; 1234 vật bị hạ thành pháo kích.', e1: 'Pháo ghim mục tiêu, 3 tia liên tiếp', e2: 'Rơi thêm 3 bom, nổ bồi', full: 'Thêm 2 quả phụ, nổ nhanh 0.8s' },
        tips: ['Xe chậm — dựa vào máu dày và pháo tự động', 'Evo 3: giữ Bắn rồi đứng dưới đường địch sẽ chạy tới, nhả để chốt. Evo 4: Q hoặc / ngay khi địch thẳng hàng; đầy Nộ: LƯỚI PHÒNG KHÔNG khi địch xả đạn.']
    },
    blade_god: {
        tag: 'Luân phiên Quang Kiếm & Ám Kiếm', diff: 2,
        controls: [{ input: 'TAP', name: 'Phóng Kiếm', what: 'Quang (tia sáng) / Ám (nổ, câm lặng) xen kẽ' }],
        passive: ['Nhát thứ 10: Phá Thiên Kiếm (nạp 0.9s, bám cột địch rồi khoá, 4× dame)'],
        evo: { e3: "Kiếm Ý: nhát trúng +1 bộ đếm Phá Thiên (≤1 lần/0.5s), Phá Thiên +25% dame", e4: "Kiếm Quang Ám (CD 10s): gọi Quang + Ám Kiếm; nhấp Bắn trong 1.5s để HỢP KIẾM (mang cả 2 hiệu ứng), không thì 2 kiếm tự phóng riêng. VẠN KIẾM QUY TÔNG: đứng yên + bất tử, 5 Kiếm Quang Ám tự aim rồi Phá Thiên Kiếm 35% Max HP, chém đôi ≤30%", e1: 'Quang Kiếm tự rải, kiếm VIP chặn đạn', e2: 'Mỗi 15s mưa kiếm + Ám Kiếm khổng lồ', full: 'Kiếm tự xuất hiện và tự phóng' },
        tips: ['Quang Kiếm ngắm 2s mới bắn — đặt trước đường địch']
    },
    van_kiem: {
        tag: 'Giữ nút gọi kiếm liên tục', diff: 2,
        controls: [
            { input: 'HOLD', name: 'Gọi Kiếm', what: 'Giữ để kiếm bay ra liên tục' },
            { input: 'HOLD 6s', name: 'Kiếm Thế', what: 'Giữ lâu: gọi kiếm nhanh gấp 3' }
        ],
        passive: ['Đạn vô hạn'],
        evo: { e3: "Tâm Kiếm: Kiếm Thế sau 3s giữ; chưa Evo 2 vẫn nhả ra Đại Kiếm nửa cỡ (x5)", e4: "Vạn Kiếm Quy Nhất (CD 12s): mọi kiếm hợp thành 1 Đại Kiếm (tối đa x4). Nộ từ kiếm trúng & vào Kiếm Thế. KIẾM THẾ VẠN TƯỢNG: 4s đi lại tự do, kiếm x3 tốc từ 3 cửa trận, kết bằng Đại Kiếm", e1: 'Tự gọi kiếm sau lưng', e2: 'Trong Kiếm Thế: xuyên thấu, nhả ra Đại Kiếm', full: 'Bão kiếm không ngừng' },
        tips: ['Giữ nút càng lâu càng lợi, đứng ở chỗ an toàn']
    },
    water_gun: {
        tag: 'Tia nước & laser nước', diff: 2,
        controls: [
            { input: 'TAP', name: 'Tia Nước', what: 'Bắn nhanh, tốn nội năng' },
            { input: 'HOLD 1s', name: 'Laser Nước', what: 'Cột cảnh báo 0.5s rồi bắn mạnh' }
        ],
        passive: ['Không đạn — dùng thanh nội năng 100%'],
        evo: { e3: "Nén Áp: Laser nước sau 0.6s giữ, chỉ tốn 35% nội năng", e4: "Áp Suất Cực Đại (CD 8s): Laser nước ngay, không tốn nội năng (cảnh báo 0.5s). Nộ từ Laser/Vòi Rồng trúng. SÓNG THẦN: tường nước toàn sân xoá đạn, 30% Max HP + ép địch ra biên", e1: 'Giữ tiếp -> Vòi Rồng phun liên tục', e2: 'Tự hồi nội năng, đạn chậm + xuyên', full: 'Vòi rồng không ngừng' },
        tips: ['Nghỉ bắn để hồi nội năng nhanh']
    },
    furnace: {
        tag: 'Đốt cháy, đủ 5 tầng là nổ', diff: 2,
        controls: [
            { input: 'TAP', name: 'Lửa', what: 'Gây Đốt, 5 tầng -> nổ 5 dame' },
            { input: 'HOLD 1s', name: 'Tia Lửa', what: '(Evo 1) Phun lửa liên tục' }
        ],
        passive: ['Xe to, máu dày, chậm'],
        evo: { e3: 'Than Hồng: mỗi vụ Nổ để lại bãi than 3s, +1 tầng Đốt/giây khi đứng trên (tối đa 2); 1+3 than 5s, 2+3 bãi to hơn.', e4: 'Mở Cửa Lò (CD 10s): kích nổ địch ≥2 tầng (1 dame/tầng); LÒ LUYỆN NGỤC 5s: +2 tầng mỗi đòn, kéo địch, Nổ kết liễu ≤25% (1234: 7s).', e1: 'Giữ 1s phun lửa liên tục', e2: 'Đốt 6s, tiêu 30% NL -> vùng lửa', full: 'Lò lửa bất tận' },
        tips: ['Bắn dồn để chồng đủ 5 tầng Đốt', 'Evo 4: thấy địch 2 tầng Đốt mà né được phát kế thì bấm Q hoặc / để mở cửa lò; đầy Nộ: LÒ LUYỆN NGỤC khi địch ở gần trục X của bạn.']
    },
    am_duong_su: {
        tag: 'Bùa Âm Dương nổ & choáng', diff: 2,
        controls: [{ input: 'TAP', name: 'Bùa Chú', what: 'Âm / Dương luân phiên, kích nổ nhanh' }],
        passive: ['Phối 2 loại bùa để nổ & choáng'],
        evo: { e3: "Đảo Cực: giữ Bắn 0.4s đảo cực bùa trên địch (chồng cùng cực thành cặp nổ); bùa lâu gấp đôi; 2 Âm chồng = Băng Phong Ấn (trói 1s, câm lặng + EMP 2s), 2 Dương = Liệt Dương Thiêu (nổ rất đau + choáng 0.8s, thiêu 3s)", e4: "Thái Cực Đồ (CD 14s): pháp đồ 3s, nửa Âm làm chậm đạn, nửa Dương phản đạn. Nộ từ cặp bùa nổ. CỬU VĨ THỨC THẦN: 9 Hồ Phù tự đuổi & dán lên địch, mỗi cặp nổ liên hoàn (nổ bùa + choáng + 7% Max HP), lá 9 kết liễu ≤30%", e1: 'Nổ/choáng rộng & lâu hơn', e2: 'Để lại Pháp Trận gây sát thương', full: 'Trận pháp phủ sân' },
        tips: ['Bắn 2 bùa liên tiếp trúng cùng chỗ']
    },
    six_barrel: {
        tag: 'Súng 6 nòng xả đạn vô hạn', diff: 2,
        controls: [
            { input: 'HOLD 0.5s', name: 'Quay Nòng', what: 'Khởi động 0.5s rồi xả liên tục' },
            { input: 'TAP', name: 'Bắn tiếp', what: 'Nòng đã quay thì nhấp vẫn bắn' }
        ],
        passive: ['Bắn tăng Nhiệt, đi chậm', 'Quá nhiệt -> câm lặng'],
        evo: { e3: 'Quay Không Tải: nhấp đúp rồi giữ để quay nòng không Nhiệt, lá chắn gạt đạn nhỏ (chậm 30%); 1+3 hất đạn ngược.', e4: 'Xả Nhiệt Thành Đạn (CD 10s): Nhiệt ≥20% → quạt đạn nóng chảy; BÃO KIM LOẠI 5s 3 hướng không Nhiệt (1234: 4 hướng); 2+4 đạn gây Đốt.', e1: 'Nhiệt >50% bắn 2 viên, >75% 3 viên', e2: 'Nhiệt >50% gây Đốt', full: 'Bão đạn cháy' },
        tips: ['Ngắt quãng để không quá nhiệt', 'Evo 3: nhấp đúp rồi giữ để chắn đạn mà vẫn giữ nòng quay. Evo 4: sắp quá nhiệt thì bấm Q hoặc / để xả; đầy Nộ: BÃO KIM LOẠI rồi giữ Bắn.']
    },
    the_strongest: {
        tag: '1 HP, Chú Lực chặn mọi sát thương', diff: 4,
        controls: [
            { input: 'TAP', name: 'Xanh', what: 'Đạn hút, tốn 15 Chú Lực' },
            { input: 'TAP x2', name: 'Hắc Thiểm', what: '1.3 dame + choáng, hồi 6s' },
            { input: 'HOLD 1s', name: 'Đỏ', what: 'Tia đẩy mạnh, đứng yên 0.5s' },
            { input: 'HOLD 5s', name: 'Lãnh Địa', what: '(Evo 1) Địch câm lặng & chậm 5s' }
        ],
        passive: ['Chú Lực chặn sát thương — hết CL là chết', 'Giữ niệm mọc Khiên Chú Lực (đỡ đòn, vỡ thì mất khiên)'],
        evo: { e3: "Hắc Thiểm Liên Hoàn: Hắc Thiểm trúng -> nhấp trong 0.5s nối Hắc Thiểm miễn phí (tối đa 2)", e4: "Dịch Chuyển (CD 5s): giữ ←/→ nhảy 150px; không giữ: né đạn sát xe hoặc hiện ra đúng cột địch; Vô Hạn 0.3s, tàn ảnh Lam nuốt đạn, bắn 1s sau +25% dame. Nộ từ Chú Lực tiêu & đòn bị đỡ. HƯ THỨC: TỬ — CỰC ĐẠI (CL ≥60%): Lam kéo địch về tâm + nghiền đạn, rồi tia Tử rộng 100px xuyên sân 2.4 dame (báo trước 0.6s)", e1: 'Dùng Xanh+Đỏ -> mở Tím; mở Lãnh Địa', e2: 'Chú Lực nhiều & hồi nhanh', full: 'Xanh hút, Đỏ choáng, Tím xuyên' },
        tips: ['Giữ Chú Lực — đó là máu của bạn']
    },
    sniper: {
        tag: 'Đạn cực nhanh + tường chắn', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn Tỉa', what: 'Đạn 2 dame bay cực nhanh' },
            { input: 'HOLD', name: 'Dựng Tường', what: 'Tường chặn mọi đòn địch 5s' }
        ],
        passive: ['Đạn mình bay xuyên tường mình', 'Hết đạn nạp cả băng'],
        evo: { e3: "Lỗ Châu Mai: Đạn qua tường mình +40% dame, +30% tốc; chỉ nhận buff một lần.", e4: "Dời Tường: Dời tường gần nhất về trục xe (CD 6s). +12 Nộ/phát trúng, +6/đòn tường chặn. ĐIỂM ĐẦU (3.3s): ống ngắm bám địch, 3 phát xuyên tường báo đỏ 0.25s (né được), phát cuối Headshot x2 kết liễu ≤40%", e1: 'Tường HP x5, đạn qua không giảm dame', e2: '25% đạn thành tia Raycast', full: 'Tường không mục, cứng x7' },
        tips: ['Dựng tường trước rồi bắn từ sau']
    },
    cung: {
        tag: 'Cung 3 kiểu bắn + Thiên Tiễn', diff: 4,
        controls: [
            { input: 'TAP', name: 'Bắn Cung', what: 'Bắn theo kiểu đang chọn' },
            { input: 'HOLD 0.5s', name: 'Đổi Kiểu', what: 'Tụ Lực / Liên Hoàn / 3 Mũi' },
            { input: 'HOLD 2.5s', name: 'Ngắm Thiên Tiễn', what: 'Hồng tâm đuổi địch, nhả: tên từ trời' }
        ],
        passive: ['Nhạy Bén: tự né 1 đòn mỗi 8s'],
        evo: { e1: 'Tụ lực nhanh, Liên Hoàn 7, 3 Mũi -> 5', e2: 'Thiên Tiễn kéo Mưa Tên', e3: "Chuyển Thế: đổi kiểu sau khi đã bắn -> tung đòn đặc biệt của kiểu vừa rời (Phá Giáp Tiễn / Liên Châu / Quạt Tiễn) + cường hoá 3 phát kế tiếp (hồi 3s)", e4: "Lùi Bước Bắn Tỉa (CD 9s): lướt 80px, 3 mũi nhắm địch, bật Nhạy Bén ngay. Nộ từ né và Tụ Lực trúng. VẠN TIỄN XUYÊN VÂN: 3 Thiên Tiễn khoá đỏ 0.5s, mũi 3 kết liễu ≤25%", full: 'Vạn Tiễn: mưa tên khắp sân' },
        tips: ['Giữ 2.5s khi địch đang kẹt để ra Thiên Tiễn']
    },
    mirror: {
        tag: 'Bản sao đối xứng, hoán đổi', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn Đôi', what: 'Bản sao bắn cùng (50% dame)' },
            { input: 'HOLD 1s', name: 'Hoán Đổi', what: 'Đổi chỗ với bản sao' }
        ],
        passive: ['Bản sao luôn ở vị trí đối xứng'],
        evo: { e3: "Ảnh Kép: 1.5s bắn nhanh sau Đổi, mỗi viên kèm viên ảnh đối xứng 60% dame", e4: "Vỡ Gương (CD 10s): Đổi tức thì, chỗ cũ vỡ 6 mảnh kính. Nộ từ Ảnh trúng & Đổi. MÊ CUNG GƯƠNG: 5s, Xà Lim Gương 104px nhốt + làm chậm địch, đạn bạn dội vách, 3 bóng gương bắn quạt 55% + phản đạn, cuối chiêu Gương Vỡ 0.5 + 6% Max HP", e1: 'Đổi hồi 3s, sau đổi +tốc +dame', e2: 'Ảnh chiếu chia sát thương', full: 'Hoán đổi liên tục, Ảnh chiếu động luôn đối xứng địch (đánh trúng = dame lên địch)' },
        tips: ['Hoán đổi để né đạn sắp trúng']
    },
    sukuna: {
        tag: 'Chém Giải liên tục, tự hồi máu', diff: 4,
        controls: [
            { input: 'TAP', name: 'Giải', what: 'Nhát chém 0.3 dame, 9 CL' },
            { input: 'TAP x2', name: 'Hắc Thiểm', what: '1.1 dame + choáng, hồi 6s' },
            { input: 'HOLD 1.2s', name: 'Phản Chuyển', what: 'Hồi +0.6 HP, 22 CL' },
            { input: 'HOLD 1.5s', name: 'Fuga', what: '(Evo 1, CL ≥60) mũi tên lửa 2.1' }
        ],
        passive: ['Chú Lực là năng lượng tấn công', 'Giữ niệm mọc Khiên Chú Lực (đỡ đòn, vỡ thì mất khiên)'],
        evo: { e3: "Giải Lưới: chém Giải rồi giữ tiếp -> 3 nhát lưới chéo (tốn 3× CL)", e4: "Phách Thích Ứng (CD 9s): 0.3 + 8% Max HP, xuyên khiên. Nộ từ Chú Lực tiêu & Hắc Thiểm. TỨ THỦ LƯỠNG DIỆN (CL ≥60): 4s chân thân 4 tay vạch đường cắt dốc qua địch (báo trước 0.4s, lách ngang né) — mỗi nhát 0.35 + Vết Chém; cuối chiêu nổ mọi Vết Chém, kết liễu ≤ 25%", e1: 'Mở Fuga mũi tên lửa', e2: 'Chém to gấp đôi, phá đạn', full: 'Lãnh Địa + Nhát Chém Thế Giới' },
        tips: ['Chỉ hồi máu khi địch không bắn được bạn']
    },
    paradox: {
        tag: 'Bậc thầy thời gian — tua ngược', diff: 5,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Mỗi phát lặp lại 1 lần (Dư Âm)' },
            { input: 'HOLD 0.2s', name: 'Tua Ngược', what: 'Về quá khứ, giải hiệu ứng xấu' },
            { input: 'HOLD', name: 'Neo Thời Không', what: 'Giữ tới mốc cuối: đặt Neo 10s' }
        ],
        passive: ['Bóng 3s đi sau tái hiện phát bắn', 'Tua ngược để lại Vết Nứt khai hỏa'],
        evo: { e3: "Thời Khắc: đòn chí tử -> tua về 5s trước (1 lần/hiệp). Đạn trúng gây Nhiễu Loạn (chậm & giảm dame, 5 tầng, 2s/tầng); Dư Âm khắc Dấu Nhân Quả.", e4: "Quy Neo: Về Neo ngay, chưa có thì đặt Neo (CD 12s). +10 Nộ/lần tua, +4/Dư Âm trúng. THỜI KHÔNG NGHỊCH ĐẢO: tự kích khi dính đòn chí tử lúc Nộ đầy — tua cả ván về 10s trước + hồi đầy máu (mỗi lần hồi sinh, lần sau cần Nộ gấp đôi); hiệp quyết định: MỘT LẦN NỮA tua lại cả hiệp (1 lần/trận).", e1: 'Tích ấn -> Bóng Đứng + choáng', e2: 'Tua hồi 5.5s, kéo địch gây chậm', full: 'Vết nứt & bóng mạnh hơn nhiều' },
        tips: ['Đặt Neo khi đầy máu, tua về khi sắp chết']
    },
    magician: {
        tag: 'Phân ảnh & thoát chết ảo thuật', diff: 4,
        controls: [
            { input: 'TAP', name: 'Phóng Bài', what: 'Lá bài xoay' },
            { input: 'HOLD 0.5s', name: 'Phân Ảnh', what: 'Tạo bóng + khiên; đi = tàng hình' },
            { input: 'HOLD 1s', name: 'Đổi Chỗ', what: '(Evo 1) Đổi vị trí với phân ảnh' }
        ],
        passive: ['Thoát Chết: đòn chí mạng -> dịch chuyển (1/hiệp)', '≥2 bóng: địch thấy khiên & đạn giả'],
        evo: { e3: "Lá Bài Giấu Tay: phân ảnh bị phá nổ 2 lá bài về địch, choáng 0.5s", e4: "Màn Nhung (CD 13s): rèm 1.5s tàng hình, mở rèm xáo vị trí. Nộ từ phân ảnh bị bắn & Thoát Chết. ĐẠI DIỄN: MÀN BIẾN MẤT: 2.5s mưa mũ (0.4 dame, thả bồ câu tự đuổi) rồi Hộp Biến Mất nhốt 1.5s, nổ 1 + 8% Max HP, kết liễu ≤ 25%", e1: '3 lá bài nối đuôi, giữ 1s đổi chỗ', e2: 'Ảo Ảnh tự đánh, gây Suy Yếu', full: '2 Ảo Ảnh, thoát chết 2 lần' },
        tips: ['Đứng yên khi tạo bóng = vô địch ngắn']
    },
    inventor: {
        tag: 'Drone không kích + Linh Kiện', diff: 3,
        controls: [{ input: 'TAP', name: 'Bắn thường', what: 'Drone tự không kích địch' }],
        passive: ['Nhặt Linh Kiện để nâng cấp ở Chợ LK'],
        evo: { e3: "Drone 1021: drone +50% Máu +40% dame, drone & xe kháng EMP + mọi khống chế; giữ Bắn lái drone bằng ←/→ (60% dame)", e4: "Drone Cảm Tử (CD 12s): drone lao vào địch nổ 2 dame, hồi sinh 4s. Nộ từ Linh Kiện & drone trúng. PHÁT MINH THẾ KỶ: 6s lưới sét Tesla, cột sét choáng 0.6s", e1: 'Drone 75% chỉ số, thêm LK', e2: '2 Drone, mở Khiên Drone', full: 'Phi đội drone' },
        tips: ['Phá thùng & xe tiền để kiếm LK']
    },
    shadow_hunter: {
        tag: 'Tàng hình rồi đánh cường hóa', diff: 2,
        controls: [
            { input: 'TAP', name: 'Vô Hình', what: '+40% tốc, +50% dame' },
            { input: 'TAP lại', name: 'Đòn Cường Hóa', what: 'Gây chảy máu & chậm' }
        ],
        passive: ['Máu thấp (2 HP) — sống nhờ tàng hình'],
        evo: { e1: 'Đòn xuyên thấu, làm mù HUD địch', e2: 'Vào vô hình đầy đạn, rải bẫy', e3: "Dấu Máu: Chảy Máu 1.5s, Đòn Cường Hoá tự lái về kẻ đang chảy máu, +30% dame lên kẻ đó", e4: "Màn Đêm (CD 14s): bóng tối nửa sân địch 2.5s, đạn bạn ẩn trong đêm. Nộ từ Đòn Cường Hoá trúng. SĂN ĐÊM: 5s vô hình, nhấp = Đòn Cường Hoá, chảy máu liên tục, kết liễu ≤25% đang chảy máu", full: 'Sát thủ bóng đêm' },
        tips: ['Áp sát khi đang vô hình']
    },
    shortgunATK: {
        tag: 'Lao áp sát rồi nổ nón', diff: 3,
        controls: [
            { input: 'TAP', name: 'Đột Kích', what: 'Lao áp sát rồi nón bộc phá' },
            { input: 'TAP x2', name: 'Bắn Đôi', what: 'x2 đạn & x2 dame' }
        ],
        passive: ['Phá vật thể hồi 1 đạn'],
        evo: { e3: "Rút Lui Chiến Thuật: giữ Bắn sau nón -> bật về chỗ cũ, bắn 1 viên ngắm địch", e4: "Đột Kích Thẳng (CD 10s): lướt về cột địch + Xung Phong. Nộ từ nón trúng. CHIẾN TRANH CHỚP NHOÁNG: 4s mỗi nhấp là lao + nón, kết liễu ≤30%", e1: 'Đạn Đốt, để lại Biển Lửa', e2: 'Xác địch thành đạn pháo nổ', full: 'Rồng lửa cận chiến' },
        tips: ['Nón có cảnh báo — dùng khi địch kẹt']
    },
    thunder: {
        tag: 'Ném thương sét, Lôi Trảm', diff: 5,
        controls: [
            { input: 'TAP', name: 'Phóng Thương', what: 'Cắm tường nổ (3 cây)' },
            { input: 'HOLD 0.5s', name: 'Thu Thương', what: 'Giữ 0.5-1s: thu thương về' },
            { input: 'HOLD 1s', name: 'Lôi Trảm', what: 'Chém tại mỗi cây thương (hồi 12s, Evo 2: 8s)' }
        ],
        passive: ['Lôi Minh 3/3 -> Thiên Kiếp: lao sét & giáng trời', 'Mất hết thương: hồi sau 5s'],
        evo: { e3: "Lưới Dẫn Lôi: thương cắm nối dây sét, phá đạn địch, chạm dây 0.2 dame", e4: "Triệu Thương (CD 9s): thu thương tức thì + 1 Lôi Minh. Nộ từ Lôi Minh & thương trúng. LÔI ĐỘN VẠN DẶM: 3s bất tử nhảy sét 0.6 dame, kết thúc Thiên Lôi Giáng", e1: 'Nổ & Lôi Trảm gây choáng', e2: 'Thương còn lại chém phụ, Lôi Trảm hồi 8s', full: 'Lôi Vực + sét trời ngẫu nhiên' },
        tips: ['Cắm nhiều thương rồi mới Lôi Trảm']
    },
    magnet: {
        tag: 'Cột từ trường hút / đẩy', diff: 4,
        controls: [
            { input: 'TAP', name: 'Cột Từ', what: 'Cắm cột, địch bị hút/đẩy' },
            { input: 'HOLD 0.4s', name: 'Đổi Cực', what: 'Âm (+) / Dương (-)' },
            { input: 'TAP', name: 'Lướt Cực Tính', what: 'Có cột/ấn khác cực: lao húc' }
        ],
        passive: ['Đạn trúng gắn Ấn Từ 6s', 'Bạn không bị từ trường mình tác động'],
        evo: { e3: "Lá Chắn Từ: đạn địch trong vùng cột cùng cực bị bẻ lệch khỏi xe", e4: "Đảo Cực Toàn Sân (CD 7s): đảo cực mọi cột & Ấn Từ. Nộ từ Lướt Cực Tính & Ấn Từ. SIÊU HỐ TỪ: 3s hút về tâm làn địch rồi nổ đẩy văng, va tường +1 dame", e1: 'Từ trường giật điện, húc mạnh hơn', e2: '3 cột, lực x1.5', full: '4 cột, từ trường cực rộng' },
        tips: ['Khác cực hút, cùng cực đẩy']
    },
    evolution: {
        tag: 'Ăn rương để mạnh mãi mãi', diff: 2,
        controls: [{ input: 'TAP', name: 'Bắn thường', what: '1 viên — chủ yếu để phá rương' }],
        passive: ['Phá rương / xe tiền -> chỉ số vĩnh viễn', 'Có Rương Giả (Mimic)'],
        evo: { e1: 'Nhiều rương hơn, chỉ số +30%', e2: 'Mảnh Mimic x2, gây full dame', full: 'Late game bất khả chiến bại' },
        tips: ['Đầu game né đòn, farm thật nhiều']
    },
    death_lock: {
        tag: 'Xích trói, khóa cơ động', diff: 2,
        controls: [{ input: 'TAP', name: 'Đạn Cấm Chế', what: 'Tạo Lồng Xích hút & giam địch' }],
        passive: ['4 tầng ấn: tầng 3 choáng 1.5s + cấm lướt', 'Địch trong lồng không lướt/dịch chuyển'],
        evo: { e1: 'Ấn kéo dài 8s', e2: 'Xích kéo mạnh, lồng hẹp', full: 'Ấn 12s, lồng 100px' },
        tips: ['Khắc chế tướng cơ động']
    },
    creator: {
        tag: 'Ụ súng, khiên thép, drone', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn thường', what: 'Ụ súng & drone tự đánh' },
            { input: 'HOLD 0.25s', name: 'Khiên Thép', what: 'Dựng khiên chắn đạn 5 HP' }
        ],
        passive: ['Tối đa 2 Ụ Súng Tự Ngắm'],
        evo: { e1: 'Ụ x2 dame, khiên 10 HP', e2: 'Sau 10s có Robot Chiến Đấu', full: 'Xưởng máy tự động' },
        tips: ['Núp sau khiên thép để ụ súng làm việc']
    },
    necromancer: {
        tag: 'Triệu hồi vong linh, linh hồn đỡ đòn', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn thường', what: 'Nhả sớm (<0.5s)' },
            { input: 'HOLD 0.5s', name: 'Vong Linh 2', what: 'Nhả ở 0.5-1s, tốn 2 Linh Hồn' },
            { input: 'HOLD 1s', name: 'Vong Linh 3', what: 'Nhả ở 1-1.5s, tốn 4 Linh Hồn' }
        ],
        passive: ['1 HP nhưng có 6 Linh Hồn làm giáp'],
        evo: { e1: 'Hồi 3 Linh Hồn mỗi 3s', e2: '+4 Linh Hồn, quái mạnh hơn', full: 'Đạo quân vong linh' },
        tips: ['Đừng tiêu hết Linh Hồn — đó là máu']
    },
    genius: {
        tag: 'Gom bánh răng, lái Mecha', diff: 4,
        controls: [
            { input: 'TAP', name: 'Bắn thường', what: 'Nhặt bánh răng & linh kiện' },
            { input: 'HOLD 0.67s', name: 'Lái Mecha', what: 'Đủ bánh răng: gọi Mecha' }
        ],
        passive: ['Mở Chợ Đen nâng cấp Robot'],
        evo: { e1: 'Mecha rẻ hơn, hồi năng lượng', e2: 'Mecha xuyên + 4 module tự động', full: 'Mecha tối thượng' },
        tips: ['Farm đủ bánh răng rồi mới lái']
    },
    kiem_khach: {
        tag: 'Luyện kiếm, mạnh dần vĩnh viễn', diff: 3,
        controls: [{ input: 'TAP', name: 'Phi Kiếm', what: 'Bắn phi kiếm 1.2 dame' }],
        passive: ['Mất khiên -> Tập Trung 3s né mọi đòn', 'Làm Bài Tập Luyện Kiếm để tăng sức mạnh'],
        evo: { e1: 'Bài tập dễ 50%, Tập Trung 5s', e2: '+1 ô bài tập, đầu hiệp 1 khiên', full: 'Bài tập cuối -> Hóa Thần' },
        tips: ['Xem bài tập và chơi theo yêu cầu']
    },
    sprayer: {
        tag: 'Phun Lửa / Axit / Băng', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bật/Tắt Phun', what: 'Phun hình nón liên tục' },
            { input: 'HOLD 0.37s', name: 'Đổi Chất', what: 'Lửa → Axit → Băng' }
        ],
        passive: ['Lớp phủ 100% -> Nổ / Câm Lặng / Đóng Băng', 'Đổi chất xoay vòng để dồn tầng Ngấm'],
        evo: { e1: 'Hồi năng lượng nhanh 50%', e2: 'Để lại vũng, lớp phủ bám lâu', full: 'Phun cả 3 chất cùng lúc' },
        tips: ['Khi phun bạn chạy chậm — chọn thời điểm']
    },
    customize: {
        tag: 'Tự lắp ghép xe theo ý', diff: 3,
        controls: [{ input: 'TAP', name: 'Bắn', what: 'Tùy Lối Bắn bạn đã lắp' }],
        passive: ['Mỗi hiệp nhận Điểm Tùy Chỉnh', 'Lắp Lối Bắn, Dạng Đạn, Tính Chất'],
        evo: { e1: 'Mô-đun +1 cấp, mở mô-đun VIP', e2: 'Hiệu ứng +30%, +1 điểm/hiệp', full: 'Chọn 1 Nội Tại Độc Quyền' },
        tips: ['Tập trung nâng 1-2 mô-đun mạnh']
    },
    kiem_su: {
        tag: 'Phi kiếm Ngũ Hành ngẫu nhiên', diff: 3,
        controls: [
            { input: 'TAP', name: 'Phi Kiếm', what: 'Kim/Mộc/Hỏa/Thổ/Thủy ngẫu nhiên' },
            { input: 'HOLD 0.25s', name: 'Đổi Kiếm', what: '(Evo 1) Đổi viên hiện tại & kế tiếp' }
        ],
        passive: ['Kim tiền, Mộc trói, Hỏa nổ, Thổ đá, Thủy hồi máu'],
        evo: { e1: 'Nguyên tố mạnh hơn, đổi thứ tự kiếm', e2: '2 kiếm liên tiếp tạo phản ứng', e3: "Ngũ Hành Hộ Thể: mỗi nguyên tố trúng thêm 1 hạt quanh xe, đủ 5 hạt -> Khiên Ngũ Hành 1 máu", e4: "Vòng Tương Sinh (CD 12s): 5 phi kiếm Mộc→Hỏa→Thổ→Kim→Thủy cùng lúc. Nộ từ phản ứng nguyên tố. NGŨ HÀNH ĐẠI TRẬN: 5 trụ quanh địch kích lần lượt 4s, trụ Kim kết liễu ≤25%", full: 'Kiếm hộ tống, phản ứng mạnh' },
        tips: ['Xem màu kiếm kế tiếp trước khi bắn']
    },
    revolver: {
        tag: 'Ổ 6 viên, viên thứ 6 chí mạng', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn Xuyên', what: 'Viên 6 là đạn đồng x2, xuyên khiên' },
            { input: 'HOLD 0.4s', name: 'Quạt Cò', what: 'Khóa 1s rồi xả hết ổ' }
        ],
        passive: ['Chỉ nạp khi bắn cạn ổ (1.8s)'],
        evo: { e3: 'Xoay Ổ: nhấp đúp nhảy thẳng tới viên 6 (đạn đồng); 1+3 viên nhảy tới nổ lớn + choáng.', e4: 'Nạp Một Tay (CD 9s), viên đầu là đạn đồng; GIỜ NGỌ cần ổ đầy: 6 hồng tâm tự trúng, kết liễu ≤35% (2+4 hồi ổ, 1234: 12 hồng tâm, ≤40%).', e1: 'Đạn có thể nổ, viên 6 nổ choáng', e2: 'Nạp 0.9s, trúng 6/6 hồi ổ', full: 'Ổ Ngũ Sắc, Quạt Cò gấp đôi' },
        tips: ['Đếm đạn — giữ viên 6 cho lúc chắc trúng', 'Evo 3: nhấp đúp khi địch đứng yên để lấy ngay đạn đồng. Evo 4: Q hoặc / nạp lại ổ; đầy Nộ và ổ đầy: GIỜ NGỌ.']
    },
    dj: {
        tag: 'Bấm theo nhịp nhạc', diff: 4,
        controls: [
            { input: 'TAP', name: 'Đúng Nhịp', what: 'Bấm khi nút ĐỎ: sóng âm, +Combo' },
            { input: 'HOLD 0.4s', name: 'Đổi Bản Nhạc', what: 'Dễ / Trung Bình / Khó' }
        ],
        passive: ['Sai nhịp / lỡ nhịp: đứt Combo', 'Combo tăng tốc & dame, 30 combo +khiên'],
        evo: { e1: 'Được sai 3 lần mới mất Combo', e2: 'Combo mở xuyên, nổ, vùng, hitscan', full: 'Sẵn 30 combo, 2 loa bắn phụ' },
        tips: ['Mới chơi chọn bản Dễ']
    },
    steel_hook: {
        tag: 'Móc xích nảy tường, kéo địch', diff: 4,
        controls: [
            { input: 'TAP', name: 'Phóng Móc', what: 'Móc lắc trái-phải, xích nảy tường' },
            { input: 'HOLD 0.4s', name: 'Tụ Mốc', what: 'Mỗi 0.4s +1 mốc (tối đa 4), +2 nảy' },
            { input: 'TAP lại', name: 'Đu / Kéo', what: 'Móc dừng: đu tới hoặc kéo địch về' },
            { input: 'HOLD 0.75s', name: 'Cắt Xích', what: 'Móc đã neo: cắt và phóng lại' }
        ],
        passive: ['Đầu móc có máu — bị bắn trúng sẽ đứt xích'],
        evo: { e1: 'Đu & kéo nhanh, tối đa 15 nảy', e2: 'Móc to, móc phụ ném xe tiền', full: '3 móc cùng lúc, x2 Max HP' },
        tips: ['Tụ mốc có đường đỏ cảnh báo — địch né được']
    },
    flower_shadow: {
        tag: 'Vũ công hoa: 3 điệu múa', diff: 5,
        controls: [
            { input: 'TAP', name: 'Múa', what: 'Dùng Vũ Điệu đang chọn' },
            { input: 'HOLD 0.25s', name: 'Đổi Vũ Điệu', what: 'Khai → Phá → Thiên' },
            { input: '←/→', name: 'Lái Vòng (Thiên)', what: 'Trên trời lái vòng, nhấp để đáp' }
        ],
        passive: ['Khai 10%: cánh hoa · Phá 25%: lướt · Thiên 50%: giáng', 'Tiêu 75% Hoa -> Bách Hoa Nở Rộ'],
        evo: { e1: 'Kho Hoa 200%, Bóng Hoa lặp điệu', e2: 'Cánh làm chậm, Phá chém đạn', full: 'Hoa vô hạn, 2 Bóng Hoa' },
        tips: ['Rải Khai trước, Thiên đáp choáng để kết']
    },
    kiem_vu: {
        tag: 'Phóng kiếm & phản đạn khi đứng yên', diff: 4,
        controls: [
            { input: 'TAP', name: 'Phóng Kiếm', what: 'Kiếm bay tới trục X của địch' },
            { input: 'TAP lại', name: 'Thu Kiếm', what: 'Kéo kiếm về, gây dame lượt về' }
        ],
        passive: ['Đứng yên tích Tâm Định -> phản đạn', 'Phản đạn đầy Sát Ý -> Tâm Kiếm xuyên'],
        evo: { e1: 'Tâm Định nhanh, kiếm cắm làm chậm', e2: 'Tập Trung 1s, đạn phản bay thẳng', full: 'Vạn Kiếm: kiếm phụ tấn công' },
        tips: ['Máu rất thấp (1.5) — đứng yên đúng lúc để phản']
    },
    t_zero: {
        tag: 'Robot 3 Thiết Luật: Thủ/Công/Thiên', diff: 4,
        controls: [
            { input: 'TAP', name: 'Dùng Luật', what: 'Ném khiên / Đấm lao / Bay lên' },
            { input: 'HOLD 0.25s', name: 'Đổi Luật', what: 'THỦ → CÔNG → THIÊN' },
            { input: '←/→', name: 'Lái Tâm (Thiên)', what: 'Trên trời lái tâm, nhấp để đáp' }
        ],
        passive: ['Khiên trên tay phản đạn địch', 'Nhặt lại khiên: nổ 70px, 0.35 dame + choáng nhẹ 0.4s địch gần (hồi 2.5s), chống đạn 0.5s', 'Bay lên tốn NL gấp đôi mỗi 2.5s; lúc cất cánh & hạ về làn vẫn trúng đòn'],
        evo: { e1: 'Hồi NL nhanh, mọi chiêu rẻ hơn', e2: 'Khiên vệt điện, đấm sóng xung kích', full: 'Tên lửa tầm nhiệt + không kích' },
        tips: ['Đáp xuống sớm trước khi hết năng lượng', 'Combo: ném khiên trúng địch -> đổi CÔNG -> lao lên chụp khiên ngay cạnh địch để nổ choáng']
    },
    raven_oca: {
        tag: 'Xạ thủ + chim Oca săn mồi', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Tiểu Liên: loạt 3 · Sniper: ngắm 0.4s' },
            { input: 'HOLD 0.4s', name: 'Đổi Súng', what: 'Sang SMG: lướt · Sang Sniper: bom khói' }
        ],
        passive: ['Oca tàng hình lao cắn (SMG)', 'Oca đánh dấu: Sniper tự khóa (Sniper)'],
        evo: { e1: 'Chảy máu, khói 4s, đổi súng đầy băng', e2: 'Oca thả bom, Sniper Trọng Thương', full: 'Oca bất tử, khóa mục tiêu vĩnh viễn' },
        tips: ['Đứng trong khói để né mọi đạn']
    },
    lazer_beam: {
        tag: 'Giữ chiếu tia laser liên tục', diff: 2,
        controls: [{ input: 'HOLD 0.5s', name: 'Chiếu Tia', what: 'Tụ 0.5s, cảnh báo 0.5s, rồi chiếu' }],
        passive: ['Chiếu tia đi chậm, tụt Năng Lượng', 'Tường Sniper chặn tia'],
        evo: { e3: "Bẻ Tia: tia tự bẻ theo địch tối đa ±22°", e4: "Tụ Quang Nổ (CD 10s): NL còn lại thành cầu sáng. NHẬT THỰC: vòng sáng bám địch, kết liễu ≤20% đứng trong 1s", e1: 'Khởi động chỉ 0.125s', e2: 'Tia to dần, dame tới x2.5 + Đốt', full: 'Không giảm tốc, tia bùng nổ' },
        tips: ['Bám theo địch khi chiếu', "Evo 4: chiếu tia tới khi còn ~50% NL rồi bấm Q hoặc / để xả cầu sáng; đầy Nộ: NHẬT THỰC buộc địch chạy khỏi vòng sáng."]
    },
    healer: {
        tag: 'Tự hồi máu, máu thành đạn mạnh', diff: 2,
        controls: [
            { input: 'TAP', name: 'Đạn Hấp Huyết', what: '+0.25 HP khi trúng (hồi 20s)' },
            { input: 'AUTO', name: 'Đạn Cường Hóa', what: 'Đầy Năng Lượng: phát nổ lan mạnh' }
        ],
        passive: ['3s không mất máu: +0.5 HP'],
        evo: { e3: "Kim Đảo Mệnh: +2 Max HP dự trữ máu. Giữ 0.5s, nhả: đổi 0.5 HP thành kim 1 dame xuyên khiên; không tự hạ dưới 1 HP.", e4: "Truyền Máu Khẩn: Hồi ngay 1 HP (CD 16s); Năng Lượng Sinh Mệnh ≥50% thì nạp đầy. +10 Nộ/0.5 HP hồi thực. SINH TỬ ĐẢO NGƯỢC: 4s hồi máu địch thành dame, dame địch nhận hồi bạn 50%.", e1: 'Máu dư thành Giáp Trắng', e2: 'Mỗi lần hồi bắn Tia Xung', full: 'Cướp máu hồi của địch' },
        tips: ['Né đòn để kích hoạt hồi máu']
    },
    chrononeo: {
        tag: 'Hai thế: đạn đồng & đạn nhanh', diff: 4,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Chrono: x1.5 xuyên · Neo: 2 viên nhanh' },
            { input: 'HOLD 0.4s', name: 'Đổi Thế', what: 'Hồi 6s, mỗi thế 1 băng riêng' }
        ],
        passive: ['Giữ 1 thế 4s -> Thời Khắc cường hóa', 'Farm thùng/xe tiền: băng tăng vĩnh viễn'],
        evo: { e3: "Dư Âm Thời Đại: đổi thế bắn miễn phí loạt của thế cũ, đổi thế -1.5s", e4: "Song Thời Đại (CD 14s): 3s cả 2 thế. HỘI TỤ THỜI KHÔNG: radar + Mưa Đạn + Ảnh Chiếu", e1: 'Thời Khắc 2.5s, đổi thế đầy băng', e2: 'Thêm đạn đầu hiệp, Liên Xạ nổ choáng', full: 'Phân Thân + bão đạn Liên Hoa' },
        tips: ['Đổi thế ngay sau Thời Khắc để nạp đầy', "Evo 3: đổi thế thường xuyên hơn — mỗi lần đổi là 1 loạt miễn phí. Evo 4: bấm Q hoặc / khi băng còn đầy để nhân đôi hỏa lực."]
    },
    gemini: {
        tag: 'Hai xe song sinh, cứu nhau', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Alpha & Beta trúng liên tiếp -> nổ +50%' },
            { input: 'HOLD 0.4s', name: 'Chuyển Giao', what: 'Đổi điều khiển sang xe kia' }
        ],
        passive: ['Tính cách AI: ALPHA liều, áp sát, XẢ ĐẠN, chơi gần bạn, cứu muộn — BETA ép góc, GIỮ ĐẠN chờ chắc trúng, tách xa, ưu tiên cứu & né', 'Xe kia do AI lái, tự né', 'Gục: đứng trong Vòng Cứu 2s để hồi sinh'],
        evo: { e3: "Lá Chắn Song Sinh: 2 xe ≤100px chia đôi sát thương, Song Hưởng +80%", e4: "Cộng Hưởng Cưỡng Bức (CD 12s): 3s tự kích Song Hưởng. NHẤT THỂ 6s: nhập 2 xe, HP gộp, bắn đôi", e1: 'AI phối hợp, Chuyển Giao 1.2s', e2: 'Mạnh dần theo thời gian & hiệp', full: 'AI tối thượng, tự khởi động lại' },
        tips: ['Chỉ thua khi CẢ HAI cùng gục', "Evo 3: giữ 2 xe gần nhau để chia sát thương. Evo 4: đầy Nộ khi Bản Sao còn đứng mới tung được NHẤT THỂ."]
    },
    blood_lord: {
        tag: 'Máu là sức mạnh — hút máu, 4 dạng huyết', diff: 5,
        controls: [
            { input: 'TAP', name: 'Ra Chiêu', what: 'Theo dạng đang chọn (huy hiệu cạnh xe)' },
            { input: 'HOLD 0.25s', name: 'Đổi Dạng', what: 'Đổi 1 dạng / lần giữ — thả nút mới đổi tiếp' },
            { input: '←/→', name: 'Bóng Ma', what: 'Cầu ≥50%: bay lên lái vòng, nhấp đáp' }
        ],
        passive: ['Hút máu 10% mọi sát thương', 'Huyết Tế: +5% hút máu mỗi 2 Max HP thưởng', 'Bầy Dơi / Đại Tiệc Máu: vùng tròn lớn, hút máu thêm'],
        evo: { e3: "Hiến Huyết: trả máu cho kỹ năng -> +30% Bể Máu", e4: "Rút Huyết Ngay (CD 14s): Bể Máu -> HP ngay. HUYẾT NGUYỆT: Bể không trần, kết bằng Huyết Cầu, kết liễu ≤25%", e1: 'Bể Máu nhanh, chí tử hóa dơi né', e2: '+2 Max HP, chiêu tốn ít máu, vùng rộng', full: 'Hồi sinh 1 lần khi Bể Máu đầy' },
        tips: ['Mua Giáp tăng Max HP -> hút máu nhiều hơn', 'Tích đầy Bể Máu rồi tung Huyết Cầu', "Evo 3: Huyết Tiễn / Huyết Phá liên tục để đầy Bể nhanh rồi tung Huyết Cầu. Evo 4: bấm Q hoặc / khi máu thấp để hồi ngay."]
    },
    berserker: {
        tag: 'Càng mất máu càng mạnh', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn nhấp', what: 'Trên 50% HP' },
            { input: 'HOLD', name: 'Sấy Liên Thanh', what: '≤50% HP: giữ bắn càng lâu càng nhanh' }
        ],
        passive: ['≤75% / ≤50% / ≤25% HP: mạnh dần', 'Huyết Chiến đầy: không chết khi nhận đòn chí tử'],
        evo: { e3: "Tự Rạch: Nhấp đúp (hồi 1s): mất 0.5 HP, không dưới 1; +12 Huyết Chiến và chuẩn bị Huyết Đạn.", e4: "Gào Thét: Hưởng buff mốc ≤25% trong 4s (CD 18s). Nộ từ dame nhận x1.5 và dame gây. CUỒNG HUYẾT VÔ TẬN cần HP≤50%: vào Huyết Chiến, giữ thanh 100 bốn giây, mỗi hit hồi 0.1 HP; Huyết Đạn kết liễu ≤20%.", e1: 'Cuồng Chiến x1.5, tản nhiệt nhanh', e2: 'Huyết Chiến dựng tường nhốt địch', full: 'Tàn Hơi: 2 lần không chết/hiệp' },
        tips: ['Sấy 3-4s là quá nhiệt — nhả nút nghỉ']
    },
    kazuki: {
        tag: 'Song kiếm combo A/B', diff: 5,
        controls: [
            { input: 'TAP', name: 'Tả Trảm [A]', what: 'Kiếm khí nón, gạt đạn nhỏ' },
            { input: 'HOLD 0.25s', name: 'Hữu Trảm [B]', what: 'Giữ rồi nhả: nhát chém rộng' },
            { input: 'HOLD 0.6s', name: 'Nghịch Trảm', what: 'Thủ thế đỡ đòn, choáng 1s' }
        ],
        passive: ['2 nhịp (AA/AB/BA/BB) -> Kiếm Thế Quyết', '≥5 Kiếm Ý -> Loạn Vũ Hư Ảnh'],
        evo: { e3: "Tàn Ảnh Kiếm: Hư Ảnh lặp lại Kiếm Thế Quyết 50%", e4: "Nhất Niệm (CD 12s): Kiếm Thế Quyết ngay theo hướng. VÔ TƯỚNG KIẾM VỰC: 4 thế x3 nguồn, kết liễu ≤25%", e1: 'Ý Niệm hồi nhanh, chiêu rẻ 25%', e2: 'Mỗi combo thêm hiệu ứng', full: 'Sẵn 5 Kiếm Ý, Trảm Vực' },
        tips: ['Nghịch Trảm đúng lúc địch bắn = choáng', "Evo 4: giữ ← rồi bấm Q hoặc / để ra Toàn Phong, giữ → để ra Thập Tự; để dành Kiếm Ý 5 cho Kiếm Vực."]
    },
    tsukiyo: {
        tag: 'Nhẫn giả 3 phong cách', diff: 4,
        controls: [
            { input: 'TAP', name: 'Ra Chiêu', what: 'Phi Tiêu / Hỏa Cầu / Lướt Chém' },
            { input: 'HOLD 0.75s', name: 'Đổi Phong Cách', what: 'Kỹ Thuật → Bí Thuật → Tất Sát' }
        ],
        passive: ['Phi tiêu trúng hồi Nội Năng', 'Mọi món chân đều tính: Tốc / Công / Thủ -> mở nhánh Nhẫn Đạo', 'Đổi phong cách: đòn kế tiếp +30% dame, hoàn 30% Nội Năng'],
        evo: { e3: "Liên Hoàn Nhẫn Thuật: 2 phong cách liền tay -> phi tiêu lửa, 3 -> thêm lướt chém", e4: "Phi Lôi Thần (CD 10s): kunai, bấm lại dịch chuyển chém. NGUYỆT ẢNH: 5 lướt Tất Sát, kết liễu ≤25%", e1: 'NN 150, rẻ 25%, đổi 0.5s', e2: 'Nhẫn Đạo dễ, +HP +dame', full: 'Đỉnh Cao Nhẫn Giả' },
        tips: ['Phi tiêu trúng để nuôi Nội Năng', 'Xoay Kỹ Thuật -> Bí Thuật -> Tất Sát liên tục để luôn có đòn +30%', 'Mua chân Thủ/Công/Tốc đủ loại để mở sớm cả 3 mốc Nhẫn Đạo', "Evo 4: bấm Q hoặc / ném kunai, chờ trúng rồi bấm lần nữa để dịch chuyển chém ngay trước mặt địch."]
    },
    joker: {
        tag: 'Ném bài may rủi, 5% JOKER', diff: 3,
        controls: [
            { input: 'TAP', name: 'Phi Bài', what: '♥ hồi ♦ tiền ♣ nổ ♠ xuyên 🃏 cả 4' },
            { input: 'HOLD 0.35s', name: 'Tráo Bài', what: 'Lướt ngắn + đổi lá kế tiếp' }
        ],
        passive: ['Lá Bài A: buff chất khắc vai trò địch', 'Thoát Hiểm: né đòn chí tử 1 lần/hiệp'],
        evo: { e1: '10 lá, ném 2 lá, Joker Đỏ/Đen', e2: 'Joker chép vai trò địch', full: 'Phán Quyết Joker: -50% máu' },
        tips: ['Xem lá kế trên nút Bắn, tráo nếu xấu']
    },
    juggernaut: {
        tag: 'Miễn nhiễm mọi khống chế', diff: 2,
        controls: [
            { input: 'TAP', name: 'Đạn Phá Xiềng', what: 'Có Bá Khí: đạn to, xuyên khiên' },
            { input: 'HOLD 0.5s', name: 'Giáp Phản Chấn', what: '1.5s giảm 40% st, hồi 6s' }
        ],
        passive: ['Miễn Chậm, Choáng, Trói, Câm Lặng...', 'Hấp thụ khống chế -> +HP, +tốc, +Bá Khí'],
        evo: { e1: 'Giảm DoT 25%, miễn nhiễm nạp đạn', e2: 'Trả ngược khống chế lên địch', e3: "Bá Khí Chồng Chất: tối đa 5 Bá Khí, từ tầng 3 Đạn Bá Khí xuyên tường", e4: "Gầm Uy (CD 12s): ngắt tụ lực/cảnh báo địch, hất đạn gần, +1 Bá Khí. Nộ từ MIỄN NHIỄM. BÁ THỂ GIÁNG LÂM: 4s khổng lồ, đạn Bá Khí tối đa, −60% st nhận, PHÁ XIỀNG ≤20%", full: 'Đạn Bá Khí không thể cản phá' },
        tips: ['Khắc chế tướng khống chế']
    },
    cluster_gun: {
        tag: 'Đạn tách thành nhiều mảnh', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Phân Mảnh tách ở giữa sân' },
            { input: 'TAP lại', name: 'Tách Sớm', what: 'Đạn bay 0.25s: nhấp để tách ngay' },
            { input: 'HOLD 0.4s', name: 'Đổi Chế Độ', what: 'Phân Mảnh / Dễ Vỡ' }
        ],
        passive: ['Dễ Vỡ: địch bắn trúng -> nổ 8 mảnh'],
        evo: { e1: 'Mảnh bay nhanh hơn 50%', e2: '5 / 12 mảnh, nảy tường', e3: "Lái Mảnh: giữ Bắn khi đạn đang bay, ←/→ chọn hướng toả, nhả = tách", e4: "Tách Dây Chuyền (CD 10s): mọi mảnh đang bay tách 3. Nộ từ mảnh trúng & Dễ Vỡ nổ. SAO CHỔI PHÂN MẢNH: viên mẹ giữa sân nhả mảnh 3s", full: '36 mảnh 360° khắp sân' },
        tips: ['Dùng Dễ Vỡ với địch hay bắn đạn']
    },
    clone: {
        tag: 'Tạo quân đoàn bản sao', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Clone bắn dồn theo bạn' },
            { input: 'HOLD 1s', name: 'Tạo Clone', what: 'Giữ tiếp: mỗi 1s thêm 1 (tối đa 6)' }
        ],
        passive: ['Clone tự né, tản quanh địch', 'Clone bị hạ: bạn mất 50% máu clone'],
        evo: { e1: 'Clone Hoàn Hảo — hồi sinh vào nó', e2: 'Clone mạnh, miễn phản phệ 2 lần', full: '2 Clone Hoàn Hảo, AI Huyền Thoại' },
        tips: ['Đừng tạo quá nhiều khi địch có nổ lan']
    },
    jet_pilot: {
        tag: 'Tách đôi: Chân + Phi Ảnh bay', diff: 4,
        controls: [
            { input: 'TAP', name: 'Tên Lửa', what: '1 tên lửa + 2 đạn phụ' },
            { input: 'HOLD 0.5s', name: 'Cất Cánh', what: 'Tách đôi (đã tách: đổi điều khiển)' },
            { input: 'HOLD 1s', name: 'Hợp Nhất', what: 'Thả thảm bom rồi ghép lại, +khiên' }
        ],
        passive: ['Phi Ảnh bay trên trời, miễn đạn', 'Bom có vòng cảnh báo 1s'],
        evo: { e1: '+15% dame, bom để vệt lửa', e2: 'AI luôn bật cả khi bạn lái', full: '10 HP, hồi chiêu ngắn, bom dày' },
        tips: ['Cất cánh để né khi bị dồn ép']
    },
    tat_sat: {
        tag: 'Tụ lực 3 mốc, nhất kiếm tất sát', diff: 4,
        controls: [
            { input: 'HOLD <2.25s', name: 'Lướt Chém', what: 'Nhả 1-49%: vùng đỏ nổ' },
            { input: 'HOLD 2.25s', name: 'Phân Ảnh', what: 'Nhả 50-85%: phân ảnh đoạt mệnh' },
            { input: 'HOLD 3.9s', name: 'Nhất Kiếm', what: 'Nhả 86-100%: chém hitscan x6' }
        ],
        passive: ['Tụ đầy 100% mất 4.5s'],
        evo: { e1: 'Tụ đầy 3.5s, giảm st khi tụ', e2: 'Mỗi nhánh thêm hiệu ứng', full: 'Nhánh 3 từ 75%, chém hồi máu' },
        tips: ['Nhánh 3 có cột cảnh báo — chờ địch kẹt']
    },
    one_punch: {
        tag: 'Một đấm — càng ăn đòn càng mạnh', diff: 3,
        controls: [
            { input: 'TAP', name: 'Đấm Thường', what: 'Cột áp lực dọc sân, báo trước 0.53s' },
            { input: 'HOLD 1.25s', name: 'Đấm Nghiêm Túc', what: 'Thú Vị ≥65%: hitscan 1.8 xuyên tường (hồi 17s)' }
        ],
        passive: ['Bị đánh tích Thú Vị: tăng tốc, giảm st', '6s không bị đánh: Thú Vị hồi máu'],
        evo: { e3: "Chạy Bộ Mỗi Ngày: Di chuyển liên tục 3s tăng 5% Thú Vị; giảm 2 Max HP.", e4: "Né Bình Thường: Bước ngang né 0.25s, +10% Thú Vị (CD 6s). +1 Nộ/1% Thú Vị tăng. ĐẤM NGHIÊM TÚC: CHẾT ĐI cần Thú Vị 100%, cảnh báo 0.8s rồi tia rộng 1/3 sân xuyên tường; kết liễu ≤50%, còn lại 3 dame.", e1: 'Nạp 2.0s, đấm bồi 4 luồng', e2: 'Khi tụ: ←/→ bật nhảy ngang', full: 'DEATH PUNCH: kết liễu ≤20% máu' },
        tips: ['Ăn vài đòn để có Thú Vị rồi Đấm Nghiêm Túc']
    },
    boomerang: {
        tag: 'Ném 2 boomerang, nhớ bắt lại', diff: 4,
        controls: [
            { input: 'TAP', name: 'Ném', what: 'Ném chiếc đang chọn' },
            { input: 'HOLD 0.4s', name: 'Đổi Chiếc', what: 'Trọng Luân (thẳng) / Nguyệt Luân (cung)' }
        ],
        passive: ['Bắt được khi bay về -> Hứng Khởi +20%', 'Để lọt -> rơi mất, hồi lâu'],
        evo: { e1: 'Đổi 0.25s, bắt dễ hơn, buff mạnh', e2: 'Ném 2 chiếc, giao cắt nổ bão', full: 'Boomerang tự về tay, phá đạn' },
        tips: ['Đứng đúng đường bay về để bắt']
    },
    arachnid: {
        tag: 'Tơ nhện quấn địch thành kén', diff: 3,
        controls: [
            { input: 'TAP', name: 'Đạn Tơ Độc', what: 'Để vùng tơ chậm 30%, +1 tầng' },
            { input: 'HOLD 0.5s', name: 'Cú Vồ', what: 'Lao lên cắn (hồi 9s)' }
        ],
        passive: ['4 tầng Tơ -> Hóa Kén choáng 1.75s', 'Vồ địch trong kén: xé kén, có thể xử tử'],
        evo: { e1: 'Chỉ cần 3 tầng, kén câm lặng', e2: '4 đạn, nở Nhện Con', full: 'Nữ Hoàng Nhện: xử tử 25%' },
        tips: ['Bọc kén rồi mới Cú Vồ']
    },
    psychokinesis: {
        tag: 'Bắt đạn địch rồi ném trả', diff: 4,
        controls: [
            { input: 'TAP', name: 'Đạn Niệm Lực', what: 'Lơ lửng 0.45s rồi vút đi' },
            { input: 'HOLD 1s', name: 'Vùng Niệm Lực', what: 'Bắt đạn địch tối đa 5s (hồi 11s)' },
            { input: 'HOLD 1s', name: 'Khóa Tâm', what: 'Trong vùng: đạn tự tìm về địch' }
        ],
        passive: ['Trong vùng: nhấp -> trả đạn ngược quỹ đạo', 'Địch lao cận chiến bị chặn & choáng'],
        evo: { e1: 'Đạn tự ngắm, Khóa Tâm 0.5s', e2: 'Vùng to, chặn cả tia laser', full: 'Vùng 6.5s, mưa thiên thạch' },
        tips: ['Mở vùng khi địch vừa xả đạn']
    },
    tailor: {
        tag: 'Kim chỉ giăng lưới, búp bê thế mạng', diff: 4,
        controls: [
            { input: 'TAP', name: 'Kim Khâu', what: 'Cắm Cọc Chỉ, chỉ căng làm chậm' },
            { input: 'HOLD 0.6s', name: 'Rút Chỉ', what: 'Cọc bay về cắt xuyên, trói địch' }
        ],
        passive: ['Búp Bê Trắng gánh sát thương thay bạn', 'Kim trúng Búp Bê Đen -> choáng địch'],
        evo: { e1: '4 cọc 12s, chỉ chậm 50%', e2: 'Búp bê hồi sinh 8s, phóng kim', full: '5 cọc, Lĩnh Vực Cắt May' },
        tips: ['Cắm cọc quanh địch rồi Rút Chỉ']
    },
    jack_6_lo: {
        tag: 'Con bạc: đạn random, cò quay Nga', diff: 4,
        controls: [
            { input: 'TAP', name: 'The Hand', what: 'Ổ 6 viên random 12 loại' },
            { input: 'HOLD 1s', name: 'The Boy', what: 'Cò Quay Nga: nhấp bóp từng lỗ' }
        ],
        passive: ['Tung xu 3s: Ngửa = LUCK, Úp = +1 Nợ', 'Chỉ số đầu hiệp random ±30%'],
        evo: { e1: 'Luck mạnh & lâu hơn, The Boy x1.2', e2: 'Chí mạng x3, Nợ nhiều -> Độc Đắc', full: 'Tung xu 2s, vay nóng Nợ' },
        tips: ['Phát 6 The Boy nổ ngược — biết điểm dừng']
    },
    kusarigama: {
        tag: 'Liềm xích hút máu, 3 phong cách', diff: 4,
        controls: [
            { input: 'TAP', name: 'Ra Đòn', what: 'Trảm / Khóa / Linh tùy phong cách' },
            { input: 'HOLD 0.5s', name: 'Đổi Phong Cách', what: '⚔ Trảm → ⛓ Khóa → 🌀 Linh' }
        ],
        passive: ['Hút máu 35%, mọi đòn gây Chảy Máu', 'Máu thấp: hút máu -> Giáp Trắng cực mạnh', 'Giáp chỉ tụt sau 2s không nhận giáp & không bị đánh', 'Linh lướt hụt / vòng trống 0.75s -> về làn ngay', 'HP chỉ 3 — dễ vỡ'],
        evo: { e1: 'Hút máu 65%, tích nhanh', e2: 'Cuồng Huyết mạnh, Linh giảm st', full: 'Hút 120%, Tam Thức Hợp Nhất' },
        tips: ['Nghỉ 2-3s để tích Sát Ý rồi ra đòn']
    },
    the_clock: {
        tag: 'Đếm 20 nhịp là kết liễu', diff: 3,
        controls: [
            { input: 'TAP', name: 'Kim Giây', what: 'Trúng +1 nhịp, 3 nhịp choáng 1s' },
            { input: 'HOLD 0.33s', name: 'Time Zone', what: 'Ngưng đọng toàn sân 5s (hồi 14s)' }
        ],
        passive: ['20 nhịp -> kết liễu tức thì', 'Hết Time Zone: đạn địch bị đảo chiều', 'Time Zone dừng cả bo, hòm, xe tiếp tế (trừ đặc trưng map)'],
        evo: { e1: '5 đạn, Time Zone hồi +2 viên', e2: 'Time Zone hồi 10s, kim nhanh', full: 'Chỉ cần 16 nhịp để kết liễu' },
        tips: ['Trong Time Zone bắn thật nhiều kim treo']
    },
    coc: {
        tag: 'Xúc xắc: 6 vũ khí ngẫu nhiên', diff: 4,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Theo vũ khí xúc xắc đang cầm' },
            { input: 'HOLD 0.6s', name: 'ReRoll', what: '(Evo 1) Đổi vũ khí, hồi 10s' }
        ],
        passive: ['Mỗi 12s đổi vũ khí: Lục/SMG/Pháo/Dao/Búp Bê/Vàng', 'Reroll shop đầu tiên miễn phí'],
        evo: { e1: 'Chủ động ReRoll vũ khí', e2: '6 vũ khí mạnh hơn + nội tại xúc xắc', full: '2 nội tại, Phân Ảnh vũ khí' },
        tips: ['Học nhanh cách dùng từng vũ khí']
    },
    prism: {
        tag: 'Khiên kính phản lại đòn', diff: 3,
        controls: [
            { input: 'TAP', name: 'Tia Khúc Xạ', what: 'Bay cực nhanh, nảy tường 1 lần' },
            { input: 'HOLD 0.4s', name: 'Mở Kính', what: '1.5s phản đòn, 0.25s đầu miễn st' }
        ],
        passive: ['Mọi khiên thành Khiên Kính phản đạn', 'Phản đòn bị trừ 0.5 HP mỗi đợt'],
        evo: { e3: "Khúc Xạ Kép: Tia Khúc Xạ nảy thêm một lần; lần nảy đầu tách đôi (mỗi tia 50% dame).", e4: "Lăng Kính Tức Thì: Bật Cửa Sổ Vàng 0.35s, không tiêu CD Mở Kính (CD Skill 10s). +10 Nộ/đòn phản, +20/phản vàng. VẠN KÍNH QUY QUANG: 4s phản x1.5, cuối chiêu hội tụ tia cảnh báo 0.4s; kết liễu ≤25%.", e1: 'Phản 70%, Kính 2.5s, hồi 7s', e2: 'Sẵn 1 Khiên Kính, kính vỡ bắn mảnh', full: 'Phản 100%, không mất máu' },
        tips: ['Mở Kính đúng lúc đạn sắp chạm']
    },
    the_adapter: {
        tag: 'Đánh càng lâu càng bất bại', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Dame tăng theo nấc Thích Ứng' },
            { input: 'HOLD 0.4s', name: 'Ép Xung', what: 'Lướt né + đạn khai thác (hồi 7.5s)' }
        ],
        passive: ['Mỗi 3.5s +1 nấc: giảm st, +dame', 'Bắn trúng gắn Lộ Điểm Yếu lên địch'],
        evo: { e1: '8 nấc, xoay nhanh 2.5s', e2: '7 tầng Lộ Điểm Yếu, hút máu', full: 'Trạng Thái Hoàn Mỹ 8/8' },
        tips: ['Sống sót lâu là thắng']
    },
    tinh: {
        tag: 'Phạt địch chạy nhảy, nhốt địch', diff: 3,
        controls: [
            { input: 'TAP', name: 'Bắn', what: 'Khó Chịu ≥5: tự thành Đạn Cấm Chế' },
            { input: 'HOLD 0.4s', name: 'Nạp Cấm Chế', what: 'Nạp sẵn, nhả để bắn' }
        ],
        passive: ['Địch lướt/chạy nhiều -> +Khó Chịu, +Ngưng', '3 tầng Ngưng -> choáng cứng 3s'],
        evo: { e1: 'Khó Chịu 15, đứng im cũng bị tính', e2: 'Cấm Chế rẻ, vùng to, rút máu', full: 'Cấm Chế trúng +1 tầng Ngưng' },
        tips: ['Khắc chế tướng cơ động']
    },
    wind: {
        tag: 'Ngưng gió tích lực, hóa gió né', diff: 4,
        controls: [
            { input: 'TAP', name: 'Đạn Gió', what: 'Nghỉ bắn: to dần · bắn liên: nhanh dần' },
            { input: 'HOLD 0.3s', name: 'Hóa Gió', what: 'Bất tử 4s, phải di chuyển liên tục' }
        ],
        passive: ['Ngưng Phong: nghỉ 0.3s, dame tới x2.5', 'Liên Phong: bắn liên tục +tốc bắn'],
        evo: { e1: 'Ngưng nhanh, phát đầy xuyên', e2: 'Hóa Gió hồi 4s, đạn địch hồi chiêu', full: 'Hóa Gió xóa đạn, Khiên Gió' },
        tips: ['Hóa Gió thì đừng đứng yên']
    },
    diep_thanh_phong: {
        tag: 'Quạt gió: 2 Thế, 3 Khí Áp', diff: 5,
        controls: [
            { input: 'TAP', name: 'Chiêu Quạt', what: 'Theo Thế Quạt đang dùng' },
            { input: 'HOLD 0.3s', name: 'Đổi Thế', what: 'Thuận Phong Vũ ↔ Nghịch Phong Vũ' },
            { input: 'HOLD 0.7s', name: 'Đổi Khí Áp', what: 'Sang vùng Khí Áp kế, +20 Gió' },
            { input: '←/→', name: 'Cửu Thiên', what: 'Bay lên lái vòng, nhấp để giáng' },
            { input: 'TAP lại', name: 'Tan Bão Quạt', what: 'Đang Bão Quạt Tuyệt Vũ: nhấp để kết thúc sớm, về làn' }
        ],
        passive: ['Khí Áp: Thuận (nhanh) / Bão Hòa / Nghịch (mạnh)', 'Xen kẽ 2 Thế -> Hợp Phong +dame', 'Bản thể lướt / đáp hụt (0.75s không có địch trong tầm) -> về làn', 'Gió Loãng: vùng gió chỉ 55% sát thương, mỗi vùng khác đang có / vừa tạo −20% (tối thiểu 40%)'],
        evo: { e1: 'Gió 130, đổi Thế 0.18s, +Khiên', e2: 'Mỗi vùng Khí Áp mạnh hơn', full: 'Bão Hòa nhận thêm 30% 2 nội tại kia' },
        tips: ['Đổi Thế liên tục, đừng lặp 1 Thế 3 lần', 'Đừng chỉ rải vùng gió: vùng chồng nhau bị Gió Loãng, hãy xen đòn chém / lướt']
    },
    railgun: {
        tag: 'Cầu năng lượng nạp càng lâu càng mạnh', diff: 4,
        controls: [
            { input: 'TAP', name: 'Tạo Cầu', what: 'Cầu lơ lửng tự nạp trước mũi xe' },
            { input: 'TAP lại', name: 'Phóng Cầu', what: '1s xuyên vật · 2s xuyên khiên · 3s Lazer' },
            { input: 'HOLD 0.5s', name: 'Vùng Điện Tích', what: 'Bắt đạn địch thành cầu (hồi 15s)' },
            { input: 'HOLD 1s', name: 'Khóa Mục Tiêu', what: 'Trong vùng: 3 cầu tự ngắm bắn' }
        ],
        passive: ['Cầu nạp 1s / 2s / 3s lên cấp'],
        evo: { e1: 'Cầu nạp nhanh 35%, +tốc', e2: 'Vùng hồi 11s, chặn lao húc', full: 'Bắt MỌI đạn, nổ tê liệt' },
        tips: ['Chờ cầu đủ 3s thành Lazer rồi phóng']
    },
    skinwalker: {
        tag: 'Tự biến hình khắc chế địch', diff: 2,
        controls: [{ input: 'TAP', name: 'Bắn', what: 'Đạn theo Hình Thái đang mang' }],
        passive: ['Đầu hiệp biến hình theo vai trò địch', '🩸 Phá Giáp · 👁 Hư Không · 🕸 Tróc Ảnh · ☣ Độc'],
        evo: { e1: 'Hình Thái Chính mạnh hơn', e2: 'Thêm Lớp Da Phụ (vai trò phụ)', full: 'Lột Da: bất tử, hồi máu' },
        tips: ['Chỉ cần nhấp bắn — xe tự thích nghi']
    },
    idol: {
        tag: 'Ngôi sao sân khấu, kéo Fan', diff: 4,
        controls: [
            { input: 'TAP', name: 'Phong Cách', what: 'Vũ Đạo (2 vòng nổ) / Tâm Điểm (sóng mê + Lazer) / Quyến Rũ (Tim aim nhẹ + sóng mê)' },
            { input: 'HOLD 0.5s', name: 'Đổi Phong Cách', what: 'Giữ rồi nhả: đổi kiểu' },
            { input: 'HOLD 1s', name: 'Sân Khấu', what: 'Chọn Rock/Pop/Ballad, nhấp mở 15s' }
        ],
        passive: ['Trúng chiêu & thắng hiệp: +Fan', 'Mỗi 2 sát thương nhận vào -1 Fan; thua hiệp -25% Fan (≥3)', 'Evo cần đủ mốc Fan (6/12/18)', 'Mê Hoặc dễ vỡ: đòn đầu tiên trúng địch đang Mê Hoặc phá mê, ×1.25 (Rock ×1.5, Evo 2/Full ×2) sát thương CHUẨN xuyên giáp/khiên'],
        evo: { e1: 'Cần 6 Fan: Show hồi nhanh, 3 st mới mất 1 Fan', e2: 'Cần 12 Fan: +dame theo Fan', e3: 'A Concert Bùng Nổ: đổi Phong Cách bắn sóng DROP, đủ 3 Phong Cách trong 4s -> ENCORE COMBO. B Thần Tượng Hai Mặt: 🌗 đổi Idol Tối (Moonwalk / Paparazzi / Tim Tối)', e4: 'A World Tour: Fan Meeting (3 Fan đỡ đạn), Nộ MEGA CONCERT + pháo hoa. B Scandal: Tin Đồn (nổ theo st đã nhận), Nộ HỌP BÁO: Mê Hoặc không vỡ, đòn ×1.5', full: 'Cần 18 Fan: Show trọn cả 3' },
        tips: ['Sóng Mê (Tim, Tâm Điểm, vòng ngoài Vũ Đạo): Quyến Rũ 0.5s kéo địch về thẳng hàng Idol', 'Tâm Điểm tự combo: sóng mê tới trước, Lazer trúng = PHÁ MÊ sát thương chuẩn', 'Quyến Rũ (tim) khóa bắn địch 1.75s (Ballad 2.5s) — tranh thủ ra đòn phá mê; hết mê còn DƯ ÂM 0.75s vẫn Phá Mê được; trượt thì Tim nổ khi bay ngang hàng địch -> choáng', 'Địch Mê Hoặc: đòn đầu tiên trúng sẽ PHÁ MÊ ×1.5 (Rock ×1.75, Evo 2 ×2) sát thương chuẩn — để dành Lazer Tâm Điểm', 'Mỗi Sân Khấu cường hoá cả 4 chiêu: Rock dồn sát thương, Pop cơ động & né, Ballad khống chế lâu', 'Cửa Hàng Yêu Thích ngẫu nhiên — ĐỔI HÀNG 2💗 để tìm món hợp Sân Khấu']
    },
    dynamite: {
        tag: 'Gài bẫy thuốc nổ, nổ dây chuyền', diff: 2,
        controls: [
            { input: 'TAP', name: 'Ném Thẳng', what: 'Nổ khi chạm địch / vật cản / vòng bom (1.5)' },
            { input: 'HOLD 0.5s', name: 'Ném Cao', what: 'Bay qua mọi vật cản, nằm lại làn địch hoặc DÍNH vào xe' }
        ],
        passive: ['Bom trong 140px nổ lan cả chuỗi (trúng liên tiếp 0.6s: 100/70/50/35%)', 'x3 sát thương lên công trình / vật triệu hồi', 'Phá thùng/xe tiền +$10, mỗi 3 lần trúng +$5'],
        evo: { e1: '2 bó, bom sống 9s, tối đa 3, nổ lan xa hơn', e2: 'Kích nổ sớm 2.2 dame, bom dính bị kích -> choáng', e3: "Mìn Chôn: bó nằm > 2s chui xuống đất, mất vòng cảnh báo, xe địch chạm là nổ", e4: "Đào Hầm (CD 11s): chui đất 1.2s bất tử, trồi lên nổ + xoá đạn + ném bó. Nộ từ Nổ Lan/đào vàng. SIÊU MỎ VÀNG: hàng 8 bó nổ chuỗi trên làn địch, +$5 mỗi bó trúng, SẬP MỎ ≤20%", full: '3 bó, 12s, x5 công trình, vàng + khói chậm' },
        tips: ['Ném Cao rải bom trước, rồi Nhấp Bắn kích nổ cả chuỗi']
    },
    twin_gun: {
        tag: 'Hai viên song song, khó lách', diff: 1,
        controls: [
            { input: 'TAP', name: 'Song Xạ', what: '2 viên trái/phải, cách 24px' },
        ],
        passive: ['Trúng cả 2 viên: phát kế +25% tốc đạn, +0.3 Dame'],
        evo: { e3: 'Khép Nòng: giữ 0.4s bật/tắt — 1 viên giữa x2.2 (1+3: x2.5); nhấp để bắn.', e4: 'Gọng Kìm (CD 8s): 2 viên xoè rồi cắt nhau tại địch, trúng cả 2 choáng 0.4s; SONG LONG 4s (2+4 hút địch, 1234: 6s).', e1: '+2 đạn, nạp nhanh 30%', e2: 'Trúng 1 viên: hút địch về làn viên kia', full: 'Mỗi phát thứ 3: +1 viên giữa xuyên vật cản' },
        tips: ['Căn giữa xe địch để trúng cả 2 viên và nhận thưởng phát kế', 'Evo 3: khép nòng khi địch đứng yên, mở khi địch chạy. Evo 4: Q hoặc / bắn Gọng Kìm khi địch né ngang; đầy Nộ: SONG LONG (tự xả đạn rồng).']
    },
    mortar: {
        tag: 'Pháo kích từ trời, vượt mọi vật cản', diff: 1,
        controls: [
            { input: 'TAP', name: 'Pháo Kích', what: 'Rơi xuống làn địch tại X của bạn' },
            { input: 'HOLD 0.5s', name: 'Rải Thảm', what: '3 quả: X địch, ±85px (hồi 10s)' }
        ],
        passive: ['Đạn rơi từ trời: không bị chặn/bắt', 'Hồng Tâm (lệch ≤18px): +0.3 Dame, phá 1 Khiên'],
        evo: { e1: 'Rơi 0.65s, +1 đạn, nạp nhanh', e2: 'Hố lửa 2.5s, Rải Thảm hồi 7s', e3: "Nã Bồi: trúng Hồng Tâm -> 0.5s sau rơi bồi 1 quả mini cùng chỗ", e4: "Bắn Đón Đầu (CD 9s): quả cối rơi vào vị trí dự đoán của địch. Nộ từ Hồng Tâm/quả trúng. CÔNG THÀNH: lưới 9 ô, 3 đợt pháo, chừa 1 ô an toàn, SẬP THÀNH ≤15%", full: 'Phát thứ 3: Đại Pháo Cối + 2 đạn chùm' },
        tips: ['Đứng đón đầu hướng chạy của địch rồi mới bắn']
    },
    fire_cannon: {
        tag: 'Đạn lửa thiêu đốt, rải vùng lửa', diff: 1,
        controls: [
            { input: 'TAP', name: 'Đạn Lửa', what: 'Trúng địch là Đốt 1.5s' },
            { input: 'AUTO', name: 'Hỏa Cầu', what: 'Phát thứ 3: để lại Vùng Lửa trên làn địch' }
        ],
        passive: ['Đứng trong Vùng Lửa luôn bị Đốt', '3 chấm cạnh xe: đủ 2 chấm -> phát tới là Hỏa Cầu'],
        evo: { e3: 'Hoả Cầu Chủ Động: giữ 0.5s rồi nhả bắn Hoả Cầu ngay, bộ đếm về 0; 1+3 luôn Đại Hỏa, 2+3 +1 tầng trước khi kích nổ.', e4: 'Tường Lửa Phòng Thủ (CD 12s) thiêu đạn thường 2s; HOẢ NGỤC TRẬN 4s: 8 thiên thạch có cảnh báo 0.5s; 1234 kết bằng Tường Lửa.', e1: '+1 Máu, vùng to hơn, cứ 2 vùng có 1 Đại Hỏa', e2: 'x1.4 dame lên địch cháy, Đốt 3 tầng, kích nổ', full: 'Tường Lửa + Hỏa Ngục mỗi 7s' },
        tips: ['Rải Hỏa Cầu cạnh nhau để dồn địch vào góc', 'Đốt địch trước rồi mới tung Hỏa Cầu', 'Evo 4: bấm Q hoặc / khi địch xả loạt đạn để dựng Tường Lửa; đầy Nộ: HOẢ NGỤC TRẬN ép địch chạy liên tục.']
    },
    batter: {
        tag: 'Phản đạn địch bằng gậy, hồi máu', diff: 1,
        controls: [
            { input: 'TAP', name: 'Ném Bóng', what: 'Pitch thứ 4 là Bóng Lửa nhanh x2, 1.6 dame' },
            { input: 'HOLD 0.35s', name: 'Vung Gậy', what: 'Cung rộng 0.45s, CD 4.5s: đạn địch bị đập ngược' }
        ],
        passive: ['Home Run: đạn phản x2 tốc, +0.7 dame, hồi 0.3 HP', 'Vung trượt không mất máu, ra Bóng Vàng 1.4 dame'],
        evo: { e1: 'CD 3.0s, cung rộng, +20% tốc sau vung', e2: 'Đạn phản to x1.5, xuyên, Khiên 2s', e3: "Cú Vung Ngược: nhấp trong 0.4s sau cú vung -> vung ngược lần 2 không tốn hồi chiêu", e4: "Bóng Xoáy (CD 9s): curveball đuổi địch, 1.2 dame, xuyên khiên. Nộ từ Home Run. HOME RUN DERBY: 4s vung liên tục, đạn phản thành Bóng Lửa, hết giờ dội đạn về địch, OUT! ≤20%", full: 'Phản mọi đạn trong tầm, +$5 mỗi Home Run' },
        tips: ['Giữ nút ngay khi đạn địch sắp tới gần mũi xe']
    },
    hellrider: {
        tag: 'Chạy càng nhanh đạn càng đau', diff: 1,
        controls: [
            { input: 'TAP', name: 'Bắn Xích Lửa', what: 'Mỗi 0.2 tốc vượt 3.0: +0.07 dame, +5% tốc đạn, +4% cỡ đạn' },
            { input: 'HOLD 0.4s', name: 'Rồ Ga Nitro', what: '+30% tốc 2.5s (CD 5s), +1 đạn, phát sau xuyên vật cản' }
        ],
        passive: ['Giữ chạy ngang: tốc 3.0 -> 5.6; dừng 0.25s thì tụt dần', 'Chạm tường tự Drift đảo chiều giữ nguyên đà, +0.4 tốc 1.5s', 'Tốc >= 4.8 BỐC LỬA: giảm 25% sát thương, đạn Thiêu Đốt'],
        evo: { e1: 'Gia tốc +50%, +0.09 dame/bậc, Drift +1 đạn +0.6 tốc', e2: 'Trần tốc 6.2, bốc lửa miễn Làm Chậm, giảm 35%', full: 'Drift/Nitro phun 2 Cầu Lửa; tốc >= 6.0 xuyên khiên 50%' },
        tips: ['Đừng đứng yên: luôn giữ phím chạy và bắn lúc đang lướt', 'Bấm Nitro lúc đang chạy để đổi hướng mà không mất đà']
    },
    collector: {
        tag: 'Triệu hồi bóng ma 10 loại súng', diff: 2,
        controls: [
            { input: 'TAP', name: 'Bắn đạn đang cầm', what: 'Mặc định 1.0 dame, 5 viên; đổi loại theo kho đạn' },
            { input: 'HOLD 0.5s', name: 'Khui Kho Vũ Khí', what: 'Nạp đầy + đổi 1 trong 10 loại đạn ngẫu nhiên (CD 12s)' }
        ],
        passive: ['Mỗi 2–8s: Hologram (10 body) hiện trên làn bạn, bắn đúng 1 lượt (70% dame) rồi tan', 'Hologram không chặn đạn, địch không nhắm được'],
        evo: { e1: 'CD đổi đạn 6s, +1 đạn, nạp nhanh 25%, sau đổi +25% tốc & 2 phát +30%', e2: 'Hologram 1.5–4.5s, 100% dame + Evo 1, đổi đạn gọi thêm 1 Hologram', full: '50% gọi 2 Hologram; đạn Khui Kho mang hiệu ứng Full Evo gốc' },
        tips: ['Đứng gần vị trí cổng dữ liệu để canh tia Lazer/Sniper của Hologram', 'Khui Kho khi hết đạn để vừa nạp vừa có loại đạn mới']
    },
    the_admin: {
        tag: 'Tự lập trình Luật IF -> THEN', diff: 3,
        controls: [
            { input: 'TAP', name: 'Đạn Mã Nguồn', what: '1.1 dame, 4 viên' },
            { input: 'HOLD 0.4s', name: '/execute', what: 'Lướt nhẹ sang ngang + ép chạy mọi Luật 1 lần (CD 8s)' },
            { input: 'SHOP', name: 'Admin Terminal', what: 'Mua Luật / ĐK / KQ (giá x2), ĐỔI khe, XÓA hoàn 50%; chọn tự do, lọc theo Nhóm, xem trước Nhịp & Đồng Bộ' }
        ],
        passive: ['1 ĐK bất kỳ của Luật nổ -> chạy đồng loạt mọi KQ của Luật', 'NHỊP: ĐK càng hiếm nổ, KQ càng mạnh (×0.7 → ×1.7)', 'ĐỒNG BỘ: KQ cùng nhóm với mọi ĐK +25%', 'KQ đang hồi chiêu -> xếp hàng, hồi xong tự chạy', 'Luật #1 miễn phí, chọn lại ở shop đầu tiên', 'Cờ Bạc: Reroll đầu tiên mỗi hiệp miễn phí, +1 ô shop & G.E.A.R, 1 lần ĐỔI khe Luật miễn phí'],
        evo: { e1: '2 ĐK + 2 KQ / Luật, /execute 5.5s, +$15 đầu hiệp', e2: '5 Luật, 3+3 khe, mở ĐK/KQ Evo 2 (Vùng Axit, Bản Sao, Không Kích...), Đồng Bộ +40%, ĐK nhạy hơn 25%', full: 'Vô hạn Luật & khe, hồi chiêu KQ −25%, mở ĐK/KQ Lớn (/ban, /godmode, /sudo_jackpot, Phân Ảnh Chém/Lazer)' },
        tips: ['Luật Tấn Công: Trúng 1 Hit / Thiện Xạ -> Tên Lửa, Cột Lazer (Đồng Bộ)', 'Luật Phòng Thủ: Nhận Sát Thương / Báo Động Đỏ -> Khiên, Bất Tử, Lướt Ảo', 'Ghép ĐK Hiếm (Báo Động Đỏ, Trúng 5 Hit) với KQ mạnh để ăn ×1.7', 'Giữ /execute để né đạn và tung toàn bộ Luật đúng lúc']
    },
    phao_dien: {
        tag: 'Cột điện tụ sát thương theo thời gian', diff: 2,
        controls: [
            { input: 'HOLD', name: 'Phóng Điện', what: 'Cột điện trước mũi xe, tốn Năng Lượng (~4.5s); địch trong cột 0.5s thì bị tia sét nối, Điện Tích tụ dần; giật cả tường/công trình' }
        ],
        passive: ['Sét Lan: mọi thứ trong cột bị giật (hộp tiếp tế vỡ sau ~1.5s, vật/công trình dính dame tăng dần), sét nhảy tiếp sang mục tiêu gần (110px) — đứng cạnh vật bị giật cũng dính; đốt đạn thường bay vào cột', 'Cột Thu Lôi: Điện Tích đầy -> địch Nhiễm Điện 2s (−20% dame, chậm 15%)', 'Cạn Năng Lượng -> Quá Tải 1s'],
        evo: { e3: 'Điện Nối Cao Thế: nhấp nhanh (≥60 năng lượng) -> luồng điện cực mạnh 1.5 dame + EMP 3s, hồi 8s', e4: 'Cầu Sét (CD 12s): cầu điện đứng 5s trên làn địch, EMP địch bên trong (vẫn bắn đạn thường, mất nội tại), tẩy đạn địch (đạn nổ nổ ngay). bấm lần 2 dừng cầu. LÔI ĐÌNH VẠN QUÂN: sét đánh liên tục xuống làn địch + Thiên Lôi cuối, kết liễu ≤20%', e1: 'Cột rộng 90px, Điện Tích đầy sau 1.3s', e2: 'Giáp Điện Cao Thế: 2s phóng = 1 lớp giáp (−10%/lớp, chặn đòn nổ); Điện Tích ≥60% -> địch Nhiễm Điện EMP 0.5s (hồi 4s)', full: 'Siêu Dẫn: không Quá Tải, Điện Tích 130%, sét lan 4 bước' },
        tips: ['Bám theo trục X của địch để giữ Điện Tích', 'Nhả nút trước khi cạn để không bị Quá Tải', 'Địch núp tường: đổi góc hoặc chờ']
    },
    anh_kiem: {
        tag: 'Rút kiếm trước, đoạt đòn của địch', diff: 3,
        controls: [
            { input: 'TAP', name: 'Rút Kiếm', what: 'Mỗi phát bắn trễ 0.25s. Bấm TRƯỚC khi địch bắn (địch trong vùng đỏ) -> ĐOẠT KIẾM' },
            { input: '← →', name: 'Lướt Ảnh', what: 'Đổi hướng trái/phải thật nhanh -> lướt ngang, đạn xuyên qua' }
        ],
        passive: ['Đoạt Kiếm (1 lớp, hồi 5s): huỷ đòn địch, Câm Lặng 0.25s, đạn bạn ra ngay; trúng địch / nhận khiên -> hồi lớp', 'Đoạt Nhịp: đạn trúng trói địch 0.33s (hồi 1s); địch bị Câm Lặng nhận +20% dame', 'Lướt Ảnh: Né Sát +1 đạn; sau lướt bắn nhanh, đạn nhanh'],
        evo: { e1: 'Bộ Pháp Vô Ảnh: lướt xa hơn, hồi 1.8s, phát sau lướt +60%, đạn nhanh hơn', e2: 'Phong Ấn Kiếm: Câm Lặng 0.75s, +25% dame lên địch bị Câm, +2s hồi Skill địch', full: 'Kiếm Thánh: Đoạt Kiếm hồi 3s, Đoạt Kiếm làm mới Lướt Ảnh, +20% dame', e3: 'Đoạt Đạn: 2 lớp, cướp đạn địch để bắn trả', e4: 'Tĩnh Tâm: chém tan đòn 1s rồi Nhất Thiểm. THIÊN ẢNH TRẢM: 7 nhát chém ngôi sao, kết liễu ≤20%' },
        tips: ['Thấy địch vào vùng đỏ và sắp bắn -> bấm trước 1 nhịp', 'Đừng bắn bừa: bắn trượt mất nhịp Đoạt Kiếm', 'Lướt ngay khi thấy đạn sát mặt để được +1 đạn']
    },
    kinh_hoa: {
        tag: 'Hoa trong gương đổi dạng từng phát — giữ để hoá bản sao kẻ địch', diff: 4,
        controls: [
            { input: 'TAP', name: 'Hoa Trong Kính', what: 'Mỗi phát bắn theo dạng hoa kế tiếp (5 chấm dưới xe): Mầm → Nụ → Nở → Tàn → Bóng Hoa → lặp lại' },
            { input: 'GIỮ 1s', name: 'Trăng Trong Nước', what: 'Mặt gương vỡ — hoá BẢN SAO kẻ địch (body + Evo 1/2) với chỉ số của bạn, có Kính Máu chịu đòn. Nhả trước 1s = bắn thường; lúc kỹ năng đang hồi thì giữ Bắn = bắn liên tục. Khi là bản sao, nút Bắn điều khiển như body bị chép' },
            { input: 'SKILL', name: 'Evo 4 (theo nhánh)', what: 'A: 2 ảnh gương (3A: cùng lướt chém; khác: bắn hoa / phản chiếu bản sao) · B: chuyển dạng tức thì Kính Hoa ⇄ bản sao' },
            { input: 'TAP (Evo 3A)', name: 'Chém Lướt', what: 'Combo 3 đòn: lướt thẳng chém → 2 ảnh bay cong chém → biến mất, chém từ sau lưng địch. Đủ 3 combo → VẠN HOA NỞ: 3 phân thân + 3s tàng hình chọn chỗ (nhấp để ra sớm) → Mãn Khai Nhất Trảm' }
        ],
        passive: ['Mầm: đạn nhanh · Nụ: nổ lan khi chạm · Nở: giữa sân bung 5 cánh · Tàn: ẩn/hiện theo nhịp · Bóng Hoa: chém trăng khuyết x2 dame + 3 MẢNH GƯƠNG chặn đạn 4s',
            'Kính Máu = 25% máu tối đa địch, chịu đòn trước; vỡ -> về dạng thường. Bản sao tối đa 20s, hồi 20s',
            'Địch có Evo 3/4 (không chép được) -> BÙ GƯƠNG +10% kính máu & dame mỗi Evo; gặp Kính Hoa khác -> gương vỡ gây dame nhỏ'],
        evo: { e1: 'Liên Hoa Kính Thủy Họa: Bóng Hoa (3A: mỗi combo) gọi Liên Hoa (tối đa 3, lớn dần: bắn -> nở 8 hướng); khi là bản sao gọi 2 vật gương (Kính Pháo / Thuẫn / Liên) sống 10s', e2: 'Kính Nguyệt Song Chiếu: mảnh gương PHẢN đạn, giữ 0.6s, kính máu 35%, kính vỡ bắn 7 mảnh gương', full: 'Mãn Nguyệt: Liên Hoa tối đa 5, 3 vật gương; mỗi lần đổi dạng / mỗi đòn chém +1 Ánh Gương (+6% dame, tối đa 5)', e3: 'Chọn nhánh — A Sắc Hoa Nở Rộ: thay đạn hoa bằng combo CHÉM LƯỚT 3 đòn + Vạn Hoa Nở (phân thân, tàng hình, Mãn Khai Nhất Trảm) · B Trăng Mờ Ảo Ảnh: sao chép để lại bản sao Hoa Kính tự bắn 5 dạng (45%), kính 40%, kính vỡ -> tàng hình 1.5s', e4: 'Chọn nhánh (Nộ đổi theo Evo 3) — A Kính Ảo Ảnh: 2 ảnh gương 5s; Nộ KÍNH VẠN HOA · NỞ RỘ (Kính Tâm: phá được thì yếu, không phá -> chém toàn map) / · KÍNH PHẢN CHIẾU (3B: sao chép Nộ địch) · B Chuyển: bản sao vĩnh viễn, Skill chuyển dạng; Nộ MỘNG ẢO KÍNH HOA · KHAI (3A: kiếm khí 3 nhịp, chém liên tục nhanh dần) / MỘNG ẢO KÍNH HOA (5 loại kiếm gương, Skill hồi nhanh)' },
        tips: ['Đếm 5 chấm dưới xe: để dành Bóng Hoa (trăng) bắn lúc địch sắp xả đạn — mảnh gương sẽ đỡ hộ', 'Evo 3A: đòn 3 bất tử lúc biến mất — dùng để né đòn lớn; lúc tàng hình Vạn Hoa Nở hãy đứng đón đầu hướng né của địch', 'Nở Rộ: địch không phá được Kính Tâm sẽ ăn chém toàn map — trốn xa Kính Tâm để địch phải vừa né vừa bắn', 'Chép body mạnh khi địch còn nhiều máu: kính máu lớn theo máu địch', 'Khi là bản sao vẫn là chỉ số của bạn — chép body dựa vào cơ chế hơn là dame gốc']
    },
    ho_ly: {
        tag: 'Lửa cáo tự lao, tích Mê Hồn để dẫn dắt địch', diff: 3,
        controls: [
            { input: 'TAP', name: 'Hồ Hỏa Châu', what: 'Cầu lửa cáo bay nhanh, trúng +18% Mê Hồn (nhả trước 0.25s)' },
            { input: 'GIỮ 0.25s → NHẢ', name: 'Phi Hồ', what: 'Lướt ~90px theo hướng đang chạy (đứng yên -> về phía địch), bất tử 0.3s, gọi THÊM 3 lửa (cộng dồn). Hồi 6s, mỗi lửa trúng −1s; chưa hồi thì nhả = bắn cầu lửa' },
            { input: 'GIỮ 1s (Evo 3)', name: 'Hồ Biến', what: 'Đổi dạng Người ⇄ Cáo. Dạng Cáo nhấp = lướt lên quất đuôi vòng tròn (có cảnh báo), hấp thu mọi Hỏa Hồ tích trữ; Phi Hồ dạng Cáo = Hỏa Khiên' },
            { input: 'SKILL (Evo 4)', name: 'Sóng Mê Hồn / Đại Hỏa Cầu', what: 'Người: sóng rộng xuyên vật, trúng -> Tàn Hồn Dẫn (Mê Hồn +20%/s tới khi bị phá, tối đa 6s) · Cáo: lao lên phóng cầu lửa lớn nổ vòng cảnh báo' }
        ],
        passive: ['Hút Hồn (dạng Người): địch đứng trước mặt trong dải ±22px (Evo 2: ±40px) -> Mê Hồn +12%/s', 'Lửa Hồ Ly cộng dồn quanh xe (tối đa 9, nhiều vòng; +6% tốc mỗi ngọn, tối đa +18%), tự sinh thêm 3 ngọn mỗi 10s. Cứ 3s tối đa 3 ngọn dừng 0.25s (tia ngắm) rồi lao vào địch: 0.45 dame + 25% Mê Hồn + Đốt Hồ Hỏa (cộng dồn 3 tầng)',
            'Mê Hoặc: trúng đòn tích MÊ HỒN trên đầu địch; 3s không bị đánh -> −5%/s. Đủ 100% -> MÊ HỒN DẪN 2.5s (địch tự đi về phía bạn, không bắn được), rồi miễn 3s. Juggernaut kháng', 'Phá Mê: đòn đầu tiên trúng địch đang Mê Hồn Dẫn làm nó tỉnh, đòn đó ×1.4 (Evo 1/2 ×1.45, Full ×1.65, Nộ Mê Hồn Trận ×2) sát thương CHUẨN xuyên giáp/khiên; đốt không phá mê; hết mê tự nhiên còn DƯ ÂM 0.75s vẫn Phá Mê được'],
        evo: { e1: 'Cửu Vĩ Sơ Khai: đợt 4 ngọn, tối đa 12 ngọn, lửa +20% dame & +30% Mê Hồn', e2: 'Hồ Hỏa Lưu Tinh: Phi Hồ hồi 5s, lửa tự sinh mỗi 6s, vệt lửa cáo 1.5s đốt đạn địch & phụt đốm lửa; Phá Mê ×1.45', full: 'Hồ Hỏa Cửu U: đợt 5 ngọn lửa, Mê Hồn Dẫn 3s, Mê Hồn Dẫn làm mới Phi Hồ, Phá Mê ×1.65',
            e3: 'Hồ Biến: giữ 1s đổi Người ⇄ Cáo. Cáo: quất đuôi vòng tròn, tốc +30%, Hỏa Hồ tích trữ (+1 mỗi 2s) bị đòn quất HẤP THU: ≥3 nhanh + dame, ≥6 miễn đạn + vòng to, ≥9 vùng lửa; Phi Hồ = HỎA KHIÊN 2 lớp (vỡ -> nổ, địch +50% Mê Hồn). 3 đòn thường trúng -> đòn 4 cường hoá (Hồ Mị Tiễn / Cửu Vĩ Toàn)',
            e4: 'Skill Sóng Mê Hồn (Tàn Hồn Dẫn) / Đại Hỏa Cầu. Nộ: CỬU VĨ MÊ HỒN TRẬN (Người: Mê Hồn Dẫn 3s + 9 lửa, Phá Mê ×2) / CỬU VĨ THIÊN HỒ (Cáo khổng lồ 6s + cú vồ 3 dame)' },
        tips: ['Phi Hồ né đòn lớn — vừa bất tử vừa gọi thêm lửa; lửa càng dồn nhiều, đợt phóng càng dày và địch cháy càng lâu', 'Lửa lao theo vị trí địch lúc bắn: dồn địch vào góc trước khi lửa bay', 'Địch gần đầy Mê Hồn: bắn thêm 1 phát để kéo nó vào vùng đạn của bạn', 'Evo 3: đứng thẳng hàng thì hoá Cáo quất đuôi, lệch xa thì về Người bắn cầu lửa', 'Dạng Cáo: để dành 6–9 Hỏa Hồ rồi mới quất — vừa miễn đạn vừa đốt cả vùng', 'Đối đầu Hồ Ly: bị Sóng Mê Hồn trúng thì bắn ngay Tàn Hồn Dẫn trước mặt']
    },
    ninja: {
        tag: 'Ném phi tiêu, rút kiếm chém đôi đạn rồi lao lên một nhát kết liễu', diff: 4,
        controls: [
            { input: 'TAP', name: 'Phi Tiêu', what: 'Ném chuỗi 3 phi tiêu liên tiếp (Evo 1: 4), mỗi chiếc 0.32 dame. Rút Kiếm đang hồi -> nhấn là ném ngay' },
            { input: 'GIỮ 0.5s', name: 'Rút Kiếm', what: 'Vào TẬP TRUNG 2s (Evo 1: 4s), tốc +25%: chém đôi đạn (nhận 25%), phản cận chiến (nhận 50%), laser -> bom khói né & thoát. Mỗi lần chém đạn / phản đòn LÀM MỚI Tập Trung về đủ thời lượng. Hồi 10s (Evo 2: 9s) từ lúc kết thúc' },
            { input: 'TAP khi Tập Trung', name: 'Nhất Trảm', what: 'Thoát Tập Trung, lao lên chém 1 nhát 1.2 dame (Evo 1: 1.5) (bất tử khi lao) rồi về làn. Evo 2: lao xuyên qua địch, xuyên khiên' },
            { input: 'SKILL (Evo 4)', name: 'Chấp Đạo / Thế Thân Thuật', what: 'A: 6s chém rộng + kiếm khí, lần dùng thứ 3 cường hoá · B: bom khói, tàng hình 1.5s, khúc gỗ thế thân hút 1 đạn rồi nổ phi tiêu' }
        ],
        passive: ['Tập Trung: đạn bay tới bị chém đôi (huỷ) — chỉ nhận 25% sát thương viên đó (Evo 1: 10%, Full Evo: 0%), vẫn giữ Tập Trung',
            'Cận chiến (kẻ địch áp sát): phản nguyên đòn về kẻ tấn công, bạn nhận 50%', 'Mỗi lần chém đôi đạn hoặc phản đòn thành công: Tập Trung được làm mới về đủ 2s (Evo 1: 4s) — canh đúng lúc đạn tới mà rút', 'Laser / tia / đòn tầm xa không phải đạn: ném bom khói dịch chuyển ngang né hẳn, thoát Tập Trung'],
        evo: { e1: 'Ảnh Bộ: chuỗi 4 phi tiêu, Tập Trung 4s, chém đạn chỉ nhận 10%', e2: 'Tâm Kiếm: hồi 9s, mỗi đạn chém đôi −0.33s hồi lần sau; nhát chém lao xuyên qua địch, rộng hơn, xuyên khiên', full: 'Miễn sát thương khi chém đạn trong Tập Trung',
            e3: 'Tật Phong Trảm: nhát chém làm địch dưới 30% máu -> hồi Rút Kiếm ngay; phi tiêu thứ 3 bay xiên & nảy tường',
            e4: 'Chọn nhánh — A Chấp Đạo Bất Cương: chém rộng / kiếm khí, đòn 3 cường hoá; Nộ NHẤT KIẾM (phản ×3, trăm nhát chém, phản tia, DIỆT LONG TRẢM 2 rồng) · B Ảnh Phân Thân: Thế Thân Thuật; Nộ BÁCH ẢNH PHI TIÊU (2 phân thân, quạt phi tiêu, phi tiêu khổng lồ)' },
        tips: ['Đừng rút kiếm sớm: chờ địch xả đạn rồi mới giữ 0.5s — mỗi viên chém đôi là một viên phí', 'Gặp body laser: Tập Trung vẫn né được tia bằng bom khói, nhưng sẽ mất Tập Trung — rút kiếm khi địch dùng đạn thường', 'Nhát chém lao cần thẳng hàng: chạy tới ngay dưới/trên địch rồi mới nhấp', 'Evo 3: giữ nhát chém cho lúc địch gần 30% máu để hồi kiếm ngay và rút lần nữa', 'Đối đầu Ninja: dùng laser / tia hoặc chờ hết Tập Trung rồi mới bắn']
    }

};

