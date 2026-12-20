// Mesin Raycaster pseudo-3D: dinding bertekstur prosedural, Z-buffer sprite 3D,
// kerucut cahaya senter yang jatuh halus, pendar lampu darurat merah, jendela bulan & gerbang fajar.
import { getCell } from './map.js';

export const VIEW_W = 640;
export const VIEW_H = 360;

function shadeColor(r, g, b, mult, rBoost = 0, bBoost = 0) {
  const rr = Math.min(255, Math.max(0, Math.round(r * mult + rBoost)));
  const gg = Math.min(255, Math.max(0, Math.round(g * mult)));
  const bb = Math.min(255, Math.max(0, Math.round(b * mult + bBoost)));
  return `rgb(${rr},${gg},${bb})`;
}

function sampleWallColor(cell, side, wallX, wallY, gensetOn, gateOpen) {
  const stripe = Math.floor(wallX * 8) % 2 === 0 ? 1.0 : 0.89;

  if (cell === 1) {
    // Dinding plester tua balai desa dengan lis kayu bawah
    const base = wallY > 0.76 ? [58, 45, 36] : [94, 108, 126];
    const crack = wallY > 0.2 && wallY < 0.65 && Math.abs(wallX - 0.5) < 0.03 ? 0.76 : 1.0;
    return [base[0] * crack, base[1] * crack, base[2] * crack];
  }
  if (cell === 2) {
    // Dinding kayu jati beralur
    return [82 * stripe, 66 * stripe, 54 * stripe];
  }
  if (cell === 3) {
    // Jendela kaca berterali rembulan (memperlihatkan cahaya bulan biru-pucat)
    if (wallY < 0.16 || wallY > 0.82 || wallX < 0.14 || wallX > 0.86) {
      return [66, 56, 48];
    }
    const bar = Math.abs(wallX - 0.5) < 0.04 || Math.abs(wallY - 0.5) < 0.04;
    if (bar) return [36, 42, 52];
    const moonGlow = 1 - Math.hypot(wallX - 0.5, wallY - 0.42) * 1.4;
    return [118 + moonGlow * 72, 146 + moonGlow * 74, 188 + moonGlow * 62];
  }
  if (cell === 4) {
    // Pintu kayu berat dengan kusen besi & gagang kuningan
    if (wallX < 0.1 || wallX > 0.9 || wallY < 0.12) return [42, 48, 58];
    const handle = Math.abs(wallX - 0.78) < 0.04 && Math.abs(wallY - 0.56) < 0.04;
    if (handle) return [215, 175, 86];
    return [92 * stripe, 68 * stripe, 52 * stripe];
  }
  if (cell === 5) {
    // Dinding beton industri / Ruang Genset
    const rib = Math.floor(wallY * 12) % 2 === 0 ? 1.0 : 0.84;
    const stripeWarn = wallY > 0.68 && wallY < 0.78 && (Math.floor(wallX * 10) % 2 === 0);
    if (stripeWarn) return [176, 138, 42];
    return [78 * rib, 88 * rib, 102 * rib];
  }
  if (cell === 6) {
    // Gerbang Besi Utama (garis vertikal jeruji & kunci merah/hijau)
    const bar = Math.floor(wallX * 12) % 2 === 0;
    if (!bar) return [22, 30, 42];
    const statusLight = Math.abs(wallX - 0.5) < 0.07 && Math.abs(wallY - 0.55) < 0.07;
    if (statusLight) return gensetOn ? [82, 224, 145] : [232, 46, 46];
    return [68, 82, 102];
  }
  // cell === 7: Dinding plang / panel lampu darurat merah
  const panel = wallY > 0.28 && wallY < 0.68 && wallX > 0.16 && wallX < 0.84;
  if (panel) {
    return gensetOn ? [78, 122, 98] : [196, 42, 42];
  }
  return [86, 98, 116];
}

export function renderWorld(ctx, state, sprites) {
  const { player, level, flashlight, entity, fusesInstalled, elapsed, lightLevels } = state;
  const halfH = VIEW_H * 0.5;
  const horizon = halfH + player.bobOffset;

  // 1. Langit-langit & Lantai prosedural dengan pendar cahaya senter
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, horizon);
  if (level.exitGate.open) {
    ceilGrad.addColorStop(0, '#101d2e');
    ceilGrad.addColorStop(1, '#23374d');
  } else {
    ceilGrad.addColorStop(0, '#090e16');
    ceilGrad.addColorStop(1, '#141e2c');
  }
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));

  // Lantai papan kayu yang menangkap kerucut cahaya senter secara terang & jelas
  const floorGrad = ctx.createLinearGradient(0, horizon, 0, VIEW_H);
  const flIntensity = flashlight.getIntensity();
  floorGrad.addColorStop(0, '#131b28');
  floorGrad.addColorStop(0.45, flIntensity > 0.2 ? '#232c34' : '#101620');
  floorGrad.addColorStop(1, '#0d141d');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, Math.floor(horizon), VIEW_W, VIEW_H - Math.floor(horizon));

  // Garis papan lantai perspektif halus + serat papan kayu agar skala & kedalaman ruangan kuat
  const plankSpread = level.exitGate.open ? 'rgba(232, 206, 162, 0.09)' : 'rgba(176, 198, 226, 0.065)';
  ctx.strokeStyle = plankSpread;
  ctx.lineWidth = 1;
  for (let i = 1; i <= 12; i++) {
    const y = horizon + (VIEW_H - horizon) * ((i / 12) ** 1.75);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Garis memanjang papan kayu menuju titik hilang (vanishing point)
  for (let col = -7; col <= 7; col++) {
    const topX = VIEW_W * 0.5 + col * 24;
    const botX = VIEW_W * 0.5 + col * 88;
    ctx.beginPath();
    ctx.moveTo(topX, horizon + 4);
    ctx.lineTo(botX, VIEW_H);
    ctx.stroke();
  }

  // Balok plafon melintang & langit-langit bertekstur agar ruangan punya tinggi jelas
  const beamStep = 5;
  for (let b = 1; b <= beamStep; b++) {
    const t = b / (beamStep + 0.5);
    const y = horizon * (1 - t * t * 0.92);
    ctx.fillStyle = 'rgba(5, 8, 14, 0.65)';
    ctx.fillRect(0, y, VIEW_W, Math.max(2, (1 - t) * 7));
  }

  // Pendar kerucut senter di lantai + kabut udara berdebu (radial alami tanpa trapesium kaku)
  if (flIntensity > 0.05) {
    const beamSpread = flashlight.burstTimer > 0 ? 370 : 265;
    const coneGrad = ctx.createRadialGradient(
      VIEW_W * 0.5,
      horizon + 26,
      18,
      VIEW_W * 0.5,
      horizon + 22,
      beamSpread,
    );
    const coreAlpha = Math.min(0.30, 0.22 * flIntensity);
    const midAlpha = Math.min(0.14, 0.095 * flIntensity);
    coneGrad.addColorStop(0, `rgba(250, 218, 134, ${coreAlpha})`);
    coneGrad.addColorStop(0.42, `rgba(232, 186, 96, ${midAlpha})`);
    coneGrad.addColorStop(1, 'rgba(220, 160, 60, 0)');
    ctx.fillStyle = coneGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Pantulan lembut kerucut senter pada papan lantai (gradasi halus menyatu dengan papan)
    const floorCone = ctx.createRadialGradient(
      VIEW_W * 0.5,
      horizon + 65,
      24,
      VIEW_W * 0.5,
      horizon + 78,
      270,
    );
    floorCone.addColorStop(0, `rgba(246, 206, 120, ${0.24 * flIntensity})`);
    floorCone.addColorStop(0.52, `rgba(222, 174, 88, ${0.14 * flIntensity})`);
    floorCone.addColorStop(1, 'rgba(210, 152, 62, 0)');
    ctx.fillStyle = floorCone;
    ctx.fillRect(0, Math.floor(horizon), VIEW_W, VIEW_H - Math.floor(horizon));
  }

  // Langit fajar berkabut + semburat emas-biru & siluet pepohonan/bukit desa saat Gerbang terbuka
  if (level.exitGate.open) {
    const skyDawn = ctx.createLinearGradient(0, 0, 0, horizon);
    skyDawn.addColorStop(0, '#294363');
    skyDawn.addColorStop(0.45, '#6486a8');
    skyDawn.addColorStop(0.82, '#d9b68b');
    skyDawn.addColorStop(1, '#f0cb92');
    ctx.fillStyle = skyDawn;
    ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));

    // Siluet bukit & pepohonan desa berkabut di kejauhan luar balai
    ctx.fillStyle = 'rgba(34, 48, 66, 0.62)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(0, horizon * 0.72);
    ctx.quadraticCurveTo(VIEW_W * 0.18, horizon * 0.58, VIEW_W * 0.34, horizon * 0.72);
    ctx.quadraticCurveTo(VIEW_W * 0.55, horizon * 0.62, VIEW_W * 0.76, horizon * 0.71);
    ctx.quadraticCurveTo(VIEW_W * 0.90, horizon * 0.60, VIEW_W, horizon * 0.70);
    ctx.lineTo(VIEW_W, horizon);
    ctx.closePath();
    ctx.fill();

    // Pendar matahari fajar rendah menyusup lewat gerbang
    const sunGlow = ctx.createRadialGradient(VIEW_W * 0.5, horizon * 0.88, 8, VIEW_W * 0.5, horizon * 0.88, 210);
    sunGlow.addColorStop(0, 'rgba(255, 224, 162, 0.85)');
    sunGlow.addColorStop(0.35, 'rgba(236, 188, 130, 0.36)');
    sunGlow.addColorStop(1, 'rgba(120, 165, 212, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));
  }

  // 2. Raycasting dinding dengan kerucut senter akurat (dot product sudut + falloff jarak)
  const zBuffer = new Float32Array(VIEW_W);
  const planeX = -player.dirY * 0.66;
  const planeY = player.dirX * 0.66;
  const cosHalf = Math.cos(flashlight.getBeamHalfAngle());

  for (let x = 0; x < VIEW_W; x++) {
    const camX = (2 * x) / VIEW_W - 1;
    const rayDirX = player.dirX + planeX * camX;
    const rayDirY = player.dirY + planeY * camX;
    const rayLen = Math.hypot(rayDirX, rayDirY) || 1;
    const ndx = rayDirX / rayLen;
    const ndy = rayDirY / rayLen;

    let mapX = Math.floor(player.x);
    let mapY = Math.floor(player.y);

    const deltaDistX = Math.abs(1 / (rayDirX || 1e-6));
    const deltaDistY = Math.abs(1 / (rayDirY || 1e-6));
    let stepX = rayDirX < 0 ? -1 : 1;
    let stepY = rayDirY < 0 ? -1 : 1;
    let sideDistX =
      (rayDirX < 0 ? player.x - mapX : mapX + 1 - player.x) * deltaDistX;
    let sideDistY =
      (rayDirY < 0 ? player.y - mapY : mapY + 1 - player.y) * deltaDistY;

    let hitCell = 1;
    let side = 0;
    for (let step = 0; step < 48; step++) {
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      const c = level.grid[mapY]?.[mapX] ?? 1;
      if (c !== 0) {
        if (c === 4) {
          const d = level.doors.get(`${mapX},${mapY}`);
          if (d && d.open > 0.65) continue;
        }
        if (c === 6 && level.exitGate.open) continue;
        hitCell = c;
        break;
      }
    }

    const perpWallDist =
      side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
    const dist = Math.max(0.12, perpWallDist);
    zBuffer[x] = dist;

    const lineHeight = Math.floor(VIEW_H / dist);
    const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + horizon));
    const drawEnd = Math.min(VIEW_H - 1, Math.floor(lineHeight / 2 + horizon));

    let wallX =
      side === 0
        ? player.y + dist * rayDirY
        : player.x + dist * rayDirX;
    wallX -= Math.floor(wallX);

    // Hitung pencahayaan kerucut senter per-kolom
    const beamDot = ndx * player.dirX + ndy * player.dirY;
    let spotFactor = 0;
    if (flIntensity > 0.02 && beamDot > cosHalf) {
      const edge = Math.min(1, (beamDot - cosHalf) / (1 - cosHalf + 1e-5));
      const coneCurve = 0.42 + 0.58 * edge;
      const falloff = Math.max(0, 1 - dist / (flashlight.burstTimer > 0 ? 16 : 11.5));
      spotFactor = coneCurve * falloff * flIntensity;
    }

    // Pendar lampu darurat merah terdekat pada dinding yang kena tembak
    let redGlow = 0;
    for (let i = 0; i < level.emergencyLights.length; i++) {
      const lamp = level.emergencyLights[i];
      const ld = Math.hypot(mapX + 0.5 - lamp.x, mapY + 0.5 - lamp.y);
      if (ld < 5.2) {
        redGlow += (1 - ld / 5.2) * lightLevels[i] * (level.exitGate.open ? 0.12 : 1.0);
      }
    }
    redGlow = Math.min(1.25, redGlow);

    const sideDim = side === 1 ? 0.84 : 1.0;
    const ambient = level.exitGate.open ? 0.36 : 0.28;
    const distFog = Math.max(0.34, 1 - dist * 0.048);
    const brightness = (ambient + spotFactor * 1.05) * sideDim * distFog;

    // Jendela memancarkan cahaya bulan sendiri meski senter menyala
    const emissiveMoon = hitCell === 3 ? 0.64 * Math.max(0.4, 1 - dist * 0.03) : 0;
    const totalLight = brightness + emissiveMoon;

    // Render dinding dalam segmen vertikal + tekstur papan/plester & bukaan gerbang fajar
    const h = drawEnd - drawStart;
    if (h <= 0) continue;
    const wallHitY = player.y + dist * rayDirY;

    // Saat gerbang terbuka, tampilkan pemandangan fajar desa di luar tanpa menggambar dinding solid
    if (hitCell === 6 && level.exitGate.open) {
      continue;
    }

    const midSplit = hitCell === 1 ? drawStart + Math.floor(h * 0.76) : drawEnd;
    const colTop = sampleWallColor(hitCell, side, wallX, 0.35, fusesInstalled >= 5, level.exitGate.open);
    const rBoost = spotFactor * 40 + redGlow * 92 + (level.exitGate.open ? 26 : 0);
    const bBoost = spotFactor * 8 + (level.exitGate.open ? 34 : 0);

    ctx.fillStyle = shadeColor(colTop[0], colTop[1], colTop[2], totalLight, rBoost, bBoost);
    ctx.fillRect(x, drawStart, 1, Math.max(1, midSplit - drawStart));

    // Garis alur vertikal pada dinding kayu (2) & plester retak (1) agar tidak tampak bidang polos
    if (hitCell === 2 && (Math.floor(wallX * 16) % 4 === 0)) {
      ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
    } else if (hitCell === 5 && (Math.floor(wallX * 10) % 5 === 0)) {
      ctx.fillStyle = 'rgba(12, 18, 26, 0.25)';
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
    }

    if (midSplit < drawEnd) {
      const colBot = sampleWallColor(hitCell, side, wallX, 0.85, fusesInstalled >= 5, level.exitGate.open);
      ctx.fillStyle = shadeColor(colBot[0], colBot[1], colBot[2], totalLight * 0.85, rBoost * 0.75, bBoost * 0.5);
      ctx.fillRect(x, midSplit, 1, drawEnd - midSplit);
    }

    // Jika dinding terkena pendar lampu merah darurat kuat, tambahkan kilatan merah halus
    if (redGlow > 0.15 && !level.exitGate.open) {
      ctx.fillStyle = `rgba(232, 40, 40, ${Math.min(0.28, redGlow * 0.18)})`;
      ctx.fillRect(x, drawStart, 1, h);
    }
  }

  // 3. Billboard Sprite 3D (diurutkan jauh -> dekat dengan Z-buffer per kolom!)
  const dyn = sprites.getDynamicSprites(elapsed, fusesInstalled >= 5, fusesInstalled);
  const queue = [];

  // Properti ruangan yang ditinggalkan
  for (const p of level.props) {
    queue.push({
      kind: 'prop',
      x: p.x,
      y: p.y,
      img: sprites.props[p.kind],
      scale: p.kind === 'archive' ? 0.95 : p.kind === 'clock' ? 0.55 : 0.78,
      yOffset: p.kind === 'clock' ? 0.45 : 0,
      emissive: p.kind === 'clock' ? 0.45 : 0,
      shadow: true,
    });
  }

  // Gerbang Besi Terbuka (tampak jelas dua daun pintu besi terbuka mengapit cahaya fajar!)
  if (level.exitGate.open) {
    queue.push({
      kind: 'gate',
      x: 12.5,
      y: 19.82,
      img: sprites.openGate,
      scale: 1.32,
      yOffset: -0.04,
      emissive: 0.72,
      shadow: false,
    });
  }

  // Barang interaktif: Sekring, Genset, Baterai, Tonikum
  for (const item of level.items) {
    if (item.collected) continue;
    if (item.kind === 'fuse') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.fuse, scale: 0.44, yOffset: -0.1, emissive: 0.92, shadow: false });
    } else if (item.kind === 'generator') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.generator, scale: 1.02, yOffset: 0, emissive: 0.55, shadow: true });
    } else if (item.kind === 'battery') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.battery, scale: 0.34, yOffset: -0.18, emissive: 0.85, shadow: false });
    } else if (item.kind === 'tonic') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.tonic, scale: 0.32, yOffset: -0.18, emissive: 0.82, shadow: false });
    }
  }

  // Sosok Penunggu Balai (tinggi besar 1.54x tinggi dinding agar menjulang dominan di ambang pintu!)
  const entDist = Math.hypot(entity.x - player.x, entity.y - player.y);
  queue.push({
    kind: 'entity',
    x: entity.x,
    y: entity.y,
    img: sprites.penunggu[entity.state] || sprites.penunggu.STALK,
    scale: 1.54,
    yOffset: 0.02,
    emissive: entity.state === 'STUNNED' ? 0.92 : 0.34,
    shadow: true,
  });

  for (const s of queue) {
    s.dist = Math.hypot(s.x - player.x, s.y - player.y);
  }
  queue.sort((a, b) => b.dist - a.dist);

  const invDet = 1 / (planeX * player.dirY - player.dirX * planeY);
  const rawLight = ctx;

  for (const s of queue) {
    const spx = s.x - player.x;
    const spy = s.y - player.y;
    const transformX = invDet * (player.dirY * spx - player.dirX * spy);
    const transformY = invDet * (-planeY * spx + planeX * spy);
    if (transformY <= 0.18) continue;

    const screenX = Math.floor((VIEW_W / 2) * (1 + transformX / transformY));
    const spriteH = Math.abs(Math.floor((VIEW_H / transformY) * s.scale));
    const spriteW = Math.floor(spriteH * (s.img.width / s.img.height));
    const bob = s.kind === 'entity' ? Math.sin(entity.stepPhase) * 3.5 : 0;
    const drawStartY = Math.floor(horizon - spriteH * 0.5 + (s.yOffset || 0) * (VIEW_H / transformY) + bob);
    const drawStartX = Math.floor(screenX - spriteW / 2);
    const drawEndX = drawStartX + spriteW;

    // Hitung apakah sprite masuk kerucut senter (kunci visual: sosok SETENGAH TERLIHAT!)
    const toLen = Math.hypot(spx, spy) || 1;
    const dot = (spx / toLen) * player.dirX + (spy / toLen) * player.dirY;
    const inCone = flIntensity > 0.05 && dot > cosHalf * 0.92;
    const distFade = Math.max(0.28, 1 - transformY * 0.045);

    rawLight.save();
    for (let stripe = Math.max(0, drawStartX); stripe < Math.min(VIEW_W, drawEndX); stripe += 2) {
      if (transformY >= zBuffer[stripe]) continue;
      const texX = ((stripe - drawStartX) / spriteW) * s.img.width;
      const srcW = (2 / spriteW) * s.img.width;
      rawLight.drawImage(s.img, texX, 0, Math.max(1, srcW), s.img.height, stripe, drawStartY, 2, spriteH);

      // Pencahayaan per-kolom sprite: separuh luar kerucut senter tetap bayangan gelap!
      const normX = (stripe - drawStartX) / Math.max(1, spriteW); // 0..1 kiri ke kanan
      if (s.kind === 'entity') {
        // Efek "setengah terlihat": sisi kiri atas & wajah tertangkap kerucut senter,
        // sisi kanan dan kaki bawah memudar ke dalam bayangan gelap ruangan!
        const coneBoost = inCone ? Math.max(0, 1 - transformY / 12.5) * flIntensity : 0;
        const upperFactor = 1 - Math.min(1, (stripe - drawStartY) / Math.max(1, spriteH)); // 0 bawah, 1 kepala
        const edgeShadow = normX > 0.62 ? 0.48 : normX < 0.18 ? 0.42 : 0.04;
        const bottomFade = upperFactor < 0.35 ? (0.35 - upperFactor) * 0.95 : 0;
        const baseDark = Math.max(0.05, 0.40 - coneBoost * 0.38 + (edgeShadow + bottomFade) * (1 - coneBoost * 0.42));
        rawLight.fillStyle = `rgba(8, 13, 22, ${Math.min(0.82, baseDark)})`;
        rawLight.fillRect(stripe, drawStartY, 2, spriteH);
      } else {
        const lit = s.emissive + (inCone ? flIntensity * 0.55 : 0);
        const dark = Math.max(0.06, (1 - lit * distFade) * 0.65);
        rawLight.fillStyle = `rgba(8, 13, 22, ${Math.min(0.68, dark)})`;
        rawLight.fillRect(stripe, drawStartY, 2, spriteH);
      }
    }
    rawLight.restore();
  }

  // 4. Lampu merah darurat di langit-langit (terlihat jelas menggantung + memancar ke plafon!)
  for (let i = 0; i < level.emergencyLights.length; i++) {
    const lamp = level.emergencyLights[i];
    const pulse = lightLevels[i];
    if (pulse < 0.15) continue;
    const spx = lamp.x - player.x;
    const spy = lamp.y - player.y;
    const transformY = invDet * (-planeY * spx + planeX * spy);
    if (transformY < 0.4 || transformY > 11) continue;
    const transformX = invDet * (player.dirY * spx - player.dirX * spy);
    const sx = (VIEW_W / 2) * (1 + transformX / transformY);
    const sy = horizon - (VIEW_H / transformY) * 0.34;
    if (sx < 0 || sx >= VIEW_W || sy < 0 || sy >= VIEW_H || transformY > zBuffer[Math.floor(sx)]) continue;
    const rad = Math.max(7, Math.min(46, 110 / transformY));
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
    g.addColorStop(0, `rgba(255, 120, 96, ${0.95 * pulse})`);
    g.addColorStop(0.28, `rgba(235, 38, 38, ${0.58 * pulse})`);
    g.addColorStop(1, 'rgba(220, 26, 26, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
    // Rumah lampu darurat fisik kecil di titik pusat pendar
    ctx.fillStyle = '#241618';
    ctx.fillRect(sx - Math.max(4, rad * 0.25), sy - 3, Math.max(8, rad * 0.5), 6);
    ctx.fillStyle = `rgba(255, 108, 86, ${Math.min(1, pulse + 0.15)})`;
    ctx.fillRect(sx - Math.max(3, rad * 0.18), sy - 1, Math.max(6, rad * 0.36), 3);
  }

  // 5. Berkas kerucut cahaya senter volumetrik di udara (terbaca jelas bahkan di contact sheet kecil!)
  const flConePower = flashlight.getIntensity();
  if (flConePower > 0.12) {
    const bx = VIEW_W - 88;
    const by = VIEW_H - 84;
    const volGrad = ctx.createLinearGradient(bx, by, VIEW_W * 0.45, horizon);
    volGrad.addColorStop(0, `rgba(255, 232, 158, ${0.20 * flConePower})`);
    volGrad.addColorStop(0.45, `rgba(246, 206, 118, ${0.09 * flConePower})`);
    volGrad.addColorStop(1, 'rgba(240, 196, 96, 0)');
    ctx.fillStyle = volGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 14, by - 4);
    ctx.lineTo(bx + 16, by - 2);
    ctx.lineTo(VIEW_W * 0.88, VIEW_H * 0.22);
    ctx.lineTo(VIEW_W * 0.16, VIEW_H * 0.22);
    ctx.closePath();
    ctx.fill();
  }

  // 6. Siluet senter genggaman di kanan bawah (first-person torch + LED baterai)
  drawHeldFlashlight(ctx, player, flashlight, entDist, elapsed);

  return { zBuffer, entDist };
}

function drawHeldFlashlight(ctx, player, flashlight, entDist, elapsed) {
  const swayX = Math.sin(player.walkPhase) * (player.sprinting ? 8 : 4);
  const swayY = Math.abs(Math.cos(player.walkPhase)) * (player.sprinting ? 7 : 3);
  const tremble = entDist < 4.5 ? Math.sin(elapsed * 38) * 1.8 : 0;
  const bx = VIEW_W - 88 + swayX + tremble;
  const by = VIEW_H - 26 + swayY;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-0.28);

  // Sarung tangan & lengan petugas ronda
  ctx.fillStyle = '#121820';
  ctx.fillRect(-16, -10, 34, 46);
  ctx.fillStyle = '#1d2632';
  ctx.fillRect(-12, -14, 24, 16);

  // Badan senter logam
  ctx.fillStyle = '#263140';
  ctx.fillRect(-11, -64, 22, 52);
  ctx.fillStyle = '#38475c';
  ctx.fillRect(-14, -76, 28, 14);

  // Ring kepala senter
  ctx.fillStyle = '#52657e';
  ctx.fillRect(-15, -79, 30, 5);

  // Lensa bercahaya
  const lit = flashlight.getIntensity();
  ctx.fillStyle = lit > 0.05 ? `rgba(255, 240, 182, ${0.4 + 0.6 * Math.min(1, lit)})` : '#3a4656';
  ctx.beginPath();
  ctx.ellipse(0, -78, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Strip indikator baterai di bodi senter
  const bars = Math.round((flashlight.battery / 100) * 4);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < bars ? (bars <= 1 ? '#e12d2d' : '#f4c256') : '#141a24';
    ctx.fillRect(-6, -52 + i * 7, 12, 4);
  }
  ctx.restore();
}
