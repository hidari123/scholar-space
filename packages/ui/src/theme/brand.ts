/* *
 * 品牌配置—— 主题体系的第一层。
 *
 * 遵循 ADR-0007「品牌主题机制」：
 *   改 1 处 colorPrimary → 全站生效。
 *   组件级 theme 只调结构（高度/圆角），绝不调颜色。
 */

/* *
 * 品牌配置。
 *
 * 契约来源：packages/conventions/theme/brand.schema.json
 *
 *  所有可选属性显式声明 `| undefined`—— 因为 tsconfig 开启了
 *    `exactOptionalPropertyTypes`，可选属性不能隐式接受 undefined。
 */

import { COLOR_SCHEMES, type ColorSchemeId, schemeBrandFields } from './palettes';
import type { VisualPreset } from './visual';
export interface BrandConfig {
  /** 品牌主色 → AntD `token.colorPrimary`。改这一个值全站生效。*/
  colorPrimary: string;

  /** 语义色覆盖。不传则用 AntD 默认派生。*/
  colors?:
    | {
        success?: string | undefined;
        warning?: string | undefined;
        error?: string | undefined;
        info?: string | undefined;
      }
    | undefined;

  /**
   * 选中态背景色覆盖（AntD 的 `colorPrimaryBg`）。
   *
   * **为什么需要手动指定**——
   *    AntD 的 `getSaturation()` 对浅色档强制 `s ≤ 0.1`，
   *    于是绿色/青色/橙色的 seed 派生出来的淡底是**灰绿/灰青/土黄**，
   *    不是干净的淡色。选中态背景、Tag 底色、Table 选中行都用它——
   *    脏了整个页面就脏了。
   *
   * 不传则用 AntD 派生的（紫色/蓝色等色相本来就干净）。
   */
  primaryBg?: string | undefined;

  /**
   * 选中态悬停背景覆盖（AntD 的 `colorPrimaryBgHover`）。
   */
  primaryBgHover?: string | undefined;

  /**
   * 链接色（正常）—— 比主色深一档。
   *
   * **AntD 默认的 link 就是主色本身**，
   *    且 hover 反而**变浅**（`genColorMapToken.js` 里
   *    `colorLinkHover: linkColors[4]`）。
   *    链接在白底上，hover 变浅会更难读，所以要显式覆盖。
   */
  colorLink?: string | undefined;

  /**
   * 链接 hover 色—— 比链接色再深一档。
   */
  colorLinkHover?: string | undefined;

  /**
   * 链接 active（按下）色—— 再深一档。
   */
  colorLinkActive?: string | undefined;

  /**
   * 暗色模式的链接色—— 比浅色模式**浅**。
   *
   * **为什么暗色要反过来**——
   *    浅色模式是「深字浅底」，hover 变深 → 对比度↑，更清楚。
   *    暗色模式是「浅字深底」，hover 变深 → 对比度**↓**，更看不清。
   *    实测 6 套全部：暗色模式「变浅」的对比度全面胜出。
   *
   * **实测踩过的坑**—— 之前只用一套「逐级变深」，
   *    暗色模式下链接的对比度掉到 1.5~2.4:1，几乎看不见。
   */
  colorLinkDark?: string | undefined;

  /**
   * 暗色模式的链接 hover 色—— 比 `colorLinkDark` 再浅一档。
   */
  colorLinkHoverDark?: string | undefined;

  /**
   * 暗色模式的链接 active 色—— 再浅一档。
   */
  colorLinkActiveDark?: string | undefined;

  /**
   * 主色边框覆盖（AntD 的 `colorPrimaryBorder`）。
   */
  primaryBorder?: string | undefined;

  /** 圆角基准（px）→ AntD `token.borderRadius` + 组件级结构。*/
  borderRadius?: number | undefined;

  /** 字体族 → AntD `token.fontFamily`。*/
  fontFamily?: string | undefined;

  /** 布局密度 → 决定 algorithm 组合。*/
  density?: 'default' | 'compact' | undefined;

  /** 主题模式。`auto` 跟随系统。*/
  mode?: 'light' | 'dark' | 'auto' | undefined;

  /** 品牌展示名。*/
  brandName?: string | undefined;

  /** Logo（明/暗两套）。*/
  logo?:
    | {
        light: string;
        dark: string;
      }
    | undefined;

  /** 站点图标。*/
  favicon?: string | undefined;

  /**
   * 配色方案 id。
   *
   * **为什么需要**——
   *   插画按配色分目录（`assets/illustrations/<配色>/<场景>.webp`），
   *   组件要知道自己该加载哪一套插画。
   * **不给就用默认方案**（极光紫）。
   */
  schemeId?: ColorSchemeId | undefined;

  /**
   * 视觉档位——「现代」还是「保守」。
   *
   * **为什么有这个**——
   *「现代」不是唯一审美。
   * **学术期刊风格可能更喜欢方正、克制的观感**——
   * **让机构能自己选**，而不是我们替所有用户做决定。
   */
  visualPreset?: VisualPreset | undefined;

  // ──**表面色**（V1）────────────────────────────────
  // **为什么必须有这一组**——
  //   AntD 的默认中性色是「冷灰」（`#f5f5f5` / `#d9d9d9` / `#000`），
  // **和我们的暖紫 / 冷蓝 / 暖橙完全不搭**——
  // **结果就是「主色换了，页面还是那样」**。
  // **每个配色方案必须定义自己的一整套表面色。**

  /** 页面底色（最底层）。*/
  bgBase?: string | undefined;
  /** 容器底色（卡片、面板）。*/
  bgContainer?: string | undefined;
  /** 浮层底色（弹窗、下拉、抽屉）。*/
  bgElevated?: string | undefined;
  /** 常规边框（带主色倾向）。*/
  border?: string | undefined;
  /** 强调边框（选中态）。*/
  borderStrong?: string | undefined;
  /** 主文字色。*/
  text?: string | undefined;
  /** 次文字色。*/
  textSecondary?: string | undefined;

  /** 暗色 · 页面底色。*/
  bgBaseDark?: string | undefined;
  /** 暗色 · 容器底色。*/
  bgContainerDark?: string | undefined;
  /** 暗色 · 浮层底色。*/
  bgElevatedDark?: string | undefined;
  /** 暗色 · 常规边框。*/
  borderDark?: string | undefined;
  /** 暗色 · 强调边框。*/
  borderStrongDark?: string | undefined;
  /** 暗色 · 主文字色。*/
  textDark?: string | undefined;
  /** 暗色 · 次文字色。*/
  textSecondaryDark?: string | undefined;

  // ──**渐变三档**（V1）─────────────────────────────
  // **为什么必须逐套显式定义**——
  //   如果用 `color-mix` 从主色派生，
  // **6 套配色的渐变会长得一模一样**——
  // **只有显式定义，每套才有「自己的性格」**。

  /** 主渐变 · 第一档。*/
  gradientFrom?: string | undefined;
  /** 主渐变 · 第二档（过渡色）。*/
  gradientVia?: string | undefined;
  /** 主渐变 · 第三档。*/
  gradientTo?: string | undefined;

  // ──**边框流光三档**（V1）──────────────────────────
  // **为什么流光要独立于主渐变**——
  // **主渐变是「深紫 → 粉」**（**当边框太重、没有流动感**），
  // **流光要「亮、透、色相跨度大」**（**AntD 的 #2f54eb → #722ed1 → #ff85c0**）。

  /** 流光 · 第一档（0%）。*/
  beamFrom?: string | undefined;
  /** 流光 · 第二档（44%）。*/
  beamVia?: string | undefined;
  /** 流光 · 第三档（100%）。*/
  beamTo?: string | undefined;

  /** 光晕色—— 元素背后的柔光（比主色更亮更饱和）。*/
  glowColor?: string | undefined;
}

/** 用户偏好—— 与品牌配置分离（模式/密度由用户控制，品牌色由机构控制）。*/
export interface UserPreferences {
  mode?: 'light' | 'dark' | 'auto' | undefined;
  density?: 'default' | 'compact' | undefined;
  locale?: string | undefined;
  /**
   **配色方案**——**用户挑的 6 套配色之一**。
   *
   **为什么用户能选整套配色**——
   **用户反馈：「渐变色自己来设定，按照主题色配置」**。
   **配色方案不只是「主色」，**它还带着渐变三档 + 流光三档**，
   **所以用户选配色，整套视觉跟着变**。
   */
  scheme?: ColorSchemeId | undefined;
}

/** 默认品牌配置。*/
export const DEFAULT_BRAND: BrandConfig = {
  colorPrimary: '#611F6A',
  borderRadius: 6,
  density: 'default',
  mode: 'auto',
};

/* *
 * 合并品牌配置—— 按优先级从低到高。
 *
 * 优先级（高 → 低）：
 *   ① /api/v1/config/branding   机构/租户级
 *   ② URL 参数                   预览/嵌入
 *   ③ localStorage               用户偏好
 *   ④ VITE_BRAND_*               构建期
 *   ⑤ 内置预设
 *
 *  注意：`mode` 与 `density` 来自用户偏好，应覆盖品牌配置。
 *    实现见 `mergeBrand` 的 `preferences` 参数。
 */
export function mergeBrand(
  ...layers: Array<BrandConfig | Partial<BrandConfig> | undefined | null>
): BrandConfig {
  const merged: BrandConfig = { ...DEFAULT_BRAND };

  for (const layer of layers) {
    if (!layer) continue;

    assignScalarFields(merged, layer);
    assignColors(merged, layer);
  }

  return merged;
}

/* *
 * **可拷贝的标量字段清单**——
 *
 * **为什么改成「枚举」而不是「逐个 if」**——
 *   原来这里手写 if 列表（只有 8 个字段），
 * **V1 新增的 16 个「表面色」+ 4 个「渐变」字段一个都没在里面**——
 * **合并完就被丢掉了**→ token 里没有 →**页面全白**。
 *
 * **教训**——**手写 if 列表，加字段时必然忘。**
 * **改成枚举**—— 加字段只需要加进这个数组。
 */
const SCALAR_FIELDS = [
  'colorPrimary',
  'borderRadius',
  'fontFamily',
  'density',
  'mode',
  'brandName',
  'logo',
  'favicon',
  'schemeId',
  'visualPreset',
  // **表面色（浅色）**——
  'bgBase',
  'bgContainer',
  'bgElevated',
  'border',
  'borderStrong',
  'text',
  'textSecondary',
  // **表面色（暗色）**——
  'bgBaseDark',
  'bgContainerDark',
  'bgElevatedDark',
  'borderDark',
  'borderStrongDark',
  'textDark',
  'textSecondaryDark',
  // **链接三档**——
  'colorLink',
  'colorLinkHover',
  'colorLinkActive',
  'colorLinkDark',
  'colorLinkHoverDark',
  'colorLinkActiveDark',
  // **主色浅档**——
  'primaryBg',
  'primaryBgHover',
  'primaryBorder',
  // **渐变 + 光晕（V1）**——
  'gradientFrom',
  'gradientVia',
  'gradientTo',
  // **边框流光三档**——
  'beamFrom',
  'beamVia',
  'beamTo',
  'glowColor',
] as const satisfies readonly (keyof BrandConfig)[];

/** 拷贝标量字段（undefined 不覆盖）。*/
function assignScalarFields(target: BrandConfig, source: Partial<BrandConfig>): void {
  for (const field of SCALAR_FIELDS) {
    const value = source[field];
    if (value === undefined) continue;

    // **类型体操**—— 数组里的键都是 BrandConfig 的合法键，
    // **但 TS 不知道它们的值类型一致**。
    //    运行时安全（都是 string | number | undefined 类的标量）。
    (target as unknown as Record<string, unknown>)[field] = value;
  }
}

/** 浅合并语义色。*/
function assignColors(target: BrandConfig, source: Partial<BrandConfig>): void {
  if (!source.colors) return;
  target.colors = { ...target.colors, ...source.colors };
}

/* *
 * 合并用户偏好到品牌配置。
 *
 * 用户切暗色是个人偏好，不该被机构配置覆盖。
 *
 * **配色方案也要跟着变**——
 * **用户反馈：「渐变色自己来设定，按照主题色配置」**。
 * **实测根因**：**这个函数只处理了 `mode` 和 `density`**，
 * **`scheme`（配色方案）被完全忽略了**——
 * **所以用户切配色，品牌色不变，流光也不变**。
 * **现在**：**用户选了配色方案，就用那套方案的全部颜色**。
 */
export function applyPreferences(
  brand: BrandConfig,
  preferences: UserPreferences | undefined,
): BrandConfig {
  if (!preferences) return brand;

  // **用户选了配色方案**——**用那套方案的完整配置**（**含流光三色**）
  const scheme = preferences.scheme
    ? COLOR_SCHEMES.find((s) => s.id === preferences.scheme)
    : undefined;

  // ⚠️ **⚠️⚠️ 品牌色覆盖的判定** ——
  //   ⚠️ **实测根因**：⚠️ **`mergeBrand()` 会用 `DEFAULT_BRAND` 打底**，
  //   ⚠️   ⚠️ **而 `DEFAULT_BRAND.colorPrimary = '#611F6A'`**。
  //   ⚠️ **所以「品牌色优先」这条规则，⚠️ 实际上永远成立** ——
  //   ⚠️ **配色方案的颜色 ⚠️ 每次都被这个默认值盖掉**，
  //   ⚠️ **用户切配色 ⚠️ 页面颜色完全不变**。
  //
  // ⚠️ **✅ 解法**——**只有「不是默认值」的品牌色才享有优先权**：
  //   ⚠️ **「用户自己挑的色」⚠️ 该赢过配色方案**；
  //   ⚠️ **「系统默认值」⚠️ 不该赢**。
  const hasCustomBrandColor = brand.colorPrimary !== DEFAULT_BRAND.colorPrimary;

  return {
    ...brand,
    ...(scheme ? schemeBrandFields(scheme) : {}),
    // ⚠️ **品牌色覆盖优先级最高**——⚠️ **但只在「用户真的挑过色」时**
    ...(hasCustomBrandColor ? { colorPrimary: brand.colorPrimary } : {}),
    mode: preferences.mode ?? brand.mode,
    density: preferences.density ?? brand.density,
  };
}

/* *
 * 从 URL 查询参数读取品牌覆盖。
 *
 * 例：`?brandColor=%23E8590C&theme=dark`
 */
export function brandFromSearchParams(search: string): Partial<BrandConfig> {
  const params = new URLSearchParams(search);
  const result: Partial<BrandConfig> = {};

  const color = params.get('brandColor');
  if (color && /^#[0-9a-fA-F]{6}$/.test(color)) {
    result.colorPrimary = color;
  }

  const mode = params.get('theme');
  if (mode === 'light' || mode === 'dark' || mode === 'auto') {
    result.mode = mode;
  }

  const density = params.get('density');
  if (density === 'default' || density === 'compact') {
    result.density = density;
  }

  const radius = params.get('radius');
  if (radius) {
    const parsed = Number.parseInt(radius, 10);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 24) {
      result.borderRadius = parsed;
    }
  }

  return result;
}
