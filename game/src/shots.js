// Skenario pengambilan screenshot deterministik (?shot=aula|genset|bahaya|kabur|mati)
// Merender frame asli dari kode game sendiri tanpa komposit atau penyuntingan luar.
export function applyShotScenario(shotName, world) {
  const { player, level, entity, flashlight, sanity } = world;

  if (shotName === 'aula') {
    // COVER: Aula Utama menghadap koridor & pintu kayu; kerucut senter menerobos kabut,
    // lampu darurat merah menyala, dan Penunggu tinggi besar setengah terlihat di ambang pintu!
    player.x = 12.65;
    player.y = 14.7;
    player.dirX = -0.05;
    player.dirY = -0.999;
    const plen = Math.hypot(player.dirX, player.dirY);
    player.dirX /= plen;
    player.dirY /= plen;
    player.sprinting = false;
    player.moving = false;
    flashlight.battery = 76;
    flashlight.on = true;
    flashlight.lowFlicker = 1.0;
    flashlight.burstTimer = 0;
    sanity.value = 82;
    sanity.heartBpm = 88;
    sanity.stareWarning = false;
    // Berdiri dekat ambang pintu dengan Penunggu menjulang setengah tersingkap + lampu merah di atasnya
    entity.x = 12.95;
    entity.y = 11.15;
    entity.state = 'STALK';
    level.doors.get('8,14').open = 0;
    level.doors.get('17,14').open = 0;
    // Tandai 2 sekring sudah terkumpul agar objektif di HUD jelas 2/5
    level.items[0].collected = true;
    level.items[1].collected = true;
    world.fusesInstalled = 2;
    world.elapsed = 96;
    return;
  }

  if (shotName === 'genset') {
    // RUANG GENSET: Ruangan beton baja berbeda suasana, mesin genset dengan 5 sekring siap pasang,
    // prompt [E] PASANG 5 SEKRING & NYALAKAN GENSET muncul, dan Penunggu mengintip di sisi kiri genset!
    player.x = 20.0;
    player.y = 5.2;
    player.dirX = 0.89;
    player.dirY = -0.455;
    const len = Math.hypot(player.dirX, player.dirY);
    player.dirX /= len;
    player.dirY /= len;
    flashlight.battery = 38;
    flashlight.on = true;
    flashlight.lowFlicker = 0.94;
    sanity.value = 64;
    sanity.heartBpm = 104;
    sanity.stareWarning = false;
    // Penunggu di sisi kiri-jauh depan genset (tampak samar di sudut kiri atas genset!)
    entity.x = 20.45;
    entity.y = 3.62;
    entity.state = 'STALK';
    level.doors.get('14,6').open = 1;
    level.items[0].collected = true;
    level.items[1].collected = true;
    level.items[2].collected = true;
    level.items[3].collected = true;
    level.items[4].collected = true;
    world.fusesInstalled = 5;
    world.elapsed = 192;
    return;
  }

  if (shotName === 'bahaya') {
    // SERAMBI TIMUR BAHAYA: Penunggu mendekat setengah terlihat dari balik rak & jendela rembulan,
    // baterai kritis berkedip, kewarasan turun, peringatan tegas "JANGAN LIHAT DIA" muncul!
    player.x = 18.65;
    player.y = 15.15;
    player.dirX = 0.95;
    player.dirY = -0.31;
    const len = Math.hypot(player.dirX, player.dirY);
    player.dirX /= len;
    player.dirY /= len;
    flashlight.battery = 19;
    flashlight.on = true;
    flashlight.lowFlicker = 0.68;
    sanity.value = 29;
    sanity.heartBpm = 138;
    sanity.stareWarning = true;
    entity.x = 21.55;
    entity.y = 14.05;
    entity.state = 'HUNT';
    level.doors.get('17,14').open = 1;
    level.items[0].collected = true;
    level.items[1].collected = true;
    level.items[4].collected = true;
    world.fusesInstalled = 3;
    world.elapsed = 214;
    return;
  }

  if (shotName === 'kabur') {
    // ESCAPE SCREEN: Genset hidup, Gerbang Besi Utama terbuka lebar menampakkan fajar biru-keemasan
    // & siluet desa berkabut di luar balai desa + panel kemenangan yang tidak menutupi gerbang!
    level.items.forEach((it) => {
      if (it.kind === 'fuse') it.collected = true;
      if (it.kind === 'generator') it.activated = true;
    });
    world.fusesInstalled = 5;
    level.exitGate.open = true;
    player.x = 12.5;
    player.y = 18.15;
    player.dirX = 0.0;
    player.dirY = 1.0;
    flashlight.battery = 24;
    flashlight.on = false;
    flashlight.lowFlicker = 1.0;
    sanity.value = 54;
    sanity.heartBpm = 84;
    sanity.stareWarning = false;
    entity.x = 12.5;
    entity.y = 8.5;
    entity.state = 'STALK';
    world.elapsed = 258;
    world.mode = 'escaped';
    return;
  }

  if (shotName === 'mati') {
    // DEATH SCREEN: Tertangkap di koridor saat mencoba kabur
    player.x = 12.5;
    player.y = 10.6;
    player.dirX = 0.0;
    player.dirY = -1.0;
    flashlight.battery = 12;
    flashlight.on = true;
    sanity.value = 0;
    sanity.heartBpm = 148;
    sanity.stareWarning = true;
    entity.x = 12.5;
    entity.y = 9.6;
    entity.state = 'HUNT';
    world.fusesInstalled = 3;
    world.elapsed = 164;
    world.mode = 'dead';
    world.deathReason = 'KEWARASAN HABIS';
  }
}
