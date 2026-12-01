/*
 * Field —— 一个字段，三种形态。
 *
 * ======================================================================
 * 为什么是「一个组件」
 * ======================================================================
 *
 * **表格里显示「男」，表单里显示下拉框，详情里显示「男性」** ——
 * **这三种表现来自同一份配置**。
 *
 * **所以它们必须是同一个组件的三个 `mode`**，
 * **而不是三个组件**。
 * **三个组件的话，配置就得写三遍**。
 */

'use client';

import { FieldEditor, useFieldOptions } from './editors';
import { FieldText } from './text';
import type { FieldConfig, FieldMode } from './types';

export { enumToOptions, FieldEditor, useFieldOptions } from './editors';
export {
  FieldText,
  flattenOptions,
  formatDate,
  formatFromNow,
  formatMoney,
  formatNumber,
  pickValue,
  renderValueEnum,
} from './text';
export type {
  FieldConfig,
  FieldMode,
  FieldOption,
  FieldRequest,
  FieldRule,
  FieldSearchTransform,
  FieldSearchTransformKeyFn,
  FieldStatus,
  FieldValueEnum,
  FieldValueEnumItem,
  FieldValueObject,
  FieldValueType,
} from './types';

export interface FieldProps<T = any> {
  /** 字段配置。 */
  config: FieldConfig<T>;
  /** 当前行的数据（**`text` 模式用**）。 */
  record?: T | undefined;
  /** 当前值（**`edit` 模式用**）。 */
  value?: any;
  /** 值变化（**`edit` 模式用**）。 */
  onChange?: (value: any) => void;
  /** 渲染模式。 */
  mode?: FieldMode | undefined;
  /** 远程选项的额外参数。 */
  requestParams?: Record<string, unknown> | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * Field —— 一个字段，三种形态。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function Field<T = any>({
  config,
  record,
  value,
  onChange,
  mode = 'text',
  requestParams,
  disabled,
  className,
}: FieldProps<T>) {
  //  ** 远程选项 ** ——
  //  ** 只有「真的需要选项」时才拉 **。
  const needsOptions =
    config.valueType === 'select' ||
    config.valueType === 'option' ||
    config.valueType === 'radio' ||
    config.valueType === 'radioButton' ||
    config.valueType === 'checkbox' ||
    config.valueType === 'cascader' ||
    config.valueType === 'treeSelect' ||
    config.valueType === 'segmented';

  const options = useFieldOptions(needsOptions ? config.request : undefined, requestParams ?? {});

  //  ** 禁用状态 ** ——
  //  ** 组件上的优先于配置上的 **。
  //  ** 先算成一个确定的布尔值 **，
  //  ** 免得 `undefined` 传给 AntD 时 TS 报错 **。
  const isDisabled = disabled ?? config.disabled ?? false;

  if (mode === 'edit' || mode === 'filter') {
    return (
      <span className={className}>
        <FieldEditor
          config={config}
          value={value}
          {...(onChange ? { onChange } : {})}
          options={options}
          disabled={isDisabled}
        />
      </span>
    );
  }

  //  ** 只读模式 **。
  const dataIndex = typeof config.dataIndex === 'string' ? config.dataIndex : undefined;

  return (
    <span className={className}>
      <FieldText
        config={config}
        {...(record !== undefined ? { record } : {})}
        dataIndex={dataIndex}
        options={options}
      />
    </span>
  );
}
