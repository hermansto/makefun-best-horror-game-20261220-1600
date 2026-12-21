// Tiga akhir permainan nyata (3 Endings) + perhitungan skor & epilog sinematik.
// 1. KABUR FAJAR: pasang 6 sekring di genset lalu keluar Gerbang Besi Utama.
// 2. SEGEL SUBUH: kumpulkan 3 relik segel lalu segel Altar Balai di Aula Utama.
// 3. TERTINGGAL DI BALAI: tertangkap salah satu dari 3 ancaman atau kewarasan 0%.

export const ENDING_CATALOG = [
  {
    id: 'fajar',
    code: 'AKHIR I / III',
    title: 'KABUR FAJAR',
    timeStamp: '05:04 WIB · GERBANG BESI TERBUKA',
    theme: 'blue',
    epilogue:
      'Genset meraung keenam sekring penuh. Gerbang Besi terbuka ke kabut fajar jalan desa — derit di dalam Balai terputus di ambang pintu.',
  },
  {
    id: 'segel',
    code: 'AKHIR II / III',
    title: 'SEGEL SUBUH',
    timeStamp: '04:00 WIB · TIGA SEGEL TERTUTUP',
    theme: 'gold',
    epilogue:
      'Ketiga relik menyatu di Altar Balai. Lonceng tua berdentang sekali dan bayang-bayang Penunggu, Gema, serta Bayang Gelap terurai bersama embun subuh.',
  },
  {
    id: 'tertinggal',
    code: 'AKHIR III / III',
    title: 'TERTINGGAL DI BALAI',
    timeStamp: '03:59 WIB · RONDA TERPUTUS',
    theme: 'red',
    epilogue:
      'Kegelapan Balai Desa Tua menutup pintu. Gunakan Pin Sorot [Q] untuk Penunggu, Lonceng Umpan [B] untuk Gema Saksi, dan sorot balik untuk Bayang Gelap.',
  },
];

export function evaluateEnding(endingId, world) {
  const meta = ENDING_CATALOG.find((e) => e.id === endingId) || ENDING_CATALOG[2];
  const won = endingId === 'fajar' || endingId === 'segel';
  const speedBonus = Math.max(0, Math.round(1600 - world.elapsed * 3.8));
  const resourceBonus = Math.round(world.sanity.value * 5 + world.flashlight.battery * 2.2);
  const tacticsBonus =
    world.stats.beamPins * 45 +
    world.stats.bellsRung * 35 +
    world.stats.strobesUsed * 25;
  const winBonus = endingId === 'segel' ? 1100 : endingId === 'fajar' ? 1000 : 0;
  const score = Math.max(120, Math.round(200 + speedBonus + resourceBonus + tacticsBonus + winBonus));

  const otherEndings =
    endingId === 'fajar'
      ? 'I: GENSET ✓ · II: SEGEL · III: MATI'
      : endingId === 'segel'
        ? 'I: GENSET · II: SEGEL ✓ · III: MATI'
        : 'I: GENSET · II: SEGEL · III: MATI ✓';

  return {
    ...meta,
    won,
    score,
    stats: [
      ['3 AKHIR BALAI', otherEndings],
      ['WAKTU RONDA', `${formatClock(world.elapsed)} (${meta.title})`],
      ['OBJEKTIF', `6 Sekring (${world.fusesInstalled}/6) · 3 Segel (${world.sealsCollected}/3)`],
      ['TAKTIK', `${world.stats.beamPins} Pin Sorot · ${world.stats.bellsRung} Umpan Lonceng`],
      ['SHIFT BALAI', `${world.level.shift.code} · 9 Ruang`],
      ['SKOR EVAKUASI', `${score} POIN`],
    ],
  };
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
