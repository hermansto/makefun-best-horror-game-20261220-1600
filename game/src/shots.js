// Skenario screenshot deterministik (?shot=pin|lonceng|bayang|akhir|mati)
// 100% merender frame asli dari kode game sendiri tanpa komposit atau penyuntingan luar.
import { emitNoise } from './entity.js';

export function applyShotScenario(shotName, world) {
  const { player, level, threats, flashlight, sanity } = world;

  if (shotName === 'pin') {
    // COVER (Panel 1): MEKANIK UNIK DALAM 1 FRAME — MOMEN STROBE-PIN TERJADI!
    // Kilat [Q] baru saja menyala (burstTimer > 0 = kilat putih menyala di layar),
    // Penunggu Balai bereaksi terkena strobe-pin: percikan emas + kurung bidik + state PINNED,
    // lampu merah darurat di atas, jendela rembulan kiri, sekring tembaga di depan,
    // dan Gema Saksi terlihat di koridor belakang!
    player.x = 15.6;
    player.y = 19.6;
    player.dirX = -0.04;
    player.dirY = -0.999;
    const plen = Math.hypot(player.dirX, player.dirY);
    player.dirX /= plen;
    player.dirY /= plen;
    player.sprinting = false;
    player.moving = false;

    flashlight.battery = 68;
    flashlight.on = true;
    flashlight.lowFlicker = 1.0;
    // MOMEN KILAT [Q]: burst baru saja ditembakkan — kilat putih menyala di layar
    flashlight.burstTimer = 0.38;
    flashlight.burstCooldown = 2.2;

    sanity.value = 71;
    sanity.heartBpm = 122;
    sanity.stareWarning = true;

    // Penunggu berdiri tepat di tengah kerucut senter — BARU SAJA TERKENA STROBE-PIN!
    threats.penunggu.x = 15.5;
    threats.penunggu.y = 15.65;
    threats.penunggu.state = 'PINNED';
    threats.penunggu.pinGauge = 0.92;
    threats.penunggu.stunTimer = 0;

    // Gema Saksi di kejauhan koridor (tidak menabrak siluet Penunggu!)
    threats.gema.x = 16.2;
    threats.gema.y = 12.6;
    threats.gema.state = 'STALK';

    // Bayang masih tertahan di sisi timur
    threats.bayang.x = 23.5;
    threats.bayang.y = 18.5;
    threats.bayang.state = 'DORMANT';

    level.doors.get('10,22').open = 0;
    level.doors.get('21,22').open = 0;
    level.items[0].collected = true;
    level.items[1].collected = true;
    level.items[2].collected = true;
    world.fusesInstalled = 3;
    world.sealsCollected = 1;
    world.decoyCharges = 2;
    world.elapsed = 112;
    world.stats.beamPins = 4;
    world.stats.bellsRung = 2;
    world.stats.strobesUsed = 1;
    world.activeWaves = [];
    // Lampu merah darurat menyala kuat untuk aksen merah di cover
    for (let i = 0; i < world.lightLevels.length; i++) world.lightLevels[i] = 0.82;
    return;
  }

  if (shotName === 'lonceng') {
    // PANEL 2: KONTER-TAKTIK UMPAN LONCENG & OBJEKTIF GENSET 6-SEKRING!
    // Pemain di Ruang Genset menghadap Genset 5/6 Sekring (kanan-tengah, prompt [E] muncul!)
    // sambil Lonceng Umpan dinding berdentang & memancarkan cincin gelombang merah ke pintu kiri
    // tempat Gema Saksi melesat teralihkan!
    player.x = 25.4;
    player.y = 7.2;
    player.dirX = 0.72;
    player.dirY = -0.69;
    const len = Math.hypot(player.dirX, player.dirY);
    player.dirX /= len;
    player.dirY /= len;

    flashlight.battery = 52;
    flashlight.on = true;
    flashlight.lowFlicker = 0.96;
    sanity.value = 66;
    sanity.heartBpm = 92;
    sanity.stareWarning = false;

    // Genset 5/6 sekring (berada di 27.5, 5.5 — tepat di kanan-tengah pandangan & dalam jangkauan [E]!)
    for (let i = 0; i < 5; i++) level.items[i].collected = true;
    world.fusesInstalled = 5;
    world.sealsCollected = 1;
    world.decoyCharges = 1;
    world.elapsed = 186;

    // Lonceng Umpan dinding di pintu barat (22.3, 7.6) berdentang keras!
    const bell = level.bells[1];
    bell.x = 22.3;
    bell.y = 7.6;
    bell.pulse = 1.0;

    // Gema Saksi melesat melintasi ambang pintu menuju Lonceng Umpan!
    threats.gema.x = 22.8;
    threats.gema.y = 6.2;
    threats.gema.state = 'LURED';
    threats.gema.lureX = bell.x;
    threats.gema.lureY = bell.y;
    threats.gema.lureTimer = 6.0;
    emitNoise(threats, bell.x, bell.y, 24, true);

    threats.penunggu.x = 15.5;
    threats.penunggu.y = 10.5;
    threats.penunggu.state = 'STALK';
    threats.bayang.x = 6.5;
    threats.bayang.y = 14.5;
    threats.bayang.state = 'DORMANT';

    level.doors.get('21,5').open = 1;
    level.doors.get('21,5').locked = false;
    world.activeWaves = [
      { x: 22.8, y: 6.5, age: 0.25, rings: 3, color: '245, 128, 52' },
      { x: 24.0, y: 6.9, age: 0.65, rings: 3, color: '232, 64, 54' },
    ];
    world.stats.beamPins = 6;
    world.stats.bellsRung = 4;
    return;
  }

  if (shotName === 'bayang') {
    // PANEL 3: RISIKO SHUTTER GELAP & ANCAMAN BAYANG GELAP + PENUNGGU MENGAPIT!
    // Di Serambi Timur: baterai kritis 17%, senter SHUTTER PADAM [F], kewarasan 27% (144 BPM).
    // Bayang Gelap 6-tungkai bertopeng tulang tepat di depan di bawah jendela rembulan (30,16),
    // sementara Penunggu mengapit jelas di sisi kanan depan (28.0, 18.8)!
    // KONSEKUENSI TERBACA: baterai kritis = bar merah + SHUTTER PADAM, kewarasan kritis = bar merah + BPM tinggi
    player.x = 23.4;
    player.y = 17.4;
    player.dirX = 0.99;
    player.dirY = -0.14;
    const len = Math.hypot(player.dirX, player.dirY);
    player.dirX /= len;
    player.dirY /= len;

    flashlight.battery = 14;
    flashlight.on = false;
    flashlight.lowFlicker = 0;
    sanity.value = 24;
    sanity.heartBpm = 148;
    sanity.stareWarning = true;

    // Bayang Gelap di lantai terbuka di depan sekat (jarak ~2.3 — 6 tungkai + topeng tulang 100% jelas!)
    threats.bayang.x = 25.35;
    threats.bayang.y = 16.65;
    threats.bayang.state = 'DARK_HUNT';

    // Penunggu mengapit di jalur terbuka sisi kanan bawah (bebas sekat x=26)
    threats.penunggu.x = 25.7;
    threats.penunggu.y = 19.55;
    threats.penunggu.state = 'HUNT';

    threats.gema.x = 15.5;
    threats.gema.y = 9.5;
    threats.gema.state = 'STALK';

    level.items[0].collected = true;
    level.items[1].collected = true;
    level.items[2].collected = true;
    level.items[5].collected = true;
    world.fusesInstalled = 4;
    world.sealsCollected = 2;
    world.decoyCharges = 1;
    world.elapsed = 218;
    world.stats.beamPins = 9;
    world.stats.bellsRung = 5;
    world.activeWaves = [];
    return;
  }

  if (shotName === 'akhir') {
    // PANEL 4: AKHIR PERMAINAN (GERBANG FAJAR TERBUKA + RINGKASAN 3 AKHIR!)
    // Kamera mundur sedikit (y=20.8) agar gerbang besi terbuka & cahaya fajar keemasan di atas panel
    // terlihat lebar dan megah!
    level.items.forEach((it) => {
      if (it.kind === 'fuse' || it.kind === 'seal') it.collected = true;
      if (it.kind === 'generator') it.activated = true;
    });
    world.fusesInstalled = 6;
    world.sealsCollected = 3;
    level.exitGate.open = true;

    // Kamera mundur (y=19.4) agar Gerbang Besi Utama yang terbuka & fajar keemasan terlihat jelas di atas panel!
    player.x = 16.0;
    player.y = 19.4;
    player.dirX = 0.0;
    player.dirY = 1.0;

    flashlight.battery = 29;
    flashlight.on = false;
    flashlight.lowFlicker = 0;
    sanity.value = 61;
    sanity.heartBpm = 82;
    sanity.stareWarning = false;

    threats.penunggu.x = 15.5;
    threats.penunggu.y = 10.5;
    threats.penunggu.state = 'STALK';
    threats.gema.x = 25.5;
    threats.gema.y = 8.5;
    threats.gema.state = 'STALK';
    threats.bayang.x = 6.5;
    threats.bayang.y = 15.5;
    threats.bayang.state = 'DORMANT';

    world.elapsed = 256;
    world.stats.beamPins = 11;
    world.stats.bellsRung = 6;
    world.stats.strobesUsed = 4;
    world.activeWaves = [];
    world.mode = 'escaped';
    return;
  }

  if (shotName === 'mati') {
    player.x = 15.6;
    player.y = 14.2;
    player.dirX = 0.0;
    player.dirY = -1.0;
    flashlight.battery = 11;
    flashlight.on = false;
    sanity.value = 0;
    sanity.heartBpm = 152;
    threats.bayang.x = 15.6;
    threats.bayang.y = 12.6;
    threats.bayang.state = 'DARK_HUNT';
    world.fusesInstalled = 3;
    world.sealsCollected = 1;
    world.elapsed = 168;
    world.mode = 'dead';
    world.deathReason = 'KEWARASAN HABIS';
  }
}
