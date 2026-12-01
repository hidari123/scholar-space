/*
 * 底部操作栏 —— 「平时融入背景，滚动时毛玻璃吸底」。
 *
 * ======================================================================
 * 为什么需要这个
 * ======================================================================
 *
 * 用户反馈：「这个效果还是不对，为什么创建这行会凸出来，
 * 我希望的是 日常融入背景 不突兀，需要滚动的时候毛玻璃 fix 在最下面」。
 *
 * ======================================================================
 * 根因：sticky 定位错了容器
 * ======================================================================
 *
 * 实测：
 * ```
 * footer 的定位链：
 *   .ss-page-container    position: relative   height: 638
 *   .ss-page-shell        position: relative   height: 708   （overflow: hidden）
 *
 * 真正的滚动容器：
 *   .ss-site-main         height: 5600         （scrollHeight == height，它不滚）
 *   window               才是真正在滚的
 * ```
 *
 * 所以 `position: sticky; bottom: 0` 贴的是「708px 高的内框底边」，
 * 不是「用户看到的视口底边」——
 * 结果它就「凸」在页面中间，像一块悬空的板子。
 *
 * ======================================================================
 * 解法：两件事
 * ======================================================================
 *
 * ① `position: fixed` —— 贴真正的视口底边；
 * ② `data-scrolled` 状态 —— 平时完全透明（融入背景），
 *    滚动时才「亮」出毛玻璃。
 */

'use client';

import * as React from 'react';

/**
 * 滚动状态 —— 返回「是否已经滚下去」。
 *
 * 为什么监听的是 `window` ——
 * 实测真正的滚动容器是 `window`（`.ss-site-main` 的
 * `scrollHeight == height`，它根本不滚）。
 * 所以监听 `window` 的 `scroll`。
 * 但也要兜住「内部滚动容器」——各站可能有不同的布局，
 * 所以额外监听捕获阶段的 `scroll`（`scroll` 不冒泡，但捕获阶段能收到）。
 *
 * @param threshold 触发阈值（滚过多少像素算「滚动了」）
 * @returns 是否已滚动
 */
export function useScrolled(threshold = 8): boolean {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = (): void => {
      // 阈值 —— 避免「差 1px 也触发」导致的抖动。
      if (window.scrollY > threshold) {
        setScrolled(true);
        return;
      }

      // 兜底：内部滚动容器 ——
      // 有些布局内容区自己滚（`overflow-y: auto`）。
      const main = document.querySelector('.ss-site-main');
      if (main && main.scrollTop > threshold) {
        setScrolled(true);
        return;
      }

      setScrolled(false);
    };

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    // 捕获阶段 —— 理由见上面的注释。
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [threshold]);

  return scrolled;
}

/**
 * 底部栏的水平对齐 —— 返回「内容区的左右边界」。
 *
 * 为什么需要这个 ——
 * `position: fixed` 默认是「相对视口」的，
 * 而内容区可能有侧栏、可能限宽居中。
 * 不对齐的话，操作栏会横跨整个屏幕，和内容对不上。
 *
 * 解法 —— 量出内容区的边界，写成 CSS 变量，
 * CSS 拿去做 `left` / `right`。
 *
 * @param ref 内容区的 ref
 * @returns 左右边界（相对视口的像素值）
 */
export function useFooterBounds(ref: React.RefObject<HTMLElement | null>): {
  left: number;
  right: number;
} {
  const [bounds, setBounds] = React.useState({ left: 0, right: 0 });

  React.useEffect(() => {
    const measure = (): void => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      // 用 `viewportWidth - right` 而不是 `rect.right` ——
      // 因为 `rect.right` 是「元素右边到视口左边」的距离，
      // 而我们要的是「右边留多少」。
      setBounds({
        left: Math.round(rect.left),
        right: Math.round(window.innerWidth - rect.right),
      });
    };

    measure();

    window.addEventListener('resize', measure);
    // 捕获阶段 —— 内部容器滚动/尺寸变化也要重算。
    window.addEventListener('scroll', measure, { passive: true, capture: true });

    // ResizeObserver —— 侧栏折叠会改变内容区宽度，
    // 但不会触发 `window` 的 `resize`。
    const el = ref.current;
    const observer = el ? new ResizeObserver(measure) : null;
    if (el && observer) observer.observe(el);

    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, { capture: true });
      observer?.disconnect();
    };
  }, [ref]);

  return bounds;
}

/**
 * 底部栏的水平对齐 —— **量的是「自己的父容器」**。
 *
 * 为什么和 `useFooterBounds` 分开 ——
 * `useFooterBounds` 量的是「传进来的 ref」，
 * **而一页上可能有多个 `PageContainer`**（**演示页就有 5 个**）。
 * **如果共用一个 ref，底部栏会对齐到「第一个」容器**，
 * **而不是「自己所属的那个」**。
 *
 * **实测踩过**：**演示页的底部栏跑到 x=459**，
 * **而它自己的内容在 x=233**。
 *
 * 解法 —— **同时传两个 ref**：
 * **内容容器的 ref**（**用来量对齐边界**）
 * **和 **footer 自己的 ref**（**用来触发重测**）。
 *
 * **为什么 footer 要 Portal** ——
 * `.ss-page-shell-content` 上有 `backdrop-filter`，
 * **那会给 `position: fixed` 的后代创造新的包含块**，
 * **footer 的 `left` / `right` 就不是相对视口了**。
 * Portal 把它搬到 `body` 下，重新回到视口坐标系。
 *
 * @returns 边界和 footer 的 ref
 */
export function useSelfFooterBounds(contentRef: React.RefObject<HTMLElement | null>): {
  bounds: { left: number; right: number };
  footerRef: React.RefObject<HTMLDivElement | null>;
} {
  const [bounds, setBounds] = React.useState({ left: 0, right: 0 });
  const footerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const measure = (): void => {
      //  ** 量「内容容器」** ——  **底部栏要跟内容对齐**。
      const el = contentRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      setBounds({
        left: Math.round(rect.left),
        right: Math.round(window.innerWidth - rect.right),
      });
    };

    measure();

    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true, capture: true });

    //  ** ResizeObserver ** ——
    //  ** 侧栏折叠、内容宽度变化  都不会触发 `window` 的 `resize`**。
    const el = contentRef.current;
    const observer = el ? new ResizeObserver(measure) : null;
    if (el && observer) observer.observe(el);

    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, { capture: true });
      observer?.disconnect();
    };
  }, [contentRef]);

  return { bounds, footerRef };
}
