/**
 * T1 原语 —— 空态 / 加载 / 错误 / 三态容器。
 *
 * ⚠️ **为什么要有这一层** ——
 *   每个列表页面都要处理「加载中 / 出错了 / 空」三种状态。
 *   写三遍必然写错，漏一处就出现白屏 ——
 *   用户以为没数据，其实是请求失败了。
 *
 * ⚠️ **错误必须能被人看到** ——
 *   静默失败比报错更糟。
 */

'use client';

import type { ReactNode } from 'react';
import {
  Alert,
  Button,
  Empty,
  Flex,
  Progress,
  Skeleton,
  Space,
  Spin,
  Typography,
} from '../../antd';
import { useTranslate } from '../../i18n/provider';
import { StateMark } from '../atomic/state-marks';

export interface EmptyStateProps {
  /** 主文案。 */
  title?: string | undefined;
  /** 补充说明 —— 告诉用户下一步该干什么。 */
  description?: string | undefined;
  /** 行动按钮。 */
  action?: ReactNode;
  /** 图标。 */
  icon?: ReactNode;
}

/**
 * 空态。
 */
export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  const t = useTranslate();

  return (
    <Empty
      image={icon}
      description={
        <Space direction="vertical" size="small">
          <Typography.Text type="secondary">{title ?? t('common.empty.title')}</Typography.Text>
          {description ? <Typography.Text type="secondary">{description}</Typography.Text> : null}
        </Space>
      }
    >
      {action}
    </Empty>
  );
}

export interface LoadingStateProps {
  /** 骨架行数。 */
  rows?: number | undefined;
  /** 展示形态。 */
  variant?: 'skeleton' | 'spinner' | 'progress' | undefined;
  /** 进度（`progress` 形态用，0-100）。 */
  percent?: number | undefined;
  /** 提示文案。 */
  text?: string | undefined;
}

/**
 * 加载态。
 */
export function LoadingState({ rows = 4, variant = 'skeleton', percent, text }: LoadingStateProps) {
  const t = useTranslate();

  if (variant === 'spinner') {
    return (
      <Flex align="center" justify="center" style={{ padding: 32 }}>
        <Spin tip={text ?? t('common.state.loading')} />
      </Flex>
    );
  }

  if (variant === 'progress') {
    return (
      <Space direction="vertical" style={{ width: '100%' }}>
        <Typography.Text type="secondary">{text ?? t('common.state.loading')}</Typography.Text>
        <Progress percent={percent ?? 0} showInfo={percent !== undefined} />
      </Space>
    );
  }

  return <Skeleton active paragraph={{ rows }} />;
}

export interface ErrorStateProps {
  /** 错误对象。 */
  error: unknown;
  /** 重试。 */
  onRetry?: (() => void) | undefined;
  /** 覆盖文案（默认用错误里的信息）。 */
  title?: string | undefined;
}

export function ErrorState({ error, onRetry, title }: ErrorStateProps) {
  const t = useTranslate();

  // 不用 AntD 的 Result —— 它的 status="error" 是一大坨纯红，
  // 在页面上非常刺眼，而且跟我们手绘插画的调子完全不搭。
  // 用我们自己的 StateMark：柔和的圆底 + 手绘感的叉。
  return (
    <div className="ss-error-state">
      <StateMark status="error" size={52} />

      <div className="ss-error-state-text">
        <span className="ss-error-state-title">{title ?? t('common.state.error')}</span>
        <span className="ss-error-state-detail">
          {describeError(error, t('ui.status.error.unknown'))}
        </span>
      </div>

      {onRetry ? (
        <Button type="primary" onClick={onRetry}>
          {t('common.action.retry')}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * 把错误转成能给人看的文案。
 *
 * ⚠️ **别把原始异常直接扔给用户** ——
 *    但也别藏起来（「操作失败」等于没说）。
 *
 * ⚠️ **⚠️ 这是普通函数，不是组件** ——
 *    ⚠️ **不能在里面调 hook**（React 规则）。
 *    ✅ 所以「未知错误」的文案由调用方传进来。
 *
 * @param error 错误对象
 * @param fallback 兜底文案（调用方从 i18n 拿）
 * @returns 能给人看的文案
 */
export function describeError(error: unknown, fallback = 'Unknown error'): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;

  return fallback;
}

export interface AsyncBoundaryProps {
  /** 是不是正在加载。 */
  loading: boolean;
  /** 错误（`null` = 没错误）。 */
  error: unknown;
  /** 是不是空数据。 */
  empty: boolean;
  /** 重新拉取。 */
  onRetry?: (() => void) | undefined;
  /** 空态文案。 */
  emptyTitle?: string | undefined;
  /** 空态补充说明。 */
  emptyDescription?: string | undefined;
  /** 空态行动按钮。 */
  emptyAction?: ReactNode;
  /** 加载形态。 */
  variant?: 'skeleton' | 'spinner' | 'progress' | undefined;
  /** 骨架行数。 */
  rows?: number | undefined;
  /** 正常内容。 */
  children: ReactNode;
}

/**
 * 三态容器 —— 加载 / 错误 / 空。
 *
 * ⚠️ **错误优先于加载** ——
 *    请求失败后 `isPending` 会变成 false，
 *    但如果先判 loading，失败的瞬间会闪一下骨架。
 */
export function AsyncBoundary({
  loading,
  error,
  empty,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  variant = 'skeleton',
  rows = 4,
  children,
}: AsyncBoundaryProps) {
  if (error) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  if (loading) {
    return <LoadingState rows={rows} variant={variant} />;
  }

  if (empty) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return <>{children}</>;
}

/**
 * 行内错误 —— 用于「表格加载出来了，但某一块失败了」。
 */
export function InlineError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useTranslate();

  if (!error) return null;

  return (
    <Alert
      type="error"
      showIcon
      message={describeError(error)}
      action={
        onRetry ? (
          <Button size="small" onClick={onRetry}>
            {t('common.action.retry')}
          </Button>
        ) : null
      }
    />
  );
}
