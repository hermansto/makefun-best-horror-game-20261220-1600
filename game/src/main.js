// Orkestrator utama JAGA MALAM v2 (9 Ruang, 6 Sekring, 3 Segel, 3 Ancaman, 3 Akhir, 144 Shift):
// input keyboard & mouse, loop simulasi, mekanik Pin Sorot [Q]/[F], Umpan Lonceng [B]/[E], & transisi akhir.
import { createAudioEngine } from './audio.js';
import { createThreats, emitNoise, triggerStrobeOnThreats, updateThreats } from './entity.js';
import { evaluateEnding } from './endings.js';
import { createFlashlight } from './flashlight.js';
import { canOccupy, createLevelData, hasLineOfSight } from './map.js';
import { createRenderer } from './renderer.js';
import { createSanitySystem } from './sanity.js';
import { applyShotScenario } from './shots.js';
import { TOTAL_SHIFTS } from './shifts.js';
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
let selectedShift = 37;

function createInitialWorld(shiftNum = selectedShift) {
  const level = createLevelData(shiftNum);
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
    threats: createThreats(level),
    flashlight: createFlashlight(level.shift.batteryDrainMult),
    sanity: createSanitySystem(),
    fusesInstalled: 0,
    sealsCollected: 0,
    gensetOn: false,
    decoyCharges: 2,
    elapsed: 0,
    mode: 'title', // 'title' | 'playing' | 'paused' | 'dead' | 'escaped'
    deathReason: '',
    ending: null,
    prompt: '',
    threatInfo: {
      caughtBy: null,
      penungguDistance: 10,
      penungguLos: false,
      penungguLooking: false,
      penungguPinnedNow: false,
      bayangDistance: 12,
      bayangRepelledNow: false,
    },
    activeWaves: [],
    stats: {
      beamPins: 0,
      bellsRung: 0,
      strobesUsed: 0,
    },
    eventBanner: null,
    lightLevels: level.emergencyLights.map(() => 0.72),
  };
}

let world = createInitialWorld(selectedShift);

function updateShiftBadge() {
  const el = document.getElementById('shift-indicator');
  if (el) {
    el.textContent = `${world.level.shift.code} · ${world.level.shift.label} — Tekan [T] ganti shift (1–${TOTAL_SHIFTS})`;
  }
}

function showOverlay(name) {
  for (const [k, el] of Object.entries(overlays)) {
    if (!el) continue;
    el.classList.toggle('hidden', k !== name);
  }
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

function pushBanner(text, sub = '', color = '#7be8ff', duration = 2.4) {
  world.eventBanner = { text, sub, color, timer: duration };
}

function spawnSoundWave(x, y, color = '236, 62, 54') {
  world.activeWaves.push({ x, y, age: 0, rings: 3, color });
}

function lockPointer() {
  if (canvas.requestPointerLock) {
    try {
      const res = canvas.requestPointerLock();
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch {
      // Panah kiri/kanan selalu menjadi cadangan
    }
  }
}

function startNewRun(shiftNum = selectedShift) {
  selectedShift = shiftNum;
  world = createInitialWorld(selectedShift);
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
  let bestItem = null;
  let bestDist = 1.6;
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
    if (bestItem.kind === 'seal') return { type: 'item', item: bestItem, label: `[E] AMBIL ${bestItem.name}` };
    if (bestItem.kind === 'battery') return { type: 'item', item: bestItem, label: '[E] AMBIL BATERAI (+35%)' };
    if (bestItem.kind === 'tonic') return { type: 'item', item: bestItem, label: '[E] MINUM TONIKUM (+40%)' };
    if (bestItem.kind === 'generator') {
      if (gensetOn) return { type: 'info', label: 'GENSET MENYALA — GERBANG UTAMA TERBUKA' };
      if (world.fusesInstalled < 6) {
        return { type: 'info', label: `BUTUH 6 SEKRING UNTUK GENSET (${world.fusesInstalled}/6)` };
      }
      return { type: 'genset', item: bestItem, label: '[E] PASANG 6 SEKRING & NYALAKAN GENSET' };
    }
  }

  // Cek Lonceng Umpan Dinding terdekat
  for (const bell of level.bells) {
    const d = Math.hypot(bell.x - player.x, bell.y - player.y);
    if (d < 1.75 && hasLineOfSight(level, player.x, player.y, bell.x, bell.y)) {
      return { type: 'bell', bell, label: `[E] BUNYIKAN ${bell.name} (UMPAN)` };
    }
  }

  // Cek Altar Balai (Akhir II: SEGEL SUBUH)
  const ad = Math.hypot(level.altar.x - player.x, level.altar.y - player.y);
  if (ad < 1.85) {
    if (level.altar.sealed) return { type: 'info', label: 'ALTAR TERSEGEL — SUBUH TELAH TIBA' };
    if (world.sealsCollected < 3) {
      return { type: 'info', label: `ALTAR BALAI — BUTUH 3 SEGEL (${world.sealsCollected}/3)` };
    }
    return { type: 'altar', label: '[E] SEGEL ALTAR BALAI (AKHIR II: SEGEL SUBUH)' };
  }

  // Cek pintu di depan pemain
  for (const [key, door] of level.doors.entries()) {
    const [gx, gy] = key.split(',').map(Number);
    const dx = gx + 0.5 - player.x;
    const dy = gy + 0.5 - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 1.65 && (dx * player.dirX + dy * player.dirY) / (d || 1) > 0.35) {
      if (door.locked && !gensetOn) {
        return { type: 'info', label: `${door.name} TERKUNCI LISTRIK — NYALAKAN GENSET` };
      }
      return {
        type: 'door',
        key,
        door,
        label: door.target > 0.5 ? `[E] TUTUP ${door.name}` : `[E] BUKA ${door.name}`,
      };
    }
  }

  // Cek Gerbang Besi Utama (Akhir I: KABUR FAJAR)
  const gd = Math.hypot(level.exitGate.x - player.x, level.exitGate.y - player.y);
  if (gd < 2.15) {
    if (level.exitGate.open) return { type: 'exit', label: '[E] DORONG GERBANG & KABUR (AKHIR I)' };
    if (gensetOn) return { type: 'gate', label: '[E] BUKA GERBANG BESI UTAMA' };
    return { type: 'info', label: 'GERBANG TERKUNCI — NYALAKAN GENSET (6 SEKRING)' };
  }

  return null;
}

function ringBellAt(x, y, label) {
  world.stats.bellsRung++;
  spawnSoundWave(x, y, '242, 92, 54');
  emitNoise(world.threats, x, y, 28, true);
  audio.playBell();
  pushBanner(`${label} BERDENTANG!`, 'Gelombang suara memancing Gema Saksi & Penunggu menjauh', '#ff9942', 2.6);
}

function triggerInteract() {
  if (world.mode !== 'playing') return;
  const hit = findInteractable();
  if (!hit) return;

  if (hit.type === 'item') {
    hit.item.collected = true;
    audio.playPickup();
    if (hit.item.kind === 'fuse') {
      world.fusesInstalled++;
      emitNoise(world.threats, hit.item.x, hit.item.y, 10, false);
      pushBanner(`SEKRING DIAMBIL (${world.fusesInstalled}/6)`, 'Suara klik logam terdengar Gema Saksi di dekatmu', '#f4c256', 1.8);
    }
    if (hit.item.kind === 'seal') {
      world.sealsCollected++;
      pushBanner(`SEGEL SUBUH (${world.sealsCollected}/3)`, 'Bawa 3 Segel ke Altar Balai di Aula Utama untuk Akhir II', '#78d8ff', 2.2);
    }
    if (hit.item.kind === 'battery') world.flashlight.recharge(35);
    if (hit.item.kind === 'tonic') world.sanity.restore(40);
  } else if (hit.type === 'bell') {
    hit.bell.pulse = 1.8;
    ringBellAt(hit.bell.x, hit.bell.y, hit.bell.name);
  } else if (hit.type === 'genset') {
    hit.item.activated = true;
    world.gensetOn = true;
    world.level.exitGate.open = true;
    for (const door of world.level.doors.values()) door.locked = false;
    audio.playGensetStart();
    pushBanner('GENSET 6-SEKRING MENYALA!', 'Pintu listrik terbuka & Gerbang Utama siap dituju (Akhir I)', '#6ae0a0', 3.0);
  } else if (hit.type === 'altar') {
    world.level.altar.sealed = true;
    audio.playBell();
    finishRun('segel');
  } else if (hit.type === 'gate' || hit.type === 'exit') {
    world.level.exitGate.open = true;
    audio.playDoor();
    finishRun('fajar');
  } else if (hit.type === 'door') {
    hit.door.target = hit.door.target > 0.5 ? 0 : 1;
    audio.playDoor();
    emitNoise(world.threats, world.player.x, world.player.y, 9.5, false);
  }
}

function deployPortableBell() {
  if (world.mode !== 'playing') return;
  if (world.decoyCharges <= 0) {
    audio.playClick();
    pushBanner('LONCENG UMPAN HABIS', 'Cari 3 Lonceng Umpan Dinding di seluruh ruang Balai', '#ff6b57', 1.8);
    return;
  }
  world.decoyCharges--;
  const tx = world.player.x + world.player.dirX * 3.4;
  const ty = world.player.y + world.player.dirY * 3.4;
  ringBellAt(tx, ty, 'LONCENG UMPAN LEMPAR');
}

function finishRun(endingId) {
  if (world.mode !== 'playing') return;
  const ending = evaluateEnding(endingId, world);
  world.ending = ending;
  world.mode = ending.won ? 'escaped' : 'dead';
  document.exitPointerLock?.();

  if (ending.won) {
    showOverlay('escape');
    const eye = document.getElementById('escape-eyebrow');
    const head = document.getElementById('escape-heading');
    const desc = document.getElementById('escape-desc');
    const btn = document.getElementById('again-btn');
    const panel = document.querySelector('.panel-escape');
    if (eye) eye.textContent = ending.timeStamp;
    if (head) head.textContent = `${ending.title} — ${ending.code}`;
    if (desc) desc.textContent = ending.epilogue;
    if (btn) btn.textContent = 'RONDA BARU [R]';
    if (panel) panel.classList.toggle('panel-segel', ending.theme === 'gold');
    populateStats('escape-stats', ending.stats);
  } else {
    audio.playJumpscare();
    showOverlay('death');
    const causeEl = document.getElementById('death-cause');
    if (causeEl) causeEl.textContent = ending.epilogue;
    populateStats('death-stats', ending.stats);
  }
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
  const { player, level, flashlight, sanity } = world;
  world.elapsed += dt;

  if (world.eventBanner && world.eventBanner.timer > 0) {
    world.eventBanner.timer = Math.max(0, world.eventBanner.timer - dt);
  }

  // Animasi pintu & lonceng dinding
  for (const door of level.doors.values()) {
    door.open += (door.target - door.open) * Math.min(1, dt * 6.5);
  }
  for (const bell of level.bells) {
    if (bell.pulse > 0) bell.pulse = Math.max(0, bell.pulse - dt);
  }
  for (const wave of world.activeWaves) {
    wave.age += dt;
  }
  world.activeWaves = world.activeWaves.filter((w) => w.age < 2.2);

  if (keys.has('ArrowLeft')) rotatePlayer(-2.15 * dt);
  if (keys.has('ArrowRight')) rotatePlayer(2.15 * dt);

  const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
  const sprintHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
  player.sprinting = sprintHeld && (forward !== 0 || strafe !== 0);
  player.moving = forward !== 0 || strafe !== 0;

  if (player.moving) {
    const moveSpeed = (player.sprinting ? 3.48 : 2.3) * dt;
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
      if (player.sprinting) emitNoise(world.threats, player.x, player.y, 15, false);
    }
  } else {
    player.bobOffset *= Math.max(0, 1 - dt * 8);
  }

  flashlight.update(dt, world.elapsed);
  world.threatInfo = updateThreats(dt, world);

  let nearEmergencyLamp = false;
  for (const lamp of level.emergencyLights) {
    if (Math.hypot(player.x - lamp.x, player.y - lamp.y) < 2.8) {
      nearEmergencyLamp = true;
      break;
    }
  }

  for (let i = 0; i < level.emergencyLights.length; i++) {
    const lamp = level.emergencyLights[i];
    const t = world.elapsed * 2.4 + lamp.phase;
    const flick = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.1) * Math.cos(t * 1.7));
    world.lightLevels[i] = level.exitGate.open ? 0.14 : flick;
  }

  const collapsed = sanity.update(dt, {
    lookingAtEntity: world.threatInfo.penungguLooking,
    entityDistance: world.threatInfo.penungguDistance,
    hasLineOfSight: world.threatInfo.penungguLos,
    lightOn: flashlight.on && flashlight.battery > 0,
    nearEmergencyLamp,
    burstActive: flashlight.burstTimer > 0,
    bayangDistance: world.threatInfo.bayangDistance,
  });

  const interact = findInteractable();
  world.prompt = interact ? interact.label : '';

  if (level.exitGate.open && player.y >= 25.2 && Math.abs(player.x - 16.0) < 1.5) {
    finishRun('fajar');
    return;
  }
  if (world.threatInfo.caughtBy) {
    world.deathReason = world.threatInfo.caughtBy;
    finishRun('tertinggal');
    return;
  }
  if (collapsed) {
    world.deathReason = 'KEWARASAN HABIS';
    finishRun('tertinggal');
    return;
  }

  audio.update(dt, {
    heartBpm: sanity.heartBpm,
    entityDistance: Math.min(world.threatInfo.penungguDistance, world.threatInfo.bayangDistance),
    gensetOn: world.gensetOn,
    playing: true,
  });
}

// Event listeners keyboard & mouse
document.getElementById('start-btn')?.addEventListener('click', () => startNewRun(selectedShift));
document.getElementById('resume-btn')?.addEventListener('click', () => setPaused(false));
document.getElementById('restart-pause-btn')?.addEventListener('click', () => startNewRun(selectedShift));
document.getElementById('retry-btn')?.addEventListener('click', () => startNewRun(selectedShift));
document.getElementById('again-btn')?.addEventListener('click', () => startNewRun(((selectedShift) % TOTAL_SHIFTS) + 1));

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

  if (world.mode === 'title' && e.code === 'KeyT') {
    selectedShift = (selectedShift % TOTAL_SHIFTS) + 1;
    world = createInitialWorld(selectedShift);
    updateShiftBadge();
    return;
  }
  if (e.code === 'Enter' && world.mode === 'title') {
    startNewRun(selectedShift);
    return;
  }
  if (e.code === 'KeyR' && (world.mode === 'dead' || world.mode === 'escaped')) {
    const nextShift = world.mode === 'escaped' ? (selectedShift % TOTAL_SHIFTS) + 1 : selectedShift;
    startNewRun(nextShift);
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
      world.stats.strobesUsed++;
      const hits = triggerStrobeOnThreats(world.threats, world.level, world.player, world.flashlight);
      if (hits.length > 0) {
        pushBanner(`KILAT MELUMPUHKAN: ${hits.join(' & ')}!`, '3.4 detik celah untuk kabur atau pasang genset', '#7be8ff', 2.4);
      }
      audio.playBurst();
    } else {
      audio.playClick();
    }
  } else if (e.code === 'KeyB') {
    deployPortableBell();
  } else if (e.code === 'KeyE') {
    triggerInteract();
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// Mode pengambilan screenshot deterministik (render langsung dari mesin permainan asli)
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const shiftParam = params.get('shift');
if (shiftParam) selectedShift = Number(shiftParam) || 37;

if (shotMode) {
  world = createInitialWorld(selectedShift);
  world.mode = 'playing';
  applyShotScenario(shotMode, world);
  if (world.mode === 'escaped' || world.mode === 'dead') {
    const endingId = world.mode === 'escaped' ? 'fajar' : 'tertinggal';
    const ending = evaluateEnding(endingId, world);
    const eye = document.getElementById('escape-eyebrow');
    const head = document.getElementById('escape-heading');
    const desc = document.getElementById('escape-desc');
    if (eye) eye.textContent = ending.timeStamp;
    if (head) head.textContent = `${ending.title} — ${ending.code}`;
    if (desc) desc.textContent = ending.epilogue;
    populateStats('escape-stats', ending.stats);
    populateStats('death-stats', ending.stats);
    showOverlay(world.mode === 'escaped' ? 'escape' : 'death');
  } else {
    showOverlay(null);
  }
  // lightLevels sudah di-set per-shot di shots.js (0.74 default, 0.82 untuk cover pin)
  renderer.render(world);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
} else {
  world = createInitialWorld(selectedShift);
  updateShiftBadge();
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
