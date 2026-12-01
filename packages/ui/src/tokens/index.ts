/* *
 * 设计令牌—— 统一出口。
 *
 * **为什么单独一个文件**——
 *   各组件应该 `from '../../tokens'` 拿全部令牌，
 *   而不是分别 import 四个文件—— 减少心智负担。
 */

export {
  BREAKPOINT_VALUES,
  BREAKPOINTS,
  type Breakpoint,
  CONTENT_MAX_WIDTHS,
  MOBILE_MAX_WIDTH,
  TABLET_MAX_WIDTH,
} from './breakpoints';
export {
  type ControlSizeToken,
  control,
  controlValue,
  MIN_TOUCH_TARGET,
  type RadiusToken,
  radius,
  type ZIndexToken,
  zIndex,
} from './controls';
export { type SpaceToken, space, spaceValue } from './spacing';
export {
  type FontSizeToken,
  fontSize,
  fontSizeValue,
  fontWeight,
  lineHeight,
  MOBILE_MIN_INPUT_FONT_SIZE,
} from './typography';
export {
  CONTENT_WIDTH_PRESETS,
  type ContentWidth,
  resolveContentMaxWidth,
  resolveContentWidth,
} from './width';
