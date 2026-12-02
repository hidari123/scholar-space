/*
 * ProList —— 模板列表。
 *
 * ======================================================================
 * 它和 `EntityList` 的区别
 * ======================================================================
 *
 * `EntityList` 是「**给数据的列表**」——
 * **调用方自己拿数据、自己渲染**。
 *
 * `ProList` 是「**会自己干活的列表**」——
 *
 * ```
 * 调用方给一个 request 函数 + 一份 metas，
 * 剩下的它自己搞定：
 *   · 分页（和 ProTable 一样）
 *   · 排序
 *   · 空态 / 加载态 / 错误态
 *   · 每条数据的字段渲染（走 Field，valueType 逻辑只有一份）
 *   · 工具栏（toolbar）
 *   · 头部 / 底部
 * ```
 *
 * ======================================================================
 * 和 ProTable 的关系
 * ======================================================================
 *
 * **共用 `request` 的约定**——
 * **`(params, sort, filter) => { data, success, total }`**。
 *
 * **但渲染方式不同**——
 * **表格是「行」，列表是「卡片」**。
 */

'use client';

import * as React from 'react';
import { Button, Empty, Pagination, Skeleton, Space } from '../../antd';
import type { FieldConfig } from '../field';
import { Field } from '../field';
import { useSafeTranslate } from '../i18n-safe';
import type { ProTableFilter, ProTableRequest, ProTableSort } from './pro-table';

/**
 * 列表项的属性。
 */
export interface ProListItem {
  /** 唯一标识。 */
  id?: string | number | undefined;
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 描述。 */
  description?: React.ReactNode | undefined;
  /** 头像。 */
  avatar?: React.ReactNode | undefined;
  /** 额外信息。 */
  extra?: React.ReactNode | undefined;
  /** 标签。 */
  tags?: React.ReactNode[] | undefined;
  /** 原始数据 —— **`metas` 里的字段从这里取**。 */
  record?: Record<string, unknown> | undefined;
}

/**
 * 工具栏的配置。
 */
export interface ProListToolbarConfig {
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 操作按钮。 */
  actions?: React.ReactNode | undefined;
  /** 工具栏右侧。 */
  extra?: React.ReactNode | undefined;
  /** 是否显示刷新按钮。 */
  showRefresh?: boolean | undefined;
  /** 自定义渲染整个工具栏。 */
  render?: ((_dom: React.ReactNode, ctx: { reload: () => void }) => React.ReactNode) | undefined;
}

/**
 * ProList 的属性。
 */
export interface ProListProps<T = any> {
  /** 请求函数 —— **和 ProTable 一样的约定**。 */
  request?: ProTableRequest<T> | undefined;
  /** 字段描述 —— **决定每张卡片显示什么**。 */
  metas?: FieldConfig<T>[] | undefined;
  /** 行 key。 */
  rowKey?: string | ((record: T) => string) | undefined;
  /**
   *  ** 自定义渲染每一条 **。
   *
   *  ** ProComponents 的签名 **：
   *  ```ts
   *  itemRender?: (doms, { index, record }) => ReactNode
   *  ```
   *  **`doms` 是「按 `metas` 渲染好的默认内容」**，
   *  ** 调用方可以在它的基础上改 **。
   *
   *  ** 我们的旧签名是 `(item, index)` ** ——
   *  ** 兼容保留 **，** 但推荐用新的 **。
   */
  itemRender?:
    | ((item: T, index: number) => React.ReactNode)
    | ((doms: React.ReactNode, context: { index: number; record: T }) => React.ReactNode)
    | undefined;
  /**
   *  ** `itemRender` 是新签名还是旧签名 **。
   *
   *  ** 旧签名是 `(item, index)` —— ** 第一个参数是原始数据 **。
   *  ** 新签名是 `(doms, { index, record })` —— ** 第一个参数是渲染好的 DOM **。
   *
   *  ** 怎么区分 ** ——
   *  ** 看函数有几个参数 **：
   *  - ** 一个参数 ** —— ** 新签名 **。
   *  - ** 两个参数 ** —— ** 旧签名 **。
   *
   *  ** 这样老代码不用改 **。
   */
  itemRenderIsLegacy?: boolean | undefined;
  /** 每页条数。 */
  pageSize?: number | undefined;
  /** 布局 —— **`'card'` 是卡片**，**`'row'` 是横排**。 */
  layout?: 'card' | 'row' | undefined;
  /** 工具栏 —— **`false` 隐藏**。 */
  toolbar?: ProListToolbarConfig | false | undefined;
  /** 是否显示工具栏。 */
  showToolbar?: boolean | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 错误信息。 */
  error?: React.ReactNode | undefined;
  /** 空态。 */
  empty?: React.ReactNode | undefined;
  /**
   *  ** 分页配置 ** —— **`false` 关闭分页**。
   *
   *  ** ProComponents 用这个 **。
   */
  pagination?:
    | false
    | {
        pageSize?: number | undefined;
        showSizeChanger?: boolean | undefined;
        showTotal?: ((total: number) => React.ReactNode) | undefined;
      }
    | undefined;
  /** 分页变化回调。 */
  onPageChange?: ((page: number, pageSize: number) => void) | undefined;
  /** 列表项之间加分隔线。 */
  split?: boolean | undefined;
  /** 头部。 */
  header?: React.ReactNode | undefined;
  /** 底部。 */
  footer?: React.ReactNode | undefined;
  /** 幽灵模式。 */
  ghost?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * ProList —— 模板列表。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProList<T = any>({
  request,
  metas,
  rowKey = 'id',
  itemRender,
  itemRenderIsLegacy,
  pageSize: pageSizeProp = 10,
  layout = 'card',
  toolbar,
  showToolbar = true,
  loading: loadingProp,
  error: errorProp,
  empty,
  pagination: paginationProp,
  onPageChange,
  split = false,
  header,
  footer,
  ghost = false,
  className,
}: ProListProps<T>) {
  const t = useSafeTranslate();

  const [data, setData] = React.useState<T[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [current, setCurrent] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(pageSizeProp);
  const [sort] = React.useState<ProTableSort>({});
  const [filter] = React.useState<ProTableFilter>({});
  const [error, setError] = React.useState<string | null>(null);

  const requestId = React.useRef(0);

  const doRequest = React.useCallback(
    async (resetPage: boolean) => {
      if (!request) return;

      const id = ++requestId.current;
      setLoading(true);
      setError(null);

      const nextCurrent = resetPage ? 1 : current;

      try {
        const result = await request({ current: nextCurrent, pageSize } as never, sort, filter);
        if (id !== requestId.current) return;
        setData(result.data ?? []);
        setTotal(result.total ?? result.data?.length ?? 0);
        if (result.msg) setError(result.msg);
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err.message : String(err));
        setData([]);
        setTotal(0);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [request, current, pageSize, sort, filter],
  );

  React.useEffect(() => {
    void doRequest(true);
    //  eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //  ** 取行 key **。
  const getKey = (record: T, index: number): string => {
    if (typeof rowKey === 'function') return rowKey(record);
    return String((record as Record<string, unknown>)?.[rowKey] ?? index);
  };

  //  ** 工具栏 **。
  const withToolbar = toolbar !== false && showToolbar;

  //  ** 工具栏的内容 **。
  const toolbarNode = withToolbar ? (
    <div className="ss-pro-list-toolbar">
      <div className="ss-pro-list-toolbar-title">
        {typeof toolbar === 'object' ? toolbar.title : null}
      </div>
      <Space>
        {typeof toolbar === 'object' ? toolbar.actions : null}
        {typeof toolbar === 'object' ? toolbar.extra : null}
        {typeof toolbar === 'object' && toolbar.showRefresh !== false ? (
          <Button size="small" onClick={() => void doRequest(true)}>
            {t('common.action.refresh')}
          </Button>
        ) : null}
      </Space>
    </div>
  ) : null;

  //  ** 加载中 **。
  if ((loading || loadingProp) && data.length === 0) {
    return (
      <div className={['ss-pro-list', className ?? ''].filter(Boolean).join(' ')}>
        {toolbarNode}
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  //  ** 错误 **。
  if (errorProp ?? error) {
    return (
      <div className={['ss-pro-list', className ?? ''].filter(Boolean).join(' ')}>
        {toolbarNode}
        <div className="ss-pro-list-error" role="alert">
          {errorProp ?? error}
        </div>
      </div>
    );
  }

  //  ** 空态 **。
  if (data.length === 0) {
    return (
      <div className={['ss-pro-list', className ?? ''].filter(Boolean).join(' ')}>
        {toolbarNode}
        {header}
        <Empty description={empty ?? t('common.state.empty')} />
        {footer}
      </div>
    );
  }

  return (
    <div
      className={[
        'ss-pro-list',
        `ss-pro-list--${layout}`,
        split ? 'ss-pro-list--split' : '',
        ghost ? 'ss-pro-list--ghost' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {toolbarNode}
      {header}

      {data.map((record, index) => {
        //  ** 默认内容 ** ——  ** 按 `metas` 渲染 **。
        const dom = (
          <div className="ss-pro-list-item-main">
            {metas?.map((meta) => (
              <div key={String(meta.dataIndex)} className="ss-pro-list-item-field">
                {meta.title ? <span className="ss-pro-list-item-label">{meta.title}</span> : null}
                <Field config={meta} record={record} mode="text" />
              </div>
            ))}
          </div>
        );

        return (
          <div key={getKey(record, index)} className="ss-pro-list-item">
            {itemRender
              ? itemRenderIsLegacy
                ? (itemRender as (item: T, index: number) => React.ReactNode)(record, index)
                : (
                    itemRender as (
                      doms: React.ReactNode,
                      context: { index: number; record: T },
                    ) => React.ReactNode
                  )(dom, { index, record })
              : dom}
          </div>
        );
      })}

      {footer}

      {paginationProp !== false && total > pageSize ? (
        <div className="ss-pro-list-pagination">
          <Pagination
            current={current}
            pageSize={pageSize}
            total={total}
            showSizeChanger={
              typeof paginationProp === 'object' ? (paginationProp.showSizeChanger ?? true) : true
            }
            {...(typeof paginationProp === 'object' && paginationProp.showTotal
              ? { showTotal: paginationProp.showTotal }
              : {})}
            onChange={(page: number, size: number) => {
              setCurrent(page);
              if (size !== pageSize) setPageSize(size);
              onPageChange?.(page, size);
              void doRequest(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
