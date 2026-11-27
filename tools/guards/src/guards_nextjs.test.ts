/**
 * G38, G39, G41 tests -- the Next.js guards.
 *
 * Context:
 *   ADR-0020 moved all 6 sites to Next.js App Router. Under RSC a
 *   module without a client directive is a Server Component, so a module
 *   that uses hooks or browser APIs must declare one -- and a module a
 *   server component has to CALL must not.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { g38, g39, g41 } from './guards_nextjs';

/**
 * Build a temporary root holding every entry file G38 inspects.
 *
 * @param marked - whether the entry files carry the client directive
 * @returns the temporary root directory
 */
function makeRoot(marked: boolean): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-ui-'));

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

  // ⚠️ **The root entry must NOT be a client module** -- the theme
  //   ⚠️ **helpers re-exported from it have to stay server-callable.**
  const rootBody = 'export const x = 1;\n';
  const layerBody = marked ? "'use client';\n\nexport const x = 1;\n" : 'export const x = 1;\n';

  for (const rel of entries) {
    const full = join(root, rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, rel.endsWith('src/index.ts') ? rootBody : layerBody, 'utf8');
  }

  return root;
}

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

/**
 * Build a temporary root with a theme entry and its modules.
 *
 * @param modules - module name to content
 * @param entry - the entry file content
 * @returns the temporary root directory
 */
function makeThemeRoot(modules: Record<string, string>, entry: string): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-g41-'));

  const dir = join(root, 'packages/ui/src/theme');
  mkdirSync(dir, { recursive: true });

  for (const [name, content] of Object.entries(modules)) {
    writeFileSync(join(dir, `${name}.ts`), content, 'utf8');
  }

  writeFileSync(join(dir, 'index.ts'), entry, 'utf8');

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
    expect(g38.run(root)).toHaveLength(12);
  });

  it('flags a root entry that gained a client directive', () => {
    const root = makeRoot(true);

    // ⚠️ **The root must stay server-callable.**
    writeFileSync(
      join(root, 'packages/ui/src/index.ts'),
      "'use client';\n\nexport const x = 1;\n",
      'utf8',
    );

    const violations = g38.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('src/index.ts');
    expect(violations[0]).toContain('cannot call them');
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
    const target = join(root, 'packages/ui/src/react/atomic/index.tsx');
    writeFileSync(target, '"use client";\n\nexport const x = 1;\n', 'utf8');
    expect(g38.run(root)).toEqual([]);
  });
});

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

describe('G41 -- server-safe theme entry check', () => {
  it('passes when the entry only pulls server-safe modules', () => {
    const root = makeThemeRoot(
      {
        'theme-builder': 'export function buildAntdTheme() { return {}; }\n',
        brand: 'export const DEFAULT_BRAND = {};\n',
      },
      "export { buildAntdTheme } from './theme-builder';\n" +
        "export { DEFAULT_BRAND } from './brand';\n",
    );
    expect(g41.run(root)).toEqual([]);
  });

  it('fails when a re-exported module has a client directive', () => {
    const root = makeThemeRoot(
      { 'theme-builder': "'use client';\n\nexport function buildAntdTheme() {}\n" },
      "export { buildAntdTheme } from './theme-builder';\n",
    );
    const violations = g41.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('client directive');
  });

  it('fails when a re-exported module uses React hooks', () => {
    const root = makeThemeRoot(
      { 'theme-builder': 'export function f() {\n  const [x] = useState(0);\n  return x;\n}\n' },
      "export { f } from './theme-builder';\n",
    );
    const violations = g41.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('useState');
  });

  it('fails when the entry itself has a client directive', () => {
    const root = makeThemeRoot({ brand: 'export const A = 1;\n' }, "'use client';\n");
    const violations = g41.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('client directive');
  });

  it('reports a missing entry file', () => {
    const root = mkdtempSync(join(tmpdir(), 'guards-g41-'));
    const violations = g41.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('file missing');
  });
});
