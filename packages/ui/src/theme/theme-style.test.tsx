/* *
 * ThemeStyle tests -- the SSR-safe theme variable injection.
 */

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ThemeStyle } from './theme-style';

describe('ThemeStyle', () => {
  it('renders the variables into the markup', () => {
    const html = renderToString(<ThemeStyle css={':root { --ant-color-primary: #6a57e0; }'} />);
    expect(html).toContain('--ant-color-primary');
    expect(html).toContain('data-scholarspace-theme');
  });

  it('sets the color scheme for dark mode', () => {
    const html = renderToString(<ThemeStyle css=":root{}" isDark />);
    expect(html).toContain('color-scheme:dark');
  });

  it('sets the color scheme for light mode', () => {
    const html = renderToString(<ThemeStyle css=":root{}" isDark={false} />);
    expect(html).toContain('color-scheme:light');
  });

  it('renders a plain style element with no extra wrapper', () => {
    // The output must be a bare <style> so a server layout can put it
    // straight into <head>. A wrapper div would break the cascade.
    const html = renderToString(<ThemeStyle css=":root{}" />);
    expect(html.startsWith('<style')).toBe(true);
    expect(html.endsWith('</style>')).toBe(true);
    expect(html).not.toContain('<div');
  });
});
