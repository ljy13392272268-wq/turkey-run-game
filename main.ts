// main.ts — entrypoint. Copies the game and screenshots into the output
// directory and writes the dossier the make.fun checker reads.
import { cpSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = resolve(import.meta.dirname);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(from, to) {
  if (!existsSync(from)) throw new Error('missing source tree: ' + from);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

// Clear the output subdirs first: a stale screenshot from an earlier
// run (a renamed or deleted shot) would otherwise survive the copy
// and push the screenshot count over the cap of 4.
rmSync(join(outDir, 'game'), { recursive: true, force: true });
rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
copyTree(join(root, 'game'), join(outDir, 'game'));
copyTree(join(root, 'screenshots'), join(outDir, 'screenshots'));

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (too many or too big screenshots,
// too many or too big game files, or a game path over 1000 bytes).
const dossierBytes = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
console.log('turkey-run dossier written:', outDir, '| dossier', dossierBytes.length, 'bytes');
