// AI Penunggu Balai: berpatroli, mendengar langkah lari, tertarik sorot senter lama,
// melambat/menyingkir saat senter padam, dan terhenti sementara saat terkena kilat darurat (Q).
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
  while (queue.length > 0 && iterations < 320) {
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

export function createEntity(startPos) {
  const patrolPoints = [
    { x: 12.5, y: 9.2 },
    { x: 5.5, y: 7.2 },
    { x: 4.5, y: 14.5 },
    { x: 12.5, y: 13.0 },
    { x: 21.2, y: 13.6 },
    { x: 19.2, y: 6.2 },
    { x: 12.5, y: 4.5 },
  ];

  return {
    x: startPos.x,
    y: startPos.y,
    vx: 0,
    vy: 0,
    facingAngle: Math.PI * 0.5,
    state: 'STALK', // 'STALK' | 'HUNT' | 'STUNNED'
    stunTimer: 0,
    stareBuildup: 0,
    patrolIndex: 0,
    patrolWait: 1.5,
    lastKnownX: startPos.x,
    lastKnownY: startPos.y,
    memoryTimer: 0,
    stepPhase: 0,
    animTime: 0,
    damageCooldown: 0,

    applyFlashburst() {
      this.stunTimer = 3.0;
      this.state = 'STUNNED';
      this.stareBuildup = 0;
      this.memoryTimer = 0;
    },

    update(dt, level, player, flashlight, elapsed) {
      this.animTime += dt;
      if (this.damageCooldown > 0) this.damageCooldown = Math.max(0, this.damageCooldown - dt);

      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const los = hasLineOfSight(level, this.x, this.y, player.x, player.y);

      // Jika pemain menyorotkan senter tepat ke arah Penunggu, ia memendam amarah lalu memburu
      const dirToPlayerX = dx / dist;
      const dirToPlayerY = dy / dist;
      const align = player.dirX * dirToPlayerX + player.dirY * dirToPlayerY;
      const inBeam =
        flashlight.on &&
        flashlight.battery > 0 &&
        los &&
        align > 0.88 &&
        dist < 11.5;

      if (inBeam) {
        this.stareBuildup = Math.min(3.0, this.stareBuildup + dt);
      } else {
        this.stareBuildup = Math.max(0, this.stareBuildup - dt * 0.8);
      }

      if (this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
        if (this.stunTimer === 0) {
          this.state = 'STALK';
          this.patrolWait = 0.6;
        }
      } else {
        // Sumber pendeteksian: lari (berisik), sorot senter lama, atau sangat dekat di garis pandang
        const hearingRange = player.sprinting ? 11.5 : 4.2;
        const sawPlayer = los && dist < (flashlight.on ? 9.5 : 4.8);
        const heardPlayer = dist < hearingRange && (player.moving || player.sprinting);
        const provoked = this.stareBuildup > 1.25;

        if (sawPlayer || heardPlayer || provoked) {
          this.state = 'HUNT';
          this.lastKnownX = player.x;
          this.lastKnownY = player.y;
          this.memoryTimer = flashlight.on || player.sprinting ? 5.5 : 2.6;
        } else if (this.state === 'HUNT') {
          this.memoryTimer -= dt;
          if (this.memoryTimer <= 0) {
            this.state = 'STALK';
          }
        }
      }

      // Buka pintu tertutup jika Penunggu sedang memburu di dekatnya
      if (this.state === 'HUNT') {
        const gx = Math.floor(this.x);
        const gy = Math.floor(this.y);
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = `${gx + ox},${gy + oy}`;
          const door = level.doors.get(key);
          if (door && door.target < 1) door.target = 1;
        }
      }

      // Pilih target gerak berdasarkan perilaku saat ini
      let moveX = 0;
      let moveY = 0;
      let speed = 0;

      if (this.state === 'STUNNED') {
        // Mundur perlahan sambil membeku sejenak
        speed = dist < 3.5 ? -0.35 : 0;
        moveX = -dirToPlayerX * speed;
        moveY = -dirToPlayerY * speed;
      } else if (this.state === 'HUNT') {
        const target = los
          ? { x: player.x, y: player.y }
          : findNextStep(level, this.x, this.y, this.lastKnownX, this.lastKnownY);
        const tdx = target.x - this.x;
        const tdy = target.y - this.y;
        const tdist = Math.hypot(tdx, tdy) || 0.0001;
        // Kecepatan seimbang: lebih cepat saat senter mati total agar keputusan baterai terasa berarti
        const baseSpeed = flashlight.on ? 2.38 : 2.82;
        speed = dist < 0.65 ? 0 : baseSpeed;
        moveX = (tdx / tdist) * speed;
        moveY = (tdy / tdist) * speed;
      } else {
        // Mode MENGINTAI (STALK): berpatroli pelan, sesekali berhenti mengawasi koridor
        const wp = patrolPoints[this.patrolIndex % patrolPoints.length];
        const wdx = wp.x - this.x;
        const wdy = wp.y - this.y;
        if (Math.hypot(wdx, wdy) < 0.7) {
          this.patrolIndex = (this.patrolIndex + 1) % patrolPoints.length;
          this.patrolWait = 1.4 + 0.9 * Math.sin(elapsed * 0.7);
        }
        if (this.patrolWait > 0) {
          this.patrolWait -= dt;
        } else {
          const next = findNextStep(level, this.x, this.y, wp.x, wp.y);
          const ndx = next.x - this.x;
          const ndy = next.y - this.y;
          const ndist = Math.hypot(ndx, ndy) || 0.0001;
          speed = 1.12;
          moveX = (ndx / ndist) * speed;
          moveY = (ndy / ndist) * speed;
        }
      }

      // Gerakkan Penunggu dengan deteksi dinding sederhana
      const nx = this.x + moveX * dt;
      const ny = this.y + moveY * dt;
      if (isWalkable(level, nx, this.y, false)) this.x = nx;
      if (isWalkable(level, this.x, ny, false)) this.y = ny;

      this.vx = moveX;
      this.vy = moveY;
      if (Math.hypot(moveX, moveY) > 0.1) {
        this.stepPhase += dt * (this.state === 'HUNT' ? 9.5 : 3.2);
      }

      // Cek tangkapan pemain
      const catchDist = Math.hypot(player.x - this.x, player.y - this.y);
      const caught = this.state !== 'STUNNED' && catchDist < 0.74;
      return { caught, distance: catchDist, lineOfSight: los, lookingAt: align > 0.9 && catchDist < 12.0 };
    },
  };
}
