// HUD & antarmuka visual terintegrasi di atas kanvas: baterai senter, kewarasan + BPM,
// objektif besar terbaca, peta mini balai, prompt interaksi, dan peringatan Penunggu.
import { getRoomNameAt } from './map.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function drawBar(ctx, x, y, w, h, ratio, fillColor, label, valueText) {
  const clamped = Math.max(0, Math.min(1, ratio));
  ctx.fillStyle = 'rgba(10, 16, 24, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(155, 185, 218, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  ctx.fillStyle = fillColor;
  ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * clamped), h - 4);

  ctx.font = 'bold 12px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#e8f0fa';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 2, y - 5);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(valueText, x + w - 2, y - 5);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, state) {
  const { width, height } = ctx.canvas;
  const { player, level, flashlight, sanity, fusesInstalled, gensetOn, elapsed, prompt, entityInfo } = state;

  // --- PANEL KIRI ATAS: LOKASI & OBJEKTIF MISI ---
  const roomName = getRoomNameAt(player.x, player.y);
  ctx.fillStyle = 'rgba(8, 13, 21, 0.78)';
  ctx.fillRect(18, 16, 336, 74);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18.5, 16.5, 335, 73);

  ctx.font = 'bold 12px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#9db6d4';
  ctx.fillText(`BALAI DESA TUA · ${roomName}`, 30, 37);

  ctx.font = 'bold 17px ui-monospace, Menlo, Consolas, monospace';
  let objectiveText = `CARI 5 SEKRING (${fusesInstalled}/5)`;
  let objectiveColor = '#f4c256';
  if (gensetOn) {
    objectiveText = 'GENSET AKTIF — KABUR LEWAT GERBANG!';
    objectiveColor = '#6ae0a0';
  } else if (fusesInstalled >= 5) {
    objectiveText = 'PASANG 5 SEKRING DI GENSET';
    objectiveColor = '#ff6b57';
  }
  ctx.fillStyle = objectiveColor;
  ctx.fillText(objectiveText, 30, 62);

  ctx.font = 'bold 11px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#adc2db';
  ctx.fillText(`WAKTU ${formatClock(elapsed)}   ·   [F] SENTER   [Q] KILAT   [SHIFT] LARI`, 30, 81);

  // --- PANEL KIRI BAWAH: BATERAI SENTER, KEWARASAN & DETAK JANTUNG ---
  const panelX = 18;
  const panelY = height - 126;
  const panelW = 304;
  const panelH = 108;
  ctx.fillStyle = 'rgba(8, 13, 21, 0.82)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);

  const battPct = Math.round(flashlight.battery);
  const battStatus = !flashlight.on ? 'PADAM' : battPct <= 25 ? 'BERKEDIP' : 'MENYALA';
  const battColor = battPct <= 25 ? '#e63939' : '#f4c256';
  drawBar(ctx, panelX + 14, panelY + 24, panelW - 28, 14, flashlight.battery / 100, battColor, `BATERAI SENTER · ${battStatus}`, `${battPct}%`);

  const sanPct = Math.round(sanity.value);
  const sanColor = sanPct <= 38 ? '#e63939' : '#7db4e6';
  drawBar(ctx, panelX + 14, panelY + 64, panelW - 28, 14, sanity.value / 100, sanColor, `KEWARASAN · DETAK ${Math.round(sanity.heartBpm)} BPM`, `${sanPct}%`);

  ctx.font = 'bold 11px ui-monospace, Menlo, Consolas, monospace';
  const burstReady = flashlight.burstCooldown <= 0 && flashlight.battery >= 14;
  ctx.fillStyle = burstReady ? '#f4c256' : '#6c7e94';
  const burstLabel = burstReady
    ? '[Q] KILAT SIAP (-14%)'
    : flashlight.battery < 14
      ? '[Q] BATERAI KURANG'
      : `[Q] ISI ${flashlight.burstCooldown.toFixed(1)}d`;
  ctx.fillText(burstLabel, panelX + 14, panelY + 94);

  if (player.sprinting) {
    ctx.fillStyle = '#ff5a4d';
    ctx.fillText('● BERISIK! TERDENGAR', panelX + 156, panelY + 94);
  } else if (entityInfo && entityInfo.state === 'STUNNED') {
    ctx.fillStyle = '#6ae0a0';
    ctx.fillText('PENUNGGU TERHENTI!', panelX + 156, panelY + 94);
  } else if (flashlight.on) {
    ctx.fillStyle = '#9db6d4';
    ctx.fillText('SENTER MENYOROT', panelX + 156, panelY + 94);
  } else {
    ctx.fillStyle = '#7db4e6';
    ctx.fillText('SENYAP DI GELAP', panelX + 156, panelY + 94);
  }

  // --- PETA MINI DI KANAN ATAS ---
  const mw = 152;
  const mh = 128;
  const mx = width - mw - 18;
  const my = 16;
  ctx.fillStyle = 'rgba(8, 13, 21, 0.80)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);

  ctx.font = 'bold 10px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#9db6d4';
  ctx.fillText('DENAH BALAI', mx + 10, my + 16);

  const scale = 5.0;
  const ox = mx + (mw - level.width * scale) * 0.5;
  const oy = my + 22;

  for (let y = 0; y < level.height; y++) {
    for (let x = 0; x < level.width; x++) {
      const c = level.grid[y][x];
      if (c === 0) {
        ctx.fillStyle = 'rgba(42, 58, 78, 0.55)';
        ctx.fillRect(ox + x * scale, oy + y * scale, scale - 0.5, scale - 0.5);
      } else if (c === 4) {
        ctx.fillStyle = '#c49244';
        ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      } else if (c === 6) {
        ctx.fillStyle = level.exitGate.open ? '#5ad18f' : '#e12d2d';
        ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      }
    }
  }

  // Penanda genset & sekring pada peta mini
  for (const item of level.items) {
    if (item.collected) continue;
    if (item.kind === 'fuse') {
      ctx.fillStyle = '#f4c256';
      ctx.fillRect(ox + item.x * scale - 2, oy + item.y * scale - 2, 4, 4);
    } else if (item.kind === 'generator') {
      ctx.fillStyle = item.activated ? '#5ad18f' : '#e12d2d';
      ctx.fillRect(ox + item.x * scale - 2.5, oy + item.y * scale - 2.5, 5, 5);
    }
  }

  // Penanda pemain + arah kerucut pandang
  const px = ox + player.x * scale;
  const py = oy + player.y * scale;
  ctx.fillStyle = '#f4c256';
  ctx.beginPath();
  ctx.arc(px, py, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff2be';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + player.dirX * 9, py + player.dirY * 9);
  ctx.stroke();

  // --- CROSSHAIR & PROMPT INTERAKSI DI TENGAH ---
  const cx = width * 0.5;
  const cy = height * 0.5;
  ctx.strokeStyle = prompt ? '#f4c256' : 'rgba(220, 232, 246, 0.55)';
  ctx.lineWidth = prompt ? 2 : 1.25;
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy);
  ctx.lineTo(cx - 2, cy);
  ctx.moveTo(cx + 2, cy);
  ctx.lineTo(cx + 7, cy);
  ctx.moveTo(cx, cy - 7);
  ctx.lineTo(cx, cy - 2);
  ctx.moveTo(cx, cy + 2);
  ctx.lineTo(cx, cy + 7);
  ctx.stroke();

  if (prompt) {
    ctx.font = 'bold 14px ui-monospace, Menlo, Consolas, monospace';
    const tw = ctx.measureText(prompt).width + 28;
    ctx.fillStyle = 'rgba(10, 15, 23, 0.86)';
    ctx.fillRect(cx - tw / 2, cy + 28, tw, 30);
    ctx.strokeStyle = '#f4c256';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - tw / 2 + 0.5, cy + 28.5, tw - 1, 29);
    ctx.fillStyle = '#f9dc8c';
    ctx.textAlign = 'center';
    ctx.fillText(prompt, cx, cy + 48);
    ctx.textAlign = 'left';
  }

  // --- PERINGATAN "JANGAN LIHAT DIA" SAAT MENATAP PENUNGGU ---
  if (sanity.stareWarning) {
    const pulse = 0.82 + 0.18 * Math.sin(elapsed * 9.0);
    ctx.save();
    ctx.globalAlpha = pulse;
    const bw = 376;
    const bh = 62;
    const bx = cx - bw / 2;
    const by = 112;
    ctx.fillStyle = 'rgba(24, 8, 11, 0.88)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#e12d2d';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

    ctx.textAlign = 'center';
    ctx.font = 'bold 22px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = '#ff4b4b';
    ctx.fillText('JANGAN LIHAT DIA', cx, by + 28);
    ctx.font = 'bold 12px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = '#e6c9c9';
    ctx.fillText('KEWARASAN TURUN · TEKAN [Q] KILAT ATAU [SHIFT] LARI', cx, by + 49);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}
