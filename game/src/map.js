// Denah Balai Desa Tua — 6 kawasan saling terhubung dengan koridor & tikungan untuk bermain garis pandang.
export const MAP_WIDTH = 26;
export const MAP_HEIGHT = 22;

// Kode dinding:
// 0 = lantai/ruang kosong
// 1 = dinding plester tua balai
// 2 = dinding kayu jati beralur
// 3 = jendela berterali rembulan (cahaya bulan masuk)
// 4 = pintu kayu (dapat dibuka/ditutup)
// 5 = dinding beton/logam Ruang Genset
// 6 = Gerbang Besi Utama (terkunci sampai genset menyala)
// 7 = dinding plang ruangan / lampu darurat merah

export function createLevelData() {
  const grid = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(1));

  const fill = (x1, y1, x2, y2, v) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) grid[y][x] = v;
    }
  };

  // Dinding luar mengelilingi balai
  fill(0, 0, MAP_WIDTH - 1, 0, 2);
  fill(0, MAP_HEIGHT - 1, MAP_WIDTH - 1, MAP_HEIGHT - 1, 2);
  fill(0, 0, 0, MAP_HEIGHT - 1, 2);
  fill(MAP_WIDTH - 1, 0, MAP_WIDTH - 1, MAP_HEIGHT - 1, 2);

  // 1. AULA UTAMA (x: 9..16, y: 12..19)
  fill(9, 12, 16, 19, 0);
  // Jendela samping aula
  grid[14][9] = 3;
  grid[14][16] = 3;
  // Gerbang Besi Utama di dinding selatan Aula (x: 12..13, y: 20)
  grid[20][12] = 6;
  grid[20][13] = 6;
  // Dinding selaput utara aula menghadap koridor utama (y=11) dengan ambang pintu lebar di x=12..13
  fill(9, 11, 16, 11, 1);
  grid[11][12] = 0;
  grid[11][13] = 0;
  grid[11][10] = 7; // Lampu darurat merah di aula utara
  grid[11][15] = 7;
  // Dinding samping aula dengan pintu barat (Arsip) & timur (Pos Ronda)
  fill(8, 12, 8, 19, 2);
  fill(17, 12, 17, 19, 2);
  grid[14][8] = 4;  // Pintu Aula -> Arsip
  grid[14][17] = 4; // Pintu Aula -> Serambi Timur
  grid[18][9] = 3;
  grid[18][16] = 3;

  // 2. KORIDOR UTAMA TENGAH (x: 12..13, y: 6..11)
  fill(11, 6, 14, 11, 0);
  fill(10, 6, 10, 10, 1);
  fill(15, 6, 15, 10, 1);
  grid[8][10] = 7; // Lampu darurat merah koridor barat
  grid[8][15] = 7; // Lampu darurat merah koridor timur

  // 3. RUANG ARSIP & ADMINISTRASI (Barat Daya: x: 2..7, y: 12..19)
  fill(2, 12, 7, 19, 0);
  grid[13][2] = 3;
  grid[17][2] = 3;
  grid[13][7] = 7; // Lampu darurat merah arsip
  // Sekat rak lemari arsip di dalam ruang arsip (menciptakan sightline berliku)
  grid[15][5] = 2;
  grid[16][5] = 2;
  grid[17][5] = 2;
  grid[15][6] = 2;
  grid[13][3] = 2;
  grid[14][3] = 2;
  // Lorong penghubung Arsip -> Ruang Rapat (x: 4..5, y: 10..11)
  fill(4, 10, 5, 11, 0);
  fill(4, 9, 5, 9, 1);

  // 4. RUANG RAPAT BALAI (Barat Laut: x: 2..10, y: 3..8)
  fill(2, 3, 10, 8, 0);
  grid[4][2] = 3;
  grid[6][2] = 3;
  grid[4][7] = 7; // Lampu merah rapat
  grid[8][8] = 0; // Bukaan ke koridor tengah
  fill(7, 5, 7, 7, 2); // Sekat partisi kayu ruang rapat
  grid[6][9] = 4;  // Pintu penghubung Ruang Rapat -> Koridor Utara

  // 5. KORIDOR BARAT / GUDANG (x: 11..14, y: 3..5)
  fill(11, 3, 14, 5, 0);
  grid[4][11] = 7;
  grid[4][14] = 0; // Terbuka ke Ruang Genset!

  // 6. SERAMBI TIMUR & POS RONDA (x: 18..23, y: 12..19)
  fill(18, 12, 23, 19, 0);
  grid[13][23] = 3;
  grid[16][23] = 3;
  grid[18][23] = 3;
  grid[12][20] = 7; // Lampu merah serambi timur
  grid[16][20] = 2;
  grid[17][20] = 2;
  // Lorong penghubung Serambi Timur -> Ruang Genset (x: 21..22, y: 8..11)
  fill(21, 8, 22, 11, 0);
  fill(21, 7, 22, 7, 5);

  // 7. RUANG GENSET (Timur Laut: x: 15..23, y: 2..7)
  fill(15, 2, 23, 7, 0);
  fill(14, 2, 14, 7, 5);
  grid[4][14] = 0; // Akses utama dari Koridor Utara
  grid[6][14] = 4; // Pintu baja kedua (jalur memutar!)
  grid[5][23] = 7; // Lampu darurat merah genset
  // Dinding pelindung mesin di sudut
  grid[2][19] = 5;
  grid[2][20] = 5;
  grid[3][22] = 5;

  // Daftar pintu dinamis (key: "x,y")
  const doors = new Map([
    ['8,14', { open: 0, target: 0, name: 'PINTU ARSIP' }],
    ['17,14', { open: 0, target: 0, name: 'PINTU SERAMBI' }],
    ['9,6', { open: 0, target: 0, name: 'PINTU RAPAT' }],
    ['14,6', { open: 0, target: 0, name: 'PINTU GENSET' }],
  ]);

  // Daftar lampu darurat merah (untuk pendar cahaya dinamis & pemulihan kewarasan dekat lampu)
  const emergencyLights = [
    { x: 10.5, y: 11.35, phase: 0.2, label: 'AULA' },
    { x: 15.5, y: 11.35, phase: 1.9, label: 'AULA' },
    { x: 10.35, y: 8.5, phase: 3.1, label: 'KORIDOR' },
    { x: 15.65, y: 8.5, phase: 0.9, label: 'KORIDOR' },
    { x: 7.65, y: 13.5, phase: 2.4, label: 'ARSIP' },
    { x: 7.5, y: 4.35, phase: 4.0, label: 'RAPAT' },
    { x: 11.35, y: 4.5, phase: 1.3, label: 'UTARA' },
    { x: 23.65, y: 5.5, phase: 2.7, label: 'GENSET' },
    { x: 20.5, y: 12.35, phase: 0.5, label: 'SERAMBI' },
  ];

  // Objek & barang di seluruh balai desa (lived-in then abandoned)
  const items = [
    // 5 Sekring tembaga
    { id: 'fuse-1', kind: 'fuse', name: 'SEKRING AULA', x: 10.2, y: 16.5, collected: false },
    { id: 'fuse-2', kind: 'fuse', name: 'SEKRING ARSIP', x: 3.4, y: 18.2, collected: false },
    { id: 'fuse-3', kind: 'fuse', name: 'SEKRING RAPAT', x: 3.2, y: 4.6, collected: false },
    { id: 'fuse-4', kind: 'fuse', name: 'SEKRING UTARA', x: 12.5, y: 3.4, collected: false },
    { id: 'fuse-5', kind: 'fuse', name: 'SEKRING SERAMBI', x: 22.0, y: 18.2, collected: false },

    // Mesin Genset di Ruang Genset
    { id: 'genset', kind: 'generator', name: 'GENSET RUANG MESIN', x: 21.2, y: 4.6, activated: false },

    // Baterai cadangan (3 buah langka)
    { id: 'batt-1', kind: 'battery', name: 'BATERAI CADANGAN', x: 6.6, y: 13.4, collected: false },
    { id: 'batt-2', kind: 'battery', name: 'BATERAI CADANGAN', x: 9.2, y: 3.6, collected: false },
    { id: 'batt-3', kind: 'battery', name: 'BATERAI CADANGAN', x: 18.8, y: 18.2, collected: false },

    // Tonikum penenang / pil kewarasan (3 buah)
    { id: 'tonic-1', kind: 'tonic', name: 'TONIKUM PENENANG', x: 2.8, y: 16.2, collected: false },
    { id: 'tonic-2', kind: 'tonic', name: 'TONIKUM PENENANG', x: 5.4, y: 3.6, collected: false },
    { id: 'tonic-3', kind: 'tonic', name: 'TONIKUM PENENANG', x: 22.4, y: 13.4, collected: false },
  ];

  // Properti ruangan yang ditinggalkan (meja, lemari, kursi lipat, jam 03:17)
  const props = [
    { kind: 'desk', x: 10.2, y: 18.2, radius: 0.34 },
    { kind: 'chair', x: 15.2, y: 17.0, radius: 0.24 },
    { kind: 'clock', x: 12.5, y: 12.6, radius: 0.18 },
    { kind: 'archive', x: 4.2, y: 15.5, radius: 0.32 },
    { kind: 'archive', x: 6.8, y: 17.5, radius: 0.30 },
    { kind: 'desk', x: 5.4, y: 6.2, radius: 0.38 },
    { kind: 'chair', x: 4.2, y: 6.2, radius: 0.24 },
    { kind: 'chair', x: 6.6, y: 6.2, radius: 0.24 },
    { kind: 'crates', x: 19.6, y: 4.2, radius: 0.30 },
    { kind: 'crates', x: 19.4, y: 6.2, radius: 0.28 },
    { kind: 'bench', x: 22.2, y: 16.0, radius: 0.30 },
    { kind: 'desk', x: 19.2, y: 13.6, radius: 0.32 },
  ];

  return {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    grid,
    doors,
    emergencyLights,
    items,
    props,
    exitGate: { x: 12.5, y: 20.1, open: false },
    playerStart: { x: 12.5, y: 17.6, dirX: 0, dirY: -1 },
    entityStart: { x: 12.5, y: 8.4 },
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
    [x + radius, y - radius],
    [x - radius, y + radius],
    [x + radius, y + radius],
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
  if (x >= 14.8 && y <= 7.8) return 'RUANG GENSET';
  if (x <= 10.8 && y <= 8.8) return 'RUANG RAPAT';
  if (x <= 7.8 && y >= 11.0) return 'RUANG ARSIP';
  if (x >= 17.2 && y >= 11.0) return 'SERAMBI TIMUR';
  if (y <= 11.2 && y >= 2.0) return 'KORIDOR UTAMA';
  return 'AULA UTAMA';
}
