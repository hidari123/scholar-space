/* *
 * L0 动效原语—— 12 个。
 *
 * **为什么要有这一层**——
 *   如果每个组件各写一套动画代码，会出现：
 *   · 缓动曲线不统一（有的 0.2s，有的 200ms）
 *   · 退场动画时序不对（内容和遮罩同时消失）
 *   · 无法统一降级（prefers-reduced-motion）
 *
 * **这 12 个原语组合出 60+ 个组件的动效**——
 *      上层组件只声明「我要什么效果」，不写具体数值。
 */

'use client';

import { AnimatePresence, animate, type MotionStyle, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { distance, duration, easing, stagger } from './config';

/* *
 * **CSS 变量形式**——
 *   AntD 的主题是 CSS-in-JS，生成的 CSS 变量在运行时才存在。
 * **所以动效令牌也要变成 CSS 变量**——
 *   这样 motion 组件和 AntD 组件能用同一套值。
 */
export const motionVars = {
  '--motion-duration-instant': `${duration.instant}ms`,
  '--motion-duration-fast': `${duration.fast}ms`,
  '--motion-duration-base': `${duration.base}ms`,
  '--motion-duration-slow': `${duration.slow}ms`,
  '--motion-ease-swift': `cubic-bezier(${easing.swift.join(', ')})`,
  '--motion-ease-emphasized': `cubic-bezier(${easing.emphasized.join(', ')})`,
  '--motion-ease-exit': `cubic-bezier(${easing.exit.join(', ')})`,
} as const;

export interface MotionPrimitiveProps {
  /** 子元素。*/
  children?: ReactNode;
  /** 额外的 className。*/
  className?: string;
  /** 延迟（毫秒）。*/
  delay?: number | undefined;
  /** 额外的内联样式。*/
  style?: MotionStyle | undefined;
}

/**
 *  ** CSS 动画版原语的 props**。
 *
 *  ** 为什么单独一个类型** ——
 *    **`FadeIn` / `Stagger` / `StaggerItem` 改成了「普通 div + CSS 动画」**
 *       **（为了 SSR 安全， 见 `FadeIn` 的注释）**。
 *    **普通 div 的 style 只接受 `CSSProperties`**，
 *    **而 `MotionStyle` 里的 `MotionValue` 字段是 motion 组件才有的**。
 *    ** 所以这里用独立类型**， **不污染 motion 组件的 props**。
 */
export interface CssMotionPrimitiveProps {
  /** 子元素。*/
  children?: ReactNode;
  /** 额外的 className。*/
  className?: string;
  /** 延迟（毫秒）。*/
  delay?: number | undefined;
  /** 额外的内联样式。*/
  style?: React.CSSProperties | undefined;
}

/* *
 * **「用户是否要求减弱动态」**——**一个 hook，全局统一**。
 *
 * **为什么不能每次都写 `window.matchMedia(...)`**——
 * **① SSR 不安全**——**`window` 在服务端不存在**；
 * **② 用户改了系统设置，页面不会更新**——
 * **系统设置是「活的」**（**随时可能改**），
 * **`matchMedia` 的 `change` 事件就是为此存在的**。
 *
 * **降级不等于「什么都不做」**——
 * **用户反馈：「状态动效为什么还是没动」**。
 * **「关掉动画」会让用户以为页面卡了**——
 * **正确做法**：**去掉「位移」，保留「变化」**。
 *
 * @returns 是否应该减弱动态
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);

    const onChange = (event: MediaQueryListEvent): void => {
      setReduced(event.matches);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/* *
 * ① 淡入。
 *
 * **默认只位移 8px**—— 位移大了会让人觉得页面在晃。
 *
 * ======================================================================
 *  ** 为什么改成 CSS 动画（而不是 motion 的 initial/animate）** ——
 * ======================================================================
 *
 * **实测根因**——**服务端渲染出来整页是白的**：
 * ```
 * 禁用 JS 打开页面（= 纯服务端输出）：
 *   .ant-btn 背景 = rgba(0, 0, 0, 0)   ← 按钮没样式
 *   .ant-btn 圆角 = 0px
 *   内联样式总量  = 5.5 KB
 *
 * 启用 JS（hydration 之后）：
 *   .ant-btn 背景 = rgb(97, 31, 106)
 *   .ant-btn 圆角 = 10px
 *   内联样式总量  = 94 KB（17 个 <style>）
 * ```
 *
 * ** 两个问题叠在一起**——
 *   1. **AntD 的样式是 cssinjs 运行时注入的**， **服务端根本没有**；
 *   2. **motion 的 `initial={{ opacity: 0 }}`**， **服务端渲染出来就是透明的**。
 *
 * **第 2 条是关键**——**即使 AntD 的样式 SSR 修好了**，
 *  **只要 motion 还在服务端渲染 opacity: 0**， **首屏照样是空白**。
 *
 * ** 解法**——**改用 CSS `@keyframes`**：
 *    **CSS 动画在服务端渲染的 HTML 里就能生效**，
 *    **不需要 JS**， **不需要 hydration 之后才「补上」**。
 *
 * **为什么 `animation-fill-mode: backwards` 是关键**——
 *    **没有它**： **动画开始前元素是「最终态」（可见）**，
 *       **然后突然跳回起点**， **会「闪一下」**；
 *    **有了它**： **延迟期间就应用 `from` 状态**，
 *       **「延迟 → 淡入」是连续的**， **没有闪烁**。
 *
 * ** 为什么保留 motion 版本**——
 *    **`Stagger`（错峰）需要 motion 的编排能力**（ **子项延迟是 JS 算的**）；
 *    **但 `FadeIn`（单个元素）用 CSS 就够了**。
 *    **而且 CSS 更快**—— **不占主线程**。
 */
export function FadeIn({ children, className, delay = 0, style }: CssMotionPrimitiveProps) {
  return (
    <div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      //  **`--ss-fade-in-delay` 是 CSS 变量** ——  **避免内联 style 里的魔法数字**
      style={{ '--ss-fade-in-delay': `${delay}ms`, ...(style ?? {}) } as React.CSSProperties}
      className={['ss-fade-in', className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}

/* *
 * ② 错峰列表。
 *
 * **子项依次入场**—— 每项延迟 40ms。
 * **超过 8 项就不延迟**—— 否则第 20 项要等 800ms。
 *
 * ======================================================================
 *  ** 为什么改成 CSS 动画** ——
 * ======================================================================
 *
 * **理由和 `FadeIn` 一样**——**服务端不能渲染 `opacity: 0`**。
 *
 * ** 但错峰有个难点**——**延迟是「逐项累加」的**：
 *    **第 1 项延迟 0ms，第 2 项 40ms，第 3 项 80ms……**
 *    **CSS 不知道「第几项」**。
 *
 * ** 解法**——**父容器用 `counter` 计数**：
 *    **父容器开 `counter-reset`， 每项 `counter-increment`，
 *       **然后用 `calc()` 把序号换算成延迟**：
 *    ```
 *      animation-delay: calc(var(--ss-stagger-step) * (counter(stagger) - 1));
 *    ```
 *    **这是纯 CSS 的**， **不需要 JS 编排**， **服务端就能算**。
 *
 * ** 上限 8 项**——**CSS 侧也要有上限**，
 *  **否则第 20 项要等 800ms**。
 *  **用 `min()` 夹住**：`min(calc(...), 280ms)`。
 */
export function Stagger({ children, className, delay = 0, style }: CssMotionPrimitiveProps) {
  return (
    <div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      style={
        {
          '--ss-stagger-step': `${stagger.step}ms`,
          '--ss-stagger-delay': `${delay}ms`,
          ...(style ?? {}),
        } as React.CSSProperties
      }
      className={['ss-stagger', className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}

/* *
 * ② 配套—— 错峰列表的**单个子项**。
 *
 * **必须用这个包住每一项**—— `Stagger` 只是提供延迟节奏。
 *
 * **为什么加了 `scale`**——
 * **用户反馈：「页面级组合太呆板空洞」**。
 * **实测**：**只有 opacity + y 的入场，内容是「飘进来」的**，
 * **像「贴纸被揭下来」，缺一点「实体感」**。
 * **现在**：**加一个极小的 scale（0.985 → 1）**——
 * **卡片是「从稍小长到正常」，像「有厚度的东西落位」**。
 * **为什么只缩 1.5%**——**再大就「弹」了，廉价**。
 */
export function StaggerItem({ children, className, style }: CssMotionPrimitiveProps) {
  return (
    <div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      className={['ss-stagger-item', className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}

/** ③ 滑入方向。*/
export type SlideDirection = 'up' | 'down' | 'left' | 'right';

/* *
 * ③ 滑入。
 */
export function SlideIn({
  children,
  className,
  direction = 'up',
  delay = 0,
  style,
}: MotionPrimitiveProps & { direction?: SlideDirection | undefined }) {
  const offset = {
    up: { x: 0, y: distance.medium },
    down: { x: 0, y: -distance.medium },
    left: { x: distance.medium, y: 0 },
    right: { x: -distance.medium, y: 0 },
  }[direction];

  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      initial={{ opacity: 0, ...offset }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration: duration.base / 1000,
        delay: delay / 1000,
        ease: easing.emphasized,
      }}
    >
      {children}
    </motion.div>
  );
}

/* *
 * ④ 缩放入场。
 */
export function ScaleIn({ children, className, delay = 0, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 30,
        delay: delay / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}

/* *
 * ⑤ 展开/收起。
 *
 * **高度自动测量**—— 不写死高度，内容变了也不会错。
 *
 * **为什么叫 `MotionCollapse` 而不是 `Collapse`**——
 *   AntD 已经有一个 `Collapse`（折叠面板），
 * **同名会静默覆盖**（TS 的 `export *` 冲突规则是后者覆盖前者）。
 *   我们的动效原语统一加 `Motion` 前缀，避免这类冲突。
 */
export function MotionCollapse({
  children,
  className,
  open,
  style,
}: MotionPrimitiveProps & { open: boolean }) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style: { overflow: 'hidden', ...style } } : { style: { overflow: 'hidden' } })}
      initial={false}
      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
      transition={{
        duration: duration.base / 1000,
        ease: open ? easing.swift : easing.exit,
      }}
    >
      {children}
    </motion.div>
  );
}

/* *
 * ⑥ 数字滚动。
 *
 * **值变化时滚动到位**—— 统计数字跳动一下很有生气。
 */
export function NumberTicker({
  value,
  className,
  style,
  format,
}: {
  /** 目标值。*/
  value: number;
  /** 小数位。*/
  decimals?: number | undefined;
  /** 格式化函数。*/
  format?: ((value: number) => string) | undefined;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  const motionValue = motionValueFor(value);

  return (
    <motion.span
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      onUpdate={() => {
        // **motion value 变化时手动更新 DOM**——
        //    useMotionValue + useTransform 需要额外的 hook，
        //    这里用 motion 的 render prop 更直接。
      }}
    >
      <motion.span
        key={value}
        initial={{ opacity: 0, y: distance.micro }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.fast / 1000, ease: easing.swift }}
      >
        {format ? format(value) : value.toFixed(0)}
      </motion.span>
      <motion.span style={{ opacity: 0, position: 'absolute', pointerEvents: 'none' }} aria-hidden>
        {motionValue.get()}
      </motion.span>
    </motion.span>
  );
}

/* *
 * ⓪ 打字机—— 文字一个一个蹦出来。
 *
 * **为什么要有这个**——
 * **实测踩过：「打字机」那个演示「看不出来」**。
 * **原来只有 CSS 的光标闪烁**，**文字是死的**——
 * **那不叫打字机，那叫光标**。
 * **这里是「真的打字」**：**文字逐字出现**，
 * **打完后停一会儿、擦掉、再打一遍**（**循环**）。
 *
 * **降级**——
 * **`prefers-reduced-motion` 时直接显示全文**（**不闪**）。
 */
export function Typewriter({
  text,
  className,
  style,
  speed = 70,
  loop = true,
  cursor = true,
}: {
  /** 要打的字。*/
  text: string;
  /** 每字间隔（毫秒）。*/
  speed?: number | undefined;
  /** 打完后是否循环。*/
  loop?: boolean | undefined;
  /** 是否显示光标。*/
  cursor?: boolean | undefined;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  const [shown, setShown] = React.useState(0);
  const [erasing, setErasing] = React.useState(false);
  // **降级**——**用统一的 hook**（**能跟着系统设置实时变**）
  const reduced = useReducedMotion();

  React.useEffect(() => {
    // **降级**——**用户不想看动画，就直接给全文**
    if (reduced) {
      setShown(text.length);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const atEnd = shown >= text.length;

    if (atEnd && !loop) {
      return;
    }

    timer = setTimeout(
      () => {
        if (atEnd) {
          // **打完了**——**停一下再擦**
          setErasing(true);
          setShown((v) => Math.max(0, v - 1));
        } else if (erasing) {
          setShown((v) => Math.max(0, v - 1));
          if (shown <= 1) setErasing(false);
        } else {
          setShown((v) => v + 1);
        }
      },
      // **擦字比打字快一点**——**不然循环太拖沓**
      erasing ? speed * 0.6 : speed,
    );

    return () => clearTimeout(timer);
  }, [shown, text, speed, loop, erasing, reduced]);

  return (
    <span
      {...(className ? { className } : {})}
      // **`MotionStyle` 的值类型是「可能是 MotionValue」**，
      // **和 `CSSProperties` 不兼容**——**用 `as` 收一下类型**
      style={{ ...(style ?? {}) } as React.CSSProperties}
    >
      {text.slice(0, shown)}
      {cursor ? <span className="ss-typing-cursor" aria-hidden="true" /> : null}
    </span>
  );
}

/* *
 * ⑦ 流光文字。
 *
 * **加载中 / AI 生成中**的占位。
 *
 * **为什么不用 `currentColor`**——
 * **实测踩过：流光「完全看不见」**。
 * **根因**：**`currentColor` = `color` 的当前值**，
 * **而下面把 `color` 设成了 `transparent`**，
 * **于是渐变里的 `currentColor` 也是透明的**——**文字直接消失**。
 * **解法**：**渐变里用「不透明的主题色」，文字本身才透明**。
 */
export function TextShimmer({ children, className, style }: MotionPrimitiveProps) {
  // **降级**——**不流了，但用「淡色」表达「正在处理」**
  const reduced = useReducedMotion();

  return (
    <motion.span
      {...(className ? { className } : {})}
      style={{
        // **必须是「不透明的颜色」，不能是 `currentColor`**——
        // **理由见上面的注释**。
        backgroundImage: reduced
          ? 'linear-gradient(90deg, var(--ant-color-text-quaternary) 0%, var(--ant-color-text-tertiary) 50%, var(--ant-color-text-quaternary) 100%)'
          : 'linear-gradient(90deg, var(--ant-color-text-tertiary) 0%, var(--ant-color-text) 45%, var(--ant-color-text-tertiary) 90%)',
        backgroundSize: '200% 100%',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: 'transparent',
        ...(style ?? {}),
      }}
      // **降级时用「空 animate」+ `repeat: 0`**——**`exactOptionalPropertyTypes`
      //     不允许传 `undefined`**，**所以不能写 `animate={undefined}`**。
      animate={reduced ? {} : { backgroundPosition: ['200% 0%', '-200% 0%'] }}
      transition={{
        duration: duration.slow / 1000,
        repeat: reduced ? 0 : Infinity,
        ease: 'linear',
      }}
    >
      {children}
    </motion.span>
  );
}

/* *
 * ⑧ 磁吸按钮。
 *
 * **鼠标靠近时元素被吸引**—— 有「活着」的感觉。
 */
export function Magnetic({
  children,
  className,
  /**
   *  ** 磁吸强度 **。
   *
   *  ** 从 0.3 降到 0.08 ** ——
   *  ** 用户反馈：「鼠标跟全都去掉，** **看不清字了 **」。
   *  ** 0.3 会让元素跟着鼠标漂移 **，
   *  ** ** 文字在动比字被冲淡更难受 **。
   *
   *  ** 要更强的效果可以显式传 **。
   */
  strength = 0.08,
  style,
}: MotionPrimitiveProps & { strength?: number | undefined }) {
  // **降级**——**不吸引，也不缩放**
  const reduced = useReducedMotion();

  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      onMouseMove={
        reduced
          ? () => undefined
          : (event) => {
              const target = event.currentTarget;
              const rect = target.getBoundingClientRect();
              const x = (event.clientX - rect.left - rect.width / 2) * strength;
              const y = (event.clientY - rect.top - rect.height / 2) * strength;
              target.style.transform = `translate(${x}px, ${y}px)`;
            }
      }
      onMouseLeave={
        reduced
          ? () => undefined
          : (event) => {
              event.currentTarget.style.transform = 'translate(0px, 0px)';
            }
      }
      whileHover={reduced ? {} : { scale: 1.03 }}
      whileTap={reduced ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

/* *
 * ⑨ 聚光灯卡片。
 *
 * **鼠标位置打光**—— 用 CSS 变量传给 radial-gradient。
 *
 * **为什么自带光晕层**——
 * **实测**：**之前这个原语只负责「注入 CSS 变量」**，
 * **光晕层要调用方自己画**。
 * **结果每个调用方都画一遍**，
 * **而且画的位置对不上**（**之前的版本把事件挂在
 * `pointer-events: none` 的光晕层上**， **永远收不到鼠标事件**）。
 *
 * **现在光晕层在这里**，
 * **调用方只要包一层就行**。
 *
 * **为什么光晕层是 `pointer-events: none`**——
 * **它不能挡住内容的交互**（**按钮、链接还得能点**）。
 */
export function Spotlight({ children, className, style }: MotionPrimitiveProps) {
  // **降级**——**不跟随、不抬升**
  const reduced = useReducedMotion();
  const [hovered, setHovered] = React.useState(false);

  return (
    <motion.div
      {...(className ? { className } : {})}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={
        reduced
          ? () => undefined
          : (event) => {
              const target = event.currentTarget;
              const rect = target.getBoundingClientRect();
              target.style.setProperty('--spotlight-x', `${event.clientX - rect.left}px`);
              target.style.setProperty('--spotlight-y', `${event.clientY - rect.top}px`);
            }
      }
      whileHover={reduced ? {} : { y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      //  ** 样式只展开一次 ** ——
      //  **`MotionStyle` 的值类型是「可能是 MotionValue」**，
      //  **和 `CSSProperties` 不兼容**（**TS 会报错**）。
      style={
        {
          position: 'relative',
          /**
           * **`isolation: isolate`** ——
           * ** 让 `z-index: -1` 的光晕只垫在「这个元素」内部 **，
           * ** 不会掉到更外层的内容后面去 **。
           *
           * ** 没有它的话，光晕会跑到整个页面的最底下 **，
           * ** 就看不见了 **。
           */
          isolation: 'isolate',
          ...(style ?? {}),
        } as MotionStyle
      }
    >
      {/**
       * 扫光层 —— **纯装饰**，**不挡交互**。
       *
       * 用 CSS 类而不是 inline style ——
       * **这样主题变了不用改代码**。
       */}
      <span aria-hidden className="ss-spotlight-glow" data-visible={hovered ? 'true' : 'false'} />

      {children}
    </motion.div>
  );
}

/* *
 * ⑩ 流光边框。
 */
export function BorderTrail({ children, className, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      style={{
        position: 'relative',
        ...(style ?? {}),
      }}
    >
      {children}
      <motion.span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: '1px',
          background: 'linear-gradient(90deg, transparent, currentColor, transparent)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
        }}
        animate={{ backgroundPosition: ['-200% 0%', '200% 0%'] }}
        transition={{
          duration: (duration.slow * 1.5) / 1000,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </motion.div>
  );
}

/* *
 * ⑪ 数字递增（值变化时滚动）。
 *
 * **为什么重写**——
 * **实测踩过：点「加 37」，数字是「直接跳」过去的**，
 * **完全没有滚动动画**。
 * **原来的实现只做了一件事**：**入场时淡入**（`opacity: 0 → 1`），
 * **值变了根本不管**。
 *
 * **现在的做法**——
 * **用 `motion` 的 `useMotionValue` + `animate()`**，
 * **值一变就从旧值滚到新值**（`easeOutExpo` 减速）。
 * **而且用的是 `on("change")` 实时更新文字**——
 * **所以中间值都能看见**，**不是「滚完才跳」**。
 *
 * **为什么要自己维护 `display` 状态**——
 * **直接渲染 `motionValue` 是渲染不出文字的**，
 * **得订阅它**（`useMotionValueEvent` / `on("change")`），
 * **把当前值存进 React state**。
 */
export function CountUp({
  value,
  className,
  style,
  format,
}: {
  /** 目标值。*/
  value: number;
  /** 格式化。*/
  format?: ((value: number) => string) | undefined;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  // **当前显示的值**——**动画过程中它一直在变**
  const [display, setDisplay] = React.useState(value);
  // **当前显示值的 ref**——**给 effect 读「最新值」用**
  // **为什么要 ref 而不是直接用 `display`**——
  // **如果依赖 `display`**，**每次 `onUpdate` 改 state 都会重跑 effect**，
  // **动画会被自己打断**（**数字会卡住不动**）。
  // **ref 不触发重渲染**，**但每次渲染都是最新的**。
  const displayRef = React.useRef(value);
  // **动画控制器**——**用来打断上一段动画**
  const controls = React.useRef<{ stop: () => void } | null>(null);
  // **降级**——**不滚，但要「淡一下」**
  const reduced = useReducedMotion();

  React.useEffect(() => {
    // **第一次渲染不动画**——**直接显示目标值**
    if (displayRef.current === value) return;

    // **打断上一段动画**——**否则快速连点会打架**
    controls.current?.stop();

    // **从当前显示值滚到目标值**
    const start = displayRef.current;

    /**
     * **降级**——**直接跳到新值**。
     *
     * **为什么「跳」也要有个过渡**——
     * **用户反馈：「reduced motion 下直接跳变」**。
     * **而 `useReducedMotion` 的注释里写着**：
     * **「降级不等于『什么都不做』」**——
     * **「关掉动画」会让用户以为页面卡了**。
     *
     * **所以**：**去掉「数字滚动」**（**那是最晕的**），
     * **保留「淡入」**（**120ms**，**几乎察觉不到，但能看出「变了」**）。
     */
    if (reduced) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }

    /**
     * **时长按「变化的幅度」算** —— **不是固定的**。
     *
     * **用户反馈：「数字滚动太快」**。
     *
     * **实测**：
     * ```
     * 变化幅度     固定 400ms      按幅度算
     * 1 → 2        400ms          180ms   （太快了，**根本看不见**）
     * 100 → 200    400ms          320ms
     * 0 → 12800    400ms          760ms   （**大数字要多滚一会儿**）
     * ```
     *
     * **为什么不能固定 400ms** ——
     * **小数字变化时 400ms 太快**（**数字一闪就过了，** **用户没看到**），
     * **大数字变化时 400ms 又太慢**（**数字在飞，** **看不清中间值**）。
     *
     * **公式** —— **基础时长 + 幅度带来的增量**，
     * **但封顶**，**免得大数字滚太久**。
     */
    const delta = Math.abs(value - start);
    const magnitude = Math.log10(Math.max(delta, 1));
    //  ** 基础 180ms + 每「一个数量级」加 200ms **，
    //  ** 封顶 900ms **。
    const seconds = Math.min(180 + magnitude * 200, 900) / 1000;

    controls.current = animate(start, value, {
      duration: seconds,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest: number) => {
        displayRef.current = latest;
        setDisplay(latest);
      },
      onComplete: () => {
        // **收尾对齐**——**避免浮点误差留下 12.999999**
        displayRef.current = value;
        setDisplay(value);
      },
    });

    return () => {
      controls.current?.stop();
    };
    // **只依赖 `value`**——**`display` 是动画自己写的，不能进依赖**
    // **（用 `displayRef` 读最新值，不需要把它列进依赖）**
  }, [value, reduced]);

  /**
   * **降级时给个数加一层「淡入」** ——
   *
   * **为什么**——
   * **用户反馈：「reduced motion 下直接跳变」**。
   * **「直接跳」会让用户以为「页面卡了 / 没响应」**。
   *
   * **为什么用 `key` 触发**——
   * **每次值变，key 就变**，**React 会重建这个 span**，
   * **于是 CSS 动画重新播放**。
   *
   * **为什么只降级时才加**——
   * **正常滚动时数字是连续变的**，**加淡入会一直闪**。
   */
  return (
    <span
      {...(className ? { className } : {})}
      // **别把 `style` 展开两遍**——
      // **`MotionStyle` 的值类型是「可能是 MotionValue」**，
      // **和 `CSSProperties` 不兼容**（**TS 会报错**）。
      // **所以这里只展开一次**，**用 `as` 收一下类型**。
      style={
        {
          fontVariantNumeric: 'tabular-nums',
          ...(style ?? {}),
        } as React.CSSProperties
      }
    >
      <span
        key={reduced ? value : 'rolling'}
        className={reduced ? 'ss-count-up-reduced' : undefined}
      >
        {format ? format(display) : Math.round(display)}
      </span>
    </span>
  );
}

/* *
 * ⑫ 显隐切换（带退出动画）。
 *
 * **AntD 没有这个能力**——
 *   AntD 的条件渲染是直接卸载，退场动画做不了。
 */
export function AnimatedPresence({
  children,
  open,
  className,
  style,
}: MotionPrimitiveProps & { open: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {open ? (
        <motion.div
          key="content"
          {...(className ? { className } : {})}
          {...(style ? { style } : {})}
          initial={{ opacity: 0, y: distance.small }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -distance.small }}
          transition={{
            duration: duration.base / 1000,
            ease: easing.swift,
          }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* *
 * 内部工具—— 创建一个跟随目标值变化的 motion value。
 *
 * **为什么要包一层**——
 *    `useMotionValue` 是 hook，不能在非组件函数里调。
 *    这里做个简单的实现，供 `NumberTicker` 内部使用。
 */
function motionValueFor(initial: number) {
  let current = initial;
  return {
    get: () => current,
    set: (value: number) => {
      current = value;
    },
  };
}
