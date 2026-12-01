/*
 * 响应式侧栏 —— 三态。
 *
 * ======================================================================
 * 为什么需要这个
 * ======================================================================
 *
 * 实测（1900px 视口逐级收窄）：
 *
 * ```
 * 视口    站点侧栏   正文      症状
 * 1500    200        922       正常
 *  600    200        62        正文被压成 62px
 * ```
 *
 * 侧栏一直占 200px，正文被挤到一条缝里。
 *
 * ======================================================================
 * 三态
 * ======================================================================
 *
 * | 断点      | 形态          | 宽度 |
 * | --------- | ------------- | ---- |
 * | lg+ 桌面  | 展开 / 图标条 | 200 / 64 |
 * | md 平板   | 图标条        | 64   |
 * | <md 手机  | 抽屉          | 280  |
 *
 * ======================================================================
 * 为什么「手机用抽屉」而不是「悬浮展开」
 * ======================================================================
 *
 * 悬浮展开在触屏上没法用（没有 hover），
 * 而且「推开内容」的动画容易和内容滚动打架。
 * 抽屉是 AntD / ProComponents / Ant Design Mobile 的通用做法。
 *
 * 桌面折叠成 64px 后 hover 浮出预览是有价值的，
 * 但那是 `SiteSidebar` 自己的事，不在这个组件里。
 *
 * ======================================================================
 * 为什么「抽屉」和「侧栏」渲染两次
 * ======================================================================
 *
 * 服务端不知道客户端的屏幕宽度。
 * 如果用 JS 判断「该渲染抽屉还是侧栏」，
 * 服务端渲染桌面版、客户端是手机版 —— hydration 不匹配 + 首屏闪烁。
 *
 * **所以两套都渲染，用 CSS 决定谁可见。**
 * 服务端输出「桌面版 + 关着的抽屉」，客户端不匹配。
 *
 * ======================================================================
 * 抽屉状态怎么共享
 * ======================================================================
 *
 * 汉堡按钮在顶栏，抽屉在侧栏组件里 —— 两个不同的地方。
 * 用 React Context 共享状态（不是全局变量）。
 */

'use client';

import * as React from 'react';
import { Drawer } from '../../antd';
import { IconClose, IconMenu } from '../atomic/icons';
import { useIsMobile } from '../mobile/breakpoint';
import type { SidebarGroup, SiteConfig } from './config';

/** 抽屉里的侧栏宽度。 */
const DRAWER_WIDTH = 280;

/**
 * 抽屉开合的上下文 —— 顶栏和侧栏共享。
 */
const SidebarDrawerContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

/**
 * 抽屉控制 —— 顶栏的汉堡按钮用。
 *
 * @returns 抽屉控制
 */
export function useSidebarDrawer(): {
  open: boolean;
  setOpen: (open: boolean) => void;
} {
  const ctx = React.useContext(SidebarDrawerContext);
  //  ** 没有 Provider 时不报错** ——  **顶栏可以单独用**。
  return ctx ?? { open: false, setOpen: () => undefined };
}

/**
 * 抽屉状态提供者 —— 放在 Shell 的最外层。
 *
 * 为什么要在 Shell 外面 ——
 * 汉堡按钮在顶栏，抽屉在内容区里，
 * 顶栏在内容区「上面」，Provider 必须包住两边。
 *
 * 为什么状态在 Provider 这里而不在 Shell ——
 * Provider 是「唯一的状态持有者」，
 * 汉堡按钮和抽屉都从 Context 读，
 * 不会出现「两处各有一份 state，改了一处另一处不动」的问题。
 */
export function SidebarDrawerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const ctx = React.useMemo(() => ({ open, setOpen }), [open]);

  return <SidebarDrawerContext.Provider value={ctx}>{children}</SidebarDrawerContext.Provider>;
}

/**
 * 汉堡按钮 —— 顶栏左侧。
 *
 * 为什么单独一个组件 ——
 * 它要放在顶栏里，但和侧栏是一套逻辑（控制同一个抽屉状态）。
 */
export function SidebarToggle({ className }: { className?: string | undefined }) {
  const { open, setOpen } = useSidebarDrawer();

  return (
    <button
      type="button"
      aria-label={open ? '关闭导航' : '打开导航'}
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={['ss-site-menu-btn', className ?? ''].filter(Boolean).join(' ')}
    >
      {open ? <IconClose size={18} /> : <IconMenu size={18} />}
    </button>
  );
}

export interface ResponsiveSidebarProps {
  /** 站点配置。 */
  config: SiteConfig | undefined;
  /** 桌面侧栏的内容。 */
  children: React.ReactNode;
  /** 当前选中的 key。 */
  activeKey?: string | undefined;
  /** 点击条目。 */
  onSelect?: ((key: string) => void) | undefined;
  /** 是否有侧栏。 */
  hasSidebar?: boolean | undefined;
}

/**
 * 响应式侧栏 —— 桌面侧栏 + 手机抽屉。
 *
 * @param props 组件属性
 * @returns 侧栏 + 抽屉
 */
export function ResponsiveSidebar({
  config,
  children,
  activeKey,
  onSelect,
  hasSidebar = true,
}: ResponsiveSidebarProps) {
  //  **抽屉状态从 Context 读** ——
  //  **汉堡按钮（顶栏）和抽屉（这里）必须读同一个 state**，
  //  **否则会出现「按钮的 aria-expanded 变了，抽屉却不打开」**。
  const { open, setOpen } = useSidebarDrawer();

  //  **手机判断** ——
  //  **抽屉的「打开」是交互**， **不是纯排版**， **CSS 拦不住**。
  const isMobile = useIsMobile();

  //  **点菜单项就关抽屉** ——
  //  **手机上选完项应该立刻看到内容**， **而不是还得手动关**。
  const handleSelect = React.useCallback(
    (key: string) => {
      onSelect?.(key);
      if (isMobile) setOpen(false);
    },
    [onSelect, isMobile, setOpen],
  );

  if (!hasSidebar) return null;

  return (
    <>
      {/**
       * 桌面侧栏。
       *
       * 为什么要包一层 div 而不是直接放 children ——
       * 手机上要整体隐藏（`display: none`），
       * 而 children 里的 `SiteSidebar` 自己也有宽度样式。
       * 用一层带 `data-responsive` 的容器，
       * 响应式规则就能精确地控制「这一整块」。
       *
       * 宽度的实际控制权在 `SiteSidebar` 自己（它有 JS 折叠态），
       * 这里只是「手机隐藏、桌面显示」的把关。
       */}
      <div className="ss-site-sidebar-wrap" data-responsive="true">
        {children}
      </div>

      {/**
       * 手机抽屉。
       *
       * 桌面端由 CSS 隐藏 —— 这样服务端渲染出来就是对的，不闪。
       */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        placement="left"
        width={DRAWER_WIDTH}
        closable={false}
        className="ss-site-drawer"
        styles={{ body: { padding: 0 } }}
      >
        <div className="ss-site-drawer-head">
          <span className="ss-site-drawer-title">{config?.brandName ?? '导航'}</span>
          <button
            type="button"
            aria-label="关闭导航"
            onClick={() => setOpen(false)}
            className="ss-site-menu-btn"
          >
            <IconClose size={18} />
          </button>
        </div>
        <div className="ss-site-drawer-body">
          <SidebarNavForDrawer config={config} activeKey={activeKey} onSelect={handleSelect} />
        </div>
      </Drawer>
    </>
  );
}

/**
 * 抽屉里的导航 —— 重新渲染一份分组。
 *
 * 为什么不用 children ——
 * children 是「已经渲染好的侧栏 DOM」，
 * 塞进抽屉里的话，宽度样式会打架。
 * 这里重画一份，宽度交给抽屉控制。
 */
function SidebarNavForDrawer({
  config,
  activeKey,
  onSelect,
}: {
  config: SiteConfig | undefined;
  activeKey: string | undefined;
  onSelect: ((key: string) => void) | undefined;
}) {
  const groups = config?.sidebar ?? [];
  return (
    <nav className="ss-site-sidebar-nav">
      {groups.map((group: SidebarGroup, index: number) => (
        <div key={group.title ?? `group-${index}`}>
          {group.title ? <div className="ss-site-nav-group-title">{group.title}</div> : null}
          {group.items.map((item) => (
            <button
              key={item.key}
              type="button"
              disabled={item.disabled}
              aria-current={item.key === activeKey ? 'page' : undefined}
              className="ss-site-nav-item"
              data-active={item.key === activeKey ? 'true' : 'false'}
              onClick={() => onSelect?.(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}
