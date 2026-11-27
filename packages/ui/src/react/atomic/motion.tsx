/**
 * 交互动效组件 —— 悬停、按下、指针跟随。
 *
 * 与氛围层的区别
 *   氛围层：大面积、低频、装饰
 *   交互层：小范围、高频、反馈
 */

'use client';

import { type ReactNode, useCallback, useRef } from 'react';

export interface PointerGlowProps {
  /**
   * 光晕跟随指针。
   *
   * ⚠️ **为什么用 CSS 变量而不是直接改 style** ——
   *   直接改 style 会触发 React 重渲染，
   *   ⚠️ **而 pointermove 每秒能触发几十次**。
   *   用 ref 直接写 CSS 变量，⚠️ **完全不触发渲染**。
   */
  className?: string | undefined;
  children?: ReactNode | undefined;
}

/**
 * 指针跟随光晕。
 *
 * 鼠标靠近时，组件内部出现一团柔和的主色光。
 *
 * @param props the component props
 * @returns the wrapped markup
 */
export function PointerGlow({ className, children }: PointerGlowProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = `${event.clientX - rect.left}px`;
    const y = `${event.clientY - rect.top}px`;

    // ⚠️ **直接写 CSS 变量** —— ⚠️ **不走 setState，⚠️ **所以不会重渲染**。
    element.style.setProperty('--ss-pointer-x', x);
    element.style.setProperty('--ss-pointer-y', y);
  }, []);

  const classes = ['ss-pointer-glow', className ?? null].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={classes} onPointerMove={handleMove}>
      {children}
    </div>
  );
}
