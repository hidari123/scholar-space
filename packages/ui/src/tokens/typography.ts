/**
 * 设计令牌 —— 字号与行高。
 *
 * ⚠️ **为什么字号也要令牌** ——
 *   现状是 `12 / 13 / 15 / 16 / 18 / 24` 混用，
 *   ⚠️ **后果**：同一个组件里「副标题比正文大 1px」这种诡异情况。
 *
 * ⚠️ **⚠️ 移动端的重要约束** ——
 *   iOS Safari 在输入框字号 **< 16px** 时会自动放大页面。
 *   ⚠️ **所以移动端的输入类控件字号强制 ≥ 16px** ——
 *   见 `MOBILE_MIN_INPUT_FONT_SIZE`。
 */

/** 字号令牌（单位 px）。 */
export const fontSize = {
  /** 12 —— 辅助说明、时间戳、标签。 */
  caption: 12,
  /** 13 —— 次要文本、表格次要列。 */
  small: 13,
  /** 14 —— **正文默认**。 */
  body: 14,
  /** 15 —— 稍大的正文（移动端输入框用）。 */
  'body-lg': 15,
  /** 16 —— 卡片标题、强调正文。 */
  subtitle: 16,
  /** 20 —— 区块标题。 */
  title: 20,
  /** 24 —— 页面标题。 */
  heading: 24,
  /** 32 —— 数字指标。 */
  display: 32,
} as const;

/** 字号令牌类型。 */
export type FontSizeToken = keyof typeof fontSize;

/**
 * 行高倍数 —— 跟随字号。
 *
 * ⚠️ **为什么用倍数不用 px** ——
 *   倍数会跟着字号自动缩放；px 不会。
 *   ⚠️ 中文的行高要比英文松一点（汉字满格字面）。
 */
export const lineHeight = {
  /** 1 —— 标题类（单行）。 */
  tight: 1.2,
  /** 1.4 —— 小文本。 */
  snug: 1.4,
  /** 1.5715 —— **正文默认**（AntD 的值）。 */
  normal: 1.5715,
  /** 1.8 —— 中文长段落更松。 */
  relaxed: 1.8,
} as const;

/** 字重令牌。 */
export const fontWeight = {
  /** 400 —— 正文。 */
  regular: 400,
  /** 500 —— 强调正文、按钮。 */
  medium: 500,
  /** 600 —— 标题。 */
  semibold: 600,
  /** 700 —— 强强调（数字指标）。 */
  bold: 700,
} as const;

/**
 * ⚠️ **移动端输入框最小字号** ——
 *   iOS Safari 字号 < 16px 会自动放大整个页面，体验很差。
 */
export const MOBILE_MIN_INPUT_FONT_SIZE = 16;

/**
 * 取字号。
 *
 * @param token 令牌名
 * @returns 像素值
 */
export function fontSizeValue(token: FontSizeToken): number {
  return fontSize[token];
}
