/**
 * 设计令牌 —— 控件尺寸、圆角、层级。
 */

/**
 * 控件高度令牌。
 *
 * ⚠️ **触控区规范** ——
 *   iOS HIG 要求 **44×44px**，Material 要 **48×48px**。
 *   ⚠️ `control.lg` (44) 是移动端主操作按钮的最小高度。
 */
export const control = {
  /** 24 —— 表格内按钮、小徽标。⚠️ **不用于移动端主操作**。 */
  sm: 24,
  /** 32 —— 密集工具栏（桌面端）。 */
  md: 32,
  /** 36 —— **默认**，普通按钮和输入框。 */
  lg: 36,
  /** 44 —— 主要行动按钮（符合移动端触控规范）。 */
  xl: 44,
} as const;

/** 控件尺寸令牌类型。 */
export type ControlSizeToken = keyof typeof control;

/**
 * 圆角令牌。
 *
 * ⚠️ **注意** —— `md` 跟随主题的 `brand.borderRadius`（6 套配色可能不同），
 *   这里只是默认值。组件里应该用 `tokenRadius` 拿主题实际值。
 */
export const radius = {
  /** 4 —— 标签、小徽标。 */
  sm: 4,
  /** 8 —— 按钮、输入框（跟随主题）。 */
  md: 8,
  /** 12 —— 卡片、气泡。 */
  lg: 12,
  /** 16 —— 大卡片、模态。 */
  xl: 16,
  /** 999 —— 头像、胶囊、开关。 */
  full: 999,
} as const;

/** 圆角令牌类型。 */
export type RadiusToken = keyof typeof radius;

/**
 * 层级令牌（z-index）。
 *
 * ⚠️ **为什么要统一** ——
 *   现状是各组件各写各的 `zIndex`（有的是 1000，有的是 1050），
 *   ⚠️ **后果**：模态框被下拉菜单盖住这种 bug。
 *
 * ⚠️ **和 AntD 对齐** —— AntD 用 1050/1060/1070…，
 *   我们在这基础上扩展，保证 AntD 组件和我们组件的相对顺序正确。
 */
export const zIndex = {
  /** 0 —— 普通内容。 */
  base: 0,
  /** 10 —— 卡片悬浮、hover 抬升。 */
  raised: 10,
  /** 100 —— 吸顶元素（sticky header）。 */
  sticky: 100,
  /** 1050 —— 下拉菜单、选择器面板（AntD 基准）。 */
  dropdown: 1050,
  /** 1060 —— 气泡卡片、tooltip（AntD 基准）。 */
  popover: 1060,
  /** 1100 —— 顶栏、侧栏。 */
  header: 1100,
  /** 1200 —— 拖拽中的元素。 */
  dragging: 1200,
  /** 1300 —— 模态框（AntD 基准）。 */
  modal: 1300,
  /** 1310 —— 抽屉。 */
  drawer: 1310,
  /** 1320 —— 底部弹层（BottomSheet）。 */
  bottomSheet: 1320,
  /** 1400 —— 全局提示（Toast）。 */
  toast: 1400,
  /** 1500 —— 全局通知。 */
  notification: 1500,
  /** 1600 —— 命令面板（⌘K，要盖住一切）。 */
  command: 1600,
} as const;

/** 层级令牌类型。 */
export type ZIndexToken = keyof typeof zIndex;

/**
 * 触控最小点击区。
 *
 * ⚠️ **所有可点元素（含图标按钮）都要满足** —— 否则移动端难点中。
 */
export const MIN_TOUCH_TARGET = 44;

/**
 * 取控件高度。
 *
 * @param token 令牌名
 * @returns 像素值
 */
export function controlValue(token: ControlSizeToken): number {
  return control[token];
}
