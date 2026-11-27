/**
 * 氛围层组件 —— 大面积的光与流动。
 *
 * 为什么需要它
 *   组件级的动效（按钮涟漪、弹窗入场）解决的是
 *   「点下去有反馈」。但整个界面还需要一层「氛围」——
 *   让大页面不空、不呆。
 *
 *   这一层的东西都是「大面积、低频、克制」的：
 *   极光背景、网格底、聚光、噪点、扫描线。
 */

'use client';

import type { ReactNode } from 'react';

/**
 * 氛围类型。
 *
 * - `aurora`    两团柔光（右上 + 左下），最通用
 * - `grid`      网格底，技术感
 * - `spotlight` 顶部打下来的一束光
 * - `noise`     噪点，去掉纯色的塑料感
 * - `scanlines` 扫描线
 * - `corners`   双角光晕
 * - `none`      关闭
 */
export type AtmosphereVariant =
  | 'aurora'
  | 'grid'
  | 'spotlight'
  | 'noise'
  | 'scanlines'
  | 'corners'
  | 'none';

export interface AtmosphereProps {
  /** 氛围类型。 */
  variant?: AtmosphereVariant | undefined;
  /**
   * 是否播放动画。
   *
   * 默认 `true` —— 极光会「呼吸」，网格会「漂移」。
   */
  animated?: boolean | undefined;
  className?: string | undefined;
  children?: ReactNode | undefined;
}

/**
 * 氛围层容器。
 *
 * ⚠️ **它靠 `::before` 伪元素画光** ——
 *   所以内容的层级要靠 `isolation: isolate` 处理（CSS 里已经做了）。
 *
 * @param props the component props
 * @returns the wrapped markup
 */
export function Atmosphere({
  variant = 'aurora',
  animated = true,
  className,
  children,
}: AtmosphereProps) {
  const classes = [
    `ss-atmosphere-${variant}`,
    // ⚠️ **只有极光和网格有动画变体** —— ⚠️ **其它几个本来就不动**。
    animated && (variant === 'aurora' || variant === 'grid')
      ? `ss-atmosphere-${variant}-animated`
      : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
}
