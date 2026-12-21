// Renderer utama: menggabungkan buffer raycast 640x360 ke kanvas 1280x720,
// partikel debu malam, vignette ancaman, kilat lampu merah darurat, kilat strobe [Q], dan HUD taktis.
import { drawHud } from './hud.js';
import { renderWorld, VIEW_H, VIEW_W } from './raycaster.js';

export function createRenderer(canvas, sprites) {
  const ctx = canvas.getContext('2d');
  const offscreen = document.createElement('canvas');
  offscreen.width = VIEW_W;
  offscreen.height = VIEW_H;
  const offCtx = offscreen.getContext('2d');

  const motes = Array.from({ length: 32 }, (_, i) => ({
    x: (i * 97) % VIEW_W,
    y: (i * 61) % VIEW_H,
    speed: 6 + (i % 5) * 3,
    phase: i * 0.9,
  }));

  return {
    render(state) {
      const { sanity, flashlight, threatInfo, elapsed, mode, lightLevels } = state;

      renderWorld(offCtx, state, sprites);

      const { width, height } = canvas;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(offscreen, 0, 0, width, height);

      const scaleX = width / VIEW_W;
      const scaleY = height / VIEW_H;
      const lit = flashlight.getIntensity();
      if (lit > 0.08) {
        ctx.fillStyle = `rgba(250, 228, 170, ${0.30 * Math.min(1, lit)})`;
        for (const m of motes) {
          const mx = (((m.x + Math.sin(elapsed * 0.6 + m.phase) * 22 - state.player.x * 10) % VIEW_W) + VIEW_W) % VIEW_W;
          const my = (m.y + elapsed * m.speed) % VIEW_H;
          const dx = (mx - VIEW_W * 0.5) / (VIEW_W * 0.34);
          const dy = (my - VIEW_H * 0.5) / (VIEW_H * 0.34);
          if (dx * dx + dy * dy < 1) {
            ctx.fillRect(mx * scaleX, my * scaleY, 2.5, 2.5);
          }
        }
      }

      const edgeDanger = Math.max(
        sanity.stareWarning ? 0.65 : 0,
        Math.max(0, 1 - sanity.value / 55),
        threatInfo ? Math.max(0, 1 - threatInfo.penungguDistance / 5.5) * 0.52 : 0,
        threatInfo ? Math.max(0, 1 - threatInfo.bayangDistance / 4.8) * 0.48 : 0,
      );

      const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.25, width * 0.5, height * 0.5, width * 0.62);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.72, `rgba(5, 9, 15, ${0.26 + (1 - sanity.value / 100) * 0.16})`);
      vig.addColorStop(1, edgeDanger > 0.2 ? `rgba(48, 8, 12, ${0.65 + edgeDanger * 0.24})` : 'rgba(4, 7, 12, 0.76)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      const maxRed = Math.max(...lightLevels, 0);
      if (maxRed > 0.2 && !state.level.exitGate.open) {
        const redEdge = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.34, width * 0.5, height * 0.5, width * 0.65);
        redEdge.addColorStop(0, 'rgba(220, 30, 30, 0)');
        redEdge.addColorStop(1, `rgba(220, 30, 30, ${maxRed * 0.11})`);
        ctx.fillStyle = redEdge;
        ctx.fillRect(0, 0, width, height);
      }

      if (flashlight.burstTimer > 0) {
        ctx.fillStyle = `rgba(255, 248, 224, ${Math.min(0.55, flashlight.burstTimer * 1.15)})`;
        ctx.fillRect(0, 0, width, height);
      }

      if (mode === 'playing') {
        drawHud(ctx, state);
      }
    },
  };
}
