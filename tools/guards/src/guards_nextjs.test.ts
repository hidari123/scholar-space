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

import { g38, g39, g41, g42, g43, g44 } from './guards_nextjs';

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

/**
 * Build a temporary root with a theme file and optional sources.
 *
 * @param theme - the theme file content
 * @param sources - extra source files, path relative to packages/ui/src
 * @returns the temporary root directory
 */
function makeNsRoot(theme: string, sources: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-g42-'));

  const themeDir = join(root, 'packages/ui/src/styles');
  mkdirSync(themeDir, { recursive: true });
  writeFileSync(join(themeDir, 'theme.css'), theme, 'utf8');

  for (const [rel, content] of Object.entries(sources)) {
    const full = join(root, 'packages/ui/src', rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }

  return root;
}

describe('G42 -- Tailwind namespace check', () => {
  it('passes when the theme uses the --space-* namespace', () => {
    const root = makeNsRoot(
      ':root {\n  --space-sm: 0.5rem;\n  --space-5xl: 4rem;\n  --spacing: 0.25rem;\n}\n',
    );
    expect(g42.run(root)).toEqual([]);
  });

  it('fails when the theme defines a --spacing-* token', () => {
    const root = makeNsRoot(':root {\n  --spacing-5xl: 4rem;\n}\n');
    const violations = g42.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('--spacing-5xl');
    expect(violations[0]).toContain('--space-*');
  });

  it('allows the other Tailwind namespaces', () => {
    const root = makeNsRoot(
      ':root {\n' +
        '  --color-primary: #611f6a;\n' +
        '  --radius-card: 0.75rem;\n' +
        '  --shadow-lift: 0 8px 24px rgb(0 0 0 / 0.08);\n' +
        '  --font-sans: "Noto Sans SC";\n' +
        '}\n',
    );
    expect(g42.run(root)).toEqual([]);
  });

  it('reports a missing theme file', () => {
    const root = mkdtempSync(join(tmpdir(), 'guards-g42-'));
    const violations = g42.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('file missing');
  });
});

describe('G43 -- spacing reference check', () => {
  it('passes when the source uses var(--space-*)', () => {
    const root = makeNsRoot(':root {\n}\n', {
      'styles/controls.css': '.x {\n  padding: var(--space-sm);\n}\n',
    });
    expect(g43.run(root)).toEqual([]);
  });

  it('fails when the source references var(--spacing-*)', () => {
    const root = makeNsRoot(':root {\n}\n', {
      'styles/controls.css': '.x {\n  padding: var(--spacing-sm);\n}\n',
    });
    const violations = g43.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('var(--spacing-sm)');
    expect(violations[0]).toContain('var(--space-*)');
  });

  it('checks TypeScript sources too', () => {
    const root = makeNsRoot(':root {\n}\n', {
      'react/control/index.tsx': "export const x = { padding: 'var(--spacing-md)' };\n",
    });
    const violations = g43.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('var(--spacing-md)');
  });

  it('passes when there is no source directory at all', () => {
    const root = mkdtempSync(join(tmpdir(), 'guards-g42-'));
    expect(g43.run(root)).toEqual([]);
  });
});

/**
 * Build a temporary root holding a minimal Next.js site.
 *
 * @param overrides - files to write differently from the defaults
 * @returns the temporary root directory
 */
function makeNextSiteRoot(overrides: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-next-'));

  const defaults: Record<string, string> = {
    'apps/web/package.json': JSON.stringify({
      scripts: { dev: 'next dev --webpack', build: 'next build --webpack' },
    }),
    'apps/web/app/globals.css': [
      "@import '@scholarspace/ui/styles.css';",
      "@import 'tailwindcss';",
    ].join('\n'),
    'apps/web/.postcssrc.json': JSON.stringify({
      plugins: { '@tailwindcss/postcss': {} },
    }),
    'apps/web/app/providers.tsx':
      '<Provider namespaces={{ app: APP_MESSAGES }}>{children}</Provider>\n',
    'apps/web/src/data/queries.ts': 'const url = process.env.NEXT_PUBLIC_API_BASE_URL;\n',
  };

  const files = { ...defaults, ...overrides };

  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }

  return root;
}

describe('G44 -- Next.js site conventions check', () => {
  it('passes when a site follows every convention', () => {
    const root = makeNextSiteRoot();
    expect(g44.run(root)).toEqual([]);
  });

  it('flags a site that builds with Turbopack', () => {
    const root = makeNextSiteRoot({
      'apps/web/package.json': JSON.stringify({
        scripts: { dev: 'next dev', build: 'next build' },
      }),
    });

    const violations = g44.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('webpack');
  });

  it('flags a site that reads import.meta.env', () => {
    const root = makeNextSiteRoot({
      'apps/web/src/data/queries.ts': 'const url = import.meta.env.VITE_API_URL;\n',
    });

    const violations = g44.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('process.env');
  });

  it('flags a site that imports the compiled stylesheet', () => {
    const root = makeNextSiteRoot({
      'apps/web/app/globals.css': ["@import '@scholarspace/ui/dist/styles.css';"].join('\n'),
    });

    const violations = g44.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('styles.css');
  });

  it('flags a site that imports the ui src path directly', () => {
    const root = makeNextSiteRoot({
      'apps/web/app/globals.css': [
        "@import '@scholarspace/ui/src/styles.css';",
        "@import 'tailwindcss';",
      ].join('\n'),
    });

    // ⚠️ **两条规则都会触发** ——
    //   · 它没 import styles.css
    //   · 它 import 了 src 路径
    const violations = g44.run(root);
    expect(violations).toHaveLength(2);
    expect(violations.some((v) => v.includes('exports map'))).toBe(true);
  });

  it('flags a site whose PostCSS config is missing the plugin', () => {
    const root = makeNextSiteRoot({
      'apps/web/.postcssrc.json': JSON.stringify({ plugins: {} }),
    });

    const violations = g44.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('postcss');
  });

  it('flags a site that passes an unwrapped i18n table', () => {
    const root = makeNextSiteRoot({
      'apps/web/app/providers.tsx': '<Provider namespaces={APP_MESSAGES}>{children}</Provider>\n',
    });

    const violations = g44.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('namespace');
  });

  it('ignores directories that are not Next.js sites', () => {
    const root = makeNextSiteRoot();
    mkdirSync(join(root, 'packages/ui'), { recursive: true });
    writeFileSync(join(root, 'packages/ui/package.json'), '{}', 'utf8');

    expect(g44.run(root)).toEqual([]);
  });

  it('accepts double quotes in the CSS import', () => {
    const root = makeNextSiteRoot({
      'apps/web/app/globals.css': [
        '@import "@scholarspace/ui/styles.css";',
        '@import "tailwindcss";',
      ].join('\n'),
    });

    expect(g44.run(root)).toEqual([]);
  });
});
