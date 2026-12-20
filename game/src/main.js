// Orkestrator utama JAGA MALAM: input keyboard & mouse, fisika gerak, loop simulasi,
// interaksi pintu/sekring/genset/gerbang, dan pergantian status layar (judul/main/jeda/mati/kabur).
import { createAudioEngine } from './audio.js';
import { createEntity } from './entity.js';
import { createFlashlight } from './flashlight.js';
import { canOccupy, createLevelData, hasLineOfSight } from './map.js';
import { createRenderer } from './renderer.js';
import { createSanitySystem } from './sanity.js';
import { applyShotScenario } from './shots.js';
import { createSpriteBank } from './sprites.js';

const canvas = document.getElementById('game-canvas');
const sprites = createSpriteBank();
const renderer = createRenderer(canvas, sprites);
const audio = createAudioEngine();

const overlays = {
  title: document.getElementById('title-overlay'),
  pause: document.getElementById('pause-overlay'),
  death: document.getElementById('death-overlay'),
  escape: document.getElementById('escape-overlay'),
};

const keys = new Set();

function createInitialWorld() {
  const level = createLevelData();
  return {
    level,
    player: {
      x: level.playerStart.x,
      y: level.playerStart.y,
      dirX: level.playerStart.dirX,
      dirY: level.playerStart.dirY,
      radius: 0.22,
      sprinting: false,
      moving: false,
      walkPhase: 0,
      bobOffset: 0,
      stepAccum: 0,
    },
    entity: createEntity(level.entityStart),
    flashlight: createFlashlight(),
    sanity: createSanitySystem(),
    fusesInstalled: 0,
    gensetOn: false,
    elapsed: 0,
    mode: 'title', // 'title' | 'playing' | 'paused' | 'dead' | 'escaped'
    deathReason: '',
    prompt: '',
    entityInfo: { caught: false, distance: 10, lineOfSight: false, lookingAt: false, state: 'STALK' },
    showHudInShot: false,
    lightLevels: level.emergencyLights.map(() => 0.7),
  };
}

let world = createInitialWorld();

function showOverlay(name) {
  for (const [k, el] of Object.entries(overlays)) {
    if (!el) continue;
    el.classList.toggle('hidden', k !== name);
  }
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function populateStats(containerId, entries) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = entries
    .map(
      ([label, val]) =>
        `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-val">${val}</div></div>`,
    )
    .join('');
}

function lockPointer() {
  if (canvas.requestPointerLock) {
    try {
      const res = canvas.requestPointerLock();
      if (res && typeof res.catch === 'function') {
        res.catch(() => {});
      }
    } catch {
      // Fallback panah kiri/kanan atau drag tetap berfungsi penuh
    }
  }
}

function startNewRun() {
  world = createInitialWorld();
  world.mode = 'playing';
  showOverlay(null);
  audio.unlock();
  lockPointer();
}

function setPaused(paused) {
  if (world.mode !== 'playing' && world.mode !== 'paused') return;
  world.mode = paused ? 'paused' : 'playing';
  showOverlay(paused ? 'pause' : null);
  if (!paused) {
    audio.unlock();
    lockPointer();
  }
}

function findInteractable() {
  const { player, level, gensetOn } = world;

  // Cek item di dekat pemain dalam jangkauan interaksi 1.55 petak
  let bestItem = null;
  let bestDist = 1.55;
  for (const item of level.items) {
    if (item.collected) continue;
    const d = Math.hypot(item.x - player.x, item.y - player.y);
    if (d < bestDist && hasLineOfSight(level, player.x, player.y, item.x, item.y)) {
      bestDist = d;
      bestItem = item;
    }
  }

  if (bestItem) {
    if (bestItem.kind === 'fuse') return { type: 'item', item: bestItem, label: `[E] AMBIL ${bestItem.name}` };
    if (bestItem.kind === 'battery') return { type: 'item', item: bestItem, label: '[E] AMBIL BATERAI (+35%)' };
    if (bestItem.kind === 'tonic') return { type: 'item', item: bestItem, label: '[E] MINUM TONIKUM (+40%)' };
    if (bestItem.kind === 'generator') {
      if (gensetOn) return { type: 'info', label: 'GENSET MENYALA — GERBANG UTAMA TERBUKA' };
      if (world.fusesInstalled < 5) {
        return { type: 'info', label: `BUTUH 5 SEKRING UNTUK GENSET (${world.fusesInstalled}/5)` };
      }
      return { type: 'genset', item: bestItem, label: '[E] PASANG 5 SEKRING & NYALAKAN GENSET' };
    }
  }

  // Cek pintu di depan pemain
  for (const [key, door] of level.doors.entries()) {
    const [gx, gy] = key.split(',').map(Number);
    const cx = gx + 0.5;
    const cy = gy + 0.5;
    const dx = cx - player.x;
    const dy = cy - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 1.65 && (dx * player.dirX + dy * player.dirY) / (d || 1) > 0.35) {
      return {
        type: 'door',
        door,
        label: door.target > 0.5 ? `[E] TUTUP ${door.name}` : `[E] BUKA ${door.name}`,
      };
    }
  }

  // Cek Gerbang Besi Utama
  const gx = level.exitGate.x - player.x;
  const gy = level.exitGate.y - player.y;
  const gd = Math.hypot(gx, gy);
  if (gd < 2.1) {
    if (level.exitGate.open) return { type: 'exit', label: '[E] DORONG GERBANG & KABUR' };
    if (gensetOn) return { type: 'gate', label: '[E] BUKA GERBANG BESI UTAMA' };
    return { type: 'info', label: 'GERBANG TERKUNCI LISTRIK — NYALAKAN GENSET' };
  }

  return null;
}

function triggerInteract() {
  if (world.mode !== 'playing') return;
  const hit = findInteractable();
  if (!hit) return;

  if (hit.type === 'item') {
    hit.item.collected = true;
    audio.playPickup();
    if (hit.item.kind === 'fuse') world.fusesInstalled++;
    if (hit.item.kind === 'battery') world.flashlight.recharge(35);
    if (hit.item.kind === 'tonic') world.sanity.restore(40);
  } else if (hit.type === 'genset') {
    hit.item.activated = true;
    world.gensetOn = true;
    world.level.exitGate.open = true;
    audio.playGensetStart();
  } else if (hit.type === 'gate' || hit.type === 'exit') {
    world.level.exitGate.open = true;
    audio.playDoor();
    triggerWin();
  } else if (hit.type === 'door') {
    hit.door.target = hit.door.target > 0.5 ? 0 : 1;
    audio.playDoor();
  }
}

function triggerWin() {
  if (world.mode !== 'playing') return;
  world.mode = 'escaped';
  document.exitPointerLock?.();
  showOverlay('escape');
  const score = Math.max(
    200,
    Math.round(2000 - world.elapsed * 4 + world.sanity.value * 5 + world.flashlight.battery * 2),
  );
  populateStats('escape-stats', [
    ['WAKTU KABUR', formatTime(world.elapsed)],
    ['SEKRING GENSET', `${world.fusesInstalled} / 5`],
    ['BATERAI TERSISA', `${Math.round(world.flashlight.battery)}%`],
    ['SKOR EVAKUASI', `${score} POIN`],
  ]);
}

function triggerDeath(reason) {
  if (world.mode !== 'playing') return;
  world.mode = 'dead';
  world.deathReason = reason;
  document.exitPointerLock?.();
  audio.playJumpscare();
  showOverlay('death');
  const causeEl = document.getElementById('death-cause');
  if (causeEl) {
    causeEl.textContent =
      reason === 'DITEMUKAN PENUNGGU'
        ? 'Penunggu Balai menangkapmu di kegelapan. Gunakan kilat [Q] atau padamkan senter [F] untuk mengecohnya.'
        : 'Kewarasanmu habis setelah terlalu lama menatap Penunggu dalam gelap. Aliihkan pandangan dan cari lampu merah darurat.';
  }
  populateStats('death-stats', [
    ['PENYEBAB', reason],
    ['WAKTU BERTAHAN', formatTime(world.elapsed)],
    ['SEKRING TERKUMPUL', `${world.fusesInstalled} / 5`],
    ['BATERAI TERSISA', `${Math.round(world.flashlight.battery)}%`],
  ]);
}

function rotatePlayer(deltaAngle) {
  const c = Math.cos(deltaAngle);
  const s = Math.sin(deltaAngle);
  const { player } = world;
  const nx = player.dirX * c - player.dirY * s;
  const ny = player.dirX * s + player.dirY * c;
  player.dirX = nx;
  player.dirY = ny;
}

function updateGame(dt) {
  const { player, level, flashlight, sanity, entity } = world;
  world.elapsed += dt;

  // Buka/tutup pintu secara halus
  for (const door of level.doors.values()) {
    door.open += (door.target - door.open) * Math.min(1, dt * 6.5);
  }

  // Putar pandangan lewat tombol panah (pendamping mouse agar selalu nyaman)
  if (keys.has('ArrowLeft')) rotatePlayer(-2.1 * dt);
  if (keys.has('ArrowRight')) rotatePlayer(2.1 * dt);

  // Gerakan WASD / Panah Atas-Bawah (A = kiri, D = kanan, nyaman di kegelapan)
  const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
  const sprintHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
  player.sprinting = sprintHeld && (forward !== 0 || strafe !== 0);
  player.moving = forward !== 0 || strafe !== 0;

  if (player.moving) {
    const moveSpeed = (player.sprinting ? 3.45 : 2.25) * dt;
    const len = Math.hypot(forward, strafe) || 1;
    const normF = forward / len;
    const normS = strafe / len;
    const rightX = -player.dirY;
    const rightY = player.dirX;
    const vx = (player.dirX * normF + rightX * normS) * moveSpeed;
    const vy = (player.dirY * normF + rightY * normS) * moveSpeed;

    if (canOccupy(level, player.x + vx, player.y, player.radius)) player.x += vx;
    if (canOccupy(level, player.x, player.y + vy, player.radius)) player.y += vy;

    player.walkPhase += dt * (player.sprinting ? 13.5 : 8.8);
    player.bobOffset = Math.sin(player.walkPhase) * (player.sprinting ? 4.2 : 2.5);
    player.stepAccum += dt * (player.sprinting ? 1.65 : 1.05);
    if (player.stepAccum >= 1) {
      player.stepAccum = 0;
      audio.playFootstep(player.sprinting);
    }
  } else {
    player.bobOffset *= Math.max(0, 1 - dt * 8);
  }

  flashlight.update(dt, world.elapsed);
  world.entityInfo = entity.update(dt, level, player, flashlight, world.elapsed);

  // Cek lampu darurat terdekat (menenangkan kewarasan)
  let nearEmergencyLamp = false;
  for (const lamp of level.emergencyLights) {
    if (Math.hypot(player.x - lamp.x, player.y - lamp.y) < 2.6) {
      nearEmergencyLamp = true;
      break;
    }
  }

  // Perbarui kedipan lampu merah darurat
  for (let i = 0; i < level.emergencyLights.length; i++) {
    const lamp = level.emergencyLights[i];
    const t = world.elapsed * 2.4 + lamp.phase;
    const flick = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.1) * Math.cos(t * 1.7));
    world.lightLevels[i] = level.exitGate.open ? 0.15 : flick;
  }

  const collapsed = sanity.update(dt, {
    lookingAtEntity: world.entityInfo.lookingAt,
    entityDistance: world.entityInfo.distance,
    hasLineOfSight: world.entityInfo.lineOfSight,
    lightOn: flashlight.on && flashlight.battery > 0,
    nearEmergencyLamp,
    burstActive: flashlight.burstTimer > 0,
  });

  const interact = findInteractable();
  world.prompt = interact ? interact.label : '';

  // Cek kemenangan otomatis jika sudah keluar menembus gerbang yang terbuka
  if (level.exitGate.open && player.y >= 20.15 && Math.abs(player.x - 12.5) < 1.4) {
    triggerWin();
    return;
  }

  if (world.entityInfo.caught) {
    triggerDeath('DITEMUKAN PENUNGGU');
    return;
  }
  if (collapsed) {
    triggerDeath('KEWARASAN HABIS');
    return;
  }

  audio.update(dt, {
    heartBpm: sanity.heartBpm,
    entityDistance: world.entityInfo.distance,
    gensetOn: world.gensetOn,
    playing: true,
  });
}

// Event listeners keyboard & mouse
document.getElementById('start-btn')?.addEventListener('click', startNewRun);
document.getElementById('resume-btn')?.addEventListener('click', () => setPaused(false));
document.getElementById('restart-pause-btn')?.addEventListener('click', startNewRun);
document.getElementById('retry-btn')?.addEventListener('click', startNewRun);
document.getElementById('again-btn')?.addEventListener('click', startNewRun);

canvas.addEventListener('click', () => {
  if (world.mode === 'playing') {
    audio.unlock();
    lockPointer();
  }
});

document.addEventListener('mousemove', (e) => {
  if (world.mode !== 'playing') return;
  if (document.pointerLockElement === canvas) {
    rotatePlayer(e.movementX * 0.0024);
  }
});

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (e.code === 'Enter' && world.mode === 'title') {
    startNewRun();
    return;
  }
  if (e.code === 'KeyR' && (world.mode === 'dead' || world.mode === 'escaped')) {
    startNewRun();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (world.mode === 'playing') setPaused(true);
    else if (world.mode === 'paused') setPaused(false);
    return;
  }

  if (world.mode !== 'playing') return;

  if (e.code === 'KeyF') {
    world.flashlight.toggle();
    audio.playClick();
  } else if (e.code === 'KeyQ') {
    if (world.flashlight.tryBurst()) {
      world.entity.applyFlashburst();
      audio.playBurst();
    } else {
      audio.playClick();
    }
  } else if (e.code === 'KeyE') {
    triggerInteract();
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// Dukungan mode pengambilan screenshot deterministik untuk bukti nyata dari kode game sendiri
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');

if (shotMode) {
  world.mode = 'playing';
  world.showHudInShot = true;
  applyShotScenario(shotMode, world);
  // Hitung ulang prompt nyata dari posisi pemain
  const interact = findInteractable();
  world.prompt = interact ? interact.label : '';
  for (let i = 0; i < world.lightLevels.length; i++) {
    world.lightLevels[i] = 0.72;
  }
  if (world.mode === 'escaped') {
    const score = Math.max(
      200,
      Math.round(2000 - world.elapsed * 4 + world.sanity.value * 5 + world.flashlight.battery * 2),
    );
    populateStats('escape-stats', [
      ['WAKTU KABUR', formatTime(world.elapsed)],
      ['SEKRING GENSET', `${world.fusesInstalled} / 5`],
      ['BATERAI TERSISA', `${Math.round(world.flashlight.battery)}%`],
      ['SKOR EVAKUASI', `${score} POIN`],
    ]);
    showOverlay('escape');
  } else if (world.mode === 'dead') {
    const causeEl = document.getElementById('death-cause');
    if (causeEl) causeEl.textContent = 'Kewarasanmu habis di kegelapan.';
    populateStats('death-stats', [
      ['PENYEBAB', world.deathReason || 'DITEMUKAN PENUNGGU'],
      ['WAKTU BERTAHAN', formatTime(world.elapsed)],
      ['SEKRING TERKUMPUL', `${world.fusesInstalled} / 5`],
      ['BATERAI TERSISA', `${Math.round(world.flashlight.battery)}%`],
    ]);
    showOverlay('death');
  } else {
    showOverlay(null);
  }
  renderer.render(world);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
} else {
  showOverlay('title');
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    if (world.mode === 'playing') {
      updateGame(dt);
    } else if (world.mode === 'title') {
      world.elapsed += dt;
      for (let i = 0; i < world.lightLevels.length; i++) {
        world.lightLevels[i] = 0.55 + 0.45 * Math.sin(world.elapsed * 3 + i);
      }
    }
    renderer.render(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
