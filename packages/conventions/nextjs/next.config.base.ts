/**
 * Next.js config baseline -- the single source of truth for all 6 sites.
 *
 * ADR-0020: all 6 sites migrate to Next.js App Router.
 * This file is the shared baseline; each site copies it and overrides
 * only what differs (site name, port, backend URL).
 *
 * Usage in a site:
 *
 * ```ts
 * import { createNextConfig } from '@scholarspace/conventions/nextjs';
 *
 * export default createNextConfig({
 *   siteId: 'scholarspace',
 *   backendUrl: 'http://127.0.0.1:8000',
 * });
 * ```
 */

/**
 * The Next config shape.
 *
 * ⚠️ **Why not `import type { NextConfig } from 'next'`** ——
 *   `packages/conventions` is a pure config directory with no
 *   dependencies. Importing from `next` here would make every
 *   consumer need `next` installed just to type check this file,
 *   including the Python-only repos.
 *
 *   The shape below is structurally compatible with NextConfig, and
 *   each site casts it when handing it to Next.
 */
export interface NextConfigShape {
  /** Packages to transpile from source. */
  transpilePackages?: string[] | undefined;
  /** Output mode for the production build. */
  output?: 'standalone' | 'export' | undefined;
  /** Strict mode. */
  reactStrictMode?: boolean | undefined;
  /** Whether to send the X-Powered-By header. */
  poweredByHeader?: boolean | undefined;
  /** Root for file tracing. */
  outputFileTracingRoot?: string | undefined;
  /** Environment variables exposed to the build. */
  env?: Record<string, string | undefined> | undefined;
  /** Image optimization config. */
  images?: {
    formats?: string[] | undefined;
    remotePatterns?: unknown[] | undefined;
    localPatterns?: unknown[] | undefined;
    minimumCacheTTL?: number | undefined;
    qualities?: number[] | undefined;
    dangerouslyAllowLocalIP?: boolean | undefined;
    maximumRedirects?: number | undefined;
  } | undefined;
  /** Experimental features. */
  experimental?: {
    optimizePackageImports?: string[] | undefined;
    [key: string]: unknown;
  } | undefined;
  /** Turbopack config. */
  turbopack?: Record<string, unknown> | undefined;
  /** Cache Components (PPR). */
  cacheComponents?: boolean | undefined;
  /** Anything else the site needs. */
  [key: string]: unknown;
}

/** Options a site may override. */
export interface NextConfigOptions {
  /** Site id, used for the build id and telemetry labels. */
  siteId: string;
  /** Backend API base URL, exposed as `NEXT_PUBLIC_API_BASE_URL`. */
  backendUrl?: string | undefined;
  /** Extra Next config merged last. */
  overrides?: Partial<NextConfigShape> | undefined;
}

/**
 * Packages that Next must transpile from source.
 *
 * Why not just use the published build?
 *   The published package is fine for consumers, but transpiling the
 *   workspace copy gives us source maps that point at the real TS source,
 *   which makes stack traces in production readable.
 *
 * ⚠️ The published npm package still works -- `transpilePackages`
 *   only affects how Next resolves the module inside this workspace.
 */
const TRANSPILE_PACKAGES = ['@scholarspace/ui'];

/**
 * Build the Next config for a site.
 *
 * @param options site-specific options
 * @returns a Next config object
 */
export function createNextConfig(options: NextConfigOptions): NextConfigShape {
  const { siteId, backendUrl, overrides } = options;

  return {
    // ⚠️ **⚠️ `transpilePackages` 必须有** ——
    //   Without it, Next treats @scholarspace/ui as an external package
    //   and skips the source transform, which breaks the 'use client'
    //   boundary and the Tailwind source scanning.
    transpilePackages: TRANSPILE_PACKAGES,

    // ⚠️ **⚠️ `output` 用 standalone** ——
    //   Smallest production image; Next traces only the files we import.
    output: 'standalone',

    // ⚠️ **Strict mode is the default in Next 13+** ——
    //   React strict mode double-invokes effects in dev to surface bugs.
    //   We keep it on deliberately.
    reactStrictMode: true,

    // ⚠️ **`poweredByHeader: false`** ——
    //   Do not advertise the framework to scanners.
    poweredByHeader: false,

    // ⚠️ **`outputFileTracingRoot`** ——
    //   Point at the repo root so monorepo file tracing works.
    //   Each site overrides this to its own repo root.
    outputFileTracingRoot: process.cwd(),

    env: {
      NEXT_PUBLIC_SITE_ID: siteId,
      ...(backendUrl ? { NEXT_PUBLIC_API_BASE_URL: backendUrl } : {}),
    },

    // ⚠️ **Image optimization config** ——
    //   The illustrations live in @scholarspace/ui and are served locally.
    images: {
      formats: ['image/avif', 'image/webp'],
      // ⚠️ **Local patterns** ——
        //   Illustrations are imported from the ui package assets folder.
        remotePatterns: [],
    },

    // ⚠️ **`experimental.optimizePackageImports`** ——
    //   AntD is big and its package layout is flat, so Next can
    //   tree-shake the barrel safely.
    //
    //   DO NOT add @scholarspace/ui here --
    //   optimizePackageImports rewrites barrel imports to point at
    //   files inside the package, bypassing the `exports` map.
    //   Our exports point at source (src/index.ts) so that every
    //   module keeps its own 'use client' boundary.
    //   Rewriting to dist/index.js flattens the module graph and
    //   the RSC boundary is lost -- Next then errors with
    //   "importing a module that depends on useState into a
    //   React Server Component module".
    experimental: {
      optimizePackageImports: ['antd'],
    },

    ...overrides,
  };
}

/** The transpile list, exported so guards can verify sites match it. */
export const TRANSPILED_PACKAGES = TRANSPILE_PACKAGES;
