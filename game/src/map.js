// Denah 9 Ruang Balai Desa Tua (32x28) dengan jalur melingkar untuk kiting,
// pemanfaatan garis pandang, pintu kayu interaktif, 6 sekring, 3 segel altar, 3 lonceng & genset.
import { createShiftConfig } from './shifts.js';

export const MAP_WIDTH = 32;
export const MAP_HEIGHT = 28;
export const ROOM_COUNT = 9;

// Kode sel dinding:
// 0 = lantai / ruang kosong
// 1 = dinding plester lembab dengan lis kayu
// 2 = dinding kayu jati beralur
// 3 = jendela berterali rembulan (memancarkan cahaya bulan biru)
// 4 = pintu kayu interaktif (dapat dibuka/ditutup, pintu terkunci butuh genset)
// 5 = dinding beton/baja Ruang Genset bergaris bahaya
// 6 = Gerbang Besi Utama (terkunci sampai genset menyala)
// 7 = panel lampu darurat merah di dinding
export function createLevelData(shiftNumber = 37) {
  const shift = createShiftConfig(shiftNumber);
  const grid = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(1));

  const fill = (x1, y1, x2, y2, v) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) grid[y][x] = v;
    }
  };

  // Dinding luar Balai Desa Tua
  fill(0, 0, MAP_WIDTH - 1, 0, 2);
  fill(0, MAP_HEIGHT - 1, MAP_WIDTH - 1, MAP_HEIGHT - 1, 2);
  fill(0, 0, 0, MAP_HEIGHT - 1, 2);
  fill(MAP_WIDTH - 1, 0, MAP_WIDTH - 1, MAP_HEIGHT - 1, 2);

  // 1. AULA UTAMA (x: 11..20, y: 18..25)
  fill(11, 18, 20, 25, 0);
  fill(10, 17, 10, 25, 2);
  fill(21, 17, 21, 25, 2);
  // Gerbang Besi Utama di dinding selatan Aula (x: 15..16, y: 26)
  grid[26][15] = 6;
  grid[26][16] = 6;
  // Dinding utara Aula menghadap Koridor Tengah (y=17), gerbang lengkung x=14..17
  fill(10, 17, 21, 17, 1);
  fill(14, 17, 17, 17, 0);
  grid[17][12] = 7; // Lampu merah Aula barat
  grid[17][19] = 7; // Lampu merah Aula timur
  // Akses barat (Arsip & galeri barat) serta timur (Serambi Timur)
  grid[22][10] = 4; // Pintu Aula -> Arsip
  grid[19][10] = 0; // Bukaan galeri barat
  grid[22][21] = 4; // Pintu Aula -> Serambi Timur
  grid[19][21] = 0; // Bukaan galeri timur
  // Jendela rembulan Aula
  grid[24][11] = 3;
  grid[24][20] = 3;

  // 2. KORIDOR TENGAH (x: 14..17, y: 12..17)
  fill(13, 12, 13, 17, 1);
  fill(18, 12, 18, 17, 1);
  fill(14, 12, 17, 17, 0);
  grid[15][13] = 3; // Jendela rembulan koridor barat
  grid[13][18] = 7; // Lampu merah koridor
  grid[16][18] = 4; // Pintu Koridor -> Galeri Timur

  // 3. RUANG ARSIP (x: 2..9, y: 17..25)
  fill(2, 17, 9, 25, 0);
  grid[19][1] = 3;
  grid[23][1] = 3;
  grid[18][9] = 7; // Lampu merah Arsip
  // Sekat rak lemari arsip (menciptakan tikungan garis pandang)
  grid[20][5] = 2;
  grid[21][5] = 2;
  grid[22][5] = 2;
  grid[23][5] = 2;
  grid[21][7] = 2;
  grid[19][4] = 2;
  // Lorong Arsip -> Perpustakaan Tua (x: 5..6, y: 16)
  fill(5, 16, 6, 16, 0);
  // Galeri barat Aula -> Perpustakaan (x: 10..13, y: 19..21)
  fill(10, 19, 13, 21, 0);
  fill(11, 18, 13, 18, 1);
  fill(13, 19, 13, 19, 1);
  grid[19][13] = 0;

  // 4. PERPUSTAKAAN TUA (x: 2..12, y: 11..16)
  fill(2, 11, 12, 15, 0);
  fill(2, 16, 12, 16, 1);
  fill(5, 16, 6, 16, 0); // Bawah ke Arsip
  grid[16][12] = 0;      // Bawah ke Galeri Barat
  grid[13][1] = 3;       // Jendela rembulan Pustaka
  grid[12][2] = 7;       // Lampu merah Pustaka
  // Lorong Pustaka -> Koridor Tengah (x: 13, y: 14)
  grid[14][13] = 4;      // Pintu Pustaka -> Koridor Tengah
  // Lorong Pustaka -> Ruang Rapat (x: 5..6, y: 9..10)
  fill(5, 9, 6, 10, 0);
  fill(2, 9, 4, 10, 1);
  fill(7, 9, 12, 10, 1);
  // Rak buku pemecah garis pandang di Pustaka
  grid[13][8] = 2;
  grid[14][8] = 2;

  // 5. RUANG RAPAT (x: 2..11, y: 2..8)
  fill(2, 2, 11, 8, 0);
  fill(2, 1, 11, 1, 2);
  grid[4][1] = 3;
  grid[7][1] = 3;
  grid[4][11] = 7; // Lampu merah Ruang Rapat
  grid[5][7] = 2;  // Sekat partisi rapat

  // 6. MENARA LONCENG (x: 13..20, y: 2..7)
  fill(13, 2, 20, 7, 0);
  fill(13, 1, 20, 1, 2);
  grid[4][1] = 3; // (di Rapat)
  grid[2][16] = 3; // Jendela rembulan Menara Lonceng
  grid[2][19] = 3;
  grid[2][13] = 7; // Lampu merah Menara
  // Bukaan selatan Menara -> Koridor Utara (y=8, x: 15..16)
  fill(13, 8, 20, 8, 1);
  fill(15, 8, 16, 8, 0);
  // Bukaan barat Menara -> Ruang Rapat (x=12, y=5)
  grid[5][12] = 4; // Pintu Ruang Rapat -> Menara Lonceng
  // Dinding timur Menara (x=21) menuju Ruang Genset (pintu 4 di y=5)
  fill(21, 2, 21, 8, 5);
  grid[5][21] = 4; // Pintu Menara -> Ruang Genset

  // 7. KORIDOR UTARA (x: 13..20, y: 9..11)
  fill(13, 9, 20, 11, 0);
  grid[9][12] = 4; // Pintu Ruang Rapat -> Koridor Utara
  grid[10][13] = 7; // Lampu merah Koridor Utara
  grid[10][20] = 7; // Lampu merah Koridor Utara timur

  // 8. RUANG GENSET (x: 22..29, y: 2..11)
  fill(22, 2, 29, 11, 0);
  fill(30, 2, 30, 11, 5);
  grid[4][30] = 3; // Jendela terali Ruang Genset
  grid[8][30] = 3;
  grid[3][29] = 7; // Lampu merah Ruang Genset
  // Bukaan Koridor Utara -> Ruang Genset (x=21, y=9..10)
  fill(21, 9, 21, 10, 0);
  grid[11][21] = 5;
  fill(22, 12, 29, 13, 5);
  fill(24, 12, 25, 13, 0); // Lorong penghubung Ruang Genset -> Serambi Timur!
  // Dinding pelindung genset
  grid[2][27] = 5;
  grid[2][28] = 5;

  // 9. SERAMBI TIMUR (x: 22..29, y: 14..25)
  fill(22, 14, 29, 25, 0);
  fill(30, 14, 30, 25, 2);
  grid[16][30] = 3; // Jendela rembulan Serambi Timur
  grid[20][30] = 3;
  grid[24][30] = 3;
  grid[15][22] = 7; // Lampu merah Serambi Timur
  // Sekat pos ronda di Serambi
  grid[17][26] = 2;
  grid[18][26] = 2;

  // Pastikan dinding pemisah antara Arsip (x=2..9, y=17..25) dan Aula (x=11..20, y=18..25) solid kecuali bukaan
  fill(9, 19, 9, 25, 2);
  fill(10, 18, 10, 25, 2);
  grid[22][10] = 4; // Pintu Arsip <-> Aula
  grid[22][9] = 0;  // Ruang di balik pintu
  grid[21][9] = 0;
  grid[23][9] = 0;
  grid[24][9] = 0;
  grid[25][9] = 0;
  grid[25][8] = 0;
  // Bukaan Arsip <-> Galeri Barat (x=10, y=20)
  grid[20][10] = 0;
  grid[20][9] = 0;
  grid[21][10] = 0;

  // Daftar pintu dinamis (key: "x,y")
  const doorSpecs = [
    ['10,22', 'PINTU ARSIP'],
    ['21,22', 'PINTU SERAMBI'],
    ['13,14', 'PINTU PUSTAKA'],
    ['18,16', 'PINTU KORIDOR'],
    ['12,9', 'PINTU RAPAT UTARA'],
    ['12,5', 'PINTU MENARA'],
    ['21,5', 'PINTU GENSET'],
  ];
  const doors = new Map();
  for (const [key, name] of doorSpecs) {
    const locked = shift.lockedDoors.has(key);
    doors.set(key, { open: 0, target: 0, locked, name });
  }

  // 10 Lampu darurat merah tersebar di seluruh 9 ruang
  const emergencyLights = [
    { x: 12.5, y: 17.35, phase: 0.2, room: 'AULA UTAMA' },
    { x: 19.5, y: 17.35, phase: 1.9, room: 'AULA UTAMA' },
    { x: 18.5, y: 13.35, phase: 3.1, room: 'KORIDOR TENGAH' },
    { x: 2.35, y: 12.5, phase: 2.4, room: 'PERPUSTAKAAN TUA' },
    { x: 11.5, y: 4.5, phase: 4.0, room: 'RUANG RAPAT' },
    { x: 13.35, y: 2.5, phase: 1.3, room: 'MENARA LONCENG' },
    { x: 13.5, y: 10.5, phase: 0.7, room: 'KORIDOR UTARA' },
    { x: 20.5, y: 10.5, phase: 2.1, room: 'KORIDOR UTARA' },
    { x: 29.5, y: 3.5, phase: 2.7, room: 'RUANG GENSET' },
    { x: 22.5, y: 15.5, phase: 0.5, room: 'SERAMBI TIMUR' },
    { x: 9.35, y: 18.5, phase: 3.6, room: 'RUANG ARSIP' },
  ];

  // Item misi: 6 Sekring + 3 Segel Subuh + Genset + Baterai + Tonikum
  const items = [
    ...shift.fuses,
    ...shift.seals,
    { id: 'genset', kind: 'generator', name: 'GENSET 6-SEKRING', x: 27.5, y: 5.5, activated: false },
    { id: 'batt-1', kind: 'battery', name: 'BATERAI CADANGAN', x: 8.2, y: 21.4, collected: false },
    { id: 'batt-2', kind: 'battery', name: 'BATERAI CADANGAN', x: 10.2, y: 7.6, collected: false },
    { id: 'batt-3', kind: 'battery', name: 'BATERAI CADANGAN', x: 23.2, y: 3.2, collected: false },
    { id: 'tonic-1', kind: 'tonic', name: 'TONIKUM PENENANG', x: 3.2, y: 15.4, collected: false },
    { id: 'tonic-2', kind: 'tonic', name: 'TONIKUM PENENANG', x: 18.4, y: 4.2, collected: false },
    { id: 'tonic-3', kind: 'tonic', name: 'TONIKUM PENENANG', x: 27.8, y: 19.4, collected: false },
  ];

  // Properti ruangan yang membuat tiap ruang unik
  const props = [
    { kind: 'altar', x: 12.8, y: 23.6, radius: 0.42 }, // Altar Balai (Akhir II: Segel Subuh)
    { kind: 'clock', x: 15.5, y: 18.0, radius: 0.18 }, // Jam berhenti 03:17
    { kind: 'archive', x: 4.0, y: 21.0, radius: 0.30 },
    { kind: 'archive', x: 8.2, y: 24.4, radius: 0.30 },
    { kind: 'archive', x: 6.4, y: 12.6, radius: 0.30 },
    { kind: 'desk', x: 6.5, y: 5.2, radius: 0.45 }, // Meja rapat panjang
    { kind: 'chair', x: 4.8, y: 5.2, radius: 0.24 },
    { kind: 'chair', x: 8.2, y: 5.2, radius: 0.24 },
    { kind: 'bellFrame', x: 16.5, y: 4.6, radius: 0.42 }, // Rangka Lonceng Menara
    { kind: 'crates', x: 24.2, y: 4.4, radius: 0.30 },
    { kind: 'crates', x: 24.2, y: 6.8, radius: 0.28 },
    { kind: 'bench', x: 27.2, y: 15.8, radius: 0.30 },
    { kind: 'desk', x: 23.4, y: 23.2, radius: 0.32 },
  ];

  return {
    shift,
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    grid,
    doors,
    emergencyLights,
    bells: shift.bells,
    items,
    props,
    exitGate: { x: 16.0, y: 26.1, open: false },
    altar: { x: 12.8, y: 23.6, sealed: false },
    playerStart: { x: 15.6, y: 22.8, dirX: -0.02, dirY: -0.999 },
    entityStart: shift.spawns.penunggu,
  };
}

export function getCell(level, x, y) {
  const gx = Math.floor(x);
  const gy = Math.floor(y);
  if (gx < 0 || gy < 0 || gx >= level.width || gy >= level.height) return 1;
  const cell = level.grid[gy][gx];
  if (cell === 4) {
    const door = level.doors.get(`${gx},${gy}`);
    if (door && door.open > 0.65) return 0;
    return 4;
  }
  if (cell === 6 && level.exitGate.open) return 0;
  return cell;
}

export function isWalkable(level, x, y, allowClosedDoor = false) {
  const gx = Math.floor(x);
  const gy = Math.floor(y);
  if (gx < 1 || gy < 1 || gx >= level.width - 1 || gy >= level.height - 1) return false;
  const cell = level.grid[gy][gx];
  if (cell === 0) return true;
  if (cell === 4) {
    if (allowClosedDoor) return true;
    const door = level.doors.get(`${gx},${gy}`);
    return Boolean(door && door.open > 0.65);
  }
  if (cell === 6 && level.exitGate.open) return true;
  return false;
}

export function canOccupy(level, x, y, radius = 0.22, ignoreProps = false) {
  const checks = [
    [x - radius, y - radius],
    [x + radius, y + radius],
    [x - radius, y + radius],
    [x + radius, y - radius],
    [x, y],
  ];
  for (const [cx, cy] of checks) {
    if (!isWalkable(level, cx, cy, false)) return false;
  }
  if (!ignoreProps) {
    for (const p of level.props) {
      const dx = x - p.x;
      const dy = y - p.y;
      const minDist = radius + p.radius;
      if (dx * dx + dy * dy < minDist * minDist) return false;
    }
  }
  return true;
}

export function hasLineOfSight(level, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const steps = Math.ceil(dist * 8);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const c = getCell(level, x0 + dx * t, y0 + dy * t);
    if (c !== 0) return false;
  }
  return true;
}

export function getRoomNameAt(x, y) {
  if (x >= 21.5 && y <= 11.5) return 'RUANG GENSET';
  if (x >= 21.5 && y >= 13.5) return 'SERAMBI TIMUR';
  if (x >= 12.5 && x <= 20.8 && y <= 7.6) return 'MENARA LONCENG';
  if (x >= 12.5 && x <= 20.8 && y <= 11.6) return 'KORIDOR UTARA';
  if (x <= 11.6 && y <= 8.6) return 'RUANG RAPAT';
  if (x <= 12.8 && y >= 9.2 && y <= 16.2) return 'PERPUSTAKAAN TUA';
  if (x <= 10.4 && y >= 16.5) return 'RUANG ARSIP';
  if (x >= 13.5 && x <= 18.5 && y <= 17.4) return 'KORIDOR TENGAH';
  return 'AULA UTAMA';
}
