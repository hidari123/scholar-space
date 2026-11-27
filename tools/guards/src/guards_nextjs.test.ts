/**
 * G38 tests -- the RSC boundary guard.
 *
 * Context:
 *   ADR-0020 moved all 6 sites to Next.js App Router.
 *   Next.js RSC treats any module without a client directive as a Server
 *   Component, then crashes at render time.
 *
 *   This guard checks that packages/ui entry files carry the directive,
 *   so a future refactor cannot silently break the RSC boundary.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { g38, g39 } from './guards_nextjs';

/**
 * Build a temporary root holding every entry file G38 inspects.
 *
 * @param marked - whether the entry files carry the client directive
 * @returns the temporary root directory
 */
function makeRoot(marked: boolean): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-g38-'));

  const entries = [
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

  const body = marked ? "'use client';\n\nexport const x = 1;\n" : 'export const x = 1;\n';

  for (const rel of entries) {
    const full = join(root, rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body, 'utf8');
  }

  return root;
}

describe('G38 -- RSC boundary check', () => {
  it('passes when every entry file declares use client', () => {
    const root = makeRoot(true);
    expect(g38.run(root)).toEqual([]);
  });

  it('fails when an entry file is missing the directive', () => {
    const root = makeRoot(true);

    // Strip the directive from one entry file.
    const target = join(root, 'packages/ui/src/react/display/index.tsx');
    writeFileSync(target, 'export const x = 1;\n', 'utf8');

    const violations = g38.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('react/display/index.tsx');
    expect(violations[0]).toContain('use client');
  });

  it('reports every missing entry, not just the first', () => {
    const root = makeRoot(false);
    expect(g38.run(root)).toHaveLength(13);
  });

  it('flags a deleted entry file', () => {
    const root = makeRoot(true);

    // Remove the package root entry entirely.
    rmSync(join(root, 'packages/ui/src/index.ts'));

    const violations = g38.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('file missing');
  });

  it('accepts the directive with double quotes', () => {
    const root = makeRoot(true);
    const target = join(root, 'packages/ui/src/index.ts');
    writeFileSync(target, '"use client";\n\nexport const x = 1;\n', 'utf8');
    expect(g38.run(root)).toEqual([]);
  });
});

/**
 * Build a temporary root with an optional Next site config.
 *
 * @param content - the config file content, or null to omit the file
 * @returns the temporary root directory
 */
function makeSiteRoot(content: string | null): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-g39-'));

  if (content !== null) {
    const full = join(root, 'apps/web/next.config.ts');
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }

  return root;
}

describe('G39 -- Next config baseline check', () => {
  it('passes when the site config derives from the baseline', () => {
    const root = makeSiteRoot(
      "import { createNextConfig } from '../../packages/conventions/nextjs/next.config.base';\n" +
        "export default createNextConfig({ siteId: 'scholarspace' });\n",
    );
    expect(g39.run(root)).toEqual([]);
  });

  it('fails when the site config does not use the baseline', () => {
    const root = makeSiteRoot('export default { reactStrictMode: true };\n');
    const violations = g39.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('apps/web/next.config.ts');
    expect(violations[0]).toContain('createNextConfig');
  });

  it('passes when the site does not exist yet', () => {
    const root = makeSiteRoot(null);
    expect(g39.run(root)).toEqual([]);
  });

  it('accepts a config that imports the baseline path directly', () => {
    const root = makeSiteRoot("import base from '../../packages/conventions/nextjs';\n");
    expect(g39.run(root)).toEqual([]);
  });
});
