/* *
 * L6 移动端—— 底部弹层 / 底部导航 / 固定操作栏。
 *
 * **这是移动端的主力交互**——
 *   AntD 只有侧滑 `Drawer`，**移动端用户习惯的是底部弹层**。
 *
 * **交互逻辑借鉴 antd-mobile**（不是抄代码）——
 *   · 下拉关闭手势
 *   · 三段式下拉刷新状态
 *   · 滑动操作的横竖手势冲突处理
 */

'use client';

import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { Button as AntButton } from '../../antd';
import { duration } from '../../motion/config';
import { space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';
import { SAFE_AREA_BOTTOM_PADDING, useIsHydrated, useIsMobile } from './breakpoint';

export type { Breakpoint, BreakpointState } from './breakpoint';
/* *
 * **重新导出断点相关**——
 *   消费方应该从 `@scholarspace/ui` 拿，而不是从深路径 import。
 */
export {
  BREAKPOINTS,
  MOBILE_MAX_WIDTH,
  SAFE_AREA,
  SAFE_AREA_BOTTOM_PADDING,
  useBreakpoint,
  useIsHydrated,
  useIsMobile,
  useViewportWidth,
} from './breakpoint';

// ══════════════════════════════════════════════════════════
// ① 底部弹层
// ══════════════════════════════════════════════════════════

export interface BottomSheetProps {
  /** 是否打开。*/
  open: boolean;
  /** 关闭回调。*/
  onClose: () => void;
  /** 标题。*/
  title?: ReactNode | undefined;
  /** 内容。*/
  children?: ReactNode;
  /** 底部固定操作区。*/
  footer?: ReactNode | undefined;
  /** 高度（'auto' | 百分比 | px）。*/
  /**
   * 高度。
   *
   * **规范 §8.3 定义了 3 档**——**40% / 60% / 90%**。
   * **写死 px 会让不同设备表现不一致**，
   * **所以给「档位」而不是「像素」**。
   */
  height?: 'auto' | 'sm' | 'md' | 'lg' | number | string | undefined;
  /** 是否点遮罩关闭。*/
  maskClosable?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ① 底部弹层——**移动端主力浮层**。
 *
 * **下拉关闭手势**—— 用户往下拉就关闭，这是移动端的标准习惯。
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  height = 'auto',
  maskClosable = true,
  className,
}: BottomSheetProps) {
  const [dragY, setDragY] = React.useState(0);

  // **高度档位 → 实际高度**（**规范 §8.3：40% / 60% / 90%**）
  const HEIGHT_RATIO = { sm: '40%', md: '60%', lg: '90%' } as const;
  const resolvedHeight =
    height === 'auto'
      ? '85vh'
      : height === 'sm' || height === 'md' || height === 'lg'
        ? HEIGHT_RATIO[height]
        : height;
  const startY = React.useRef(0);
  const dragging = React.useRef(false);

  const handlePointerDown = (event: React.PointerEvent) => {
    dragging.current = true;
    startY.current = event.clientY;
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!dragging.current) return;
    const delta = event.clientY - startY.current;
    // **只允许往下拉**—— 往上拉不该关掉弹层
    setDragY(Math.max(0, delta));
  };

  const handlePointerUp = () => {
    dragging.current = false;
    // **拖过 80px 才关**—— 防止误触
    if (dragY > 80) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.fast / 1000 }}
          // **遮罩模糊**——**底下内容「失去焦点」**，
          // **弹层和背景就不会糊在一起**。
          className="ss-sheet-mask"
          style={{ zIndex: 1320 }}
          onClick={maskClosable ? onClose : undefined}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: dragY }}
            exit={{ y: '100%' }}
            // **拖拽中「跟手」**——**不有过渡**（**有过渡会「粘手」**），
            // **松手才用弹簧**。
            transition={
              dragY > 0 ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 36 }
            }
            role="dialog"
            aria-modal="true"
            {...(className ? { className } : {})}
            onClick={(event) => event.stopPropagation()}
            className="ss-sheet"
            style={{ maxHeight: resolvedHeight }}
          >
            {/**拖拽把手**—— 告诉用户这里可以拖 */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="ss-sheet-handle"
            >
              <span aria-hidden className="ss-sheet-handle-bar" />
            </div>

            {title ? <div className="ss-sheet-title">{title}</div> : null}

            <div className="ss-sheet-body">{children}</div>

            {footer ? <div className="ss-sheet-footer">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

// ══════════════════════════════════════════════════════════
// ② 底部导航
// ══════════════════════════════════════════════════════════

export interface BottomNavItem {
  /** 唯一 key。*/
  key: string;
  /** 显示文案。*/
  label: string;
  /** 图标。*/
  icon?: ReactNode | undefined;
  /** 是否是中间突出按钮。*/
  prominent?: boolean | undefined;
  /** 徽标。*/
  badge?: number | undefined;
}

export interface BottomNavProps {
  /** 导航项。*/
  items: BottomNavItem[];
  /** 当前选中。*/
  activeKey: string;
  /** 切换回调。*/
  onChange: (key: string) => void;
  className?: string | undefined;
}

/* *
 * ② 底部导航——**移动端主导航**。
 *
 * **中间可以放一个突出按钮**（比如「新建」）——
 *   这是移动端的高频操作，放在拇指最容易够到的地方。
 */
export function BottomNav({ items, activeKey, onChange, className }: BottomNavProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <nav
      {...(className ? { className } : {})}
      aria-label={t('ui.mobile.nav.label')}
      className={['ss-bottom-nav', className ?? ''].filter(Boolean).join(' ')}
      style={{ paddingBottom: SAFE_AREA_BOTTOM_PADDING }}
    >
      {items.map((item) => {
        const active = item.key === activeKey;

        return (
          <button
            key={item.key}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(item.key)}
            className="ss-bottom-nav-item"
          >
            {item.prominent ? (
              // **突出按钮**—— 圆形，浮在导航栏上方
              <span aria-hidden className="ss-bottom-nav-prominent">
                {item.icon}
              </span>
            ) : (
              <span className="ss-bottom-nav-icon">{item.icon}</span>
            )}

            <span className="ss-bottom-nav-label">{item.label}</span>

            {item.badge !== undefined ? (
              <span className="ss-bottom-nav-badge">{item.badge}</span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 固定操作栏
// ══════════════════════════════════════════════════════════

export interface StickyActionBarProps {
  children?: ReactNode;
  /** 左侧内容。*/
  left?: ReactNode | undefined;
  className?: string | undefined;
}

/* *
 * ③ 底部固定操作栏——**移动端提交按钮的归宿**。
 *
 * **避开安全区**—— iPhone 底部横条会挡住按钮。
 * **只在移动端出现**—— 桌面端用别的形态。
 */
export function StickyActionBar({ children, left, className }: StickyActionBarProps) {
  //  ** `useIsHydrated()` 兜底 ** ——
  //  ** 「整个条子出现 / 消失」是 DOM 结构的变化 **，
  //  ** 服务端不知道客户端宽度 **，** 不兜底会 hydration 不匹配 **。
  const hydrated = useIsHydrated();
  //  ** 一定要先无条件调用 hook **——
  //  ** `hydrated && useIsMobile()` 会短路，**不调 hook **→
  //  ** React 报 #310（渲染的 hook 数比上次多）**。
  const isMobile = useIsMobile();
  //  ** 再用 hydration 状态 gate 住结果 **。
  const mobile = hydrated && isMobile;

  if (!mobile) return null;

  return (
    <div
      {...(className ? { className } : {})}
      className={['ss-sticky-bar', className ?? ''].filter(Boolean).join(' ')}
      style={{ paddingBottom: SAFE_AREA_BOTTOM_PADDING }}
    >
      {left}
      <div style={{ display: 'flex', gap: space.sm, marginLeft: 'auto' }}>{children}</div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 安全区容器
// ══════════════════════════════════════════════════════════

export interface SafeAreaProps {
  children?: ReactNode;
  /** 哪几边需要安全区。*/
  edges?: ('top' | 'right' | 'bottom' | 'left')[] | undefined;
  className?: string | undefined;
}

/* *
 * ④ 安全区容器—— 刘海屏 / 底部横条。
 */
export function SafeArea({ children, edges = ['bottom'], className }: SafeAreaProps) {
  return (
    <div className={['ss-safe-area', className ?? ''].filter(Boolean).join(' ')}>
      {edges.map((edge) => (
        <div key={edge} data-edge={edge} className="ss-safe-area" />
      ))}
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 响应式对话框
// ══════════════════════════════════════════════════════════

export interface ResponsiveDialogProps {
  /** 是否打开。*/
  open: boolean;
  /** 关闭回调。*/
  onClose: () => void;
  /** 标题。*/
  title?: ReactNode | undefined;
  /** 内容。*/
  children?: ReactNode;
  /** 底部操作。*/
  footer?: ReactNode | undefined;
  /** 桌面端宽度。*/
  width?: number | undefined;
  className?: string | undefined;
}

/* *
 * ⑤ 响应式对话框——**桌面居中 / 移动底部全屏**。
 *
 * **这是「同一组件两种形态」的第一个例子**——
 *   业务代码不用判断断点，组件内部判断。
 */
export function ResponsiveDialog({
  open,
  onClose,
  title,
  children,
  footer,
  width = 520,
  className,
}: ResponsiveDialogProps) {
  //  ** `useIsHydrated()` 兜底 ** ——
  //  ** 「弹层 vs 对话框」是 DOM 结构的变化 **，
  //  ** 服务端不知道客户端宽度 **，** 不兜底会 hydration 不匹配 **。
  const hydrated = useIsHydrated();
  //  ** 一定要先无条件调用 hook **——
  //  ** `hydrated && useIsMobile()` 会短路，**不调 hook **→
  //  ** React 报 #310（渲染的 hook 数比上次多）**。
  const isMobile = useIsMobile();
  //  ** 再用 hydration 状态 gate 住结果 **。
  const mobile = hydrated && isMobile;

  if (mobile) {
    return (
      <BottomSheet open={open} onClose={onClose} title={title} footer={footer} height="90vh">
        {children}
      </BottomSheet>
    );
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.fast / 1000 }}
          className="ss-responsive-dialog"
          style={{ zIndex: 1300 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            role="dialog"
            aria-modal="true"
            {...(className ? { className } : {})}
            onClick={(event) => event.stopPropagation()}
            className="ss-responsive-dialog-panel"
            style={{ maxWidth: width, maxHeight: '85vh', overflow: 'auto' }}
          >
            {title ? (
              <div
                style={{
                  padding: `${space.lg}px ${space.lg}px ${space.md}px`,
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {title}
              </div>
            ) : null}

            <div style={{ padding: `0 ${space.lg}px ${space.lg}px` }}>{children}</div>

            {footer ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: space.sm,
                  padding: `${space.md}px ${space.lg}px ${space.lg}px`,
                  borderTop: '1px solid var(--ant-color-border-secondary)',
                }}
              >
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 筛选抽屉
// ══════════════════════════════════════════════════════════

export interface FilterSheetProps {
  /** 是否打开。*/
  open: boolean;
  /** 关闭回调。*/
  onClose: () => void;
  /** 筛选内容。*/
  children?: ReactNode;
  /** 应用回调。*/
  onApply?: (() => void) | undefined;
  /** 重置回调。*/
  onReset?: (() => void) | undefined;
  /** 底部按钮文案。*/
  applyText?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 筛选抽屉—— 移动端替代桌面工具栏。
 */
export function FilterSheet({
  open,
  onClose,
  children,
  onApply,
  onReset,
  applyText,
  className,
}: FilterSheetProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t('ui.mobile.filter.title')}
      height="80vh"
      {...(className ? { className } : {})}
      footer={
        /**
         * **用 AntD 的 `Button`** —— **不自己画按钮**。
         *
         * **为什么** ——
         * **自研按钮的圆角、边框、状态色全都要自己维护**，
         * **而且跟主题对不上**（**主色是 CSS 变量，主题一换就脱节**）。
         * **AntD 的 `Button` 自带全部状态**（**hover / active / disabled / loading**）。
         */
        <div className="ss-filter-sheet-actions">
          {onReset ? (
            <AntButton block onClick={onReset}>
              {t('ui.mobile.filter.reset')}
            </AntButton>
          ) : null}
          <AntButton
            block
            type="primary"
            onClick={() => {
              onApply?.();
              onClose();
            }}
          >
            {applyText ?? t('ui.mobile.filter.apply')}
          </AntButton>
        </div>
      }
    >
      {children}
    </BottomSheet>
  );
}
