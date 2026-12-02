/* *
 * L6 移动端—— 断点检测 + 响应式契约。
 *
 * **为什么需要自己写**——
 *   AntD 的 `Grid` 只管栅格，**没有「当前是不是手机」的 hook**，
 * **而我们的组件需要在「桌面形态」和「移动形态」之间切换**：
 *   · `Modal` → 底部全屏弹层
 *   · `Drawer` → `BottomSheet`
 *   · `Table` → `CardList`
 *   · 侧栏 → 抽屉
 *
 * **和 AntD 的断点对齐**——
 *   我们用同一套 `xs/sm/md/lg/xl`，
 *   这样 `Row`/`Col` 的 `span` 和我们的判断不会打架。
 */

/* *
 * **Why this file is a Client Component**——
 *    It uses useSyncExternalStore—— 断点订阅.
 *
 * **Without the directive, a server component that imports this
 *    file fails under Next.js RSC:
 *      "You're importing a module that depends on `useState` into a
 *       React Server Component module."
 */
'use client';

import * as React from 'react';

/*
 * 断点定义搬到了 `tokens/breakpoints.ts`——
 *
 * 为什么——
 * 断点要在两个地方用，而且必须一致：
 *   JS 判断（`useBreakpoint()`）—— 决定「渲染什么结构」；
 *   CSS 查询（`@media`）—— 决定「怎么排版」。
 *
 * 之前定义在这里，结果页面层和布局层不敢用——
 * 「移动端组件」是可选的，「布局」是必须的，
 * 把地基放在一个可选模块里，架构上说不通。
 *
 * 这里只做转发，保持原有 import 路径可用。
 */
import { BREAKPOINTS, type Breakpoint, MOBILE_MAX_WIDTH } from '../../tokens/breakpoints';

export type { Breakpoint };
export { BREAKPOINTS, MOBILE_MAX_WIDTH };

/* *
 * 断点查询结果。
 */
export interface BreakpointState {
  /** 当前断点。*/
  current: Breakpoint;
  /** 是否是移动端（< 768px）。*/
  isMobile: boolean;
  /** 是否是平板（768~991px）。*/
  isTablet: boolean;
  /** 是否是桌面（≥ 992px）。*/
  isDesktop: boolean;
  /** 是否是宽屏（≥ 1200px）。*/
  isWide: boolean;
  /** 视口宽度。*/
  width: number;
}

/* *
 * 读当前断点。
 *
 * **SSR 安全**——
 *   `useSyncExternalStore` 的 `getServerSnapshot` 返回默认值，
 * **服务端渲染时不会有 hydration 不匹配**。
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

/* *
 * 读视口宽度。
 *
 * **用 `useSyncExternalStore`**——
 *   React 18 官方推荐的「订阅外部数据」方式，
 * **不会在并发渲染下撕裂**（用 `useState` + `resize` 监听会有这个问题）。
 *
 * @returns 视口宽度（px）
 */
export function useViewportWidth(): number {
  return React.useSyncExternalStore(subscribeResize, getViewportWidth, getServerWidth);
}

/* *
 * 内部—— 订阅窗口尺寸变化。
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

/* *
 * 内部—— 取视口宽度。
 */
function getViewportWidth(): number {
  if (typeof window === 'undefined') return BREAKPOINTS.lg;
  return window.innerWidth;
}

/* *
 * 内部—— 服务端快照（SSR）。
 *
 * **固定返回桌面宽度**—— 服务端不知道客户端的屏幕。
 *
 * **这只是「第一帧」的猜测 **
 * —— **客户端首帧必须跟它一致**，
 * **否则「按宽度改 DOM」的组件会 hydration 不匹配**。
 *
 * **要按宽度改 DOM 的组件，必须用 `useIsHydrated()`**。
 */
function getServerWidth(): number {
  return BREAKPOINTS.lg;
}

/**
 * 判断「是否已经 hydration 完成」。
 *
 * ======================================================================
 * 为什么需要它
 * ======================================================================
 *
 * **SSR 阶段服务端不知道客户端的屏幕宽度**，
 * **所以任何「按宽度改 DOM 结构」的写法都会 hydration 不匹配**。
 *
 * **实测踩过（/dev/layout 报 React #418）**：
 * ```
 * 服务端：getServerWidth() = 992 → 侧栏展开（完整文字）
 * 客户端：innerWidth = 600      → 侧栏折叠（只留首字）
 * ```
 *
 * **「折叠时只留首字」是 DOM 结构的变化**，
 * **CSS 做不到**（文字内容变了，不是样式变了）。
 *
 * ======================================================================
 * 两种正确的做法
 * ======================================================================
 *
 * **① 优先用 CSS** ——
 * **「变窄」「隐藏」这类纯排版变化，一律交给 `@media`**。
 * **这样 DOM 不变，永远不会不匹配**。
 *
 * **② 结构必须变时，用本 hook 兜底** ——
 * ```
 * const hydrated = useIsHydrated();
 * const isMobile = hydrated && useIsMobile();
 * ```
 *
 * **首帧（hydration）之后才切**——
 * **代价是「首帧是宽屏版，闪一下再变窄」**，
 * **但比 hydration 报错强**。
 *
 * @returns 是否已经 hydration 完成
 */
export function useIsHydrated(): boolean {
  return React.useSyncExternalStore(
    // 订阅：永远不触发（只在挂载时变一次）
    () => () => undefined,
    // 客户端快照：true
    () => true,
    // 服务端快照：false
    () => false,
  );
}

/* *
 * 内部—— 由宽度推出断点。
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

/* *
 * 判断是否移动端（简写）。
 *
 * **组件里最常用的判断**—— `isMobile ? <BottomSheet/> : <Drawer/>`
 *
 * @returns 是否移动端
 */
export function useIsMobile(): boolean {
  return useBreakpoint().isMobile;
}

/* *
 * 移动端的安全区。
 *
 * **iPhone 刘海屏 / 底部横条**——
 *   固定底部的操作栏不加安全区会被系统横条挡住。
 */
export const SAFE_AREA = {
  top: 'env(safe-area-inset-top, 0px)',
  right: 'env(safe-area-inset-right, 0px)',
  bottom: 'env(safe-area-inset-bottom, 0px)',
  left: 'env(safe-area-inset-left, 0px)',
} as const;

/* *
 * 底部安全区高度（用于固定底栏的 padding）。
 */
export const SAFE_AREA_BOTTOM_PADDING = 'calc(12px + env(safe-area-inset-bottom, 0px))';
