/**
 **顶栏用户区**—— 头像 + 下拉菜单。
 *
 **为什么用 `DropdownMenu`**——
 **用户反馈：「下拉框样式也不对，用 DropdownMenu」**。
 **之前的版本自己手写了一个 `motion.div` 菜单**——
 **样式和站内其它下拉（`DropdownMenu`）不一致**，
 **圆角、阴影、hover、危险项全都要重写一遍**。
 **现在直接复用 `DropdownMenu`**——
 **全站的下拉就是一套样式**（**统一玻璃 + 统一动效**）。
 */

'use client';

import { DropdownMenu } from '../control/extra';
import { useSafeTranslate } from '../i18n-safe';

export interface UserMenuItem {
  /** 菜单项 key。*/
  key: string;
  /** 文案（i18n key 或普通文案）。*/
  label: string;
  /** 图标。*/
  icon?: React.ReactNode | undefined;
  /** 是否危险项（红色）。*/
  danger?: boolean | undefined;
  /** 分组名——**同组的项之间不画分隔线**。*/
  group?: string | undefined;
  /** 点击回调。*/
  onClick?: (() => void) | undefined;
}

export interface SiteUserMenuProps {
  /** 用户名。*/
  name?: string | undefined;
  /** 副标题（邮箱/角色）。*/
  subtitle?: string | undefined;
  /** 头像图片 URL——**不给就用首字母**。*/
  avatarUrl?: string | undefined;
  /** 在线状态。*/
  status?: 'online' | 'offline' | 'busy' | undefined;
  /** 菜单项。*/
  items?: UserMenuItem[] | undefined;
  /** 点击回调（点菜单外关闭时）。*/
  onClose?: (() => void) | undefined;
  className?: string | undefined;
}

/* *
 * ① 用户菜单——**头像 + 下拉**。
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
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const displayName = name ?? t('ui.site.user.defaultName');
  const initial = displayName.slice(0, 1);

  // **触发器**——**头像 + chevron**
  const trigger = (
    <button type="button" aria-label={displayName} className="ss-user-trigger">
      {/* 头像—— 28px，只显示第一个字 */}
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

      {/* 下拉箭头—— 用 SVG，不要实心三角字符 */}
      <svg
        aria-hidden
        className="ss-user-chevron"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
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
  );

  // **没有菜单项**——**就只渲染触发器**（**别渲染一个空的壳**）
  if (!items || items.length === 0) {
    return <span className={className}>{trigger}</span>;
  }

  return (
    <DropdownMenu
      className={className}
      width={200}
      items={items.map((item) => ({
        key: item.key,
        label: item.label,
        ...(item.icon ? { icon: item.icon } : {}),
        ...(item.danger ? { danger: true } : {}),
      }))}
      onSelect={(key) => {
        const item = items.find((candidate) => candidate.key === key);
        item?.onClick?.();
        onClose?.();
      }}
    >
      {/**触发器外面挂用户信息区**——
       **副标题（邮箱/角色）显示在名字下面**/}
      <span className="flex items-center gap-2">
        <span className="flex flex-col items-start leading-tight">
          <span className="text-caption font-semibold">{displayName}</span>
          {subtitle ? <span className="text-small ss-text-tertiary">{subtitle}</span> : null}
        </span>
        {trigger}
      </span>
    </DropdownMenu>
  );
}
