/*
 * Field —— 值的「可编辑控件」。
 *
 * ======================================================================
 * 职责边界
 * ======================================================================
 *
 * 这个文件把 `valueType` 映射到 **AntD 的表单控件**。
 *
 * **和 `text.tsx` 的关系** ——
 * **同一份 `valueType` 清单**， **一个管显示**， **一个管编辑**。
 *
 * ======================================================================
 * 为什么用 AntD 的控件
 * ======================================================================
 *
 * **不自己写日期选择器、下拉框、树选择** ——
 * **那些是 AntD 已经打磨好的**，
 * **自己写就是「丑 + 一堆边界情况」**。
 */

import * as React from 'react';
import {
  Button,
  Cascader,
  Checkbox,
  DatePicker,
  Input,
  InputNumber,
  Radio,
  Rate,
  Segmented,
  Select,
  Slider,
  Switch,
  TimePicker,
  TreeSelect,
} from '../../antd';
import type { FieldConfig, FieldOption, FieldRequest, FieldValueEnum } from './types';

/**
 * 把枚举表转成 `Select` 的选项。
 *
 * @param valueEnum 枚举表
 * @returns 选项列表
 */
export function enumToOptions(valueEnum: FieldValueEnum | undefined): FieldOption[] {
  if (!valueEnum) return [];
  return Object.entries(valueEnum).map(([value, item]) => {
    const normalized =
      item && typeof item === 'object' && !React.isValidElement(item) && 'text' in item
        ? (item as { text: React.ReactNode; disabled?: boolean })
        : { text: item as React.ReactNode };
    return {
      label: normalized.text,
      value,
      ...(normalized.disabled !== undefined ? { disabled: normalized.disabled } : {}),
    };
  });
}

/**
 * 远程选项的 hook —— **带缓存**， **避免每次渲染都请求**。
 *
 * **为什么加缓存** ——
 * **表格里每行都可能是 select**，
 * **不缓存就是「每行发一次请求」**。
 */
export function useFieldOptions(
  request: FieldRequest | undefined,
  params: Record<string, unknown> = {},
): FieldOption[] {
  const [options, setOptions] = React.useState<FieldOption[]>([]);
  const cache = React.useRef<Map<string, FieldOption[]>>(new Map());

  React.useEffect(() => {
    if (!request) return;

    const key = JSON.stringify(params);
    const cached = cache.current.get(key);
    if (cached) {
      setOptions(cached);
      return;
    }

    let alive = true;
    void request(params, {} as FieldConfig).then((list) => {
      if (!alive) return;
      cache.current.set(key, list);
      setOptions(list);
    });

    return () => {
      alive = false;
    };
    //  ** params 是对象 **，** 用 JSON 序列化当依赖 **。
    //  eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, JSON.stringify(params)]);

  return options;
}

/**
 * 可编辑控件的属性。
 */
export interface FieldEditorProps<T = any> {
  /** 字段配置。 */
  config: FieldConfig<T>;
  /** 当前值。 */
  value?: any;
  /** 值变化。 */
  onChange?: (value: any) => void;
  /** 远程选项（**由调用方拉好传进来**）。 */
  options?: FieldOption[];
  /** 是否禁用。 */
  disabled?: boolean;
}

/**
 * 可编辑控件。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function FieldEditor<T = any>({
  config,
  value,
  onChange,
  options,
  disabled,
}: FieldEditorProps<T>) {
  const { valueType = 'text', valueEnum, request, placeholder, formItemProps } = config;

  //  ** 本地枚举 **。
  const localOptions = enumToOptions(valueEnum);
  //  ** 远程枚举优先（**没给才用本地**）**。
  const selectOptions = options && options.length > 0 ? options : localOptions;

  /**
   * ** 公共属性 ** ——
   *
   * ** 为什么用「条件展开」而不是直接写 `disabled={disabled}` ** ——
   * **`exactOptionalPropertyTypes` 下 **，
   * **`disabled={undefined}` 不等于「不传」** ——
   * **AntD 的类型是 `disabled?: boolean`（** 不含 `undefined` **）**，
   * **直接传会报类型错误**。
   *
   * ** 所以 undefined 的属性一律不传 **。
   */
  const common = {
    value,
    ...(onChange ? { onChange } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(placeholder ? { placeholder } : {}),
    ...(formItemProps ?? {}),
  };

  switch (valueType) {
    case 'password': {
      return <Input.Password {...common} />;
    }

    case 'textarea': {
      return <Input.TextArea rows={4} {...common} placeholder={placeholder} />;
    }

    case 'code':
    case 'jsonCode': {
      return (
        <Input.TextArea
          rows={6}
          {...common}
          style={{ fontFamily: 'var(--font-mono, monospace)' }}
        />
      );
    }

    case 'money':
    case 'digit':
    case 'percent':
    case 'second': {
      return <InputNumber style={{ width: '100%' }} {...common} />;
    }

    case 'digitRange': {
      //  ** 范围用「两个数字框」** ——  **AntD 没有 range 数字框**。
      const range = Array.isArray(value) ? value : [];
      return (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <InputNumber
            style={{ flex: 1 }}
            value={range[0]}
            onChange={(v) => onChange?.([v, range[1]])}
            {...(disabled !== undefined ? { disabled } : {})}
          />
          <span className="ss-text-tertiary">~</span>
          <InputNumber
            style={{ flex: 1 }}
            value={range[1]}
            onChange={(v) => onChange?.([range[0], v])}
            {...(disabled !== undefined ? { disabled } : {})}
          />
        </div>
      );
    }

    case 'select':
    case 'option':
    case 'radio':
    case 'radioButton':
    case 'checkbox':
    case 'cascader':
    case 'treeSelect':
    case 'segmented': {
      //  ** 有远程请求但还没拉到 ** ——  **先渲染成 disabled 的空下拉 **。
      const loading = Boolean(request) && (!options || options.length === 0);

      if (valueType === 'radio' || valueType === 'radioButton') {
        return (
          <Radio.Group {...common}>
            {selectOptions.map((opt) => (
              <Radio
                key={String(opt.value)}
                value={opt.value}
                {...(opt.disabled !== undefined ? { disabled: opt.disabled } : {})}
              >
                {opt.label}
              </Radio>
            ))}
          </Radio.Group>
        );
      }

      if (valueType === 'checkbox') {
        return (
          <Checkbox.Group {...common}>
            {selectOptions.map((opt) => (
              <Checkbox
                key={String(opt.value)}
                value={opt.value}
                {...(opt.disabled !== undefined ? { disabled: opt.disabled } : {})}
              >
                {opt.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
        );
      }

      if (valueType === 'segmented') {
        return (
          <Segmented
            {...common}
            options={selectOptions.map((opt) => ({
              label: opt.label,
              value: opt.value,
              ...(opt.disabled !== undefined ? { disabled: opt.disabled } : {}),
            }))}
          />
        );
      }

      if (valueType === 'cascader') {
        //  ** AntD 的选项类型不含 `disabled?: undefined` ** ——  ** 断言一下 **。
        return <Cascader options={selectOptions as never} showSearch {...common} />;
      }

      if (valueType === 'treeSelect') {
        return (
          <TreeSelect
            treeData={selectOptions as never}
            treeDefaultExpandAll
            allowClear
            showSearch
            treeNodeFilterProp="label"
            {...common}
          />
        );
      }

      return (
        <Select
          options={selectOptions}
          allowClear
          showSearch
          optionFilterProp="label"
          loading={loading}
          {...common}
        />
      );
    }

    case 'rate': {
      return <Rate {...common} />;
    }

    case 'slider': {
      return <Slider {...common} />;
    }

    case 'switch': {
      return <Switch {...common} />;
    }

    case 'date':
    case 'dateTime':
    case 'fromNow': {
      return (
        <DatePicker showTime={valueType === 'dateTime'} style={{ width: '100%' }} {...common} />
      );
    }

    case 'dateWeek': {
      return <DatePicker picker="week" style={{ width: '100%' }} {...common} />;
    }

    case 'dateMonth': {
      return <DatePicker picker="month" style={{ width: '100%' }} {...common} />;
    }

    case 'dateQuarter': {
      return <DatePicker picker="quarter" style={{ width: '100%' }} {...common} />;
    }

    case 'dateYear': {
      return <DatePicker picker="year" style={{ width: '100%' }} {...common} />;
    }

    case 'dateRange':
    case 'dateTimeRange':
    case 'dateWeekRange':
    case 'dateMonthRange':
    case 'dateQuarterRange':
    case 'dateYearRange': {
      const picker =
        valueType === 'dateWeekRange'
          ? 'week'
          : valueType === 'dateMonthRange'
            ? 'month'
            : valueType === 'dateQuarterRange'
              ? 'quarter'
              : valueType === 'dateYearRange'
                ? 'year'
                : undefined;
      //  ** 范围控件的 placeholder 是「两个」** ——  ** 拆出来单独传 **。
      const { placeholder: _p, ...rangeCommon } = common;
      return (
        <DatePicker.RangePicker
          {...(picker ? { picker } : {})}
          showTime={valueType === 'dateTimeRange'}
          style={{ width: '100%' }}
          {...rangeCommon}
        />
      );
    }

    case 'time':
    case 'timeRange': {
      if (valueType === 'time') {
        return <TimePicker style={{ width: '100%' }} {...common} />;
      }
      const { placeholder: _tp, ...timeRangeCommon } = common;
      return <TimePicker.RangePicker style={{ width: '100%' }} {...timeRangeCommon} />;
    }

    case 'avatar': {
      return (
        <Button onClick={() => onChange?.(undefined)} {...common}>
          {value ? String(value) : '选择头像'}
        </Button>
      );
    }

    case 'image': {
      return (
        <Button onClick={() => onChange?.(undefined)} {...common}>
          {value ? String(value) : '选择图片'}
        </Button>
      );
    }

    default: {
      return <Input {...common} />;
    }
  }
}
