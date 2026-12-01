/*
 * ProForm / ProDescriptions —— 模板层的测试。
 */

import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithI18n } from '../../test-utils';
import type { FieldConfig } from '../field';
import { ProDescriptions } from './pro-descriptions';
import type { ProFormActionRef } from './pro-form';
import { ProForm } from './pro-form';
import { ProFormGroup } from './pro-form-group';

interface Row {
  id: string;
  title: string;
  status: string;
  year: number;
}

const columns: FieldConfig<Row>[] = [
  { dataIndex: 'title', title: '标题', required: true },
  {
    dataIndex: 'status',
    title: '状态',
    valueType: 'select',
    valueEnum: { draft: { text: '草稿' }, done: { text: '完成' } },
  },
  { dataIndex: 'year', title: '年份', valueType: 'year' },
];

describe('ProForm', () => {
  it('渲染字段', () => {
    renderWithI18n(<ProForm columns={columns} />);
    expect(screen.getByText('标题')).toBeTruthy();
    expect(screen.getByText('状态')).toBeTruthy();
    expect(screen.getByText('年份')).toBeTruthy();
  });

  it('hideInForm 的字段不渲染', () => {
    renderWithI18n(
      <ProForm
        columns={[
          { dataIndex: 'x', title: '藏起来', hideInForm: true },
          { dataIndex: 'y', title: '显示' },
        ]}
      />,
    );
    expect(screen.queryByText('藏起来')).toBeNull();
    expect(screen.getByText('显示')).toBeTruthy();
  });

  it('有提交和重置按钮', () => {
    const { container } = renderWithI18n(<ProForm columns={columns} />);
    //  **AntD 会给「两个字的按钮」中间加空格 ** ——  **「提 交」**。
    //  ** 所以按按钮找，而不是按文本找 **。
    const buttons = [...container.querySelectorAll('button')];
    expect(buttons.length).toBe(2);
    expect(buttons[0]?.textContent?.replace(/\s/g, '')).toBe('提交');
    expect(buttons[1]?.textContent?.replace(/\s/g, '')).toBe('重置');
  });

  it('actions: false 时不显示按钮', () => {
    const { container } = renderWithI18n(<ProForm columns={columns} actions={false} />);
    expect(container.querySelectorAll('button').length).toBe(0);
  });

  it('提交时把值交给 onFinish', async () => {
    const onFinish = vi.fn();
    renderWithI18n(<ProForm columns={columns} onFinish={onFinish} />);

    const input = document.querySelector('input') as HTMLInputElement;
    await act(async () => {
      //  **React 的受控输入要模拟原生 setter **。
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )?.set;
      setter?.call(input, '测试标题');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      const form = document.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    await waitFor(() => {
      expect(onFinish).toHaveBeenCalled();
    });
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ title: '测试标题' });
  });

  it('request 回来后自动填值', async () => {
    const request = vi.fn().mockResolvedValue({
      data: { title: '回填的标题' },
      success: true,
    });

    renderWithI18n(<ProForm columns={columns} request={request} />);

    await waitFor(() => {
      expect(request).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect((document.querySelector('input') as HTMLInputElement).value).toBe('回填的标题');
    });
  });

  it('actionRef.submit() 能提交', async () => {
    const onFinish = vi.fn();
    const actionRef = { current: undefined } as React.MutableRefObject<
      ProFormActionRef | undefined
    >;

    renderWithI18n(<ProForm columns={columns} onFinish={onFinish} actionRef={actionRef} />);

    await waitFor(() => expect(actionRef.current).toBeTruthy());

    //  ** 标题是必填的 ** ——  ** 不填值提交会被校验拦下 **。
    const input = document.querySelector('input') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )?.set;
      setter?.call(input, '有标题才让提交');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      actionRef.current?.submit();
    });

    await waitFor(() => {
      expect(onFinish).toHaveBeenCalled();
    });
  });
});

describe('ProFormGroup', () => {
  it('渲染标题和说明', () => {
    renderWithI18n(
      <ProFormGroup title="高级选项" description="很少用到的">
        <span>内容</span>
      </ProFormGroup>,
    );
    expect(screen.getByText('高级选项')).toBeTruthy();
    expect(screen.getByText('很少用到的')).toBeTruthy();
    expect(screen.getByText('内容')).toBeTruthy();
  });

  it('可折叠时渲染折叠面板', () => {
    const { container } = renderWithI18n(
      <ProFormGroup title="可折叠" collapsible>
        <span>内容</span>
      </ProFormGroup>,
    );
    expect(container.querySelector('.ant-collapse')).toBeTruthy();
  });
});

describe('ProDescriptions', () => {
  it('渲染字段和值', () => {
    renderWithI18n(
      <ProDescriptions
        columns={columns}
        data={{ id: '1', title: '某个标题', status: 'draft', year: 2024 }}
      />,
    );
    expect(screen.getByText('标题')).toBeTruthy();
    expect(screen.getByText('某个标题')).toBeTruthy();
  });

  it('枚举值显示成文本', () => {
    renderWithI18n(
      <ProDescriptions
        columns={columns}
        data={{ id: '1', title: 'x', status: 'draft', year: 2024 }}
      />,
    );
    expect(screen.getByText('草稿')).toBeTruthy();
  });

  it('hideInDescriptions 的字段不渲染', () => {
    renderWithI18n(
      <ProDescriptions
        columns={[
          { dataIndex: 'a', title: '显示' },
          { dataIndex: 'b', title: '藏起来', hideInDescriptions: true },
        ]}
        data={{ a: '1', b: '2' }}
      />,
    );
    expect(screen.getByText('显示')).toBeTruthy();
    expect(screen.queryByText('藏起来')).toBeNull();
  });

  it('request 回来后显示数据', async () => {
    const request = vi.fn().mockResolvedValue({
      data: { id: '1', title: '请求来的标题', status: 'draft', year: 2024 },
      success: true,
    });

    renderWithI18n(<ProDescriptions columns={columns} request={request} />);

    await waitFor(() => {
      expect(screen.getByText('请求来的标题')).toBeTruthy();
    });
  });
});
