'use client';

import type { ReactNode } from 'react';

import { FadeIn } from '../../motion/primitives';

/**
 * ⭐ **页面进入动效** —— 规范：「切页面有 feel」。
 *
 * ⚠️ **为什么单独抽一个组件** ——
 * ⚠️ **⚠️ 页面动效有 3 种用法**：
 * ⚠️ **① 路由级切换**（⚠️ **整个页面淡入**）
 * ⚠️ **② 区块级入场**（⚠️ **标题栏、内容区依次浮现**）
 * ⚠️ **③ 元素级微动效**（⚠️ **按钮、卡片悬停**）
 * ⚠️ **⚠️ 本组件负责 ①**（⚠️ **② 由各页面骨架自己用 `FadeIn`**）。
 *
 * ⚠️ **为什么用「淡入 + 上移 8px」，⚠️ **而不是「淡入 + 缩放」** ——
 * ⚠️ **缩放会让整个页面「弹一下」，⚠️ **很廉价**；
 * ⚠️ **⚠️ **上移 8px + 淡入是「内容在就位」的暗示**，⚠️ **更高级**。
 */
export interface PageTransitionProps {
  /** 页面内容。 */
  children?: ReactNode;
  /** 进入延迟（毫秒）。 */
  delay?: number | undefined;
  /** 额外类名。 */
  className?: string | undefined;
}

/**
 * ⭐ **页面进入动效** —— ⚠️ **套在路由元素外面就有「切页面有 feel」**。
 *
 * ```tsx
 * // React Router
 * <Route element={<PageTransition><Outlet /></PageTransition>}>
 * ```
 */
export function PageTransition({ children, delay = 0, className }: PageTransitionProps) {
  return (
    <FadeIn delay={delay}>
      <div className={['ss-page-transition', className ?? ''].filter(Boolean).join(' ')}>
        {children}
      </div>
    </FadeIn>
  );
}
