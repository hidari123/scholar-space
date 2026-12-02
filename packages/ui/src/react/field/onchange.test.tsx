/*
 * `onChange` 语义 —— 回归测试。
 *
 * ======================================================================
 * 为什么要有这个测试
 * ======================================================================
 *
 * **踩过的坑** ——
 * ```
 * 赋值记录: ["[object Object]"]
 * React props: {"valueType":"string","value":"[object Object]"}
 * ```
 *
 * **AntD 各控件的 `onChange` 语义不一样** ——
 *
 * | 控件              | `onChange` 给的是 |
 * | ----------------- | ----------------- |
 * | `Input`           | **事件对象**      |
 * | `InputNumber`     | 值                |
 * | `Select`          | 值                |
 *
 * **原样透传就会出乱子**。
 *
 * ======================================================================
 * 我们的约定（和 ProComponents 一致）
 * ======================================================================
 *
 * **`onChange` 永远给「值」，永远不给事件**。
 *
 * ```ts
 * // @ant-design/pro-utils 的 ProField
 * onChange?: <T = any>(value: T) => void;
 * ```
 */

import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from './index';
import type { FieldConfig } from './types';

/**
 * ** 触发输入框的 change **。
 */
function type(input: HTMLInputElement, text: string): void {
  fireEvent.change(input, { target: { value: text } });
}

describe('onChange 语义', () => {
  it('文本框给的是值，不是事件', () => {
    const onChange = vi.fn();
    const config: FieldConfig = { dataIndex: 'v', valueType: 'text' };

    const { container } = render(
      <Field config={config} value="" onChange={onChange} mode="edit" />,
    );

    const input = container.querySelector('input') as HTMLInputElement;
    type(input, '你好');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toBe('你好');
  });

  it('多行文本给的是值', () => {
    const onChange = vi.fn();
    const config: FieldConfig = { dataIndex: 'v', valueType: 'textarea' };

    const { container } = render(
      <Field config={config} value="" onChange={onChange} mode="edit" />,
    );

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: '多行' } });

    expect(onChange.mock.calls[0]?.[0]).toBe('多行');
  });

  it('密码框给的是值', () => {
    const onChange = vi.fn();
    const config: FieldConfig = { dataIndex: 'v', valueType: 'password' };

    const { container } = render(
      <Field config={config} value="" onChange={onChange} mode="edit" />,
    );

    const input = container.querySelector('input') as HTMLInputElement;
    type(input, 'secret');

    expect(onChange.mock.calls[0]?.[0]).toBe('secret');
  });

  it('永远不传事件对象', () => {
    const onChange = vi.fn();
    const config: FieldConfig = { dataIndex: 'v', valueType: 'text' };

    const { container } = render(
      <Field config={config} value="" onChange={onChange} mode="edit" />,
    );

    type(container.querySelector('input') as HTMLInputElement, 'x');

    const arg = onChange.mock.calls[0]?.[0];
    expect(typeof arg).toBe('string');
    //  ** 事件对象有 `target` 和 `type` **。
    expect(arg).not.toHaveProperty('target');
    expect(arg).not.toHaveProperty('type');
  });

  it('数字框给的是数字', () => {
    const onChange = vi.fn();
    const config: FieldConfig = { dataIndex: 'v', valueType: 'digit' };

    const { container } = render(
      <Field config={config} value={undefined} onChange={onChange} mode="edit" />,
    );

    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '42' } });

    expect(onChange.mock.calls[0]?.[0]).toBe(42);
  });
});
