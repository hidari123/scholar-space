/*
 * 日期控件 —— 回归测试。
 *
 * ======================================================================
 * 为什么要有这个测试
 * ======================================================================
 *
 * **踩过的坑** ——
 * ```
 * TypeError: r(...).isValid is not a function
 *   at Object.isValidate (rc-picker/lib/generate/dayjs.js)
 * ```
 *
 * **只在 SSR 预渲染时炸** ——
 * **浏览器里 AntD 会先转换，** **所以「本地能跑、构建挂」**。
 *
 * **根因** ——
 * **`rc-picker` 的 `isValidate` 是 `date => getUDayjs(date).isValid()`**，
 * ** 而 `getUDayjs` 遇到「不是 dayjs 实例」的值会原样返回 **，
 * ** 于是字符串的 `.isValid()` 就不存在了 **。
 *
 * **解法** ——
 * **传值给 DatePicker 之前先转成 dayjs 对象**。
 */

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field } from './index';
import type { FieldConfig } from './types';

/**
 * ** 日期类 `valueType` ** —— ** 全都要能吃字符串 **。
 */
const DATE_TYPES = [
  'date',
  'dateTime',
  'fromNow',
  'dateWeek',
  'dateMonth',
  'dateQuarter',
  'dateYear',
  'dateRange',
  'dateTimeRange',
  'dateWeekRange',
  'dateMonthRange',
  'dateQuarterRange',
  'dateYearRange',
  'time',
  'timeRange',
] as const;

describe('日期控件', () => {
  it.each(DATE_TYPES)('%s 能吃字符串值', (valueType) => {
    const config: FieldConfig = {
      dataIndex: 'v',
      valueType,
    };

    //  ** 关键就是「不抛异常」** ——
    //  ** 之前这里会炸 `isValid is not a function` **。
    expect(() => {
      render(<Field config={config} value="2024-03-15 14:30:00" mode="edit" />);
    }).not.toThrow();
  });

  it('纯时间字符串也能吃', () => {
    const config: FieldConfig = { dataIndex: 'v', valueType: 'time' };
    expect(() => {
      render(<Field config={config} value="14:30:00" mode="edit" />);
    }).not.toThrow();
  });

  it('时间范围能吃数组', () => {
    const config: FieldConfig = { dataIndex: 'v', valueType: 'timeRange' };
    expect(() => {
      render(<Field config={config} value={['09:00:00', '18:00:00']} mode="edit" />);
    }).not.toThrow();
  });

  it('JSON 值在编辑态是 JSON 文本，不是 [object Object]', () => {
    const { container } = render(
      <Field config={{ dataIndex: 'v', valueType: 'jsonCode' }} value={{ a: 1 }} mode="edit" />,
    );

    const textarea = container.querySelector('textarea');
    expect(textarea?.value).toContain('"a": 1');
    expect(textarea?.value).not.toContain('[object Object]');
  });

  it('进度条在编辑态是数字框', () => {
    const { container } = render(
      <Field config={{ dataIndex: 'v', valueType: 'progress' }} value={72} mode="edit" />,
    );
    expect(container.querySelector('.ant-input-number')).toBeTruthy();
  });
});
