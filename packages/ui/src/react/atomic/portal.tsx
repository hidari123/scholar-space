/*
 * Portal —— 把内容渲染到 `document.body`。
 *
 * ======================================================================
 * 为什么需要这个
 * ======================================================================
 *
 * `position: fixed` 的包含块**默认是视口**，
 * **但只要祖先里有 `transform` / `filter` / `backdrop-filter` /
 * `will-change` / `contain`， 那个祖先就会变成包含块**。
 *
 * 实测踩过 ——
 * `.ss-page-shell-content` 上有 `backdrop-filter: blur(24px)`，
 * 于是底部操作栏（`position: fixed`）的 `left` / `right`
 * **是相对那个盒子算的，不是相对视口**：
 *
 * ```
 * 视口        1500
 * .ss-page-shell-content   x=229  w=1220
 * 底部栏想贴的左边   459  （相对视口）
 * 结果算出来     229 + 459 = 688   （偏了 459px）
 * ```
 *
 * 解法 —— **用 Portal 把内容搬到 `body` 下**，
 * **让它重新回到视口坐标系**。
 *
 * ======================================================================
 * SSR 安全
 * ======================================================================
 *
 * 服务端没有 `document`，所以 Portal **只在客户端渲染**。
 * 这意味着：
 *
 * - 服务端输出里**没有** portal 内容；
 * - 客户端首帧会**补上**它。
 *
 * **对底部操作栏来说没问题** —— 它是「滚动时才出现」的，
 * **平时完全透明**，**补上时用户看不见**。
 *
 * **但对「服务端就应该有」的可见内容，不能用 Portal。**
 */

'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

export interface PortalProps {
  /** 要渲染的内容。 */
  children: React.ReactNode;
  /** 挂载点（默认 `document.body`）。 */
  container?: HTMLElement | null | undefined;
  className?: string | undefined;
}

/**
 * Portal —— 把 children 渲染到 `document.body`。
 *
 * @param props 组件属性
 * @returns 渲染结果（客户端挂载后才有内容）
 */
export function Portal({ children, container, className }: PortalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [target, setTarget] = React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    setMounted(true);
    setTarget(container ?? document.body);
  }, [container]);

  //  ** 服务端和首帧都不渲染 ** ——
  //  ** `document` 在服务端不存在**，
  //  ** 而且「先空后有」会造成布局跳动**。
  if (!mounted || !target) return null;

  const node = className
    ? React.createElement('div', { className, style: { display: 'contents' } }, children)
    : children;

  return createPortal(node, target);
}
