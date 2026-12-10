// FORGEFIRE — Volcano Forge Pinball. Hand-in program (Node 22, standard library only).
//
// The playable table is game/: plain static files that load offline in desktop Chrome.
// This program copies game/ and screenshots/ beside it into /output (MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json with the vendored make.fun library.
//
//   node serve.ts                 # play the table at http://127.0.0.1:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, kept here so a local run refuses exactly what the gate would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(root, part), join(output, part), { recursive: true });
}

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  const bytes = Buffer.byteLength(dossier);
  const chars = dossier.length;
  console.log(`dossier.json: ${chars} chars, ${bytes} bytes (cap ${caps.text_max_bytes})`);
  console.log(`output: ${output}`);
  for (const name of ['game', 'screenshots']) {
    const path = join(output, name);
    if (existsSync(path)) console.log(`  ${name}: ${statSync(path).isDirectory() ? 'directory' : 'file'}`);
  }
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: no dossier.json written: ${error.message}`);
  process.exitCode = 1;
}
