// Mesin Raycaster 3D Balai Desa Tua: 9 ruang bertekstur prosedural, kerucut senter halus,
// pendar lampu merah darurat, gelombang suara umpan lonceng 3D, efek PIN sorot, & 3 ancaman.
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
  const stripe = Math.floor(wallX * 8) % 2 === 0 ? 1.0 : 0.88;

  if (cell === 1) {
    // Dinding plester lembab Balai Desa + lis kayu bawah
    if (wallY > 0.76) return [56 * stripe, 42 * stripe, 34 * stripe];
    const damp = wallY > 0.52 && Math.abs(wallX - 0.5) < 0.12 ? 0.88 : 1.0;
    const crack = wallY > 0.18 && wallY < 0.58 && Math.abs(wallX - 0.48) < 0.025 ? 0.72 : 1.0;
    return [96 * damp * crack, 108 * damp * crack, 126 * damp * crack];
  }
  if (cell === 2) {
    // Dinding kayu jati beralur
    return [86 * stripe, 68 * stripe, 54 * stripe];
  }
  if (cell === 3) {
    // Jendela berterali rembulan + berkas cahaya bulan diagonal
    if (wallY < 0.16 || wallY > 0.82 || wallX < 0.14 || wallX > 0.86) return [66, 56, 48];
    const bar = Math.abs(wallX - 0.5) < 0.04 || Math.abs(wallY - 0.5) < 0.04;
    if (bar) return [34, 42, 54];
    const moonGlow = Math.max(0, 1 - Math.hypot(wallX - 0.5, wallY - 0.38) * 1.45);
    return [120 + moonGlow * 82, 152 + moonGlow * 78, 198 + moonGlow * 56];
  }
  if (cell === 4) {
    // Pintu kayu berat dengan kusen besi & gagang kuningan
    if (wallX < 0.1 || wallX > 0.9 || wallY < 0.12) return [40, 48, 60];
    const handle = Math.abs(wallX - 0.78) < 0.045 && Math.abs(wallY - 0.56) < 0.045;
    if (handle) return [220, 178, 86];
    return [94 * stripe, 68 * stripe, 52 * stripe];
  }
  if (cell === 5) {
    // Dinding beton/baja Ruang Genset + garis bahaya kuning-hitam
    const rib = Math.floor(wallY * 12) % 2 === 0 ? 1.0 : 0.84;
    if (wallY > 0.68 && wallY < 0.78 && Math.floor(wallX * 10) % 2 === 0) return [186, 144, 40];
    return [80 * rib, 90 * rib, 106 * rib];
  }
  if (cell === 6) {
    // Gerbang Besi Utama dengan jeruji & lampu status listrik
    const bar = Math.floor(wallX * 12) % 2 === 0;
    if (!bar) return [22, 30, 42];
    const statusLight = Math.abs(wallX - 0.5) < 0.07 && Math.abs(wallY - 0.55) < 0.07;
    if (statusLight) return gensetOn ? [86, 232, 150] : [236, 46, 46];
    return [70, 86, 108];
  }
  // cell === 7: panel lampu darurat merah
  if (wallY > 0.28 && wallY < 0.68 && wallX > 0.16 && wallX < 0.84) {
    return gensetOn ? [78, 128, 98] : [204, 42, 42];
  }
  return [88, 100, 118];
}

export function renderWorld(ctx, state, sprites) {
  const { player, level, flashlight, threats, fusesInstalled, sealsCollected, elapsed, lightLevels, activeWaves } = state;
  const halfH = VIEW_H * 0.5;
  const horizon = halfH + player.bobOffset;
  const flIntensity = flashlight.getIntensity();

  // 1. Langit-langit & Lantai papan kayu prosedural
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, horizon);
  if (level.altar.sealed) {
    ceilGrad.addColorStop(0, '#16263d');
    ceilGrad.addColorStop(1, '#2b415e');
  } else if (level.exitGate.open) {
    ceilGrad.addColorStop(0, '#101d2e');
    ceilGrad.addColorStop(1, '#23374d');
  } else {
    ceilGrad.addColorStop(0, '#090e16');
    ceilGrad.addColorStop(1, '#141f2e');
  }
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));

  const floorGrad = ctx.createLinearGradient(0, horizon, 0, VIEW_H);
  floorGrad.addColorStop(0, '#131b28');
  floorGrad.addColorStop(0.45, flIntensity > 0.2 ? '#242e37' : '#0f1620');
  floorGrad.addColorStop(1, '#0c131c');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, Math.floor(horizon), VIEW_H, VIEW_H - Math.floor(horizon));

  // Garis perspektif papan lantai
  ctx.strokeStyle = level.exitGate.open ? 'rgba(236, 210, 166, 0.09)' : 'rgba(176, 198, 226, 0.065)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 12; i++) {
    const y = horizon + (VIEW_H - horizon) * ((i / 12) ** 1.75);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let col = -7; col <= 7; col++) {
    const topX = VIEW_W * 0.5 + col * 24;
    const botX = VIEW_W * 0.5 + col * 88;
    ctx.beginPath();
    ctx.moveTo(topX, horizon + 4);
    ctx.lineTo(botX, VIEW_H);
    ctx.stroke();
  }

  // Balok plafon melintang
  for (let b = 1; b <= 5; b++) {
    const t = b / 5.5;
    const y = horizon * (1 - t * t * 0.92);
    ctx.fillStyle = 'rgba(4, 7, 13, 0.62)';
    ctx.fillRect(0, y, VIEW_W, Math.max(2, (1 - t) * 7));
  }

  // Pendar kerucut senter hangat di lantai & kabut udara
  if (flIntensity > 0.05) {
    const beamSpread = flashlight.burstTimer > 0 ? 380 : 275;
    const coneGrad = ctx.createRadialGradient(VIEW_W * 0.5, horizon + 24, 18, VIEW_W * 0.5, horizon + 20, beamSpread);
    coneGrad.addColorStop(0, `rgba(252, 222, 142, ${Math.min(0.34, 0.25 * flIntensity)})`);
    coneGrad.addColorStop(0.42, `rgba(236, 188, 98, ${Math.min(0.16, 0.11 * flIntensity)})`);
    coneGrad.addColorStop(1, 'rgba(220, 160, 60, 0)');
    ctx.fillStyle = coneGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const floorCone = ctx.createRadialGradient(VIEW_W * 0.5, horizon + 68, 24, VIEW_W * 0.5, horizon + 80, 280);
    floorCone.addColorStop(0, `rgba(248, 208, 122, ${0.24 * flIntensity})`);
    floorCone.addColorStop(0.52, `rgba(224, 176, 90, ${0.13 * flIntensity})`);
    floorCone.addColorStop(1, 'rgba(210, 152, 62, 0)');
    ctx.fillStyle = floorCone;
    ctx.fillRect(0, Math.floor(horizon), VIEW_W, VIEW_H - Math.floor(horizon));
  }

  // Fajar berkabut di luar Gerbang Besi (Akhir I) atau pendar emas Segel Subuh (Akhir II)
  if (level.exitGate.open || level.altar.sealed) {
    const skyDawn = ctx.createLinearGradient(0, 0, 0, horizon);
    skyDawn.addColorStop(0, '#294568');
    skyDawn.addColorStop(0.45, '#6c8fb2');
    skyDawn.addColorStop(0.82, '#e4be8c');
    skyDawn.addColorStop(1, '#f7d49c');
    ctx.fillStyle = skyDawn;
    ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));

    ctx.fillStyle = 'rgba(32, 48, 68, 0.62)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(0, horizon * 0.72);
    ctx.quadraticCurveTo(VIEW_W * 0.18, horizon * 0.58, VIEW_W * 0.34, horizon * 0.72);
    ctx.quadraticCurveTo(VIEW_W * 0.55, horizon * 0.62, VIEW_W * 0.76, horizon * 0.71);
    ctx.quadraticCurveTo(VIEW_W * 0.90, horizon * 0.60, VIEW_W, horizon * 0.70);
    ctx.lineTo(VIEW_W, horizon);
    ctx.closePath();
    ctx.fill();

    const sunGlow = ctx.createRadialGradient(VIEW_W * 0.5, horizon * 0.88, 8, VIEW_W * 0.5, horizon * 0.88, 220);
    sunGlow.addColorStop(0, 'rgba(255, 228, 168, 0.88)');
    sunGlow.addColorStop(0.35, 'rgba(238, 190, 132, 0.38)');
    sunGlow.addColorStop(1, 'rgba(120, 165, 212, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, VIEW_W, Math.ceil(horizon));
  }

  // 2. Raycasting dinding per kolom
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
    const stepX = rayDirX < 0 ? -1 : 1;
    const stepY = rayDirY < 0 ? -1 : 1;
    let sideDistX = (rayDirX < 0 ? player.x - mapX : mapX + 1 - player.x) * deltaDistX;
    let sideDistY = (rayDirY < 0 ? player.y - mapY : mapY + 1 - player.y) * deltaDistY;

    let hitCell = 1;
    let side = 0;
    for (let step = 0; step < 56; step++) {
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

    const perpWallDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
    const dist = Math.max(0.12, perpWallDist);
    zBuffer[x] = dist;

    const lineHeight = Math.floor(VIEW_H / dist);
    const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + horizon));
    const drawEnd = Math.min(VIEW_H - 1, Math.floor(lineHeight / 2 + horizon));

    let wallX = side === 0 ? player.y + dist * rayDirY : player.x + dist * rayDirX;
    wallX -= Math.floor(wallX);

    const beamDot = ndx * player.dirX + ndy * player.dirY;
    let spotFactor = 0;
    if (flIntensity > 0.02 && beamDot > cosHalf) {
      const edge = Math.min(1, (beamDot - cosHalf) / (1 - cosHalf + 1e-5));
      const coneCurve = 0.42 + 0.58 * edge;
      const falloff = Math.max(0, 1 - dist / (flashlight.burstTimer > 0 ? 16 : 12.2));
      spotFactor = coneCurve * falloff * flIntensity;
    }

    let redGlow = 0;
    for (let i = 0; i < level.emergencyLights.length; i++) {
      const lamp = level.emergencyLights[i];
      const ld = Math.hypot(mapX + 0.5 - lamp.x, mapY + 0.5 - lamp.y);
      if (ld < 5.4) {
        redGlow += (1 - ld / 5.4) * lightLevels[i] * (level.exitGate.open ? 0.12 : 1.0);
      }
    }
    redGlow = Math.min(1.25, redGlow);

    const sideDim = side === 1 ? 0.85 : 1.0;
    const ambient = level.exitGate.open ? 0.38 : 0.28;
    const distFog = Math.max(0.34, 1 - dist * 0.044);
    const brightness = (ambient + spotFactor * 1.05) * sideDim * distFog;
    const emissiveMoon = hitCell === 3 ? 0.68 * Math.max(0.4, 1 - dist * 0.03) : 0;
    const totalLight = brightness + emissiveMoon;

    const h = drawEnd - drawStart;
    if (h <= 0) continue;
    if (hitCell === 6 && level.exitGate.open) continue;

    const midSplit = hitCell === 1 ? drawStart + Math.floor(h * 0.76) : drawEnd;
    const colTop = sampleWallColor(hitCell, side, wallX, 0.35, fusesInstalled >= 6, level.exitGate.open);
    const rBoost = spotFactor * 44 + redGlow * 94 + (level.exitGate.open ? 26 : 0);
    const bBoost = spotFactor * 8 + (level.exitGate.open ? 34 : 0);

    ctx.fillStyle = shadeColor(colTop[0], colTop[1], colTop[2], totalLight, rBoost, bBoost);
    ctx.fillRect(x, drawStart, 1, Math.max(1, midSplit - drawStart));

    if (hitCell === 2 && Math.floor(wallX * 16) % 4 === 0) {
      ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
    } else if (hitCell === 5 && Math.floor(wallX * 10) % 5 === 0) {
      ctx.fillStyle = 'rgba(12, 18, 26, 0.25)';
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
    }

    if (midSplit < drawEnd) {
      const colBot = sampleWallColor(hitCell, side, wallX, 0.85, fusesInstalled >= 6, level.exitGate.open);
      ctx.fillStyle = shadeColor(colBot[0], colBot[1], colBot[2], totalLight * 0.85, rBoost * 0.75, bBoost * 0.5);
      ctx.fillRect(x, midSplit, 1, drawEnd - midSplit);
    }

    if (redGlow > 0.15 && !level.exitGate.open) {
      ctx.fillStyle = `rgba(232, 40, 40, ${Math.min(0.28, redGlow * 0.18)})`;
      ctx.fillRect(x, drawStart, 1, h);
    }
  }

  // 3. Billboard Sprite 3D (Z-buffer per kolom)
  const dyn = sprites.getDynamicSprites(elapsed, fusesInstalled >= 6, fusesInstalled, sealsCollected, level.bells);
  const queue = [];

  for (const p of level.props) {
    const img = p.kind === 'altar' ? dyn.altar : sprites.props[p.kind];
    queue.push({
      kind: 'prop',
      x: p.x,
      y: p.y,
      img,
      scale: p.kind === 'archive' || p.kind === 'bellFrame' ? 0.95 : p.kind === 'clock' ? 0.55 : 0.78,
      yOffset: p.kind === 'clock' ? 0.45 : 0,
      emissive: p.kind === 'clock' ? 0.48 : p.kind === 'altar' && sealsCollected > 0 ? 0.78 : 0,
      shadow: true,
    });
  }

  // 3 Lonceng Umpan Dinding
  for (const bell of level.bells) {
    const ringing = (bell.pulse || 0) > 0.1;
    queue.push({
      kind: 'bell',
      x: bell.x,
      y: bell.y,
      img: ringing ? dyn.bellRing : dyn.bellIdle,
      scale: 0.52,
      yOffset: 0.12,
      emissive: ringing ? 1.1 : 0.55,
      shadow: false,
    });
  }

  if (level.exitGate.open) {
    queue.push({
      kind: 'gate',
      x: 16.0,
      y: 25.82,
      img: sprites.openGate,
      scale: 1.32,
      yOffset: -0.04,
      emissive: 0.72,
      shadow: false,
    });
  }

  for (const item of level.items) {
    if (item.collected) continue;
    if (item.kind === 'fuse') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.fuse, scale: 0.44, yOffset: -0.1, emissive: 0.96, shadow: false });
    } else if (item.kind === 'seal') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.seal, scale: 0.42, yOffset: -0.08, emissive: 0.95, shadow: false });
    } else if (item.kind === 'generator') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.generator, scale: 1.04, yOffset: 0, emissive: 0.62, shadow: true });
    } else if (item.kind === 'battery') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.battery, scale: 0.34, yOffset: -0.18, emissive: 0.85, shadow: false });
    } else if (item.kind === 'tonic') {
      queue.push({ kind: 'item', x: item.x, y: item.y, img: dyn.tonic, scale: 0.32, yOffset: -0.18, emissive: 0.82, shadow: false });
    }
  }

  // 3 Sosok Ancaman: Penunggu, Gema Saksi, Bayang Gelap
  queue.push(
    {
      kind: 'penunggu',
      x: threats.penunggu.x,
      y: threats.penunggu.y,
      img: sprites.penunggu[threats.penunggu.state] || sprites.penunggu.STALK,
      scale: 1.56,
      yOffset: 0.02,
      emissive: threats.penunggu.state === 'PINNED' || threats.penunggu.state === 'STUNNED' ? 0.98 : 0.36,
      shadow: true,
      state: threats.penunggu.state,
    },
    {
      kind: 'gema',
      x: threats.gema.x,
      y: threats.gema.y,
      img: sprites.gema[threats.gema.state] || sprites.gema.STALK,
      scale: 1.44,
      yOffset: 0.04,
      emissive: threats.gema.state === 'LURED' ? 0.88 : 0.40,
      shadow: true,
      state: threats.gema.state,
    },
    {
      kind: 'bayang',
      x: threats.bayang.x,
      y: threats.bayang.y,
      img: sprites.bayang[threats.bayang.state] || sprites.bayang.DORMANT,
      scale: 1.05,
      yOffset: 0.24,
      emissive: threats.bayang.state === 'DARK_HUNT' ? 0.92 : 0.56,
      shadow: true,
      state: threats.bayang.state,
    },
  );

  for (const s of queue) {
    s.dist = Math.hypot(s.x - player.x, s.y - player.y);
  }
  queue.sort((a, b) => b.dist - a.dist);

  const invDet = 1 / (planeX * player.dirY - player.dirX * planeY);
  const threatProj = {};

  for (const s of queue) {
    const spx = s.x - player.x;
    const spy = s.y - player.y;
    const transformX = invDet * (player.dirY * spx - player.dirX * spy);
    const transformY = invDet * (-planeY * spx + planeX * spy);
    if (transformY <= 0.18) continue;

    const screenX = Math.floor((VIEW_W / 2) * (1 + transformX / transformY));
    const spriteH = Math.abs(Math.floor((VIEW_H / transformY) * s.scale));
    const spriteW = Math.floor(spriteH * (s.img.width / s.img.height));
    const bob = s.kind === 'bayang' ? Math.sin(s.dist * 0.8 + elapsed * 4) * 2 : Math.sin(elapsed * 4.5) * 2.2;
    const drawStartY = Math.floor(horizon - spriteH * 0.5 + (s.yOffset || 0) * (VIEW_H / transformY) + bob);
    const drawStartX = Math.floor(screenX - spriteW / 2);
    const drawEndX = drawStartX + spriteW;

    const toLen = Math.hypot(spx, spy) || 1;
    const dot = (spx / toLen) * player.dirX + (spy / toLen) * player.dirY;
    const inCone = flIntensity > 0.05 && dot > cosHalf * 0.92;
    const distFade = Math.max(0.30, 1 - transformY * 0.042);

    const isThreat = s.kind === 'penunggu' || s.kind === 'gema' || s.kind === 'bayang';
    ctx.save();
    for (let stripe = Math.max(0, drawStartX); stripe < Math.min(VIEW_W, drawEndX); stripe += 2) {
      if (transformY >= zBuffer[stripe]) continue;
      const texX = ((stripe - drawStartX) / spriteW) * s.img.width;
      const srcW = (2 / spriteW) * s.img.width;
      ctx.drawImage(s.img, texX, 0, Math.max(1, srcW), s.img.height, stripe, drawStartY, 2, spriteH);

      if (isThreat) {
        const coneBoost = inCone ? Math.max(0, 1 - transformY / 13.5) * flIntensity : 0;
        const upperFactor = 1 - Math.min(1, (stripe - drawStartY) / Math.max(1, spriteH));
        const edgeShadow = upperFactor > 0.5 ? 0.16 : 0.30;
        const darkBonus = s.kind === 'bayang' && s.state === 'DARK_HUNT' ? 0.14 : 0;
        const dark = Math.max(0.03, 0.40 - coneBoost * 0.44 - s.emissive * 0.28 - darkBonus + edgeShadow * (1 - coneBoost * 0.55));
        ctx.fillStyle = `rgba(8, 13, 22, ${Math.min(0.68, dark)})`;
        ctx.fillRect(stripe, drawStartY, 2, spriteH);
      } else {
        const lit = s.emissive + (inCone ? flIntensity * 0.55 : 0);
        const dark = Math.max(0.06, (1 - lit * distFade) * 0.62);
        ctx.fillStyle = `rgba(8, 13, 22, ${Math.min(0.65, dark)})`;
        ctx.fillRect(stripe, drawStartY, 2, spriteH);
      }
    }
    ctx.restore();

    if (isThreat && screenX > 0 && screenX < VIEW_W && transformY < (zBuffer[screenX] ?? 99)) {
      threatProj[s.kind] = { cx: screenX, top: drawStartY, w: spriteW, h: spriteH, dist: transformY, state: s.state };
    }
  }

  // 3b. Gelombang Suara Umpan Lonceng 3D (terlihat jelas memancar di ruangan saat lonceng dibunyikan!)
  for (const wave of activeWaves || []) {
    const spx = wave.x - player.x;
    const spy = wave.y - player.y;
    const ty = invDet * (-planeY * spx + planeX * spy);
    if (ty < 0.45 || ty > zBuffer[Math.floor(VIEW_W * 0.5)] + 3) continue;
    const tx = invDet * (player.dirY * spx - player.dirX * spy);
    const sx = (VIEW_W / 2) * (1 + tx / ty);
    if (sx < 20 || sx > VIEW_W - 20) continue;
    const sy = horizon + (VIEW_H / ty) * 0.14;
    const rings = wave.rings ?? 3;
    const col = wave.color || '232, 62, 54';
    ctx.save();
    for (let r = 0; r < rings; r++) {
      const phase = ((wave.age * 0.85 + r / rings) % 1);
      const radX = Math.max(12, (phase * 150) / Math.max(0.6, ty * 0.45));
      const radY = radX * 0.34;
      const alpha = (1 - phase) * 0.72;
      ctx.strokeStyle = `rgba(${col}, ${alpha})`;
      ctx.lineWidth = Math.max(1.5, 3.2 - phase * 1.6);
      ctx.beginPath();
      ctx.ellipse(sx, sy, radX, radY, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3c. Kurung Bidik PIN SOROT pada Penunggu & Pendar Aura Emas Saat Terkunci!
  const pinP = threatProj.penunggu;
  if (pinP && (pinP.state === 'PINNED' || pinP.state === 'STUNNED')) {
    const col = pinP.state === 'PINNED' ? '#ffd86b' : '#8ee8ff';
    const bx = pinP.cx - pinP.w * 0.62;
    const by = pinP.top - 8;
    const bw = pinP.w * 1.24;
    const bh = pinP.h * 0.84;
    const len = 14;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx, by + len); ctx.lineTo(bx, by); ctx.lineTo(bx + len, by);
    ctx.moveTo(bx + bw - len, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + len);
    ctx.moveTo(bx, by + bh - len); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + len, by + bh);
    ctx.moveTo(bx + bw - len, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - len);
    ctx.stroke();
    // Garis percikan sorot tepat di badan Penunggu
    const sparkGlow = ctx.createRadialGradient(pinP.cx, by + bh * 0.42, 4, pinP.cx, by + bh * 0.42, Math.max(28, bw * 0.46));
    sparkGlow.addColorStop(0, pinP.state === 'PINNED' ? 'rgba(255, 232, 140, 0.42)' : 'rgba(180, 240, 255, 0.45)');
    sparkGlow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = sparkGlow;
    ctx.beginPath();
    ctx.arc(pinP.cx, by + bh * 0.42, Math.max(28, bw * 0.46), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Lampu merah darurat di langit-langit
  for (let i = 0; i < level.emergencyLights.length; i++) {
    const lamp = level.emergencyLights[i];
    const pulse = lightLevels[i];
    if (pulse < 0.15) continue;
    const spx = lamp.x - player.x;
    const spy = lamp.y - player.y;
    const transformY = invDet * (-planeY * spx + planeX * spy);
    if (transformY < 0.4 || transformY > 12) continue;
    const transformX = invDet * (player.dirY * spx - player.dirX * spy);
    const sx = (VIEW_W / 2) * (1 + transformX / transformY);
    const sy = horizon - (VIEW_H / transformY) * 0.34;
    if (sx < 0 || sx >= VIEW_W || sy < 0 || sy >= VIEW_H || transformY > zBuffer[Math.floor(sx)]) continue;
    const rad = Math.max(8, Math.min(50, 118 / transformY));
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
    g.addColorStop(0, `rgba(255, 120, 96, ${0.96 * pulse})`);
    g.addColorStop(0.28, `rgba(236, 38, 38, ${0.6 * pulse})`);
    g.addColorStop(1, 'rgba(220, 26, 26, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241618';
    ctx.fillRect(sx - Math.max(4, rad * 0.25), sy - 3, Math.max(8, rad * 0.5), 6);
    ctx.fillStyle = `rgba(255, 108, 86, ${Math.min(1, pulse + 0.15)})`;
    ctx.fillRect(sx - Math.max(3, rad * 0.18), sy - 1, Math.max(6, rad * 0.36), 3);
  }

  // 5. Berkas cahaya senter volumetrik di udara
  if (flIntensity > 0.1) {
    const bx = VIEW_W - 88;
    const by = VIEW_H - 84;
    const volGrad = ctx.createLinearGradient(bx, by, VIEW_W * 0.45, horizon);
    volGrad.addColorStop(0, `rgba(255, 234, 162, ${0.22 * flIntensity})`);
    volGrad.addColorStop(0.45, `rgba(248, 208, 120, ${0.1 * flIntensity})`);
    volGrad.addColorStop(1, 'rgba(240, 196, 96, 0)');
    ctx.fillStyle = volGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 14, by - 4);
    ctx.lineTo(bx + 16, by - 2);
    ctx.lineTo(VIEW_W * 0.9, VIEW_H * 0.2);
    ctx.lineTo(VIEW_W * 0.14, VIEW_H * 0.2);
    ctx.closePath();
    ctx.fill();
  }

  // 6. Senter Genggaman Kanan Bawah dengan Koil Strobe [Q] & LED Baterai
  const nearestDist = Math.min(
    Math.hypot(threats.penunggu.x - player.x, threats.penunggu.y - player.y),
    Math.hypot(threats.gema.x - player.x, threats.gema.y - player.y),
    Math.hypot(threats.bayang.x - player.x, threats.bayang.y - player.y),
  );
  drawHeldFlashlight(ctx, player, flashlight, nearestDist, elapsed);

  return { zBuffer, nearestDist, threatProj };
}

function drawHeldFlashlight(ctx, player, flashlight, nearestDist, elapsed) {
  const swayX = Math.sin(player.walkPhase) * (player.sprinting ? 8 : 4);
  const swayY = Math.abs(Math.cos(player.walkPhase)) * (player.sprinting ? 7 : 3);
  const tremble = nearestDist < 4.5 ? Math.sin(elapsed * 38) * 1.8 : 0;
  const bx = VIEW_W - 88 + swayX + tremble;
  const by = VIEW_H - 26 + swayY;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-0.28);
  ctx.fillStyle = '#121820';
  ctx.fillRect(-16, -10, 34, 46);
  ctx.fillStyle = '#1e2835';
  ctx.fillRect(-12, -14, 24, 16);
  ctx.fillStyle = '#283547';
  ctx.fillRect(-11, -64, 22, 52);
  ctx.fillStyle = '#3c4d63';
  ctx.fillRect(-15, -76, 30, 14);
  ctx.fillStyle = '#566b87';
  ctx.fillRect(-16, -80, 32, 5);

  const lit = flashlight.getIntensity();
  ctx.fillStyle = lit > 0.05 ? `rgba(255, 242, 188, ${0.42 + 0.58 * Math.min(1, lit)})` : '#394658';
  ctx.beginPath();
  ctx.ellipse(0, -79, 13, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Strip LED baterai & koil kapasitor Kilat [Q]
  const bars = Math.round((flashlight.battery / 100) * 4);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < bars ? (bars <= 1 ? '#e12d2d' : '#f4c256') : '#131a24';
    ctx.fillRect(-6, -52 + i * 7, 12, 4);
  }
  const strobeReady = flashlight.burstCooldown <= 0 && flashlight.battery >= 14;
  ctx.fillStyle = strobeReady ? '#6be0ff' : '#3b5266';
  ctx.fillRect(-9, -24, 18, 5);
  ctx.restore();
}
