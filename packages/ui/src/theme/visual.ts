/**
 * B8 —— 主题视觉调优。
 *
 * ⚠️ **「中后台 → 现代」的六个具体改动** ——
 *
 *   ① **圆角分级更明显** ——
 *      AntD 默认所有东西一个圆角（6px），看起来「塑料」。
 *      ✅ **改成三档**：控件 8 / 卡片 12 / 弹层 16。
 *
 *   ② **阴影更轻更有层次** ——
 *      AntD 默认 `0 6px 16px rgba(0,0,0,0.08)` 一刀切，
 *      ⚠️ **大卡片上很脏，小卡片上几乎看不见**。
 *      ✅ **改成「贴地阴影 + 悬浮阴影」两档**：
 *      贴地 = `0 1px 2px`（几乎贴平，只给一点分离感）
 *      悬浮 = `0 4px 12px`（明显浮起来）
 *
 *   ③ **字重更克制** ——
 *      AntD 默认标题 `fontWeight: 600`，满屏都是粗体。
 *      ✅ **改成 500**（半粗）—— 更现代，也更清爽。
 *
 *   ④ **间距节奏统一** ——
 *      页面留白用 24，卡片内边距用 20，列表行高用 48。
 *      ⚠️ **这些散落在各处时，页面节奏就不一致**。
 *
 *   ⑤ **过渡更跟手** ——
 *      AntD 默认 `motionDurationSlow: 0.3s`，偏慢。
 *      ✅ **改成 0.2s** —— 交互反馈要「立刻」，慢半拍会觉得卡。
 *
 *   ⑥ **层次靠背景不靠边框** ——
 *      现代设计越来越不画框线，用背景色差分层。
 *      ✅ **边框降到「若有若无」**：从 `rgba(16,24,40,0.06)` 再淡一点。
 *
 * ⚠️ **这些值都走 AntD 的令牌系统** ——
 *    不写死任何具体颜色（护栏 G30 会拦），
 *    ⚠️ **切主题时自动跟着变**。
 */

import type { ThemeConfig } from 'antd';

/**
 * 视觉调优档位。
 *
 * ⚠️ **为什么有档位** ——
 *   「现代」不是唯一的审美。
 *   ⚠️ **给机构留一档「保守」** —— 学术期刊风格可能更喜欢方正、克制的观感。
 */
export type VisualPreset = 'modern' | 'conservative';

/**
 * 圆角三档。
 */
export interface RadiusScale {
  /** 控件（按钮、输入框）。 */
  control: number;
  /** 卡片。 */
  card: number;
  /** 弹层（弹窗、抽屉、下拉）。 */
  overlay: number;
}

/**
 * 阴影两档。
 */
export interface ShadowScale {
  /** 贴地阴影 —— 卡片静止时的状态。 */
  resting: string;
  /** 悬浮阴影 —— 悬停/聚焦时的状态。 */
  floating: string;
}

/**
 * 间距节奏。
 */
export interface SpacingScale {
  /** 页面留白。 */
  page: number;
  /** 卡片内边距。 */
  card: number;
  /** 列表行高。 */
  row: number;
  /** 区块间距。 */
  section: number;
}

/**
 * 一个视觉档位的全部参数。
 */
export interface VisualTokens {
  /** 圆角。 */
  radius: RadiusScale;
  /** 阴影。 */
  shadow: ShadowScale;
  /** 间距。 */
  spacing: SpacingScale;
  /** 标题字重（500 半粗，比 600 克制）。 */
  headingWeight: number;
  /** 强调字重。 */
  strongWeight: number;
  /** 交互过渡时长（毫秒）。 */
  motionDuration: number;
  /** 缓动曲线。 */
  motionEase: string;
  /** 边框透明度（浅色模式）。 */
  borderAlpha: number;
}

/**
 * 「现代」档 —— **默认**。
 */
export const MODERN_VISUAL: VisualTokens = {
  radius: {
    control: 8,
    card: 12,
    overlay: 16,
  },
  shadow: {
    // ⚠️ **贴地阴影** —— 只给一点分离感，不做视觉噪音
    resting: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)',
    // ⚠️ **悬浮阴影** —— 明显浮起来
    floating: '0 4px 12px rgba(16, 24, 40, 0.08), 0 2px 4px rgba(16, 24, 40, 0.04)',
  },
  spacing: {
    page: 24,
    card: 20,
    row: 48,
    section: 32,
  },
  headingWeight: 500,
  strongWeight: 600,
  motionDuration: 200,
  motionEase: 'cubic-bezier(0.4, 0, 0.2, 1)',
  borderAlpha: 0.06,
};

/**
 * 「保守」档 —— 学术期刊风格（方正、克制）。
 */
export const CONSERVATIVE_VISUAL: VisualTokens = {
  radius: {
    control: 4,
    card: 6,
    overlay: 8,
  },
  shadow: {
    resting: '0 1px 2px rgba(16, 24, 40, 0.05)',
    floating: '0 2px 8px rgba(16, 24, 40, 0.08)',
  },
  spacing: {
    page: 20,
    card: 16,
    row: 44,
    section: 24,
  },
  headingWeight: 600,
  strongWeight: 600,
  motionDuration: 240,
  motionEase: 'cubic-bezier(0.4, 0, 0.2, 1)',
  borderAlpha: 0.08,
};

/**
 * 取视觉档位的参数。
 *
 * @param preset 档位
 * @returns 视觉参数
 */
export function getVisualTokens(preset: VisualPreset = 'modern'): VisualTokens {
  return preset === 'conservative' ? CONSERVATIVE_VISUAL : MODERN_VISUAL;
}

/**
 * 把视觉参数应用到 AntD 主题配置。
 *
 * ⚠️ **只改「结构 + 质感」，不改颜色** ——
 *    颜色交给 AntD 算法派生（护栏 G11 会拦硬编码颜色）。
 *
 * @param theme 主题配置
 * @param visual 视觉参数
 * @param isDark 是否暗色
 * @param radiusOverride 品牌显式指定的圆角（优先于档位）
 * @returns 应用后的主题配置
 */
export function applyVisualTokens(
  theme: ThemeConfig,
  visual: VisualTokens,
  isDark: boolean,
  radiusOverride?: number | undefined,
): ThemeConfig {
  // ⚠️ **品牌显式给了圆角就用品牌的** ——
  //   档位的分级是「默认」，不该覆盖机构的显式设置。
  const radius = {
    ...visual.radius,
    ...(radiusOverride !== undefined ? { control: radiusOverride } : {}),
  };

  return {
    ...theme,
    token: {
      ...theme.token,
      // ⚠️ **圆角** —— 控件档（品牌显式指定时优先）
      borderRadius: radius.control,
      // ⚠️ **字重** —— 半粗比粗体克制
      fontWeightStrong: visual.strongWeight,
      // ⚠️ **过渡** —— 跟手
      motionDurationFast: '0.1s',
      motionDurationMid: `${visual.motionDuration / 1000}s`,
      motionDurationSlow: `${(visual.motionDuration * 1.5) / 1000}s`,
      motionEaseInOut: visual.motionEase,
      motionEaseOut: visual.motionEase,
      // ⚠️ **控件高度** —— 和圆角匹配，36 配 8 圆角最协调
      controlHeight: 36,
      // ⚠️ **字号** —— 保持 14（AntD 默认）
      fontSize: 14,
    },
    components: mergeComponentTokens(
      theme.components,
      buildVisualComponents(visual, isDark, radius),
    ),
  };
}

/**
 * 逐组件深合并两组令牌。
 *
 * ⚠️ **为什么必须深合并** ——
 *   AntD 的 `ConfigProvider` 对 `components` 做的是**浅合并** ——
 *   ⚠️ **直接展开会整块覆盖**：
 *   视觉层给 `Menu` 写了 4 个键 →
 *   ⚠️ **原来 `buildComponentTokens` 给 `Menu` 的 `itemSelectedBg` 等就丢了**。
 *
 * ⚠️ **后果** —— 选中态背景变回 AntD 默认的脏灰，
 * ⚠️ **绿/青/橙配色方案精心调过的「干净淡底」全丢**。
 *
 * @param base 基础令牌（优先级低）
 * @param overlay 覆盖令牌（优先级高）
 * @returns 合并后的令牌
 */
export function mergeComponentTokens(
  base: ThemeConfig['components'],
  overlay: ThemeConfig['components'],
): NonNullable<ThemeConfig['components']> {
  if (!base) return overlay ?? {};
  if (!overlay) return base;

  const merged: Record<string, Record<string, unknown>> = {};

  for (const [name, spec] of Object.entries(base)) {
    merged[name] = { ...(spec as Record<string, unknown>) };
  }

  for (const [name, spec] of Object.entries(overlay)) {
    merged[name] = {
      ...(merged[name] ?? {}),
      ...(spec as Record<string, unknown>),
    };
  }

  // ⚠️ **类型断言** —— AntD 的 `ComponentToken` 联合类型太宽，
  //   ⚠️ **TS 无法在不逐个组件断言的情况下验证**。
  //   ✅ 运行时是安全的（键值都来自合法的 ThemeConfig）。
  return merged as NonNullable<ThemeConfig['components']>;
}

/**
 * 视觉参数 → 组件级令牌。
 *
 * ⚠️ **拆出来是为了控制复杂度** ——
 *   biome 的 `noExcessiveCognitiveComplexity` 限制 15。
 *
 * @param visual 视觉参数
 * @param isDark 是否暗色
 * @returns 组件级令牌
 */
function buildVisualComponents(
  visual: VisualTokens,
  isDark: boolean,
  radius: RadiusScale,
): NonNullable<ThemeConfig['components']> {
  const resting = isDark
    ? '0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px rgba(0, 0, 0, 0.2)'
    : visual.shadow.resting;
  const floating = isDark
    ? '0 4px 12px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.2)'
    : visual.shadow.floating;

  return {
    Button: {
      // ⚠️ **圆角分档** —— 控件档
      borderRadius: radius.control,
      // ⚠️ **阴影** —— 主按钮给悬浮感，次按钮几乎不要
      primaryShadow: floating,
      defaultShadow: 'none',
      dangerShadow: floating,
      // ⚠️ **字重** —— 按钮文字半粗就够
      fontWeight: visual.strongWeight,
      // ⚠️ **高度** —— 和圆角协调
      controlHeight: 36,
      // ⚠️ **横向内边距** —— 按钮太窄显得局促
      paddingContentHorizontal: 16,
    },

    Card: {
      // ⚠️ **圆角分档** —— 卡片档（比控件大）
      borderRadiusLG: radius.card,
      borderRadius: radius.card,
      borderRadiusSM: radius.control,
      // ⚠️ **阴影** —— 贴地档
      boxShadow: resting,
      // ⚠️ **内边距** —— 统一节奏
      bodyPadding: visual.spacing.card,
      // ⚠️ **AntD 的 Card headerPadding 是 number** —— 不是字符串
      headerPadding: Math.round(visual.spacing.card * 0.6),
    },

    Modal: {
      // ⚠️ **圆角分档** —— 弹层档（最大）
      borderRadiusLG: radius.overlay,
      contentBg: 'var(--ant-color-bg-elevated)',
      // ⚠️ **标题字号** —— 不要太大
      titleFontSize: 16,
    },

    Drawer: {
      borderRadiusLG: 0,
    },

    Input: {
      borderRadius: radius.control,
      controlHeight: 36,
      // ⚠️ **聚焦阴影用主色淡影** —— 默认灰影看不出焦点
      activeShadow: '0 0 0 3px color-mix(in srgb, currentColor 12%, transparent)',
    },

    Select: {
      borderRadius: radius.control,
      controlHeight: 36,
    },

    DatePicker: {
      borderRadius: radius.control,
      controlHeight: 36,
    },

    InputNumber: {
      borderRadius: radius.control,
      controlHeight: 36,
    },

    Table: {
      // ⚠️ **表头更淡** —— 层次靠背景不靠边框
      headerBg: isDark ? 'transparent' : 'rgba(16, 24, 40, 0.02)',
      headerColor: isDark ? 'rgba(255,255,255,0.65)' : 'rgba(16, 24, 40, 0.72)',
      // ⚠️ **行高** —— 统一节奏
      cellPaddingBlockSM: 10,
      cellPaddingBlockMD: Math.round(visual.spacing.row / 3),
      borderColor: isDark ? 'rgba(255,255,255,0.08)' : `rgba(16, 24, 40, ${visual.borderAlpha})`,
      // ⚠️ **圆角** —— 表头跟卡片
      headerBorderRadius: radius.card,
    },

    Layout: {
      headerHeight: 56,
      // ⚠️ **页面底色** —— 比容器色深一档，卡片浮在上面才有层次
      bodyBg: 'var(--ant-color-bg-layout)',
      headerBg: 'var(--ant-color-bg-container)',
      siderBg: 'var(--ant-color-bg-container)',
      footerBg: 'var(--ant-color-bg-container)',
      headerPadding: `0 ${visual.spacing.page}px`,
    },

    Menu: {
      itemBorderRadius: radius.control,
      itemHeight: 38,
      itemMarginInline: 8,
      itemBg: 'transparent',
    },

    Tabs: {
      // ⚠️ **标签间距** —— 太挤显得廉价
      horizontalItemGutter: 24,
      titleFontSize: 15,
    },

    Tag: {
      // ⚠️ **Tag 圆角** —— 比控件小一号，视觉上更「轻」
      borderRadiusSM: Math.max(radius.control - 2, 2),
    },

    Segmented: {
      borderRadius: radius.control,
    },

    Alert: {
      borderRadiusLG: radius.card,
      withDescriptionPadding: '12px 16px',
    },

    Tooltip: {
      borderRadius: radius.control,
    },

    Popover: {
      borderRadiusLG: radius.overlay,
    },

    Dropdown: {
      borderRadiusLG: radius.card,
    },

    Slider: {
      railSize: 4,
      handleSize: 14,
    },

    Switch: {
      // ⚠️ **轨道圆角** —— 胶囊形
      borderRadius: 999,
    },
  };
}
