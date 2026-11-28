// FridayFinds — Black Friday deal finder entry (Node 22, standard library only).
//
// What this program does: it hands the static site in. It copies this
// repository's app/ (the site: index.html, styles, scripts, deal data) and
// screenshots/ (real renders of the site) into the output directory, then
// writes output/dossier.json — the summary the judge reads (screenshots, the
// first load's files and bytes, and the source outline) — with the vendored
// make.fun library. vendor/makefun-frontend.ts is the kit's copy, unchanged:
// the scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function countEntries(dir: string): number {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    total += 1;
    if (statSync(p).isDirectory()) total += countEntries(p);
  }
  return total;
}

function handIn(): void {
  const appDir = join(repoRoot, 'app');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(appDir)) throw new Error('app/ is missing from the repository');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing from the repository');

  mkdirSync(outDir, { recursive: true });
  cpSync(appDir, join(outDir, 'app'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  const shotCount = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).length;
  const appEntries = countEntries(join(outDir, 'app'));
  console.log(`handed in app/ (${appEntries} entries) and ${shotCount} screenshots to ${outDir}`);

  // The scorer's caps, mirrored here so a bad hand-in fails loudly at build time
  // instead of silently at the gate: at most 4 screenshots, each at most 256 KiB;
  // at most 993 files and directories in app/, at most 16 MiB of app files.
  writeFileSync(
    join(outDir, 'dossier.json'),
    buildDossier(outDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      app_max_files: 993,
      app_max_bytes: 16777216,
    }),
  );
  console.log('wrote dossier.json');
}

handIn();
