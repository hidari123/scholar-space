/*
 * ProSkeleton —— 页面级骨架屏。
 *
 * ======================================================================
 * 它和 `Skeleton` 的区别
 * ======================================================================
 *
 * `Skeleton` 是「**一块**」——
 * **一个文本块、一个圆、一个方块**。
 *
 * `ProSkeleton` 是「**一整个页面**」——
 *
 * ```
 * <ProSkeleton page="list" />
 * ```
 *
 * **一次给出整个页面加载时的样子**：
 *   · 页头（标题 + 描述 + 操作）
 *   · 工具栏
 *   · 搜索条
 *   · 表格（**带行数**）
 *   · 分页
 *
 * ======================================================================
 * 为什么重要
 * ======================================================================
 *
 * **实测**：**列表页加载时整页是空的**，
 * **等 1 秒数据出来，布局整个跳一下**。
 *
 * **骨架屏的意义就是「提前占好位置」**——
 * **数据来了直接填进去，** **布局不跳**。
 */

'use client';

import type * as React from 'react';
import { Skeleton } from '../atomic';

/**
 * 骨架屏的页面类型。
 *
 * - **`list`** —— 列表页（**工具栏 + 搜索 + 表格**）。
 * - **`detail`** —— 详情页（**页头 + 描述列表**）。
 * - **`form`** —— 表单页（**页头 + 表单**）。
 * - **`result`** —— 结果页（**大图标 + 标题 + 描述**）。
 * - **`dashboard`** —— 仪表盘（**指标卡 + 图表**）。
 */
export type ProSkeletonPage = 'list' | 'detail' | 'form' | 'result' | 'dashboard';

/**
 * ProSkeleton 的属性。
 */
export interface ProSkeletonProps {
  /** 页面类型。 */
  page?: ProSkeletonPage | undefined;
  /** 表格的行数。 */
  rows?: number | undefined;
  /** 表格的列数。 */
  columns?: number | undefined;
  /** 有没有页头。 */
  header?: boolean | undefined;
  /** 有没有工具栏。 */
  toolbar?: boolean | undefined;
  /** 有没有搜索条。 */
  search?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * 表格骨架。
 *
 * @param columns 列数
 * @param rows 行数
 * @returns 渲染结果
 */
function TableSkeleton({ columns, rows }: { columns: number; rows: number }): React.ReactNode {
  return (
    <div className="ss-pro-skeleton-table">
      {/* 表头 */}
      <div className="ss-pro-skeleton-row ss-pro-skeleton-row--head">
        {Array.from({ length: columns }, (_, index) => (
          <div key={`head-${index}`} className="ss-pro-skeleton-cell">
            <Skeleton variant="text" width="60%" height={12} />
          </div>
        ))}
      </div>

      {/* 数据行 */}
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="ss-pro-skeleton-row">
          {Array.from({ length: columns }, (_, index) => (
            <div key={`cell-${rowIndex}-${index}`} className="ss-pro-skeleton-cell">
              <Skeleton variant="text" width={index === 0 ? '80%' : '55%'} height={14} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * ProSkeleton —— 页面级骨架屏。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProSkeleton({
  page = 'list',
  rows = 6,
  columns = 5,
  header = true,
  toolbar = true,
  search = true,
  className,
}: ProSkeletonProps) {
  //  ** 描述列表骨架 **。
  const detailBody = (
    <div className="ss-pro-skeleton-detail">
      {Array.from({ length: 4 }, (_, rowIndex) => (
        <div key={rowIndex} className="ss-pro-skeleton-detail-row">
          <div className="ss-pro-skeleton-detail-label">
            <Skeleton variant="text" width={72} height={12} />
          </div>
          <div className="ss-pro-skeleton-detail-value">
            <Skeleton variant="text" width="70%" height={14} />
          </div>
        </div>
      ))}
    </div>
  );

  //  ** 表单骨架 **。
  const formBody = (
    <div className="ss-pro-skeleton-form">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="ss-pro-skeleton-form-item">
          <div className="ss-pro-skeleton-form-label">
            <Skeleton variant="text" width={64} height={12} />
          </div>
          <div className="ss-pro-skeleton-form-control">
            <Skeleton variant="rect" height={32} />
          </div>
        </div>
      ))}
    </div>
  );

  //  ** 仪表盘骨架 **。
  const dashboardBody = (
    <>
      <div className="ss-pro-skeleton-stats">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="ss-pro-skeleton-stat">
            <Skeleton variant="text" width="50%" height={12} />
            <Skeleton variant="text" width="70%" height={26} />
          </div>
        ))}
      </div>
      <div className="ss-pro-skeleton-chart">
        <Skeleton variant="rect" height={220} />
      </div>
    </>
  );

  //  ** 结果页骨架 **。
  const resultBody = (
    <div className="ss-pro-skeleton-result">
      <Skeleton variant="circle" height={72} width={72} />
      <Skeleton variant="text" width={180} height={22} />
      <Skeleton variant="text" width={260} height={14} />
    </div>
  );

  const body = (): React.ReactNode => {
    switch (page) {
      case 'detail':
        return detailBody;
      case 'form':
        return formBody;
      case 'dashboard':
        return dashboardBody;
      case 'result':
        return resultBody;
      default:
        return (
          <>
            {toolbar ? (
              <div className="ss-pro-skeleton-toolbar">
                <Skeleton variant="text" width={140} height={18} />
                <Skeleton variant="rect" width={72} height={28} />
              </div>
            ) : null}

            {search ? (
              <div className="ss-pro-skeleton-search">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} variant="rect" height={32} />
                ))}
              </div>
            ) : null}

            <TableSkeleton columns={columns} rows={rows} />
          </>
        );
    }
  };

  return (
    <div className={['ss-pro-skeleton', className ?? ''].filter(Boolean).join(' ')}>
      {header ? (
        <div className="ss-pro-skeleton-header">
          <div className="ss-pro-skeleton-header-main">
            <Skeleton variant="text" width={200} height={24} />
            <Skeleton variant="text" width={320} height={14} />
          </div>
          <Skeleton variant="rect" width={88} height={32} />
        </div>
      ) : null}

      {body()}
    </div>
  );
}

/**
 * ListPageSkeleton —— 列表页骨架。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ListPageSkeleton(props: Omit<ProSkeletonProps, 'page'>): React.ReactNode {
  return <ProSkeleton page="list" {...props} />;
}

/**
 * DetailPageSkeleton —— 详情页骨架。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function DetailPageSkeleton(props: Omit<ProSkeletonProps, 'page'>): React.ReactNode {
  return <ProSkeleton page="detail" {...props} />;
}

/**
 * FormPageSkeleton —— 表单页骨架。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function FormPageSkeleton(props: Omit<ProSkeletonProps, 'page'>): React.ReactNode {
  return <ProSkeleton page="form" {...props} />;
}
