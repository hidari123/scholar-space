/**
 * G38 -- RSC boundary check.
 *
 * Why this guard exists:
 *   ADR-0020 decided that all 6 sites migrate to Next.js App Router.
 *   Next.js RSC treats any module without a client directive as a Server
 *   Component, then crashes at render time (useState / document / antd).
 *
 * Why only entry files:
 *   Entry files are the only public surface -- consumers import from
 *   the package root, never from deep paths.
 *   Any internal module re-exported from an entry inherits the client boundary.
 *   So "entry has the directive" means "the whole package is a client library".
 */

import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Guard } from './guards';

/** Directive that marks a module as a Client Component. */
const CLIENT_DIRECTIVE = /^\s*(['"])use client\1\s*;?/m;

/**
 * Entry files that must carry the client directive.
 *
 * - src/index.ts is the package root entry.
 * - each react layer folder has its own index.tsx entry.
 */
const ENTRY_FILES = [
  'packages/ui/src/index.ts',
  'packages/ui/src/react/atomic/index.tsx',
  'packages/ui/src/react/composite/index.tsx',
  'packages/ui/src/react/control/index.tsx',
  'packages/ui/src/react/display/index.tsx',
  'packages/ui/src/react/feedback/index.tsx',
  'packages/ui/src/react/input/index.tsx',
  'packages/ui/src/react/layout/index.tsx',
  'packages/ui/src/react/mobile/index.tsx',
  'packages/ui/src/react/navigation/index.tsx',
  'packages/ui/src/react/page/index.tsx',
  'packages/ui/src/react/primitives/index.tsx',
  'packages/ui/src/react/site/index.tsx',
];

/**
 * G38 -- check every entry file carries the client directive.
 */
export const g38: Guard = {
  id: 'G38',
  name: 'RSC boundary check (entry files must declare use client)',
  description:
    'Next.js RSC treats modules without a client directive as Server Components ' +
    'and fails at render time; packages/ui entry files must declare it',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    for (const rel of ENTRY_FILES) {
      const abs = join(root, rel);

      if (!existsSync(abs)) {
        violations.push(rel + ': file missing (entry removed?)');
        continue;
      }

      const content = readFileSync(abs, 'utf8');

      if (!CLIENT_DIRECTIVE.test(content)) {
        violations.push(
          relative(root, abs).replace(/\\/g, '/') +
            ": missing 'use client' directive -- Next.js will treat it as a " +
            'Server Component and fail at render time',
        );
      }
    }

    return violations;
  },
};

/**
 * Next site configs that must derive from the baseline.
 *
 * Each entry is the site config path relative to the main repo.
 * Sites that do not exist yet are skipped.
 */
const SITE_CONFIGS = ['apps/web/next.config.ts', 'apps/web/next.config.mjs'];

/**
 * The marker that proves a site derives from the shared baseline.
 */
const BASELINE_MARKERS = ['createNextConfig', 'conventions/nextjs'];

/**
 * G39 -- check every Next site config derives from the baseline.
 */
export const g39: Guard = {
  id: 'G39',
  name: 'Next config baseline check (sites must derive from the shared base)',
  description:
    'Next site configs must call createNextConfig from the shared baseline, ' +
    'otherwise settings like transpilePackages drift between sites',
  severity: 'warn',
  scope: '.',
  run(root) {
    const violations: string[] = [];

    for (const rel of SITE_CONFIGS) {
      const abs = join(root, rel);

      // Sites that do not exist yet are not a violation.
      if (!existsSync(abs)) continue;

      const content = readFileSync(abs, 'utf8');
      const found = BASELINE_MARKERS.some((marker) => content.includes(marker));

      if (!found) {
        violations.push(
          relative(root, abs).replace(/\\/g, '/') +
            ': does not derive from the shared Next config baseline -- ' +
            'use createNextConfig from packages/conventions/nextjs',
        );
      }
    }

    return violations;
  },
};

/** Next.js-related guards. */
export const NEXTJS_GUARDS: Guard[] = [g38, g39];
