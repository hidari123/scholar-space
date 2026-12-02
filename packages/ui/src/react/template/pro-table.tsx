/*
 * ProTable —— 模板表格。
 *
 * ======================================================================
 * 它和 `DataTable` 的区别
 * ======================================================================
 *
 * `DataTable` 是「**给数据的表格**」——
 * **调用方自己拿数据、自己处理分页、自己处理搜索**。
 *
 * `ProTable` 是「**会自己干活的表格**」——
 *
 * ```
 * 调用方给一个 request 函数，剩下的它自己搞定：
 *   · 分页 —— 翻页时带 current/pageSize 重新请求
 *   · 搜索 —— 从 columns 自动生成搜索表单，改条件就重新请求
 *   · 排序 —— 点表头就带 sort 重新请求
 *   · 工具栏 —— 标题、刷新、列设置
 *   · 加载态 —— 首次骨架，刷新时保留旧数据（不闪）
 *   · 空态 —— 接我们的 EmptyState（144 张插画）
 * ```
 *
 * ======================================================================
 * request 的约定（和 ProComponents 完全一致）
 * ======================================================================
 *
 * ```ts
 * request?: (
 *   params: U & { pageSize?: number; current?: number; keyword?: string },
 *   sort: Record<string, SortOrder>,
 *   filter: Record<string, (string | number)[] | null>,
 * ) => Promise<{ data?: T[]; success?: boolean; total?: number }>;
 * ```
 */

'use client';

import * as React from 'react';
import type { SortOrder } from '../../antd';
import { Button, Dropdown, Space, type Table, Tooltip } from '../../antd';
import type { IllustrationScene } from '../../illustrations';
import { DataTable } from '../composite';
import type { FieldConfig } from '../field';
import { Field } from '../field';
import { useSafeTranslate } from '../i18n-safe';
import { FilterBar } from '../input';

/**
 * 请求的排序参数。
 */
export type ProTableSort = Record<string, SortOrder | undefined>;

/**
 * 请求的筛选参数。
 */
export type ProTableFilter = Record<string, (string | number)[] | null>;

/**
 * 请求的返回结果 —— **和 ProComponents 完全一致**。
 */
export interface ProTableRequestResult<T> {
  /** 数据。 */
  data?: T[];
  /** 是否成功。 */
  success?: boolean;
  /** 总条数。 */
  total?: number;
  /** 错误信息。 */
  msg?: string;
}

/**
 * 请求函数 —— **和 ProComponents 完全一致**。
 */
export type ProTableRequest<T, U = Record<string, unknown>> = (
  params: U & { pageSize?: number; current?: number; keyword?: string },
  sort: ProTableSort,
  filter: ProTableFilter,
) => Promise<ProTableRequestResult<T>>;

/**
 * 操作句柄 —— **和 ProComponents 的 `ActionType` 对齐**。
 */
export interface ProTableActionRef {
  /** 重新请求（**回到第一页**）。 */
  reload: (resetPageIndex?: boolean) => void;
  /** 重置搜索条件和分页。 */
  reset: () => void;
  /** 设置分页。 */
  setPageInfo: (page: { current?: number; pageSize?: number }) => void;
  /** 当前的筛选条件。 */
  getParams: () => Record<string, unknown>;
}

/**
 * 搜索表单的配置。
 */
export interface ProTableSearchConfig {
  /** 标签宽度。 */
  labelWidth?: number | undefined;
  /** 是否显示搜索表单。 */
  visible?: boolean | undefined;
  /** 搜索按钮的文案。 */
  searchText?: string | undefined;
  /** 重置按钮的文案。 */
  resetText?: string | undefined;
  /** 额外的参数 —— **会带进 request 的 params **。 */
  params?: Record<string, unknown> | undefined;
  /** 搜索表单的标题 —— **默认是「筛选条件」**。 */
  title?: React.ReactNode | undefined;
  /** 搜索表单是否可折叠。 */
  collapse?: boolean | undefined;
  /** 折叠时默认展开的字段数。 */
  defaultCollapsedCount?: number | undefined;
  /** 搜索按钮是否在展开时才显示。 */
  span?: number | undefined;
}

/**
 * 工具栏的配置。
 */
export interface ProTableToolbarConfig<T> {
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 操作按钮。 */
  actions?: React.ReactNode | undefined;
  /** 是否显示刷新按钮。 */
  showRefresh?: boolean | undefined;
  /** 是否显示列设置。 */
  showColumnSetting?: boolean | undefined;
  /** 列设置里默认隐藏的列。 */
  defaultHiddenColumns?: string[] | undefined;
  /** 工具栏右侧。 */
  extra?: React.ReactNode | undefined;
  /** 自定义渲染整个工具栏。 */
  render?:
    | ((_dom: React.ReactNode, ctx: { data: T[]; reload: () => void }) => React.ReactNode)
    | undefined;
}

/**
 * ProTable 的属性。
 */
export interface ProTableProps<T, U = Record<string, unknown>> {
  /** 列定义 —— **用 `FieldConfig`**，**表格 / 表单 / 详情共用**。 */
  columns: FieldConfig<T>[];
  /** 请求函数。 */
  request?: ProTableRequest<T, U> | undefined;
  /** 行 key。 */
  rowKey: string | ((record: T) => string);
  /** 额外的请求参数。 */
  params?: U | undefined;
  /** 搜索表单配置 —— **`false` 关闭搜索**。 */
  search?: ProTableSearchConfig | false | undefined;
  /** 工具栏配置 —— **`false` 隐藏工具栏**。 */
  toolbar?: ProTableToolbarConfig<T> | false | undefined;
  /** 操作句柄。 */
  actionRef?: React.MutableRefObject<ProTableActionRef | undefined> | undefined;
  /** 每页条数。 */
  pageSize?: number | undefined;
  /** 初始页码。 */
  defaultCurrent?: number | undefined;
  /** 紧凑模式。 */
  size?: 'small' | 'middle' | 'large' | undefined;
  /** 空态。 */
  empty?: { illustration?: IllustrationScene | undefined; title?: string | undefined } | undefined;
  /** 窄屏形态 —— **和 `DataTable` 一样**。 */
  responsive?: 'card' | 'none' | undefined;
  /** 行点击。 */
  onRow?: ((record: T) => React.HTMLAttributes<HTMLElement>) | undefined;
  /** 数据加载完成。 */
  onLoad?: ((data: T[]) => void) | undefined;
  /**
   *  ** 行选择 **。
   *
   *  ** ProComponents 直接透传 AntD 的 `rowSelection` **。
   */
  rowSelection?: React.ComponentProps<typeof Table<T>>['rowSelection'] | undefined;
  /**
   *  ** 展开行 **。
   *
   *  ** ProComponents 直接透传 AntD 的 `expandable` **。
   */
  expandable?: React.ComponentProps<typeof Table<T>>['expandable'] | undefined;
  /**
   *  ** 分页配置 **。
   *
   *  ** `false` 关闭分页 **。
   *  ** ProComponents 用这个而不是单独的 `pageSize` **。
   */
  pagination?: React.ComponentProps<typeof Table<T>>['pagination'] | false | undefined;
  /**
   *  ** 幽灵模式 ** —— ** 表格外面套一层卡片 **。
   *
   *  ** ProComponents 的 `ghost` 是「取消卡片区域的背景和 padding」**。
   */
  ghost?: boolean | undefined;
  /**
   *  ** 表格外面卡片的属性 ** —— **`false` 表示不套卡片**。
   */
  cardProps?: Record<string, unknown> | false | undefined;
  /** 表格上方的标题。 */
  headerTitle?: React.ReactNode | undefined;
  /** 表格下方的内容。 */
  footer?: React.ReactNode | undefined;
  /** 强制加载中。 */
  loading?: boolean | undefined;
  /** 顶部的提示条。 */
  alert?: React.ReactNode | undefined;
  /** 列变化回调。 */
  onColumnChange?: ((columns: FieldConfig<T>[]) => void) | undefined;
  /** 幽灵模式下是否隐藏卡片边框。 */
  options?: false | { [key: string]: unknown } | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * 把 `FieldConfig[]` 转成 AntD 的列定义。
 *
 * **为什么不在 `ProTable` 里直接写 JSX** ——
 * **列的渲染要走 `Field`**，**这样 `valueType` 的逻辑只有一份**。
 */
function toAntColumns<T>(
  columns: FieldConfig<T>[],
): React.ComponentProps<typeof Table<T>>['columns'] {
  return columns
    .filter((column) => !column.hideInTable)
    .map((column) => {
      const { title, dataIndex, width, fixed, align, sorter, render, fieldProps } = column;

      return {
        key: typeof dataIndex === 'string' ? dataIndex : String(dataIndex ?? title ?? ''),
        ...(title !== undefined ? { title } : {}),
        ...(typeof dataIndex === 'string' ? { dataIndex } : {}),
        ...(width !== undefined ? { width } : {}),
        ...(fixed !== undefined ? { fixed } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(sorter !== undefined ? { sorter } : {}),
        ...(fieldProps ?? {}),
        render: render
          ? (_dom: unknown, record: T, index: number) =>
              render(_dom as React.ReactNode, record, index)
          : (_dom: unknown, record: T) => <Field config={column} record={record} mode="text" />,
      };
    }) as React.ComponentProps<typeof Table<T>>['columns'];
}

/**
 * ProTable —— 模板表格。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProTable<T, U = Record<string, unknown>>({
  columns,
  request,
  rowKey,
  params,
  search,
  toolbar,
  actionRef,
  pageSize = 20,
  defaultCurrent = 1,
  size = 'middle',
  empty,
  responsive = 'card',
  onRow,
  onLoad,
  rowSelection,
  expandable,
  pagination: paginationProp,
  ghost = false,
  cardProps,
  headerTitle,
  footer,
  loading: loadingProp,
  alert,
  onColumnChange,
  options,
  className,
}: ProTableProps<T, U>) {
  const t = useSafeTranslate();

  //  ** 数据 **。
  const [data, setData] = React.useState<T[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [current, setCurrent] = React.useState(defaultCurrent);
  const [pageSizeState, setPageSizeState] = React.useState(pageSize);
  const [sort, setSort] = React.useState<ProTableSort>({});
  const [filter, setFilter] = React.useState<ProTableFilter>({});
  const [searchValues, setSearchValues] = React.useState<Record<string, unknown>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [columnKeys, setColumnKeys] = React.useState<string[]>(() =>
    columns.filter((c) => !c.hideInTable).map((c) => String(c.dataIndex ?? c.title ?? '')),
  );

  //  ** 请求序号 ** ——  ** 用来丢掉「过期」的响应 **。
  const requestId = React.useRef(0);

  //  ** 搜索配置 ** ——  ** `false` 表示关闭 **。
  /**
   *  搜索配置 —— **`false` 才是关闭**，**没传是「默认开」**。
   *
   *  ** 为什么不是「没传就是关」** ——
   *  ** ProComponents 的行为是「没传就显示搜索表单」**，
   *  ** 迁移过来的代码不用改**。
   */
  const searchConfig = search === false ? undefined : (search ?? {});

  /**
   *  发请求。
   *
   *  ** 为什么用序号 ** ——
   *  ** 用户快速改搜索条件时会有多个请求在飞 **，
   *  ** 后发先至的话数据会「闪」**。
   *  ** 序号大的才认 **。
   */
  const doRequest = React.useCallback(
    async (options?: { resetPage?: boolean }) => {
      if (!request) return;

      const id = ++requestId.current;
      setLoading(true);
      setError(null);

      const nextCurrent = options?.resetPage ? 1 : current;

      try {
        const result = await request(
          {
            ...(params ?? ({} as U)),
            ...(searchConfig?.params ?? {}),
            ...searchValues,
            current: nextCurrent,
            pageSize: pageSizeState,
          } as U & { pageSize?: number; current?: number },
          sort,
          filter,
        );

        //  ** 过期响应直接丢掉 **。
        if (id !== requestId.current) return;

        setData(result.data ?? []);
        setTotal(result.total ?? result.data?.length ?? 0);
        if (result.msg) setError(result.msg);
        onLoad?.(result.data ?? []);
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err.message : String(err));
        setData([]);
        setTotal(0);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    //  searchValues / sort / filter 是依赖，变了就要重发
    [
      request,
      params,
      searchConfig?.params,
      searchValues,
      current,
      pageSizeState,
      sort,
      filter,
      onLoad,
    ],
  );

  //  ** 首次加载 **。
  React.useEffect(() => {
    void doRequest();
    //  只在挂载时跑一次
    //  eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //  ** 操作句柄 **。
  React.useEffect(() => {
    if (!actionRef) return;
    actionRef.current = {
      reload: (resetPageIndex = true) => {
        if (resetPageIndex) setCurrent(1);
        void doRequest({ resetPage: resetPageIndex });
      },
      reset: () => {
        setSearchValues({});
        setCurrent(1);
        setSort({});
        setFilter({});
      },
      setPageInfo: (page) => {
        if (page.current !== undefined) setCurrent(page.current);
        if (page.pageSize !== undefined) setPageSizeState(page.pageSize);
      },
      getParams: () => searchValues,
    };
  }, [actionRef, doRequest, searchValues]);

  //  ** 搜索表单的字段 ** ——  ** 从 columns 里挑 **。
  const searchColumns = React.useMemo(
    () => columns.filter((column) => column.search !== false && !column.hideInForm),
    [columns],
  );

  //  ** 有搜索字段才显示搜索条 **。
  const showSearch = searchConfig !== undefined && searchColumns.length > 0;

  //  ** 工具栏 **。
  const showToolbar = toolbar !== false;

  //  ** 列设置里可切换的列 **。
  const toggleableColumns = React.useMemo(
    () => columns.filter((column) => !column.hideInTable),
    [columns],
  );

  //  ** 当前可见的列 **。
  const visibleColumns = React.useMemo(
    () =>
      columns.filter(
        (column) =>
          !column.hideInTable &&
          columnKeys.includes(String(column.dataIndex ?? column.title ?? '')),
      ),
    [columns, columnKeys],
  );

  //  ** 列变化回调 ** ——  ** ProComponents 的 `onColumnChange` **。
  React.useEffect(() => {
    onColumnChange?.(visibleColumns);
  }, [onColumnChange, visibleColumns]);

  //  ** 搜索条件变换 ** ——  ** 有的字段要把值转成后端要的参数 **。
  const applySearch = React.useCallback(
    (values: Record<string, unknown>) => {
      const transformed: Record<string, unknown> = {};
      for (const column of searchColumns) {
        const raw = values[column.dataIndex as string];
        if (typeof raw === 'undefined') continue;
        const transform = typeof column.search === 'object' ? column.search.transform : undefined;
        if (transform) {
          Object.assign(transformed, transform(raw));
        } else {
          transformed[column.dataIndex as string] = raw;
        }
      }
      setSearchValues(transformed);
      setCurrent(1);
    },
    [searchColumns],
  );

  /**
   *  ** 表格外面要不要套卡片 **。
   *
   *  ** ProComponents 的规则 **：
   *  - **`cardProps === false`** —— ** 不套卡片 **。
   *  - **`ghost === true`** —— ** 套卡片，但去掉背景和 padding **。
   *  - ** 其他 ** —— ** 套卡片 **。
   */
  const useCard = cardProps !== false && options !== false;

  return (
    <div
      className={[
        'ss-pro-table',
        useCard ? 'ss-pro-table--card' : 'ss-pro-table--plain',
        ghost ? 'ss-pro-table--ghost' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {showToolbar ? (
        <div className="ss-pro-table-toolbar">
          <div className="ss-pro-table-toolbar-title">
            {typeof toolbar === 'object' ? toolbar.title : null}
          </div>
          <Space>
            {typeof toolbar === 'object' ? toolbar.actions : null}
            {typeof toolbar === 'object' ? toolbar.extra : null}
            {typeof toolbar === 'object' && toolbar.showRefresh !== false ? (
              <Tooltip title={t('common.action.refresh')}>
                <Button size="small" onClick={() => void doRequest({ resetPage: true })}>
                  {t('common.action.refresh')}
                </Button>
              </Tooltip>
            ) : null}
            {typeof toolbar === 'object' &&
            toolbar.showColumnSetting !== false &&
            toggleableColumns.length > 1 ? (
              <Dropdown
                menu={{
                  items: toggleableColumns.map((column) => {
                    const key = String(column.dataIndex ?? column.title ?? '');
                    return {
                      key,
                      label: (
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="checkbox"
                            checked={columnKeys.includes(key)}
                            onChange={(event) => {
                              setColumnKeys((prev) =>
                                event.target.checked
                                  ? [...prev, key]
                                  : prev.filter((k) => k !== key),
                              );
                            }}
                          />
                          {typeof column.title === 'string' ? column.title : key}
                        </label>
                      ),
                    };
                  }),
                }}
              >
                <Button size="small">{t('common.action.columnSetting')}</Button>
              </Dropdown>
            ) : null}
          </Space>
        </div>
      ) : null}

      {showSearch ? (
        <FilterBar
          responsive="sheet"
          onApply={() => applySearch(searchValues)}
          onReset={() => {
            setSearchValues({});
            setCurrent(1);
          }}
        >
          {searchColumns.map((column) => (
            <Field
              key={String(column.dataIndex)}
              config={column}
              mode="filter"
              value={searchValues[column.dataIndex as string]}
              onChange={(value) => {
                setSearchValues((prev) => ({ ...prev, [column.dataIndex as string]: value }));
              }}
            />
          ))}
        </FilterBar>
      ) : null}

      {headerTitle !== undefined ? (
        <div className="ss-pro-table-header-title">{headerTitle}</div>
      ) : null}

      {alert !== undefined ? <div className="ss-pro-table-alert">{alert}</div> : null}

      {error ? (
        <div className="ss-pro-table-error" role="alert">
          {error}
        </div>
      ) : null}

      <DataTable<T>
        columns={toAntColumns(visibleColumns)}
        dataSource={data}
        rowKey={rowKey}
        loading={loadingProp ?? loading}
        size={size}
        responsive={responsive}
        empty={empty}
        {...(onRow ? { onRow } : {})}
        {...(rowSelection !== undefined ? { rowSelection } : {})}
        {...(expandable !== undefined ? { expandable } : {})}
        pagination={
          paginationProp === false
            ? false
            : {
                current,
                pageSize: pageSizeState,
                total,
                showSizeChanger: true,
                showTotal: (count) => `${count}`,
                onChange: (page: number, size: number) => {
                  setCurrent(page);
                  setPageSizeState(size);
                },
                ...(typeof paginationProp === 'object' ? paginationProp : {}),
              }
        }
      />

      {footer !== undefined ? <div className="ss-pro-table-footer">{footer}</div> : null}
    </div>
  );
}
