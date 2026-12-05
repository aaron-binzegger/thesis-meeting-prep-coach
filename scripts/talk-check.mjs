#!/usr/bin/env node
/**
 * Final check of the talk (talk spec revision 2, stage 4).
 *
 *   npm run talk:check              # always-on checks, prints the DRAFT list count
 *   npm run talk:check -- --final   # fails while the peer test placeholder tag or any DRAFT
 *                                   # text is left, then runs the production build
 *
 * Runs src/talk/talk-final.test.tsx with Vitest (VITE_TALK_FINAL=1 with --final).
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const final = process.argv.includes('--final');

const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');
const test = spawnSync(process.execPath, [vitest, 'run', 'src/talk/talk-final.test.tsx'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, VITE_TALK_FINAL: final ? '1' : '0' },
});
if (test.status !== 0) {
  console.error(
    final
      ? '\nFinal check FAILED: see above (placeholder tag or DRAFT texts left).'
      : '\nTalk check failed.',
  );
  process.exit(test.status ?? 1);
}
if (!final) {
  console.log('\nTalk check passed (without --final: placeholders and DRAFT texts allowed).');
  process.exit(0);
}
const build = spawnSync('npm run build', { cwd: root, stdio: 'inherit', shell: true });
if (build.status !== 0) process.exit(build.status ?? 1);
console.log('\nFinal check passed: no placeholder, no DRAFT text, build OK.');
