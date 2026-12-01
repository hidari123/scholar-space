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
import { Descriptions, Spin } from '../../antd';
import type { FieldConfig } from '../field';
import { Field } from '../field';
import { useSafeTranslate } from '../i18n-safe';
import { useViewportWidth } from '../mobile/breakpoint';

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
  const viewportWidth = useViewportWidth();
  const effectiveColumn = viewportWidth < 768 ? 1 : viewportWidth < 1200 ? 2 : column;

  //  ** 要显示的项 **。
  const items = React.useMemo(
    () =>
      columns
        .filter((item) => !item.hideInDescriptions)
        .map((item) => ({
          key: String(item.dataIndex ?? item.title ?? ''),
          label: item.title,
          children: <Field config={item} record={record} mode="text" />,
        })),
    [columns, record],
  );

  if (loading && record === undefined) {
    return (
      <div className={['ss-pro-descriptions', className ?? ''].filter(Boolean).join(' ')}>
        <Spin />
        <span className="ss-text-secondary" style={{ marginLeft: 8 }}>
          {t('common.state.loading')}
        </span>
      </div>
    );
  }

  return (
    <div className={['ss-pro-descriptions', className ?? ''].filter(Boolean).join(' ')}>
      {title ? <div className="ss-pro-descriptions-title">{title}</div> : null}
      <Descriptions
        column={effectiveColumn}
        layout={layout}
        size={size}
        bordered={bordered}
        items={items}
      >
        {render ? render(null as React.ReactNode, record as T) : null}
      </Descriptions>
    </div>
  );
}
