/**
 * L6 移动端 —— 断点检测 + 响应式契约。
 *
 * ⚠️ **为什么需要自己写** ——
 *   AntD 的 `Grid` 只管栅格，**没有「当前是不是手机」的 hook**，
 *   ⚠️ **而我们的组件需要在「桌面形态」和「移动形态」之间切换**：
 *   · `Modal` → 底部全屏弹层
 *   · `Drawer` → `BottomSheet`
 *   · `Table` → `CardList`
 *   · 侧栏 → 抽屉
 *
 * ⚠️ **和 AntD 的断点对齐** ——
 *   我们用同一套 `xs/sm/md/lg/xl`，
 *   这样 `Row`/`Col` 的 `span` 和我们的判断不会打架。
 */

/**
 * ⚠️ **Why this file is a Client Component** ——
 *   ⚠️ It uses useSyncExternalStore —— 断点订阅.
 *
 *   ⚠️ **Without the directive, a server component that imports this
 *   ⚠️ file fails under Next.js RSC:
 *   ⚠️   "You're importing a module that depends on `useState` into a
 *   ⚠️    React Server Component module."
 */
'use client';

import * as React from 'react';

/** 断点名称。 */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

/**
 * 各断点的最小宽度（px）。
 *
 * ⚠️ **和 AntD 对齐** ——
 * AntD 的 `xs=480` `sm=576` `md=768` `lg=992` `xl=1200` `xxl=1600`。
 * ⚠️ **但我们的 `xs` 起点是 0** —— 因为「小于 480」也是手机，
 *   只是超大手机。
 */
export const BREAKPOINTS: Record<Breakpoint, number> = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
};

/**
 * 「移动端」的判定阈值。
 *
 * ⚠️ **为什么是 `md`（768px）** ——
 * 768px 以下是平板竖屏和手机，⚠️ **表格放不下、侧栏太挤**，
 * 应该用移动形态。
 * ⚠️ **768px 以上是平板横屏和电脑**，桌面形态够用。
 */
export const MOBILE_MAX_WIDTH = BREAKPOINTS.md;

/**
 * 断点查询结果。
 */
export interface BreakpointState {
  /** 当前断点。 */
  current: Breakpoint;
  /** 是否是移动端（< 768px）。 */
  isMobile: boolean;
  /** 是否是平板（768~991px）。 */
  isTablet: boolean;
  /** 是否是桌面（≥ 992px）。 */
  isDesktop: boolean;
  /** 是否是宽屏（≥ 1200px）。 */
  isWide: boolean;
  /** 视口宽度。 */
  width: number;
}

/**
 * 读当前断点。
 *
 * ⚠️ **SSR 安全** ——
 *   `useSyncExternalStore` 的 `getServerSnapshot` 返回默认值，
 *   ⚠️ **服务端渲染时不会有 hydration 不匹配**。
 *
 * @returns 断点状态
 */
export function useBreakpoint(): BreakpointState {
  const width = useViewportWidth();

  const state = React.useMemo<BreakpointState>(() => {
    const current = resolveBreakpoint(width);
    return {
      current,
      isMobile: width < MOBILE_MAX_WIDTH,
      isTablet: width >= MOBILE_MAX_WIDTH && width < BREAKPOINTS.lg,
      isDesktop: width >= BREAKPOINTS.lg,
      isWide: width >= BREAKPOINTS.xl,
      width,
    };
  }, [width]);

  return state;
}

/**
 * 读视口宽度。
 *
 * ⚠️ **用 `useSyncExternalStore`** ——
 *   React 18 官方推荐的「订阅外部数据」方式，
 *   ⚠️ **不会在并发渲染下撕裂**（用 `useState` + `resize` 监听会有这个问题）。
 *
 * @returns 视口宽度（px）
 */
export function useViewportWidth(): number {
  return React.useSyncExternalStore(subscribeResize, getViewportWidth, getServerWidth);
}

/**
 * 内部 —— 订阅窗口尺寸变化。
 */
function subscribeResize(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;

  window.addEventListener('resize', callback);
  window.addEventListener('orientationchange', callback);
  return () => {
    window.removeEventListener('resize', callback);
    window.removeEventListener('orientationchange', callback);
  };
}

/**
 * 内部 —— 取视口宽度。
 */
function getViewportWidth(): number {
  if (typeof window === 'undefined') return BREAKPOINTS.lg;
  return window.innerWidth;
}

/**
 * 内部 —— 服务端快照（SSR）。
 *
 * ⚠️ **固定返回桌面宽度** —— 服务端不知道客户端的屏幕，
 *   ⚠️ **猜一个「最常见」的**（桌面），避免 hydration 不匹配。
 */
function getServerWidth(): number {
  return BREAKPOINTS.lg;
}

/**
 * 内部 —— 由宽度推出断点。
 *
 * @param width 视口宽度
 * @returns 断点名称
 */
function resolveBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS.xxl) return 'xxl';
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  if (width >= BREAKPOINTS.sm) return 'sm';
  return 'xs';
}

/**
 * 判断是否移动端（简写）。
 *
 * ⚠️ **组件里最常用的判断** —— `isMobile ? <BottomSheet/> : <Drawer/>`
 *
 * @returns 是否移动端
 */
export function useIsMobile(): boolean {
  return useBreakpoint().isMobile;
}

/**
 * 移动端的安全区。
 *
 * ⚠️ **iPhone 刘海屏 / 底部横条** ——
 *   固定底部的操作栏不加安全区会被系统横条挡住。
 */
export const SAFE_AREA = {
  top: 'env(safe-area-inset-top, 0px)',
  right: 'env(safe-area-inset-right, 0px)',
  bottom: 'env(safe-area-inset-bottom, 0px)',
  left: 'env(safe-area-inset-left, 0px)',
} as const;

/**
 * 底部安全区高度（用于固定底栏的 padding）。
 */
export const SAFE_AREA_BOTTOM_PADDING = 'calc(12px + env(safe-area-inset-bottom, 0px))';
