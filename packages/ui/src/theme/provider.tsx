/**
 * 主题 Provider —— 从品牌配置生成 AntD 主题。
 *
 * ⚠️ **核心思路** ——
 *    只设**种子令牌**（`colorPrimary` 等），
 *    AntD 自动派生全部状态色。
 *    自己写派生逻辑 = 永远配不全（hover / active / bg / border / text 十几个档）。
 *
 * ⚠️ **「好看」不只靠主色** ——
 *    实测下来页面「丑」的三个真原因（不是主色的问题）：
 *
 *    ① **页面底色是 transparent** ——
 *       `Layout.bodyBg: 'transparent'` 意味着页面继承浏览器默认白底，
 *       卡片也是白的 → **没有层次**，看着像没做完。
 *       正确做法：页面底色用 `colorBgLayout`（比容器色深一档）。
 *
 *    ② **边框写死 `#f0f0f0`** ——
 *       暗色模式下这行字是**亮白线**，非常刺眼。
 *       正确做法：用 `colorBorderSecondary` 令牌。
 *
 *    ③ **圆角太小 + 阴影太重** ——
 *       `borderRadius: 6` 在 1440px 宽屏上显得小气。
 *       卡片阴影 AntD 默认是 `0 6px 16px 0 rgba(0,0,0,0.08)`，偏重。
 *       正确做法：圆角 8~10 + 自定义轻阴影。
 *
 * ⚠️ **「清新」的三个可操作判据** ——
 *    ① 主色饱和度 55~72%（再高就艳，再低就灰）
 *    ② 主色明度 ≥ 45%（太暗会压抑）
 *    ③ 背景用 50/50 档而不是纯白（纯白 + 高饱和主色对比刺眼）
 */

import { ConfigProvider, type ThemeConfig } from 'antd';
import type { Locale } from 'antd/es/locale';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import type { LocaleDefinition } from '../i18n/locales';

import type { BrandConfig } from './brand';
import { buildAntdTheme, resolveMode } from './theme-builder';

export { applyPreferences, buildAntdTheme, resolveMode } from './theme-builder';

export interface ScholarThemeProviderProps {
  /** 品牌配置。 */
  brand: BrandConfig;
  /** AntD locale（用于组件自身文案）。 */
  antdLocale?: Locale | undefined;
  /** 书写方向。 */
  direction?: 'ltr' | 'rtl' | undefined;
  children: ReactNode;
}

/**
 * 主题 Provider。
 *
 * 用法：
 *   <ScholarThemeProvider brand={brand} antdLocale={locale} direction="ltr">
 *     <App />
 *   </ScholarThemeProvider>
 */
export function ScholarThemeProvider({
  brand,
  antdLocale,
  direction = 'ltr',
  children,
}: ScholarThemeProviderProps) {
  const systemPrefersDark = useSystemPrefersDark();
  const resolved = resolveMode(brand.mode, systemPrefersDark);
  const isDark = resolved === 'dark';

  const themeConfig = useMemo<ThemeConfig>(() => buildAntdTheme(brand, isDark), [brand, isDark]);

  // ⚠️ exactOptionalPropertyTypes: AntD 的 `locale?: Locale` 不接受显式 undefined
  //    → 条件展开，而不是 `locale={antdLocale}`
  const localeProps = antdLocale === undefined ? {} : { locale: antdLocale };

  return (
    <ConfigProvider theme={themeConfig} direction={direction} {...localeProps}>
      {children}
    </ConfigProvider>
  );
}

/**
 * 跟随系统的深色模式检测。
 */
export function useSystemPrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState(() => {
    // ⚠️ **SSR 保护** —— 没有 window 时不能访问 matchMedia
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (event: MediaQueryListEvent): void => setPrefersDark(event.matches);

    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, []);

  return prefersDark;
}

export type { LocaleDefinition };
