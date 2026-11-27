/**
 * AntD 主题构造 —— 从配色方案生成完整主题。
 *
 * ⚠️ **为什么要单独一个文件** ——
 *    `provider.tsx` 是 React 组件，
 *    这个是纯函数（无 React 依赖）——
 *    拆开才能给「主题预览」工具和测试复用。
 */

import type { ThemeConfig } from 'antd';
// ⚠️ **⚠️ 深路径 import，不是从 `antd` 根导入** ——
//   ⚠️ `antd/es/theme/index.js` 带 `'use client'`，
//   ⚠️ **所以从根导入的 `theme.getDesignToken` 在 Next.js 的 RSC 下
//   ⚠️ **⚠️ **⚠️ **变成 client reference**，⚠️ **⚠️ **⚠️ **⚠️ **调用会报：
//   ⚠️ **⚠️ **⚠️   "theme.getDesignToken is not a function"**。
//   ⚠️
//   ⚠️ **⚠️ 而 `getDesignToken.js` 本身没有 `'use client'`**，
//   ⚠️ **它只依赖 `@ant-design/cssinjs`（纯 token 计算库）**，
//   ⚠️ **⚠️ **⚠️ **⚠️ **所以服务端可以直接调用**。
//   ⚠️
//   ⚠️ AntD 的 package.json 没有 exports map（实测是 `{}`），
//   ⚠️ **所以深路径 import 是允许的**。
import getDesignToken from 'antd/es/theme/getDesignToken';
// ⚠️ **⚠️ The algorithms come from deep paths too** ——
//   ⚠️ The root export `antd/es/theme/index.js` carries 'use client',
//   ⚠️ but these three algorithm files do not (verified). They only
//   ⚠️ depend on pure computation libraries.
import compactAlgorithm from 'antd/es/theme/themes/compact';
import darkAlgorithm from 'antd/es/theme/themes/dark';
import defaultAlgorithm from 'antd/es/theme/themes/default';

import type { BrandConfig } from './brand';
import type { ColorScheme } from './palettes';
import { applyVisualTokens, getVisualTokens } from './visual';

/**
 * 默认圆角。
 *
 * ⚠️ **从 6 提到 8** —— 1440px 宽屏上 6px 显得小气。
 */
const DEFAULT_RADIUS = 8;

/**
 * 构造 AntD 主题。
 *
 * @param brand 品牌配置
 * @param isDark 是否暗色模式
 */
export function buildAntdTheme(brand: BrandConfig, isDark: boolean): ThemeConfig {
  const radius = brand.borderRadius ?? DEFAULT_RADIUS;

  // ⚠️ exactOptionalPropertyTypes: true
  //    → 可选属性不能显式传 undefined，必须条件展开。
  const seed: ThemeConfig['token'] = {
    colorPrimary: brand.colorPrimary,
    colorLink: brand.colorPrimary,
    borderRadius: radius,
    fontSize: 14,
    sizeUnit: 4,
    sizeStep: 4,
    motionUnit: 0.1,
    motionBase: 0,
    wireframe: false,
  };

  if (brand.colors?.info !== undefined) seed.colorInfo = brand.colors.info;
  if (brand.colors?.success !== undefined) seed.colorSuccess = brand.colors.success;
  if (brand.colors?.warning !== undefined) seed.colorWarning = brand.colors.warning;
  if (brand.colors?.error !== undefined) seed.colorError = brand.colors.error;
  if (brand.fontFamily !== undefined) seed.fontFamily = brand.fontFamily;

  // ⚠️ **浅色档覆盖** ——
  //    AntD 的算法在绿/青/橙上派生的浅色档是「脏灰」
  //    （`getSaturation()` 对浅档强制 s ≤ 0.1）。
  //    这几档是 `colorPrimaryBg` / `colorPrimaryBgHover` / `colorPrimaryBorder`，
  //    选中态背景、Tag 底色、Table 选中行都用它 —— 脏了整个页面就脏。
  //
  // ⚠️ **这里设的是 seed.token，实际渲染时 AntD 会用算法派生的值覆盖它** ——
  //    所以真正生效的地方是 `buildComponentTokens` 里的组件级 token。
  //    token 层的设置只是给「派生算法一个提示」。
  if (brand.primaryBg !== undefined) seed.colorPrimaryBg = brand.primaryBg;
  if (brand.primaryBgHover !== undefined) seed.colorPrimaryBgHover = brand.primaryBgHover;
  if (brand.primaryBorder !== undefined) seed.colorPrimaryBorder = brand.primaryBorder;

  // ⚠️ **⚠️ 表面色（V1）** ——
  //   没有这一段，6 套配色的页面全是 AntD 默认的纯白 + 冷灰，
  //   ⚠️ **「6 套配色」就只是「6 个主色」，看起来几乎一样**。
  applySurfaceTokens(seed, brand, isDark);

  // ⚠️ **视觉档位** —— 「现代」还是「保守」
  const visual = getVisualTokens(brand.visualPreset ?? 'modern');

  const baseTheme: ThemeConfig = {
    // ① 算法：暗色 + 可选紧凑（可组合）
    algorithm: [
      isDark ? darkAlgorithm : defaultAlgorithm,
      ...(brand.density === 'compact' ? [compactAlgorithm] : []),
    ],

    // ② 种子令牌
    // ⚠️ **链接色放在 token 层** ——
    //    它是全局的（不是某个组件的属性）。
    //    ⚠️ **但 token 层会被 AntD 的算法覆盖** ——
    //    `genColorMapToken.js` 里 `colorLink = seed.colorLink || seed.colorInfo`，
    //    然后从 seed 派生三档。所以真正生效的是**组件级**的覆盖。
    //    两边都设：token 层保证 seed 正确，组件层保证渲染正确。
    token: {
      ...seed,
      ...buildLinkTokens(brand, isDark),
    },

    // ③ 组件级
    // ⚠️ **「好看」的关键在这里** ——
    //    组件级调的是「结构 + 质感」，
    //    不是颜色（颜色交给 AntD 算法派生）。
    components: {
      ...buildComponentTokens(brand, radius, isDark),
      ...buildLinkTokens(brand, isDark),
    },
  };

  // ⚠️ **最后套一层视觉调优** ——
  //   圆角分级 / 阴影两档 / 字重克制 / 过渡跟手。
  //   ⚠️ **放在最后** —— 这样它能覆盖前面所有组件级设置。
  // ⚠️ **品牌显式给了圆角就传进去** ——
  //   档位的分级是「默认」，不该覆盖机构的显式设置。
  return applyVisualTokens(baseTheme, visual, isDark, brand.borderRadius);
}

/**
 * 把「表面色」写进种子令牌。
 *
 * ⚠️ **⚠️ 这是「页面全白」的根因所在** ——
 *   AntD 的 `defaultAlgorithm` 会从 `colorPrimary` 派生出中性色，
 *   ⚠️ **但那些中性色是「冷灰」**（`#f5f5f5` / `#d9d9d9` / `#000`），
 *   ⚠️ **和我们的暖紫 / 冷蓝 / 暖橙完全不搭** ——
 *   ⚠️ **结果就是「主色换了，页面还是那样」**。
 *
 * ⚠️ **三层背景的层次** ——
 *   `bgBase`（页面）→ `bgContainer`（卡片）→ `bgElevated`（弹层）
 *   ⚠️ **三层必须能区分**，否则浮层贴在卡片上看不出来。
 *
 * @param seed 种子令牌（原地修改）
 * @param brand 品牌配置
 * @param isDark 是否暗色
 */
function applySurfaceTokens(
  seed: NonNullable<ThemeConfig['token']>,
  brand: BrandConfig,
  isDark: boolean,
): void {
  // ⚠️ **⚠️ 表驱动** ——
  //   ⚠️ **原来是一串 `if`**（12 个分支 → 复杂度 18，超过 Biome 的 15）。
  //   ⚠️ **改成「表 + 循环」** —— ⚠️ **分支数降到 1，⚠️ **而且更好读**。
  //
  //   表的每一项：[AntD token 名, 取值函数]
  //   ⚠️ **取值函数是「惰性的」** —— ⚠️ **这样 `undefined` 的项会被自动跳过**。
  const table: [keyof NonNullable<ThemeConfig['token']>, () => string | undefined][] = [
    // ⚠️ **页面底色** —— 比容器色深一档，卡片浮在上面才有层次
    ['colorBgLayout', () => (isDark ? brand.bgBaseDark : brand.bgBase)],
    // ⚠️ **容器底色** —— 卡片、面板
    ['colorBgContainer', () => (isDark ? brand.bgContainerDark : brand.bgContainer)],
    // ⚠️ **浮层底色** —— 弹窗、下拉
    ['colorBgElevated', () => (isDark ? brand.bgElevatedDark : brand.bgElevated)],
    // ⚠️ **边框** —— 带主色倾向（不是中性灰）
    ['colorBorder', () => (isDark ? brand.borderDark : brand.border)],
    ['colorBorderSecondary', () => (isDark ? brand.borderDark : brand.border)],
    ['colorSplit', () => (isDark ? brand.borderStrongDark : brand.borderStrong)],
    // ⚠️ **正文文字** —— 深紫灰 / 深蓝灰（不是纯黑）
    ['colorText', () => (isDark ? brand.textDark : brand.text)],
    ['colorTextSecondary', () => (isDark ? brand.textSecondaryDark : brand.textSecondary)],
    ['colorTextTertiary', () => (isDark ? brand.textSecondaryDark : brand.textSecondary)],
    ['colorTextQuaternary', () => (isDark ? brand.textSecondaryDark : brand.textSecondary)],
    // ⚠️ **⚠️ `colorTextLightSolid` —— 「实心背景上的文字色」** ——
    //   ⚠️ **语义是「反色」**，⚠️ **专门用在实心主色按钮上**。
    //   ⚠️ **⚠️ 之前这里塞的是「正文文字色」（深紫灰）** ——
    //   ⚠️ **结果主按钮成了「深紫底 + 深紫字」，对比度只有 2.74:1**，
    //   ⚠️ **❌ 连 WCAG AA（4.5:1）都不到**。
    //   ✅ **必须是浅色**。
    ['colorTextLightSolid', () => (isDark ? brand.textDark : '#FFFFFF')],
    // ⚠️ **⚠️ `colorPrimaryText` —— 「主色底上的文字色」** ——
    //   ⚠️ **AntD 默认派生出来是主色本身**（`#6a57e0`），
    //   ⚠️ **在实心主色按钮上就是「主色底 + 主色字」**。
    ['colorPrimaryText', () => (isDark ? brand.textDark : '#FFFFFF')],
    ['colorPrimaryTextHover', () => (isDark ? brand.textDark : '#FFFFFF')],
    ['colorPrimaryTextActive', () => (isDark ? brand.textDark : '#FFFFFF')],
    // ⚠️ **主色淡底上的文字** —— ⚠️ **这个才是主色本身**
    ['colorPrimary', () => brand.colorPrimary],
  ];

  for (const [token, getValue] of table) {
    const value = getValue();
    if (value === undefined) continue;
    (seed as Record<string, unknown>)[token] = value;
  }
}

/**
 * 链接色令牌 —— 按模式选对应的三档。
 *
 * ⚠️ **按模式反向** ——
 *   浅色模式（深字浅底）→ 逐级**变深**（对比度↑，更清楚）
 *   暗色模式（浅字深底）→ 逐级**变浅**（对比度↑，更清楚）
 *
 * ⚠️ **实测踩过的坑** —— 之前只用一套「变深」，
 *   暗色模式下链接的对比度掉到 1.5~2.4:1，几乎看不见。
 *
 * @param brand 品牌配置
 * @param isDark 是否暗色
 */
function buildLinkTokens(brand: BrandConfig, isDark: boolean): Partial<ThemeConfig['token']> {
  if (isDark) {
    return {
      ...(brand.colorLinkDark !== undefined ? { colorLink: brand.colorLinkDark } : {}),
      ...(brand.colorLinkHoverDark !== undefined
        ? { colorLinkHover: brand.colorLinkHoverDark }
        : {}),
      ...(brand.colorLinkActiveDark !== undefined
        ? { colorLinkActive: brand.colorLinkActiveDark }
        : {}),
    };
  }

  return {
    ...(brand.colorLink !== undefined ? { colorLink: brand.colorLink } : {}),
    ...(brand.colorLinkHover !== undefined ? { colorLinkHover: brand.colorLinkHover } : {}),
    ...(brand.colorLinkActive !== undefined ? { colorLinkActive: brand.colorLinkActive } : {}),
  };
}

/**
 * 组件级令牌 —— 「结构 + 质感」，不含颜色。
 *
 * ⚠️ **为什么单独抽出来** ——
 *    biome 的 `noExcessiveCognitiveComplexity` 限制 15，
 *    全塞在一个函数里会超。
 *
 * @param brand 品牌配置
 * @param radius 圆角基准
 * @param isDark 是否暗色
 */
function buildComponentTokens(
  brand: BrandConfig,
  radius: number,
  isDark: boolean,
): NonNullable<ThemeConfig['components']> {
  const primary = brand.colorPrimary;

  return {
    Button: {
      controlHeight: 36,
      fontWeight: 500,
      borderRadius: radius,
      paddingContentHorizontal: 16,
      // ⚠️ **去掉阴影** —— 默认阴影在密集按钮栏里很脏
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },

    Input: {
      controlHeight: 36,
      borderRadius: radius,
      // ⚠️ **聚焦时的阴影用主色淡影** ——
      //    默认是灰影，看不出焦点在哪
      activeShadow: `0 0 0 3px ${primary}1f`,
    },

    Select: {
      controlHeight: 36,
      borderRadius: radius,
    },

    Card: {
      borderRadiusLG: radius,
      // ⚠️ **轻阴影** —— AntD 默认 `0 6px 16px rgba(0,0,0,0.08)` 偏重
      boxShadow: isDark
        ? '0 1px 2px rgba(0, 0, 0, 0.3)'
        : '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)',
    },

    Table: {
      headerBg: isDark ? 'transparent' : 'rgba(16, 24, 40, 0.02)',
      headerColor: isDark ? 'rgba(255,255,255,0.65)' : 'rgba(16, 24, 40, 0.72)',
      cellPaddingBlockSM: 10,
      cellPaddingBlockMD: 14,
      borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(16, 24, 40, 0.06)',
    },

    Layout: {
      headerHeight: 56,
      // ⚠️ **不能是 transparent** ——
      //    transparent = 页面继承浏览器默认白底，
      //    卡片也是白的 → 没有层次，看着像没做完。
      //    `colorBgLayout` 是「比容器色深一档」的底色，
      //    卡片浮在上面才有层次。
      bodyBg: 'var(--ant-color-bg-layout)',
      headerBg: 'var(--ant-color-bg-container)',
      siderBg: 'var(--ant-color-bg-container)',
      footerBg: 'var(--ant-color-bg-container)',
      headerPadding: '0 24px',
    },

    // ⚠️ **链接色三档** ——
    //    AntD 的组件级 token 优先级最高，能覆盖 `genColorMapToken` 的派生值。
    //
    //    ⚠️ **按模式反向** ——
    //      浅色模式（深字浅底）→ 逐级**变深**（对比度↑）
    //      暗色模式（浅字深底）→ 逐级**变浅**（对比度↑）
    //    之前只用一套「变深」，暗色模式下对比度掉到 1.5~2.4:1。
    // ⚠️ **链接色三档** ——
    //    浅色模式逐级变深，暗色模式逐级变浅。
    //    详见 `buildLinkTokens`。
    ...buildLinkTokens(brand, isDark),

    Menu: {
      itemBg: 'transparent',
      // ⚠️ **选中项用主色淡底** —— 比实心块清爽。
      //    有覆盖值就用覆盖值（绿/青/橙的淡底不能用 `primary + alpha`，
      //    那样叠出来是脏的）。
      itemSelectedBg: brand.primaryBg ?? `${primary}14`,
      itemSelectedColor: primary,
      itemHeight: 38,
      itemMarginInline: 8,
      itemBorderRadius: radius,
    },

    Tabs: {
      horizontalItemGutter: 24,
      titleFontSize: 15,
    },

    Tag: {
      borderRadiusSM: Math.max(radius - 2, 2),
    },

    Modal: {
      borderRadiusLG: radius + 4,
    },

    Drawer: {
      borderRadiusLG: 0,
    },

    Alert: {
      borderRadiusLG: radius,
      // ⚠️ **淡化底色** —— AntD 默认底色偏浓，显脏
      withDescriptionPadding: '12px 16px',
    },

    Segmented: {
      borderRadius: radius,
    },

    Progress: {
      defaultColor: primary,
      remainingColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(16, 24, 40, 0.06)',
    },
  };
}

/**
 * 从配色方案生成品牌配置。
 *
 * ⚠️ **这是「方案 → 可用主题」的桥** ——
 *    方案是纯数据，品牌配置是 AntD 认识的形状。
 *
 * @param scheme 配色方案
 * @param isDark 是否暗色
 */
export function schemeToBrand(scheme: ColorScheme, isDark: boolean): BrandConfig {
  return {
    colorPrimary: scheme.colorPrimary,
    borderRadius: scheme.borderRadius,
    mode: isDark ? 'dark' : 'light',
    // ⚠️ **带上浅色档覆盖** ——
    //    绿/青/橙的淡底不能用 `primary + alpha` 算，
    //    叠出来是脏的。必须用方案里显式给的值。
    primaryBg: scheme.primaryBg,
    primaryBgHover: scheme.primaryBgHover,
    primaryBorder: scheme.primaryBorder,
    // ⚠️ **链接三档** ——
    //    AntD 默认 hover 是变浅的，必须显式给。
    colorLink: scheme.colorLink,
    colorLinkHover: scheme.colorLinkHover,
    colorLinkActive: scheme.colorLinkActive,
    // ⚠️ **暗色模式用「变浅」的一套** ——
    //    浅色模式逐级变深，暗色模式逐级变浅。
    colorLinkDark: scheme.colorLinkDark,
    colorLinkHoverDark: scheme.colorLinkHoverDark,
    colorLinkActiveDark: scheme.colorLinkActiveDark,

    // ⚠️ **⚠️ 表面色（V1）** ——
    //   没有这一段，6 套配色的页面全是 AntD 默认的纯白 + 冷灰，
    //   ⚠️ **「6 套配色」就只是「6 个主色」，看起来几乎一样**。
    bgBase: scheme.lightBgBase,
    bgContainer: scheme.lightBgContainer,
    bgElevated: scheme.lightBgElevated,
    border: scheme.lightBorder,
    borderStrong: scheme.lightBorderStrong,
    text: scheme.lightText,
    textSecondary: scheme.lightTextSecondary,
    bgBaseDark: scheme.darkBgBase,
    bgContainerDark: scheme.darkBgContainer,
    bgElevatedDark: scheme.darkBgElevated,
    borderDark: scheme.darkBorder,
    borderStrongDark: scheme.darkBorderStrong,
    textDark: scheme.darkText,
    textSecondaryDark: scheme.darkTextSecondary,

    // ⚠️ **渐变三档 + 光晕（V1）** ——
    //   ⚠️ **逐套显式定义** —— `color-mix` 派生的话 6 套会长得一样。
    gradientFrom: scheme.gradientFrom,
    gradientVia: scheme.gradientVia,
    gradientTo: scheme.gradientTo,
    glowColor: scheme.glowColor,

    colors: {
      success: scheme.colorSuccess,
      warning: scheme.colorWarning,
      error: scheme.colorError,
      info: scheme.colorInfo,
    },
  };
}

/**
 * ⭐⭐ **把解析后的 AntD token 注入到 `:root`**（全局可用）。
 *
 * ⚠️ **⚠️ 为什么必须自己做（而不是只用 AntD 的 `cssVar: true`）** ——
 *   实测 AntD 的 `cssVar` 把变量挂在一个**很小的内部 div** 上：
 *   ```
 *   scopeRect: { x: 640, y: 18, width: 95, height: 36 }
 *   ```
 *   ⚠️ **不是 `documentElement`** ——
 *   ⚠️ **所以 div 外面拿不到**：
 *   ```
 *   documentElement --ant-color-primary → ""
 *   body            --ant-color-primary → ""
 *   ```
 *   ⚠️ **而 Tailwind 的工具类是在「组件自己的元素」上生效的** ——
 *   ⚠️ **那些元素在 AntD scope div 外面 → 颜色全空（`rgba(0,0,0,0)`）**。
 *
 * ✅ **解法** —— 用 `theme.getDesignToken()` 拿到**解析后**的 token，
 *   ⚠️ **拼成 `:root { ... }` 注入全局** ——
 *   ⚠️ **这样 Tailwind 在任何位置都能拿到变量**。
 *
 * @param config AntD 主题配置
 * @param brand 品牌配置（提供渐变/光晕）
 * @param isDark 是否暗色
 * @returns CSS 文本（`:root { ... }`）
 */
export function buildGlobalCssVars(
  config: ThemeConfig,
  brand: BrandConfig,
  isDark: boolean,
): string {
  // ⚠️ **getDesignToken 返回解析后的完整 token** ——
  //   ⚠️ **包括 AntD 派生的所有浅色档/暗色档**，
  //   ⚠️ **不用自己算**。
  const token = getDesignToken(config);

  // ⚠️ **挑出要暴露的** ——
  //   ⚠️ **只暴露「Tailwind 用得到的」** ——
  //   ⚠️ **全部塞进去会让 CSS 体积爆炸（G21 体积护栏会拦）**。
  const vars: string[] = [];
  for (const [key, value] of Object.entries(token)) {
    // ⚠️ **只暴露颜色类** —— 尺寸/字体 AntD 组件内部用，不该全局暴露
    if (typeof value !== 'string') continue;
    if (!key.startsWith('color')) continue;
    vars.push(`--ant-${toKebab(key)}: ${value};`);
  }

  return `
    :root {
      ${vars.join('\n      ')}
      ${buildThemeCssVars(brand, isDark)}
    }
  `;
}

/**
 * 驼峰 → 短横线。
 *
 * ⚠️ **为什么需要** ——
 *   AntD 的 token 名是 `colorPrimaryBg`，
 *   ⚠️ **但 CSS 变量名要用 `color-primary-bg`**（AntD 自己的约定）。
 *
 * @param str 驼峰字符串
 * @returns 短横线字符串
 */
function toKebab(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * ⭐ **生成主题的自定义 CSS 变量**（渐变 + 光晕）。
 *
 * ⚠️ **⚠️ 为什么需要这个函数** ——
 *   AntD 的 `cssVar: true` **只暴露它自己的 token**（`--ant-color-*`），
 *   ⚠️ **但「渐变」「光晕」不是 AntD 的概念** ——
 *   ⚠️ **所以 Tailwind 的 `@theme` 引不到它们**。
 *
 * ✅ **解法** —— 这里生成 `--ss-*` 变量，
 *   ⚠️ **Tailwind 的 `@theme` 引用 `--ss-gradient-primary`**，
 *   ⚠️ **切主题时 Provider 重新注入 `<style>`，变量跟着变**。
 *
 * @param brand 品牌配置
 * @param isDark 是否暗色
 * @returns CSS 变量声明块
 */
export function buildThemeCssVars(brand: BrandConfig, isDark: boolean): string {
  const from = brand.gradientFrom ?? brand.colorPrimary ?? '#6A57E0';
  const via = brand.gradientVia ?? from;
  const to = brand.gradientTo ?? via;
  const glow = brand.glowColor ?? from;

  // ⚠️ **暗色模式的光晕要更亮** ——
  //   暗底上同样的透明度看起来更弱，
  //   ⚠️ **所以暗色下把光晕颜色的亮度提上去**。
  const glowAlpha = isDark ? 0.34 : 0.28;

  return `
    /* ⚠️ **主渐变** —— 三段（中间色是过渡色，避免断层） */
    --ss-gradient-primary: linear-gradient(135deg, ${from} 0%, ${via} 55%, ${to} 100%);
    --ss-gradient-text: linear-gradient(120deg, ${from} 0%, ${via} 100%);
    --ss-gradient-sheen: linear-gradient(100deg, transparent 20%,
      color-mix(in srgb, ${from} 12%, transparent) 50%, transparent 80%);
    --ss-gradient-fade: linear-gradient(180deg,
      color-mix(in srgb, ${from} 8%, transparent) 0%, transparent 100%);

    /* ⚠️ **光晕** —— 元素背后的柔光 */
    --ss-glow-color: ${glow};
    --ss-glow-sm: 0 0 12px color-mix(in srgb, ${glow} 32%, transparent);
    --ss-glow: 0 0 24px color-mix(in srgb, ${glow} ${glowAlpha}, transparent);
    --ss-glow-lg: 0 0 48px color-mix(in srgb, ${glow} ${glowAlpha - 0.06}, transparent);

    /* ⚠️ **光晕型阴影** —— 主按钮/头像用 */
    --ss-shadow-glow: 0 8px 32px color-mix(in srgb, ${glow} 26%, transparent);
  `;
}

/**
 * 方案的「表面色」—— 供 CSS 变量和预览用。
 *
 * ⚠️ **背景层次是三层** ——
 *    `base`（页面）→ `container`（卡片）→ `elevated`（弹窗）。
 *    三层必须能区分，否则浮层贴在卡片上看不出来。
 *
 * @param scheme 配色方案
 * @param isDark 是否暗色
 */
export function schemeSurfaces(scheme: ColorScheme, isDark: boolean) {
  return isDark
    ? {
        bgBase: scheme.darkBgBase,
        bgContainer: scheme.darkBgContainer,
        bgElevated: scheme.darkBgElevated,
        border: scheme.darkBorder,
        borderStrong: scheme.darkBorderStrong,
        text: scheme.darkText,
        textSecondary: scheme.darkTextSecondary,
      }
    : {
        bgBase: scheme.lightBgBase,
        bgContainer: scheme.lightBgContainer,
        bgElevated: scheme.lightBgElevated,
        border: scheme.lightBorder,
        borderStrong: scheme.lightBorderStrong,
        text: scheme.lightText,
        textSecondary: scheme.lightTextSecondary,
      };
}

/**
 * 解析主题模式。
 *
 * @param mode 模式（`auto` 跟随系统）
 * @param systemPrefersDark 系统是否深色
 */
export function resolveMode(
  mode: BrandConfig['mode'],
  systemPrefersDark: boolean,
): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * 应用用户偏好到品牌配置。
 *
 * ⚠️ **偏好覆盖品牌** —— 用户在设置里选的模式
 *    应该压过机构配的品牌默认值。
 */
export function applyPreferences(
  brand: BrandConfig,
  preferences: {
    mode?: 'light' | 'dark' | 'auto' | undefined;
    density?: 'default' | 'compact' | undefined;
  },
): BrandConfig {
  return {
    ...brand,
    ...(preferences.mode !== undefined ? { mode: preferences.mode } : {}),
    ...(preferences.density !== undefined ? { density: preferences.density } : {}),
  };
}
