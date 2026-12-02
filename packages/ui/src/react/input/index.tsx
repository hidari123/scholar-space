/* *
 * T5 输入层—— 搜索栏 / 筛选条 / 标签输入 / 表单项。
 *
 * **「已选条件」要显式显示**——
 *    用户改了筛选条件但没点提交，就不知道当前筛的是什么。
 */

'use client';

import * as React from 'react';
import { type ReactNode, useState } from 'react';
import { Button, Flex, Select, Space, Tag, Typography } from '../../antd';
import { IconFilter } from '../atomic/icons';
import { Input } from '../control';
import { useSafeTranslate } from '../i18n-safe';
import { FilterSheet } from '../mobile';
import { useIsHydrated, useIsMobile } from '../mobile/breakpoint';

export interface SearchBarProps {
  /** 当前值。*/
  value: string;
  /** 值变化。*/
  onChange: (value: string) => void;
  /** 回车 / 点按钮提交。*/
  onSearch?: (value: string) => void;
  /** 占位文案。*/
  placeholder?: string | undefined;
  /** 正在搜。*/
  loading?: boolean | undefined;
  /** 右侧额外内容。*/
  extra?: ReactNode;
  /** 宽度。*/
  width?: number | string | undefined;
}

/* *
 * 搜索栏。
 *
 * **回车就提交**—— 用户不一定去点按钮。
 */
export function SearchBar({
  value,
  onChange,
  onSearch,
  placeholder,
  loading = false,
  extra,
  width = 320,
}: SearchBarProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const submit = (): void => {
    onSearch?.(value);
  };

  return (
    <Flex gap="small" align="center" style={{ width }}>
      <Input
        value={value}
        /**
         *  ** 换成我们自己的 `Input` 之后 **，
         *  ** `onChange` 给的是「值」**，**不是事件 **。
         *
         *  ** 之前用的是 AntD 裸的 `Input` **，
         *  ** 绕过了我们的组件 ** —— ** 没有 `ss-input` 样式 **、
         *  ** 没有统一的主题 **、** 没有无障碍标签 **。
         */
        onChange={onChange}
        onPressEnter={submit}
        placeholder={placeholder}
        allowClear
        {...(loading ? { loading: true } : {})}
      />
      {onSearch ? (
        <Button type="primary" onClick={submit} loading={loading}>
          {t('common.action.search')}
        </Button>
      ) : null}
      {extra}
    </Flex>
  );
}

export interface FilterChip {
  /** 标签文案。*/
  label: string;
  /** 字段名（回传用）。*/
  field: string;
  /** 值。*/
  value: string | number | boolean;
}

/* *
 * 已选条件—— 可删除的 Chip。
 */
export function FilterChips({
  chips,
  onRemove,
}: {
  chips: FilterChip[];
  onRemove?: ((field: string) => void) | undefined;
}) {
  if (chips.length === 0) return null;

  return (
    <Space size={4} wrap>
      {chips.map((chip) => (
        <Tag
          key={`${chip.field}-${String(chip.value)}`}
          closable={Boolean(onRemove)}
          onClose={() => onRemove?.(chip.field)}
        >
          {chip.label}: {String(chip.value)}
        </Tag>
      ))}
    </Space>
  );
}

export interface FilterBarProps {
  /** 筛选控件组。*/
  children: ReactNode;
  /** 已选条件。*/
  chips?: FilterChip[] | undefined;
  /** 移除条件。*/
  onRemoveChip?: ((field: string) => void) | undefined;
  /** 重置。*/
  onReset?: (() => void) | undefined;
  /** 右侧内容（结果计数等）。*/
  extra?: ReactNode;
  /**
   * 窄屏形态。
   *
   * `'sheet'` —— 筛选控件收进底部弹层（**默认**）。
   * `'inline'` —— 保持横排，靠横向滚动。
   *
   * **为什么默认是 `'sheet'`** ——
   * **实测**：**600px 视口下三个筛选控件横排**，
   * **每个被压到几十像素宽**，**下拉框根本点不开**。
   */
  responsive?: 'sheet' | 'inline' | undefined;
  /** 底部弹层的「应用」按钮回调。*/
  onApply?: (() => void) | undefined;
}

/* *
 * 筛选条。
 *
 * **窄屏时筛选控件收进底部弹层**——
 * **为什么**——
 * **实测**：**600px 视口下筛选控件横排会被压到几十像素**，
 * **下拉框根本点不开**。
 * **弹层里竖排，每个控件有整行宽度**。
 *
 * **为什么用 CSS 而不是 JS 判断**——
 * **弹层的「打开」是交互**， **CSS 拦不住**，
 * **所以这里用 `useIsMobile()`**。
 * **而「控件藏起来」是纯排版**， **用 CSS**。
 * **两者分工明确**。
 */
export function FilterBar({
  children,
  chips,
  onRemoveChip,
  onReset,
  extra,
  responsive = 'sheet',
  onApply,
}: FilterBarProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  //  ** 窄屏时筛选控件进弹层** ——
  //  ** 「打开」是交互**， **CSS 拦不住**。
  //  ** `useIsHydrated()` 兜底 ** ——
  //  ** 「弹层 vs 直接显示」是 DOM 结构的变化 **，
  //  ** 服务端不知道客户端宽度 **，** 不兜底会 hydration 不匹配 **。
  const hydrated = useIsHydrated();
  //  ** 一定要先无条件调用 hook **——
  //  ** `hydrated && useIsMobile()` 会短路，**不调 hook **→
  //  ** React 报 #310（渲染的 hook 数比上次多）**。
  const isMobile = useIsMobile();
  //  ** 再用 hydration 状态 gate 住结果 **。
  const mobile = hydrated && isMobile;
  const [sheetOpen, setSheetOpen] = React.useState(false);

  //  ** 窄屏用弹层，** 宽屏直接显示。
  const useSheet = responsive === 'sheet' && mobile;

  //  ** 筛选控件** ——  ** 两个形态共用一份内容 **。
  const controls = (
    <Flex gap="small" align="center" wrap>
      {children}
    </Flex>
  );

  //  ** 已选条件** ——  ** 两种形态都显示 **。
  const selected =
    chips && chips.length > 0 ? (
      <Flex gap="small" align="center" wrap>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {t('common.label.selected')}
        </Typography.Text>
        <FilterChips chips={chips} onRemove={onRemoveChip} />
        {onReset ? (
          <Button size="small" type="link" onClick={onReset}>
            {t('common.action.reset')}
          </Button>
        ) : null}
      </Flex>
    ) : null;

  return (
    <Flex vertical gap="small" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" gap="middle" wrap>
        {/**
         * 宽屏 —— 筛选控件直接横排。
         *
         * 窄屏时这一块由 CSS 藏起来
         * （**内容移到了弹层里**）。
         */}
        <div className="ss-filter-bar-controls">{controls}</div>

        {/**
         * 窄屏 —— 「筛选」按钮。
         *
         * 宽屏时由 CSS 藏起来。
         */}
        <Button
          className="ss-filter-bar-trigger"
          icon={<IconFilter size={15} />}
          onClick={() => setSheetOpen(true)}
        >
          {t('common.action.filter')}
          {chips && chips.length > 0 ? ` (${chips.length})` : ''}
        </Button>

        {extra}
      </Flex>

      {selected}

      {/**
       * 窄屏的筛选弹层。
       *
       * 宽屏时 `useSheet` 是 false，**根本不渲染**。
       */}
      {useSheet ? (
        <FilterSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          {...(onApply ? { onApply } : {})}
        >
          {controls}
        </FilterSheet>
      ) : null}
    </Flex>
  );
}

export interface TagInputProps {
  /** 当前标签。*/
  value: string[];
  /** 变化。*/
  onChange: (tags: string[]) => void;
  /** 占位文案。*/
  placeholder?: string | undefined;
  /** 最大数量。*/
  max?: number | undefined;
}

/* *
 * 标签输入。
 *
 * **回车添加 + 自动去重**——
 *    重复标签会让筛选结果莫名其妙。
 */
export function TagInput({ value, onChange, placeholder, max = 20 }: TagInputProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [draft, setDraft] = useState('');

  const add = (): void => {
    const tag = draft.trim();
    if (!tag) return;
    if (value.includes(tag)) {
      setDraft('');
      return;
    }
    if (value.length >= max) return;

    onChange([...value, tag]);
    setDraft('');
  };

  return (
    <Space direction="vertical" size={4} style={{ width: '100%' }}>
      <Input
        value={draft}
        //  ** 我们自己的 `Input` 的 `onChange` 给的是「值」**。
        onChange={setDraft}
        onPressEnter={add}
        placeholder={placeholder}
        suffix={
          <Button size="small" type="text" onClick={add}>
            {t('common.action.add')}
          </Button>
        }
      />
      {value.length > 0 ? (
        <Space size={4} wrap>
          {value.map((tag) => (
            <Tag key={tag} closable onClose={() => onChange(value.filter((item) => item !== tag))}>
              {tag}
            </Tag>
          ))}
        </Space>
      ) : null}
    </Space>
  );
}

export interface FormFieldProps {
  /** 标签。*/
  label: string;
  /** 控件。*/
  children: ReactNode;
  /** 错误信息。*/
  error?: string | undefined;
  /** 提示信息。*/
  hint?: string | undefined;
  /** 必填。*/
  required?: boolean | undefined;
}

/* *
 * 表单项—— label + 控件 + 错误 + 提示。
 *
 * **垂直排列**—— 横向排列在中文标签下会挤。
 */
export function FormField({ label, children, error, hint, required }: FormFieldProps) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 6 }}>
        <Typography.Text strong style={{ fontSize: 13 }}>
          {label}
          {required ? <span style={{ color: 'var(--ant-color-error)' }}> *</span> : null}
        </Typography.Text>
      </div>
      {children}
      {error ? (
        <Typography.Text type="danger" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
          {error}
        </Typography.Text>
      ) : hint ? (
        <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
          {hint}
        </Typography.Text>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

/* *
 * 下拉选择—— 统一空态文案。
 */
export function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
  allowClear = true,
  width = 140,
}: {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: SelectOption[];
  placeholder?: string | undefined;
  allowClear?: boolean | undefined;
  width?: number | undefined;
}) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <Select
      value={value}
      onChange={onChange}
      options={options}
      allowClear={allowClear}
      placeholder={placeholder ?? t('common.label.all')}
      style={{ width }}
    />
  );
}
