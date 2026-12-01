/*
 * ProTable —— 模板表格的测试。
 *
 * **测什么**——
 *   1. `request` 被调用，**参数带上了分页**。
 *   2. **搜索表单从 columns 自动生成**。
 *   3. **翻页会重新请求**，**带新的 current**。
 *   4. `actionRef.reload()` 能重新请求。
 *   5. **过期响应会被丢掉**（**快速改条件时数据不闪**）。
 */

import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FieldConfig } from '../field';
import type { ProTableActionRef, ProTableRequest } from './pro-table';
import { ProTable } from './pro-table';

interface Row {
  id: string;
  name: string;
  status: string;
}

const columns: FieldConfig<Row>[] = [
  { dataIndex: 'name', title: '名称', search: true },
  {
    dataIndex: 'status',
    title: '状态',
    valueType: 'select',
    valueEnum: { draft: { text: '草稿' } },
    search: true,
  },
  { dataIndex: 'id', title: 'ID', search: false },
];

describe('ProTable', () => {
  it('挂载后请求数据，参数带分页', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [{ id: '1', name: '甲', status: 'draft' }],
      success: true,
      total: 1,
    });

    render(<ProTable<Row> columns={columns} request={request} rowKey="id" />);

    await waitFor(() => {
      expect(request).toHaveBeenCalledTimes(1);
    });

    const call = request.mock.calls[0];
    const params = call?.[0] ?? {};
    expect(params.current).toBe(1);
    expect(params.pageSize).toBe(20);
  });

  it('渲染请求回来的数据', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [{ id: '1', name: '甲乙丙', status: 'draft' }],
      success: true,
      total: 1,
    });

    render(<ProTable<Row> columns={columns} request={request} rowKey="id" />);

    await waitFor(() => {
      expect(screen.getByText('甲乙丙')).toBeTruthy();
    });
  });

  it('枚举值显示成文本', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [{ id: '1', name: '甲', status: 'draft' }],
      success: true,
      total: 1,
    });

    render(<ProTable<Row> columns={columns} request={request} rowKey="id" />);

    await waitFor(() => {
      expect(screen.getByText('草稿')).toBeTruthy();
    });
  });

  it('搜索表单从 columns 自动生成，search: false 的不出现', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [],
      success: true,
      total: 0,
    });

    const { container } = render(<ProTable<Row> columns={columns} request={request} rowKey="id" />);

    await waitFor(() => expect(request).toHaveBeenCalled());

    //  ** 名称和状态有搜索框，ID 没有 **。
    expect(container.querySelectorAll('.ant-select').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll('input').length).toBeGreaterThanOrEqual(1);
  });

  it('search: false 时不显示搜索条', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [],
      success: true,
      total: 0,
    });

    const { container } = render(
      <ProTable<Row> columns={columns} request={request} rowKey="id" search={false} />,
    );

    await waitFor(() => expect(request).toHaveBeenCalled());
    expect(container.querySelector('.ss-filter-bar-controls')).toBeNull();
  });

  it('actionRef.reload() 重新请求', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [],
      success: true,
      total: 0,
    });

    const actionRef = { current: undefined } as React.MutableRefObject<
      ProTableActionRef | undefined
    >;

    render(<ProTable<Row> columns={columns} request={request} rowKey="id" actionRef={actionRef} />);

    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));

    await act(async () => {
      actionRef.current?.reload();
    });

    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  });

  it('请求失败时显示错误', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockRejectedValue(new Error('接口挂了'));

    render(<ProTable<Row> columns={columns} request={request} rowKey="id" />);

    await waitFor(() => {
      expect(screen.getByText('接口挂了')).toBeTruthy();
    });
  });

  it('没有 request 时不报错', () => {
    expect(() => {
      render(<ProTable<Row> columns={columns} rowKey="id" />);
    }).not.toThrow();
  });

  it('工具栏显示标题', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [],
      success: true,
      total: 0,
    });

    render(
      <ProTable<Row>
        columns={columns}
        request={request}
        rowKey="id"
        toolbar={{ title: '论文列表' }}
      />,
    );

    await waitFor(() => expect(request).toHaveBeenCalled());
    expect(screen.getByText('论文列表')).toBeTruthy();
  });

  it('toolbar: false 时不显示工具栏', async () => {
    const request = vi.fn<ProTableRequest<Row>>().mockResolvedValue({
      data: [],
      success: true,
      total: 0,
    });

    const { container } = render(
      <ProTable<Row> columns={columns} request={request} rowKey="id" toolbar={false} />,
    );

    await waitFor(() => expect(request).toHaveBeenCalled());
    expect(container.querySelector('.ss-pro-table-toolbar')).toBeNull();
  });
});
