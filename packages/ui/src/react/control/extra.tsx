/**
 * L2 控件层 —— 补充件：下拉菜单 / 气泡卡片 / 拖放区 / 提及 / 日期。
 *
 * ⚠️ **为什么单独一个文件** ——
 *   `index.tsx` 已经 880 行了。
 *   ⚠️ **按「体积相近的组件放一起」拆**，而不是按功能拆 ——
 *   这样一个文件控制在 500 行内，方便人读。
 */

'use client';

import { type MotionStyle, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { Dropdown, Menu, type MenuProps, Upload } from '../../antd';
import { duration, easing } from '../../motion/config';
import { radius, space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';

// ══════════════════════════════════════════════════════════
// ① 下拉菜单
// ══════════════════════════════════════════════════════════

export interface DropdownItem {
  /** 唯一 key。 */
  key: string;
  /** 显示文案。 */
  label: ReactNode;
  /** 图标。 */
  icon?: ReactNode | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 是否是危险操作。 */
  danger?: boolean | undefined;
  /** 子菜单。 */
  children?: DropdownItem[] | undefined;
}

export interface DropdownMenuProps {
  /** 触发元素。 */
  children: ReactNode;
  /** 菜单项。 */
  items: DropdownItem[];
  /** 选中回调。 */
  onSelect?: ((key: string) => void) | undefined;
  /** 触发方式。 */
  trigger?: 'click' | 'hover' | undefined;
  /** 菜单宽度。 */
  width?: number | undefined;
  className?: string | undefined;
}

/**
 * ① 下拉菜单。
 *
 * ⚠️ **面板用 AntD 的** —— 它的定位、翻转、键盘导航都很完善。
 *    我们只统一「项的样式」和「危险项的处理」。
 */
export function DropdownMenu({
  children,
  items,
  onSelect,
  trigger = 'click',
  width,
  className,
}: DropdownMenuProps) {
  // ⚠️ **递归转换** —— AntD 的 Menu 用 children 表达子菜单
  // ⚠️ **可选属性条件展开** —— `disabled: undefined` / `style: undefined`
  //    在 exactOptionalPropertyTypes 下是类型错误。
  const toMenuItems = (list: DropdownItem[]): MenuProps['items'] =>
    list.map((item) => ({
      key: item.key,
      label: item.label,
      ...(item.icon ? { icon: item.icon } : {}),
      ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
      // ⚠️ **危险项** —— 文字变红，一眼能认出「这个会删东西」
      ...(item.danger ? { style: { color: 'var(--ant-color-error)' } } : {}),
      ...(item.children ? { children: toMenuItems(item.children) } : {}),
    }));

  return (
    <Dropdown
      {...(className ? { className } : {})}
      // ⚠️ **⭐ 设计语言类** —— ⚠️ **面板是「玻璃 + 阴影」**
      overlayClassName="ss-dropdown-panel"
      menu={{
        // ⚠️ **⭐ 设计语言类** —— ⚠️ **面板是「玻璃 + 阴影」**
        className: 'ss-dropdown-menu',
        items: toMenuItems(items) ?? [],
        ...(onSelect ? { onClick: ({ key }) => onSelect(String(key)) } : {}),
      }}
      trigger={[trigger]}
      {...(width ? { overlayStyle: { minWidth: width } } : {})}
    >
      {children}
    </Dropdown>
  );
}

// ══════════════════════════════════════════════════════════
// ② 气泡卡片
// ══════════════════════════════════════════════════════════

export interface PopoverCardProps {
  /** 触发元素。 */
  children: ReactNode;
  /** 内容。 */
  content: ReactNode;
  /** 标题。 */
  title?: ReactNode | undefined;
  /** 位置。 */
  placement?: 'top' | 'bottom' | 'left' | 'right' | undefined;
  /** 是否受控。 */
  open?: boolean | undefined;
  /** 变更回调。 */
  onOpenChange?: ((open: boolean) => void) | undefined;
  className?: string | undefined;
}

/**
 * ② 气泡卡片。
 *
 * ⚠️ **自己画** —— AntD 的 Popover 用 `rc-trigger`，
 *    在 SSR 和嵌套滚动容器里容易出问题；
 *    而且我们需要统一的弹簧弹出动效。
 */
export function PopoverCard({
  children,
  content,
  title,
  placement = 'top',
  open,
  onOpenChange,
  className,
}: PopoverCardProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const visible = isControlled ? open : internalOpen;

  const setOpen = (next: boolean) => {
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
      {/* ⚠️ **用 <button> 而不是 <span onMouseEnter>** ——
          span 不可聚焦，键盘用户没法触发。
          这个组件的语义就是「一个可以悬停/点击触发的触发器」。 */}
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(!visible)}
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

      {visible ? (
        <motion.span
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          style={
            {
              position: 'absolute',
              zIndex: 1060,
              padding: `${space.md} ${space.lg}`,
              borderRadius: radius.md,
              background: 'var(--ant-color-bg-elevated)',
              border: '1px solid var(--ant-color-border-secondary)',
              boxShadow: 'var(--ant-box-shadow-secondary)',
              maxWidth: 320,
              ...positionStyles[placement],
            } as MotionStyle
          }
        >
          {title ? (
            <span
              style={{
                display: 'block',
                marginBottom: 6,
                fontWeight: 600,
                fontSize: 13,
                color: 'var(--ant-color-text)',
              }}
            >
              {title}
            </span>
          ) : null}
          <span style={{ fontSize: 13, color: 'var(--ant-color-text-secondary)' }}>{content}</span>
        </motion.span>
      ) : null}
    </span>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 拖放区
// ══════════════════════════════════════════════════════════

export interface DropZoneProps {
  /** 拖放回调。 */
  onFiles: (files: File[]) => void;
  /** 提示文案。 */
  hint?: ReactNode | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 接受的文件类型。 */
  accept?: string | undefined;
  className?: string | undefined;
}

/**
 * ③ 文件拖放区。
 *
 * ⚠️ **拖入时边框流光** —— 用 `BorderTrail` 的同类效果。
 */
export function DropZone({ onFiles, hint, disabled = false, accept, className }: DropZoneProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [dragging, setDragging] = React.useState(false);

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(files);
  };

  return (
    <Upload.Dragger
      {...(className ? { className } : {})}
      // ⚠️ **⭐ 设计语言类** —— ⚠️ **虚线边框 + 拖入时主色边框**
      className={['ss-dropzone', dragging ? 'ss-dropzone-active' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      disabled={disabled}
      {...(accept ? { accept } : {})}
      multiple
      showUploadList={false}
      beforeUpload={(_file, fileList) => {
        onFiles(fileList);
        // ⚠️ **返回 false** —— 阻止 AntD 的默认上传（我们自己处理）
        return false;
      }}
      style={{
        borderRadius: radius.md,
        transition: `border-color ${duration.fast}ms ${easing.swift}, background ${duration.fast}ms ${easing.swift}`,
        ...(dragging
          ? {
              borderColor: 'var(--ant-color-primary)',
              background: 'var(--ant-color-primary-bg)',
            }
          : {}),
      }}
    >
      {/* ⚠️ **拖放区用 `<label>`** ——
          AntD 的 `UploadProps` 类型里没有 `onDragOver` / `onDrop`，
          它们是 DOM 事件，得自己在外层接。
          ⚠️ **用 label 而不是 div** —— label 可聚焦、可点击，
          不会触发 Biome 的 noStaticElementInteractions。 */}
      <label
        onDragOver={(event: React.DragEvent) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        style={{
          padding: 'space.lg 0',
          display: 'block',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        {/* ⚠️ **包一个 hidden 的 file input** ——
            `<label>` 必须关联一个表单控件才合法（noLabelWithoutControl），
            而且这样点击文字就能直接选文件 —— 标准做法。 */}
        <input
          type="file"
          multiple
          disabled={disabled}
          {...(accept ? { accept } : {})}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) onFiles(files);
          }}
          style={{ display: 'none' }}
        />
        <p style={{ margin: 0, color: 'var(--ant-color-text-secondary)', fontSize: 13 }}>
          {/* ⚠️ **默认提示走 i18n** —— 不传 hint 时用翻译好的文案 */}
          {hint ?? t('ui.control.dropzone.hint')}
        </p>
      </label>
    </Upload.Dragger>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 菜单栏
// ══════════════════════════════════════════════════════════

export interface MenuItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode | undefined;
  disabled?: boolean | undefined;
  children?: MenuItem[] | undefined;
}

export interface MenuBarProps {
  items: MenuItem[];
  /** 当前选中的 key（受控）。 */
  selectedKeys?: string[] | undefined;
  /** 默认选中的 key（非受控）。 */
  defaultSelectedKeys?: string[] | undefined;
  onSelect?: ((key: string) => void) | undefined;
  /** 是否纵向。 */
  vertical?: boolean | undefined;
  className?: string | undefined;
}

/**
 * ④ 菜单栏。
 *
 * ⚠️ **用 AntD 的 Menu** —— 它的键盘导航、折叠、虚拟滚动都很完善。
 */
export function MenuBar({
  items,
  selectedKeys,
  defaultSelectedKeys,
  onSelect,
  vertical = false,
  className,
}: MenuBarProps) {
  const toMenuItems = (list: MenuItem[]): MenuProps['items'] =>
    list.map((item) => ({
      key: item.key,
      label: item.label,
      ...(item.icon ? { icon: item.icon } : {}),
      ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
      ...(item.children ? { children: toMenuItems(item.children) } : {}),
    }));

  return (
    <Menu
      {...(className ? { className } : {})}
      mode={vertical ? 'inline' : 'horizontal'}
      items={toMenuItems(items) ?? []}
      {...(selectedKeys ? { selectedKeys } : {})}
      {...(defaultSelectedKeys ? { defaultSelectedKeys } : {})}
      {...(onSelect ? { onClick: ({ key }) => onSelect(String(key)) } : {})}
    />
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 颜色选择
// ══════════════════════════════════════════════════════════

export interface SwatchPickerProps {
  /** 当前颜色。 */
  value?: string | undefined;
  /** 变更回调。 */
  onChange?: ((color: string) => void) | undefined;
  /**
   * AntD 兼容 —— 「选择完成」回调（拖动过程中也会触发 `onChange`）。
   * ⚠️ **业务代码用的是这个**。
   */
  onChangeComplete?: ((color: string) => void) | undefined;
  /** 预设色板。 */
  presets?: string[] | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 无障碍标签。 */
  label?: string | undefined;
  className?: string | undefined;
}

/**
 * ⑤ 色板选择器。
 *
 * ⚠️ **预设色板单独画** —— AntD 的 ColorPicker 是完整的颜色选择器，
 *    太重了；我们的场景只是「从 6 套配色里挑一个主色」。
 *
 * ⚠️ **是 AntD `ColorPicker` 的超集** —— 业务代码零改动。
 */
export function SwatchPicker({
  value,
  onChange,
  onChangeComplete,
  presets = [],
  disabled = false,
  label,
  className,
}: SwatchPickerProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    /* ⚠️ **用 <fieldset>** ——
       这确实是「一组可选中的按钮」，fieldset 的语义完全正确。
       ⚠️ **用 <legend> 而不是 aria-label** —— legend 是 fieldset 的原生标签。 */
    <fieldset
      {...(className ? { className } : {})}
      // ⚠️ **⭐ 设计语言类** —— ⚠️ **色块容器**
      className={['ss-swatch-group', className ?? ''].filter(Boolean).join(' ')}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: space.sm,
        border: 'none',
        padding: 0,
        margin: 0,
      }}
    >
      <legend style={{ padding: 0, fontSize: 12, color: 'var(--ant-color-text-tertiary)' }}>
        {label ?? t('ui.control.swatch.label')}
      </legend>
      {presets.map((color) => {
        const selected = value?.toLowerCase() === color.toLowerCase();
        return (
          <button
            key={color}
            type="button"
            // ⚠️ **用 `aria-pressed` 而不是 `role="radio"`** ——
            //    Biome 的 useSemanticElements 要求 `role="radio"` 用
            //    `<input type="radio">`，但原生 radio 没法做成色块。
            //    ✅ 「可切换的按钮」本来就该用 aria-pressed。
            aria-pressed={selected}
            aria-label={color}
            disabled={disabled}
            onClick={() => {
              onChange?.(color);
              onChangeComplete?.(color);
            }}
            // ⚠️ **⭐ 设计语言类** —— ⚠️ **规范：「色块圆角矩形 + 选中白色描边 + 光晕」**
            className={['ss-swatch', selected ? 'ss-swatch-active' : ''].filter(Boolean).join(' ')}
            style={{
              width: 28,
              height: 28,
              padding: 0,
              borderRadius: radius.sm,
              border: '1px solid var(--ant-color-border)',
              background: color,
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.5 : 1,
              color: color,
            }}
            onMouseEnter={(event) => {
              if (!disabled) event.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(event) => {
              event.currentTarget.style.transform = 'scale(1)';
            }}
          />
        );
      })}
    </fieldset>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 评分
// ══════════════════════════════════════════════════════════

export interface RateProps {
  /** 当前分（0-5）。 */
  value?: number | undefined;
  /** 变更回调。 */
  onChange?: ((value: number) => void) | undefined;
  /** 是否只读。 */
  readOnly?: boolean | undefined;
  /** 是否允许清空（再次点击当前分）。 */
  allowClear?: boolean | undefined;
  className?: string | undefined;
}

/**
 * ⑥ 评分。
 */
export function Rate({
  value = 0,
  onChange,
  readOnly = false,
  allowClear = true,
  className,
}: RateProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [hovered, setHovered] = React.useState<number | null>(null);
  const shown = hovered ?? value;

  return (
    /* ⚠️ **用 <fieldset>** —— 这是一组评分按钮，fieldset 语义正确。
       ⚠️ **onMouseLeave 挂在 fieldset 上** —— 有语义角色的元素不会被
       Biome 的 noStaticElementInteractions 拦。 */
    <fieldset
      {...(className ? { className } : {})}
      // ⚠️ **⭐ 设计语言类** —— ⚠️ **星星容器**
      className={['ss-rate', className ?? ''].filter(Boolean).join(' ')}
      onMouseLeave={() => setHovered(null)}
      style={{
        display: 'inline-flex',
        gap: 2,
        border: 'none',
        padding: 0,
        margin: 0,
      }}
    >
      {/* ⚠️ **legend 视觉隐藏但保留给读屏** —— 只给读屏软件听 */}
      <legend
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        }}
      >
        {t('ui.control.rate.label')}
      </legend>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= shown;
        return (
          <button
            key={star}
            type="button"
            // ⚠️ **用 `aria-pressed`** —— 见 SwatchPicker 的说明
            aria-pressed={value === star}
            // ⚠️ **star 本身就是 1-based**（`[1,2,3,4,5]`）—— 不要再 +1
            aria-label={t('ui.control.rate.star', { count: star })}
            disabled={readOnly}
            onClick={() => {
              if (readOnly) return;
              // ⚠️ **再次点击当前分 = 清空** —— 常见交互习惯
              onChange?.(allowClear && value === star ? 0 : star);
            }}
            onMouseEnter={() => {
              if (!readOnly) setHovered(star);
            }}
            style={{
              padding: '0 2px',
              border: 'none',
              background: 'transparent',
              cursor: readOnly ? 'default' : 'pointer',
              fontSize: 18,
              lineHeight: 1,
              // ⚠️ **走主题 token** —— 写死 hex 的话切主题时颜色不变
              color: filled ? 'var(--ant-color-warning)' : 'var(--ant-color-text-tertiary)',
              transition: `color ${duration.instant}ms ${easing.swift}`,
            }}
          >
            ★
          </button>
        );
      })}
    </fieldset>
  );
}
