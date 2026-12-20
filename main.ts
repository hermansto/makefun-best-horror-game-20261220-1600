// Entrypool grader make.fun untuk JAGA MALAM (Node 22 standard library only).
// Menyalin direktori statis game/ dan screenshots/ ke direktori keluaran (/output atau MAKEFUN_OUTPUT_DIR),
// lalu membangun dossier.json secara deterministik memakai buildDossier dari vendor/makefun-game.ts.
import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

// Salin seluruh berkas permainan statis tanpa symlink
const sourceGameDir = join(projectRoot, 'game');
if (existsSync(sourceGameDir)) {
  const srcIndex = join(sourceGameDir, 'index.html');
  if (existsSync(srcIndex) && statSync(srcIndex).size > INDEX_HTML_MAX_BYTES) {
    throw new Error(`game/index.html melebihi batas ${INDEX_HTML_MAX_BYTES} byte`);
  }
  cpSync(sourceGameDir, join(outputDir, 'game'), { recursive: true });
}

// Salin screenshot bukti render asli permainan (maksimum 4 gambar)
const sourceShotsDir = join(projectRoot, 'screenshots');
const targetShotsDir = join(outputDir, 'screenshots');
mkdirSync(targetShotsDir, { recursive: true });
if (existsSync(sourceShotsDir)) {
  cpSync(sourceShotsDir, targetShotsDir, { recursive: true });
}

// Batas resmi scorer untuk lencana permainan make.fun
const horrorGameCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

try {
  const dossierJson = buildDossier(outputDir, horrorGameCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierJson, 'utf8');
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`Gagal membangun dossier.json: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
