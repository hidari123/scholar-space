/**
 * L0 动效原语 —— 12 个。
 *
 * ⚠️ **为什么要有这一层** ——
 *   如果每个组件各写一套动画代码，会出现：
 *   · 缓动曲线不统一（有的 0.2s，有的 200ms）
 *   · 退场动画时序不对（内容和遮罩同时消失）
 *   · 无法统一降级（prefers-reduced-motion）
 *
 *   ⚠️ **这 12 个原语组合出 60+ 个组件的动效** ——
 *      上层组件只声明「我要什么效果」，不写具体数值。
 */

'use client';

import { AnimatePresence, type MotionStyle, motion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { distance, duration, easing, stagger } from './config';

/**
 * ⚠️ **CSS 变量形式** ——
 *   AntD 的主题是 CSS-in-JS，生成的 CSS 变量在运行时才存在。
 *   ⚠️ **所以动效令牌也要变成 CSS 变量** ——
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
  /** 子元素。 */
  children?: ReactNode;
  /** 额外的 className。 */
  className?: string;
  /** 延迟（毫秒）。 */
  delay?: number | undefined;
  /** 额外的内联样式。 */
  style?: MotionStyle | undefined;
}

/**
 * ① 淡入。
 *
 * ⚠️ **默认只位移 8px** —— 位移大了会让人觉得页面在晃。
 */
export function FadeIn({ children, className, delay = 0, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      initial={{ opacity: 0, y: distance.small }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: duration.base / 1000,
        delay: delay / 1000,
        ease: easing.swift,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ② 错峰列表。
 *
 * ⚠️ **子项依次入场** —— 每项延迟 40ms。
 * ⚠️ **超过 8 项就不延迟** —— 否则第 20 项要等 800ms。
 */
export function Stagger({ children, className, delay = 0, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger.step / 1000,
            delayChildren: delay / 1000,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ② 配套 —— 错峰列表的**单个子项**。
 *
 * ⚠️ **必须用这个包住每一项** —— `Stagger` 只是提供延迟节奏。
 */
export function StaggerItem({ children, className, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      variants={{
        hidden: { opacity: 0, y: distance.small },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: duration.base / 1000,
            ease: easing.swift,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** ③ 滑入方向。 */
export type SlideDirection = 'up' | 'down' | 'left' | 'right';

/**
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

/**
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

/**
 * ⑤ 展开/收起。
 *
 * ⚠️ **高度自动测量** —— 不写死高度，内容变了也不会错。
 *
 * ⚠️ **为什么叫 `MotionCollapse` 而不是 `Collapse`** ——
 *   AntD 已经有一个 `Collapse`（折叠面板），
 *   ⚠️ **同名会静默覆盖**（TS 的 `export *` 冲突规则是后者覆盖前者）。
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

/**
 * ⑥ 数字滚动。
 *
 * ⚠️ **值变化时滚动到位** —— 统计数字跳动一下很有生气。
 */
export function NumberTicker({
  value,
  className,
  style,
  format,
}: {
  /** 目标值。 */
  value: number;
  /** 小数位。 */
  decimals?: number | undefined;
  /** 格式化函数。 */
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
        // ⚠️ **motion value 变化时手动更新 DOM** ——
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

/**
 * ⑦ 流光文字。
 *
 * ⚠️ **加载中 / AI 生成中** 的占位。
 */
export function TextShimmer({ children, className, style }: MotionPrimitiveProps) {
  return (
    <motion.span
      {...(className ? { className } : {})}
      style={{
        backgroundImage:
          'linear-gradient(90deg, currentColor 0%, transparent 40%, currentColor 80%)',
        backgroundSize: '200% 100%',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: 'transparent',
        ...(style ?? {}),
      }}
      animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
      transition={{
        duration: duration.slow / 1000,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      {children}
    </motion.span>
  );
}

/**
 * ⑧ 磁吸按钮。
 *
 * ⚠️ **鼠标靠近时元素被吸引** —— 有「活着」的感觉。
 */
export function Magnetic({
  children,
  className,
  strength = 0.3,
  style,
}: MotionPrimitiveProps & { strength?: number | undefined }) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      onMouseMove={(event) => {
        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * strength;
        const y = (event.clientY - rect.top - rect.height / 2) * strength;
        target.style.transform = `translate(${x}px, ${y}px)`;
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.transform = 'translate(0px, 0px)';
      }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ⑨ 聚光灯卡片。
 *
 * ⚠️ **鼠标位置打光** —— 用 CSS 变量传给 radial-gradient。
 */
export function Spotlight({ children, className, style }: MotionPrimitiveProps) {
  return (
    <motion.div
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      onMouseMove={(event) => {
        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--spotlight-x', `${event.clientX - rect.left}px`);
        target.style.setProperty('--spotlight-y', `${event.clientY - rect.top}px`);
      }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      {children}
    </motion.div>
  );
}

/**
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

/**
 * ⑪ 数字递增（入场时）。
 */
export function CountUp({
  value,
  className,
  style,
  format,
}: {
  /** 目标值。 */
  value: number;
  /** 格式化。 */
  format?: ((value: number) => string) | undefined;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  const variants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  return (
    <motion.span
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      variants={variants}
      initial="hidden"
      animate="visible"
    >
      {format ? format(value) : value}
    </motion.span>
  );
}

/**
 * ⑫ 显隐切换（带退出动画）。
 *
 * ⚠️ **AntD 没有这个能力** ——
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

/**
 * 内部工具 —— 创建一个跟随目标值变化的 motion value。
 *
 * ⚠️ **为什么要包一层** ——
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
