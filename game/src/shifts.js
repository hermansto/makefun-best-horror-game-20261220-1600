// Generator 144 shift ronda deterministik (PRNG mulberry32 murni, 100% offline).
// Tiap shift mengubah penempatan 6 sekring, 3 segel altar, 3 lonceng umpan,
// pintu shortcut, serta rute patroli 3 ancaman (Penunggu, Gema, Bayang).
export const TOTAL_SHIFTS = 144;

const SHIFT_THEMES = [
  { title: 'MATI LAMPU TOTAL', hour: '03:17', fog: 0.05, drain: 1.0 },
  { title: 'KABUT SUNGAI NAIK', hour: '03:42', fog: 0.07, drain: 1.05 },
  { title: 'GERIMIS MENEMBUS JENDELA', hour: '02:55', fog: 0.06, drain: 1.02 },
  { title: 'DENGUNG TRAFO TUA', hour: '03:08', fog: 0.055, drain: 1.08 },
  { title: 'SENYAP SEBELUM SUBUH', hour: '03:29', fog: 0.045, drain: 0.96 },
  { title: 'ANGIN LORONG UTARA', hour: '03:51', fog: 0.065, drain: 1.04 },
  { title: 'BAYANG DI KACA ARSIP', hour: '03:14', fog: 0.05, drain: 1.0 },
  { title: 'GEMA DARI MENARA', hour: '02:48', fog: 0.06, drain: 1.03 },
  { title: 'LILIN ALTAR PADAM', hour: '03:22', fog: 0.052, drain: 1.02 },
  { title: 'BATERAI LEMAH', hour: '03:35', fog: 0.058, drain: 1.12 },
  { title: 'JAM BERHENTI 03:17', hour: '03:17', fog: 0.048, drain: 0.98 },
  { title: 'FAJAR TERHAMBAT', hour: '03:56', fog: 0.068, drain: 1.06 },
];

const THREAT_PATTERNS = [
  'PATROLI SILANG',
  'PENGEJARAN BERLAPIS',
  'INTAIAN SENYAP',
  'GERAK SERENTAK',
  'PENYAPUAN MENARA',
  'GERILYA ARSIP',
  'BLOKADE GENSET',
  'JALUR SERAMBI',
  'PENGAWALAN ALTAR',
  'PENGEPUNGAN AULA',
  'RONDA GANDA',
  'PENYERGAPAN GELAP',
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickShuffled(list, count, rng) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}

export function normalizeShift(n) {
  const parsed = Math.floor(Number(n));
  if (!Number.isFinite(parsed) || parsed < 1) return 37;
  return ((parsed - 1) % TOTAL_SHIFTS) + 1;
}

export function createShiftConfig(shiftNumber = 37) {
  const id = normalizeShift(shiftNumber);
  const rng = mulberry32(20261220 + id * 7919);
  const theme = SHIFT_THEMES[(id - 1) % SHIFT_THEMES.length];
  const pattern = THREAT_PATTERNS[Math.floor((id - 1) / SHIFT_THEMES.length) % THREAT_PATTERNS.length];

  // 9 kandidat titik sekring (mewakili 9 ruang Balai Desa Tua); selalu pilih 6
  const fuseCandidates = [
    { room: 'AULA', name: 'SEKRING AULA', spots: [[13.2, 20.6], [17.8, 22.4]] },
    { room: 'ARSIP', name: 'SEKRING ARSIP', spots: [[3.2, 23.2], [7.8, 18.2]] },
    { room: 'PUSTAKA', name: 'SEKRING PUSTAKA', spots: [[3.4, 12.2], [10.4, 14.8]] },
    { room: 'RAPAT', name: 'SEKRING RAPAT', spots: [[3.4, 3.6], [9.2, 6.8]] },
    { room: 'MENARA', name: 'SEKRING MENARA', spots: [[14.2, 3.2], [19.2, 5.6]] },
    { room: 'GENSET', name: 'SEKRING CADANGAN', spots: [[25.2, 9.6], [26.4, 3.4]] },
    { room: 'SERAMBI', name: 'SEKRING SERAMBI', spots: [[27.8, 23.2], [23.4, 15.6]] },
    { room: 'UTARA', name: 'SEKRING UTARA', spots: [[17.8, 10.2], [18.2, 9.6]] },
    { room: 'TENGAH', name: 'SEKRING KORIDOR', spots: [[14.6, 15.4], [17.4, 13.2]] },
  ];

  // Pada shift default #37 kita kunci susunan 6 ruang ikonik (Aula, Arsip, Pustaka, Rapat, Menara, Serambi)
  // agar koridor & genset tetap bersih untuk pertempuran taktis.
  const chosenFuses =
    id === 37
      ? [
          { name: 'SEKRING AULA', x: 13.2, y: 20.6 },
          { name: 'SEKRING ARSIP', x: 3.2, y: 23.2 },
          { name: 'SEKRING PUSTAKA', x: 3.4, y: 12.2 },
          { name: 'SEKRING RAPAT', x: 3.4, y: 3.6 },
          { name: 'SEKRING MENARA', x: 14.2, y: 3.2 },
          { name: 'SEKRING SERAMBI', x: 27.8, y: 23.2 },
        ]
      : pickShuffled(fuseCandidates, 6, rng).map((cand) => {
          const spot = cand.spots[Math.floor(rng() * cand.spots.length)];
          return { name: cand.name, x: spot[0], y: spot[1] };
        });

  // 3 Relik Segel Subuh (jalur Akhir II: SEGEL SUBUH tanpa genset)
  const sealCandidates = [
    { id: 'seal-arsip', name: 'SEGEL ARSIP', x: 3.2, y: 18.4, collected: false },
    { id: 'seal-pustaka', name: 'SEGEL PUSTAKA', x: 11.2, y: 11.6, collected: false },
    { id: 'seal-menara', name: 'SEGEL MENARA', x: 19.2, y: 3.4, collected: false },
    { id: 'seal-serambi', name: 'SEGEL SERAMBI', x: 23.4, y: 18.6, collected: false },
    { id: 'seal-rapat', name: 'SEGEL RAPAT', x: 9.6, y: 3.4, collected: false },
  ];
  const chosenSeals =
    id === 37
      ? [sealCandidates[0], sealCandidates[2], sealCandidates[3]].map((s) => ({ ...s }))
      : pickShuffled(sealCandidates, 3, rng).map((s) => ({ ...s }));

  // 3 Lonceng Umpan Dinding (memancing Gema Saksi & Penunggu ke posisi lonceng)
  const bellCandidates = [
    { id: 'bell-1', name: 'LONCENG AULA', x: 12.4, y: 19.4, room: 'AULA UTAMA' },
    { id: 'bell-2', name: 'LONCENG KORIDOR', x: 14.2, y: 12.3, room: 'KORIDOR TENGAH' },
    { id: 'bell-3', name: 'LONCENG ARSIP', x: 8.7, y: 19.5, room: 'RUANG ARSIP' },
    { id: 'bell-4', name: 'LONCENG SERAMBI', x: 22.3, y: 20.6, room: 'SERAMBI TIMUR' },
    { id: 'bell-5', name: 'LONCENG GENSET', x: 22.3, y: 7.6, room: 'RUANG GENSET' },
  ];
  const chosenBells =
    id === 37
      ? [bellCandidates[0], bellCandidates[1], bellCandidates[3]].map((b) => ({ ...b, cooldown: 0 }))
      : pickShuffled(bellCandidates, 3, rng).map((b) => ({ ...b, cooldown: 0 }));

  // 2 pintu shortcut yang status kuncinya bervariasi per shift
  const doorOrder = ['10,22', '21,22', '12,9', '18,14', '13,14', '21,5'];
  const lockedDoors = new Set(
    id === 37 ? ['12,9', '21,22'] : pickShuffled(doorOrder, 2, rng),
  );

  // Variasi awal posisi & rute 3 ancaman
  const stalkerStarts = [
    { x: 15.5, y: 14.2 },
    { x: 16.5, y: 11.4 },
    { x: 15.5, y: 16.2 },
    { x: 16.2, y: 9.8 },
  ];
  const gemaStarts = [
    { x: 24.8, y: 17.6 },
    { x: 6.2, y: 20.2 },
    { x: 8.2, y: 5.2 },
    { x: 26.4, y: 8.8 },
  ];
  const bayangStarts = [
    { x: 6.2, y: 14.2 },
    { x: 25.4, y: 21.2 },
    { x: 16.5, y: 4.6 },
    { x: 14.8, y: 10.2 },
  ];

  const startPick = (arr, offset) => (id === 37 ? arr[offset] : arr[Math.floor(rng() * arr.length)]);

  return {
    id,
    code: `SHIFT #${String(id).padStart(2, '0')}/144`,
    label: `${theme.title} · ${pattern}`,
    hour: theme.hour,
    fogDensity: theme.fog,
    batteryDrainMult: theme.drain,
    fuses: chosenFuses.map((f, idx) => ({
      id: `fuse-${idx + 1}`,
      kind: 'fuse',
      name: f.name,
      x: f.x,
      y: f.y,
      collected: false,
    })),
    seals: chosenSeals.map((s) => ({
      id: s.id,
      kind: 'seal',
      name: s.name,
      x: s.x,
      y: s.y,
      collected: false,
    })),
    bells: chosenBells,
    lockedDoors,
    spawns: {
      penunggu: startPick(stalkerStarts, 0),
      gema: startPick(gemaStarts, 0),
      bayang: startPick(bayangStarts, 0),
    },
  };
}
