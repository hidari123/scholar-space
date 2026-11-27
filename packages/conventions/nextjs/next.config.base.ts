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

import type { NextConfig } from 'next';

/** Options a site may override. */
export interface NextConfigOptions {
  /** Site id, used for the build id and telemetry labels. */
  siteId: string;
  /** Backend API base URL, exposed as `NEXT_PUBLIC_API_BASE_URL`. */
  backendUrl?: string | undefined;
  /** Extra Next config merged last. */
  overrides?: Partial<NextConfig> | undefined;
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
export function createNextConfig(options: NextConfigOptions): NextConfig {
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
    //   AntD and our ui package are big; Next can tree-shake the
    //   barrel exports when this is on.
    experimental: {
      optimizePackageImports: ['antd', '@scholarspace/ui'],
    },

    ...overrides,
  };
}

/** The transpile list, exported so guards can verify sites match it. */
export const TRANSPILED_PACKAGES = TRANSPILE_PACKAGES;
