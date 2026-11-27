/**
 * 页面背景层 —— ⭐ **整站「氛围」的来源**。
 *
 * ⚠️ **为什么需要这一层** ——
 *   光有 `colorBgLayout`（纯色底），页面还是「一张白纸」。
 *   ⚠️ **现代产品的一个共同点** —— 页面背景**不是纯色**，是
 *   「主色光晕 + 细网格 + 渐变」的组合。
 *
 * ⚠️ **三层结构** ——
 *   ① **主色光晕** —— 左上角一团主色柔光（radial-gradient）
 *   ② **细网格** —— 40px 网格线（透明度 0.025，几乎看不见但有质感）
 *   ③ **底部渐深** —— 页面越往下底色越沉
 *
 * ⚠️ **为什么用 CSS 而不是图片** ——
 *   · 切主题时**自动跟着主色变**（CSS 变量）
 *   · 没有额外请求
 *   · 缩放不失真
 */

import type { CSSProperties } from 'react';

/** 背景层的样式变体。 */
export type BackdropVariant =
  /** 纯净 —— 只有底色（弹层内部用）。 */
  | 'none'
  /** 标准 —— 双色光晕（左上主色 + 右上信息色）。 */
  | 'standard'
  /** 强调 —— 光晕更强 + 加底部弥散（主站首页用）。 */
  | 'vivid';

export interface BackdropProps {
  /** 变体。 */
  variant?: BackdropVariant | undefined;
  /** 额外 class。 */
  className?: string | undefined;
  /** 额外样式。 */
  style?: CSSProperties | undefined;
  children?: React.ReactNode;
}

/**
 * 页面背景层。
 *
 * ⚠️ **用法** —— 包在整站壳的最外层：
 * ```
 * <Backdrop variant="vivid">
 *   <SiteShell>...</SiteShell>
 * </Backdrop>
 * ```
 */
export function Backdrop({ variant = 'standard', className, style, children }: BackdropProps) {
  return (
    <div
      {...(className ? { className } : {})}
      style={{
        position: 'relative',
        minHeight: '100%',
        background: 'var(--ant-color-bg-layout)',
        ...getBackdropStyle(variant),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * 背景层的 CSS。
 *
 * ⚠️ **拆出来是为了降复杂度** ——
 *   biome 的 `noExcessiveCognitiveComplexity` 限制 15。
 *
 * @param variant 变体
 * @returns 样式
 */
export function getBackdropStyle(variant: BackdropVariant): CSSProperties {
  if (variant === 'none') return {};

  const primary = 'var(--ant-color-primary)';
  const info = 'var(--ant-color-info)';

  if (variant === 'vivid') {
    return {
      // ⚠️ **双色光晕 + 底部弥散 + 细网格** —— 首页/营销页用
      backgroundImage: `
        radial-gradient(ellipse 72% 46% at 12% -6%, color-mix(in srgb, ${primary} 26%, transparent), transparent 62%),
        radial-gradient(ellipse 56% 40% at 88% -2%, color-mix(in srgb, ${info} 18%, transparent), transparent 58%),
        radial-gradient(ellipse 120% 55% at 50% 108%, color-mix(in srgb, ${primary} 12%, transparent), transparent 68%),
        linear-gradient(to right, color-mix(in srgb, ${primary} 3%, transparent) 1px, transparent 1px),
        linear-gradient(to bottom, color-mix(in srgb, ${primary} 3%, transparent) 1px, transparent 1px)
      `,
      backgroundSize: 'auto, auto, auto, 40px 40px, 40px 40px',
      backgroundAttachment: 'fixed',
    };
  }

  return {
    // ⚠️ **标准双光晕 + 细网格** —— 左上主色 + 右上信息色
    backgroundImage: `
      radial-gradient(ellipse 64% 40% at 14% -5%, color-mix(in srgb, ${primary} 20%, transparent), transparent 58%),
      radial-gradient(ellipse 50% 34% at 90% -3%, color-mix(in srgb, ${info} 13%, transparent), transparent 55%),
      linear-gradient(to right, color-mix(in srgb, ${primary} 2%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in srgb, ${primary} 2%, transparent) 1px, transparent 1px)
    `,
    backgroundSize: 'auto, auto, 40px 40px, 40px 40px',
    backgroundAttachment: 'fixed',
  };
}

/**
 * 细网格背景。
 *
 * ⚠️ **「几乎看不见」是关键** ——
 *   网格太明显会显得像工程图，太淡又没质感。
 *   ⚠️ **这里的透明度只有 0.025** —— 刚好能在大面积上看出质感。
 *
 * @param size 网格尺寸（px）
 * @param color 网格线颜色
 * @returns 样式
 */
export function gridBackdropStyle(size = 40, color = 'var(--ant-color-primary)'): CSSProperties {
  return {
    backgroundImage: `
      repeating-linear-gradient(
        0deg,
        transparent,
        transparent ${size - 1}px,
        color-mix(in srgb, ${color} 3%, transparent) ${size - 1}px,
        color-mix(in srgb, ${color} 3%, transparent) ${size}px
      ),
      repeating-linear-gradient(
        90deg,
        transparent,
        transparent ${size - 1}px,
        color-mix(in srgb, ${color} 3%, transparent) ${size - 1}px,
        color-mix(in srgb, ${color} 3%, transparent) ${size}px
      )
    `,
  };
}
