/**
 * 设计令牌 —— 动效（缓动、时长、位移）。
 *
 * ⚠️ **为什么动效也要令牌** ——
 *   动效最容易变成「每个组件各写一套」——
 *   有的用 0.2s，有的用 200ms，有的用 ease-in-out，有的用 cubic-bezier(0.4, 0, 0.2, 1)。
 *   ⚠️ **后果**：整体观感「毛糙」，因为节奏不统一。
 *
 * ⚠️ **核心原则** ——
 *   ① **进场用缓动，退场用更快的缓动** —— 让人感觉利落
 *   ② **可交互反馈用弹簧** —— 有物理感
 *   ③ **位移要小**（8~24px）—— 大位移是廉价感的来源
 *   ④ **时长随元素大小递增**
 */

/**
 * 缓动曲线。
 *
 * ⚠️ **为什么 `spring` 不在这里** ——
 *   弹簧参数是给 `motion` 的 `type: 'spring'` 用的，
 *   放在 `motion/primitives.tsx` 里更合适（它需要 import motion 的类型）。
 */
export const easing = {
  /**
   * 默认 —— 快进快出。
   *
   * ⚠️ **Material 的标准曲线**，AntD 也用它。
   */
  swift: [0.4, 0, 0.2, 1] as const,
  /**
   * 重要元素入场 —— 前段更慢，制造「郑重」感。
   */
  emphasized: [0.2, 0, 0, 1] as const,
  /**
   * 退场 —— 比进场快。
   *
   * ⚠️ **为什么退场要快** ——
   *   用户已经决定关掉了，等待越久越不耐烦。
   */
  exit: [0.4, 0, 1, 1] as const,
  /**
   * 进入视线 —— 柔和减速，适合长距离位移。
   */
  decelerate: [0, 0, 0.2, 1] as const,
} as const;

/** 缓动令牌类型。 */
export type EasingToken = keyof typeof easing;

/**
 * 时长（单位 ms）。
 */
export const duration = {
  /**
   * 120 —— 微交互（hover / 按下 / 图标切换）。
   */
  instant: 120,
  /**
   * 200 —— 小元素进出。
   */
  fast: 200,
  /**
   * 280 —— 中元素（弹窗 / 抽屉 / 菜单）。
   */
  base: 280,
  /**
   * 400 —— 大元素（页面切换 / 侧栏折叠）。
   */
  slow: 400,
  /**
   * 600 —— 极慢（几乎不用）。
   */
  deliberate: 600,
} as const;

/** 时长令牌类型。 */
export type DurationToken = keyof typeof duration;

/**
 * 位移距离（单位 px）。
 *
 * ⚠️ **上限 24px** —— 超过就会让人觉得「页面在晃」。
 */
export const distance = {
  /** 4 —— 微交互。 */
  micro: 4,
  /** 8 —— 小元素。 */
  small: 8,
  /** 16 —— 中元素。 */
  medium: 16,
  /** 24 —— 大元素。 */
  large: 24,
} as const;

/** 位移令牌类型。 */
export type DistanceToken = keyof typeof distance;

/**
 * 列表错峰延迟（单位 ms）。
 *
 * ⚠️ **上限 8 项** ——
 *   20 项的列表如果每项都错峰，最后一项要等 800ms 才出现，太慢。
 *   ⚠️ **超过 8 项就不延迟** —— 让后面的同时出现。
 */
export const stagger = {
  /** 每项延迟。 */
  step: 40,
  /** 最多错峰几项。 */
  maxItems: 8,
} as const;

/**
 * 取时长。
 *
 * @param token 令牌名
 * @returns 毫秒数
 */
export function durationValue(token: DurationToken): number {
  return duration[token];
}

/**
 * 取位移。
 *
 * @param token 令牌名
 * @returns 像素值
 */
export function distanceValue(token: DistanceToken): number {
  return distance[token];
}
