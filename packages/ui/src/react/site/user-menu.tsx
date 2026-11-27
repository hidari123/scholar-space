/**
 * ⭐ **顶栏用户区** —— 头像 + 下拉菜单。
 *
 * ⚠️ **⚠️ 为什么要重做** ——
 *   之前的 `SiteUserTrigger` 就是一个「灰色圆 + 文字」，
 *   ⚠️ **没有下拉菜单**（⚠️ **用户点不了「设置 / 退出登录」**），
 *   ⚠️ **而且头像配色很丑**（⚠️ **深色渐变 + 浅色字**）。
 *
 * ✅ **现在** ——
 * · ⭐ **下拉菜单** —— 登录 / 退出登录 / 设置 / 主题 / 语言
 * · ⭐ **头像重设计** —— ⚠️ **浅色渐变 + 深色字**（⚠️ **更清爽**）
 */

'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSafeTranslate } from '../i18n-safe';

export interface UserMenuItem {
  /** 菜单项 key。 */
  key: string;
  /** 文案（i18n key 或普通文案）。 */
  label: string;
  /** 图标。 */
  icon?: React.ReactNode | undefined;
  /** 是否危险项（红色）。 */
  danger?: boolean | undefined;
  /** 分组名 —— ⚠️ **同组的项之间不画分隔线**。 */
  group?: string | undefined;
  /** 点击回调。 */
  onClick?: (() => void) | undefined;
}

export interface SiteUserMenuProps {
  /** 用户名。 */
  name?: string | undefined;
  /** 副标题（邮箱/角色）。 */
  subtitle?: string | undefined;
  /** 头像图片 URL —— ⚠️ **不给就用首字母**。 */
  avatarUrl?: string | undefined;
  /** 在线状态。 */
  status?: 'online' | 'offline' | 'busy' | undefined;
  /** 菜单项。 */
  items?: UserMenuItem[] | undefined;
  /** 点击回调（点菜单外关闭时）。 */
  onClose?: (() => void) | undefined;
  className?: string | undefined;
}

/**
 * ① 用户菜单 —— **头像 + 下拉**。
 */
export function SiteUserMenu({
  name,
  subtitle,
  avatarUrl,
  status = 'online',
  items,
  onClose,
  className,
}: SiteUserMenuProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const displayName = name ?? t('ui.site.user.defaultName');
  const initial = displayName.slice(0, 1);

  // ⚠️ **点外面关闭**
  useEffect(() => {
    if (!open) return;

    const onDocClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
        onClose?.();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        onClose?.();
      }
    };

    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  return (
    <div ref={rootRef} className={`relative ${className ?? ''}`}>
      {/* 触发器 —— 头像 + 下拉箭头 */}
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={displayName}
        className="ss-user-trigger"
      >
        {/* 头像 —— 28px，只显示第一个字 */}
        <span className="ss-user-avatar" aria-hidden>
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            <span className="ss-user-initial">{initial}</span>
          )}

          {/* 状态点 */}
          {status ? (
            <span
              className="ss-user-status"
              style={{
                background:
                  status === 'online'
                    ? 'var(--macaron-success-text)'
                    : status === 'busy'
                      ? 'var(--macaron-warning-text)'
                      : 'var(--ant-color-text-tertiary)',
              }}
            />
          ) : null}
        </span>

        {/* 下拉箭头 —— 用 SVG，不要实心三角字符 */}
        <svg
          aria-hidden
          className="ss-user-chevron"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}
        >
          <path
            d="M3 4.5 6 7.5 9 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* ⚠️ **下拉菜单** */}
      <AnimatePresence>
        {open && items && items.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            role="menu"
            className="absolute right-0 top-[calc(100%+8px)] z-[1200] min-w-[200px]
                       rounded-card p-1.5 ss-surface-elevated ss-border-subtle
                       ss-shadow-float origin-top-right"
          >
            {/* ⚠️ **用户信息区** */}
            <div
              className="px-3 py-2 border-b"
              style={{ borderColor: 'var(--ant-color-border-secondary)' }}
            >
              <div className="text-body font-semibold truncate">{displayName}</div>
              {subtitle ? (
                <div className="text-caption ss-text-tertiary truncate">{subtitle}</div>
              ) : null}
            </div>

            {/* ⚠️ **菜单项** */}
            {items.map((item, index) => {
              // ⚠️ **分组切换时插分隔线**
              const showDivider = index > 0 && items[index - 1]?.group !== item.group;

              return (
                <div key={item.key}>
                  {showDivider ? (
                    <div
                      className="my-1 h-px"
                      style={{ background: 'var(--ant-color-border-secondary)' }}
                    />
                  ) : null}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      onClose?.();
                      item.onClick?.();
                    }}
                    className={[
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-control',
                      'text-body bg-transparent border-none cursor-pointer text-left',
                      'ss-interactive hover:bg-surface-hover',
                      item.danger ? 'text-error' : 'text-primary',
                    ].join(' ')}
                  >
                    {item.icon ? (
                      <span aria-hidden className="inline-flex shrink-0 opacity-80">
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="flex-1 truncate">{item.label}</span>
                  </button>
                </div>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
