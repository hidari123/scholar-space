/* *
 * L1 原子组件—— 图标 / 头像 / 徽标 / 加载 / 分割线 等最基础的件。
 *
 * **为什么要这一层**——
 *   审计发现现状是各站直接用 AntD 的 `Avatar` / `Badge` / `Tag` / `Spinner`，
 * **后果**：尺寸、动效、主题色全靠各站自己调 → 5 个站做出 5 种样子。
 *
 * **原子层的职责**——
 *   ① 统一尺寸（用令牌，不用魔法数字）
 *   ② 统一动效（用 L0 原语）
 *   ③ 统一主题跟随（不硬编码颜色）
 */

'use client';

import { AnimatePresence, type MotionStyle, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { Badge as AntBadge, Tag as AntTag, Tooltip as AntTooltip } from '../../antd';
import { FadeIn, Magnetic, ScaleIn } from '../../motion/primitives';
import { radius, space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';
import { BorderBeamCard } from './border-beam';
import {
  IconBell,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCopy,
  IconEdit,
  IconFile,
  IconGlobe,
  IconHelp,
  IconInfo,
  IconLogout,
  IconMenu,
  IconPalette,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShield,
  IconSun,
  IconUser,
  IconWarning,
} from './icons';

/**
 **滑块几何常量**——**必须和 `macaron.css` 里的值一致**。
 *
 **手柄直径**——**20px**（见 `::-webkit-slider-thumb`）。
 **轨道两端内缩**——**10px**（**半个手柄**，见 `::-webkit-slider-runnable-track`）。
 *
 **注意有两处 10px**——
 **① `.ss-slider` 的 `padding: 0 10px`**（**影响手柄行程**）；
 **② 轨道伪元素的 `margin: 0 10px`**（**影响轨道长度**）。
 **算轨道长度时两个都要减**，**少减一个就会差 7.5px**（**实测踩过**）。
 *
 **为什么手柄是 20px 而不是 18px**——
 **用户反馈：「你没发现这个滑块还是不对吗！！！」**。
 **旧值 18px + `border: 2px` = 实际 22px**（**border 不算进 width/height**），
 **而滑块盒子只有 20px**——**溢出 2px，Chrome 把它「向下对齐」**，
 **结果手柄偏下、白圈被切**。
 **现在**：`box-sizing: border-box` +**20px**——**边框算进尺寸，不溢出**。
 */
const THUMB_SIZE = 20;
const TRACK_INSET = 10;
/** 轨道总缩进**——**padding + margin，各 10px × 2**。*/
const TRACK_TOTAL_INSET = TRACK_INSET * 4;

export type { AtmosphereProps, AtmosphereVariant } from './atmosphere';
export { Atmosphere } from './atmosphere';
export type {
  BeamPreset,
  BeamPresetKey,
  BorderBeamCardProps,
  BorderBeamProps,
} from './border-beam';
export { BEAM_PRESETS, getBeamPreset } from './border-beam';
export type { AppIconProps } from './icons';
export type { PointerGlowProps } from './motion';
export { PointerGlow } from './motion';
export type { StateMarkProps } from './state-marks';
export { StateMark } from './state-marks';
/* *
 * **图标集**——**内联 SVG，零依赖**。
 *
 * **为什么自己画**——
 *   ·**我们要「自研」**——**不引入第三方图标库**
 *   ·**风格统一**（**同一套 stroke width / linecap**）
 *   ·**零额外体积**
 */
/**
 **边框流光**——**自研**（**AntD v6 才有，**我们是 v5**）。
 */
export {
  BorderBeamCard,
  IconBell,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCopy,
  IconEdit,
  IconFile,
  IconGlobe,
  IconHelp,
  IconInfo,
  IconLogout,
  IconMenu,
  IconPalette,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShield,
  IconSun,
  IconUser,
  IconWarning,
};

/* *
 * ① 图标尺寸令牌。
 *
 * **和字号联动**—— 图标通常比文字略小一点才协调。
 */
export const iconSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
} as const;

/** 图标尺寸令牌类型。*/
export type IconSizeToken = keyof typeof iconSize;

export interface IconProps {
  /** 图标元素（AntD 图标组件或任意 SVG）。*/
  icon: ReactNode;
  /** 尺寸。*/
  size?: IconSizeToken | undefined;
  /** 颜色—— 默认跟随文字色。*/
  color?: string | undefined;
  /** 无障碍标签——**没有它屏幕阅读器读不出来**。*/
  label?: string | undefined;
  /** 是否旋转（用于 loading 类图标）。*/
  spinning?: boolean | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

/* *
 * ① 图标。
 *
 * **为什么不用 AntD 的图标组件直接用**——
 *   AntD 的图标只能设 `style.fontSize`，没有语义化的尺寸令牌；
 *   而且没有「旋转」的标准做法。
 */
export function Icon({
  icon,
  size = 'md',
  color,
  label,
  spinning = false,
  className,
  style,
}: IconProps) {
  const pixels = iconSize[size];

  return (
    <span
      // **className 合并**—— 传进来的和 spinning 生成的要拼一起
      className={[className, spinning ? 'ss-spin' : ''].filter(Boolean).join(' ')}
      // **无障碍**——
      //    有 label → role="img" + aria-label（可被朗读）
      //    没有   → aria-hidden（纯装饰，不打扰屏幕阅读器）
      // **两者不能同时出现**—— 所以用条件展开
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: pixels,
        lineHeight: 1,
        color: color ?? 'inherit',
        ...style,
      }}
    >
      {icon}
    </span>
  );
}

/* *
 * 头像尺寸令牌（px）。
 *
 * **为什么要有令牌**——
 *   之前 `size` 是个裸数字，**各站传的值都不一样**（28/30/32/36…），
 * **结果头像大小参差不齐**。
 */
export const avatarSize = {
  xs: 20,
  sm: 24,
  md: 32,
  lg: 40,
  xl: 48,
} as const;

/** 头像尺寸令牌类型。*/
export type AvatarSizeToken = keyof typeof avatarSize;

export interface AvatarProps {
  /** 文字（通常是姓名首字母）。*/
  text?: string | undefined;
  /** 自定义内容（图片等）。*/
  children?: ReactNode;
  /** 尺寸（像素）——**优先用 `avatarSize` 令牌**。*/
  size?: number | undefined;
  /**
   * 尺寸令牌。
   *
   * **和 `size` 同时给时 `size` 优先**——
   * **`size` 是历史 API**，**新代码用 `sizeToken`**。
   */
  sizeToken?: AvatarSizeToken | undefined;
  /** 背景色——**不给就用主渐变**。*/
  color?: string | undefined;
  /** 形状。*/
  shape?: 'circle' | 'square' | undefined;
  /** 在线状态点。*/
  status?: 'online' | 'offline' | 'busy' | undefined;
  /**
   * 变体。
   *
   * **`gradient`（默认）**—— 主渐变底 + 光晕（用户感知最强的形态）
   * **`plain`**—— 淡底 + 主色文字（列表里的次要头像）
   */
  variant?: 'gradient' | 'plain' | undefined;
  className?: string | undefined;
}

export function Avatar({
  text,
  children,
  size,
  sizeToken = 'md',
  color,
  shape = 'circle',
  status,
  variant = 'gradient',
  className,
}: AvatarProps) {
  const px = size ?? avatarSize[sizeToken];
  const radiusClass = shape === 'square' ? 'rounded-control' : 'rounded-full';

  // 字号跟着头像大小走—— 固定 13px 在 24px 的头像里会撑爆。
  // 用 px * 0.4，大致是「一个中文字刚好放得下」的比例。
  const fontSize = Math.max(10, Math.round(px * 0.4));

  // 只取第一个字符。
  //
  // 为什么
  //   用户反馈：「名字占的太大了」。
  //   头像里放完整名字会挤爆小尺寸的头像，
  //   而头像是「标识」不是「名牌」——
  //   一个字就够认人，完整名字在旁边的菜单里。
  const initial = text ? text.trim().slice(0, 1) : undefined;

  // 渐变变体—— 主渐变 + 细描边（不要粗光环）。
  // 基础变体—— 淡底 + 主色文字。
  const baseClass = [
    'ss-avatar',
    'relative inline-flex items-center justify-center',
    radiusClass,
    'font-medium ss-interactive select-none',
    variant === 'gradient' ? 'ss-avatar-gradient text-white' : 'ss-avatar-soft text-primary',
    className ?? '',
  ].join(' ');

  return (
    <span
      className={baseClass}
      style={{
        width: px,
        height: px,
        fontSize,
        ...(color ? { background: color } : {}),
      }}
    >
      <span
        className="inline-flex items-center justify-center w-full h-full overflow-hidden"
        style={{ borderRadius: shape === 'square' ? 'inherit' : '9999px' }}
      >
        {children ?? initial}
      </span>

      {/* 状态点—— 右下角小圆点 + 描边分隔 */}
      {status ? (
        <span
          aria-hidden
          className="ss-avatar-status"
          style={{
            width: Math.max(7, Math.round(px * 0.26)),
            height: Math.max(7, Math.round(px * 0.26)),
            background:
              status === 'online'
                ? 'var(--ant-color-success)'
                : status === 'busy'
                  ? 'var(--ant-color-warning)'
                  : 'var(--ant-color-text-tertiary)',
          }}
        />
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps {
  /**
   * 头像列表。
   *
   * **每人可以有各自的颜色**—— 用户反馈：「第一颜色要有差异」。
   *  一组全是同一个紫色，看着像复制粘贴。
   */
  people: readonly {
    text?: string | undefined;
    key?: string | undefined;
    /** 覆盖这个人的渐变色（任意 CSS 颜色值）。*/
    color?: string | undefined;
  }[];
  /** 尺寸。*/
  sizeToken?: AvatarSizeToken | undefined;
  /** 最多显示几个（其余折叠成 `+N`）。*/
  max?: number | undefined;
  className?: string | undefined;
}

export function AvatarGroup({ people, sizeToken = 'sm', max = 4, className }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;

  // 重叠量按头像大小算—— 固定 -8px 在 24px 的头像上会叠掉三分之一。
  const overlap = Math.round(avatarSize[sizeToken] * 0.28);

  return (
    <span className={`inline-flex items-center ${className ?? ''}`}>
      {shown.map((person, index) => (
        <span
          key={person.key ?? person.text ?? index}
          className="ss-avatar-group-item"
          style={{ marginLeft: index === 0 ? 0 : -overlap, zIndex: shown.length - index }}
        >
          <Avatar
            text={person.text}
            sizeToken={sizeToken}
            {...(person.color ? { color: person.color } : {})}
          />
        </span>
      ))}

      {rest > 0 ? (
        <span
          className="ss-avatar-group-item ss-avatar-group-rest
                     ss-surface-hover ss-text-tertiary text-caption font-medium"
          style={{
            marginLeft: -overlap,
            width: avatarSize[sizeToken],
            height: avatarSize[sizeToken],
          }}
        >
          {`+${rest}`}
        </span>
      ) : null}
    </span>
  );
}

export interface BadgeProps {
  /** 徽标内容。*/
  content?: ReactNode | undefined;
  /** 状态点（不显示数字）。*/
  status?: 'success' | 'processing' | 'error' | 'warning' | 'default' | undefined;
  /**
   * AntD 兼容—— 状态文字（不包 children 时显示在右上角）。
   * 业务代码的「在线 / 离线」就是这么写的。
   */
  text?: ReactNode | undefined;
  /** 包裹的内容。*/
  children?: ReactNode;
  /** 是否显示零。*/
  showZero?: boolean | undefined;
  /** 最大值—— 超出显示 `99+`。*/
  max?: number | undefined;
  /** 是否有点动画（处理中状态用）。*/
  pulse?: boolean | undefined;
  /** 额外的内联样式。*/
  style?: React.CSSProperties | undefined;
  className?: string | undefined;
}

/* *
 * ③ 徽标。
 *
 * **为什么加 `pulse`**——
 *「处理中」的状态如果只是静态数字，用户不知道它在动。
 *   加个呼吸动画能明确传达「还在跑」。
 *
 * **是 AntD `Badge` 的超集**—— 业务代码零改动。
 */
export function Badge({
  content,
  status,
  text,
  children,
  showZero = false,
  max = 99,
  pulse = false,
  style,
  className,
}: BadgeProps) {
  const badge = (
    <AntBadge
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      {...(content !== undefined ? { count: content } : {})}
      {...(status ? { status } : {})}
      {...(text !== undefined ? { text } : {})}
      showZero={showZero}
      overflowCount={max}
    >
      {children}
    </AntBadge>
  );

  if (!pulse) return badge;

  return (
    <ScaleIn>
      <span style={{ display: 'inline-flex' }}>{badge}</span>
    </ScaleIn>
  );
}

export interface TagProps {
  /** 文案。*/
  children: ReactNode;
  /** 语义色——**跟随主题，不硬编码**。*/
  tone?: 'default' | 'success' | 'processing' | 'error' | 'warning' | undefined;
  /**
   * AntD 兼容的颜色—— 任意颜色字符串或预设色名。
   * **和 `tone` 的关系**：`tone` 优先（我们的语义），没给 `tone` 才用 `color`。
   */
  color?: string | undefined;
  /** 是否可关闭。*/
  closable?: boolean | undefined;
  /** 关闭回调——**签名要和 AntD 一致**（不是 `() => void`）。*/
  onClose?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined;
  /** 是否带图标。*/
  icon?: ReactNode | undefined;
  /** 是否有边框。*/
  bordered?: boolean | undefined;
  /** 额外的内联样式——**AntD 兼容**（业务代码会传 `marginInlineEnd: 0`）。*/
  style?: React.CSSProperties | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 标签。
 *
 * **是 AntD `Tag` 的超集**—— 业务代码原来怎么写现在还能怎么写。
 *    这样把 AntD 版本换成我们的版本时，业务代码零改动。
 */
export function Tag({
  children,
  tone,
  color,
  closable,
  onClose,
  icon,
  bordered,
  style,
  className,
}: TagProps) {
  // tone 优先—— 我们的语义色比 AntD 的原始颜色更重要
  const effectiveColor = tone && tone !== 'default' ? tone : color;

  // 语义色映射到马卡龙类。
  //
  // 为什么不用 AntD 的 color 预设：
  //   AntD 的预设是 "magenta" / "red" / "blue" ...，
  //   传 "primary" 它不认—— 会走默认的灰底灰字。
  //   而用户/业务代码习惯写 color="primary"，
  //   所以我们把语义名映射到自己的类。
  const TONE_CLASS: Record<string, string> = {
    primary: 'ss-tag-primary',
    success: 'ss-tag-success',
    warning: 'ss-tag-warning',
    error: 'ss-tag-error',
    info: 'ss-tag-info',
    processing: 'ss-tag-processing',
    default: 'ss-tag-default',
  };

  const toneKey = effectiveColor && TONE_CLASS[effectiveColor] ? effectiveColor : 'default';

  // 非语义色（用户传了 hex 或 AntD 预设）—— 交给 AntD 自己的处理。
  const isSemantic = Boolean(effectiveColor && TONE_CLASS[effectiveColor]);

  return (
    <AntTag
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      className={['ss-tag', TONE_CLASS[toneKey] ?? '', className ?? ''].filter(Boolean).join(' ')}
      {...(!isSemantic && effectiveColor ? { color: effectiveColor } : {})}
      // onClose 要单独判断——
      // `closable: true, onClose: undefined` 在 exactOptionalPropertyTypes
      // 下是类型错误（显式传 undefined 不等于不传）。
      {...(closable ? { closable: true } : {})}
      {...(onClose ? { onClose } : {})}
      {...(icon ? { icon } : {})}
      {...(bordered !== undefined ? { bordered } : {})}
    >
      {children}
    </AntTag>
  );
}

export interface KbdProps {
  /** 按键内容—— 比如 `K` 或 `⌘`。*/
  children: ReactNode;
  className?: string | undefined;
}

/* *
 * ⑦ 快捷键标记。
 *
 * **⌘K 命令面板、搜索框都要用**—— 统一视觉。
 */
export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      {...(className ? { className } : {})}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 20,
        height: 20,
        padding: '0 5px',
        borderRadius: radius.sm,
        border: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-fill-quaternary)',
        color: 'var(--ant-color-text-secondary)',
        fontFamily: 'var(--ant-font-family, inherit)',
        fontSize: 11,
        lineHeight: 1,
      }}
    >
      {children}
    </kbd>
  );
}

export interface CodeProps {
  /** 代码内容。*/
  children: ReactNode;
  /** 是否是块级代码。*/
  block?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑧ 行内代码 / 代码块。
 */
export function Code({ children, block = false, className }: CodeProps) {
  if (block) {
    return (
      <pre
        {...(className ? { className } : {})}
        style={{
          margin: 0,
          padding: `${space.md}px ${space.lg}px`,
          borderRadius: radius.md,
          background: 'var(--ant-color-fill-quaternary)',
          border: '1px solid var(--ant-color-border-secondary)',
          overflow: 'auto',
          fontFamily: 'var(--ant-font-family, inherit)',
          fontSize: 13,
          lineHeight: 1.6,
        }}
      >
        <code>{children}</code>
      </pre>
    );
  }

  return (
    <code
      {...(className ? { className } : {})}
      style={{
        padding: '1px 5px',
        borderRadius: radius.sm,
        background: 'var(--ant-color-fill-quaternary)',
        color: 'var(--ant-color-text)',
        fontFamily: 'var(--ant-font-family, inherit)',
        fontSize: 13,
      }}
    >
      {children}
    </code>
  );
}

export interface SpinnerProps {
  /** 尺寸（像素）。*/
  size?: number | undefined;
  /** 是否带文字。*/
  label?: string | undefined;
  className?: string | undefined;
}

/* *
 * ④ 加载指示器。
 *
 * **为什么自己写**——
 *   AntD 的 `Spin` 尺寸不能小于 16px，且没有「无障碍播报」。
 */
export function Spinner({ size = 16, label, className }: SpinnerProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <span
      {...(className ? { className } : {})}
      role="status"
      aria-live="polite"
      aria-label={label ?? t('ui.atom.spinner.loading')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        color: 'var(--ant-color-text-secondary)',
      }}
    >
      <span
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: `${Math.max(2, Math.round(size / 8))}px solid var(--ant-color-border)`,
          borderTopColor: 'var(--ant-color-primary)',
          display: 'inline-block',
        }}
        className="ss-spin"
      />
      {label ? <span style={{ fontSize: 13 }}>{label}</span> : null}
    </span>
  );
}

export interface DividerProps {
  /** 文字。*/
  children?: ReactNode | undefined;
  /** 方向。*/
  direction?: 'horizontal' | 'vertical' | undefined;
  /** 是否虚线。*/
  dashed?: boolean | undefined;
  /** 额外的内联样式——**AntD 兼容**（业务代码会传 `margin: 0`）。*/
  style?: React.CSSProperties | undefined;
  className?: string | undefined;
}

/* *
 * ⑤ 分割线。
 */
export function Divider({
  children,
  direction = 'horizontal',
  dashed = false,
  style,
  className,
}: DividerProps) {
  const base: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    color: 'var(--ant-color-text-tertiary)',
    fontSize: 12,
  };

  if (direction === 'vertical') {
    return (
      <span
        {...(className ? { className } : {})}
        // **竖向分割线用 <span>**——
        //    <hr> 只能表达水平分隔，竖向的用 span 视觉表达就够了
        style={{
          display: 'inline-block',
          width: 1,
          height: '1em',
          margin: '0 4px',
          verticalAlign: 'middle',
          borderLeft: dashed
            ? '1px dashed var(--ant-color-border)'
            : '1px solid var(--ant-color-border)',
          ...(style ?? {}),
        }}
      />
    );
  }

  return (
    <div
      {...(className ? { className } : {})}
      style={{
        ...base,
        width: '100%',
        margin: '16px 0',
        ...(style ?? {}),
      }}
    >
      {children ? (
        <>
          <span
            style={{
              flex: 1,
              borderTop: dashed
                ? '1px dashed var(--ant-color-border)'
                : '1px solid var(--ant-color-border)',
            }}
          />
          <span>{children}</span>
          <span
            style={{
              flex: 1,
              borderTop: dashed
                ? '1px dashed var(--ant-color-border)'
                : '1px solid var(--ant-color-border)',
            }}
          />
        </>
      ) : (
        <span
          style={{
            flex: 1,
            borderTop: dashed
              ? '1px dashed var(--ant-color-border)'
              : '1px solid var(--ant-color-border)',
          }}
        />
      )}
    </div>
  );
}

export interface IconButtonProps {
  /** 图标。*/
  icon: ReactNode;
  /** 点击回调。*/
  onClick?: (() => void) | undefined;
  /** 无障碍标签——**必填**，图标按钮没有文字。*/
  label: string;
  /** 尺寸。*/
  size?: IconSizeToken | undefined;
  /** 是否危险操作。*/
  danger?: boolean | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 是否磁吸。*/
  magnetic?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ⑧ 图标按钮。
 *
 * **磁吸效果**—— 鼠标靠近时轻微吸引，有「活着」的感觉。
 * **但要注意**—— 磁吸在密集工具栏里会互相干扰，
 *   所以默认关闭，由调用方显式开启。
 */
export function IconButton({
  icon,
  onClick,
  label,
  size = 'md',
  danger = false,
  disabled = false,
  magnetic = false,
  className,
}: IconButtonProps) {
  const pixels = iconSize[size];

  const button = (
    <button
      {...(className ? { className } : {})}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: Math.max(32, pixels + 16),
        height: Math.max(32, pixels + 16),
        padding: 0,
        border: 'none',
        borderRadius: radius.md,
        background: 'transparent',
        color: danger ? 'var(--ant-color-error)' : 'var(--ant-color-text-secondary)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'background 120ms, color 120ms',
      }}
      onMouseEnter={(event) => {
        if (disabled) return;
        event.currentTarget.style.background = 'var(--ant-color-fill-quaternary)';
        event.currentTarget.style.color = danger
          ? 'var(--ant-color-error)'
          : 'var(--ant-color-text)';
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.background = 'transparent';
        event.currentTarget.style.color = danger
          ? 'var(--ant-color-error)'
          : 'var(--ant-color-text-secondary)';
      }}
    >
      <Icon icon={icon} size={size} />
    </button>
  );

  if (!magnetic || disabled) return button;

  return <Magnetic>{button}</Magnetic>;
}

export interface AtomicTooltipProps {
  /** 提示内容。*/
  title: ReactNode;
  /** 触发元素。*/
  children: ReactNode;
  /** 位置。*/
  placement?: 'top' | 'bottom' | 'left' | 'right' | undefined;
  className?: string | undefined;
}

/* *
 * ⑨ 提示气泡。
 *
 * **统一延迟**—— 鼠标快速划过不该弹提示。
 */
export function AtomicTooltip({
  title,
  children,
  placement = 'top',
  className,
}: AtomicTooltipProps) {
  return (
    <AntTooltip title={title} placement={placement} mouseEnterDelay={0.4}>
      <span {...(className ? { className } : {})}>{children}</span>
    </AntTooltip>
  );
}

export interface FadeInProps {
  children?: ReactNode;
  delay?: number | undefined;
  className?: string | undefined;
}

/* *
 * ⑩ 淡入容器—— 让「出现」有节奏。
 */
export function FadeInContainer({ children, delay = 0, className }: FadeInProps) {
  return (
    <FadeIn {...(className ? { className } : {})} delay={delay}>
      {children}
    </FadeIn>
  );
}

// ══════════════════════════════════════════════════════════
// ⑪~⑮ 状态型原子—— 进度 / 开关 / 滑块 / 骨架 / 气泡
// ══════════════════════════════════════════════════════════

export interface ProgressProps {
  /** 百分比（0-100）。*/
  percent?: number | undefined;
  /** 形态。*/
  variant?: 'bar' | 'ring' | undefined;
  /** 尺寸。*/
  size?: number | undefined;
  /** 状态。*/
  status?: 'normal' | 'active' | 'success' | 'exception' | undefined;
  /** 是否显示百分比文字。*/
  showInfo?: boolean | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑪ 进度—— 条形 + 环形。
 *
 * **环形用 SVG 画**—— AntD 的 `Progress` 环形不支持内容插槽，
 *   而我们要在环中间放数字。
 */
export function Progress({
  percent = 0,
  variant = 'bar',
  size = variant === 'ring' ? 48 : 8,
  status = 'normal',
  showInfo = false,
  label,
  className,
}: ProgressProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const clamped = Math.max(0, Math.min(100, percent));

  const statusColor =
    status === 'success'
      ? 'var(--ant-color-success)'
      : status === 'exception'
        ? 'var(--ant-color-error)'
        : 'var(--ant-color-primary)';

  if (variant === 'ring') {
    const stroke = Math.max(3, Math.round(size / 12));
    const radiusValue = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radiusValue;

    return (
      <span
        {...(className ? { className } : {})}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? t('ui.atom.progress.label')}
        style={{ position: 'relative', display: 'inline-flex', width: size, height: size }}
      >
        {/**SVG 标记为 aria-hidden**——
            外层已经有 role="progressbar" + aria-label，
            SVG 只是纯图形，重复标注反而会让屏幕阅读器念两遍。
**Biome 的 noSvgWithoutTitle 规则**要求 SVG 有 title 或 role=img，
            这里用 aria-hidden 表明它是装饰性的。 */}
        <svg
          width={size}
          height={size}
          aria-hidden="true"
          focusable="false"
          style={{ transform: 'rotate(-90deg)' }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radiusValue}
            fill="none"
            stroke="var(--ant-color-fill-secondary)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radiusValue}
            fill="none"
            stroke={statusColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped / 100)}
            style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        {showInfo ? (
          <span
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: Math.max(10, Math.round(size / 5)),
              fontWeight: 600,
              color: statusColor,
            }}
          >
            {Math.round(clamped)}%
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <div
      {...(className ? { className } : {})}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? t('ui.atom.progress.label')}
      style={{
        position: 'relative',
        height: size,
        borderRadius: radius.full,
        background: 'var(--ant-color-fill-secondary)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${clamped}%`,
          borderRadius: radius.full,
          background: statusColor,
          // **active 状态加流光**—— 让用户知道还在跑
          backgroundImage:
            status === 'active'
              ? 'linear-gradient(90deg, var(--ant-color-primary), var(--ant-color-primary-hover, var(--ant-color-primary)))'
              : undefined,
          transition: 'width 280ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
    </div>
  );
}

export interface SwitchProps {
  /** 是否开启。*/
  checked: boolean;
  /** 变更回调。*/
  onChange: (checked: boolean) => void;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 尺寸。*/
  size?: 'small' | 'default' | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑫ 开关。
 *
 * **自己画而不用 AntD**——
 *   AntD 的 `Switch` 尺寸固定，且开/关的颜色是写死的语义色；
 *   我们要让它跟随主题主色。
 */
export function Switch({
  checked,
  onChange,
  disabled = false,
  size = 'default',
  label,
  className,
}: SwitchProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const width = size === 'small' ? 28 : 36;
  const height = size === 'small' ? 16 : 20;
  const knob = height - 4;

  return (
    <button
      {...(className ? { className } : {})}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? t('ui.atom.switch.on')}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        width,
        height,
        padding: 0,
        border: 'none',
        borderRadius: radius.full,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        background: checked ? 'var(--ant-color-primary)' : 'var(--ant-color-fill-secondary)',
        transition: 'background 200ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: checked ? width - knob - 2 : 2,
          width: knob,
          height: knob,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
          transition: 'left 200ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
    </button>
  );
}

export interface SliderProps {
  /** 当前值。*/
  value: number;
  /** 变更回调。*/
  onChange: (value: number) => void;
  /** 最小值。*/
  min?: number | undefined;
  /** 最大值。*/
  max?: number | undefined;
  /** 步长。*/
  step?: number | undefined;
  /** 是否显示数值气泡。*/
  showValue?: boolean | undefined;
  /** 无障碍标签。*/
  label?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑬ 滑块。
 *
 * **原生 `<input type="range">`**——
 *   移动端能用、键盘能操作、屏幕阅读器能读—— 这些自己实现全要重做。
 *
 * **渐变断点为什么要在 JS 里算**——
 * **实测踩过**：**CSS 的 `calc()` 算不出来**。
 * **因为 `calc()` 不能「除以一个含百分号的表达式」**，
 * **结果 `var(--ss-slider-fill)` 直接失效**（**computed style 是空的**）。
 *
 * **为什么需要换算**——
 * **渐变画在「轨道」上，手柄走在「行程」上，两者不是一个坐标系**：
 *    ```
 *   轨道长度 = 容器宽 - 18px（轨道两端各内缩 9px）
 *   行程长度 = 轨道长度 - 18px（Chrome 减掉一个手柄宽）
 *   手柄中心距轨道左端 = 9px + 行程长度 × p
 *   => 渐变断点(轨道上的百分比) = (9px + 行程长度 × p) / 轨道长度
 *   ```
 * **用 ResizeObserver 量轨道实际宽度**，**容器多窄都对**。
 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  showValue = false,
  label,
  className,
}: SliderProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const percent = ((value - min) / (max - min)) * 100;

  // **轨道实际宽度**——**用 ResizeObserver 量，容器变了自动重算**
  const trackRef = React.useRef<HTMLInputElement | null>(null);
  const [trackWidth, setTrackWidth] = React.useState(0);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const measure = (): void => {
      // **轨道宽度 = 元素宽 - padding(18px) - margin(18px)**
      // **实测踩过：少减了一次 margin，渐变差了 7.5px**。
      const w = el.getBoundingClientRect().width - TRACK_TOTAL_INSET;
      setTrackWidth((prev) => (Math.abs(prev - w) > 0.5 ? w : prev));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // **渐变断点**——**换算成「轨道上的百分比」**
  const fillPercent = React.useMemo(() => {
    if (trackWidth <= 0) return percent;
    const travel = trackWidth - THUMB_SIZE;
    const offset = TRACK_INSET + travel * (percent / 100);
    return (offset / trackWidth) * 100;
  }, [percent, trackWidth]);

  return (
    <span
      {...(className ? { className } : {})}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 12, width: '100%' }}
    >
      <input
        ref={trackRef}
        type="range"
        className="ss-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label ?? t('ui.atom.progress.label')}
        onChange={(event) => onChange(Number(event.target.value))}
        // 进度用 CSS 变量传给伪元素——
        // 轨道渐变是 ::-webkit-slider-runnable-track 画的，
        // 那个选择器拿不到 React 的 inline style，只能靠变量继承。
        style={
          {
            flex: 1,
            '--ss-slider-percent': `${percent}%`,
            '--ss-slider-fill': `${fillPercent}%`,
          } as React.CSSProperties
        }
      />
      {showValue ? (
        <span
          style={{
            minWidth: 40,
            fontSize: 12,
            fontVariantNumeric: 'tabular-nums',
            color: 'var(--ant-color-text-secondary)',
            textAlign: 'right',
          }}
        >
          {value}
        </span>
      ) : null}
    </span>
  );
}

export interface SkeletonProps {
  /** 形状。*/
  variant?: 'text' | 'circle' | 'rect' | undefined;
  /** 宽度。*/
  width?: number | string | undefined;
  /** 高度。*/
  height?: number | string | undefined;
  /** 行数（text 形态）。*/
  rows?: number | undefined;
  className?: string | undefined;
}

/* *
 * ⑭ 骨架屏。
 *
 * **微光扫过**—— 静态骨架会让人以为是加载卡住了。
 */
export function Skeleton({ variant = 'text', width, height, rows = 3, className }: SkeletonProps) {
  const shimmer = (
    <span
      style={{
        display: 'block',
        width: width ?? (variant === 'text' ? '100%' : 40),
        height: height ?? (variant === 'text' ? 14 : variant === 'circle' ? 40 : 100),
        borderRadius: variant === 'text' ? radius.sm : variant === 'circle' ? '50%' : radius.md,
        background:
          'linear-gradient(90deg, var(--ant-color-fill-secondary) 25%, var(--ant-color-fill-tertiary) 37%, var(--ant-color-fill-secondary) 63%)',
        backgroundSize: '400% 100%',
      }}
      className="ss-shimmer"
    />
  );

  if (variant !== 'text' || rows <= 1) {
    return <span {...(className ? { className } : {})}>{shimmer}</span>;
  }

  return (
    <span {...(className ? { className } : {})} style={{ display: 'grid', gap: 8 }}>
      {/**不用 map + 数组下标做 key**——
          biome 的 noArrayIndexKey 会拦（连模板字符串里的下标也算），
          而且下标会随插入变化，React 会误认成同一项。
**这里的行数是固定的骨架行，内容完全一样**——
          所以直接用固定 key 的数组最合适。 */}
      {skeletonRowKeys(rows).map((key, position) => (
        <span
          key={key}
          style={{
            display: 'block',
            height: 14,
            borderRadius: radius.sm,
            // **最后一行短一点**—— 更像真实文本
            width: position === rows - 1 ? '60%' : '100%',
            background:
              'linear-gradient(90deg, var(--ant-color-fill-secondary) 25%, var(--ant-color-fill-tertiary) 37%, var(--ant-color-fill-secondary) 63%)',
            backgroundSize: '400% 100%',
          }}
          className="ss-shimmer"
        />
      ))}
    </span>
  );
}

/* *
 * 生成骨架行的固定 key。
 *
 * **为什么不用数组下标**——
 *   biome 的 `noArrayIndexKey` 会拦（连模板字符串里的下标也算）。
 * **这些 key 是稳定的**—— 骨架行没有业务含义，
 *   行数固定，内容一致，用「第几行」做 key 完全安全。
 *
 * @param rows 行数
 * @returns key 数组
 */
function skeletonRowKeys(rows: number): string[] {
  const keys: string[] = [];
  for (let index = 0; index < rows; index += 1) {
    keys.push(`ss-skeleton-row-${index}`);
  }
  return keys;
}

export interface AtomicPopoverProps {
  /** 触发元素。*/
  children: ReactNode;
  /** 内容。*/
  content: ReactNode;
  /** 位置。*/
  placement?: 'top' | 'bottom' | 'left' | 'right' | undefined;
  /** 是否显示。*/
  open?: boolean | undefined;
  /** 触发回调。*/
  onOpenChange?: (open: boolean) => void;
  className?: string | undefined;
}

/* *
 * ⑮ 气泡卡片。
 *
 * **自己做而不用 AntD 的 `Popover`**——
 *   AntD 的 Popover 用了 `rc-trigger`，在 SSR 和嵌套滚动容器里容易出问题；
 *   而且我们需要统一的弹出动效（弹簧）。
 */
export function AtomicPopover({
  children,
  content,
  placement = 'top',
  open,
  onOpenChange,
  className,
}: AtomicPopoverProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const visible = isControlled ? open : internalOpen;

  const handleToggle = () => {
    const next = !visible;
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const positionStyles: Record<string, React.CSSProperties> = {
    top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 8 },
    bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 8 },
    left: { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: 8 },
    right: { left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: 8 },
  };

  return (
    <span
      {...(className ? { className } : {})}
      style={{ position: 'relative', display: 'inline-flex' }}
    >
      {/**用 <button> 而不是 <span onClick>**——
          span 不可聚焦、不能键盘触发 —— 键盘用户没法用 */}
      <button
        type="button"
        onClick={handleToggle}
        onMouseEnter={() => {
          if (!isControlled) setInternalOpen(true);
        }}
        onMouseLeave={() => {
          if (!isControlled) setInternalOpen(false);
        }}
        style={{
          display: 'inline-flex',
          padding: 0,
          border: 'none',
          background: 'transparent',
          color: 'inherit',
          font: 'inherit',
          cursor: 'pointer',
        }}
      >
        {children}
      </button>
      <AnimatePresence>
        {visible ? (
          <motion.span
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={
              {
                position: 'absolute',
                zIndex: 'var(--ant-z-index-popover, 1060)',
                padding: `${space.sm}px ${space.md}px`,
                borderRadius: radius.md,
                background: 'var(--ant-color-bg-elevated)',
                border: '1px solid var(--ant-color-border-secondary)',
                boxShadow: 'var(--ant-box-shadow-secondary)',
                fontSize: 13,
                whiteSpace: 'nowrap',
                ...positionStyles[placement],
              } as MotionStyle
            }
          >
            {content}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
