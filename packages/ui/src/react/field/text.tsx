/*
 * Field —— 值的「只读渲染」。
 *
 * ======================================================================
 * 职责边界
 * ======================================================================
 *
 * 这个文件只负责 **「把一个值变成看得懂的东西」**：
 *
 * ```
 * 值 42  +  valueType 'percent'  →  42%
 * 值 '男' +  valueEnum {男:{text:'男性'}}  →  男性
 * 值 '2024-01-01' + valueType 'date'  →  2024-01-01
 * ```
 *
 * **可编辑的控件在 `editors.tsx`**。
 * **两者共用同一份 `valueType` 清单**。
 */

import * as React from 'react';
import { Progress, Typography } from '../../antd';
import { Tag } from '../atomic';
import type {
  FieldConfig,
  FieldMode,
  FieldOption,
  FieldStatus,
  FieldValueEnum,
  FieldValueEnumItem,
} from './types';

/**
 * 状态色 → AntD `Badge` / `Tag` 的颜色。
 *
 * **为什么不用 AntD 的 `Badge`** ——
 * **AntD 的 `Badge` 是个圆点**， **不是文字**。
 * **这里要显示「文本 + 状态色」**， **所以用 `Tag`**。
 */
const STATUS_COLOR: Record<FieldStatus, string> = {
  default: 'default',
  success: 'success',
  error: 'error',
  processing: 'processing',
  warning: 'warning',
  info: 'info',
};

/**
 * 把枚举表里的项规范化 —— **值可能是对象，也可能是裸的 ReactNode**。
 *
 * @param item 枚举项
 * @returns 规范化后的项
 */
function normalizeEnumItem(item: FieldValueEnumItem | React.ReactNode): FieldValueEnumItem {
  //  ** 对象才带 status/color **。
  if (item && typeof item === 'object' && !React.isValidElement(item)) {
    const maybe = item as FieldValueEnumItem;
    if (typeof maybe.text !== 'undefined') {
      return {
        text: maybe.text,
        status: maybe.status,
        color: maybe.color,
        disabled: maybe.disabled,
      };
    }
  }
  return { text: item as React.ReactNode };
}

/**
 * 按枚举表把值翻译成显示文本。
 *
 * @param value 原始值
 * @param valueEnum 枚举表
 * @returns 显示文本
 */
export function renderValueEnum(
  value: unknown,
  valueEnum: FieldValueEnum | undefined,
): React.ReactNode {
  if (!valueEnum) return null;

  const key = String(value ?? '');
  const item = valueEnum[key];
  if (typeof item === 'undefined') return null;

  const normalized = normalizeEnumItem(item);
  const status = normalized.status;

  //  ** 有状态色就用 `Tag` ** ——  ** 纯文本就用 `Typography` **。
  if (status) {
    return <Tag color={normalized.color ?? STATUS_COLOR[status]}>{normalized.text}</Tag>;
  }
  if (normalized.color) {
    return <Tag color={normalized.color}>{normalized.text}</Tag>;
  }
  return normalized.text;
}

/**
 * 数字格式化 —— **千分位**。
 *
 * @param value 数字
 * @param precision 小数位
 * @returns 格式化后的字符串
 */
export function formatNumber(value: unknown, precision = 0, thousandsSeparator = true): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return '-';
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    //  ** 关掉千分位时用普通格式 **。
    ...(thousandsSeparator ? {} : { useGrouping: false }),
  });
}

/**
 * 金额格式化。
 *
 * @param value 金额
 * @param locale 本地化
 * @param precision 小数位
 * @param showSymbol 是否显示货币符号
 * @returns 格式化后的字符串
 */
export function formatMoney(
  value: unknown,
  locale = 'zh-CN',
  precision = 2,
  showSymbol = true,
): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return '-';
  return new Intl.NumberFormat(locale, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'CNY',
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(num);
}

/**
 * 日期格式化。
 *
 * **为什么自己写而不是用 `Intl`** ——
 * **`Intl.DateTimeFormat` 的输出受 locale 影响**，
 * **而表格里的日期格式要「全站统一」**（**不然同一列格式不一致**）。
 *
 * @param value 日期值
 * @param format 格式模板
 * @returns 格式化后的字符串
 */
export function formatDate(value: unknown, format = 'YYYY-MM-DD'): string {
  if (!value) return '-';

  const date =
    value instanceof Date
      ? value
      : typeof value === 'number'
        ? new Date(value)
        : typeof value === 'string'
          ? new Date(value.replace(/-/g, '/'))
          : null;

  if (!date || Number.isNaN(date.getTime())) return String(value);

  const pad = (n: number): string => String(n).padStart(2, '0');
  const map: Record<string, string> = {
    YYYY: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    DD: pad(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
  };

  return format.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => map[token] ?? token);
}

/**
 * 相对时间 —— **「3 分钟前」**。
 *
 * @param value 时间值
 * @returns 相对时间文本
 */
export function formatFromNow(value: unknown): string {
  if (!value) return '-';

  const date =
    value instanceof Date
      ? value
      : typeof value === 'number'
        ? new Date(value)
        : typeof value === 'string'
          ? new Date(value.replace(/-/g, '/'))
          : null;

  if (!date || Number.isNaN(date.getTime())) return String(value);

  const diff = Date.now() - date.getTime();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return '刚刚';
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 30 * day) return `${Math.floor(diff / day)} 天前`;
  return formatDate(date);
}

/**
 * 把值转成 JSON 文本。
 *
 * @param value 值
 * @returns JSON 字符串
 */
function toJsonText(value: unknown): string {
  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * 只读渲染器。
 *
 * **这是 `Field` 的核心** —— **把值变成显示文本**。
 */
export interface FieldTextProps<T = any> {
  /** 字段配置。 */
  config: FieldConfig<T>;
  /** 当前行的数据。 */
  record?: T | undefined;
  /** 字段在数据里的路径。 */
  dataIndex?: string | undefined;
  /** 远程选项（**由 `useFieldOptions` 拉好传进来**）。 */
  options?: FieldOption[] | undefined;
}

/**
 * 取值 —— **支持 `dataIndex` 是路径**（**`'a.b.c'`**）。
 *
 * @param record 数据
 * @param dataIndex 字段路径
 * @returns 值
 */
export function pickValue<T>(record: T, dataIndex: string | undefined): unknown {
  if (!dataIndex) return undefined;
  if (record === null || record === undefined) return undefined;

  //  ** 先看是不是直接的 key **。
  const direct = (record as Record<string, unknown>)[dataIndex];
  if (typeof direct !== 'undefined') return direct;

  //  ** 再按路径拆 **。
  return dataIndex
    .split('.')
    .reduce<unknown>(
      (acc, key) =>
        acc === null || acc === undefined ? undefined : (acc as Record<string, unknown>)[key],
      record,
    );
}

/**
 * 只读渲染。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function FieldText<T = any>({ config, record, dataIndex, options }: FieldTextProps<T>) {
  const {
    valueType = 'text',
    valueEnum,
    valueTypeProps,
    render,
    emptyText = '-',
    dataIndex: configDataIndex,
  } = config;

  const index = dataIndex ?? (typeof configDataIndex === 'string' ? configDataIndex : undefined);
  const value = pickValue(record, index);

  //  ** 自定义渲染优先级最高 ** ——  ** 直接交给调用方 **。
  if (render) {
    return <>{render(null as React.ReactNode, record as T, 0)}</>;
  }

  //  ** 空值 **。
  const isEmpty =
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0);

  if (isEmpty) {
    return <Typography.Text type="secondary">{emptyText}</Typography.Text>;
  }

  /**
   *  ** 枚举表优先 ** ——
   *
   *  ** 为什么放在 `switch` 之前 ** ——
   *  ** 枚举表是「值的翻译」**，
   *  ** 而 `valueType` 是「值的形态」**。
   *  ** 「翻译」应该先做 ** ——
   *  ** 否则 `valueType: 'text'` + `valueEnum` 就翻译不了 **。
   *
   *  ** 但 `progress` / `money` / `percent` 除外 ** ——
   *  ** 它们要显示的是「计算后的值」**，** 不是枚举里的文本 **。
   */
  const enumFirstTypes = new Set(['progress', 'money', 'percent', 'digit', 'digitRange', 'second']);
  if (valueEnum && !enumFirstTypes.has(valueType)) {
    const translated = renderValueEnum(value, valueEnum);
    if (translated !== null && translated !== undefined) {
      return <>{translated}</>;
    }
  }

  switch (valueType) {
    case 'money': {
      return (
        <Typography.Text>
          {formatMoney(
            value,
            valueTypeProps?.locale,
            valueTypeProps?.precision,
            valueTypeProps?.moneySymbol,
          )}
        </Typography.Text>
      );
    }

    case 'percent': {
      const precision = valueTypeProps?.precision ?? 2;
      const text = `${formatNumber(value, precision)}%`;
      //  ** showColor 可以是布尔值，也可以是「按值判断」的函数 **。
      const showColor =
        typeof valueTypeProps?.showColor === 'function'
          ? valueTypeProps.showColor(value)
          : valueTypeProps?.showColor;
      const num = Number(value) || 0;
      return showColor ? (
        <Typography.Text
          style={{ color: num >= 50 ? 'var(--color-success)' : 'var(--color-error)' }}
        >
          {text}
        </Typography.Text>
      ) : (
        <Typography.Text>{text}</Typography.Text>
      );
    }

    case 'year': {
      //  ** 年份不要千分位 ** ——  ** `2,017` 是错的 **。
      return <Typography.Text>{String(value)}</Typography.Text>;
    }

    case 'digit':
    case 'second': {
      return (
        <Typography.Text>
          {formatNumber(
            value,
            valueTypeProps?.precision ?? 0,
            valueTypeProps?.thousandsSeparator ?? true,
          )}
        </Typography.Text>
      );
    }

    case 'index':
    case 'indexBorder': {
      //  ** 索引列要显示成「第 N 行」** ——  ** 不是纯数字 **。
      return <Typography.Text>{String(value)}</Typography.Text>;
    }

    case 'digitRange': {
      const range = Array.isArray(value) ? value : [value];
      return (
        <Typography.Text>
          {range.map((v) => formatNumber(v, valueTypeProps?.precision ?? 0)).join(' ~ ')}
        </Typography.Text>
      );
    }

    case 'progress': {
      const num = Number(value) || 0;
      return (
        <Progress
          percent={num}
          size="small"
          {...(valueTypeProps?.status === 'exception' ? { status: 'exception' as const } : {})}
          showInfo={
            typeof valueTypeProps?.showSymbol === 'function'
              ? valueTypeProps.showSymbol(value)
              : (valueTypeProps?.showSymbol ?? true)
          }
          format={(percent) => `${percent}%`}
        />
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
      //  ** 本地枚举优先 **。
      const local = renderValueEnum(value, valueEnum);
      if (local !== null && local !== undefined) return <>{local}</>;

      //  ** 远程选项 **。
      if (options && options.length > 0) {
        const flat = flattenOptions(options);
        const found = flat.find((opt) => String(opt.value) === String(value));
        if (found) return <>{found.label}</>;
      }

      //  ** `config.options` ** —— ** 显式给的选项列表 **。
      if (config.options && config.options.length > 0) {
        const flat = flattenOptions(config.options);
        const found = flat.find((opt) => String(opt.value) === String(value));
        if (found) return <>{found.label}</>;
      }

      return <Typography.Text>{String(value)}</Typography.Text>;
    }

    case 'date':
    case 'dateWeek':
    case 'dateMonth':
    case 'dateQuarter':
    case 'dateYear':
    case 'dateTime':
    case 'dateRange':
    case 'dateTimeRange':
    case 'dateWeekRange':
    case 'dateMonthRange':
    case 'dateQuarterRange':
    case 'dateYearRange':
    case 'time':
    case 'timeRange': {
      const format = DATE_FORMAT_MAP[valueType] ?? 'YYYY-MM-DD';
      if (Array.isArray(value)) {
        return (
          <Typography.Text>{value.map((v) => formatDate(v, format)).join(' ~ ')}</Typography.Text>
        );
      }
      return <Typography.Text>{formatDate(value, format)}</Typography.Text>;
    }

    case 'fromNow': {
      return <Typography.Text type="secondary">{formatFromNow(value)}</Typography.Text>;
    }

    case 'jsonCode': {
      return (
        <pre
          style={{
            margin: 0,
            padding: '8px 10px',
            borderRadius: 'var(--radius-control)',
            background: 'var(--color-surface-sunken)',
            fontSize: 12,
            overflow: 'auto',
            maxHeight: 320,
          }}
        >
          {toJsonText(value)}
        </pre>
      );
    }

    case 'code': {
      return (
        <Typography.Text code style={{ fontSize: 12 }}>
          {String(value)}
        </Typography.Text>
      );
    }

    case 'avatar': {
      return (
        <span
          aria-hidden
          style={{
            display: 'inline-block',
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'var(--ant-color-primary-bg)',
            verticalAlign: 'middle',
          }}
        />
      );
    }

    case 'image': {
      const width = valueTypeProps?.width ?? 48;
      return (
        // biome-ignore lint/a11y/useImgElement: 字段值可能是任意 URL，只能用 img
        <img
          src={String(value)}
          alt=""
          width={width}
          style={{ borderRadius: 'var(--radius-control)', objectFit: 'cover' }}
        />
      );
    }

    case 'switch': {
      return <Tag color={value ? 'success' : 'default'}>{value ? '是' : '否'}</Tag>;
    }

    default: {
      return <Typography.Text>{String(value)}</Typography.Text>;
    }
  }
}

/**
 * 各种日期类型的显示格式。
 */
const DATE_FORMAT_MAP: Record<string, string> = {
  date: 'YYYY-MM-DD',
  dateWeek: 'YYYY-MM-DD',
  dateMonth: 'YYYY-MM-DD',
  dateQuarter: 'YYYY-MM-DD',
  dateYear: 'YYYY',
  dateTime: 'YYYY-MM-DD HH:mm:ss',
  fromNow: 'YYYY-MM-DD HH:mm:ss',
  dateRange: 'YYYY-MM-DD',
  dateTimeRange: 'YYYY-MM-DD HH:mm:ss',
  dateWeekRange: 'YYYY-MM-DD',
  dateMonthRange: 'YYYY-MM-DD',
  dateQuarterRange: 'YYYY-MM-DD',
  dateYearRange: 'YYYY',
  time: 'HH:mm:ss',
  timeRange: 'HH:mm:ss',
};

/**
 * 把树形选项拍平。
 *
 * @param options 选项
 * @returns 拍平后的列表
 */
export function flattenOptions(options: FieldOption[]): FieldOption[] {
  const out: FieldOption[] = [];
  const walk = (list: FieldOption[]): void => {
    for (const item of list) {
      out.push(item);
      if (item.children) walk(item.children);
    }
  };
  walk(options);
  return out;
}

export type { FieldMode };
