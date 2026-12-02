/* *
 * 主题 Provider—— 从品牌配置生成 AntD 主题。
 *
 * **核心思路**——
 *    只设**种子令牌**（`colorPrimary` 等），
 *    AntD 自动派生全部状态色。
 *    自己写派生逻辑 = 永远配不全（hover / active / bg / border / text 十几个档）。
 *
 * **「好看」不只靠主色**——
 *    实测下来页面「丑」的三个真原因（不是主色的问题）：
 *
 *    ①**页面底色是 transparent**——
 *       `Layout.bodyBg: 'transparent'` 意味着页面继承浏览器默认白底，
 *       卡片也是白的 →**没有层次**，看着像没做完。
 *       正确做法：页面底色用 `colorBgLayout`（比容器色深一档）。
 *
 *    ②**边框写死 `#f0f0f0`**——
 *       暗色模式下这行字是**亮白线**，非常刺眼。
 *       正确做法：用 `colorBorderSecondary` 令牌。
 *
 *    ③**圆角太小 + 阴影太重**——
 *       `borderRadius: 6` 在 1440px 宽屏上显得小气。
 *       卡片阴影 AntD 默认是 `0 6px 16px 0 rgba(0,0,0,0.08)`，偏重。
 *       正确做法：圆角 8~10 + 自定义轻阴影。
 *
 * **「清新」的三个可操作判据**——
 *    ① 主色饱和度 55~72%（再高就艳，再低就灰）
 *    ② 主色明度 ≥ 45%（太暗会压抑）
 *    ③ 背景用 50/50 档而不是纯白（纯白 + 高饱和主色对比刺眼）
 */

/* *
 * **Why this file is a Client Component**——
 *    It uses `useState` / `useContext` / `useEffect` / `useMemo`.
 *
 * **Without the directive, a server component that imports this
 *    file fails under Next.js RSC:
 *      "You're importing a module that depends on `useState` into a
 *       React Server Component module."
 *
 * **The theme HELPERS are not affected**——
 *    `buildAntdTheme` and `buildGlobalCssVars` live in
 *    `theme/theme-builder.ts`, which has no directive, so a server
 *    layout can still CALL them.
 */
'use client';

import { ConfigProvider, type ThemeConfig } from 'antd';
import type { Locale } from 'antd/es/locale';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import type { LocaleDefinition } from '../i18n/locales';

import type { BrandConfig } from './brand';
import { type ColorSchemeId, DEFAULT_SCHEME_ID } from './palettes';
import { buildAntdTheme, buildGlobalCssVars, resolveMode } from './theme-builder';
import { ThemeStyle } from './theme-style';

export { applyPreferences, buildAntdTheme, resolveMode } from './theme-builder';
export type {
  RadiusScale,
  ShadowScale,
  SpacingScale,
  VisualPreset,
  VisualTokens,
} from './visual';
export {
  applyVisualTokens,
  CONSERVATIVE_VISUAL,
  getVisualTokens,
  MODERN_VISUAL,
} from './visual';

export interface ScholarThemeProviderProps {
  /** 品牌配置。*/
  brand: BrandConfig;
  /** AntD locale（用于组件自身文案）。*/
  antdLocale?: Locale | undefined;
  /** 书写方向。*/
  direction?: 'ltr' | 'rtl' | undefined;
  children: ReactNode;
}

/* *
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

  // **全局 CSS 变量**（挂到 `:root`）——
  // **为什么不能只用 AntD 的 `cssVar: true`**——
  //   实测 AntD 把变量挂在一个**很小的内部 div**上（95×36），
  // **不是 `documentElement`**——
  // **所以 Tailwind 的工具类在组件元素上取不到值**（全是 `rgba(0,0,0,0)`）。
  //
  // **我们自己解析 token 并注入 `:root`**——
  // **这样 Tailwind 在任何位置都能拿到变量**。
  const globalCssVars = useMemo(
    () => buildGlobalCssVars(themeConfig, brand, isDark),
    [themeConfig, brand, isDark],
  );

  // **变量挂载方式**——
  // **用 `<ThemeStyle>` 在 render 阶段输出 `<style>`，而不是 `useEffect` 手动插入**。
  //
  // **为什么必须这样**——
  // **`useEffect` 只在浏览器跑**。
  // **Next.js 的 SSR 阶段不跑 effect**，
  // **所以服务端渲染出来的 HTML 上没有任何 `--ant-color-*` 变量**，
  // **首屏会闪一下「无主题」的样式**（FOUC）。
  //
  // **`<ThemeStyle>` 在 render 阶段就输出 `<style>`**——
  // **SSR 时它直接进 HTML payload，**首屏就有变量，不需要等 JS**。
  // **浏览器端 React 会跟着 props 更新它（主题切换也生效）。**
  //
  // **为什么必须挂在 `<html>` 下**——
  // **内联 `<style>` 只能影响它的子元素**，
  // **而 Tailwind 的工具类可能用在组件根节点上（= `<style>` 的兄弟）**。

  //  exactOptionalPropertyTypes: AntD 的 `locale?: Locale` 不接受显式 undefined
  //    → 条件展开，而不是 `locale={antdLocale}`
  const localeProps = antdLocale === undefined ? {} : { locale: antdLocale };

  return (
    <>
      {/**主题变量**—— SSR 时也在 HTML 里 */}
      <ThemeStyle css={globalCssVars} isDark={isDark} />
      <ConfigProvider
        direction={direction}
        // **`cssVar: true` 是 Tailwind 的前提**——
        //   Tailwind 的 `@theme` 里全是 `var(--ant-color-*)`，
        // **AntD 不开 cssVar 就不会生成这些变量**——
        // **结果：Tailwind 的颜色全是空的（透明/黑色）。**
        //
        // **为什么现在才开**——
        //   之前所有样式都是 inline style（JS 里拿 token），
        // **不需要 CSS 变量**。现在改用 Tailwind，就必须开了。
        theme={{
          ...themeConfig,
          // **AntD 组件内部也要用 CSS 变量**（AntD 5.29 的新机制）
          // **AntD 6 改了 `cssVar` 的类型**——
          // **v5 是 `boolean`，**v6 是 `{ prefix?, key? }`（**还支持按需生成**）**。
          //
          // **`key` 必须显式给 —— 不给会 hydration 不匹配 **
          //
          // **实测踩过（/dev/layout 报 React #418）**：
          // ```
          // 服务端：class="... css-var-_R_5b_ ..."
          // 客户端：class="... css-var-_r_0_ ..."
          // ```
          //
          // ** 原因（AntD 6.7.2 源码）**：
          // - ** `@ant-design/cssinjs/es/theme/Theme.js`**：
          //   **`let uuid = 0;`**，** `Theme.id = uuid++`** ——
          //   ** 这是一个「模块级自增计数器」**。
          // - **`antd/es/theme/useToken.js`**：
          //   **`useCacheToken(..., [salt, theme.id, tokenStr, ...])`** ——
          //   ** `theme.id` 进了缓存 key **。
          // - **`@ant-design/cssinjs/es/hooks/useCacheToken.js`**：
          //   **`hashCls = css-var-${hash(mergedSalt)}`**。
          //
          // ** 服务端进程里计数器早就被别的请求推进了 **，
          // ** 客户端第一次跑是 0 **，
          // ** 于是 hash 不一样 → 类名不一样 → React 认为 HTML 不匹配 **。
          //
          // ** `hashed: false` 救不了 ** ——
          // ** cssVar 的类名走的是 `hash(css-var-${key})` **，
          // ** 不受 `hashed` 影响 **。
          //
          // ** 修法 **：** 给一个固定的 `key` **，
          // ** 两边算出来的 hash 就一样了 **。
          cssVar: { key: 'scholarspace' },
          // **不用 hash 类名**—— `css-dev-only-do-not-override-xxx`
          //   这种类名会让调试和覆盖样式都很痛苦。
          hashed: false,
        }}
        // **点击光圈（wave / ripple）**——
        // **AntD 默认就开着**，**但光圈是「白色半透明圆」**，
        // **在浅色按钮上几乎看不见**。
        // **按主题定制**——**让每个按钮都有「反馈」**。
        //
        // **`showEffect` 的参数**——
        //   `(element, event) => { key: 'createElement' | 'nodeName' }`
        // **AntD 用它决定「光圈从哪个元素发出」**。
        wave={{
          disabled: false,
          // **光圈从按钮本身发出**（**不是从图标**）
          showEffect: (element) => {
            // **实心主色按钮**——**用「白色高光」**，
            // **深底上才看得清**。
            const isPrimary = element.classList.contains('ant-btn-primary');
            if (isPrimary) {
              return {
                key: 'createElement',
                type: 'div',
                style: { backgroundColor: 'rgba(255,255,255,0.25)' },
              };
            }
            // **其他按钮**——**用「主色调」**。
            return {
              key: 'createElement',
              type: 'div',
              style: { backgroundColor: 'var(--ant-color-primary)', opacity: 0.15 },
            };
          },
        }}
        {...localeProps}
      >
        {/**额外套一层 Context**——
          让组件能读到「当前配色方案」——
          插画要按配色加载（144 张按 6 套配色分目录），
**没有这个 Context，插画就没法跟着主题变**。*/}
        <SchemeContext.Provider value={brand.schemeId ?? DEFAULT_SCHEME_ID}>
          {children}
        </SchemeContext.Provider>
      </ConfigProvider>
    </>
  );
}

/* *
 * 当前配色方案的 Context。
 *
 * **为什么需要**——
 *   插画按配色分目录（`assets/illustrations/<配色>/<场景>.webp`），
 *   组件要知道自己该加载哪一套。
 */
const SchemeContext = createContext<ColorSchemeId>(DEFAULT_SCHEME_ID);

/* *
 * 读当前配色方案。
 *
 * @returns 配色方案 id
 */
export function useColorScheme(): ColorSchemeId {
  return useContext(SchemeContext);
}

/* *
 * 跟随系统的深色模式检测。
 */
export function useSystemPrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState(() => {
    // **SSR 保护**—— 没有 window 时不能访问 matchMedia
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
