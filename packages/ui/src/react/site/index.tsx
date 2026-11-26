/**
 * L5 站点层 —— 壳组件 + 命令面板。
 *
 * ⚠️ **配置驱动** ——
 *   传一份 `SiteConfig` 就得到标准布局，
 *   ⚠️ **不再让各站自己拼头部/侧栏/页脚**。
 */

import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { Flex } from '../../antd';
import { duration, easing } from '../../motion/config';
import { space } from '../../tokens';
import { Kbd } from '../atomic';
import { SearchInput } from '../control';
import { useSafeTranslate } from '../i18n-safe';
import type { SidebarGroup, SidebarNavItem, SiteConfig, SiteId } from './config';
import { SITE_REGISTRY } from './config';

/**
 * ⚠️ **重新导出配置类型** ——
 *   消费方应该从 `@scholarspace/ui` 拿，而不是从深路径 import。
 */
export type {
  HeaderNavItem,
  SidebarGroup,
  SidebarNavItem,
  SiteConfig,
  SiteFeatures,
  SiteFooterConfig,
  SiteId,
} from './config';
export { getSiteConfig, listSites, SITE_REGISTRY, SiteRegistry } from './config';

// ══════════════════════════════════════════════════════════
// ① 站点上下文
// ══════════════════════════════════════════════════════════

interface SiteContextValue {
  /** 当前站点配置。 */
  config: SiteConfig;
}

const SiteContext = React.createContext<SiteContextValue | null>(null);

export interface SiteProviderProps {
  /** 站点配置。 */
  config: SiteConfig;
  children?: ReactNode;
}

/**
 * ① 站点上下文。
 *
 * ⚠️ **组件能知道「我在哪个站」** ——
 *   比如命令面板要显示当前站的名字。
 */
export function SiteProvider({ config, children }: SiteProviderProps) {
  const value = React.useMemo(() => ({ config }), [config]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/**
 * 读当前站点配置。
 *
 * ⚠️ **没有 Provider 时返回主站配置** —— 组件在测试里不会崩。
 *
 * @returns 站点配置
 */
export function useSite(): SiteConfig {
  const context = React.useContext(SiteContext);
  return context?.config ?? SITE_REGISTRY.main;
}

// ══════════════════════════════════════════════════════════
// ② 品牌区
// ══════════════════════════════════════════════════════════

export interface SiteBrandProps {
  /** 站点配置。 */
  config?: SiteConfig | undefined;
  /** 覆盖品牌名。 */
  label?: string | undefined;
  /** 是否显示副标题。 */
  showTagline?: boolean | undefined;
  className?: string | undefined;
}

/**
 * ② 品牌区。
 *
 * ⚠️ **副标题用 CSS 截断** —— 窄屏不能换行把顶栏撑高。
 */
export function SiteBrand({ config, label, showTagline = false, className }: SiteBrandProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  // ⚠️ **label 可能是 i18n key** —— 统一走 resolveLabel
  const name = label ? resolveLabel(label, t) : resolveLabel(site.brandName, t);

  return (
    <span
      {...(className ? { className } : {})}
      style={{ display: 'inline-flex', alignItems: 'center', gap: space.sm, minWidth: 0 }}
    >
      {site.brandIcon}

      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span
          style={{
            fontSize: 16,
            fontWeight: 600,
            lineHeight: 1.2,
            color: 'var(--ant-color-text)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {name}
        </span>

        {showTagline && site.brandTagline ? (
          <span
            style={{
              fontSize: 11,
              color: 'var(--ant-color-text-tertiary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {/* ⚠️ **tagline 也可能是 key** */}
            {resolveLabel(site.brandTagline, t)}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/**
 * 解析标签 —— **i18n key 翻译 / 普通文案原样返回**。
 *
 * ⚠️ **为什么需要这个** ——
 *   `SiteConfig` 里的 `label` 两种都可能：
 *   · i18n key（内置配置用，比如 `'app.nav.dashboard'`）
 *   · 普通文案（业务包自定义，比如 `'我的论文'`）
 *
 * ⚠️ **判据** —— 已知命名空间的 key 才翻译，
 * ⚠️ **否则业务包传自己的文案会被误翻译**。
 *
 * @param label 标签（key 或普通文案）
 * @param t 翻译函数
 * @returns 解析后的文案
 */
export function resolveLabel(label: string, t: (key: string) => string): string {
  const knownPrefixes = ['app.', 'common.', 'ui.', 'theme.', 'i18n.', 'error.'];

  for (const prefix of knownPrefixes) {
    if (label.startsWith(prefix)) return t(label);
  }

  return label;
}

// ══════════════════════════════════════════════════════════
// ③ 顶栏
// ══════════════════════════════════════════════════════════

export interface SiteHeaderProps {
  /** 站点配置。 */
  config?: SiteConfig | undefined;
  /** 顶栏搜索（一般接 `features.search`）。 */
  search?: ReactNode | undefined;
  /** 右侧操作区。 */
  actions?: ReactNode | undefined;
  /** 用户区。 */
  user?: ReactNode | undefined;
  /** 移动端菜单按钮（窄屏时替换侧栏）。 */
  menuButton?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * ③ 顶栏 —— **标准结构**：品牌 / 导航 / 搜索 / 操作 / 用户。
 */
export function SiteHeader({
  config,
  search,
  actions,
  user,
  menuButton,
  className,
}: SiteHeaderProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const nav = site.headerNav ?? [];

  return (
    <header
      {...(className ? { className } : {})}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: space.lg,
        height: 56,
        padding: `0 ${space.lg}`,
        borderBottom: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-bg-container)',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      {menuButton ? <span>{menuButton}</span> : null}

      <SiteBrand config={site} />

      {nav.length > 0 ? (
        <nav
          aria-label={t('ui.site.nav.primary')}
          style={{ display: 'flex', alignItems: 'center', gap: space.lg, flexShrink: 0 }}
        >
          {nav.map((item) => {
            // ⚠️ **有 href 用 `<a>`，没有用 `<button>`** ——
            //   `<a>` 没有 href 时不是链接，语义上是错的。
            const content = (
              <>
                {item.icon}
                {resolveLabel(item.label, t)}
              </>
            );
            const style = {
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 14,
              color: 'var(--ant-color-text-secondary)',
              textDecoration: 'none',
              opacity: item.disabled ? 0.5 : 1,
              transition: `color ${duration.fast}ms ${easing.swift}`,
            };

            return item.href ? (
              <a
                key={item.key}
                href={item.href}
                aria-disabled={item.disabled}
                style={style}
                onMouseEnter={(event) => {
                  event.currentTarget.style.color = 'var(--ant-color-text)';
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.color = 'var(--ant-color-text-secondary)';
                }}
              >
                {content}
              </a>
            ) : (
              <button
                key={item.key}
                type="button"
                disabled={item.disabled}
                style={{
                  ...style,
                  border: 'none',
                  background: 'transparent',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                  font: 'inherit',
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.color = 'var(--ant-color-text)';
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.color = 'var(--ant-color-text-secondary)';
                }}
              >
                {content}
              </button>
            );
          })}
        </nav>
      ) : null}

      {search ? (
        <div style={{ flex: 1, minWidth: 0, maxWidth: 480 }}>{search}</div>
      ) : (
        <span style={{ flex: 1 }} />
      )}

      <Flex gap={space.sm} align="center" style={{ flexShrink: 0 }}>
        {actions}
        {user}
      </Flex>
    </header>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 侧栏
// ══════════════════════════════════════════════════════════

export interface SiteSidebarProps {
  /** 站点配置。 */
  config?: SiteConfig | undefined;
  /** 当前选中的 key。 */
  activeKey?: string | undefined;
  /** 点击条目。 */
  onSelect?: ((key: string) => void) | undefined;
  /** 折叠。 */
  collapsed?: boolean | undefined;
  /** 折叠状态变化。 */
  onCollapseChange?: ((collapsed: boolean) => void) | undefined;
  /** 底部内容。 */
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/** 侧栏宽度（展开）。 */
export const SIDEBAR_WIDTH = 200;

/** 侧栏宽度（折叠）。 */
export const SIDEBAR_COLLAPSED_WIDTH = 64;

/**
 * ⑤ 侧栏 —— 分组 + 当前项高亮。
 */
export function SiteSidebar({
  config,
  activeKey,
  onSelect,
  collapsed = false,
  onCollapseChange,
  footer,
  className,
}: SiteSidebarProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const groups = site.sidebar ?? [];

  return (
    <aside
      {...(className ? { className } : {})}
      aria-label={t('ui.site.nav.sidebar')}
      style={{
        width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
        flexShrink: 0,
        borderRight: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-bg-container)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
      }}
    >
      <nav style={{ flex: 1, padding: `${space.md} ${space.sm}` }}>
        {groups.map((group) => (
          <SidebarGroupBlock
            key={group.title ?? 'default'}
            group={group}
            activeKey={activeKey}
            collapsed={collapsed}
            onSelect={onSelect}
          />
        ))}
      </nav>

      {footer ? <div style={{ padding: space.sm }}>{footer}</div> : null}

      {/* ⚠️ **折叠按钮** ——
          之前 `collapsed` 只是个状态，没有任何东西能改它 ——
          ⚠️ **侧栏永远展开，折叠功能等于没有。** */}
      {onCollapseChange ? (
        <div
          style={{ padding: space.sm, borderTop: '1px solid var(--ant-color-border-secondary)' }}
        >
          <button
            type="button"
            aria-label={collapsed ? t('ui.site.sidebar.expand') : t('ui.site.sidebar.collapse')}
            onClick={() => onCollapseChange(!collapsed)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: space.sm,
              width: '100%',
              padding: `${space.sm} ${space.md}`,
              border: 'none',
              borderRadius: 6,
              background: 'transparent',
              color: 'var(--ant-color-text-tertiary)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            <span aria-hidden>{collapsed ? '»' : '«'}</span>
            {collapsed ? null : <span>{t('ui.site.sidebar.collapse')}</span>}
          </button>
        </div>
      ) : null}
    </aside>
  );
}

/**
 * 内部 —— 侧栏分组。
 */
function SidebarGroupBlock({
  group,
  activeKey,
  collapsed,
  onSelect,
}: {
  group: SidebarGroup;
  activeKey: string | undefined;
  collapsed: boolean;
  onSelect: ((key: string) => void) | undefined;
}) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <div style={{ marginBottom: space.md }}>
      {group.title && !collapsed ? (
        <div
          style={{
            padding: `${space.sm} ${space.md} ${space.xs}`,
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--ant-color-text-tertiary)',
            letterSpacing: 0.4,
          }}
        >
          {resolveLabel(group.title, t)}
        </div>
      ) : null}

      {group.items.map((item) => (
        <SidebarItemBlock
          key={item.key}
          item={item}
          active={item.key === activeKey}
          collapsed={collapsed}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

/**
 * 内部 —— 侧栏条目的样式。
 *
 * ⚠️ **拆成模块级函数** —— 放函数体会让 `SidebarItemBlock`
 *    的认知复杂度超限（Biome 上限 15）。
 */
function sidebarItemStyle(
  active: boolean,
  disabled: boolean | undefined,
  collapsed: boolean,
): React.CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    padding: `${space.sm} ${space.md}`,
    marginBottom: 2,
    borderRadius: 6,
    fontSize: 13,
    textDecoration: 'none',
    color: active ? 'var(--ant-color-primary)' : 'var(--ant-color-text-secondary)',
    background: active ? 'var(--ant-color-primary-bg)' : 'transparent',
    opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    justifyContent: collapsed ? 'center' : 'flex-start',
    transition: `background ${duration.fast}ms ${easing.swift}, color ${duration.fast}ms ${easing.swift}`,
  };
}

/**
 * 内部 —— 侧栏条目的悬停效果。
 *
 * @param event 鼠标事件
 * @param active 是否选中
 * @param disabled 是否禁用
 * @param entering 是否移入
 */
function handleSidebarHover(
  event: React.MouseEvent<HTMLElement>,
  active: boolean,
  disabled: boolean | undefined,
  entering: boolean,
): void {
  if (disabled) return;
  event.currentTarget.style.background = entering
    ? active
      ? 'var(--ant-color-primary-bg)'
      : 'var(--ant-color-fill-quaternary)'
    : active
      ? 'var(--ant-color-primary-bg)'
      : 'transparent';
}

/**
 * 内部 —— 侧栏条目。
 */
function SidebarItemBlock({
  item,
  active,
  collapsed,
  onSelect,
}: {
  item: SidebarNavItem;
  active: boolean;
  collapsed: boolean;
  onSelect: ((key: string) => void) | undefined;
}) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const style = sidebarItemStyle(active, item.disabled, collapsed);
  const onEnter = (event: React.MouseEvent<HTMLElement>) => {
    handleSidebarHover(event, active, item.disabled, true);
  };
  const onLeave = (event: React.MouseEvent<HTMLElement>) => {
    handleSidebarHover(event, active, item.disabled, false);
  };

  const content = (
    <>
      {item.icon}

      {collapsed ? null : <span style={{ flex: 1 }}>{resolveLabel(item.label, t)}</span>}

      {item.badge !== undefined ? (
        <span
          style={{
            padding: '0 space.xs',
            borderRadius: 999,
            background: 'var(--ant-color-fill-secondary)',
            color: 'var(--ant-color-text-tertiary)',
            fontSize: 11,
            lineHeight: '16px',
          }}
        >
          {item.badge}
        </span>
      ) : null}
    </>
  );

  // ⚠️ **有 href 用 `<a>`，没有用 `<button>`** ——
  //   `<a>` 没有 href 时不是链接，语义上是错的。
  return item.href ? (
    <a
      href={item.href}
      aria-current={active ? 'page' : undefined}
      aria-disabled={item.disabled}
      onClick={() => {
        if (item.disabled) return;
        // ⚠️ **条目自己的 onClick 优先** ——
        //   没有才退回 `onSelect(key)`（壳层的统一处理）。
        if (item.onClick) item.onClick();
        else onSelect?.(item.key);
      }}
      title={collapsed ? item.label : undefined}
      style={style}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      disabled={item.disabled}
      onClick={() => {
        if (item.disabled) return;
        // ⚠️ **条目自己的 onClick 优先** ——
        //   没有才退回 `onSelect(key)`（壳层的统一处理）。
        if (item.onClick) item.onClick();
        else onSelect?.(item.key);
      }}
      title={collapsed ? item.label : undefined}
      style={{
        ...style,
        width: '100%',
        border: 'none',
        background: active ? 'var(--ant-color-primary-bg)' : 'transparent',
        font: 'inherit',
        textAlign: 'left',
      }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {content}
    </button>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 页脚
// ══════════════════════════════════════════════════════════

export interface SiteFooterProps {
  /** 站点配置。 */
  config?: SiteConfig | undefined;
  className?: string | undefined;
}

/**
 * ⑥ 页脚 —— **标准格式**：左版权 / 中链接 / 右版本。
 */
export function SiteFooter({ config, className }: SiteFooterProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const footer = site.footer ?? {};
  const links = footer.links ?? [];

  return (
    <footer
      {...(className ? { className } : {})}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: space.lg,
        flexWrap: 'wrap',
        height: 48,
        padding: `0 ${space.lg}`,
        borderTop: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-bg-container)',
        fontSize: 12,
        color: 'var(--ant-color-text-tertiary)',
      }}
    >
      <span>{footer.copyright ?? ''}</span>

      {links.length > 0 ? (
        <nav aria-label={t('ui.site.nav.footer')} style={{ display: 'flex', gap: space.lg }}>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {resolveLabel(link.label, t)}
            </a>
          ))}
        </nav>
      ) : null}

      {footer.version ? <span>{footer.version}</span> : null}
      {footer.extra}
    </footer>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 站点切换器
// ══════════════════════════════════════════════════════════

export interface SiteSwitcherProps {
  /** 当前站点 ID。 */
  currentId: SiteId;
  /** 切换回调。 */
  onSwitch?: ((id: SiteId) => void) | undefined;
  className?: string | undefined;
}

/**
 * ⑦ 站点切换器。
 *
 * ⚠️ **主站顶部显示「你在哪个站」** ——
 *   6 个站独立域名，靠这个让用户知道自己在哪、能跳到别处。
 */
export function SiteSwitcher({ currentId, onSwitch, className }: SiteSwitcherProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [open, setOpen] = React.useState(false);
  const current = SITE_REGISTRY[currentId];

  return (
    <span {...(className ? { className } : {})} style={{ position: 'relative' }}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: space.sm,
          padding: `${space.xs} ${space.sm}`,
          border: '1px solid var(--ant-color-border-secondary)',
          borderRadius: 6,
          background: 'var(--ant-color-bg-container)',
          color: 'var(--ant-color-text)',
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        {/* ⚠️ **站名可能是 i18n key** */}
        {resolveLabel(current.brandName, t)}
        <span aria-hidden style={{ fontSize: 10, opacity: 0.6 }}>
          ▾
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              left: 0,
              zIndex: 1200,
              minWidth: 200,
              padding: 4,
              borderRadius: 8,
              border: '1px solid var(--ant-color-border-secondary)',
              background: 'var(--ant-color-bg-elevated)',
              boxShadow: 'var(--ant-box-shadow-secondary)',
            }}
          >
            {Object.values(SITE_REGISTRY)
              .filter((site) => site.id !== 'identity')
              .map((site) => (
                <button
                  key={site.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onSwitch?.(site.id);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: `${space.sm} ${space.sm}`,
                    border: 'none',
                    borderRadius: 6,
                    background:
                      site.id === currentId ? 'var(--ant-color-fill-quaternary)' : 'transparent',
                    color:
                      site.id === currentId ? 'var(--ant-color-primary)' : 'var(--ant-color-text)',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {resolveLabel(site.brandName, t)}
                  <span
                    style={{
                      display: 'block',
                      fontSize: 11,
                      color: 'var(--ant-color-text-tertiary)',
                    }}
                  >
                    {site.brandTagline}
                  </span>
                </button>
              ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

// ══════════════════════════════════════════════════════════
// ⑦ 命令面板
// ══════════════════════════════════════════════════════════

export interface CommandItem {
  /** 唯一 key。 */
  id: string;
  /** 显示文案。 */
  label: string;
  /** 分组。 */
  group?: string | undefined;
  /** 图标。 */
  icon?: ReactNode | undefined;
  /** 快捷键。 */
  shortcut?: string | undefined;
  /** 执行。 */
  run: () => void;
}

export interface CommandPaletteProps {
  /** 是否打开。 */
  open: boolean;
  /** 关闭回调。 */
  onClose: () => void;
  /** 命令项。 */
  items: CommandItem[];
  /** 占位文案。 */
  placeholder?: string | undefined;
  className?: string | undefined;
}

/**
 * ⑧ 命令面板 —— **⌘K**。
 *
 * ⚠️ **前沿产品的标配** —— 快速跳转 + 快速操作。
 * ⚠️ **快捷键监听** —— ⌘K（Mac）/ Ctrl+K（Win）打开。
 */
export function CommandPalette({
  open,
  onClose,
  items,
  placeholder,
  className,
}: CommandPaletteProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);

  const filtered = React.useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(keyword) ||
        (item.group?.toLowerCase().includes(keyword) ?? false),
    );
  }, [items, query]);

  // ⚠️ **快捷键监听** —— ⌘K / Ctrl+K
  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // ⚠️ **打开时重置状态**
  React.useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.fast / 1000 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1600,
            background: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '12vh',
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            {...(className ? { className } : {})}
            role="dialog"
            aria-modal="true"
            aria-label={t('ui.site.command.label')}
            onClick={(event) => event.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 560,
              borderRadius: 12,
              border: '1px solid var(--ant-color-border-secondary)',
              background: 'var(--ant-color-bg-elevated)',
              boxShadow: 'var(--ant-box-shadow-secondary)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: space.md }}>
              <SearchInput value={query} onChange={setQuery} placeholder={placeholder} autoFocus />
            </div>

            <div
              role="listbox"
              style={{
                maxHeight: 320,
                overflow: 'auto',
                borderTop: '1px solid var(--ant-color-border-secondary)',
              }}
            >
              {filtered.length === 0 ? (
                <div
                  style={{
                    padding: space['2xl'],
                    textAlign: 'center',
                    fontSize: 13,
                    color: 'var(--ant-color-text-tertiary)',
                  }}
                >
                  {t('ui.site.command.empty')}
                </div>
              ) : (
                filtered.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: space.sm,
                      width: '100%',
                      padding: `${space.sm} ${space.md}`,
                      border: 'none',
                      background:
                        index === activeIndex ? 'var(--ant-color-fill-quaternary)' : 'transparent',
                      color: 'var(--ant-color-text)',
                      fontSize: 13,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    {item.icon}
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.group ? (
                      <span style={{ fontSize: 11, color: 'var(--ant-color-text-tertiary)' }}>
                        {item.group}
                      </span>
                    ) : null}
                    {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

// ══════════════════════════════════════════════════════════
// ⑧ 站点壳
// ══════════════════════════════════════════════════════════

export interface SiteShellProps {
  /** 站点配置。 */
  config?: SiteConfig | undefined;
  /** 顶栏搜索。 */
  search?: ReactNode | undefined;
  /** 顶栏操作区。 */
  actions?: ReactNode | undefined;
  /** 用户区。 */
  user?: ReactNode | undefined;
  /** 侧栏当前项。 */
  activeNavKey?: string | undefined;
  /** 侧栏点击。 */
  onNavSelect?: ((key: string) => void) | undefined;
  /** 侧栏折叠。 */
  sidebarCollapsed?: boolean | undefined;
  /** 侧栏折叠状态变化。 */
  onSidebarCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  /** 是否显示页脚。 */
  showFooter?: boolean | undefined;
  /** 顶部横幅（公告等）。 */
  banner?: ReactNode | undefined;
  /** 主内容。 */
  children?: ReactNode;
  className?: string | undefined;
}

/**
 * ⑨ 站点壳 —— **配置驱动的整站布局**。
 *
 * ⚠️ **之前是纯插槽** —— 每个站都要自己想「放什么、什么顺序」，
 *    ⚠️ **结果 5 个站做出 5 种样子**。
 * ✅ **现在传一份配置就出标准布局。**
 */
export function SiteShell({
  config,
  search,
  actions,
  user,
  activeNavKey,
  onNavSelect,
  sidebarCollapsed = false,
  onSidebarCollapsedChange,
  showFooter = true,
  banner,
  children,
  className,
}: SiteShellProps) {
  const site = config ?? SITE_REGISTRY.main;
  const features = site.features ?? {};
  const hasSidebar = features.sidebar !== false && (site.sidebar?.length ?? 0) > 0;

  // ⚠️ **把可选 props 组装成对象** ——
  //   逐个条件展开会让认知复杂度超限（Biome 上限 15）。
  const headerProps = {
    ...(search ? { search } : {}),
    ...(actions ? { actions } : {}),
    ...(user ? { user } : {}),
  };

  const sidebarProps = {
    ...(activeNavKey ? { activeKey: activeNavKey } : {}),
    ...(onNavSelect ? { onSelect: onNavSelect } : {}),
    ...(onSidebarCollapsedChange ? { onCollapseChange: onSidebarCollapsedChange } : {}),
  };

  return (
    <SiteProvider config={site}>
      <div
        {...(className ? { className } : {})}
        style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}
      >
        {banner}

        <SiteHeader config={site} {...headerProps} />

        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {hasSidebar ? (
            <SiteSidebar config={site} collapsed={sidebarCollapsed} {...sidebarProps} />
          ) : null}

          <main style={{ flex: 1, minWidth: 0, padding: space.lg, overflow: 'auto' }}>
            {children}
          </main>
        </div>

        {showFooter ? <SiteFooter config={site} /> : null}
      </div>
    </SiteProvider>
  );
}
