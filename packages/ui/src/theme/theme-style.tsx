/**
 * ThemeStyle -- SSR-safe injection of the global CSS variables.
 *
 * Why this exists
 *   The theme variables (--ant-color-*) are computed from the brand config
 *   and injected into a <style> element on <html>.
 *
 *   The old approach used useEffect, which only runs in the browser.
 *   Under Next.js App Router, the server-rendered HTML would have no
 *   variables at all, so the first paint showed unthemed colors
 *   (a flash of unstyled content).
 *
 *   This component renders the <style> element during render instead.
 *   On the server it lands in the HTML payload; in the browser React
 *   keeps it in sync with the props.
 *
 * How to use it
 *   Server layout:
 *
 *     import { ThemeStyle, buildGlobalCssVars, buildAntdTheme } from '@scholarspace/ui';
 *     const brand = ...;
 *     const css = buildGlobalCssVars(buildAntdTheme(brand, false), brand, false);
 *     return (
 *       <html>
 *         <head>
 *           <ThemeStyle css={css} />
 *         </head>
 *         ...
 *       </html>
 *     );
 *
 *   Client provider (for runtime theme switches):
 *
 *     <ScholarThemeProvider brand={brand}>...</ScholarThemeProvider>
 */

import type { CSSProperties } from 'react';

/** Props for ThemeStyle. */
export interface ThemeStyleProps {
  /** The CSS text produced by buildGlobalCssVars. */
  css: string;
  /**
   * Whether this is dark mode.
   *
   * Sets the color-scheme property so the browser paints
   * form controls and scrollbars in the right palette.
   */
  isDark?: boolean | undefined;
}

/**
 * Render the global theme variables.
 *
 * @param props component props
 * @returns a style element carrying the variables
 */
export function ThemeStyle({ css, isDark = false }: ThemeStyleProps) {
  // ⚠️ **⚠️ `suppressHydrationWarning` 是必须的** ——
  //   ⚠️ **The server renders with the resolved mode (brand.mode + system preference),
  //   ⚠️ **but the browser may resolve the system preference differently
  //   ⚠️ **before the client script runs.
  //   ⚠️ **Without this, React logs a hydration mismatch warning.**
  const style: CSSProperties = { colorScheme: isDark ? 'dark' : 'light' };

  // ⚠️ **Why children instead of dangerouslySetInnerHTML**
  //   React 18+ treats the children of a style element as plain text,
  //   so there is no need for the dangerous variant.
  //   It also keeps the Biome noDangerouslySetInnerHTML rule happy.
  return (
    <style data-scholarspace-theme="" style={style} suppressHydrationWarning>
      {css}
    </style>
  );
}
