/*
 * ProForm 的字段模板 —— `ProFormText` / `ProFormSelect` / ...
 *
 * ======================================================================
 * 为什么要有这些
 * ======================================================================
 *
 * **不写模板的话**，**每个字段都要写一整套**：
 *
 * ```tsx
 * <Form.Item name="title" label="标题" rules={[{ required: true }]}>
 *   <Input placeholder="请输入标题" />
 * </Form.Item>
 * ```
 *
 * **写成模板**：
 *
 * ```tsx
 * <ProFormText name="title" label="标题" required placeholder="请输入标题" />
 * ```
 *
 * **模板里的 `valueType` 是固定的**（**`ProFormText` 就是 `text`**），
 * **但 `name` / `label` / `rules` / 控件属性都能传**。
 *
 * ======================================================================
 * 和 `FieldConfig` 的关系
 * ======================================================================
 *
 * **模板只是「把 `FieldConfig` 的常用字段变成 props」**——
 * **底下还是 `Field`**，
 * **所以 `valueType` 的显示逻辑只有一份**。
 */

'use client';

import type * as React from 'react';
import type { FieldConfig, FieldRule, FieldValueEnum, FieldValueType } from '../field';
import { ProForm } from './pro-form';

/**
 * 字段模板的属性。
 */
export interface ProFormFieldTemplateProps<T = any> {
  /** 字段名。 */
  name: string;
  /** 标签。 */
  label?: React.ReactNode | undefined;
  /** 是否必填。 */
  required?: boolean | undefined;
  /** 校验规则。 */
  rules?: FieldRule[] | undefined;
  /** 占位符。 */
  placeholder?: string | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 提示文案。 */
  tooltip?: React.ReactNode | undefined;
  /** 额外说明。 */
  extra?: React.ReactNode | undefined;
  /** 栅格占几列。 */
  colProps?: { span?: number | undefined } | undefined;
  /** 字段的其余配置。 */
  fieldProps?: Partial<FieldConfig<T>> | undefined;
  /** 控件的属性 —— **透传给 AntD 的控件**。 */
  controlProps?: Record<string, unknown> | undefined;
}

/**
 * 把模板的 props 拼成 `FieldConfig`。
 *
 * @param valueType 值类型
 * @param props 模板属性
 * @returns 字段配置
 */
function toConfig<T>(
  valueType: FieldValueType,
  props: ProFormFieldTemplateProps<T>,
): FieldConfig<T> {
  const { name, label, required, rules, placeholder, disabled, fieldProps } = props;

  return {
    ...(fieldProps ?? {}),
    dataIndex: name,
    title: label,
    valueType,
    required,
    rules,
    placeholder,
    disabled,
    formItemProps: props.controlProps,
  };
}

/**
 * 造一个字段模板组件。
 *
 * @param valueType 值类型
 * @param displayName 组件名
 * @returns 组件
 */
function createTemplate<T = any>(
  valueType: FieldValueType,
  displayName: string,
): (props: ProFormFieldTemplateProps<T>) => React.ReactNode {
  const Template = (props: ProFormFieldTemplateProps<T>): React.ReactNode => {
    const config = toConfig<T>(valueType, props);
    return <ProForm<T> columns={[config]} layout="one" actions={false} />;
  };
  Template.displayName = displayName;
  return Template;
}

/* *
 * 文本。
 */
export const ProFormText = createTemplate('text', 'ProFormText');

/* *
 * 多行文本。
 */
export const ProFormTextArea = createTemplate('textarea', 'ProFormTextArea');

/* *
 * 密码。
 */
export const ProFormPassword = createTemplate('password', 'ProFormPassword');

/* *
 * 数字。
 */
export const ProFormDigit = createTemplate('digit', 'ProFormDigit');

/* *
 * 金额。
 */
export const ProFormMoney = createTemplate('money', 'ProFormMoney');

/* *
 * 百分比。
 */
export const ProFormPercent = createTemplate('percent', 'ProFormPercent');

/* *
 * 滑块。
 */
export const ProFormSlider = createTemplate('slider', 'ProFormSlider');

/* *
 * 评分。
 */
export const ProFormRate = createTemplate('rate', 'ProFormRate');

/* *
 * 开关。
 */
export const ProFormSwitch = createTemplate('switch', 'ProFormSwitch');

/* *
 * 分段器。
 */
export const ProFormSegmented = createTemplate('segmented', 'ProFormSegmented');

/* *
 * 单选。
 */
export const ProFormRadio = createTemplate('radio', 'ProFormRadio');

/* *
 * 按钮式单选。
 */
export const ProFormRadioButton = createTemplate('radioButton', 'ProFormRadioButton');

/* *
 * 多选。
 */
export const ProFormCheckbox = createTemplate('checkbox', 'ProFormCheckbox');

/* *
 * 颜色选择器。
 */
export const ProFormColorPicker = createTemplate(
  'colorPicker' as FieldValueType,
  'ProFormColorPicker',
);

/* *
 * 下拉选择。
 */
export const ProFormSelect = createTemplate('select', 'ProFormSelect');

/* *
 * 树选择。
 */
export const ProFormTreeSelect = createTemplate('treeSelect', 'ProFormTreeSelect');

/* *
 * 级联选择。
 */
export const ProFormCascader = createTemplate('cascader', 'ProFormCascader');

/* *
 * 日期。
 */
export const ProFormDatePicker = createTemplate('date', 'ProFormDatePicker');

/* *
 * 日期时间。
 */
export const ProFormDateTimePicker = createTemplate('dateTime', 'ProFormDateTimePicker');

/* *
 * 日期范围。
 */
export const ProFormDateRangePicker = createTemplate('dateRange', 'ProFormDateRangePicker');

/* *
 * 时间。
 */
export const ProFormTimePicker = createTemplate('time', 'ProFormTimePicker');

/* *
 * 时间范围。
 */
export const ProFormTimeRangePicker = createTemplate('timeRange', 'ProFormTimeRangePicker');

/* *
 * 代码。
 */
export const ProFormCode = createTemplate('code', 'ProFormCode');

/* *
 * JSON。
 */
export const ProFormJsonCode = createTemplate('jsonCode', 'ProFormJsonCode');

/* *
 * 图片。
 */
export const ProFormImage = createTemplate('image', 'ProFormImage');

/* *
 * 头像。
 */
export const ProFormAvatar = createTemplate('avatar', 'ProFormAvatar');

/**
 *  带选项的下拉 —— **需要传 `valueEnum`**。
 */
export function ProFormSelectWithEnum<T = any>({
  valueEnum,
  ...props
}: ProFormFieldTemplateProps<T> & { valueEnum: FieldValueEnum }): React.ReactNode {
  const config = toConfig<T>('select', props);
  return <ProForm<T> columns={[{ ...config, valueEnum }]} layout="one" actions={false} />;
}
ProFormSelectWithEnum.displayName = 'ProFormSelectWithEnum';
