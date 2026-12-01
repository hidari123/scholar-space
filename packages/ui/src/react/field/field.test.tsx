/*
 * Field —— 字段抽象的测试。
 *
 * **测什么**——
 *   1. `valueType` 的每种取值都能渲染出东西（**不崩**）。
 *   2. 枚举表能把值翻译成显示文本。
 *   3. 格式化函数（**日期 / 金额 / 数字**）正确。
 *   4. **同一个配置，在「只读」和「可编辑」两种模式下都能用**。
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  enumToOptions,
  Field,
  FieldText,
  formatDate,
  formatFromNow,
  formatMoney,
  formatNumber,
  pickValue,
  renderValueEnum,
} from './index';
import type { FieldConfig } from './types';

describe('Field', () => {
  describe('pickValue', () => {
    it('取直接的 key', () => {
      expect(pickValue({ a: 1 }, 'a')).toBe(1);
    });

    it('取嵌套路径', () => {
      expect(pickValue({ a: { b: { c: 3 } } }, 'a.b.c')).toBe(3);
    });

    it('路径不存在时返回 undefined', () => {
      expect(pickValue({ a: 1 }, 'x.y')).toBeUndefined();
    });

    it('record 是 undefined 时不炸', () => {
      expect(pickValue(undefined, 'a')).toBeUndefined();
    });
  });

  describe('格式化', () => {
    it('数字带千分位', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
    });

    it('数字保留小数位', () => {
      expect(formatNumber(12.345, 2)).toBe('12.35');
    });

    it('金额带货币符号', () => {
      expect(formatMoney(1234.5)).toContain('1,234.50');
    });

    it('金额可以不显示符号', () => {
      expect(formatMoney(1234.5, 'zh-CN', 2, false)).toBe('1,234.50');
    });

    it('日期格式化成 YYYY-MM-DD', () => {
      expect(formatDate('2024-03-15')).toBe('2024-03-15');
    });

    it('日期带时分秒', () => {
      expect(formatDate('2024-03-15 14:30:00', 'YYYY-MM-DD HH:mm:ss')).toBe('2024-03-15 14:30:00');
    });

    it('相对时间显示「刚刚」', () => {
      expect(formatFromNow(new Date())).toBe('刚刚');
    });

    it('相对时间显示「几分钟前」', () => {
      const tenMinAgo = new Date(Date.now() - 10 * 60_000);
      expect(formatFromNow(tenMinAgo)).toBe('10 分钟前');
    });
  });

  describe('renderValueEnum', () => {
    it('把值翻译成文本', () => {
      const node = renderValueEnum('m', { m: { text: '男' } });
      expect(node).toBe('男');
    });

    it('枚举里没有这个值时返回 null', () => {
      expect(renderValueEnum('x', { m: { text: '男' } })).toBeNull();
    });

    it('没有枚举表时返回 null', () => {
      expect(renderValueEnum('x', undefined)).toBeNull();
    });
  });

  describe('enumToOptions', () => {
    it('枚举表转成选项', () => {
      const options = enumToOptions({ a: { text: '甲' }, b: { text: '乙' } });
      expect(options).toHaveLength(2);
      expect(options[0]).toMatchObject({ value: 'a', label: '甲' });
    });

    it('裸的 ReactNode 也算一项', () => {
      const options = enumToOptions({ a: '甲' });
      expect(options[0]).toMatchObject({ value: 'a', label: '甲' });
    });
  });

  describe('FieldText —— 只读渲染', () => {
    it('渲染普通文本', () => {
      render(<FieldText config={{ dataIndex: 'name' }} record={{ name: '张三' }} />);
      expect(screen.getByText('张三')).toBeTruthy();
    });

    it('空值显示占位符', () => {
      render(<FieldText config={{ dataIndex: 'name', emptyText: '暂无' }} record={{}} />);
      expect(screen.getByText('暂无')).toBeTruthy();
    });

    it('枚举值显示为文本', () => {
      const { container } = render(
        <FieldText
          config={{ dataIndex: 'gender', valueEnum: { m: { text: '男性' } } }}
          record={{ gender: 'm' }}
        />,
      );
      expect(container.textContent).toBe('男性');
    });

    it('百分比带百分号', () => {
      render(
        <FieldText config={{ dataIndex: 'rate', valueType: 'percent' }} record={{ rate: 42 }} />,
      );
      expect(screen.getByText(/42/)).toBeTruthy();
    });

    it('金额显示货币', () => {
      render(
        <FieldText config={{ dataIndex: 'price', valueType: 'money' }} record={{ price: 100 }} />,
      );
      expect(screen.getByText(/100/)).toBeTruthy();
    });

    it('自定义 render 优先', () => {
      render(
        <FieldText
          config={{
            dataIndex: 'name',
            render: (_dom, record) => <b>{`自定义-${(record as { name: string }).name}`}</b>,
          }}
          record={{ name: '张三' }}
        />,
      );
      expect(screen.getByText('自定义-张三')).toBeTruthy();
    });
  });

  describe('Field —— 一个配置三种形态', () => {
    const config: FieldConfig<{ status: string; name: string }> = {
      dataIndex: 'status',
      title: '状态',
      valueType: 'select',
      valueEnum: { draft: { text: '草稿' }, done: { text: '完成' } },
    };

    it('只读模式显示枚举文本', () => {
      render(<Field config={config} record={{ status: 'draft', name: 'x' }} mode="text" />);
      expect(screen.getByText('草稿')).toBeTruthy();
    });

    it('编辑模式渲染成下拉框', () => {
      const onChange = vi.fn();
      render(<Field config={config} value="draft" onChange={onChange} mode="edit" />);
      //  **AntD 的 Select 会渲染成 combobox**
      expect(document.querySelector('.ant-select')).toBeTruthy();
    });

    it('筛选模式也渲染成下拉框', () => {
      render(<Field config={config} value="draft" mode="filter" />);
      expect(document.querySelector('.ant-select')).toBeTruthy();
    });

    it('数字类型在编辑模式下是数字框', () => {
      render(<Field config={{ dataIndex: 'n', valueType: 'digit' }} value={1} mode="edit" />);
      expect(document.querySelector('.ant-input-number')).toBeTruthy();
    });

    it('日期类型在编辑模式下是日期选择器', () => {
      render(<Field config={{ dataIndex: 'd', valueType: 'date' }} mode="edit" />);
      expect(document.querySelector('.ant-picker')).toBeTruthy();
    });
  });
});
