/**
 * G38, G39, G41 -- the Next.js guards.
 *
 * G38 -- RSC boundary: packages/ui entry files must declare 'use client'.
 * G39 -- Next config baseline: site configs derive from the shared base.
 * G41 -- Server-safe theme entry: the theme helpers a server component
 *        calls must stay free of client directives and React hooks.
 *
 * Why these exist
 *   ADR-0020 moved all 6 sites to Next.js App Router. Under RSC a module
 *   without a client directive is a Server Component, so a module that
 *   uses hooks or browser APIs must declare one -- and a module that a
 *   server component has to CALL must not.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Guard } from './guards';

// ══════════════════════════════════════════════════════════
// ① G38 -- RSC 边界
// ══════════════════════════════════════════════════════════

/** Directive that marks a module as a Client Component. */
const CLIENT_DIRECTIVE = /^\s*(['"])use client\1\s*;?/m;

/**
 * Per-layer entry files that MUST carry the client directive.
 *
 * These export the components, and the components are client
 * components (AntD, motion, browser APIs).
 */
const CLIENT_ENTRY_FILES = [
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
 * The package root entry, which must NOT carry the client directive.
 *
 * ⚠️ **Why** ——
 *   ⚠️ The root re-exports the theme helpers (buildAntdTheme,
 *   ⚠️ buildGlobalCssVars), and a Next.js server layout has to CALL
 *   ⚠️ them to build the CSS text for the initial HTML.
 *   ⚠️ A root-level 'use client' turns every re-export into a client
 *   ⚠️ reference, and the call fails with:
 *   ⚠️   "Attempted to call buildAntdTheme() from the server but
 *   ⚠️    buildAntdTheme is on the client."
 *
 *   ⚠️ The boundary is per-module, not per-package: each component
 *   ⚠️ module keeps its own directive.
 */
const SERVER_ENTRY_FILES = ['packages/ui/src/index.ts'];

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

    for (const rel of CLIENT_ENTRY_FILES) {
      const abs = join(root, rel);

      if (!existsSync(abs)) {
        violations.push(`${rel}: file missing (entry removed?)`);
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

    // ⚠️ **The root entry must stay server-callable.**
    for (const rel of SERVER_ENTRY_FILES) {
      const abs = join(root, rel);

      if (!existsSync(abs)) {
        violations.push(`${rel}: file missing (entry removed?)`);
        continue;
      }

      const content = readFileSync(abs, 'utf8');

      if (CLIENT_DIRECTIVE.test(content)) {
        violations.push(
          relative(root, abs).replace(/\\/g, '/') +
            ": has a 'use client' directive -- the theme helpers re-exported " +
            'from the root become client references and a server component ' +
            'cannot call them',
        );
      }
    }

    return violations;
  },
};

// ══════════════════════════════════════════════════════════
// ② G39 -- Next 配置基线
// ══════════════════════════════════════════════════════════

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

// ══════════════════════════════════════════════════════════
// ③ G41 -- 服务端安全的主题入口
// ══════════════════════════════════════════════════════════

/** The server-safe entry file. */
const SERVER_ENTRY = 'packages/ui/src/theme/index.ts';

/** React hooks that make a module client-only. */
const HOOKS = [
  'useState',
  'useEffect',
  'useLayoutEffect',
  'useMemo',
  'useCallback',
  'useRef',
  'useContext',
  'useReducer',
  'useSyncExternalStore',
  'useId',
  'useTransition',
];

/**
 * Does this source have a client directive?
 *
 * Only a standalone line counts -- a mention inside a comment does not.
 *
 * @param source the file content
 * @returns true when the file declares itself a Client Component
 */
function hasClientDirective(source: string): boolean {
  return source
    .split('\n')
    .some((line) => line.trim() === "'use client';" || line.trim() === '"use client";');
}

/**
 * List the modules an entry file re-exports.
 *
 * The character class needs the hyphen: a plain word class does not
 * include it, so `./theme-builder` would not match and the module list
 * would always be empty -- the guard would check nothing.
 *
 * @param source the entry file content
 * @returns the module names
 */
function collectReExports(source: string): string[] {
  const names = new Set<string>();

  for (const match of source.matchAll(/from '\.\/([\w-]+)'/g)) {
    names.add(match[1] ?? '');
  }

  return [...names];
}

/**
 * Find a React hook used in the source.
 *
 * @param source the file content
 * @returns the hook name, or undefined
 */
function findHook(source: string): string | undefined {
  return HOOKS.find((hook) => source.includes(`${hook}(`) || source.includes(`${hook} (`));
}

/**
 * G41 -- check the server-safe theme entry only pulls server-safe modules.
 */
export const g41: Guard = {
  id: 'G41',
  name: 'Server-safe theme entry check',
  description:
    'packages/ui/src/theme/index.ts must only export modules without a ' +
    "'use client' directive and without React hooks, so a Next.js server " +
    'component can call them',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    const entryAbs = join(root, SERVER_ENTRY);

    if (!existsSync(entryAbs)) {
      violations.push(`${SERVER_ENTRY}: file missing (the server-safe entry was removed?)`);
      return violations;
    }

    const entryText = readFileSync(entryAbs, 'utf8');

    // The entry itself must not be a client module.
    if (hasClientDirective(entryText)) {
      violations.push(
        SERVER_ENTRY +
          ': has a client directive -- the whole entry would become a client ' +
          'module and the helpers could not be called from the server',
      );
    }

    // Every module it re-exports must be server-safe.
    const themeDir = join(root, 'packages/ui/src/theme');

    for (const mod of collectReExports(entryText)) {
      const modPath = join(themeDir, `${mod}.ts`);
      if (!existsSync(modPath)) continue;

      const modText = readFileSync(modPath, 'utf8');
      const rel = relative(root, modPath).replace(/\\/g, '/');

      // A client directive anywhere in the module disqualifies it.
      if (hasClientDirective(modText)) {
        violations.push(
          rel +
            ': has a client directive -- it cannot be re-exported from the ' +
            'server-safe theme entry',
        );
        continue;
      }

      // Hooks disqualify it too.
      const foundHook = findHook(modText);

      if (foundHook) {
        violations.push(
          rel +
            ': uses ' +
            foundHook +
            ' -- a module with React hooks is a Client Component and cannot ' +
            'be called from a server component',
        );
      }
    }

    return violations;
  },
};

/** The theme file that holds the design tokens. */
const THEME_FILE = 'packages/ui/src/styles/theme.css';

/**
 * Namespaces Tailwind v4 does NOT let you redefine.
 *
 * ⚠️ **Only `--spacing-*` belongs here** ——
 *   ⚠️ The other prefixes are namespaces Tailwind *invites* you to use:
 *   ⚠️   `--color-primary` -> gives you `bg-primary` / `text-primary`
 *   ⚠️   `--radius-card`   -> gives you `rounded-card`
 *   ⚠️   `--shadow-lift`   -> gives you `shadow-lift`
 *
 * ⚠️ **`--spacing-*` is different** ——
 *   ⚠️ Tailwind v4 uses it as the *width scale*:
 *   ⚠️   `.max-w-5xl { max-width: var(--spacing-5xl) }`
 *   ⚠️ and it defines `--spacing: 0.25rem` as the base multiplier.
 *   ⚠️ Defining `--spacing-5xl` therefore silently redefines what
 *   ⚠️ `max-w-5xl` means.
 *
 * ⚠️ Measured damage: the page rendered 80px wide with one character
 * ⚠️ per line, because `max-w-5xl` resolved to our 4rem spacing token.
 */
const RESERVED_PREFIXES = ['spacing'];

/**
 * G42 -- the @theme block must not occupy Tailwind's reserved namespaces.
 */
export const g42: Guard = {
  id: 'G42',
  name: 'Tailwind namespace check (theme tokens must not collide)',
  description:
    'The theme block must not define tokens under --spacing-* -- ' +
    'Tailwind v4 uses that namespace as the width scale, so a token ' +
    'there silently changes what .max-w-* means',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    const abs = join(root, THEME_FILE);

    if (!existsSync(abs)) {
      violations.push(`${THEME_FILE}: file missing (the theme file was removed?)`);
      return violations;
    }

    const content = readFileSync(abs, 'utf8');
    const rel = relative(root, abs).replace(/\\/g, '/');

    // ⚠️ **The base `--spacing` is Tailwind's own multiplier** -- it is fine.
    // ⚠️ **What is not fine is `--spacing-<name>`.**
    const pattern = /--([a-z0-9]+)-([a-z0-9-]+)\s*:/g;

    for (const match of content.matchAll(pattern)) {
      const namespace = match[1] ?? '';
      const name = match[2] ?? '';

      if (!RESERVED_PREFIXES.includes(namespace)) continue;

      // ⚠️ **The bare `--spacing` multiplier is Tailwind's own.**
      if (namespace === 'spacing' && name === '') continue;

      violations.push(
        rel +
          ': defines --' +
          namespace +
          '-' +
          name +
          ' -- Tailwind v4 uses --spacing-* as the width scale, so ' +
          '.max-w-' +
          name +
          ' would resolve to this token (use --space-* instead)',
      );
    }

    return violations;
  },
};

/**
 * The source-level spacing reference check.
 */
export const g43: Guard = {
  id: 'G43',
  name: 'Spacing reference check (source must use var(--space-*))',
  description:
    'Source files must reference var(--space-*) for the spacing scale, ' +
    'not var(--spacing-*) -- the latter is Tailwind width-scale territory',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    const srcDir = join(root, 'packages/ui/src');

    if (!existsSync(srcDir)) return violations;

    const files = collectFiles(srcDir);

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      const rel = relative(root, file).replace(/\\/g, '/');

      const pattern = /var\(--spacing-([a-z0-9-]+)\)/g;

      for (const match of content.matchAll(pattern)) {
        violations.push(
          rel +
            ': references var(--spacing-' +
            (match[1] ?? '') +
            ') -- use var(--space-*) for the spacing scale',
        );
      }
    }

    return violations;
  },
};

/**
 * Is this path a directory?
 *
 * @param path - the path to check
 * @returns true when it is a directory
 */
function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Collect every source file under a directory.
 *
 * @param dir - the directory to walk
 * @returns the file paths
 */
function collectFiles(dir: string): string[] {
  const out: string[] = [];

  const walk = (current: string) => {
    for (const entry of readDirSafe(current)) {
      if (entry === 'node_modules' || entry === 'dist') continue;
      const full = join(current, entry);
      if (isDirectory(full)) {
        walk(full);
      } else if (/\.(css|ts|tsx)$/.test(entry)) {
        out.push(full);
      }
    }
  };

  walk(dir);
  return out;
}

/**
 * List a directory, tolerating a missing one.
 *
 * @param dir - the directory to list
 * @returns the entry names
 */
function readDirSafe(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

/**
 * The sites that run Next.js.
 *
 * Each one is a separate repo that deploys on its own,
 * so each one has to satisfy the same set of rules.
 */
const NEXT_SITES = [
  'apps/web',
  'scholarspace-slides',
  'scholarspace-paper',
  'scholarspace-orchestra',
  'scholarspace-community',
  'scholarspace-identity',
];

/**
 * The rules every Next.js site must follow.
 *
 * Each rule names a measured failure -- not a style preference.
 */
interface NextSiteRule {
  /** What the rule checks. */
  id: string;
  /** The file the rule looks at (relative to the site root). */
  file: string;
  /** A pattern that must NOT appear. */
  forbidden?: RegExp | undefined;
  /** A pattern that MUST appear. */
  required?: RegExp | undefined;
  /** The message shown when it fails. */
  message: string;
}

const NEXT_SITE_RULES: NextSiteRule[] = [
  {
    id: 'webpack',
    file: 'package.json',
    forbidden: /"next (dev|build)"(?!\s+--webpack)/,
    message:
      'next dev / next build must pass --webpack -- ' +
      'Turbopack cannot resolve the next package in a pnpm hoisted layout',
  },
  {
    id: 'no-import-meta',
    file: 'src/data/queries.ts',
    forbidden: /import\.meta\.env/,
    message:
      'use process.env.NEXT_PUBLIC_* instead of import.meta.env -- ' +
      'import.meta is not a plain object in the Next server bundle',
  },
  {
    id: 'css-source-import',
    file: 'app/globals.css',
    required: /@import\s+['"]@scholarspace\/ui\/styles\.css['"]/,
    message:
      "app/globals.css must import '@scholarspace/ui/styles.css' -- " +
      'the compiled dist stylesheet has no Tailwind @import, so the ' +
      'app classes are never generated',
  },
  {
    id: 'css-no-src-path',
    file: 'app/globals.css',
    forbidden: /@import\s+['"]@scholarspace\/ui\/src\//,
    message:
      "use '@scholarspace/ui/styles.css', not the src path -- " +
      'the exports map has no ./src/* sub-path',
  },
  {
    id: 'postcss-json',
    file: '.postcssrc.json',
    required: /@tailwindcss\/postcss/,
    message:
      'the PostCSS config must be .postcssrc.json using ' +
      '@tailwindcss/postcss -- the .mjs form fails to resolve the ' +
      'plugin in a pnpm hoisted layout',
  },
  {
    id: 'namespaces-wrapped',
    file: 'app/providers.tsx',
    required: /namespaces=\{\{\s*\w+:/,
    message:
      'namespaces must be wrapped in a namespace key -- ' +
      'namespaces is Record<string, LocaleTable>, so passing a ' +
      'LocaleTable directly leaves the UI showing raw i18n keys',
  },
];

export const g44: Guard = {
  id: 'G44',
  name: 'Next.js site conventions check',
  description:
    'Next.js sites must follow the measured conventions: webpack, ' +
    'source CSS imports, process.env, wrapped i18n namespaces',
  severity: 'warn',
  scope: '.',
  run(root) {
    const violations: string[] = [];

    for (const site of NEXT_SITES) {
      const siteRoot = join(root, site);
      if (!existsSync(siteRoot)) continue;

      for (const rule of NEXT_SITE_RULES) {
        const message = checkRule(site, siteRoot, rule);
        if (message) violations.push(message);
      }
    }

    return violations;
  },
};

/**
 * Check one rule against one site.
 *
 * @param site - the site id (used in the message)
 * @param siteRoot - the absolute site directory
 * @param rule - the rule to apply
 * @returns the violation message, or null when the rule passes
 */
function checkRule(site: string, siteRoot: string, rule: NextSiteRule): string | null {
  const file = join(siteRoot, rule.file);
  if (!existsSync(file)) return null;

  const content = readFileSync(file, 'utf8');

  if (rule.forbidden && rule.forbidden.test(content)) {
    return `${site}/${rule.file}: ${rule.message}`;
  }

  if (rule.required && !rule.required.test(content)) {
    return `${site}/${rule.file}: ${rule.message}`;
  }

  return null;
}

/** Next.js-related guards. */
export const NEXTJS_GUARDS: Guard[] = [g38, g39, g41, g42, g43, g44];
