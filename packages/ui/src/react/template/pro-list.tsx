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
 *   · 空态 / 加载态
 *   · 每条数据的字段渲染（走 Field，valueType 逻辑只有一份）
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
 * ProList 的属性。
 */
export interface ProListProps<T = any> {
  /** 请求函数 —— **和 ProTable 一样的约定**。 */
  request?: ProTableRequest<T> | undefined;
  /** 字段描述 —— **决定每张卡片显示什么**。 */
  metas?: FieldConfig<T>[] | undefined;
  /** 行 key。 */
  rowKey?: string | ((record: T) => string) | undefined;
  /** 自定义渲染每一条。 */
  itemRender?: ((item: T, index: number) => React.ReactNode) | undefined;
  /** 每页条数。 */
  pageSize?: number | undefined;
  /** 布局 —— **`'card'` 是卡片**，**`'row'` 是横排**。 */
  layout?: 'card' | 'row' | undefined;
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
  pageSize = 10,
  layout = 'card',
  className,
}: ProListProps<T>) {
  const t = useSafeTranslate();

  const [data, setData] = React.useState<T[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [current, setCurrent] = React.useState(1);
  const [sort] = React.useState<ProTableSort>({});
  const [filter] = React.useState<ProTableFilter>({});

  const requestId = React.useRef(0);

  const doRequest = React.useCallback(
    async (resetPage: boolean) => {
      if (!request) return;

      const id = ++requestId.current;
      setLoading(true);

      const nextCurrent = resetPage ? 1 : current;

      try {
        const result = await request({ current: nextCurrent, pageSize } as never, sort, filter);
        if (id !== requestId.current) return;
        setData(result.data ?? []);
        setTotal(result.total ?? result.data?.length ?? 0);
      } catch {
        if (id !== requestId.current) return;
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

  if (loading && data.length === 0) {
    return (
      <div className={['ss-pro-list', className ?? ''].filter(Boolean).join(' ')}>
        <span className="ss-text-secondary">{t('common.state.loading')}</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={['ss-pro-list', className ?? ''].filter(Boolean).join(' ')}>
        <div className="ss-pro-list-empty">{t('common.state.empty')}</div>
      </div>
    );
  }

  return (
    <div
      className={['ss-pro-list', `ss-pro-list--${layout}`, className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {data.map((record, index) => (
        <div key={getKey(record, index)} className="ss-pro-list-item">
          {itemRender ? (
            itemRender(record, index)
          ) : (
            <>
              <div className="ss-pro-list-item-main">
                {metas?.map((meta) => (
                  <div key={String(meta.dataIndex)} className="ss-pro-list-item-field">
                    {meta.title ? (
                      <span className="ss-pro-list-item-label">{meta.title}</span>
                    ) : null}
                    <Field config={meta} record={record} mode="text" />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      {total > pageSize ? (
        <div className="ss-pro-list-pagination">
          <button
            type="button"
            className="ss-pro-list-page-btn"
            disabled={current <= 1}
            onClick={() => {
              setCurrent((prev) => Math.max(1, prev - 1));
              void doRequest(false);
            }}
          >
            上一页
          </button>
          <span className="ss-pro-list-page-info">
            {current} / {Math.ceil(total / pageSize)}
          </span>
          <button
            type="button"
            className="ss-pro-list-page-btn"
            disabled={current >= Math.ceil(total / pageSize)}
            onClick={() => {
              setCurrent((prev) => prev + 1);
              void doRequest(false);
            }}
          >
            下一页
          </button>
        </div>
      ) : null}
    </div>
  );
}
