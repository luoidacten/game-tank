# Shadow Hunter (`shadow_hunter`) — Evo 3/4

Lô C (shadow_hunter, kiem_su, cung, juggernaut, cluster_gun, batter, mortar, dynamite) theo `docs/KE_HOACH_EVO_3_4.md` mục 3.

## Nội dung

- **Evo 3 Dấu Máu ($120)**: Chảy Máu do Shadow Hunter gây kéo dài 1.5s (gốc 1s), rỉ giọt máu quanh địch; Đòn Cường Hoá tự lái nhẹ về kẻ đang Chảy Máu và +30% dame lên kẻ đó.
- **Evo 4 Màn Đêm ($160, CD 14s)**: 2.5s bóng tối nuốt nửa sân địch, chừa vòng sáng 54px quanh xe địch; đạn của bạn chìm trong bóng tối; địch Mù HUD 2s. Nộ: +10 mỗi Đòn Cường Hoá trúng, +0.8/s, +6/HP mất.
- **Tuyệt Kỹ SĂN ĐÊM (5s)**: Vô Hình liên tục, mỗi nhấp Bắn (cách 0.3s) là một Đòn Cường Hoá không tốn đạn (75% dame). Mọi sát thương, kể cả máu chảy, tính vào trần 60% Max HP địch (hết trần thì ngừng chảy máu). **Kết liễu**: Đòn Cường Hoá trúng địch ≤ 25% máu đang Chảy Máu (đi qua `EvoA.hit` → `EvoBodyKit.hit`, nhận Lưỡi Hái / Bùa Hộ Mệnh).
- Dấu ấn: trăng máu khổng lồ ở mép sân phía địch, mây đen cắt ngang, đôi mắt vàng loé quanh xe, vết chém tím mỗi phát.

| Cặp | Hiệu ứng |
|---|---|
| 1+2 | Full Evo nguyên bản (tia SHADOW RAYCAST). |
| 1+3 | Dấu Máu kéo dài Mù HUD đang có lên 2.5s. |
| 2+4 | Phục Kích: Săn Đêm rải 4 cạm bẫy bóng đêm. |
| 1+2+3+4 | Săn Đêm tự bật Màn Đêm. |

## Điều chỉnh so với kế hoạch

- "Màn hình địch tối dần" trên màn chung 2 người được làm thành bóng tối phủ **nửa sân địch** + Mù HUD (không che sân của mình).
- Chảy Máu gốc là sát thương thẳng vào HP không qua takeDamage, nên Chảy Máu x2 trong Tuyệt Kỹ bị bỏ; thay bằng máu chảy liên tục nhưng trừ vào trần 60%.
- Dấu Máu kéo dài 1.5s thay vì "để lại vệt" gameplay (đo thấy 2s quá mạnh khi cộng dồn).
- Legacy Full Evo của logic/render chuyển sang `hasLegacyFullEvo`.

## Cân bằng

Cách đo như `docs/EVO_PILOT_RESULTS.md`: đối thủ basic Evo 1+2 (tắt MAIN), cả hai Giáp Thép + nâng sát thương, map classic, 8 seed × 2 phía × 2 hiệp = 32 hiệp/cặp; bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`. 1234 dùng Con Đường Tiến Hóa.

| Cặp | Hệ số (HP / dame / st nhận) | Thắng | W-L |
|---|---|---:|---:|
| 1+2 | st nhận ×1.15 | 68.8% | 22-10 |
| 1+3 | HP ×4, dame ×1.7 | 25% | 8-24 |
| 1+4 | HP ×3, dame ×1.6 | 40.6% | 13-19 |
| 2+4 | HP ×2.5, dame ×1.5 | 53.1% | 17-15 |
| 3+4 | HP ×3, dame ×1.6 | 56.3% | 18-14 |
| 1+2+3+4 | HP ×0.35, dame ×0.6, st nhận ×1.4 | 62.5% | 20-12 |

Mốc trước (chưa hệ số): 1+3 0%, 1+4 0%, 3+4 9.4%, 1234 100%. Shadow Hunter 2 HP chơi bằng bot nhấp ngẫu nhiên rất yếu khi thiếu Evo 2; cặp 1+3 (không Skill) vẫn thấp — để vòng sau. 1+2 là legacy (68.8% trước và sau).
