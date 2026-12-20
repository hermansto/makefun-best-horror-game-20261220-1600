// Generator sprite prosedural offscreen (Canvas 2D): Penunggu Balai, Sekring, Genset,
// Baterai, Tonikum, Meja Arsip, Kursi, Jam 03:17, Peti & Bangku — 100% aset orisinal.
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawPenungguSprite(mode) {
  const c = makeCanvas(160, 256);
  const g = c.getContext('2d');
  const isHunt = mode === 'HUNT';
  const isStun = mode === 'STUNNED';

  // Bayangan kakus samar di kaki agar sosok menyatu dengan lantai
  const shadowGrad = g.createRadialGradient(80, 246, 8, 80, 246, 56);
  shadowGrad.addColorStop(0, 'rgba(4, 6, 10, 0.85)');
  shadowGrad.addColorStop(1, 'rgba(4, 6, 10, 0)');
  g.fillStyle = shadowGrad;
  g.fillRect(20, 224, 120, 32);

  // Kaki kurus gelap menjuntai dari balik kain
  g.fillStyle = '#141b24';
  g.fillRect(66, 206, 11, 40);
  g.fillRect(83, 206, 11, 40);

  // Kain kafan/kemeja putih lusuh tinggi tidak wajar (siluet bawah lebar, bahu sempit terangkat)
  const robeGrad = g.createLinearGradient(32, 30, 128, 232);
  robeGrad.addColorStop(0, isStun ? '#cfd9e6' : '#d7d9d2');
  robeGrad.addColorStop(0.48, '#9aa5ae');
  robeGrad.addColorStop(0.85, '#4a5666');
  robeGrad.addColorStop(1, 'rgba(22, 30, 42, 0.92)');

  g.fillStyle = robeGrad;
  g.beginPath();
  g.moveTo(66, 42);
  // Bahu kiri terangkat aneh
  g.lineTo(46, isHunt ? 52 : 60);
  g.lineTo(40, 118);
  // Tangan kurus panjang menjuntai
  g.lineTo(isHunt ? 24 : 30, isHunt ? 152 : 174);
  g.lineTo(37, isHunt ? 156 : 180);
  g.lineTo(44, 122);
  g.lineTo(34, 228);
  // Ujung kain compang-camping
  g.lineTo(54, 218);
  g.lineTo(72, 232);
  g.lineTo(88, 216);
  g.lineTo(108, 230);
  g.lineTo(116, 122);
  // Lengan kanan
  g.lineTo(isHunt ? 136 : 130, isHunt ? 152 : 176);
  g.lineTo(isHunt ? 143 : 136, isHunt ? 156 : 180);
  g.lineTo(116, 60);
  g.lineTo(94, 42);
  g.closePath();
  g.fill();

  // Lipatan bayangan vertikal pada kain agar terasa tua dan menyeramkan
  g.strokeStyle = 'rgba(16, 22, 32, 0.52)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(72, 58);
  g.lineTo(66, 210);
  g.moveTo(80, 62);
  g.lineTo(82, 216);
  g.moveTo(89, 58);
  g.lineTo(96, 208);
  g.stroke();

  // Leher panjang pucat menunduk sedikit
  g.fillStyle = '#c4c7be';
  g.fillRect(74, 26, 12, 22);

  // Kepala pucat sedikit miring, separuh tertutup bayangan kain
  g.save();
  g.translate(80, 22);
  g.rotate(isHunt ? 0.09 : -0.14);
  const headGrad = g.createLinearGradient(-16, -14, 16, 16);
  headGrad.addColorStop(0, '#e6e7df');
  headGrad.addColorStop(0.6, '#b5bab7');
  headGrad.addColorStop(1, '#57626f');
  g.fillStyle = headGrad;
  g.beginPath();
  g.ellipse(0, 0, 15, 18, 0, 0, Math.PI * 2);
  g.fill();

  // Bayangan rambut/kain menutupi separuh atas wajah
  g.fillStyle = 'rgba(16, 22, 32, 0.72)';
  g.beginPath();
  g.ellipse(-2, -9, 17, 10, -0.2, 0, Math.PI * 2);
  g.fill();

  // Sepasang mata merah redup samar (mengganggu tanpa gore)
  g.fillStyle = isStun ? '#ffe194' : '#e82828';
  g.fillRect(-7, 2, 4, 2.5);
  g.fillRect(3, 2, 4, 2.5);

  // Mulut gelap samar nyaris tak terlihat
  g.fillStyle = '#1b2029';
  g.fillRect(-3, 10, 6, 2.5);
  g.restore();

  return c;
}

function drawFuseSprite(t) {
  const c = makeCanvas(96, 128);
  const g = c.getContext('2d');
  const pulse = 0.72 + 0.28 * Math.sin(t * 5.2);

  // Pendar hangat tipis agar sekring tembaga terbaca di ujung lorong
  const halo = g.createRadialGradient(48, 64, 6, 48, 64, 42);
  halo.addColorStop(0, `rgba(245, 196, 86, ${0.42 * pulse})`);
  halo.addColorStop(1, 'rgba(245, 196, 86, 0)');
  g.fillStyle = halo;
  g.fillRect(4, 12, 88, 102);

  // Kotak sekring kuningan
  g.fillStyle = '#242c36';
  g.fillRect(26, 34, 44, 60);
  g.strokeStyle = '#f4c256';
  g.lineWidth = 3;
  g.strokeRect(26, 34, 44, 60);

  // Tabung sekring tembaga di dalamnya
  g.fillStyle = '#f6cf6f';
  g.fillRect(42, 44, 12, 40);
  g.fillStyle = '#c88532';
  g.fillRect(38, 40, 20, 8);
  g.fillRect(38, 80, 20, 8);

  return c;
}

function drawGeneratorSprite(activated, fusesInstalled, t) {
  const c = makeCanvas(168, 176);
  const g = c.getContext('2d');

  // Bayangan lantai mesin
  g.fillStyle = 'rgba(4, 7, 11, 0.72)';
  g.fillRect(14, 146, 140, 18);

  // Rangka besi dudukan genset
  g.fillStyle = '#1d2633';
  g.fillRect(18, 132, 132, 22);
  g.fillStyle = '#334154';
  g.fillRect(22, 136, 14, 16);
  g.fillRect(132, 136, 14, 16);

  // Bodi utama genset baja tua
  const bodyGrad = g.createLinearGradient(26, 40, 142, 134);
  bodyGrad.addColorStop(0, '#435266');
  bodyGrad.addColorStop(0.55, '#263140');
  bodyGrad.addColorStop(1, '#161e29');
  g.fillStyle = bodyGrad;
  g.fillRect(28, 54, 112, 80);

  // Tangki bahan bakar atas
  g.fillStyle = '#543535';
  g.fillRect(34, 38, 100, 18);
  g.fillStyle = '#2b303a';
  g.fillRect(76, 32, 18, 8);

  // Panel kontrol + 5 slot sekring di sisi depan
  g.fillStyle = '#131a24';
  g.fillRect(42, 68, 84, 42);
  g.strokeStyle = '#5f738c';
  g.lineWidth = 2;
  g.strokeRect(42, 68, 84, 42);

  for (let i = 0; i < 5; i++) {
    const filled = i < fusesInstalled;
    g.fillStyle = filled ? '#f4c256' : '#2b3647';
    g.fillRect(48 + i * 15, 76, 10, 22);
    g.fillStyle = filled ? '#fff2be' : '#5a2126';
    g.fillRect(49 + i * 15, 71, 8, 3);
  }

  // Lampu status genset (merah berkedip = mati, hijau terang = menyala)
  const ledPulse = activated ? 0.85 + 0.15 * Math.sin(t * 14) : 0.35 + 0.65 * Math.sin(t * 4.5) ** 2;
  g.fillStyle = activated ? `rgba(90, 224, 145, ${ledPulse})` : `rgba(232, 44, 44, ${ledPulse})`;
  g.beginPath();
  g.arc(84, 118, 6, 0, Math.PI * 2);
  g.fill();

  return c;
}

function drawBatterySprite(t) {
  const c = makeCanvas(80, 96);
  const g = c.getContext('2d');
  const pulse = 0.7 + 0.3 * Math.sin(t * 4.5);
  const halo = g.createRadialGradient(40, 48, 4, 40, 48, 34);
  halo.addColorStop(0, `rgba(130, 198, 255, ${0.32 * pulse})`);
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
  // Ikon petir baterai
  g.fillStyle = '#f4c256';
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
  halo.addColorStop(0, `rgba(92, 214, 150, ${0.32 * pulse})`);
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

function drawPropSprite(kind) {
  const c = makeCanvas(112, 144);
  const g = c.getContext('2d');
  // Bayangan lantai lembut di bawah perabot
  g.fillStyle = 'rgba(4, 6, 10, 0.65)';
  g.fillRect(10, 126, 92, 14);

  if (kind === 'desk') {
    // Meja kayu balai desa dengan tumpukan berkas & lilin/lampu padam
    g.fillStyle = '#543c2b';
    g.fillRect(16, 68, 80, 14);
    g.fillStyle = '#3b291d';
    g.fillRect(20, 82, 10, 48);
    g.fillRect(82, 82, 10, 48);
    g.fillRect(46, 82, 20, 28);
    // Tumpukan berkas pucat
    g.fillStyle = '#b7b3a2';
    g.fillRect(24, 60, 24, 8);
    g.fillStyle = '#928e7f';
    g.fillRect(28, 54, 20, 6);
  } else if (kind === 'chair') {
    // Kursi lipat kayu yang sedikit miring/terbengkalai
    g.fillStyle = '#4f3a2c';
    g.fillRect(32, 42, 48, 34);
    g.fillStyle = '#38281d';
    g.fillRect(36, 76, 40, 10);
    g.fillRect(34, 86, 7, 44);
    g.fillRect(69, 86, 7, 44);
  } else if (kind === 'archive') {
    // Lemari arsip tinggi penuh map kusam
    g.fillStyle = '#3b4859';
    g.fillRect(18, 16, 76, 116);
    g.strokeStyle = '#1d2531';
    g.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      const y = 22 + r * 27;
      g.strokeRect(24, y, 64, 22);
      g.fillStyle = '#9b967e';
      g.fillRect(30, y + 6, 22, 11);
      g.fillStyle = '#7e6b58';
      g.fillRect(56, y + 4, 26, 13);
      g.fillStyle = '#c8b98e';
      g.fillRect(48, y + 10, 14, 3);
    }
  } else if (kind === 'clock') {
    // Jam dinding balai berhenti di 03:17
    g.fillStyle = '#232c38';
    g.fillRect(30, 20, 52, 62);
    g.fillStyle = '#cfd4d8';
    g.beginPath();
    g.arc(56, 50, 19, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#181e27';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(56, 50);
    g.lineTo(46, 54);
    g.moveTo(56, 50);
    g.lineTo(65, 60);
    g.stroke();
  } else if (kind === 'crates') {
    // Peti kayu gudang & kabel genset
    g.fillStyle = '#5a4532';
    g.fillRect(16, 74, 46, 54);
    g.fillRect(56, 84, 42, 44);
    g.strokeStyle = '#2d2219';
    g.lineWidth = 2.5;
    g.strokeRect(16, 74, 46, 54);
    g.strokeRect(56, 84, 42, 44);
    g.beginPath();
    g.moveTo(16, 74);
    g.lineTo(62, 128);
    g.moveTo(62, 74);
    g.lineTo(16, 128);
    g.stroke();
  } else {
    // Bangku panjang kayu pos ronda
    g.fillStyle = '#523c2b';
    g.fillRect(14, 84, 84, 14);
    g.fillRect(14, 62, 84, 12);
    g.fillStyle = '#342519';
    g.fillRect(20, 98, 8, 30);
    g.fillRect(84, 98, 8, 30);
    g.fillRect(20, 74, 6, 12);
    g.fillRect(86, 74, 6, 12);
  }
  return c;
}

function drawOpenGateSprite() {
  const c = makeCanvas(256, 224);
  const g = c.getContext('2d');

  // Dua tiang beton & kusen besi gerbang balai di kiri dan kanan
  g.fillStyle = '#243244';
  g.fillRect(0, 8, 34, 214);
  g.fillRect(222, 8, 34, 214);
  g.fillStyle = '#344860';
  g.fillRect(28, 16, 12, 206);
  g.fillRect(216, 16, 12, 206);
  // Ambang atas gerbang lengkung balai
  g.fillStyle = '#26364a';
  g.fillRect(26, 6, 204, 24);
  g.fillStyle = '#3c5470';
  g.fillRect(34, 28, 188, 6);

  // Daun pintu besi berjeruji terbuka ke luar di sisi kiri
  g.strokeStyle = '#182432';
  g.lineWidth = 4;
  g.strokeRect(32, 36, 56, 186);
  for (let x = 42; x <= 82; x += 10) {
    g.beginPath();
    g.moveTo(x, 36);
    g.lineTo(x, 222);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(32, 92);
  g.lineTo(88, 92);
  g.moveTo(32, 166);
  g.lineTo(88, 166);
  g.stroke();

  // Daun pintu besi berjeruji terbuka ke luar di sisi kanan
  g.strokeRect(168, 36, 56, 186);
  for (let x = 178; x <= 218; x += 10) {
    g.beginPath();
    g.moveTo(x, 36);
    g.lineTo(x, 222);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(168, 92);
  g.lineTo(224, 92);
  g.moveTo(168, 166);
  g.lineTo(224, 166);
  g.stroke();

  // Lampu indikator hijau kecil pada tiang kanan (gerbang tidak terkunci)
  g.fillStyle = '#62e09c';
  g.fillRect(228, 86, 8, 8);

  return c;
}

export function createSpriteBank() {
  const props = {};
  for (const kind of ['desk', 'chair', 'archive', 'clock', 'crates', 'bench']) {
    props[kind] = drawPropSprite(kind);
  }
  return {
    openGate: drawOpenGateSprite(),
    penunggu: {
      STALK: drawPenungguSprite('STALK'),
      HUNT: drawPenungguSprite('HUNT'),
      STUNNED: drawPenungguSprite('STUNNED'),
    },
    props,
    getDynamicSprites(t, gensetOn, fusesInstalled) {
      return {
        fuse: drawFuseSprite(t),
        generator: drawGeneratorSprite(gensetOn, fusesInstalled, t),
        battery: drawBatterySprite(t),
        tonic: drawTonicSprite(t),
      };
    },
  };
}
