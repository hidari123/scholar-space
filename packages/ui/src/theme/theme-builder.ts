/**
 * AntD 主题构造 —— 从配色方案生成完整主题。
 *
 * ⚠️ **为什么要单独一个文件** ——
 *    `provider.tsx` 是 React 组件，
 *    这个是纯函数（无 React 依赖）——
 *    拆开才能给「主题预览」工具和测试复用。
 */

import { theme as antdTheme, type ThemeConfig } from 'antd';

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

  // ⚠️ **视觉档位** —— 「现代」还是「保守」
  const visual = getVisualTokens(brand.visualPreset ?? 'modern');

  const baseTheme: ThemeConfig = {
    // ① 算法：暗色 + 可选紧凑（可组合）
    algorithm: [
      isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      ...(brand.density === 'compact' ? [antdTheme.compactAlgorithm] : []),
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
    colors: {
      success: scheme.colorSuccess,
      warning: scheme.colorWarning,
      error: scheme.colorError,
      info: scheme.colorInfo,
    },
  };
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
