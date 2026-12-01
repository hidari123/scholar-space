/*
 * GridContent —— 统一的栅格容器。
 *
 * ======================================================================
 * 它和 AntD 的 `Row` / `Col` 的区别
 * ======================================================================
 *
 * AntD 的 `Row` / `Col` 是 **24 栅格**，
 * **但响应式要自己写**（**`xs` / `sm` / `md` / `lg` / `xl` ** **五套断点**）。
 *
 * **`GridContent` 把这件事收进来** ——
 *
 * ```
 * <GridContent>
 *   <Row gutter={[16, 16]}>
 *     <Col span={8} xs={24} sm={12} md={8}>...</Col>
 *   </Row>
 * </GridContent>
 * ```
 *
 * **而且** —— **它继承了我们的宽度上限**：
 * ** 宽屏不会无限拉伸 **，** 和 `PageContainer` 一样 **。
 */

'use client';

import type * as React from 'react';
import { Col, Row } from '../../antd';

/**
 * 栅格的间距。
 */
export type GridGutter = number | [number, number] | undefined;

/**
 * GridContent 的属性。
 */
export interface GridContentProps {
  /** 子节点。 */
  children?: React.ReactNode | undefined;
  /** 宽度上限 —— **默认 `1600px`**（**和 `PageContainer` 一致**）。 */
  maxWidth?: number | string | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
  /** 额外的 style。 */
  style?: React.CSSProperties | undefined;
}

/**
 * GridContent —— 统一的栅格容器。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function GridContent({ children, maxWidth = 1600, className, style }: GridContentProps) {
  return (
    <div
      className={['ss-grid-content', className ?? ''].filter(Boolean).join(' ')}
      style={{ maxWidth, ...(style ?? {}) }}
    >
      {children}
    </div>
  );
}

/**
 * GridRow —— 一行。
 */
export interface GridRowProps {
  /** 子节点。 */
  children?: React.ReactNode | undefined;
  /** 间距。 */
  gutter?: GridGutter;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * GridRow —— 一行。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function GridRow({ children, gutter, className }: GridRowProps) {
  return (
    <Row
      {...(gutter !== undefined ? { gutter } : {})}
      className={['ss-grid-row', className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </Row>
  );
}

/**
 * GridCol —— 一列。
 */
export interface GridColProps {
  /** 子节点。 */
  children?: React.ReactNode | undefined;
  /** 占几列（**24 栅格**）。 */
  span?: number | undefined;
  /** 占几列（**偏移**）。 */
  offset?: number | undefined;
  /** 超窄屏（**< 576px**）占几列。 */
  xs?: number | undefined;
  /** 窄屏（**< 768px**）占几列。 */
  sm?: number | undefined;
  /** 中屏（**< 992px**）占几列。 */
  md?: number | undefined;
  /** 宽屏（**< 1200px**）占几列。 */
  lg?: number | undefined;
  /** 超宽屏占几列。 */
  xl?: number | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * GridCol —— 一列。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function GridCol({ children, span, offset, xs, sm, md, lg, xl, className }: GridColProps) {
  return (
    <Col
      {...(span !== undefined ? { span } : {})}
      {...(offset !== undefined ? { offset } : {})}
      {...(xs !== undefined ? { xs } : {})}
      {...(sm !== undefined ? { sm } : {})}
      {...(md !== undefined ? { md } : {})}
      {...(lg !== undefined ? { lg } : {})}
      {...(xl !== undefined ? { xl } : {})}
      className={['ss-grid-col', className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </Col>
  );
}
