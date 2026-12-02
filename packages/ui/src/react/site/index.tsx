/* *
 * L5 站点层—— 壳组件 + 命令面板。
 *
 * **配置驱动**——
 *   传一份 `SiteConfig` 就得到标准布局，
 * **不再让各站自己拼头部/侧栏/页脚**。
 */

'use client';

import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { duration } from '../../motion/config';
import { type ContentWidth, resolveContentWidth, space } from '../../tokens';
import { Kbd } from '../atomic';
import { SearchInput } from '../control';
import { useSafeTranslate } from '../i18n-safe';
import { useIsHydrated, useViewportWidth } from '../mobile/breakpoint';
import { Backdrop, type BackdropVariant } from './backdrop';
import type { HeaderNavItem, SidebarGroup, SidebarNavItem, SiteConfig, SiteId } from './config';
import { SITE_REGISTRY } from './config';
import { ResponsiveSidebar, SidebarDrawerProvider, SidebarToggle } from './responsive-sidebar';
import { getActiveMenuKey, getBreadcrumb, type RouteItem, renderBreadcrumb } from './routes';

export type { BackdropProps, BackdropVariant } from './backdrop';
export { Backdrop, getBackdropStyle, gridBackdropStyle } from './backdrop';
/* *
 * **重新导出配置类型**——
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
export type { BreadcrumbItem, MenuDataItem, RouteItem } from './routes';
export {
  getActiveMenuKey,
  getBreadcrumb,
  getMenuData,
  getMenuWithActive,
  getPageTitle,
  renderBreadcrumb,
} from './routes';
export type { SiteSearchProps } from './search';
export { SiteSearch } from './search';
export type { SiteUserMenuProps, UserMenuItem } from './user-menu';
export { SiteUserMenu } from './user-menu';

// ══════════════════════════════════════════════════════════
// ① 站点上下文
// ══════════════════════════════════════════════════════════

interface SiteContextValue {
  /** 当前站点配置。*/
  config: SiteConfig;
}

const SiteContext = React.createContext<SiteContextValue | null>(null);

export interface SiteProviderProps {
  /** 站点配置。*/
  config: SiteConfig;
  children?: ReactNode;
}

/* *
 * ① 站点上下文。
 *
 * **组件能知道「我在哪个站」**——
 *   比如命令面板要显示当前站的名字。
 */
export function SiteProvider({ config, children }: SiteProviderProps) {
  const value = React.useMemo(() => ({ config }), [config]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/* *
 * 读当前站点配置。
 *
 * **没有 Provider 时返回主站配置**—— 组件在测试里不会崩。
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
  /** 站点配置。*/
  config?: SiteConfig | undefined;
  /** 覆盖品牌名。*/
  label?: string | undefined;
  /** 是否显示副标题。*/
  showTagline?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ② 品牌区。
 *
 * **副标题用 CSS 截断**—— 窄屏不能换行把顶栏撑高。
 */
export function SiteBrand({ config, label, showTagline = false, className }: SiteBrandProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  // **label 可能是 i18n key**—— 统一走 resolveLabel
  const name = label ? resolveLabel(label, t) : resolveLabel(site.brandName, t);

  return (
    <span {...(className ? { className } : {})} className="ss-site-brand">
      {/**品牌标记**——
       **纯文字 logo 太单薄**——
       **给它一个「渐变方块 + 首字母」**，视觉上有个「锚点」。
       **`ss-brand-mark` = 渐变底 + 光晕 + 白色首字母**。*/}
      {site.brandIcon ?? (
        <span aria-hidden className="ss-brand-mark" style={{ fontSize: 14, lineHeight: 1 }}>
          {name.slice(0, 1)}
        </span>
      )}

      <span className="flex flex-col min-w-0">
        <span className="text-subtitle font-semibold leading-tight truncate">{name}</span>

        {showTagline && site.brandTagline ? (
          <span className="text-caption ss-text-tertiary truncate">
            {/**tagline 也可能是 key**/}
            {resolveLabel(site.brandTagline, t)}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/* *
 * 解析标签——**i18n key 翻译 / 普通文案原样返回**。
 *
 * **为什么需要这个**——
 *   `SiteConfig` 里的 `label` 两种都可能：
 *   · i18n key（内置配置用，比如 `'app.nav.dashboard'`）
 *   · 普通文案（业务包自定义，比如 `'我的论文'`）
 *
 * **判据**—— 已知命名空间的 key 才翻译，
 * **否则业务包传自己的文案会被误翻译**。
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
  /** 站点配置。*/
  config?: SiteConfig | undefined;
  /** 顶栏搜索（一般接 `features.search`）。*/
  search?: ReactNode | undefined;
  /** 右侧操作区。*/
  actions?: ReactNode | undefined;
  /** 用户区。*/
  user?: ReactNode | undefined;
  /** 移动端菜单按钮（窄屏时替换侧栏）。*/
  menuButton?: ReactNode | undefined;
  /**
   **当前激活的导航项 key**——**用来点亮指示条**。
   *
   **为什么必须有**——
   **实测踩过**：**原来的指示条是 `hover:opacity-100`**，
   **意思是「悬停才亮」**——**那根本不是「当前项指示」**。
   **现在靠 `activeKey` 让当前项「一直亮」**。
   */
  activeKey?: string | undefined;
  className?: string | undefined;
}

/* *
 * ③ 顶栏——**标准结构**：品牌 / 导航 / 搜索 / 操作 / 用户。
 */
export function SiteHeader({
  config,
  search,
  actions,
  user,
  menuButton,
  activeKey,
  className,
}: SiteHeaderProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const nav = site.headerNav ?? [];

  // **滚动阴影**——**滚动后顶栏才「压住」内容**
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = (): void => {
      setScrolled(window.scrollY > 4);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      {...(className ? { className } : {})}
      // **站点层的完整设计**——**见 `styles/site.css`**
      className="ss-site-header"
      data-scrolled={scrolled ? 'true' : 'false'}
    >
      {menuButton ? <span className="shrink-0">{menuButton}</span> : null}

      <SiteBrand config={site} />

      {nav.length > 0 ? (
        <nav aria-label={t('ui.site.nav.primary')} className="ss-site-nav">
          {nav.map((item) => (
            <HeaderNavItemBlock key={item.key} item={item} active={activeKey === item.key} />
          ))}
        </nav>
      ) : null}

      {search ? (
        <div className="flex-1 min-w-0 max-w-[480px]">{search}</div>
      ) : (
        <span className="flex-1" />
      )}

      <div className="ss-site-actions">
        {actions}
        {user}
      </div>
    </header>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 侧栏
// ══════════════════════════════════════════════════════════

/* *
 * 内部—— 顶栏的单个导航项。
 *
 * **为什么单独抽出来**——
 * **Biome 的 `noExcessiveCognitiveComplexity` 上限是 15**，
 * **`SiteHeader` 里内联渲染会到 18**。
 * **抽出来**——**Biome 只统计「当前函数体内」的分支**。
 *
 * **有 href 用 `<a>`，没有用 `<button>`**——
 *   `<a>` 没有 href 时不是链接，**语义上是错的**。
 */
function HeaderNavItemBlock({ item, active }: { item: HeaderNavItem; active: boolean }) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const content = (
    <>
      {item.icon}
      {resolveLabel(item.label, t)}
    </>
  );

  const cls = ['ss-site-nav-item', 'ss-interactive'];

  if (item.href) {
    return (
      <a
        href={item.href}
        aria-disabled={item.disabled}
        aria-current={active ? 'page' : undefined}
        className={cls.join(' ')}
        data-active={active ? 'true' : 'false'}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={item.disabled}
      aria-current={active ? 'page' : undefined}
      className={cls.join(' ')}
      data-active={active ? 'true' : 'false'}
    >
      {content}
    </button>
  );
}

export interface SiteSidebarProps {
  /** 站点配置。*/
  config?: SiteConfig | undefined;
  /** 当前选中的 key。*/
  activeKey?: string | undefined;
  /** 点击条目。*/
  onSelect?: ((key: string) => void) | undefined;
  /** 折叠。*/
  collapsed?: boolean | undefined;
  /** 折叠状态变化。*/
  onCollapseChange?: ((collapsed: boolean) => void) | undefined;
  /** 底部内容。*/
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/** 侧栏宽度（展开）。*/
export const SIDEBAR_WIDTH = 200;

/** 侧栏宽度（折叠）。*/
export const SIDEBAR_COLLAPSED_WIDTH = 64;

/* *
 * ⑤ 侧栏—— 分组 + 当前项高亮。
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
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const groups = site.sidebar ?? [];

  /**
   * **平板（< 992px）自动折叠成图标条**。
   *
   * **为什么这里要用 JS 而不是纯 CSS** ——
   * **折叠态不只是「变窄」**， **它还要「把文字换成图标/首字」**，
   * **那是 DOM 结构的改变，CSS 做不到**。
   *
   * **为什么阈值是 992px** ——
   * **768~991px 减去侧栏 200px**， **正文只剩 570px**，
   * **太挤了**。收到 64px 之后正文能多拿 136px。
   *
   * **为什么手机（< 768px）不算** ——
   * **手机上侧栏整个隐藏**， **走抽屉**， **不占宽度**。
   */
  /**
   *  ** 平板（< 992px）自动折叠成图标条 **。
   *
   *  ** `useIsHydrated()` 兜底是必须的 **
   *
   *  ** 服务端不知道客户端屏幕宽度 **：
   * ```
   * 服务端 getServerWidth() = 992 → 992 < 992 = false → 展开（完整文字）
   * 客户端 innerWidth = 600      → 600 < 992 = true  → 折叠（只留首字）
   * ```
   *
   *  ** 「折叠时只留首字」是 DOM 结构的变化 **，
   *  ** CSS 做不到 **（文字内容变了）。
   *
   *  ** 不兜底的话 hydration 会报 React #418 **。
   *
   *  ** 代价 **：** 首帧是展开版，hydration 后才折叠 **。
   *  ** 但比 hydration 报错强 **。
   */
  const hydrated = useIsHydrated();
  //  ** 一定要先无条件调用 hook **——
  //  ** `hydrated && useViewportWidth()` 会短路，**不调 hook **→
  //  ** React 报 #310（渲染的 hook 数比上次多）**。
  const viewportWidth = useViewportWidth();
  //  ** 再用 hydration 状态 gate 住结果 **。
  const isTablet = hydrated && viewportWidth < 992;
  const effectivelyCollapsed = collapsed || isTablet;

  return (
    <aside
      {...(className ? { className } : {})}
      aria-label={t('ui.site.nav.sidebar')}
      // **站点层的完整设计**——**见 `styles/site.css`**
      className="ss-site-sidebar"
      data-collapsed={effectivelyCollapsed ? 'true' : 'false'}
      style={{
        width: effectivelyCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
      }}
    >
      <nav className="ss-site-sidebar-nav">
        {groups.map((group) => (
          <SidebarGroupBlock
            key={group.title ?? 'default'}
            group={group}
            activeKey={activeKey}
            collapsed={effectivelyCollapsed}
            onSelect={onSelect}
          />
        ))}
      </nav>

      {footer ? <div className="ss-site-sidebar-footer">{footer}</div> : null}

      {/**折叠按钮**——
          之前 `collapsed` 只是个状态，没有任何东西能改它 ——
**侧栏永远展开，折叠功能等于没有。**/}
      {onCollapseChange ? (
        <div className="ss-site-sidebar-footer">
          <button
            type="button"
            aria-label={collapsed ? t('ui.site.sidebar.expand') : t('ui.site.sidebar.collapse')}
            onClick={() => onCollapseChange(!collapsed)}
            className="ss-site-collapse-btn"
          >
            <span aria-hidden>{collapsed ? '»' : '«'}</span>
            {collapsed ? null : <span>{t('ui.site.sidebar.collapse')}</span>}
          </button>
        </div>
      ) : null}
    </aside>
  );
}

/* *
 * 内部—— 侧栏分组。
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
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  return (
    <div>
      {group.title ? (
        <div className="ss-site-nav-group-title">
          {/**折叠时只留首字**——**不然会撑破 64px 的窄栏**/}
          {collapsed ? resolveLabel(group.title, t).slice(0, 1) : resolveLabel(group.title, t)}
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

/* *
 * 侧栏条目的类名。
 *
 * **为什么「选中态」不用类名表达**——
 * **设计规范在 `styles/site.css` 里**（**「左竖线 + 淡底 + 主色字」**），
 * **「竖线是连续指示器」**——**不能加圆角背景，否则竖线会「断开」**。
 * **选中态通过 `data-active="true"` 传给 CSS**。
 *
 * @param disabled 是否禁用
 * @returns 类名
 */
function sidebarItemClass(disabled: boolean | undefined): string {
  return ['ss-site-nav-item', disabled ? 'opacity-50' : ''].filter(Boolean).join(' ');
}

/* *
 * 内部—— 侧栏条目。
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
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  // **悬停交给 CSS**——**不用 JS 改 style**。
  const cls = sidebarItemClass(item.disabled);

  const label = resolveLabel(item.label, t);

  const content = (
    <>
      {item.icon}

      {/**
       * 折叠态（图标条）**——
       * **没有图标就退化成「首字」**。
       *
       * **为什么需要这个** ——
       * **实测**：**平板窄屏时侧栏收成 64px**，
       * **如果条目没有图标，** **这一条就变成一个空按钮**，
       * **用户完全看不出是什么**。
       *
       * **有图标就显示图标**， **没图标就显示首字**，
       * **再配 `title` 属性**， **鼠标悬停能看到全名**。
       */}
      {collapsed ? (
        item.icon ? null : (
          <span aria-hidden style={{ fontSize: 13, fontWeight: 600 }}>
            {label.slice(0, 1)}
          </span>
        )
      ) : (
        <span style={{ flex: 1 }}>{label}</span>
      )}

      {item.badge !== undefined ? (
        <span className="px-1.5 rounded-full text-caption leading-4 bg-surface-hover ss-text-tertiary">
          {item.badge}
        </span>
      ) : null}
    </>
  );

  // **有 href 用 `<a>`，没有用 `<button>`**——
  //   `<a>` 没有 href 时不是链接，语义上是错的。
  return item.href ? (
    <a
      href={item.href}
      aria-current={active ? 'page' : undefined}
      aria-disabled={item.disabled}
      onClick={() => {
        if (item.disabled) return;
        // **条目自己的 onClick 优先**——
        //   没有才退回 `onSelect(key)`（壳层的统一处理）。
        if (item.onClick) item.onClick();
        else onSelect?.(item.key);
      }}
      title={collapsed ? item.label : undefined}
      className={cls}
      data-active={active ? 'true' : 'false'}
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
        // **条目自己的 onClick 优先**——
        //   没有才退回 `onSelect(key)`（壳层的统一处理）。
        if (item.onClick) item.onClick();
        else onSelect?.(item.key);
      }}
      title={collapsed ? item.label : undefined}
      className={cls}
      data-active={active ? 'true' : 'false'}
    >
      {content}
    </button>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 页脚
// ══════════════════════════════════════════════════════════

export interface SiteFooterProps {
  /** 站点配置。*/
  config?: SiteConfig | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 页脚——**完整设计**：品牌区 / 链接分栏 / 版权行。
 *
 * **为什么从「一行」改成「分栏 + 版权行」**——
 * **用户反馈：「导航层 · 站点头/侧/脚，这个需要完整设计，
 *    每个一行，进行完整设计，不要 demo，要统一认真的设计出来」**。
 * **原来的页脚只有一行**（**版权 + 链接 + 版本挤在一行**），
 * **看着像「附注」，不像「页脚」**。
 *
 * **新的结构**——
 *    ```
 *   ┌─────────────────────────────────────────┐
 *   │ 品牌+简介      快速链接      资源        │  ← 三栏
 *   ├─────────────────────────────────────────┤
 *   │ © 2026 ScholarSpace          v1.0.0     │  ← 版权行
 *   └─────────────────────────────────────────┘
 *   ```
 */
export function SiteFooter({ config, className }: SiteFooterProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const site = config ?? SITE_REGISTRY.main;
  const footer = site.footer ?? {};
  const links = footer.links ?? [];

  return (
    <footer {...(className ? { className } : {})} className="ss-site-footer">
      {/**上半部分**——**品牌 + 链接**/}
      <div className="ss-site-footer-grid">
        {/**品牌区**/}
        <div>
          <SiteBrand config={site} />
          {site.brandTagline ? (
            <p className="text-small ss-text-tertiary mt-3 max-w-[280px] leading-relaxed">
              {resolveLabel(site.brandTagline, t)}
            </p>
          ) : null}
        </div>

        {/**链接**——**分组的话会更好，但配置里是平铺的**/}
        {links.length > 0 ? (
          <div>
            <div className="ss-site-footer-title">{t('ui.site.nav.footer')}</div>
            <nav aria-label={t('ui.site.nav.footer')} className="flex flex-col items-start gap-0.5">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="ss-site-footer-link"
                >
                  {resolveLabel(link.label, t)}
                </a>
              ))}
            </nav>
          </div>
        ) : null}

        {/**额外内容**——**配置方自己塞的**/}
        {footer.extra ? <div>{footer.extra}</div> : null}
      </div>

      {/**下半部分**——**版权行**/}
      <div className="ss-site-footer-bottom">
        <span>{footer.copyright ?? ''}</span>
        {footer.version ? <span>{footer.version}</span> : null}
      </div>
    </footer>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 站点切换器
// ══════════════════════════════════════════════════════════

export interface SiteSwitcherProps {
  /** 当前站点 ID。*/
  currentId: SiteId;
  /** 切换回调。*/
  onSwitch?: ((id: SiteId) => void) | undefined;
  className?: string | undefined;
}

/* *
 * ⑦ 站点切换器。
 *
 * **主站顶部显示「你在哪个站」**——
 *   6 个站独立域名，靠这个让用户知道自己在哪、能跳到别处。
 */
export function SiteSwitcher({ currentId, onSwitch, className }: SiteSwitcherProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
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
          padding: `${space.xs}px ${space.sm}px`,
          border: '1px solid var(--ant-color-border-secondary)',
          borderRadius: 6,
          background: 'var(--ant-color-bg-container)',
          color: 'var(--ant-color-text)',
          fontSize: 13,
          cursor: 'pointer',
        }}
      >
        {/**站名可能是 i18n key**/}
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
                    padding: `${space.sm}px ${space.sm}px`,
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
  /** 唯一 key。*/
  id: string;
  /** 显示文案。*/
  label: string;
  /** 分组。*/
  group?: string | undefined;
  /** 图标。*/
  icon?: ReactNode | undefined;
  /** 快捷键。*/
  shortcut?: string | undefined;
  /** 执行。*/
  run: () => void;
}

export interface CommandPaletteProps {
  /** 是否打开。*/
  open: boolean;
  /** 关闭回调。*/
  onClose: () => void;
  /** 命令项。*/
  items: CommandItem[];
  /** 占位文案。*/
  placeholder?: string | undefined;
  className?: string | undefined;
}

/* *
 * ⑧ 命令面板——**⌘K**。
 *
 * **前沿产品的标配**—— 快速跳转 + 快速操作。
 * **快捷键监听**—— ⌘K（Mac）/ Ctrl+K（Win）打开。
 */
export function CommandPalette({
  open,
  onClose,
  items,
  placeholder,
  className,
}: CommandPaletteProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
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

  // **快捷键监听**—— ⌘K / Ctrl+K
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

  // **打开时重置状态**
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
                      padding: `${space.sm}px ${space.md}px`,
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
  /** 站点配置。*/
  config?: SiteConfig | undefined;
  /** 顶栏搜索。*/
  search?: ReactNode | undefined;
  /** 顶栏操作区。*/
  actions?: ReactNode | undefined;
  /** 用户区。*/
  user?: ReactNode | undefined;
  /** 侧栏当前项。*/
  activeNavKey?: string | undefined;
  /**
   *  ** 路由表** ——  **用来自动生成菜单和面包屑**。
   *
   *  ** 为什么是「可选」** ——
   *  ** 我们是「配置驱动」的**，
   *  ** 站点配置（`SiteConfig`）已经能生成菜单了**。
   *  ** 路由表是「锦上添花」** ——
   *  ** 传了就多一份「路由 → 菜单 / 面包屑」的联动**，
   *  ** 不传一点影响都没有**。
   *
   *  ** 参考 ProComponents 的 `ProLayout`** ——
   *  ** 它是纯路由驱动的**，** 我们不是**，
   *  ** 因为多站共用一个 UI 包，路由结构不一样**。
   */
  routes?: RouteItem[] | undefined;
  /**
   *  ** 当前路径** ——  **配合 `routes` 做联动**。
   *
   *  ** 用来推导 **：
   *  - ** 菜单高亮**（`/papers/123` 的高亮项是 `/papers`）
   *  - ** 面包屑**
   *  - ** 页面标题**
   */
  pathname?: string | undefined;
  /**
   *  ** 自动面包屑** ——  ** 传 `routes` + `pathname` 就有**。
   */
  breadcrumb?: ReactNode | undefined;
  /** 侧栏点击。*/
  onNavSelect?: ((key: string) => void) | undefined;
  /** 侧栏折叠。*/
  sidebarCollapsed?: boolean | undefined;
  /** 侧栏折叠状态变化。*/
  onSidebarCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  /** 是否显示页脚。*/
  showFooter?: boolean | undefined;
  /** 顶部横幅（公告等）。*/
  banner?: ReactNode | undefined;
  /**
   * 背景层变体。
   *
   * **默认 `standard`**—— 双色光晕，
   * **不然页面就是一张纯色纸**。
   */
  backdrop?: BackdropVariant | undefined;
  /** 主内容。*/
  children?: ReactNode;
  className?: string | undefined;
  /**
   *  ** 内容宽度覆盖** ——  **优先级高于 `SiteConfig.contentWidth`**。
   *
   *  ** 为什么布局层要管宽度** ——
   *    **参考 ProComponents 的 `ProLayout`**：
   *    **内容宽度是「布局层」的职责**， **不是每个页面各管各的**。
   *    **实测**： **每个页面自己定宽度**， **结果 6 个站宽窄不一**，
   *    **切页面时内容会「跳」**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'900px'` / `'80%'` / `'90vw'`  都能传**。
   */
  contentWidth?: ContentWidth | undefined;
}

/* *
 * ⑨ 站点壳——**配置驱动的整站布局**。
 *
 * **之前是纯插槽**—— 每个站都要自己想「放什么、什么顺序」，
 * **结果 5 个站做出 5 种样子**。
 * **现在传一份配置就出标准布局。**
 */
export function SiteShell({
  config,
  search,
  actions,
  user,
  activeNavKey,
  routes,
  pathname,
  breadcrumb,
  onNavSelect,
  sidebarCollapsed = false,
  onSidebarCollapsedChange,
  showFooter = true,
  banner,
  backdrop = 'standard',
  children,
  className,
  contentWidth,
}: SiteShellProps) {
  const site = config ?? SITE_REGISTRY.main;
  const features = site.features ?? {};
  const hasSidebar = features.sidebar !== false && (site.sidebar?.length ?? 0) > 0;

  /**
   *  ** 路由联动 **。
   *
   *  ** 传了 `routes` + `pathname` 才有效果 **，
   *  ** 没传就退回「纯配置驱动」**，
   *  ** 原来的站点一点都不用改 **。
   */
  const routeActiveKey = pathname ? getActiveMenuKey(routes, pathname) : undefined;
  //  ** 显式传的优先 ** ——  ** 调用方最清楚 **。
  const resolvedActiveKey = activeNavKey ?? routeActiveKey;

  //  ** 自动面包屑 **。
  const routeBreadcrumb =
    breadcrumb ?? (pathname ? renderBreadcrumb(getBreadcrumb(routes, pathname)) : undefined);

  //  ** 内容宽度** ——  **prop 优先于站点配置**。
  //  ** 默认「最大宽度」** ——  **跟之前的保持一致**。
  const resolvedWidth = resolveContentWidth(contentWidth ?? site.contentWidth);

  // **把可选 props 组装成对象**——
  //   逐个条件展开会让认知复杂度超限（Biome 上限 15）。
  const headerProps = {
    ...(search ? { search } : {}),
    ...(actions ? { actions } : {}),
    ...(user ? { user } : {}),
  };

  const sidebarProps = {
    ...(resolvedActiveKey ? { activeKey: resolvedActiveKey } : {}),
    ...(onNavSelect ? { onSelect: onNavSelect } : {}),
    ...(onSidebarCollapsedChange ? { onCollapseChange: onSidebarCollapsedChange } : {}),
  };

  return (
    <SiteProvider config={site}>
      {/**背景层在最外层**——
          光晕/网格要在所有内容「下面」， **不能包在壳内部**。 */}
      <Backdrop variant={backdrop}>
        {/**
         * 抽屉状态提供者 ——
         * 包住顶栏和内容区，
         * 因为汉堡按钮（顶栏）和抽屉（内容区）要共享同一个状态。
         */}
        <SidebarDrawerProvider>
          <div {...(className ? { className } : {})} className="flex flex-col min-h-screen">
            {banner}

            {/**顶栏也要知道「当前项」**——
             **之前 `activeNavKey` 只传给了侧栏**，**顶栏的指示条永远不亮**。
             **现在两边共用同一个 key**。*/}
            <SiteHeader
              config={site}
              {...headerProps}
              {...(resolvedActiveKey ? { activeKey: resolvedActiveKey } : {})}
              {...(hasSidebar ? { menuButton: <SidebarToggle /> } : {})}
            />

            <div className="flex flex-1 min-h-0">
              {/**
               * 响应式侧栏 ——
               * 桌面（lg+）是侧栏，手机（<md）是抽屉。
               *
               * 为什么要包一层组件而不是直接改 SiteSidebar ——
               * 抽屉要能在顶栏被打开，而顶栏在侧栏外面，
               * 两边需要共享状态，所以要在上面有一层。
               */}
              <ResponsiveSidebar
                config={site}
                hasSidebar={hasSidebar}
                activeKey={activeNavKey}
                onSelect={onNavSelect}
              >
                <SiteSidebar config={site} collapsed={sidebarCollapsed} {...sidebarProps} />
              </ResponsiveSidebar>

              {/**内容区**——
**`min-w-0` 是关键**—— flex 子项默认 `min-width: auto`，
**内容一宽就会把侧栏挤爆**（横向溢出）。
**内边距用响应式**：窄屏 16px，宽屏 24px。

**`ss-site-main` = 大气层**——
**用户反馈：「页面级组合太呆板空洞」**。
**实测**：**业务页的内容区是「平的白底」，完全没有氛围**——
**而 L4 骨架有大气层，两处不一致**。
**现在**：**业务页也拿到同一套大气层**——
**网格底纹 + 柔光斑**，**全站统一**。*/}
              <main
                className={['ss-site-main flex-1 min-w-0 overflow-auto p-4 lg:p-6'].join(' ')}
                //  ** 内容宽度** ——  **布局层统一管**， **走 CSS 变量**。
                style={{ '--ss-site-content-max': resolvedWidth } as React.CSSProperties}
              >
                {/*  ** 内容内层** ——  **限宽在这层， 不是 `<main>`**。
                 **`<main>` 要满宽**， **大气层的网格 + 柔光才铺得满**。 */}
                <div className={['ss-site-content', className ?? ''].filter(Boolean).join(' ')}>
                  {/**
                   *  ** 面包屑 ** ——
                   *  ** 传了 `routes` + `pathname` 才有 **，
                   *  ** 没传就是空的 **。
                   */}
                  {routeBreadcrumb}
                  {children}
                </div>
              </main>
            </div>

            {showFooter ? <SiteFooter config={site} /> : null}
          </div>
        </SidebarDrawerProvider>
      </Backdrop>
    </SiteProvider>
  );
}
