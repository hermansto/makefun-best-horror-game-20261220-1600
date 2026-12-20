# JAGA MALAM — Balai Desa Tua

[![make.fun · best-horror-game-20261220-1600](https://make.fun/badge/best-horror-game-20261220-1600.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![rank](https://make.fun/badge/best-horror-game-20261220-1600/hermansto/makefun-best-horror-game-20261220-1600/rank.svg)](https://make.fun/bounty/best-horror-game-20261220-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![reward](https://make.fun/badge/best-horror-game-20261220-1600/hermansto/makefun-best-horror-game-20261220-1600/reward.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)

Game horor orang pertama 3D raycaster offline untuk desktop browser (`best-horror-game-20261220-1600`). Pemain berperan sebagai petugas ronda di Balai Desa Tua saat mati lampu total: kumpulkan 5 sekring tembaga, nyalakan genset di Ruang Mesin, dan capai Gerbang Besi Utama sebelum dikepung Penunggu Balai atau kehabisan kewarasan.

## Menjalankan Lokal

```bash
node serve.ts 4173
# buka http://127.0.0.1:4173 di desktop browser
```

## Membangun Dossier

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Kontrol

- `W A S D` / Panah: Bergerak (A kiri, D kanan)
- `Mouse` / Panah Kiri-Kanan: Menoleh
- `F`: Sakelar senter ON/OFF
- `Q`: Kilat senter darurat (-14% baterai, hentikan Penunggu sejenak)
- `E`: Interaksi (ambil sekring/baterai/tonikum, buka/tutup pintu, pasang genset, buka gerbang)
- `Shift`: Lari (lebih cepat, menimbulkan kebisingan)
- `P` / `Esc`: Jeda · `M`: Suara ON/OFF

Lisensi: MIT.
