/*
 * ProDescriptions —— 模板描述列表。
 *
 * ======================================================================
 * 它和 `Descriptions` 的区别
 * ======================================================================
 *
 * `Descriptions` 是「**AntD 原版**」——
 * **调用方自己写 `items`**（**每项都是 `{ label, children }`**）。
 *
 * `ProDescriptions` 是「**会认字段配置**」——
 *
 * ```
 * 调用方给一份 FieldConfig[]（**和 ProTable 同一份**），
 * 剩下的它自己搞定：
 *   · 用 Field 渲染每一项（**valueType 的逻辑只有一份**）
 *   · 请求数据并回填
 *   · 窄屏自动从 3 列降到 1 列
 *   · 支持复制按钮（**copyable**）
 *   · 支持自定义列 / 行 / 标签的渲染
 * ```
 *
 * ======================================================================
 * 为什么它是 ProTable 的配套
 * ======================================================================
 *
 * ```
 * const columns = [...];   //  一份配置
 *
 * <ProTable columns={columns} />        //  表格
 * <ProDescriptions columns={columns} /> //  详情
 * ```
 *
 * **同一份配置，** **两个地方用**。
 */

'use client';

import * as React from 'react';
import { Descriptions, Empty, Spin, Typography } from '../../antd';
import type { FieldConfig } from '../field';
import { Field } from '../field';
import { useSafeTranslate } from '../i18n-safe';
import { useIsHydrated, useViewportWidth } from '../mobile/breakpoint';

/**
 * 请求的返回结果。
 */
export interface ProDescriptionsRequestResult<T> {
  /** 数据。 */
  data?: T;
  /** 是否成功。 */
  success?: boolean;
  /** 错误信息。 */
  msg?: string;
}

/**
 * 请求函数 —— **和 ProTable 一样的约定**。
 */
export type ProDescriptionsRequest<T> = (
  params: Record<string, unknown>,
) => Promise<ProDescriptionsRequestResult<T>>;

/**
 * 自定义列渲染的上下文。
 */
export interface ProDescriptionsColumnRenderContext<T> {
  /** 当前记录。 */
  record: T;
  /** 当前列。 */
  column: FieldConfig<T>;
  /** 默认渲染出来的内容。 */
  dom: React.ReactNode;
  /** 当前值。 */
  value: unknown;
}

/**
 * 自定义行渲染的上下文。
 */
export interface ProDescriptionsRowRenderContext<T> {
  /** 当前记录。 */
  record: T;
  /** 这一行的所有项。 */
  dom: React.ReactNode;
  /** 当前行索引。 */
  index: number;
}

/**
 * ProDescriptions 的属性。
 */
export interface ProDescriptionsProps<T> {
  /** 列定义 —— **和 ProTable 共用**。 */
  columns: FieldConfig<T>[];
  /** 当前数据 —— **不传就用 `request` 拉**。 */
  data?: T | undefined;
  /** 请求函数。 */
  request?: ProDescriptionsRequest<T> | undefined;
  /** 请求参数。 */
  params?: Record<string, unknown> | undefined;
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 描述项的列数 —— **窄屏会自动降**。 */
  column?: number | undefined;
  /** 布局 —— **`horizontal` 是标签在上**，**`vertical` 是标签在左**。 */
  layout?: 'horizontal' | 'vertical' | undefined;
  /** 尺寸。 */
  size?: 'small' | 'middle' | 'large' | undefined;
  /** 是否有边框。 */
  bordered?: boolean | undefined;
  /** 自定义渲染。 */
  render?: ((_dom: React.ReactNode, record: T) => React.ReactNode) | undefined;
  /**
   *  ** 自定义每一列的渲染 **。
   *
   *  ** ProComponents 的 API **：
   *  ```ts
   *  columnRender?: (dom, entity) => ReactNode
   *  ```
   *  **`entity` 里带 `record` / `index` / `dataIndex`**。
   */
  columnRender?:
    | ((dom: React.ReactNode, context: ProDescriptionsColumnRenderContext<T>) => React.ReactNode)
    | undefined;
  /**
   *  ** 自定义每一行的渲染 **。
   *
   *  ** ProComponents 的 API **：
   *  ```ts
   *  rowRender?: (dom, entity) => ReactNode
   *  ```
   */
  rowRender?:
    | ((dom: React.ReactNode, context: ProDescriptionsRowRenderContext<T>) => React.ReactNode)
    | undefined;
  /**
   *  ** 自定义标签的渲染 **。
   *
   *  ** ProComponents 的 API **：
   *  ```ts
   *  labelRender?: (label, context) => ReactNode
   *  ```
   */
  labelRender?:
    | ((label: React.ReactNode, context: { record: T; column: FieldConfig<T> }) => React.ReactNode)
    | undefined;
  /**
   *  ** 复制按钮 **。
   *
   *  ** ProComponents 的 `copyable` 支持三种写法 **：
   *  - **`true`** —— ** 所有项都能复制 **。
   *  - **`{ text }`** —— ** 所有项复制 `text` **。
   *  - ** 字段级 ** —— ** 在 `FieldConfig` 上写 `copyable` **。
   *
   *  ** 字段级的优先 **。
   */
  copyable?: boolean | { text?: React.ReactNode | undefined } | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 空态。 */
  empty?: React.ReactNode | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * ProDescriptions —— 模板描述列表。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProDescriptions<T>({
  columns,
  data,
  request,
  params,
  title,
  column = 3,
  layout = 'horizontal',
  size = 'middle',
  bordered = true,
  render,
  columnRender,
  rowRender,
  labelRender,
  copyable,
  loading: loadingProp,
  empty,
  className,
}: ProDescriptionsProps<T>) {
  const t = useSafeTranslate();

  //  ** 请求来的数据 **。
  const [fetched, setFetched] = React.useState<T | undefined>(undefined);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!request || data !== undefined) return;

    let alive = true;
    setLoading(true);

    void request(params ?? {}).then((result) => {
      if (!alive) return;
      setFetched(result.data);
      setLoading(false);
    });

    return () => {
      alive = false;
    };
  }, [request, params, data]);

  //  ** 优先用外面传的 **。
  const record = data ?? fetched;

  //  ** 窄屏降列 ** ——
  //  ** 3 列在手机上每列只有 100 多像素**，** 读不了 **。
  //
  //  ** `useIsHydrated()` 兜底 ** ——
  //  ** 「几列」是 DOM 结构的变化 **，
  //  ** 服务端不知道客户端宽度 **，** 不兜底会 hydration 不匹配 **。
  const hydrated = useIsHydrated();
  const viewportWidth = useViewportWidth();
  const effectiveColumn = !hydrated
    ? column
    : viewportWidth < 768
      ? 1
      : viewportWidth < 1200
        ? 2
        : column;

  //  ** 要显示的项 **。
  const items = React.useMemo(() => {
    if (!record && empty !== undefined) return [];

    return columns
      .filter((item) => !item.hideInDescriptions)
      .map((item) => {
        const key = String(item.dataIndex ?? item.title ?? '');
        const dom = <Field config={item} record={record} mode="text" />;

        //  ** 标签 ** ——  ** 可以自定义 **。
        const rawLabel = item.title;
        const label = labelRender
          ? labelRender(rawLabel, { record: record as T, column: item })
          : rawLabel;

        //  ** 内容 ** ——  ** 可以自定义 **。
        const content = columnRender
          ? columnRender(dom, { record: record as T, column: item, dom, value: undefined })
          : dom;

        //  ** 复制 ** ——  ** 字段级优先 **。
        const fieldCopyable = (item as { copyable?: boolean | undefined }).copyable;
        const canCopy = fieldCopyable ?? (copyable !== undefined && copyable !== false);

        return {
          key,
          label,
          children: canCopy ? (
            <Typography.Text
              copyable={
                typeof copyable === 'object' && copyable.text !== undefined
                  ? { text: String(copyable.text) }
                  : true
              }
            >
              {content}
            </Typography.Text>
          ) : (
            content
          ),
        };
      });
  }, [columns, record, columnRender, rowRender, labelRender, copyable, empty]);

  //  ** 自定义行渲染 ** ——  ** 把整行包一层 **。
  const descriptionsNode = (
    <Descriptions
      column={effectiveColumn}
      layout={layout}
      size={size}
      bordered={bordered}
      items={items}
    >
      {render ? render(null as React.ReactNode, record as T) : null}
    </Descriptions>
  );

  const content = rowRender
    ? rowRender(descriptionsNode, { record: record as T, dom: descriptionsNode, index: 0 })
    : descriptionsNode;

  if ((loading || loadingProp) && record === undefined) {
    return (
      <div className={['ss-pro-descriptions', className ?? ''].filter(Boolean).join(' ')}>
        <Spin />
        <span className="ss-text-secondary" style={{ marginLeft: 8 }}>
          {t('common.state.loading')}
        </span>
      </div>
    );
  }

  //  ** 空态 **。
  if (record === undefined && empty !== undefined) {
    return (
      <div className={['ss-pro-descriptions', className ?? ''].filter(Boolean).join(' ')}>
        {title ? <div className="ss-pro-descriptions-title">{title}</div> : null}
        <Empty description={empty} />
      </div>
    );
  }

  return (
    <div className={['ss-pro-descriptions', className ?? ''].filter(Boolean).join(' ')}>
      {title ? <div className="ss-pro-descriptions-title">{title}</div> : null}
      {content}
    </div>
  );
}
