/* *
 * L2 控件层—— 按钮 / 输入 / 选择器 / 菜单 / 标签页。
 *
 * **为什么这是「统一」的核心战场**——
 *   按钮不统一，全站都不统一。
 * **审计发现**：现状是各站直接用 AntD 的 `Button` `Input` `Select`，
 *   尺寸、圆角、动效全靠各站自己调—— 5 个站做出 5 种样子。
 *
 * **这一层的三个职责**——
 *   ①**统一规格**—— 尺寸用令牌，不写魔法数字
 *   ②**统一动效**—— 用 L0 原语（按压回弹、面板弹簧、聚焦光圈）
 *   ③**统一无障碍**—— 尺寸、标签、键盘操作
 */

'use client';

import type { ReactNode } from 'react';
import * as React from 'react';
import {
  Button as AntButton,
  Checkbox as AntCheckbox,
  Input as AntInput,
  InputNumber as AntInputNumber,
  Radio as AntRadio,
  Segmented as AntSegmented,
  Select as AntSelect,
  Tabs as AntTabs,
} from '../../antd';
import { duration, easing } from '../../motion/config';
import { radius, space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';
import { computeRippleScale, Ripple, useRipple } from './ripple';
// ══════════════════════════════════════════════════════════
// ① 按钮
// ══════════════════════════════════════════════════════════

/** 按钮类型。*/
export type ButtonVariant = 'primary' | 'default' | 'text' | 'danger' | 'danger-solid' | 'link';

/* *
 * 按钮尺寸—— 对应 `control` 令牌。
 *
 * **为什么有 `small`**——
 *   AntD 的 `size` 有 `small` / `middle` / `large`，
 * **业务代码已经在用 `size="small"`**—— 保持兼容。
 *   映射关系：`sm`/`small` → 24px，`md` → 32px，`lg`/`middle` → 36px。
 */
export type ButtonSize = 'small' | 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** 按钮文案。*/
  children?: ReactNode;
  /** 类型。*/
  variant?: ButtonVariant | undefined;
  /**
   * AntD 兼容的类型别名——**业务代码原来写的是 `type="primary"`**。
   * **和 `variant` 二选一**—— `variant` 优先。
   */
  type?: 'primary' | 'default' | 'text' | 'link' | undefined;
  /** 尺寸。*/
  size?: ButtonSize | undefined;
  /** 是否块级（占满宽度）。*/
  block?: boolean | undefined;
  /** 是否加载中——**loading 时禁用点击，且显示转圈而不是文字**。*/
  loading?: boolean | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 危险操作—— 确认按钮变红。*/
  danger?: boolean | undefined;
  /**
   **「实心红」**——**「确认销毁」级别**。
   *
   **浅红底 + 红字（`danger`）=「次级危险」**——**删除、取消**；
   **实心红（`dangerSolid`）=「不可逆」**——**注销、彻底删除**。
   */
  dangerSolid?: boolean | undefined;
  /** 图标（前置）。*/
  icon?: ReactNode | undefined;
  /** 点击回调。*/
  onClick?: (() => void) | undefined;
  /** 按钮类型。*/
  htmlType?: 'button' | 'submit' | 'reset' | undefined;
  /** 无障碍标签——**图标按钮必填**。*/
  label?: string | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

/* *
 * ① 按钮。
 *
 * **按压反馈**—— 用 CSS `active` 位移 1px，
 *    比 AntD 的纯变色更有「物理感」。
 * **loading 时保留宽度**—— 用 spinner 替换文字但不改变尺寸，
 *    避免按钮大小跳动。
 */
/* *
 * **按类型拼按钮的设计语言类**。
 *
 * **为什么抽出来**——
 * **Biome 的 `noExcessiveCognitiveComplexity` 上限是 15**，
 * **而 `Button` 本来就接近上限**，
 * **在 `Button` 里加「按 variant 分支」**直接把它推到 16**。
 * **抽出来**——**Biome 只统计「当前函数体内」的分支**。
 *
 * **危险按钮的选择器不能依赖 AntD 的类名**——
 * **实测根因**：**`resolveButtonType()` 在 `danger=true` 时返回 `'default'`**，
 * **AntD 渲染出来的是 `ant-btn-default`**，**没有 `ant-btn-dangerous`**。
 * **所以 CSS 只能认 `ss-btn-danger`**——**这是我们自己的类，一定在**。
 *
 * @param type AntD 的按钮类型
 * @param danger 是否危险操作
 * @param extra 外部传入的 className
 * @returns 合并后的 className
 */
function buildButtonClass(
  type: 'primary' | 'default' | 'text' | 'link',
  danger: boolean,
  extra?: string | undefined,
  /** 「实心红」**——**「确认销毁」级别**/
  dangerSolid = false,
): string {
  // **主按钮**——**渐变底 + 光晕**
  // **文字/链接按钮**——**浅色阶**
  // **危险按钮**——**浅红底 / 实心红**
  // **其余**——**次按钮**（**悬停深底**）
  const variantClass =
    type === 'primary'
      ? 'ss-btn-primary'
      : type === 'text' || type === 'link'
        ? 'ss-btn-text'
        : 'ss-btn-secondary';

  const dangerClass = dangerSolid ? 'ss-btn-danger-solid' : danger ? 'ss-btn-danger' : '';

  return ['ss-btn', variantClass, dangerClass, extra ?? ''].filter(Boolean).join(' ');
}

export function Button({
  children,
  variant,
  type,
  size = 'lg',
  block = false,
  loading = false,
  disabled = false,
  danger = false,
  dangerSolid: dangerSolidProp = false,
  icon,
  onClick,
  htmlType = 'button',
  label,
  className,
  style,
}: ButtonProps) {
  const effectiveType = resolveButtonType(variant, type, danger);
  // **「危险」的三条路都要认**——**理由见 `isDangerVariant` 的注释**
  const isDanger = isDangerVariant(variant, danger);
  // **「实心红」**——**「确认销毁」级别**（**浅红底是「次级危险」**）
  const dangerSolid = variant === 'danger-solid' || dangerSolidProp;

  // **点击光圈**——
  // **自研实现**（**AntD v5 的 wave 在 React 19 下不工作**，详见 `ripple.tsx`）。
  // **监听必须挂在「真正的 button」上**——
  // **① 语义正确；② 坐标要相对按钮算；③ Biome 不允许静态元素带交互**。
  const { ripple, spawn } = useRipple(disabled || loading);

  // **捕获阶段**——**先于子元素的点击**（**点图标也算点按钮**）
  const handleRippleCapture = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    // **按按钮实际尺寸算扩散倍数**——
    // **用户反馈：「按钮按下之后的圆圈太大了吧，不要超出按钮范围」**。
    // **旧实现固定 `scale(20)`**——**8px × 20 = 160px**，
    // **而按钮只有 72×36px**——**超出 2 倍多**。
    spawn(x, y, computeRippleScale(x, y, rect.width, rect.height));
  };

  // **键盘触发**——**键盘没有坐标，**从中心扩散**
  const handleRippleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.width / 2;
    const y = rect.height / 2;
    spawn(x, y, computeRippleScale(x, y, rect.width, rect.height));
  };

  return (
    <AntButton
      {...(style ? { style } : {})}
      // **设计语言类**——
      // **视觉全在 `styles/controls.css`**（**AntD 负责行为，**我们负责视觉**）。
      // **主按钮的「渐变底 + 光晕 + 渐变流动 + 顶部高光」，**AntD 的 `type="primary"` 给不了**。
      className={buildButtonClass(effectiveType, isDanger, className, dangerSolid)}
      type={effectiveType}
      size={size === 'lg' ? 'middle' : size === 'md' ? 'small' : 'small'}
      block={block}
      loading={loading}
      disabled={disabled || loading}
      /**
       * ** `danger` 传给 AntD ** —— ** AntD 自己有完整的 danger 变量体系 **。
       *
       * ** 为什么还额外传 `color="danger"` ** ——
       * ** AntD 6 的 `Button` 有 `color` 属性 **，
       * ** 它是「一等公民语义色」**（**`'default' | 'primary' | 'danger' | 'blue' | ...`**），
       * ** 比 `danger` 布尔更细 **。
       *
       * ** 传了它 **，** AntD 会生成 `ant-btn-color-danger` **，
       * ** 我们就能拿到 AntD 的 `--ant-btn-*-danger` 那一套变量 **，
       * ** 不用再靠选择器特异度去跟 AntD 抢 **。
       */
      /**
       * ** `danger` 传 `isDanger` 而不是原始的 `danger` 属性 **。
       *
       * ** 为什么 ** ——
       * ** 「危险」有三条路 **：`variant="danger"` / `variant="danger-solid"` / `danger` 属性 **。
       * ** 原始 `danger` 属性只覆盖第三条 **，
       * ** `variant="danger"` 的人拿到的 `danger` 是 `false` **。
       *
       * ** AntD 的逻辑 **（`node_modules/antd/es/button/Button.js`）：
       * ```js
       * if (color && variant) return [color, variant];
       * if (type || danger) {
       *   const colorVariantPair = ButtonTypeMap[mergedType] || [];
       *   if (danger) return ['danger', colorVariantPair[1]];
       *   return colorVariantPair;
       * }
       * ```
       * ** `color` 单独给是走不到的 ** —— ** 必须有 `variant` 才行 **。
       *
       * ** 所以传 `isDanger` ** ——
       * ** AntD 会生成 `ant-btn-color-dangerous` **，
       * ** 我们就能拿到 AntD 的 danger 变量 **。
       */
      danger={isDanger}
      {...(icon ? { icon } : {})}
      onClick={onClick}
      htmlType={htmlType}
      {...(label ? { 'aria-label': label } : {})}
      style={{
        // **按压反馈**—— 位移 1px + 阴影收缩
        ...(style ?? {}),
        transition: `transform ${duration.instant}ms ${easing.swift}, box-shadow ${duration.instant}ms ${easing.swift}`,
      }}
      onMouseDown={(event) => {
        // **按下时缩一点**—— 这是「可点」的最强信号
        if (!disabled && !loading) {
          event.currentTarget.style.transform = 'translateY(1px)';
        }
      }}
      onMouseUp={(event) => {
        event.currentTarget.style.transform = 'translateY(0)';
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.transform = 'translateY(0)';
      }}
      onClickCapture={handleRippleCapture}
      onKeyDown={handleRippleKeyDown}
    >
      {/**点击光圈**——
       **自研实现**（AntD v5 的 wave 在 React 19 下不工作，详见 `ripple.tsx`）。
       **实心主色按钮用「白色高光」**——**深底上才看得清**；
       **次按钮用「主色淡影」**——**浅底上也看得清**。*/}
      <Ripple
        ripple={ripple}
        radius={6}
        {...(effectiveType === 'primary'
          ? {
              // **不能写死 `rgba(255,255,255,...)`**——**G30 护栏会拦**。
              // **用 AntD 的「实底文字色」令牌**（**它就是白色**），
              // **再叠透明度**——**这样深色模式下也不会失效**。
              color: 'color-mix(in srgb, var(--ant-color-text-light-solid) 28%, transparent)',
            }
          : {})}
      >
        {children}
      </Ripple>
    </AntButton>
  );
}

/* *
 * 解析按钮最终的类型。
 *
 * **拆出来是为了控制认知复杂度**——
 *   Biome 的 `noExcessiveCognitiveComplexity` 上限是 15，
 *   `Button` 里塞太多三元表达式会超。
 *
 * @param variant 我们的类型（优先）
 * @param type AntD 兼容的类型（次选）
 * @param danger 是否危险操作
 * @returns AntD 的 `type` 值
 */
function resolveButtonType(
  variant: ButtonVariant | undefined,
  type: 'primary' | 'default' | 'text' | 'link' | undefined,
  danger: boolean,
): 'primary' | 'default' | 'text' | 'link' {
  // **danger 覆盖一切**—— 危险操作的语义最强
  if (danger) return 'default';

  // **variant 优先于 type**—— 我们的 API 是标准名
  const resolved: ButtonVariant = variant ?? type ?? 'default';

  if (resolved === 'primary' || resolved === 'text' || resolved === 'link') {
    return resolved;
  }
  return 'default';
}

/* *
 * **这个按钮是不是「危险」**。
 *
 * **为什么不能用 `danger` 属性单独判断**——
 * **实测踩过：`<Button variant="danger">` 的红样式没生效**。
 * **根因**：**`danger` 属性和 `variant="danger"` 是两条路**，
 * **而 `buildButtonClass` 只看 `danger` 属性**，
 * **所以 `variant="danger"` 的人拿到的还是「次按钮」**。
 * **两边都认**——**`variant="danger"` / `variant="danger-solid"` / `danger` 属性**。
 *
 * @param variant 我们的类型
 * @param danger `danger` 属性
 * @returns 是否危险
 */
function isDangerVariant(variant: ButtonVariant | undefined, danger: boolean): boolean {
  return danger || variant === 'danger' || variant === 'danger-solid';
}
export interface ButtonGroupProps {
  children?: ReactNode;
  /** 是否紧凑（按钮贴在一起）。*/
  compact?: boolean | undefined;
  /** 方向。*/
  direction?: 'horizontal' | 'vertical' | undefined;
  className?: string | undefined;
}

/* *
 * ② 按钮组。
 */
export function ButtonGroup({
  children,
  compact = false,
  direction = 'horizontal',
  className,
}: ButtonGroupProps) {
  return (
    <div
      {...(className ? { className } : {})}
      // **不用 `role="group"`**——
      //    Biome 的 useSemanticElements 要求 `role="group"` 用 `<fieldset>`。
      // **但这里不是表单字段组**（是按钮组），用 fieldset 会误导语义，
      //    所以直接去掉 role—— 按钮组本身不需要额外的 ARIA 语义。
      style={{
        display: 'inline-flex',
        flexDirection: direction === 'vertical' ? 'column' : 'row',
        gap: compact ? 0 : space.sm,
      }}
    >
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ② 输入
// ══════════════════════════════════════════════════════════

/**
 *  ** 表单控件的状态 **。
 *
 *  ** 「校验错了」必须有视觉反馈 **——
 *  ** 不然用户根本不知道哪里填错了 **。
 *
 *  ** 和 AntD 的 `status` 对齐 **`'error' | 'warning'`**。
 */
export type ControlStatus = 'error' | 'warning' | undefined;

export interface InputProps {
  /** 输入值。*/
  value?: string | undefined;
  /** 变更回调。*/
  onChange?: ((value: string) => void) | undefined;
  /** 占位符。*/
  placeholder?: string | undefined;
  /** 尺寸。*/
  size?: ButtonSize | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 前缀。*/
  prefix?: ReactNode | undefined;
  /** 后缀。*/
  suffix?: ReactNode | undefined;
  /** 是否可清除。*/
  allowClear?: boolean | undefined;
  /** 密码输入—— 自动带「显示/隐藏」切换。*/
  password?: boolean | undefined;
  /** 最大长度。*/
  maxLength?: number | undefined;
  /** 是否自动聚焦。*/
  autoFocus?: boolean | undefined;
  /** 回车回调。*/
  onPressEnter?: (() => void) | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  /**
   *  ** 校验状态 ** —— ** `'error'` / `'warning'` **。
   *
   *  ** 「填错了」必须有视觉反馈 **，
   *  ** 不然用户不知道哪里有问题 **。
   */
  status?: ControlStatus;
  /** 外观变体 —— ** `'outlined'` / `'borderless'` / `'filled'` **。*/
  variant?: 'outlined' | 'borderless' | 'filled' | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

/* *
 * ③ 输入框。
 *
 * **聚焦光圈**—— 聚焦时主色外发光，让「焦点在哪」一眼可见。
 */
export function Input({
  value,
  onChange,
  placeholder,
  size = 'lg',
  disabled = false,
  prefix,
  suffix,
  allowClear = false,
  password = false,
  maxLength,
  autoFocus = false,
  onPressEnter,
  label,
  status,
  variant,
  className,
  style,
}: InputProps) {
  // **密码可见性**—— 用 state 管，切换时重新计算 type
  const [visible, setVisible] = React.useState(false);
  const inputType = password ? (visible ? 'text' : 'password') : 'text';

  return (
    <AntInput
      className={['ss-input', className ?? ''].filter(Boolean).join(' ')}
      value={value}
      placeholder={placeholder}
      size={size === 'lg' ? 'middle' : 'small'}
      disabled={disabled}
      type={inputType}
      allowClear={allowClear}
      maxLength={maxLength}
      autoFocus={autoFocus}
      {...(prefix ? { prefix } : {})}
      {...(onChange ? { onChange: (event) => onChange(event.target.value) } : {})}
      {...(onPressEnter ? { onPressEnter } : {})}
      {...(label ? { 'aria-label': label } : {})}
      {...(status ? { status } : {})}
      {...(variant ? { variant } : {})}
      // **聚焦光圈**—— 让主题色参与过渡
      style={{
        ...(style ?? {}),
        transition: `box-shadow ${duration.fast}ms ${easing.swift}, border-color ${duration.fast}ms ${easing.swift}`,
      }}
      suffix={
        password ? (
          <PasswordToggle visible={visible} onToggle={() => setVisible(!visible)} />
        ) : (
          suffix
        )
      }
    />
  );
}

/* *
 * 内部—— 密码显示/隐藏切换按钮。
 *
 * **为什么拆出来**——
 *   拆出来能把 `Input` 的认知复杂度降到 Biome 的上限（15）以内。
 */
function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <button
      type="button"
      aria-label={visible ? t('ui.control.password.hide') : t('ui.control.password.show')}
      onClick={onToggle}
      style={{
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        padding: 0,
        color: 'var(--ant-color-text-secondary)',
        fontSize: 12,
      }}
    >
      {visible ? t('ui.control.password.hide') : t('ui.control.password.show')}
    </button>
  );
}

export interface TextareaProps {
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  /** 行数。*/
  rows?: number | undefined;
  /** 是否自动增高。*/
  autoSize?: boolean | undefined;
  /** 是否显示字数统计。*/
  showCount?: boolean | undefined;
  /** 最大长度。*/
  maxLength?: number | undefined;
  disabled?: boolean | undefined;
  label?: string | undefined;
  /** 校验状态 —— **`'error'` / `'warning'`**。*/
  status?: ControlStatus;
  /** 外观变体 —— **`'outlined'` / `'borderless'` / `'filled'`**。*/
  variant?: 'outlined' | 'borderless' | 'filled' | undefined;
  className?: string | undefined;
}

/* *
 * ④ 多行输入。
 */
export function Textarea({
  value,
  onChange,
  placeholder,
  rows = 4,
  autoSize = false,
  showCount = false,
  maxLength,
  disabled = false,
  label,
  className,
}: TextareaProps) {
  return (
    <AntInput.TextArea
      className={['ss-input', className ?? ''].filter(Boolean).join(' ')}
      value={value}
      placeholder={placeholder}
      rows={rows}
      autoSize={autoSize ? { minRows: rows } : false}
      showCount={showCount}
      maxLength={maxLength}
      disabled={disabled}
      {...(label ? { 'aria-label': label } : {})}
      {...(onChange ? { onChange: (event) => onChange(event.target.value) } : {})}
    />
  );
}

export interface NumberInputProps {
  value?: number | undefined;
  onChange?: ((value: number | undefined) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  size?: ButtonSize | undefined;
  disabled?: boolean | undefined;
  label?: string | undefined;
  /**
   *  ** 是否显示上下调节按钮** ——  **默认 `false`**。
   *
   *  ** 为什么默认关掉** ——
   *    **用户反馈：「数字在聚焦的时候， 里面那两条浅色的竖线不要」**。
   *    **实测**： **AntD 6 的 `.ant-input-number-actions`  平时 `width: 0`**，
   *    **聚焦时展开**， **露出上下两个调节按钮的边框**——
   *    **看起来就是「两条浅色的竖线」**。
   *    ** 传 `controls={false}`  AntD 直接不渲染它**。
   *
   *  ** 为什么不写死** ——
   *    **「所有组件都要可配置」** ——  **要的时候传 `true` 开回来**。
   */
  controls?: boolean | undefined;
  /** 校验状态 —— **`'error'` / `'warning'`**。*/
  status?: ControlStatus;
  className?: string | undefined;
}

/* *
 * ⑤ 数字输入。
 */
export function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  size = 'lg',
  disabled = false,
  label,
  controls = false,
  status,
  className,
}: NumberInputProps) {
  return (
    <AntInputNumber
      className={['ss-input', className ?? ''].filter(Boolean).join(' ')}
      {...(value !== undefined ? { value } : {})}
      // **value 要条件展开**——
      //    显式传 `value: undefined` 在 exactOptionalPropertyTypes 下是类型错误，
      //    而且 AntD 会把它当成「受控但无值」。
      size={size === 'lg' ? 'middle' : 'small'}
      disabled={disabled}
      {...(min !== undefined ? { min } : {})}
      {...(max !== undefined ? { max } : {})}
      {...(step !== undefined ? { step } : {})}
      {...(label ? { 'aria-label': label } : {})}
      {...(status ? { status } : {})}
      // ** `controls` 默认关掉** ——
      //    **实测**：**AntD 6 的调节按钮  聚焦时展开， 露出两条竖线**。
      //    **理由见 `NumberInputProps.controls` 的注释**。
      controls={controls}
      // **onChange 要包一层**——
      //    AntD 的 InputNumber 签名是 `(value: number | null) => void`，
      //    我们的是 `(value: number | undefined) => void`—— 类型不兼容。
      {...(onChange ? { onChange: (next: number | null) => onChange(next ?? undefined) } : {})}
    />
  );
}

// ══════════════════════════════════════════════════════════
// ③ 选择
// ══════════════════════════════════════════════════════════

export interface SelectOption {
  /** 选项值。*/
  value: string;
  /** 显示文案。*/
  label: ReactNode;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
}

export interface SelectProps {
  /** 选项。*/
  options: SelectOption[];
  /**
   *  ** 当前值 **。
   *
   *  ** 不写 =「不受控」** —— ** 组件自己管状态 **。
   */
  value?: string | undefined;
  /**
   *  ** 初始值 ** —— ** 不写 `value` 时用它 **。
   */
  defaultValue?: string | undefined;
  /** 变更回调。*/
  onChange?: ((value: string) => void) | undefined;
  /** 占位符。*/
  placeholder?: string | undefined;
  /** 尺寸。*/
  size?: ButtonSize | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 是否允许搜索。*/
  showSearch?: boolean | undefined;
  /** 是否允许多选。*/
  multiple?: boolean | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  /** 校验状态 —— **`'error'` / `'warning'`**。*/
  status?: ControlStatus;
  /** 额外的内联样式——**AntD 兼容**（业务代码传 `width: '100%'`）。*/
  style?: React.CSSProperties | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 选择器。
 *
 * **面板用 AntD 的**—— 它的虚拟滚动、键盘导航、搜索过滤都很完善，
 *    自己写要几百行且不如它好用。
 * **我们只统一「外观规格」**—— 尺寸、圆角、令牌。
 */
export function Select({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  size = 'lg',
  disabled = false,
  showSearch = false,
  multiple = false,
  label,
  status,
  style,
  className,
}: SelectProps) {
  // **选项要重新映射**——
  //    AntD 的 `DefaultOptionType` 要求 `label` 是 `ReactNode` 且 `value` 是 `string | number`，
  //    我们的 `SelectOption` 还带了 `disabled`，得显式挑出来。
  const antdOptions = options.map((option) => ({
    label: option.label,
    value: option.value,
    ...(option.disabled !== undefined ? { disabled: option.disabled } : {}),
  }));

  /**
   *  ** 受控 / 不受控 **。
   *
   *  ** 不受控时组件自己管状态 ** ——
   *  ** 否则「不传 `value`」的用法会变成「永远选不中」**。
   */
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;

  return (
    <AntSelect
      className={['ss-select', className ?? ''].filter(Boolean).join(' ')}
      {...(style ? { style } : {})}
      // **可选属性全部条件展开**——
      //    `value: undefined` / `placeholder: undefined` / `mode: undefined`

      {...(currentValue !== undefined ? { value: currentValue } : {})}
      popupClassName="ss-select-dropdown"
      {...(placeholder !== undefined ? { placeholder } : {})}
      size={size === 'lg' ? 'middle' : 'small'}
      disabled={disabled}
      showSearch={showSearch}
      {...(multiple ? { mode: 'multiple' as const } : {})}
      options={antdOptions}
      {...(label ? { 'aria-label': label } : {})}
      {...(status ? { status } : {})}
      onChange={(next) => {
        const nextValue = String(next);
        //  ** 不受控时自己也更新 **。
        if (!isControlled) setInnerValue(nextValue);
        onChange?.(nextValue);
      }}
    />
  );
}

export interface CheckboxProps {
  /**
   *  ** 是否选中 **。
   *
   *  ** 不写 =「不受控」** —— ** 组件自己管状态 **。
   *  ** 写了 =「受控」** —— ** 外部说了算 **。
   */
  checked?: boolean | undefined;
  /**
   *  ** 初始选中状态 ** —— ** 不写 `checked` 时用它 **。
   */
  defaultChecked?: boolean | undefined;
  /** 变更回调。*/
  onChange?: ((checked: boolean) => void) | undefined;
  /** 标签。*/
  label?: ReactNode | undefined;
  /**
   *  ** 无障碍名称 ** —— ** 读屏软件读的 **。
   *
   *  ** 没有可见标签时必须给 **。
   */
  ariaLabel?: string | undefined;
  /** 表单里的 name。*/
  name?: string | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 是否半选。*/
  indeterminate?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑦ 复选框。
 */
export function Checkbox({
  checked,
  defaultChecked = false,
  onChange,
  label,
  ariaLabel,
  name,
  disabled = false,
  indeterminate = false,
  className,
}: CheckboxProps) {
  /**
   *  ** 受控 / 不受控 **。
   *
   *  ** 不受控时组件自己管状态 ** ——
   *  ** 否则「不传 `checked`」的用法会变成「永远选不中」**。
   */
  const [innerChecked, setInnerChecked] = React.useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : innerChecked;

  return (
    <AntCheckbox
      className={['ss-checkbox', className ?? ''].filter(Boolean).join(' ')}
      checked={isChecked}
      disabled={disabled}
      indeterminate={indeterminate}
      {...(name ? { name } : {})}
      {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}
      onChange={(event) => {
        //  ** 不受控时自己也更新 **。
        if (!isControlled) setInnerChecked(event.target.checked);
        onChange?.(event.target.checked);
      }}
    >
      {label}
    </AntCheckbox>
  );
}

export interface RadioProps {
  /** 选项组。*/
  options: SelectOption[];
  /**
   *  ** 当前值 **。
   *
   *  ** 不写 =「不受控」** —— ** 组件自己管状态 **。
   */
  value?: string | undefined;
  /**
   *  ** 初始值 ** —— ** 不写 `value` 时用它 **。
   */
  defaultValue?: string | undefined;
  /** 变更回调。*/
  onChange?: ((value: string) => void) | undefined;
  /** 名称。*/
  name?: string | undefined;
  /**
   *  ** 无障碍名称 ** —— ** 读屏软件读的 **。
   *
   *  ** 单选组没有可见标签时必须给 **。
   */
  ariaLabel?: string | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑧ 单选组。
 */
export function Radio({
  options,
  value,
  defaultValue,
  onChange,
  name,
  ariaLabel,
  disabled = false,
  className,
}: RadioProps) {
  /**
   *  ** 受控 / 不受控 **。
   *
   *  ** 不受控时组件自己管状态 ** ——
   *  ** 否则「不传 `value`」的用法会变成「永远选不中」**。
   */
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;

  return (
    <AntRadio.Group
      className={['ss-radio-group', className ?? ''].filter(Boolean).join(' ')}
      value={currentValue}
      {...(name ? { name } : {})}
      {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}
      disabled={disabled}
      // **`event.target.value` 可能是 undefined**——
      //    TS 的 RadioChangeEvent 把 target 标成可选。
      //    我们的 value 一定是 string，所以取不到就用空串兜底。
      onChange={(event: { target: { value?: string } }) => {
        const next = event.target.value ?? '';
        //  ** 不受控时自己也更新 **。
        if (!isControlled) setInnerValue(next);
        onChange?.(next);
      }}
    >
      {options.map((option) => (
        <AntRadio
          key={option.value}
          value={option.value}
          disabled={option.disabled ?? disabled}
          // **设计语言类**——**自绘圆点 + 选中渐变**
          className="ss-radio"
        >
          {option.label}
        </AntRadio>
      ))}
    </AntRadio.Group>
  );
}

export interface SegmentedControlProps {
  /** 选项。*/
  options: SelectOption[];
  /**
   *  ** 当前值 **。
   *
   *  ** 不写 =「不受控」** —— ** 组件自己管状态 **。
   */
  value?: string | undefined;
  /**
   *  ** 初始值 ** —— ** 不写 `value` 时用它 **。
   */
  defaultValue?: string | undefined;
  /** 变更回调。*/
  onChange?: ((value: string) => void) | undefined;
  /** 尺寸。*/
  size?: ButtonSize | undefined;
  /** 是否块级。*/
  block?: boolean | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑨ 分段控件。
 *
 * **滑块指示器**—— AntD 的 Segmented 本身就有，
 *    我们只统一尺寸和配色。
 *
 * **是 AntD `Segmented` 的超集**—— 业务代码零改动。
 */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  size = 'lg',
  block = false,
  label,
  className,
}: SegmentedControlProps) {
  /**
   *  ** 受控 / 不受控 **。
   *
   *  ** 不受控时组件自己管状态 **。
   */
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;

  return (
    <AntSegmented
      className={['ss-segmented', className ?? ''].filter(Boolean).join(' ')}
      options={options.map((option) => ({ label: option.label, value: option.value }))}
      {...(currentValue !== undefined ? { value: currentValue } : {})}
      size={size === 'lg' ? 'middle' : 'small'}
      block={block}
      {...(label ? { 'aria-label': label } : {})}
      {...(status ? { status } : {})}
      onChange={(next) => {
        const nextValue = String(next);
        //  ** 不受控时自己也更新 **。
        if (!isControlled) setInnerValue(nextValue);
        onChange?.(nextValue);
      }}
    />
  );
}

// ══════════════════════════════════════════════════════════
// ④ 快捷键 / 搜索
// ══════════════════════════════════════════════════════════

export interface SearchInputProps {
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  /** 快捷键提示（显示在右侧）。*/
  shortcut?: string | undefined;
  /** 是否自动聚焦。*/
  autoFocus?: boolean | undefined;
  /** 回车回调。*/
  onSearch?: ((value: string) => void) | undefined;
  size?: ButtonSize | undefined;
  className?: string | undefined;
}

/* *
 * ⑩ 搜索框。
 *
 * **⌘K 徽标**—— 让用户知道有快捷键。
 * **聚焦光圈**—— 和普通 Input 一致。
 */
export function SearchInput({
  value,
  onChange,
  placeholder,
  shortcut,
  autoFocus = false,
  onSearch,
  size = 'lg',
  className,
}: SearchInputProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  /**
   *  ** 受控 / 不受控 **。
   *
   *  ** `value` 是 `undefined` 时不能往下传 **——
   *  ** 传了 `undefined` 会让 `Input` 以为自己是受控的 **，
   *  ** 结果就是「打不了字」**。
   */
  const [innerValue, setInnerValue] = React.useState('');
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : innerValue;

  return (
    <Input
      {...(className ? { className } : {})}
      value={currentValue}
      placeholder={placeholder}
      size={size}
      autoFocus={autoFocus}
      label={placeholder ?? t('common.action.search')}
      onChange={(next) => {
        //  ** 不受控时自己也更新 **。
        if (!isControlled) setInnerValue(next);
        onChange?.(next);
      }}
      {...(onSearch ? { onPressEnter: () => onSearch(currentValue) } : {})}
      prefix={<SearchGlyph />}
      {...(shortcut ? { suffix: <ShortcutBadge text={shortcut} /> } : {})}
    />
  );
}

/* *
 * 内部—— 放大镜图标（内联 SVG，不引图标库依赖）。
 */
function SearchGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

/* *
 * 内部—— 快捷键徽标。
 */
function ShortcutBadge({ text }: { text: string }) {
  return (
    <kbd
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '1px 5px',
        borderRadius: radius.sm,
        border: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-fill-quaternary)',
        color: 'var(--ant-color-text-tertiary)',
        fontSize: 11,
        lineHeight: 1.4,
        fontFamily: 'inherit',
      }}
    >
      {text}
    </kbd>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 标签页
// ══════════════════════════════════════════════════════════

export interface TabItem {
  /** 唯一 key。*/
  key: string;
  /** 显示文案。*/
  label: ReactNode;
  /** 图标。*/
  icon?: ReactNode | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 徽标数量。*/
  count?: number | undefined;
  /**
   **标签页内容**。
   *
   **为什么要有**——
   **AntD 的 `TabsProps['items']`**是**`children` 的**，
   **照着 AntD 写的调用方会踩坑**（**TS 直接报错**）。
   **加上它，**两边 API 就一致了**。
   */
  children?: React.ReactNode | undefined;
}

export interface TabsProps {
  /** 标签项。*/
  items: TabItem[];
  /** 当前激活的 key。*/
  activeKey: string;
  /** 变更回调。*/
  onChange: (key: string) => void;
  /** 尺寸。*/
  size?: ButtonSize | undefined;
  /** 是否块级（占满宽度）。*/
  block?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑪ 标签页。
 *
 * **自己画指示条**—— AntD 的 Tabs 指示条是 CSS 过渡，
 *    我们用 motion 的弹簧动画，滑动更跟手。
 */
/**
 * 标签页 —— **基于 AntD 的 `Tabs`**。
 *
 * ======================================================================
 * 为什么改成 AntD
 * ======================================================================
 *
 * **之前自研的是「指示条跟随选中项」** —— ** 用 `ResizeObserver` 量位置 **，
 * ** 再用 `motion` 的 `layout` 让它滑过去 **。
 *
 * **AntD 6 的 `Tabs` 自带 `ink` 指示器 **：
 * - ** 宽度跟着标签文字宽度变 **（** 和我们自研的一样 **）。
 * - ** 自己处理 `ResizeObserver` **（** 标签换行、容器变化 **）。
 * - ** 键盘导航 **（** 左右方向键切换 **）。
 * - ** `role="tablist"` / `aria-selected` ** —— ** 不用自己写 **。
 *
 * ** 视觉差异 **：
 * - ** AntD 的指示器用主色 **，** 我们自研的用「主渐变 + 光晕」**。
 * - ** 可以用 CSS 覆盖 AntD 的指示器 **，** 保留渐变效果 **。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function Tabs({
  items,
  activeKey,
  onChange,
  size = 'lg',
  block = false,
  className,
}: TabsProps) {
  return (
    <AntTabs
      activeKey={activeKey}
      onChange={(key) => onChange(String(key))}
      items={items.map((item) => ({
        key: item.key,
        label: item.label,
        children: item.children,
        ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
        ...(item.count !== undefined ? { label: item.label } : {}),
      }))}
      size={size === 'lg' ? 'middle' : 'small'}
      {...(block ? { className: 'ss-tabs--block' } : {})}
      className={['ss-tabs', className ?? ''].filter(Boolean).join(' ')}
    />
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 容器
// ══════════════════════════════════════════════════════════

export interface ControlGroupProps {
  children?: ReactNode;
  /** 标签（放在控件上方）。*/
  label?: string | undefined;
  /** 补充说明。*/
  hint?: string | undefined;
  /** 错误信息——**有错时显示，且文字变红**。*/
  error?: string | undefined;
  /** 是否必填。*/
  required?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑫ 表单字段容器。
 *
 * **错误优先**—— 有错误时 hint 让位给 error。
 */
export function ControlGroup({
  children,
  label,
  hint,
  error,
  required = false,
  className,
}: ControlGroupProps) {
  return (
    <div {...(className ? { className } : {})} style={{ display: 'grid', gap: space.xs }}>
      {label ? (
        // **用 `<span>` 而不是 `<label>`**——
        //    我们不知道子控件的 id，`<label>` 没有 `for` 就没有关联，
        //    屏幕阅读器会读成孤立标签。
        // **真正的关联由子控件的 `aria-label` 负责**。
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 13,
            fontWeight: 500,
            color: error ? 'var(--ant-color-error)' : 'var(--ant-color-text-secondary)',
          }}
        >
          {label}
          {required ? (
            <span style={{ color: 'var(--ant-color-error)' }} aria-hidden>
              *
            </span>
          ) : null}
        </span>
      ) : null}

      {children}

      {error ? (
        <span style={{ fontSize: 12, color: 'var(--ant-color-error)' }} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span style={{ fontSize: 12, color: 'var(--ant-color-text-tertiary)' }}>{hint}</span>
      ) : null}
    </div>
  );
}
