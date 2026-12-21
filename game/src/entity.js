// Tiga ancaman horor berbeda dengan mekanik taktis nyata:
// 1. PENUNGGU — Terkunci (PINNED) saat disorot senter, terpental & pendar saat Kilat [Q], memburu jika lengah.
// 2. GEMA — Pemburu suara: tuli saat tenang, melesat menuju Lonceng Umpan [B]/[E] atau langkah lari.
// 3. BAYANG — Hanya aktif cepat di kegelapan (shutter [F] padam / baterai 0%), mundur ketakutan saat disorot cahaya!
import { hasLineOfSight, isWalkable } from './map.js';

function findNextStep(level, sx, sy, tx, ty) {
  const startX = Math.floor(sx);
  const startY = Math.floor(sy);
  const goalX = Math.max(1, Math.min(level.width - 2, Math.floor(tx)));
  const goalY = Math.max(1, Math.min(level.height - 2, Math.floor(ty)));
  if (startX === goalX && startY === goalY) return { x: tx, y: ty };

  const queue = [[startX, startY]];
  const visited = new Map();
  visited.set(`${startX},${startY}`, null);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let found = null;
  let iterations = 0;
  while (queue.length > 0 && iterations < 360) {
    iterations++;
    const [cx, cy] = queue.shift();
    if (cx === goalX && cy === goalY) {
      found = [cx, cy];
      break;
    }
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      if (!isWalkable(level, nx + 0.5, ny + 0.5, true)) continue;
      visited.set(key, [cx, cy]);
      queue.push([nx, ny]);
    }
  }

  if (!found) return { x: tx, y: ty };
  let cur = found;
  let parent = visited.get(`${cur[0]},${cur[1]}`);
  while (parent && !(parent[0] === startX && parent[1] === startY)) {
    cur = parent;
    parent = visited.get(`${cur[0]},${cur[1]}`);
  }
  return { x: cur[0] + 0.5, y: cur[1] + 0.5 };
}

function inPlayerBeam(level, entity, player, flashlight, maxDist = 11.5) {
  if (!flashlight.on || flashlight.battery <= 0) return { inBeam: false, los: false, dist: 99, align: 0 };
  const dx = player.x - entity.x;
  const dy = player.y - entity.y;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const los = hasLineOfSight(level, entity.x, entity.y, player.x, player.y);
  const align = (player.dirX * -dx + player.dirY * -dy) / dist;
  return {
    inBeam: los && align > 0.87 && dist < maxDist,
    los,
    dist,
    align,
  };
}

function moveEntity(level, ent, vx, vy, dt) {
  const nx = ent.x + vx * dt;
  const ny = ent.y + vy * dt;
  if (isWalkable(level, nx, ent.y, false)) ent.x = nx;
  if (isWalkable(level, ent.x, ny, false)) ent.y = ny;
}

function openNearbyDoors(level, ent) {
  const gx = Math.floor(ent.x);
  const gy = Math.floor(ent.y);
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const door = level.doors.get(`${gx + ox},${gy + oy}`);
    if (door && !door.locked && door.target < 1) door.target = 1;
  }
}

export function createThreats(level) {
  const penungguPatrol = [
    { x: 15.5, y: 14.5 },
    { x: 6.5, y: 6.5 },
    { x: 6.5, y: 13.5 },
    { x: 15.5, y: 19.5 },
    { x: 25.5, y: 19.5 },
    { x: 25.5, y: 6.5 },
    { x: 16.5, y: 4.5 },
  ];
  const gemaPatrol = [
    { x: 25.0, y: 18.0 },
    { x: 16.5, y: 21.0 },
    { x: 6.5, y: 19.5 },
    { x: 16.5, y: 10.5 },
    { x: 25.5, y: 6.5 },
  ];
  const bayangPatrol = [
    { x: 6.5, y: 13.0 },
    { x: 6.5, y: 21.0 },
    { x: 16.5, y: 10.0 },
    { x: 25.5, y: 22.0 },
    { x: 25.5, y: 6.0 },
    { x: 16.5, y: 4.5 },
  ];

  return {
    penunggu: {
      kind: 'penunggu',
      label: 'PENUNGGU BALAI',
      x: level.shift.spawns.penunggu.x,
      y: level.shift.spawns.penunggu.y,
      state: 'STALK', // 'STALK' | 'PINNED' | 'HUNT' | 'STUNNED'
      stunTimer: 0,
      pinGauge: 0,
      patrolIndex: 0,
      patrolWait: 1.2,
      lastKnownX: level.shift.spawns.penunggu.x,
      lastKnownY: level.shift.spawns.penunggu.y,
      memoryTimer: 0,
      stepPhase: 0,
      animTime: 0,
      patrolPoints: penungguPatrol,
    },
    gema: {
      kind: 'gema',
      label: 'GEMA SAKSI',
      x: level.shift.spawns.gema.x,
      y: level.shift.spawns.gema.y,
      state: 'STALK', // 'STALK' | 'LURED' | 'HUNT' | 'STUNNED'
      stunTimer: 0,
      patrolIndex: 0,
      patrolWait: 1.4,
      lureX: level.shift.spawns.gema.x,
      lureY: level.shift.spawns.gema.y,
      lureTimer: 0,
      noiseX: level.shift.spawns.gema.x,
      noiseY: level.shift.spawns.gema.y,
      noiseTimer: 0,
      stepPhase: 0,
      animTime: 0,
      patrolPoints: gemaPatrol,
    },
    bayang: {
      kind: 'bayang',
      label: 'BAYANG GELAP',
      x: level.shift.spawns.bayang.x,
      y: level.shift.spawns.bayang.y,
      state: 'DORMANT', // 'DORMANT' | 'DARK_HUNT' | 'REPELLED'
      repelTimer: 0,
      patrolIndex: 0,
      patrolWait: 1.8,
      stepPhase: 0,
      animTime: 0,
      patrolPoints: bayangPatrol,
    },
  };
}

// Bunyi menarik Gema Saksi (dan sedikit mengalihkan Penunggu) — dipicu Lonceng Umpan, Sekring, Pintu, Lari!
export function emitNoise(threats, x, y, radius = 18, isBell = false) {
  const dGema = Math.hypot(threats.gema.x - x, threats.gema.y - y);
  if (dGema <= radius) {
    if (isBell || threats.gema.lureTimer <= 0.3) {
      threats.gema.lureX = x;
      threats.gema.lureY = y;
      threats.gema.lureTimer = isBell ? 7.5 : 3.2;
      if (threats.gema.state !== 'STUNNED') threats.gema.state = 'LURED';
    }
  }
  // Lonceng umpan juga memecah fokus kejar Penunggu jika pemain tidak tepat di sampingnya
  const dPen = Math.hypot(threats.penunggu.x - x, threats.penunggu.y - y);
  if (isBell && dPen <= radius * 0.85 && threats.penunggu.state !== 'STUNNED') {
    threats.penunggu.lastKnownX = x;
    threats.penunggu.lastKnownY = y;
    threats.penunggu.memoryTimer = 4.2;
  }
}

export function triggerStrobeOnThreats(threats, level, player, flashlight) {
  const hits = [];
  for (const key of ['penunggu', 'gema', 'bayang']) {
    const ent = threats[key];
    const dx = ent.x - player.x;
    const dy = ent.y - player.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const los = hasLineOfSight(level, player.x, player.y, ent.x, ent.y);
    const align = (player.dirX * dx + player.dirY * dy) / dist;
    if (los && (align > 0.45 || dist < 3.2) && dist < 12.0) {
      if (key === 'penunggu' || key === 'gema') {
        ent.stunTimer = key === 'penunggu' ? 3.4 : 2.2;
        ent.state = 'STUNNED';
      } else {
        ent.repelTimer = 3.6;
        ent.state = 'REPELLED';
      }
      // Dorong mundur sedikit agar efek kilat terasa fisik
      const push = 0.65;
      moveEntity(level, ent, (dx / dist) * push, (dy / dist) * push, 1);
      hits.push(ent.label);
    }
  }
  return hits;
}

export function updateThreats(dt, world) {
  const { level, player, flashlight, threats, gensetOn, stats } = world;
  const powerMult = gensetOn ? 1.18 : 1.0;
  let caughtBy = null;
  let penungguLooking = false;
  let penungguLos = false;
  let penungguDist = 99;
  let penungguPinnedNow = false;
  let bayangDist = 99;
  let bayangRepelledNow = false;

  // --- 1. PENUNGGU BALAI (Mekanik: BEAM-PIN saat disorot senter!) ---
  {
    const ent = threats.penunggu;
    ent.animTime += dt;
    const dx = player.x - ent.x;
    const dy = player.y - ent.y;
    const dist = Math.hypot(dx, dy) || 0.0001;
    const los = hasLineOfSight(level, ent.x, ent.y, player.x, player.y);
    const align = (player.dirX * -dx + player.dirY * -dy) / dist;
    penungguDist = dist;
    penungguLos = los;
    penungguLooking = align > 0.88 && dist < 10.5;

    const pinnedByBeam =
      flashlight.on &&
      flashlight.battery > 0 &&
      los &&
      align > 0.89 &&
      dist < 10.8;

    if (ent.stunTimer > 0) {
      ent.stunTimer = Math.max(0, ent.stunTimer - dt);
      ent.state = 'STUNNED';
      if (ent.stunTimer === 0) ent.state = 'STALK';
    } else if (pinnedByBeam) {
      // KUNCI MEKANIK: Penunggu terkunci di tempat saat terus disorot senter!
      if (ent.state !== 'PINNED') {
        stats.beamPins++;
      }
      ent.state = 'PINNED';
      ent.pinGauge = Math.min(1, ent.pinGauge + dt * 1.4);
      ent.lastKnownX = player.x;
      ent.lastKnownY = player.y;
      ent.memoryTimer = 2.2;
      penungguPinnedNow = true;
    } else {
      ent.pinGauge = Math.max(0, ent.pinGauge - dt * 0.9);
      const hearRange = player.sprinting ? 12.0 : 4.2;
      const saw = los && dist < (flashlight.on ? 8.2 : 4.4);
      const heard = dist < hearRange && (player.moving || player.sprinting);

      if (saw || heard) {
        ent.state = 'HUNT';
        ent.lastKnownX = player.x;
        ent.lastKnownY = player.y;
        ent.memoryTimer = flashlight.on || player.sprinting ? 5.0 : 2.4;
      } else if (ent.state === 'HUNT') {
        ent.memoryTimer -= dt;
        if (ent.memoryTimer <= 0) ent.state = 'STALK';
      }

      if (ent.state === 'HUNT') openNearbyDoors(level, ent);

      let tx = ent.lastKnownX;
      let ty = ent.lastKnownY;
      let speed = 1.08 * powerMult;
      if (ent.state === 'HUNT') {
        const dest = los ? { x: player.x, y: player.y } : findNextStep(level, ent.x, ent.y, tx, ty);
        tx = dest.x;
        ty = dest.y;
        speed = (flashlight.on ? 2.22 : 2.58) * powerMult;
      } else {
        const wp = ent.patrolPoints[ent.patrolIndex % ent.patrolPoints.length];
        if (Math.hypot(wp.x - ent.x, wp.y - ent.y) < 0.8) {
          ent.patrolIndex = (ent.patrolIndex + 1) % ent.patrolPoints.length;
          ent.patrolWait = 1.2;
        }
        if (ent.patrolWait > 0) {
          ent.patrolWait -= dt;
          speed = 0;
        } else {
          const dest = findNextStep(level, ent.x, ent.y, wp.x, wp.y);
          tx = dest.x;
          ty = dest.y;
        }
      }

      if (speed > 0) {
        const tdx = tx - ent.x;
        const tdy = ty - ent.y;
        const td = Math.hypot(tdx, tdy) || 0.0001;
        if (td > 0.25) {
          moveEntity(level, ent, (tdx / td) * speed, (tdy / td) * speed, dt);
          ent.stepPhase += dt * (ent.state === 'HUNT' ? 9.0 : 3.0);
        }
      }
    }

    if (ent.state !== 'PINNED' && ent.state !== 'STUNNED' && dist < 0.78) {
      caughtBy = 'DITANGKAP PENUNGGU BALAI';
    }
  }

  // --- 2. GEMA SAKSI (Mekanik: Pemburu Suara & Umpan Lonceng!) ---
  {
    const ent = threats.gema;
    ent.animTime += dt;
    if (ent.stunTimer > 0) {
      ent.stunTimer = Math.max(0, ent.stunTimer - dt);
      ent.state = 'STUNNED';
      if (ent.stunTimer === 0) ent.state = 'STALK';
    } else {
      const distToPlayer = Math.hypot(player.x - ent.x, player.y - ent.y);
      // Langkah lari selalu memicu titik kebisingan pemain
      if (player.sprinting && distToPlayer < 18) {
        ent.noiseX = player.x;
        ent.noiseY = player.y;
        ent.noiseTimer = 4.5;
        if (ent.lureTimer <= 0) ent.state = 'HUNT';
      }
      if (ent.lureTimer > 0) {
        ent.lureTimer = Math.max(0, ent.lureTimer - dt);
        ent.state = 'LURED';
      } else if (ent.noiseTimer > 0) {
        ent.noiseTimer = Math.max(0, ent.noiseTimer - dt);
        ent.state = 'HUNT';
      } else {
        ent.state = 'STALK';
      }

      if (ent.state === 'LURED' || ent.state === 'HUNT') openNearbyDoors(level, ent);

      let tx = ent.x;
      let ty = ent.y;
      let speed = 1.05 * powerMult;
      if (ent.state === 'LURED') {
        const dest = findNextStep(level, ent.x, ent.y, ent.lureX, ent.lureY);
        tx = dest.x;
        ty = dest.y;
        speed = 2.72 * powerMult;
      } else if (ent.state === 'HUNT') {
        const dest = findNextStep(level, ent.x, ent.y, ent.noiseX, ent.noiseY);
        tx = dest.x;
        ty = dest.y;
        speed = 2.55 * powerMult;
      } else {
        const wp = ent.patrolPoints[ent.patrolIndex % ent.patrolPoints.length];
        if (Math.hypot(wp.x - ent.x, wp.y - ent.y) < 0.8) {
          ent.patrolIndex = (ent.patrolIndex + 1) % ent.patrolPoints.length;
        }
        const dest = findNextStep(level, ent.x, ent.y, wp.x, wp.y);
        tx = dest.x;
        ty = dest.y;
      }

      const tdx = tx - ent.x;
      const tdy = ty - ent.y;
      const td = Math.hypot(tdx, tdy) || 0.0001;
      if (td > 0.3) {
        moveEntity(level, ent, (tdx / td) * speed, (tdy / td) * speed, dt);
        ent.stepPhase += dt * (ent.state === 'STALK' ? 3.2 : 10.2);
      }

      if (ent.state !== 'STUNNED' && distToPlayer < 0.78) {
        caughtBy = 'DITANGKAP GEMA SAKSI';
      }
    }
  }

  // --- 3. BAYANG GELAP (Mekanik: Hanya cepat di GELAP, kabur saat disorot!) ---
  {
    const ent = threats.bayang;
    ent.animTime += dt;
    const dx = ent.x - player.x;
    const dy = ent.y - player.y;
    const dist = Math.hypot(dx, dy) || 0.0001;
    bayangDist = dist;
    const los = hasLineOfSight(level, player.x, player.y, ent.x, ent.y);
    const nearLamp = level.emergencyLights.some((l) => Math.hypot(ent.x - l.x, ent.y - l.y) < 3.4);
    const beamHit = flashlight.on && flashlight.battery > 0 && los && dist < 10.5;

    if (beamHit || ent.repelTimer > 0) {
      if (beamHit) ent.repelTimer = Math.max(ent.repelTimer, 1.35);
      else ent.repelTimer = Math.max(0, ent.repelTimer - dt);
      ent.state = 'REPELLED';
      bayangRepelledNow = true;
      // Merangkak mundur cepat menjauhi sorot lampu pemain!
      moveEntity(level, ent, (dx / dist) * 1.9, (dy / dist) * 1.9, dt);
      ent.stepPhase += dt * 8.0;
    } else if (!flashlight.on && !nearLamp) {
      ent.state = 'DARK_HUNT';
      const dest = los ? { x: player.x, y: player.y } : findNextStep(level, ent.x, ent.y, player.x, player.y);
      const tdx = dest.x - ent.x;
      const tdy = dest.y - ent.y;
      const td = Math.hypot(tdx, tdy) || 0.0001;
      if (td > 0.25) {
        const speed = 2.48 * powerMult;
        moveEntity(level, ent, (tdx / td) * speed, (tdy / td) * speed, dt);
        ent.stepPhase += dt * 11.2;
      }
      if (dist < 0.78) {
        caughtBy = 'DITERKAM BAYANG GELAP';
      }
    } else {
      // Saat senter menyala atau dekat lampu merah, Bayang tertahan lambat di sudut gelap
      ent.state = 'DORMANT';
      const wp = ent.patrolPoints[ent.patrolIndex % ent.patrolPoints.length];
      if (Math.hypot(wp.x - ent.x, wp.y - ent.y) < 0.8) {
        ent.patrolIndex = (ent.patrolIndex + 1) % ent.patrolPoints.length;
      }
      const dest = findNextStep(level, ent.x, ent.y, wp.x, wp.y);
      const tdx = dest.x - ent.x;
      const tdy = dest.y - ent.y;
      const td = Math.hypot(tdx, tdy) || 0.0001;
      if (td > 0.3) {
        moveEntity(level, ent, (tdx / td) * 0.85, (tdy / td) * 0.85, dt);
        ent.stepPhase += dt * 2.2;
      }
    }
  }

  return {
    caughtBy,
    penungguDistance: penungguDist,
    penungguLos,
    penungguLooking,
    penungguPinnedNow,
    bayangDistance: bayangDist,
    bayangRepelledNow,
  };
}
