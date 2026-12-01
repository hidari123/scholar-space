/* *
 * T6 反馈层—— 通知 / 轻提示 / 进度条 / 确认框 / 说明块。
 *
 * **长任务用进度条，不要用 Toast**——
 *   Toast 会消失，用户不知道进度。
 *   生成 PPT 这种要几十秒的活，必须有常驻进度。
 */

'use client';

import type { ReactNode } from 'react';
import { Alert, Modal, Typography } from '../../antd';
import { useTranslate } from '../../i18n/provider';
import { useSafeTranslate } from '../i18n-safe';

export interface CalloutProps {
  /** 说明类型。*/
  tone?: 'info' | 'success' | 'warning' | 'error' | undefined;
  /** 标题。*/
  title: string;
  /** 内容。*/
  description?: ReactNode;
  /** 右上角操作。*/
  action?: ReactNode;
}

/* *
 * 说明块。
 *
 * **降级警告用它**—— 比如「内容超出版式容量，已自动缩小」。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么不能直接用 AntD 的 `Alert` 默认样式** ——
 * ======================================================================
 *
 * **实测根因**——**青色主题下 Callout「太暗太灰」**：
 * ```
 * bg:        rgb(175, 186, 186)   ← ⚠️ 灰绿
 * border:    rgb(130, 159, 161)
 * iconColor: rgb(40, 108, 122)     ← ⚠️ 暗青
 * tokenInfo: #286c7a               ← ⚠️ 去饱和的暗色
 * ```
 *
 * **⚠️ 根因**——**AntD 的 `colorInfoBg` 是从 `colorInfo` 算出来的**：
 * ```js
 * // @ant-design/antd/es/theme/util/genColorMapToken.js
 * colorInfoBg: infoColors[1],
 * ```
 * **⚠️ 而 6 套配色的 `colorInfo` ⚠️ 本来就是「去饱和的暗色」**，
 * ⚠️ **算出来的背景自然是灰的**。
 *
 * **⚠️⚠️ 为什么不动调色板的 `colorInfo`** ——
 *   ⚠️ **实测**：**调亮之后 ⚠️ WCAG AA 直接不达标**：
 *   ```
 *   teal   #286C7A → #2A93A6   对比度 4.67 → 3.61   ← ⚠️ 不合格
 *   amber  #B85B28 → #C56A12   对比度 4.63 → 3.86   ← ⚠️ 不合格
 *   sky    #4274BA → #3E7BE0   对比度 4.69 → 4.11   ← ⚠️ 不合格
 *   ```
 *   ⚠️ **`colorInfo` 会当「实底 + 白字」用**（⚠️ **调色板预览的色块**），
 *   ⚠️ **白字对比度必须 ≥ 4.5:1**。
 *   ⚠️ **✅ 所以：⚠️ `colorInfo` 保持不动，⚠️ `Callout` 改成「主色淡染」**。
 *
 * **⚠️ 为什么「主色淡染」才是对的** ——
 *   ⚠️ **`info` 类型的说明块 ⚠️ 语义上就是「中性提示」**，
 *   ⚠️ **本来就该跟着主题走，⚠️ 而不是跟着一个「固定的蓝」走**。
 *   ⚠️ **`error` / `warning` / `success` ⚠️ 必须保持语义色**（⚠️ **红就是红**）。
 */
export function Callout({ tone = 'info', title, description, action }: CalloutProps) {
  return (
    <Alert
      type={tone}
      // **⚠️ `data-tone`** —— ⚠️ **CSS 要按类型分别处理**。
      // **⚠️ AntD 的 `Alert` 没有这个属性，⚠️ 我们自己加**。
      className="ss-callout"
      data-tone={tone}
      showIcon
      message={title}
      description={description}
      action={action}
    />
  );
}

export interface ConfirmDialogProps {
  /** 是否打开。*/
  open: boolean;
  /** 标题。*/
  title: string;
  /** 内容——**危险操作要带对象名**。*/
  description?: string | undefined;
  /** 确认按钮文案。*/
  okText?: string | undefined;
  /** 取消按钮文案。*/
  cancelText?: string | undefined;
  /** 是不是危险操作（确认按钮变红）。*/
  danger?: boolean | undefined;
  /** 确认回调。*/
  onConfirm: () => void;
  /** 取消回调。*/
  onCancel: () => void;
}

/* *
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
  /** 是不是在进行中。*/
  active: boolean;
  /** 标题。*/
  title: string;
  /** 详情。*/
  description?: string | undefined;
  /** 进度（0-100）。*/
  percent?: number | undefined;
  /** 取消回调。*/
  onCancel?: (() => void) | undefined;
}

export function ProgressBanner({
  active,
  title,
  description,
  percent,
  onCancel,
}: ProgressBannerProps) {
  // 文案走 i18n—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  if (!active) return null;

  return (
    <div className="ss-progress-banner">
      <div className="ss-progress-banner-text">
        <span className="ss-progress-banner-title">{title}</span>
        {description ? <span className="ss-progress-banner-desc">{description}</span> : null}
      </div>

      {/* 进度条 */}
      {percent !== undefined ? (
        <div className="ss-progress-banner-bar">
          <div
            className="ss-progress-banner-fill"
            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
          />
        </div>
      ) : (
        <div className="ss-progress-banner-bar ss-progress-banner-indeterminate">
          <div className="ss-progress-banner-fill" />
        </div>
      )}

      {/* 取消—— 用 X 图标，不要一个挤在中间的「取消」按钮 */}
      {onCancel ? (
        <button
          type="button"
          className="ss-progress-banner-close"
          onClick={onCancel}
          aria-label={t('common.action.cancel')}
          title={t('common.action.cancel')}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M3.5 3.5 L10.5 10.5 M10.5 3.5 L3.5 10.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
