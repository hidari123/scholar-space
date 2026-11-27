/**
 * T2 布局层 —— 页框 / 工作区 / 主从分栏。
 *
 * ⚠️ **详见 `docs/18-布局体系.md`** ——
 *    这里是那 14 类布局中最高频的几种实现。
 */

'use client';

import type { ReactNode } from 'react';
import { Card, Divider, Flex, Space, Typography } from '../../antd';

export interface PageFrameProps {
  /** 页面标题。 */
  title: string;
  /** 页面描述 —— 一句话说明这页能干什么。 */
  description?: string | undefined;
  /** 右上角操作区。 */
  actions?: ReactNode;
  /** 标题下的工具条（筛选区 / Tab / 批量操作）。 */
  toolbar?: ReactNode;
  /** 主内容。 */
  children: ReactNode;
}

/**
 * 页框 —— 每个页面统一的顶部结构。
 *
 * ⚠️ **标题与操作区必须同一行** ——
 *    否则每页的视觉重心会飘。
 */
export function PageFrame({ title, description, actions, toolbar, children }: PageFrameProps) {
  return (
    <Flex vertical gap="large" style={{ width: '100%' }}>
      <Flex justify="space-between" align="flex-start" gap="middle" wrap>
        <Space direction="vertical" size={0}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          {description ? <Typography.Text type="secondary">{description}</Typography.Text> : null}
        </Space>
        {actions ? <Flex gap="small">{actions}</Flex> : null}
      </Flex>

      {toolbar ? (
        <>
          <Divider style={{ margin: 0 }} />
          {toolbar}
        </>
      ) : null}

      {children}
    </Flex>
  );
}

export interface WorkspaceLayoutProps {
  /** 左栏（筛选 / 目录）。 */
  left?: ReactNode;
  /** 左栏宽度。 */
  leftWidth?: number | undefined;
  /** 中栏（列表）。 */
  children: ReactNode;
  /** 右栏（详情）。 */
  right?: ReactNode;
  /** 右栏宽度。 */
  rightWidth?: number | undefined;
  /** 间距。 */
  gap?: number | undefined;
}

/**
 * 三栏工作区 —— 列表 + 详情。
 *
 * ⚠️ **右栏关闭后中栏要「长大」** ——
 *    这是「不跳页」的关键。
 *    用 flex 而不是固定宽度，中间自然撑开。
 */
export function WorkspaceLayout({
  left,
  leftWidth = 240,
  children,
  right,
  rightWidth = 400,
  gap = 16,
}: WorkspaceLayoutProps) {
  return (
    <Flex gap={gap} align="stretch" style={{ width: '100%', minHeight: 0 }}>
      {left ? <div style={{ width: leftWidth, flexShrink: 0 }}>{left}</div> : null}

      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>

      {right ? <div style={{ width: rightWidth, flexShrink: 0 }}>{right}</div> : null}
    </Flex>
  );
}

export interface SplitLayoutProps {
  /** 主区。 */
  children: ReactNode;
  /** 从区。 */
  aside?: ReactNode;
  /** 从区宽度。 */
  asideWidth?: number | undefined;
  /** 从区在左侧吗。 */
  asidePosition?: 'left' | 'right' | undefined;
  /** 间距。 */
  gap?: number | undefined;
}

/**
 * 主从分栏。
 *
 * ⚠️ **和 `WorkspaceLayout` 的区别** ——
 *    这里没有「列表中栏」，从区是独立实体。
 */
export function SplitLayout({
  children,
  aside,
  asideWidth = 320,
  asidePosition = 'right',
  gap = 16,
}: SplitLayoutProps) {
  const asideNode = aside ? <div style={{ width: asideWidth, flexShrink: 0 }}>{aside}</div> : null;

  return (
    <Flex gap={gap} align="flex-start" style={{ width: '100%' }}>
      {asidePosition === 'left' ? asideNode : null}
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      {asidePosition === 'right' ? asideNode : null}
    </Flex>
  );
}

export interface SectionProps {
  /** 标题。 */
  title: string;
  /** 描述。 */
  description?: string | undefined;
  /** 右侧操作。 */
  actions?: ReactNode;
  /** 内容。 */
  children: ReactNode;
  /** 有边框吗。 */
  bordered?: boolean | undefined;
}

/**
 * 区块 —— 卡片 + 标题 + 操作区。
 */
export function Section({ title, description, actions, children, bordered = true }: SectionProps) {
  const content = (
    <Flex vertical gap="middle" style={{ width: '100%' }}>
      <Flex justify="space-between" align="flex-start" gap="middle">
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{title}</Typography.Text>
          {description ? <Typography.Text type="secondary">{description}</Typography.Text> : null}
        </Space>
        {actions ? <Flex gap="small">{actions}</Flex> : null}
      </Flex>
      {children}
    </Flex>
  );

  if (!bordered) return content;

  return (
    <Card size="small" styles={{ body: { padding: 16 } }}>
      {content}
    </Card>
  );
}

export interface DocumentFlowProps {
  /** 文档内容。 */
  children: ReactNode;
  /** 正文限宽。 */
  maxWidth?: number | undefined;
}

/**
 * 文档流 —— 读长文本用。
 *
 * ⚠️ **限宽 + 居中 + 大行高** ——
 *    长文本不限宽的话眼睛会累。
 */
export function DocumentFlow({ children, maxWidth = 720 }: DocumentFlowProps) {
  return <div style={{ maxWidth, margin: '0 auto', lineHeight: 1.8 }}>{children}</div>;
}
