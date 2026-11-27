// StatVerania entry program for the make.fun national-statistics bounty.
//
// What it does: /output receives a copy of app/ (the site itself) and of
// screenshots/ (real browser renders), then dossier.json is written with the
// vendored make.fun library's buildDossier. The vendor file must stay exactly
// as the kit shipped it — the scorer rebuilds the dossier with its own copy and
// compares the two byte for byte.
//
// Outside the grader, point MAKEFUN_OUTPUT_DIR at a directory instead:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site during development with `node serve.ts` (app/ on :8080).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(repoRoot, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Gate limits, mirroring the scorer's reference/gate.json: 4 screenshots of at
// most 256 KiB each, app/ under 993 entries and 16 MiB, dossier text under 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
