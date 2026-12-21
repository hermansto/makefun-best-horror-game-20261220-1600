# JAGA MALAM — Strobe-Pin & Shutter Senter, Umpan Lonceng di Balai Desa Tua (9 Ruang · 6 Sekring · 3 Ancaman · 3 Akhir · 144 Shift)

[![make.fun · best-horror-game-20261220-1600](https://make.fun/badge/best-horror-game-20261220-1600.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![rank](https://make.fun/badge/best-horror-game-20261220-1600/hermansto/makefun-best-horror-game-20261220-1600/rank.svg)](https://make.fun/bounty/best-horror-game-20261220-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)
[![reward](https://make.fun/badge/best-horror-game-20261220-1600/hermansto/makefun-best-horror-game-20261220-1600/reward.svg)](https://make.fun/bounty/best-horror-game-20261220-1600?utm_source=github&utm_medium=readme&utm_campaign=best-horror-game-20261220-1600)

Game horor orang pertama 3D raycaster offline untuk desktop browser (`best-horror-game-20261220-1600`).

## Skala & Mekanik Utama
- **9 Ruang Saling Terhubung**: Aula Utama, Koridor Tengah, Ruang Arsip, Perpustakaan Tua, Ruang Rapat, Menara Lonceng, Koridor Utara, Serambi Timur, dan Ruang Genset.
- **6 Sekring & 3 Relik Segel**: dua jalur objektif nyata (genset vs segel altar).
- **3 Ancaman dengan Aturan Kontra Unik**:
  1. **Penunggu Balai** — terkunci (*Beam-Pin*) saat disorot senter, terpental oleh Kilat `[Q]`, menguras kewarasan jika ditatap terlalu lama.
  2. **Gema Saksi** — pemburu suara: langkah lari & dentang Lonceng Umpan (`[B]` lempar / `[E]` lonceng dinding) memancingnya menjauh.
  3. **Bayang Gelap** — aktif cepat saat senter dipadamkan (*Shutter* `[F]`) atau baterai 0%, mundur ketakutan saat disorot cahaya.
- **3 Akhir Permainan**: Akhir I `KABUR FAJAR` (6 sekring + Gerbang Besi), Akhir II `SEGEL SUBUH` (3 relik di Altar Balai), dan Akhir III `TERTINGGAL DI BALAI`.
- **144 Shift Ronda Deterministik**: generator PRNG `game/src/shifts.js` mengombinasikan 12 tema ronda × 12 pola patroli dengan variasi penempatan sekring, segel, lonceng, dan pintu shortcut.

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
- `W A S D` / Panah: Bergerak · `Mouse` / Panah Kiri-Kanan: Menoleh · `Shift`: Lari (berisik)
- `F`: Shutter Senter ON/OFF · `Q`: Kilat Strobe (-14% baterai, lumpuhkan ancaman)
- `B`: Lemparkan Lonceng Umpan (x2 per ronda, memancarkan gelombang suara)
- `E`: Interaksi (ambil 6 sekring / 3 segel, bunyikan lonceng dinding, pintu, genset, Altar Balai, gerbang)
- `T`: Ganti dari 144 shift di layar judul · `P`/`Esc`: Jeda · `M`: Suara ON/OFF

Lisensi: MIT.
