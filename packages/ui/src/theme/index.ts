/**
 * Server-safe theme entry point.
 *
 * ⚠️ **Why a separate entry** ——
 *   ⚠️ The package root barrel re-exports both client components and
 *   ⚠️ server-safe helpers. Under Next.js RSC a barrel that mixes the
 *   ⚠️ two becomes a client module, and then a server component cannot
 *   ⚠️ CALL the helpers:
 *   ⚠️   "Attempted to call buildAntdTheme() from the server but
 *   ⚠️    buildAntdTheme is on the client."
 *
 * ⚠️ **This entry exports ONLY server-safe helpers** ——
 *   ⚠️ no React hooks, no browser APIs, no AntD components.
 *
 * ⚠️ Everything re-exported here must stay free of 'use client'.
 */

export type { BrandConfig, UserPreferences } from './brand';
export { applyPreferences, brandFromSearchParams, DEFAULT_BRAND, mergeBrand } from './brand';
export type { ColorScheme } from './palettes';
export { COLOR_SCHEMES, DEFAULT_SCHEME_ID, getColorScheme, SCHEME_IDS } from './palettes';
export {
  buildAntdTheme,
  buildGlobalCssVars,
  resolveMode,
  schemeSurfaces,
  schemeToBrand,
} from './theme-builder';
export type { RadiusScale, ShadowScale, SpacingScale, VisualPreset, VisualTokens } from './visual';
export { applyVisualTokens, CONSERVATIVE_VISUAL, getVisualTokens, MODERN_VISUAL } from './visual';
