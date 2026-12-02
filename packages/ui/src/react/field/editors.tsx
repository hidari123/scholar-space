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

import dayjs from 'dayjs';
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
  Upload,
} from '../../antd';
import type { FieldConfig, FieldOption, FieldRequest, FieldValueEnum } from './types';

/**
 *  ** 输入类控件的 `onChange` 适配器 **。
 *
 *  ======================================================================
 *  为什么必须有
 *  ======================================================================
 *
 *  **AntD 各控件的 `onChange` 语义不一样** ——
 *
 *  | 控件              | `onChange` 给的是   |
 *  | ----------------- | ------------------- |
 *  | `Input`           | **事件对象**        |
 *  | `Input.TextArea`  | **事件对象**        |
 *  | `Input.Password`  | **事件对象**        |
 *  | `InputNumber`     | 值                  |
 *  | `Select`          | 值                  |
 *  | `DatePicker`      | 值（dayjs）         |
 *
 *  **所以「原样透传」会出乱子** ——
 *  ** 实测 **：
 *  ```
 *  赋值记录: ["[object Object]"]
 *  React props: {"valueType":"string","value":"[object Object]"}
 *  ```
 *  ** 文本框输入时，拿到的是 React 事件对象 **，
 *  ** 存进 state 后 React 把它 stringify 成了 `"[object Object]` **。
 *
 *  ======================================================================
 *  ProComponents 怎么做的
 *  ======================================================================
 *
 *  **ProComponents 的 `ProField` 类型是**：
 *  ```ts
 *  onChange?: <T = any>(value: T) => void;
 *  ```
 *  ** 永远给「值」，不给事件 **。
 *
 *  ** 它靠 AntD `Form.Item` 的 `getValueFromEvent` **：
 *  ```js
 *  createField(ProFormUploadButton, {
 *    getValueFromEvent: (value) => value.fileList,
 *  })
 *  ```
 *  ** 每个字段类型自己声明「怎么从 onChange 参数里取值」 **。
 *
 *  ======================================================================
 *  我们的做法
 *  ======================================================================
 *
 *  ** 和 ProComponents 同思路，但更简单 **：
 *  ** 在 `FieldEditor` 内部把「事件」翻译成「值」 **，
 *  ** 对外的 `onChange` 永远只给值 **。
 *
 *  ** 对业务代码来说，这是唯一需要记住的约定 **。
 *
 * @param handler 外部的 onChange
 * @returns 给 AntD 输入类控件用的 onChange
 */
function inputOnChange(handler?: (value: any) => void) {
  return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    handler?.(event.target.value);
  };
}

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
 *  ** 把 `FieldOption[]` 转成控件要的格式 **。
 *
 *  **`FieldOption` 用 `label`**，**AntD 的 `Select` 也用 `label`**，
 *  **但 `Radio` / `Checkbox` 用的是 `children`** ——  ** 渲染时自己处理 **。
 */
function toControlOptions(options: FieldOption[]): {
  label: React.ReactNode;
  value: string | number;
  disabled?: boolean;
}[] {
  return options.map((option) => ({
    label: option.label,
    value: option.value,
    ...(option.disabled !== undefined ? { disabled: option.disabled } : {}),
  }));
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
 *  ** 把字符串 / Date 转成 dayjs 对象 **。
 *
 *  ** 为什么必须有这一步 ** ——
 *  **AntD 的 DatePicker 只认 dayjs 对象**。
 *
 *  **实测踩过的坑** ——
 *  ```
 *  TypeError: r(...).isValid is not a function
 *    at Object.isValidate (rc-picker/lib/generate/dayjs.js)
 *  ```
 *  ** `rc-picker` 的 `isValidate` 是 `date => getUDayjs(date).isValid()` **，
 *  ** 而 `getUDayjs` 遇到「不是 dayjs 实例」的值会原样返回 **，
 *  ** 于是字符串的 `.isValid()` 就不存在了 **。
 *
 *  ** 而且这个错误只在 SSR 预渲染时炸** ——
 *  ** 浏览器里 AntD 会先转换 **，
 *  ** 所以「本地能跑、构建挂」的坑最难查 **。
 *
 *  @param value 原始值
 * @returns dayjs 对象（**无效时返回 undefined**）
 */
function toDayjs(value: unknown): dayjs.Dayjs | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (dayjs.isDayjs(value)) return value;

  //  ** 纯时间字符串（`14:30:00`）** ——
  //  ** `dayjs('14:30:00')` 解析不出来（它要的是日期）**，
  //  ** 所以补一个「今天」 **。
  if (typeof value === 'string' && /^\d{1,2}:\d{2}(:\d{2})?$/.test(value)) {
    const parsed = dayjs(`2000-01-01 ${value}`);
    return parsed.isValid() ? parsed : undefined;
  }

  const parsed = dayjs(value as dayjs.ConfigType);
  return parsed.isValid() ? parsed : undefined;
}

/**
 *  ** 把 dayjs 对象转回字符串 **。
 *
 *  ** 为什么 ** ——
 *  ** 表格 / 详情里显示的是字符串 **，
 *  ** 表单里用的是 dayjs **，
 *  ** 两者之间要有转换 **。
 *
 *  @param value dayjs 对象
 * @param format 格式
 * @returns 字符串
 */
function fromDayjs(value: unknown, format = 'YYYY-MM-DD'): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (dayjs.isDayjs(value)) return value.format(format);
  if (typeof value === 'string') return value;
  return undefined;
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

  /**
   *  ** 选项的三级优先 **：
   *  1. ** 远程选项 **（**`request` 拉来的**）—— **最新 **。
   *  2. **`config.options`** —— ** 显式给的列表 **。
   *  3. **`config.valueEnum`** —— ** 键就是值的映射 **。
   */
  const localOptions =
    config.options && config.options.length > 0 ? config.options : enumToOptions(valueEnum);

  //  ** 远程枚举优先（**没给才用本地**）**。
  const selectOptions = options && options.length > 0 ? options : localOptions;
  //  ** 给控件用的格式 **。
  const controlOptions = toControlOptions(selectOptions);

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
  /**
   *  ** 公共属性 **。
   *
   *  ** 注意 **`onChange` **不在这里** ——
   *  ** 因为 AntD 各控件给的参数不一样 **，
   *  ** 每个 case 自己处理 **（** 输入类用 `inputOnChange` 包装 **）。
   */
  const common = {
    value,
    ...(disabled !== undefined ? { disabled } : {}),
    ...(placeholder ? { placeholder } : {}),
    ...(formItemProps ?? {}),
  };

  switch (valueType) {
    case 'password': {
      return <Input.Password {...common} onChange={inputOnChange(onChange)} />;
    }

    case 'textarea': {
      return (
        <Input.TextArea
          rows={4}
          {...common}
          placeholder={placeholder}
          onChange={inputOnChange(onChange)}
        />
      );
    }

    case 'code': {
      return (
        <Input.TextArea
          rows={6}
          {...common}
          placeholder={placeholder}
          style={{ fontFamily: 'var(--font-mono, monospace)' }}
          onChange={inputOnChange(onChange)}
        />
      );
    }

    case 'jsonCode': {
      /**
       *  ** JSON 的值可能是对象 **，
       *  ** 但输入框只能收字符串 **。
       *
       *  ** 所以：显示时 JSON 化，** 改动时把字符串解析回对象 **。
       */
      const text =
        typeof value === 'string'
          ? value
          : value === undefined || value === null
            ? ''
            : JSON.stringify(value, null, 2);

      return (
        <Input.TextArea
          rows={6}
          {...common}
          value={text}
          placeholder={placeholder}
          style={{ fontFamily: 'var(--font-mono, monospace)' }}
          onChange={(event) => {
            const raw = event.target.value;
            //  ** 解析失败就原样存字符串 ** ——  ** 用户正在输入 **，
            //  ** 中途的半截 JSON 不该报错 **。
            try {
              onChange?.(raw.trim() ? JSON.parse(raw) : undefined);
            } catch {
              onChange?.(raw);
            }
          }}
        />
      );
    }
    case 'money':
    case 'digit':
    case 'percent':
    case 'second': {
      return (
        <InputNumber style={{ width: '100%' }} {...common} onChange={(next) => onChange?.(next)} />
      );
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
          <Radio.Group {...common} onChange={(next) => onChange?.(next)}>
            {controlOptions.map((opt) => (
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
          <Checkbox.Group {...common} onChange={(next) => onChange?.(next)}>
            {controlOptions.map((opt) => (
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
            options={controlOptions.map((opt) => ({
              label: opt.label,
              value: opt.value,
              ...(opt.disabled !== undefined ? { disabled: opt.disabled } : {}),
            }))}
            onChange={(next) => onChange?.(next)}
          />
        );
      }

      if (valueType === 'cascader') {
        //  ** AntD 的选项类型不含 `disabled?: undefined` ** ——  ** 断言一下 **。
        return (
          <Cascader
            options={controlOptions as never}
            showSearch
            {...common}
            onChange={(next) => onChange?.(next)}
          />
        );
      }

      if (valueType === 'treeSelect') {
        return (
          <TreeSelect
            treeData={controlOptions as never}
            treeDefaultExpandAll
            allowClear
            showSearch
            treeNodeFilterProp="label"
            {...common}
            onChange={(next) => onChange?.(next)}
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
          onChange={(next) => onChange?.(next)}
        />
      );
    }

    case 'rate': {
      return <Rate {...common} onChange={(next) => onChange?.(next)} />;
    }

    case 'slider': {
      return <Slider {...common} onChange={(next) => onChange?.(next)} />;
    }

    case 'switch': {
      return <Switch {...common} onChange={(next) => onChange?.(next)} />;
    }

    case 'date':
    case 'dateTime':
    case 'fromNow': {
      const format = valueType === 'dateTime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
      return (
        <DatePicker
          showTime={valueType === 'dateTime'}
          style={{ width: '100%' }}
          {...common}
          value={toDayjs(value) ?? null}
          onChange={(next) => onChange?.(fromDayjs(next, format))}
        />
      );
    }

    case 'dateWeek':
    case 'dateMonth':
    case 'dateQuarter':
    case 'dateYear': {
      const picker =
        valueType === 'dateWeek'
          ? 'week'
          : valueType === 'dateMonth'
            ? 'month'
            : valueType === 'dateQuarter'
              ? 'quarter'
              : 'year';
      return (
        <DatePicker
          picker={picker}
          style={{ width: '100%' }}
          {...common}
          value={toDayjs(value) ?? null}
          onChange={(next) => onChange?.(fromDayjs(next))}
        />
      );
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
      const rangeValue = Array.isArray(value)
        ? ([toDayjs(value[0]), toDayjs(value[1])] as [
            dayjs.Dayjs | undefined,
            dayjs.Dayjs | undefined,
          ])
        : null;

      return (
        <DatePicker.RangePicker
          {...(picker ? { picker } : {})}
          showTime={valueType === 'dateTimeRange'}
          style={{ width: '100%' }}
          {...rangeCommon}
          value={rangeValue}
          onChange={(next) => {
            if (!next) {
              onChange?.(undefined);
              return;
            }
            const fmt = valueType === 'dateTimeRange' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
            onChange?.([fromDayjs(next[0], fmt), fromDayjs(next[1], fmt)]);
          }}
        />
      );
    }

    case 'time':
    case 'timeRange': {
      if (valueType === 'time') {
        return (
          <TimePicker
            style={{ width: '100%' }}
            {...common}
            value={toDayjs(value) ?? null}
            onChange={(next) => onChange?.(fromDayjs(next, 'HH:mm:ss'))}
          />
        );
      }
      const { placeholder: _tp, ...timeRangeCommon } = common;
      const timeRangeValue = Array.isArray(value)
        ? ([toDayjs(value[0]), toDayjs(value[1])] as [
            dayjs.Dayjs | undefined,
            dayjs.Dayjs | undefined,
          ])
        : null;
      return (
        <TimePicker.RangePicker
          style={{ width: '100%' }}
          {...timeRangeCommon}
          value={timeRangeValue}
          onChange={(next) => {
            if (!next) {
              onChange?.(undefined);
              return;
            }
            onChange?.([fromDayjs(next[0], 'HH:mm:ss'), fromDayjs(next[1], 'HH:mm:ss')]);
          }}
        />
      );
    }

    case 'progress': {
      //  ** 进度条的值是 0~100 **。
      return (
        <InputNumber
          style={{ width: '100%' }}
          {...common}
          min={0}
          max={100}
          value={typeof value === 'number' ? value : null}
          onChange={(next) => onChange?.(next)}
        />
      );
    }

    case 'divider': {
      //  ** 分割线在表单里没有意义 ** ——  ** 给个只读的提示 **。
      //  ** `common` 里已经有 value 了 ** ——  ** 这里覆盖它 **。
      return <Input {...common} disabled value="" placeholder="—" />;
    }

    case 'avatar':
    case 'image': {
      /**
       *  ** 上传控件 **。
       *
       *  ** 为什么之前是「按钮」** ——
       *  ** 那个按钮的 `onClick` 就是「把值清空」**，
       *  ** 点了等于没点 **。
       *
       *  ** 现在的流程 **：
       *  1. ** 点按钮 → 选文件 **
       *  2. ** `upload.onUpload(file)` → 拿到 URL **
       *  3. ** URL 存进 value **
       *
       *  ** 没有配 `upload` ** ——  ** 退化成「输入框」**，
       *  ** 至少能手工填 URL **。
       */
      const upload = config.upload;
      const isImage = valueType === 'image';

      //  ** 没配上传 ——  ** 退化成输入框 **。
      if (!upload) {
        return (
          <Input
            {...common}
            value={value === null || value === undefined ? '' : String(value)}
            placeholder={placeholder ?? (isImage ? '图片 URL' : '头像 URL')}
            onChange={inputOnChange(onChange)}
          />
        );
      }

      return (
        <Upload
          {...(upload.accept ? { accept: upload.accept } : {})}
          {...(upload.action ? { action: upload.action } : {})}
          showUploadList={false}
          maxCount={1}
          {...(disabled !== undefined ? { disabled } : {})}
          customRequest={async (options) => {
            const { file, onSuccess, onError } = options;
            try {
              const url = await upload.onUpload?.(file as File);
              if (url) {
                onChange?.(url);
                onSuccess?.({ url } as never);
              } else {
                onError?.(new Error('没有拿到上传地址'));
              }
            } catch (error) {
              onError?.(error as Error);
            }
          }}
        >
          <Button loading={false}>
            {value ? (isImage ? '更换图片' : '更换头像') : isImage ? '选择图片' : '选择头像'}
          </Button>
        </Upload>
      );
    }

    default: {
      return <Input {...common} onChange={inputOnChange(onChange)} />;
    }
  }
}
