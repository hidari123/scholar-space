/**
 * T5 输入层 —— 搜索栏 / 筛选条 / 标签输入 / 表单项。
 *
 * ⚠️ **「已选条件」要显式显示** ——
 *    用户改了筛选条件但没点提交，就不知道当前筛的是什么。
 */

'use client';

import { type ReactNode, useState } from 'react';
import { Button, Flex, Input, Select, Space, Tag, Typography } from '../../antd';
import { useSafeTranslate } from '../i18n-safe';

export interface SearchBarProps {
  /** 当前值。 */
  value: string;
  /** 值变化。 */
  onChange: (value: string) => void;
  /** 回车 / 点按钮提交。 */
  onSearch?: (value: string) => void;
  /** 占位文案。 */
  placeholder?: string | undefined;
  /** 正在搜。 */
  loading?: boolean | undefined;
  /** 右侧额外内容。 */
  extra?: ReactNode;
  /** 宽度。 */
  width?: number | string | undefined;
}

/**
 * 搜索栏。
 *
 * ⚠️ **回车就提交** —— 用户不一定去点按钮。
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
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const submit = (): void => {
    onSearch?.(value);
  };

  return (
    <Flex gap="small" align="center" style={{ width }}>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
  /** 标签文案。 */
  label: string;
  /** 字段名（回传用）。 */
  field: string;
  /** 值。 */
  value: string | number | boolean;
}

/**
 * 已选条件 —— 可删除的 Chip。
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
  /** 筛选控件组。 */
  children: ReactNode;
  /** 已选条件。 */
  chips?: FilterChip[] | undefined;
  /** 移除条件。 */
  onRemoveChip?: ((field: string) => void) | undefined;
  /** 重置。 */
  onReset?: (() => void) | undefined;
  /** 右侧内容（结果计数等）。 */
  extra?: ReactNode;
}

/**
 * 筛选条。
 */
export function FilterBar({ children, chips, onRemoveChip, onReset, extra }: FilterBarProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <Flex vertical gap="small" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" gap="middle" wrap>
        <Flex gap="small" align="center" wrap>
          {children}
        </Flex>
        {extra}
      </Flex>
      {chips && chips.length > 0 ? (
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
      ) : null}
    </Flex>
  );
}

export interface TagInputProps {
  /** 当前标签。 */
  value: string[];
  /** 变化。 */
  onChange: (tags: string[]) => void;
  /** 占位文案。 */
  placeholder?: string | undefined;
  /** 最大数量。 */
  max?: number | undefined;
}

/**
 * 标签输入。
 *
 * ⚠️ **回车添加 + 自动去重** ——
 *    重复标签会让筛选结果莫名其妙。
 */
export function TagInput({ value, onChange, placeholder, max = 20 }: TagInputProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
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
        onChange={(event) => setDraft(event.target.value)}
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
  /** 标签。 */
  label: string;
  /** 控件。 */
  children: ReactNode;
  /** 错误信息。 */
  error?: string | undefined;
  /** 提示信息。 */
  hint?: string | undefined;
  /** 必填。 */
  required?: boolean | undefined;
}

/**
 * 表单项 —— label + 控件 + 错误 + 提示。
 *
 * ⚠️ **垂直排列** —— 横向排列在中文标签下会挤。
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

/**
 * 下拉选择 —— 统一空态文案。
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
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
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
