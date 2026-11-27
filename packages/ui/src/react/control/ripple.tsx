/**
 * ⭐ **点击光圈（ripple）** —— 自研实现。
 *
 * ⚠️ **⚠️ 为什么不用 AntD 的 wave** ——
 *   实测（V3 排查，React 19 + AntD v5.29.3）：
 *   ```
 *   ❌ 点击时按钮内 0 次 DOM 变化（MutationObserver 抓到空数组）
 *   ❌ 600ms 内找不到任何 .ant-wave 元素
 *   ❌ --wave-color / --ant-motion-duration-slow 都是空
 *   ❌ AntD 的 onClick 判断条件全部通过（不是 disabled/可见性问题）
 *   ```
 *   ⚠️ **AntD v5 的 wave 依赖 `unstableSetRender`** ——
 *   ⚠️ **React 19 移除了 `ReactDOM.render`**，
 *   ⚠️ **官方补丁 `@ant-design/v5-patch-for-react-19` 在我们的构建里也没生效**。
 *
 * ✅ **自研的好处** ——
 *   · ⚠️ **完全可控**（颜色/尺寸/时长按主题定制）
 *   · ⚠️ **不依赖 AntD 内部实现**
 *   · ⚠️ **体积小**（一个 `<span>` + CSS 动画）
 *   · ⚠️ **能用 `prefers-reduced-motion` 优雅降级**
 *
 * ⚠️ **⚠️ 为什么是「受控组件」** ——
 *   ⚠️ **点击事件必须挂在真正的 `<button>` 上** ——
 *   ⚠️ **① 语义正确**（⚠️ **`<span>` 不是按钮**）；
 *   ⚠️ **② Biome 的 `noStaticElementInteractions` 会报错**；
 *   ⚠️ **③ 点击坐标要相对按钮算**（⚠️ **光圈才知道从哪扩散**）。
 *   ✅ **所以 `Button` 负责监听，`Ripple` 只负责「画」**。
 */

'use client';

import { type ReactNode, useCallback, useRef, useState } from 'react';

/** 光圈的存活时长（ms）—— ⚠️ **要和 CSS 动画时长一致**。 */
export const RIPPLE_DURATION = 600;

/** 光圈的状态。 */
export interface RippleState {
  /** 相对按钮左上角的 x 坐标（px）。 */
  x: number;
  /** 相对按钮左上角的 y 坐标（px）。 */
  y: number;
  /** 唯一 key —— ⚠️ **每次点击都要换，⚠️ **不然 React 不会重新触发动画**。 */
  key: number;
}

export interface RippleProps {
  /** 光圈状态 —— ⚠️ **为 null 时不渲染**。 */
  ripple: RippleState | null;
  /** 光圈颜色。 */
  color?: string | undefined;
  /** 圆角（px）—— ⚠️ **光圈要跟按钮一致**。 */
  radius?: number | undefined;
  /** 按钮的内容。 */
  children?: ReactNode;
}

/**
 * 光圈 —— **挂在按钮内部**。
 *
 * ⚠️ **用法** ——
 * ```
 * <button onClickCapture={...}>
 *   <Ripple ripple={state} />
 *   {children}
 * </button>
 * ```
 */
export function Ripple({ ripple, color, radius = 8, children }: RippleProps) {
  return (
    <>
      {/* ⚠️ **光圈本体** —— ⚠️ **纯展示，⚠️ **不监听任何事件** */}
      {ripple ? (
        <span
          key={ripple.key}
          aria-hidden
          className="ss-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            borderRadius: radius,
            ...(color ? { backgroundColor: color } : {}),
          }}
        />
      ) : null}
      {children}
    </>
  );
}

/**
 * ⭐ **光圈控制器** —— ⚠️ **在按钮组件里用这个 hook**。
 *
 * ⚠️ **⚠️ 为什么用 hook 而不是「在 Button 里写一堆逻辑」** ——
 *   ⚠️ **这样别的组件（输入框、卡片…）也能复用光圈**。
 *
 * @param disabled ⚠️ **禁用时（⚠️ **含 loading**）不产生光圈**
 */
export function useRipple(disabled: boolean): {
  ripple: RippleState | null;
  spawn: (x: number, y: number) => void;
} {
  const [ripple, setRipple] = useState<RippleState | null>(null);
  const keyRef = useRef(0);

  const spawn = useCallback(
    (x: number, y: number) => {
      if (disabled) return;

      keyRef.current += 1;
      setRipple({ x, y, key: keyRef.current });

      // ⚠️ **动画结束后移除** ——
      // ⚠️ **⚠️ 必须等「动画结束」，⚠️ **不能立刻删**
      // ⚠️ **否则光圈会「闪一下就没了」**。
      window.setTimeout(() => {
        setRipple(null);
      }, RIPPLE_DURATION);
    },
    [disabled],
  );

  return { ripple, spawn };
}
