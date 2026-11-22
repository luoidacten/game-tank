# Evo 3/4 — lô B

Body: acid, ghost, aaa, furnace, six_barrel, fire_cannon, twin_gun, revolver. Hiệu ứng dùng chung ở `js/game/evo-scene.js` (lớp phủ trên xe qua `EvoBodyKit.effects[kind].over`, băng tên màu riêng + khẩu hiệu). Mọi thực thể là `EvoPilotFx` (đã có trong `NET_CLASSES`), trạng thái là số thuần trên `p.evoPilot`.

Đối thủ chuẩn basic Evo 1+2 (tắt MAIN), mỗi ô 10 seed × 2 phía × 2 hiệp = 40 hiệp (đo bằng INIT + RUN của `tools/sim.js`, bot bấm Skill/Tuyệt Kỹ qua `EvoBodyKit.bot`). 1+2+3+4 dùng Con Đường Tiến Hóa, không FEET. Mốc trước = 1+2 + Full trước khi thêm hệ số (80 hiệp).

| Body | Trước 1+2 | 1+2 | 1+3 | 1+4 | 2+3 | 2+4 | 3+4 | 1+2+3+4 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [acid](acid.md) | 81.3% | 62.5% | 50% | 57.5% | 62.5% | 57.5% | 57.5% | 57.5% |
| [ghost](ghost.md) | 50% | 55% | 50% | 55% | 42.5% | 60% | 62.5% | 55% |
| [aaa](aaa.md) | 98.8% | 50% | 52.5% | 52.5% | 50% | 47.5% | 60% | 50% |
| [furnace](furnace.md) | 61.3% | 57.5% | 62.5% | 50% | 52.5% | 55% | 37.5% | 40% |
| [six_barrel](six_barrel.md) | 65% | 42.5% | 62.5% | 50% | 52.5% | 50% | 55% | 55% |
| [fire_cannon](fire_cannon.md) | 62.5% | 50% | 42.5% | 57.5% | 60% | 45% | 52.5% | 52.5% |
| [twin_gun](twin_gun.md) | 20% | 52.5% | 52.5% | 40% | 47.5% | 42.5% | 57.5% | 42.5% |
| [revolver](revolver.md) | 88.8% | 62.5% | 50% | 57.5% | 62.5% | 50% | 50% | 65% |

**Giới hạn:** mẫu 40 hiệp/ô (sai số ±8%), đối thủ basic với bot ngẫu nhiên; không phải round-robin 91 body hay PvP thật. Lối 1+2+3+4 có thưởng Con Đường Tiến Hóa (+48% dame, +10 Max HP) nên cần hệ số mạnh. Dữ liệu thô: [balance_lotB.json](balance_lotB.json).
