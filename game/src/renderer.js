// Renderer utama: menggabungkan dunia raycast 3D, pasca-proses atmosfer,
// partikel debu malam, efek panik/kilat, dan HUD ke kanvas 1280x720.
import { drawHud } from './hud.js';
import { renderWorld, VIEW_H, VIEW_W } from './raycaster.js';

export function createRenderer(canvas, sprites) {
  const ctx = canvas.getContext('2d');
  const offscreen = document.createElement('canvas');
  offscreen.width = VIEW_W;
  offscreen.height = VIEW_H;
  const offCtx = offscreen.getContext('2d');

  // Partikel debu/kabut halus di udara agar kerucut cahaya terasa hidup
  const motes = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 97) % VIEW_W),
    y: ((i * 61) % VIEW_H),
    speed: 6 + (i % 5) * 3,
    phase: i * 0.9,
  }));

  return {
    render(state) {
      const { sanity, flashlight, entityInfo, elapsed, mode, prompt, lightLevels } = state;

      // 1. Render dunia raycast pada buffer internal 640x360 (tajam + cepat)
      renderWorld(offCtx, state, sprites);

      // 2. Upscale ke kanvas utama 1280x720 dengan kualitas halus
      const { width, height } = canvas;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(offscreen, 0, 0, width, height);

      // 3. Debu malam melayang di kerucut senter
      const scaleX = width / VIEW_W;
      const scaleY = height / VIEW_H;
      const lit = flashlight.getIntensity();
      if (lit > 0.08) {
        ctx.fillStyle = `rgba(248, 224, 165, ${0.28 * Math.min(1, lit)})`;
        for (const m of motes) {
          const mx = ((m.x + Math.sin(elapsed * 0.6 + m.phase) * 22 - state.player.x * 10) % VIEW_W + VIEW_W) % VIEW_W;
          const my = ((m.y + elapsed * m.speed) % VIEW_H);
          const dx = (mx - VIEW_W * 0.5) / (VIEW_W * 0.34);
          const dy = (my - VIEW_H * 0.5) / (VIEW_H * 0.34);
          if (dx * dx + dy * dy < 1) {
            ctx.fillRect(mx * scaleX, my * scaleY, 2.5, 2.5);
          }
        }
      }

      // 4. Vignette sinematik & tepian merah kewarasan rendah / ancaman dekat
      const edgeDanger = Math.max(
        sanity.stareWarning ? 0.65 : 0,
        Math.max(0, 1 - sanity.value / 55),
        entityInfo ? Math.max(0, 1 - entityInfo.distance / 5.5) * 0.55 : 0,
      );

      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.26,
        width * 0.5,
        height * 0.5,
        width * 0.62,
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.72, `rgba(5, 9, 15, ${0.28 + (1 - sanity.value / 100) * 0.16})`);
      vig.addColorStop(1, edgeDanger > 0.2 ? `rgba(46, 8, 12, ${0.66 + edgeDanger * 0.24})` : 'rgba(4, 7, 12, 0.78)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // Kilatan merah lampu darurat di tepi layar secara sangat halus
      const maxRed = Math.max(...lightLevels, 0);
      if (maxRed > 0.2 && !state.level.exitGate.open) {
        const redEdge = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.34, width * 0.5, height * 0.5, width * 0.65);
        redEdge.addColorStop(0, 'rgba(220, 30, 30, 0)');
        redEdge.addColorStop(1, `rgba(220, 30, 30, ${maxRed * 0.11})`);
        ctx.fillStyle = redEdge;
        ctx.fillRect(0, 0, width, height);
      }

      // Kilat darurat senter (Q)
      if (flashlight.burstTimer > 0) {
        const alpha = Math.min(0.55, flashlight.burstTimer * 1.2);
        ctx.fillStyle = `rgba(255, 248, 224, ${alpha})`;
        ctx.fillRect(0, 0, width, height);
      }

      // HUD hanya digambar saat aktif bermain; layar kabur/mati dibuat bersih & sinematik
      if (mode === 'playing') {
        drawHud(ctx, state);
      }
    },
  };
}
