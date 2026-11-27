/**
 * T6 反馈层 —— 通知 / 轻提示 / 进度条 / 确认框 / 说明块。
 *
 * ⚠️ **长任务用进度条，不要用 Toast** ——
 *   Toast 会消失，用户不知道进度。
 *   生成 PPT 这种要几十秒的活，必须有常驻进度。
 */

'use client';

import type { ReactNode } from 'react';
import { Alert, Button, Flex, Modal, Progress, Space, Typography } from '../../antd';
import { useTranslate } from '../../i18n/provider';
import { space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';

export interface CalloutProps {
  /** 说明类型。 */
  tone?: 'info' | 'success' | 'warning' | 'error' | undefined;
  /** 标题。 */
  title: string;
  /** 内容。 */
  description?: ReactNode;
  /** 右上角操作。 */
  action?: ReactNode;
}

/**
 * 说明块。
 *
 * ⚠️ **降级警告用它** —— 比如「内容超出版式容量，已自动缩小」。
 */
export function Callout({ tone = 'info', title, description, action }: CalloutProps) {
  return <Alert type={tone} showIcon message={title} description={description} action={action} />;
}

export interface ConfirmDialogProps {
  /** 是否打开。 */
  open: boolean;
  /** 标题。 */
  title: string;
  /** 内容 —— ⚠️ **危险操作要带对象名**。 */
  description?: string | undefined;
  /** 确认按钮文案。 */
  okText?: string | undefined;
  /** 取消按钮文案。 */
  cancelText?: string | undefined;
  /** 是不是危险操作（确认按钮变红）。 */
  danger?: boolean | undefined;
  /** 确认回调。 */
  onConfirm: () => void;
  /** 取消回调。 */
  onCancel: () => void;
}

/**
 * 确认框。
 */
export function ConfirmDialog({
  open,
  title,
  description,
  okText,
  cancelText,
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const t = useTranslate();

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={onConfirm}
      okText={okText ?? t('common.action.confirm')}
      cancelText={cancelText ?? t('common.action.cancel')}
      {...(danger ? { okButtonProps: { danger: true } } : {})}
      title={title}
      destroyOnClose
    >
      {description ? <Typography.Text type="secondary">{description}</Typography.Text> : null}
    </Modal>
  );
}

export interface ProgressBannerProps {
  /** 是不是在进行中。 */
  active: boolean;
  /** 标题。 */
  title: string;
  /** 详情。 */
  description?: string | undefined;
  /** 进度（0-100）。 */
  percent?: number | undefined;
  /** 取消回调。 */
  onCancel?: (() => void) | undefined;
}

/**
 * 顶部进度条 —— 长任务用。
 *
 * ⚠️ **不遮挡内容** —— 顶栏下方通栏，不是浮层。
 */
export function ProgressBanner({
  active,
  title,
  description,
  percent,
  onCancel,
}: ProgressBannerProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  if (!active) return null;

  return (
    <div
      style={{
        padding: `${space.sm} ${space['2xl']}`,
        borderBottom: '1px solid var(--ant-color-border-secondary)',
      }}
    >
      <Flex align="center" justify="space-between" gap="middle">
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{title}</Typography.Text>
          {description ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {description}
            </Typography.Text>
          ) : null}
        </Space>
        {onCancel ? (
          <Button size="small" onClick={onCancel}>
            {t('common.action.cancel')}
          </Button>
        ) : null}
      </Flex>
      {percent !== undefined ? (
        <Progress percent={percent} showInfo={false} size="small" />
      ) : (
        <Progress percent={100} showInfo={false} size="small" status="active" />
      )}
    </div>
  );
}
