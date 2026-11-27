/**
 * T3 导航层 —— 应用外壳 / 顶栏 / 侧栏 / 页脚。
 *
 * ⚠️ **这是「各站看起来像一个产品」的核心** ——
 *    各站的 header/侧栏长得一模一样，
 *    但里面的内容由各站自己传（插槽化）。
 *
 * ⚠️ **为什么插槽化** ——
 *    「外观统一」和「内容可变」要能同时成立。
 *    插槽让各站只管内容，壳由 ui 包统一管。
 */

'use client';

import type { ReactNode } from 'react';
import { Avatar, Button, Flex, Layout, Menu, type MenuProps, Space, Typography } from '../../antd';
import { useTranslate } from '../../i18n/provider';

/** 侧栏折叠后的宽度。 */
export const SIDEBAR_COLLAPSED_WIDTH = 64;

/** 侧栏展开宽度。 */
export const SIDEBAR_WIDTH = 200;

/** 顶栏高度。 */
export const HEADER_HEIGHT = 56;

/** 页脚高度。 */
export const FOOTER_HEIGHT = 48;

/** 侧栏菜单项分组。 */
export interface SidebarGroup {
  /** 分组标题（可空 —— 空就是不分组的扁平菜单）。 */
  title?: string | undefined;
  /** 分组内的菜单项。 */
  items: SidebarItem[];
}

/** 侧栏菜单项。 */
export interface SidebarItem {
  /** 路由 key（也用作 React key）。 */
  key: string;
  /** 显示文案。 */
  label: string;
  /** 图标。 */
  icon?: ReactNode;
  /** 是否禁用。 */
  disabled?: boolean;
  /** 点击回调。 */
  onClick?: (() => void) | undefined;
}

export interface SiteHeaderProps {
  /** 左侧（品牌 + 站内导航）。 */
  left?: ReactNode;
  /** 站内导航。 */
  nav?: ReactNode;
  /** 中间（全局搜索）。 */
  search?: ReactNode;
  /** 右侧操作区。 */
  actions?: ReactNode;
  /** 用户区。 */
  user?: ReactNode;
}

/**
 * 顶栏。
 *
 * ⚠️ **内容全靠插槽** —— 壳统一，内容各站给。
 */
export function SiteHeader({ left, nav, search, actions, user }: SiteHeaderProps) {
  return (
    <Layout.Header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        paddingInline: 24,
        height: HEADER_HEIGHT,
        lineHeight: `${HEADER_HEIGHT}px`,
      }}
    >
      <Flex align="center" gap="middle" style={{ flex: 1, minWidth: 0 }}>
        {left ?? (
          <Typography.Text strong style={{ fontSize: 18, color: 'inherit', whiteSpace: 'nowrap' }}>
            ScholarSpace
          </Typography.Text>
        )}
        {nav}
      </Flex>

      <Flex align="center" gap="middle">
        {search}
        {actions}
        {user ?? (
          <Avatar size="small" style={{ background: 'var(--scholarspace-brand-primary, #611F6A)' }}>
            SS
          </Avatar>
        )}
      </Flex>
    </Layout.Header>
  );
}

export interface SiteSidebarProps {
  /** 菜单分组。 */
  groups: SidebarGroup[];
  /** 当前选中的 key。 */
  selectedKeys?: string[] | undefined;
  /** 是否可折叠。 */
  collapsible?: boolean | undefined;
  /** 是否折叠。 */
  collapsed?: boolean | undefined;
  /** 折叠回调。 */
  onCollapse?: ((collapsed: boolean) => void) | undefined;
  /** 底部内容（版本号等）。 */
  footer?: ReactNode;
}

/**
 * 侧栏。
 */
export function SiteSidebar({
  groups,
  selectedKeys,
  collapsible = true,
  collapsed = false,
  onCollapse,
  footer,
}: SiteSidebarProps) {
  const t = useTranslate();

  // ⚠️ **分组 → AntD Menu 的 items 结构**
  //
  // ⚠️ **类型用 `MenuProps['items']`** ——
  //    手写类型会和 AntD 的定义漂移。
  const items: MenuProps['items'] = groups.flatMap((group, groupIndex) => {
    const groupItems = group.items.map((item) => ({
      key: item.key,
      label: item.label,
      ...(item.icon ? { icon: item.icon } : {}),
      ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
      ...(item.onClick ? { onClick: item.onClick } : {}),
    }));

    // ⚠️ **折叠时分组标题会挤** —— 折叠状态不显示分组
    if (group.title && !collapsed) {
      return [
        {
          key: `group-${groupIndex}`,
          type: 'group',
          label: group.title,
          children: groupItems,
        },
      ];
    }

    return groupItems;
  });

  return (
    <Layout.Sider
      width={collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH}
      collapsible={collapsible}
      collapsed={collapsed}
      {...(onCollapse ? { onCollapse } : {})}
      theme="light"
      style={{ borderRight: '1px solid var(--ant-color-border-secondary)' }}
    >
      <Menu mode="inline" selectedKeys={selectedKeys ?? []} items={items} />
      {footer ? <div style={{ padding: 16, fontSize: 12, opacity: 0.5 }}>{footer}</div> : null}
      {collapsed ? null : (
        <div style={{ display: 'none' }} aria-hidden>
          {t('app.name')}
        </div>
      )}
    </Layout.Sider>
  );
}

export interface SiteFooterProps {
  /** 版权文案。 */
  copyright?: string | undefined;
  /** 版本号。 */
  version?: string | undefined;
  /** 右侧内容（语言切换、主题切换等）。 */
  extra?: ReactNode;
}

/**
 * 页脚。
 */
export function SiteFooter({ copyright, version, extra }: SiteFooterProps) {
  return (
    <Layout.Footer
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingInline: 24,
        height: FOOTER_HEIGHT,
        borderTop: '1px solid var(--ant-color-border-secondary)',
        fontSize: 12,
        opacity: 0.75,
      }}
    >
      <Space size="middle">
        <span>{copyright ?? '© ScholarSpace'}</span>
        {version ? <span>v{version}</span> : null}
      </Space>
      {extra}
    </Layout.Footer>
  );
}

export interface SiteShellProps {
  /** 顶栏内容。 */
  header?: SiteHeaderProps | undefined;
  /** 侧栏内容。 */
  sidebar?: SiteSidebarProps | undefined;
  /** 页脚内容。 */
  footer?: SiteFooterProps | undefined;
  /** 是否显示页脚。 */
  showFooter?: boolean | undefined;
  /** 顶部通栏（进度条等）。 */
  banner?: ReactNode;
  /** 主内容。 */
  children: ReactNode;
}

/**
 * 应用外壳 —— 顶栏 + 侧栏 + 内容 + 页脚。
 *
 * ⚠️ **这是各站共用的最外层** ——
 *    各站只传内容，外观完全一致。
 */
export function SiteShell({
  header,
  sidebar,
  footer,
  showFooter = true,
  banner,
  children,
}: SiteShellProps) {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      {banner}
      <SiteHeader {...header} />
      <Layout>
        {sidebar ? <SiteSidebar {...sidebar} /> : null}
        <Layout.Content style={{ padding: 24, overflow: 'auto' }}>{children}</Layout.Content>
      </Layout>
      {showFooter ? <SiteFooter {...footer} /> : null}
    </Layout>
  );
}

/**
 * 品牌标记 —— 各站的 logo 区。
 */
export function SiteBrand({ label = 'ScholarSpace' }: { label?: string }) {
  return (
    <Typography.Text strong style={{ fontSize: 18, color: 'inherit', whiteSpace: 'nowrap' }}>
      {label}
    </Typography.Text>
  );
}

/**
 * 用户菜单触发器。
 */
export function SiteUserTrigger({ label = 'SS' }: { label?: string }) {
  return <Avatar size="small">{label}</Avatar>;
}

/**
 * 顶栏操作按钮。
 */
export function SiteHeaderAction({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <Button type="text" onClick={onClick}>
      {label}
    </Button>
  );
}
