// HUD Taktis & Radar 3 Ancaman: objektif 6 Sekring + 3 Segel, banner mekanik aktif (PIN/LONCENG/SHUTTER),
// strip status hidup Penunggu/Gema/Bayang, baterai, kewarasan + BPM, dan peta mini 9 ruang.
import { getRoomNameAt, ROOM_COUNT } from './map.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawBar(ctx, x, y, w, h, ratio, fillColor, label, valueText) {
  const clamped = Math.max(0, Math.min(1, ratio));
  ctx.fillStyle = 'rgba(10, 16, 24, 0.80)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(155, 185, 218, 0.36)';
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

function threatTag(ent) {
  if (ent.kind === 'penunggu') {
    if (ent.state === 'PINNED') return { text: 'PIN!', color: '#ffe066' };
    if (ent.state === 'STUNNED') return { text: 'KILAT', color: '#7be8ff' };
    if (ent.state === 'HUNT') return { text: 'BURU', color: '#ff5252' };
    return { text: 'INTAI', color: '#b0c4de' };
  }
  if (ent.kind === 'gema') {
    if (ent.state === 'LURED') return { text: 'UMPAN', color: '#f6b75c' };
    if (ent.state === 'STUNNED') return { text: 'KILAT', color: '#7be8ff' };
    if (ent.state === 'HUNT') return { text: 'DENGAR', color: '#ff5252' };
    return { text: 'SENYAP', color: '#b0c4de' };
  }
  if (ent.state === 'DARK_HUNT') return { text: 'GELAP!', color: '#d27bff' };
  if (ent.state === 'REPELLED') return { text: 'USIR', color: '#7be8ff' };
  return { text: 'REDUP', color: '#8ea4be' };
}

export function drawHud(ctx, state) {
  const { width, height } = ctx.canvas;
  const {
    player,
    level,
    flashlight,
    sanity,
    threats,
    fusesInstalled,
    sealsCollected,
    gensetOn,
    decoyCharges,
    elapsed,
    prompt,
    threatInfo,
    eventBanner,
  } = state;

  // --- PANEL KIRI ATAS: SHIFT, LOKASI & DUA JALUR AKHIR (GENSET / SEGEL) ---
  const roomName = getRoomNameAt(player.x, player.y);
  ctx.fillStyle = 'rgba(8, 13, 21, 0.86)';
  ctx.fillRect(18, 16, 378, 94);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18.5, 16.5, 377, 93);

  ctx.font = 'bold 11px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#9db6d4';
  ctx.fillText(`${level.shift.code} · ${roomName} (${ROOM_COUNT} RUANG)`, 28, 35);

  ctx.font = 'bold 15.5px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = gensetOn ? '#6ae0a0' : fusesInstalled >= 6 ? '#ff6b57' : '#f4c256';
  const mainObj = gensetOn
    ? 'GENSET AKTIF — KABUR LEWAT GERBANG!'
    : fusesInstalled >= 6
      ? 'PASANG 6 SEKRING DI GENSET!'
      : `6 SEKRING (${fusesInstalled}/6) · 3 SEGEL (${sealsCollected}/3)`;
  ctx.fillText(mainObj, 28, 59);

  ctx.font = 'bold 10.8px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#bfd2e8';
  ctx.fillText(`AKHIR I: GENSET · AKHIR II: ALTAR · ${formatClock(elapsed)}`, 28, 79);
  ctx.fillStyle = '#8ea7c4';
  ctx.fillText('[F] SHUTTER  [Q] KILAT  [B] LONCENG  [E] AKSI', 28, 97);

  // --- PANEL TENGAH ATAS: BANNER MEKANIK TAKTIS & PERINGATAN HIDUP ---
  let bannerTitle = '';
  let bannerSub = '';
  let bannerColor = '#f4c256';
  let bannerBg = 'rgba(14, 18, 26, 0.88)';

  if (threats.penunggu.state === 'PINNED') {
    bannerTitle = 'MEKANIK: PENUNGGU TERKUNCI SOROT [PIN]!';
    bannerSub = 'Tahan sorot / tekan [Q] Kilat lumpuhkan · Kewarasan turun';
    bannerColor = '#ffe066';
    bannerBg = 'rgba(32, 24, 10, 0.90)';
  } else if (threats.gema.state === 'LURED') {
    bannerTitle = 'UMPAN LONCENG AKTIF — GEMA SAKSI TERALIHKAN!';
    bannerSub = 'Gema mengejar dentang · pasang genset atau kabur sekarang!';
    bannerColor = '#ff9942';
    bannerBg = 'rgba(34, 18, 10, 0.90)';
  } else if (!flashlight.on && threats.bayang.state === 'DARK_HUNT') {
    bannerTitle = 'SHUTTER PADAM — BAYANG GELAP MEMBURU CEPAT!';
    bannerSub = 'Nyalakan [F] usir Bayang · padam bila Penunggu mendekat';
    bannerColor = '#d480ff';
    bannerBg = 'rgba(24, 12, 34, 0.90)';
  } else if (sanity.stareWarning) {
    const pulse = 0.84 + 0.16 * Math.sin(elapsed * 9.0);
    bannerTitle = 'JANGAN LIHAT DIA — KEWARASAN TERKURAS!';
    bannerSub = 'Palingkan pandang · tekan [Q] Kilat atau [F] Shutter';
    bannerColor = `rgba(255, 82, 82, ${pulse})`;
    bannerBg = 'rgba(32, 8, 11, 0.90)';
  } else if (eventBanner && eventBanner.timer > 0) {
    bannerTitle = eventBanner.text;
    bannerSub = eventBanner.sub || '';
    bannerColor = eventBanner.color || '#7be8ff';
  } else if (threats.bayang.state === 'REPELLED' && threatInfo.bayangDistance < 7.5) {
    bannerTitle = 'BAYANG GELAP TERPENTAL OLEH CAHAYA SENTER!';
    bannerSub = 'Terus jaga sorot selama beberapa detik sebelum berbalik';
    bannerColor = '#7be8ff';
  }

  if (bannerTitle) {
    const bw = 420;
    const bh = bannerSub ? 58 : 34;
    const bx = width * 0.5 - bw * 0.5;
    const by = 16;
    ctx.fillStyle = bannerBg;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = bannerColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = bannerColor;
    ctx.fillText(bannerTitle, width * 0.5, by + 24);
    if (bannerSub) {
      ctx.font = 'bold 11px ui-monospace, Menlo, Consolas, monospace';
      ctx.fillStyle = '#dce6f5';
      ctx.fillText(bannerSub, width * 0.5, by + 44);
    }
    ctx.textAlign = 'left';
  }

  // --- PANEL KIRI BAWAH: BATERAI, KEWARASAN, KILAT [Q], LONCENG [B] & RADAR 3 ANCAMAN ---
  const panelX = 18;
  const panelY = height - 154;
  const panelW = 358;
  const panelH = 136;
  ctx.fillStyle = 'rgba(8, 13, 21, 0.86)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW - 1, panelH - 1);

  const battPct = Math.round(flashlight.battery);
  const battStatus = !flashlight.on ? 'SHUTTER PADAM' : battPct <= 25 ? 'BERKEDIP' : 'MENYALA';
  drawBar(
    ctx,
    panelX + 14,
    panelY + 24,
    panelW - 28,
    13,
    flashlight.battery / 100,
    battPct <= 25 ? '#e63939' : '#f4c256',
    `BATERAI SENTER · ${battStatus}`,
    `${battPct}%`,
  );

  const sanPct = Math.round(sanity.value);
  drawBar(
    ctx,
    panelX + 14,
    panelY + 62,
    panelW - 28,
    13,
    sanity.value / 100,
    sanPct <= 38 ? '#e63939' : '#7db4e6',
    `KEWARASAN · DETAK ${Math.round(sanity.heartBpm)} BPM`,
    `${sanPct}%`,
  );

  // Baris skill aktif: Kilat [Q] & Lonceng Umpan [B]
  ctx.font = 'bold 11.5px ui-monospace, Menlo, Consolas, monospace';
  const burstReady = flashlight.burstCooldown <= 0 && flashlight.battery >= 14;
  ctx.fillStyle = burstReady ? '#6be0ff' : '#6c7e94';
  const burstLabel = burstReady
    ? '[Q] KILAT SIAP (-14%)'
    : flashlight.battery < 14
      ? '[Q] BATERAI <14%'
      : `[Q] ISI ${flashlight.burstCooldown.toFixed(1)}d`;
  ctx.fillText(burstLabel, panelX + 14, panelY + 91);

  ctx.fillStyle = decoyCharges > 0 ? '#f6c35c' : '#6c7e94';
  ctx.fillText(`[B] LONCENG UMPAN (${decoyCharges})`, panelX + 186, panelY + 91);

  // Strip Radar Status 3 Ancaman (membaca konsekuensi nyata langsung di HUD!)
  ctx.strokeStyle = 'rgba(130, 162, 198, 0.22)';
  ctx.beginPath();
  ctx.moveTo(panelX + 12, panelY + 102);
  ctx.lineTo(panelX + panelW - 12, panelY + 102);
  ctx.stroke();

  ctx.font = 'bold 10.5px ui-monospace, Menlo, Consolas, monospace';
  const tPen = threatTag(threats.penunggu);
  const tGem = threatTag(threats.gema);
  const tBay = threatTag(threats.bayang);
  ctx.fillStyle = '#93a7c0';
  ctx.fillText('PENUNGGU:', panelX + 14, panelY + 121);
  ctx.fillStyle = tPen.color;
  ctx.fillText(tPen.text, panelX + 84, panelY + 121);

  ctx.fillStyle = '#93a7c0';
  ctx.fillText('GEMA:', panelX + 146, panelY + 121);
  ctx.fillStyle = tGem.color;
  ctx.fillText(tGem.text, panelX + 184, panelY + 121);

  ctx.fillStyle = '#93a7c0';
  ctx.fillText('BAYANG:', panelX + 246, panelY + 121);
  ctx.fillStyle = tBay.color;
  ctx.fillText(tBay.text, panelX + 296, panelY + 121);

  // --- PETA MINI 9 RUANG DI KANAN ATAS ---
  const mw = 176;
  const mh = 166;
  const mx = width - mw - 18;
  const my = 16;
  ctx.fillStyle = 'rgba(8, 13, 21, 0.84)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(140, 174, 210, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);

  ctx.font = 'bold 10.5px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = '#9db6d4';
  ctx.fillText(`DENAH 9 RUANG · ${level.shift.code}`, mx + 10, my + 17);

  const scale = 5.0;
  const ox = mx + (mw - level.width * scale) * 0.5;
  const oy = my + 26;

  for (let y = 0; y < level.height; y++) {
    for (let x = 0; x < level.width; x++) {
      const c = level.grid[y][x];
      if (c === 0) {
        ctx.fillStyle = 'rgba(44, 62, 86, 0.56)';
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

  for (const item of level.items) {
    if (item.collected) continue;
    if (item.kind === 'fuse') {
      ctx.fillStyle = '#f4c256';
      ctx.fillRect(ox + item.x * scale - 2, oy + item.y * scale - 2, 4, 4);
    } else if (item.kind === 'seal') {
      ctx.fillStyle = '#78d8ff';
      ctx.fillRect(ox + item.x * scale - 2, oy + item.y * scale - 2, 4, 4);
    } else if (item.kind === 'generator') {
      ctx.fillStyle = item.activated ? '#5ad18f' : '#e12d2d';
      ctx.fillRect(ox + item.x * scale - 2.5, oy + item.y * scale - 2.5, 5, 5);
    }
  }

  for (const bell of level.bells) {
    ctx.fillStyle = '#e69938';
    ctx.fillRect(ox + bell.x * scale - 1.8, oy + bell.y * scale - 1.8, 3.6, 3.6);
  }

  // Pemain & arah pandang
  const px = ox + player.x * scale;
  const py = oy + player.y * scale;
  ctx.fillStyle = '#f4c256';
  ctx.beginPath();
  ctx.arc(px, py, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3c2';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + player.dirX * 9, py + player.dirY * 9);
  ctx.stroke();

  // --- CROSSHAIR & PROMPT INTERAKSI DI TENGAH ---
  const cx = width * 0.5;
  const cy = height * 0.5;
  ctx.strokeStyle = prompt ? '#f4c256' : 'rgba(224, 236, 248, 0.58)';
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
    const tw = ctx.measureText(prompt).width + 30;
    ctx.fillStyle = 'rgba(10, 15, 23, 0.88)';
    ctx.fillRect(cx - tw * 0.5, cy + 28, tw, 30);
    ctx.strokeStyle = '#f4c256';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - tw * 0.5 + 0.5, cy + 28.5, tw - 1, 29);
    ctx.fillStyle = '#fae096';
    ctx.textAlign = 'center';
    ctx.fillText(prompt, cx, cy + 48);
    ctx.textAlign = 'left';
  }
}
