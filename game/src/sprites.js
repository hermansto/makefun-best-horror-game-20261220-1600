// Generator sprite prosedural Canvas 2D (100% orisinal, alpha bersih tanpa kotak hitam):
// 3 ancaman ikonik (Penunggu, Gema Saksi, Bayang Gelap), Genset 6-sekring, Lonceng Umpan,
// Segel Altar, Sekring Tembaga, Baterai, Tonikum, Gerbang Terbuka & properti Balai Desa Tua.
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawGroundShadow(g, cx, cy, rx, ry, alpha = 0.65) {
  const grad = g.createRadialGradient(cx, cy, 4, cx, cy, rx);
  grad.addColorStop(0, `rgba(2, 5, 9, ${alpha})`);
  grad.addColorStop(0.65, `rgba(2, 5, 9, ${alpha * 0.42})`);
  grad.addColorStop(1, 'rgba(2, 5, 9, 0)');
  g.fillStyle = grad;
  g.save();
  g.translate(cx, cy);
  g.scale(1, ry / rx);
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// 1. PENUNGGU BALAI — sosok kafan tinggi menjuntai; saat PINNED tampak percikan percaya diri & mata menyala emas!
function drawPenungguSprite(mode) {
  const c = makeCanvas(176, 264);
  const g = c.getContext('2d');
  const isHunt = mode === 'HUNT';
  const isPin = mode === 'PINNED';
  const isStun = mode === 'STUNNED';

  drawGroundShadow(g, 88, 250, 64, 16, 0.72);

  // Kaki pucat kurus di balik kain
  g.fillStyle = '#161f2c';
  g.fillRect(73, 212, 12, 42);
  g.fillRect(92, 212, 12, 42);

  // Kafan putih lusuh tinggi tidak wajar
  const robeGrad = g.createLinearGradient(34, 30, 142, 242);
  robeGrad.addColorStop(0, isPin ? '#fff3cf' : isStun ? '#d9e7f7' : '#e2e3db');
  robeGrad.addColorStop(0.45, isPin ? '#d9c69d' : '#9aa5b0');
  robeGrad.addColorStop(0.82, '#4d5969');
  robeGrad.addColorStop(1, 'rgba(22, 30, 42, 0.92)');

  g.fillStyle = robeGrad;
  g.beginPath();
  g.moveTo(74, 42);
  g.lineTo(52, isPin ? 56 : isHunt ? 46 : 58);
  g.lineTo(45, 120);
  // Lengan panjang kurus
  g.lineTo(isHunt ? 22 : isPin ? 30 : 32, isHunt ? 152 : isPin ? 136 : 178);
  g.lineTo(40, isHunt ? 158 : isPin ? 146 : 184);
  g.lineTo(49, 124);
  g.lineTo(38, 236);
  g.lineTo(58, 224);
  g.lineTo(77, 240);
  g.lineTo(96, 222);
  g.lineTo(118, 238);
  g.lineTo(126, 124);
  g.lineTo(isHunt ? 150 : isPin ? 144 : 142, isHunt ? 152 : isPin ? 136 : 180);
  g.lineTo(isHunt ? 158 : isPin ? 152 : 150, isHunt ? 158 : isPin ? 146 : 186);
  g.lineTo(128, 58);
  g.lineTo(102, 42);
  g.closePath();
  g.fill();

  // Kerucut bayangan lipatan kain & sobekan gelap vertikal
  g.strokeStyle = 'rgba(18, 25, 36, 0.55)';
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(80, 60);
  g.lineTo(72, 218);
  g.moveTo(88, 64);
  g.lineTo(88, 224);
  g.moveTo(97, 60);
  g.lineTo(108, 216);
  g.stroke();

  // Efek saat TERKUNCI SOROT (PINNED): garis retak cahaya emas menyilaukan di dada & bahu!
  if (isPin || isStun) {
    g.strokeStyle = isPin ? 'rgba(255, 236, 156, 0.92)' : 'rgba(210, 240, 255, 0.9)';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(60, 74);
    g.lineTo(88, 96);
    g.lineTo(116, 70);
    g.moveTo(58, 118);
    g.lineTo(118, 118);
    g.moveTo(88, 96);
    g.lineTo(84, 152);
    g.stroke();

    // Percikan bunga api kecil di sisi kafan
    g.fillStyle = '#ffe68a';
    const sparks = [[44, 86], [132, 82], [52, 138], [126, 144], [64, 48], [114, 46]];
    for (const [sx, sy] of sparks) {
      g.beginPath();
      g.arc(sx, sy, 2.4, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Leher panjang pucat
  g.fillStyle = '#c7cbc2';
  g.fillRect(82, 26, 12, 22);

  // Kepala pucat menunduk dengan bayangan kain atas
  g.save();
  g.translate(88, 22);
  g.rotate(isPin ? -0.18 : isHunt ? 0.09 : -0.13);
  const headGrad = g.createLinearGradient(-16, -14, 16, 16);
  headGrad.addColorStop(0, isPin ? '#fff4cc' : '#e8e8e0');
  headGrad.addColorStop(0.62, '#b2b8b8');
  headGrad.addColorStop(1, '#525e6c');
  g.fillStyle = headGrad;
  g.beginPath();
  g.ellipse(0, 0, 15, 18, 0, 0, Math.PI * 2);
  g.fill();

  // Kain gelap menutupi dahi
  g.fillStyle = 'rgba(14, 20, 30, 0.78)';
  g.beginPath();
  g.ellipse(-2, -9, 17, 10, -0.18, 0, Math.PI * 2);
  g.fill();

  // Mata: merah darah saat memburu, emas terang saat terkunci sorot!
  g.fillStyle = isPin ? '#ffe266' : isStun ? '#c8f4ff' : '#ee2828';
  g.fillRect(-7, 2, 4.5, 2.8);
  g.fillRect(3, 2, 4.5, 2.8);
  g.fillStyle = '#141820';
  g.fillRect(-3, 10, 6, 2.6);
  g.restore();

  return c;
}

// 2. GEMA SAKSI — pemburu suara berjaket ronda basah bertopeng tanduk & kalung lonceng kuningan
function drawGemaSprite(mode) {
  const c = makeCanvas(176, 256);
  const g = c.getContext('2d');
  const isHunt = mode === 'HUNT' || mode === 'LURED';
  const isStun = mode === 'STUNNED';

  drawGroundShadow(g, 88, 242, 62, 15, 0.72);

  // Dua kaki terbungkus kain hitam
  g.fillStyle = '#121a24';
  g.fillRect(64, 198, 15, 46);
  g.fillRect(97, 198, 15, 46);

  // Mantel ronda tua gelap-kehijauan berlumut
  const coat = g.createLinearGradient(32, 44, 144, 230);
  coat.addColorStop(0, isStun ? '#b8d8e8' : '#4f6768');
  coat.addColorStop(0.55, '#2a3c44');
  coat.addColorStop(1, '#141c26');
  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(60, 44);
  g.lineTo(38, 62);
  g.lineTo(26, isHunt ? 134 : 156);
  g.lineTo(44, isHunt ? 142 : 162);
  g.lineTo(52, 114);
  g.lineTo(42, 224);
  g.lineTo(88, 212);
  g.lineTo(134, 224);
  g.lineTo(124, 114);
  g.lineTo(132, isHunt ? 142 : 162);
  g.lineTo(150, isHunt ? 134 : 156);
  g.lineTo(138, 62);
  g.lineTo(116, 44);
  g.closePath();
  g.fill();

  // Kalung rantai & 3 lonceng kuningan di dada (ciri khas Gema Saksi!)
  g.strokeStyle = '#b99648';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(88, 56, 24, 0.2, Math.PI - 0.2);
  g.stroke();
  for (const bx of [68, 88, 108]) {
    g.fillStyle = '#dfb250';
    g.beginPath();
    g.arc(bx, bx === 88 ? 82 : 74, 6.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#302410';
    g.fillRect(bx - 2, bx === 88 ? 85 : 77, 4, 3);
  }

  // Tudung mantel ronda gelap robek (siluet mengerikan bertudung, tanpa telinga kelinci)
  g.fillStyle = '#1c2830';
  g.beginPath();
  g.moveTo(56, 46);
  g.quadraticCurveTo(56, 8, 88, 4);
  g.quadraticCurveTo(120, 8, 120, 46);
  g.closePath();
  g.fill();

  // Topeng kayu pucat retak di balik tudung gelap & rahang gelap memanjang
  g.fillStyle = isStun ? '#e8f5ff' : '#ded7c3';
  g.beginPath();
  g.ellipse(88, 44, 19, 24, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2b261f';
  g.lineWidth = 2;
  g.stroke();

  // Celah mata gelap menyala jingga & rahang hitam
  g.fillStyle = '#141210';
  g.fillRect(75, 36, 10, 5);
  g.fillRect(91, 36, 10, 5);
  g.fillRect(80, 50, 16, 12);
  g.fillStyle = '#ff9234';
  g.fillRect(77, 37, 6, 3);
  g.fillRect(93, 37, 6, 3);

  return c;
}

// 3. BAYANG GELAP — siluet merangkak 6-tungkai bertopeng tulang pucat & mata ungu-sian!
function drawBayangSprite(mode) {
  const c = makeCanvas(192, 160);
  const g = c.getContext('2d');
  const isDarkHunt = mode === 'DARK_HUNT';
  const isRepel = mode === 'REPELLED';

  drawGroundShadow(g, 96, 144, 78, 14, 0.78);

  // Enam tungkai hitam panjang mencakar lantai/dinding
  g.strokeStyle = isRepel ? '#4b5c78' : '#0b0f17';
  g.lineWidth = 7;
  const legs = [
    [80, 82, 34, 56, 14, 92],
    [82, 92, 40, 124, 18, 148],
    [76, 98, 50, 148, 32, 156],
    [112, 82, 158, 56, 178, 92],
    [110, 92, 152, 124, 174, 148],
    [116, 98, 142, 148, 160, 156],
  ];
  for (const [x0, y0, x1, y1, x2, y2] of legs) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }

  // Tubuh melengkung asap gelap
  const bodyGrad = g.createRadialGradient(96, 86, 10, 96, 86, 56);
  bodyGrad.addColorStop(0, isRepel ? '#7d93b2' : '#222c3d');
  bodyGrad.addColorStop(0.65, '#101622');
  bodyGrad.addColorStop(1, 'rgba(8, 12, 20, 0.92)');
  g.fillStyle = bodyGrad;
  g.beginPath();
  g.ellipse(96, 86, 48, 34, 0, 0, Math.PI * 2);
  g.fill();

  // Topeng tulang retak terbalik di tengah dada (wajah hantu!)
  g.save();
  g.translate(96, 82);
  g.rotate(Math.PI);
  g.fillStyle = isRepel ? '#e2ecfa' : '#ddd8ca';
  g.beginPath();
  g.ellipse(0, 0, 18, 23, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2b2d34';
  g.lineWidth = 2;
  g.stroke();
  // Retakan topeng
  g.beginPath();
  g.moveTo(0, -22);
  g.lineTo(-3, -4);
  g.lineTo(4, 8);
  g.lineTo(-2, 22);
  g.stroke();
  // Mata menyala terang hanya saat memburu di gelap (atau pucat saat disorot)
  g.fillStyle = isDarkHunt ? '#c45cff' : isRepel ? '#8ad4ff' : '#584870';
  g.fillRect(-10, -4, 6, 4);
  g.fillRect(4, -4, 6, 4);
  g.fillStyle = '#11141c';
  g.fillRect(-5, 8, 10, 6);
  g.restore();

  return c;
}

function drawFuseSprite(t) {
  const c = makeCanvas(96, 128);
  const g = c.getContext('2d');
  const pulse = 0.72 + 0.28 * Math.sin(t * 5.2);
  const halo = g.createRadialGradient(48, 64, 6, 48, 64, 44);
  halo.addColorStop(0, `rgba(245, 196, 86, ${0.48 * pulse})`);
  halo.addColorStop(1, 'rgba(245, 196, 86, 0)');
  g.fillStyle = halo;
  g.fillRect(4, 12, 88, 102);

  g.fillStyle = '#1f2835';
  g.fillRect(24, 32, 48, 64);
  g.strokeStyle = '#f4c256';
  g.lineWidth = 3.5;
  g.strokeRect(24, 32, 48, 64);

  g.fillStyle = '#f6cf6f';
  g.fillRect(41, 42, 14, 44);
  g.fillStyle = '#c88532';
  g.fillRect(36, 38, 24, 8);
  g.fillRect(36, 82, 24, 8);
  return c;
}

function drawSealSprite(t) {
  const c = makeCanvas(96, 128);
  const g = c.getContext('2d');
  const pulse = 0.7 + 0.3 * Math.sin(t * 4.4 + 1.2);
  const halo = g.createRadialGradient(48, 64, 5, 48, 64, 44);
  halo.addColorStop(0, `rgba(118, 214, 255, ${0.5 * pulse})`);
  halo.addColorStop(1, 'rgba(118, 214, 255, 0)');
  g.fillStyle = halo;
  g.fillRect(4, 10, 88, 108);

  // Cakram segel kuningan-biru bersimbol bintang empat
  g.fillStyle = '#2c4258';
  g.beginPath();
  g.arc(48, 64, 26, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#f2cf74';
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = '#84dcff';
  g.beginPath();
  g.moveTo(48, 44);
  g.lineTo(55, 60);
  g.lineTo(70, 64);
  g.lineTo(55, 68);
  g.lineTo(48, 84);
  g.lineTo(41, 68);
  g.lineTo(26, 64);
  g.lineTo(41, 60);
  g.closePath();
  g.fill();
  return c;
}

function drawBellSprite(ringing, t) {
  const c = makeCanvas(96, 128);
  const g = c.getContext('2d');
  const sway = ringing ? Math.sin(t * 22) * 0.22 : Math.sin(t * 2.5) * 0.04;
  if (ringing) {
    const halo = g.createRadialGradient(48, 62, 8, 48, 62, 46);
    halo.addColorStop(0, 'rgba(255, 92, 72, 0.72)');
    halo.addColorStop(1, 'rgba(255, 92, 72, 0)');
    g.fillStyle = halo;
    g.fillRect(2, 12, 92, 108);
  }
  // Kait kayu dinding
  g.fillStyle = '#453224';
  g.fillRect(34, 14, 28, 10);
  g.save();
  g.translate(48, 24);
  g.rotate(sway);
  // Lonceng kuningan desa
  const grad = g.createLinearGradient(-20, 0, 20, 56);
  grad.addColorStop(0, '#f2cb6a');
  grad.addColorStop(0.5, '#b88932');
  grad.addColorStop(1, '#6d4b18');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(-14, 48);
  g.quadraticCurveTo(-16, 12, 0, 6);
  g.quadraticCurveTo(16, 12, 14, 48);
  g.closePath();
  g.fill();
  g.fillStyle = '#e3b756';
  g.fillRect(-18, 46, 36, 8);
  // Bandul lonceng
  g.fillStyle = '#4a3212';
  g.beginPath();
  g.arc(0, 58, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  return c;
}

function drawGeneratorSprite(activated, fusesInstalled, t) {
  const c = makeCanvas(180, 180);
  const g = c.getContext('2d');

  drawGroundShadow(g, 90, 162, 78, 14, 0.72);
  // Rangka besi dudukan genset
  g.fillStyle = '#1c2533';
  g.fillRect(18, 138, 144, 22);
  g.fillStyle = '#354458';
  g.fillRect(22, 142, 16, 16);
  g.fillRect(142, 142, 16, 16);

  // Bodi utama genset baja tua
  const bodyGrad = g.createLinearGradient(26, 40, 154, 136);
  bodyGrad.addColorStop(0, activated ? '#4e6e6a' : '#465569');
  bodyGrad.addColorStop(0.55, '#283444');
  bodyGrad.addColorStop(1, '#161f2b');
  g.fillStyle = bodyGrad;
  g.fillRect(28, 54, 124, 84);

  // Tangki atas berwarna merah karat
  g.fillStyle = '#5b3737';
  g.fillRect(34, 36, 112, 20);
  g.fillStyle = '#2b313c';
  g.fillRect(80, 29, 20, 8);

  // Panel kontrol dengan 6 slot sekring!
  g.fillStyle = '#111822';
  g.fillRect(38, 68, 104, 44);
  g.strokeStyle = activated ? '#66e0a0' : '#667c99';
  g.lineWidth = 2.5;
  g.strokeRect(38, 68, 104, 44);

  for (let i = 0; i < 6; i++) {
    const filled = i < fusesInstalled;
    g.fillStyle = filled ? '#f6cb5e' : '#2b3749';
    g.fillRect(45 + i * 15.5, 76, 11, 24);
    g.fillStyle = filled ? '#fff4c4' : '#5b2126';
    g.fillRect(46 + i * 15.5, 70, 9, 4);
  }

  // Indikator daya (merah berkedip / hijau penuh)
  const led = activated ? 0.88 + 0.12 * Math.sin(t * 16) : 0.35 + 0.65 * Math.sin(t * 4.8) ** 2;
  g.fillStyle = activated ? `rgba(94, 232, 152, ${led})` : `rgba(236, 46, 46, ${led})`;
  g.beginPath();
  g.arc(90, 122, 6.5, 0, Math.PI * 2);
  g.fill();

  return c;
}

function drawBatterySprite(t) {
  const c = makeCanvas(80, 96);
  const g = c.getContext('2d');
  const pulse = 0.7 + 0.3 * Math.sin(t * 4.5);
  const halo = g.createRadialGradient(40, 48, 4, 40, 48, 34);
  halo.addColorStop(0, `rgba(130, 198, 255, ${0.35 * pulse})`);
  halo.addColorStop(1, 'rgba(130, 198, 255, 0)');
  g.fillStyle = halo;
  g.fillRect(4, 10, 72, 76);

  g.fillStyle = '#1b2636';
  g.fillRect(22, 26, 36, 44);
  g.strokeStyle = '#7dc0ff';
  g.lineWidth = 2.5;
  g.strokeRect(22, 26, 36, 44);
  g.fillStyle = '#f4c256';
  g.fillRect(33, 18, 14, 8);
  g.beginPath();
  g.moveTo(42, 32);
  g.lineTo(31, 50);
  g.lineTo(39, 50);
  g.lineTo(36, 64);
  g.lineTo(49, 46);
  g.lineTo(41, 46);
  g.closePath();
  g.fill();
  return c;
}

function drawTonicSprite(t) {
  const c = makeCanvas(80, 96);
  const g = c.getContext('2d');
  const pulse = 0.65 + 0.35 * Math.sin(t * 3.8 + 1.0);
  const halo = g.createRadialGradient(40, 52, 4, 40, 52, 34);
  halo.addColorStop(0, `rgba(92, 214, 150, ${0.34 * pulse})`);
  halo.addColorStop(1, 'rgba(92, 214, 150, 0)');
  g.fillStyle = halo;
  g.fillRect(4, 12, 72, 74);
  g.fillStyle = '#3ea675';
  g.fillRect(28, 36, 24, 38);
  g.fillStyle = '#a8ecc7';
  g.fillRect(33, 24, 14, 12);
  g.fillStyle = '#dce8e0';
  g.fillRect(30, 46, 20, 16);
  g.fillStyle = '#d92b2b';
  g.fillRect(38, 49, 4, 10);
  g.fillRect(35, 52, 10, 4);
  return c;
}

function drawPropSprite(kind, sealsInstalled = 0) {
  const c = makeCanvas(124, 152);
  const g = c.getContext('2d');
  drawGroundShadow(g, 62, 138, 52, 11, 0.62);

  if (kind === 'altar') {
    // Altar kayu jati Balai Desa Tua dengan 3 lilin segel
    g.fillStyle = '#4c3425';
    g.fillRect(14, 72, 96, 22);
    g.fillStyle = '#312117';
    g.fillRect(20, 94, 16, 44);
    g.fillRect(88, 94, 16, 44);
    for (let i = 0; i < 3; i++) {
      const lit = i < sealsInstalled;
      const cx = 34 + i * 28;
      if (lit) {
        const glow = g.createRadialGradient(cx, 52, 2, cx, 52, 18);
        glow.addColorStop(0, 'rgba(255, 224, 128, 0.9)');
        glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
        g.fillStyle = glow;
        g.fillRect(cx - 18, 34, 36, 36);
      }
      g.fillStyle = '#d8ceb8';
      g.fillRect(cx - 4, 56, 8, 16);
      g.fillStyle = lit ? '#ffe070' : '#362c26';
      g.fillRect(cx - 2, lit ? 46 : 52, 4, lit ? 10 : 4);
    }
  } else if (kind === 'bellFrame') {
    // Rangka kayu Lonceng Balai
    g.fillStyle = '#453021';
    g.fillRect(18, 18, 12, 120);
    g.fillRect(94, 18, 12, 120);
    g.fillRect(16, 16, 92, 14);
    g.fillStyle = '#c8973c';
    g.beginPath();
    g.moveTo(48, 82);
    g.quadraticCurveTo(48, 34, 62, 30);
    g.quadraticCurveTo(76, 34, 76, 82);
    g.closePath();
    g.fill();
  } else if (kind === 'desk') {
    g.fillStyle = '#543c2b';
    g.fillRect(16, 68, 92, 15);
    g.fillStyle = '#3b291d';
    g.fillRect(20, 83, 10, 50);
    g.fillRect(94, 83, 10, 50);
    g.fillRect(52, 83, 20, 28);
    g.fillStyle = '#b9b4a2';
    g.fillRect(24, 59, 26, 9);
    g.fillStyle = '#8d897a';
    g.fillRect(29, 53, 20, 6);
  } else if (kind === 'chair') {
    g.fillStyle = '#4f3a2c';
    g.fillRect(36, 42, 52, 36);
    g.fillStyle = '#38281d';
    g.fillRect(40, 78, 44, 11);
    g.fillRect(38, 89, 8, 44);
    g.fillRect(78, 89, 8, 44);
  } else if (kind === 'archive') {
    g.fillStyle = '#3b4859';
    g.fillRect(20, 16, 84, 120);
    g.strokeStyle = '#1d2531';
    g.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const y = 22 + r * 28;
      g.strokeRect(26, y, 72, 23);
      g.fillStyle = '#9b967e';
      g.fillRect(32, y + 6, 24, 11);
      g.fillStyle = '#7e6b58';
      g.fillRect(60, y + 4, 28, 13);
      g.fillStyle = '#c8b98e';
      g.fillRect(52, y + 10, 14, 3);
    }
  } else if (kind === 'clock') {
    g.fillStyle = '#232c38';
    g.fillRect(34, 20, 56, 66);
    g.fillStyle = '#d4d8dc';
    g.beginPath();
    g.arc(62, 52, 20, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#181e27';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(62, 52);
    g.lineTo(50, 56);
    g.moveTo(62, 52);
    g.lineTo(72, 63);
    g.stroke();
  } else if (kind === 'crates') {
    g.fillStyle = '#5a4532';
    g.fillRect(18, 74, 48, 56);
    g.fillRect(60, 84, 44, 46);
    g.strokeStyle = '#2d2219';
    g.lineWidth = 2.5;
    g.strokeRect(18, 74, 48, 56);
    g.strokeRect(60, 84, 44, 46);
  } else {
    g.fillStyle = '#523c2b';
    g.fillRect(16, 84, 92, 15);
    g.fillRect(16, 62, 92, 13);
    g.fillStyle = '#342519';
    g.fillRect(22, 99, 8, 30);
    g.fillRect(94, 99, 8, 30);
  }
  return c;
}

function drawOpenGateSprite() {
  const c = makeCanvas(256, 224);
  const g = c.getContext('2d');
  g.fillStyle = '#243244';
  g.fillRect(0, 8, 34, 214);
  g.fillRect(222, 8, 34, 214);
  g.fillStyle = '#344860';
  g.fillRect(28, 16, 12, 206);
  g.fillRect(216, 16, 12, 206);
  g.fillStyle = '#26364a';
  g.fillRect(26, 6, 204, 24);

  g.strokeStyle = '#182432';
  g.lineWidth = 4;
  g.strokeRect(32, 36, 56, 186);
  g.strokeRect(168, 36, 56, 186);
  for (let x = 42; x <= 82; x += 10) {
    g.beginPath();
    g.moveTo(x, 36);
    g.lineTo(x, 222);
    g.stroke();
  }
  for (let x = 178; x <= 218; x += 10) {
    g.beginPath();
    g.moveTo(x, 36);
    g.lineTo(x, 222);
    g.stroke();
  }
  g.fillStyle = '#62e09c';
  g.fillRect(228, 86, 8, 8);
  return c;
}

export function createSpriteBank() {
  const props = {};
  for (const kind of ['desk', 'chair', 'archive', 'clock', 'crates', 'bench', 'bellFrame']) {
    props[kind] = drawPropSprite(kind, 0);
  }
  return {
    props,
    openGate: drawOpenGateSprite(),
    penunggu: {
      STALK: drawPenungguSprite('STALK'),
      PINNED: drawPenungguSprite('PINNED'),
      HUNT: drawPenungguSprite('HUNT'),
      STUNNED: drawPenungguSprite('STUNNED'),
    },
    gema: {
      STALK: drawGemaSprite('STALK'),
      LURED: drawGemaSprite('LURED'),
      HUNT: drawGemaSprite('HUNT'),
      STUNNED: drawGemaSprite('STUNNED'),
    },
    bayang: {
      DORMANT: drawBayangSprite('DORMANT'),
      DARK_HUNT: drawBayangSprite('DARK_HUNT'),
      REPELLED: drawBayangSprite('REPELLED'),
    },
    getDynamicSprites(t, gensetOn, fusesInstalled, sealsCollected = 0, bells = []) {
      const anyBellRinging = bells.some((b) => (b.pulse || 0) > 0.1);
      return {
        fuse: drawFuseSprite(t),
        seal: drawSealSprite(t),
        generator: drawGeneratorSprite(gensetOn, fusesInstalled, t),
        battery: drawBatterySprite(t),
        tonic: drawTonicSprite(t),
        bellIdle: drawBellSprite(false, t),
        bellRing: drawBellSprite(true, t),
        anyBellRinging,
        altar: drawPropSprite('altar', sealsCollected),
      };
    },
  };
}
