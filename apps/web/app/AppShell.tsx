'use client';

/**
 * 应用外壳 —— 主站（集成壳），Next.js 版。
 *
 * 和 react-router 版的区别
 *   老版用 <Outlet /> 拿子路由内容，
 *   Next.js 没有 Outlet，改为通过 children 传进来。
 *
 *   跳转也换了：react-router 的 navigate() -> Next 的 useRouter().push()
 *
 * ⚠️ **⚠️ 为什么这个文件必须是 client** ——
 *   它用 useState / useRouter / usePathname，
 *   ⚠️ **这些都是 React Hook，只能在 client 跑**。
 *
 * ⚠️ **⚠️ 但这不影响页面内容的服务端渲染** ——
 *   ⚠️ **children（服务端组件）在边界之外**，
 *   ⚠️ **Next 会把它作为 slot 传下来**，
 *   ⚠️ **所以 HTML 里依然有完整内容**。
 */

import {
  Drawer,
  getSiteConfig,
  IconEdit,
  IconLogout,
  IconPalette,
  IconSettings,
  IconUser,
  SITE_REGISTRY,
  type SidebarGroup,
  SiteShell,
  SiteUserMenu,
  type UserMenuItem,
  useTranslate,
} from '@scholarspace/ui';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { SettingsPanel } from '../src/components/SettingsPanel';
import { SITES, type SiteId, siteUrl } from '../src/data/queries';

export interface AppShellProps {
  /** 页面内容（服务端组件传进来）。 */
  children: React.ReactNode;
}

/**
 * 应用外壳。
 *
 * @param props the component props
 * @returns the shell markup
 */
export function AppShell({ children }: AppShellProps) {
  const t = useTranslate();
  const router = useRouter();
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // ⚠️ **用户菜单项** —— ⚠️ **分组**：⚠️ **同组的项之间不画分隔线**。
  const userMenuItems: UserMenuItem[] = [
    {
      key: 'login',
      label: t('ui.site.user.login'),
      icon: <IconUser size={15} />,
      group: 'account',
      onClick: () => router.push('/login'),
    },
    {
      key: 'settings',
      label: t('common.action.edit'),
      icon: <IconSettings size={15} />,
      group: 'account',
      onClick: () => setSettingsOpen(true),
    },
    {
      key: 'theme',
      label: t('ui.site.user.theme'),
      icon: <IconPalette size={15} />,
      group: 'prefs',
      onClick: () => setSettingsOpen(true),
    },
    {
      key: 'logout',
      label: t('ui.site.user.logout'),
      icon: <IconLogout size={15} />,
      group: 'account',
      danger: true,
      onClick: () => router.push('/login'),
    },
  ];

  // ⚠️ **主站的基础配置** —— 来自注册表
  const baseConfig = getSiteConfig('main') ?? SITE_REGISTRY.main;

  // ⚠️ **跳转独立站** ——
  //   有地址就开新标签（各站是独立部署的完整工具），
  //   没地址就留在主仓（还没部署）。
  const openSite = (id: SiteId): void => {
    const url = siteUrl(id);
    if (!url) return;

    window.open(url, '_blank', 'noopener');
  };

  // ⚠️ **侧栏分组** —— 走 i18n，条目来自运行时数据（SITES）
  const navGroups: SidebarGroup[] = [
    {
      items: [
        {
          key: '/',
          label: t('app.nav.dashboard'),
          onClick: () => router.push('/'),
        },
      ],
    },
    {
      // ⚠️ **分组标题走 i18n** ——
      // 「子项目」不是站点名，是分组概念。
      title: t('app.nav.subprojects'),
      items: SITES.map((site) => ({
        key: `/${site.id}`,
        label: t(site.labelKey),
        onClick: () => openSite(site.id),
      })),
    },
  ];

  // ⚠️ **选中项按最长前缀匹配** ——
  // `/papers/123` 也要高亮 `/papers`。
  const selectedKey =
    navGroups
      .flatMap((group) => group.items)
      .find((item) => item.key !== '/' && pathname.startsWith(item.key))?.key ??
    (pathname === '/' ? '/' : '');

  return (
    <SiteShell
      // ⚠️ **基于注册表复制一份** ——
      //   主站的侧栏是运行时数据（来自 SITES + i18n），
      //   ⚠️ **不能直接用 `SITE_REGISTRY.main`**（那里的侧栏是空的）。
      config={{
        ...baseConfig,
        brandName: t('app.name'),
        sidebar: navGroups,
        features: { ...baseConfig.features, sidebar: true },
      }}
      activeNavKey={selectedKey}
      onNavSelect={(key) => {
        const item = navGroups
          .flatMap((group) => group.items)
          .find((candidate) => candidate.key === key);
        item?.onClick?.();
      }}
      sidebarCollapsed={collapsed}
      // ⚠️ **折叠切换** —— 之前 `setCollapsed` 声明了但没人用
      onSidebarCollapsedChange={setCollapsed}
      actions={
        <div className="flex items-center gap-1">
          {/* ⚠️ **⭐ 设置 —— 图标按钮** ——
              ⚠️ **之前是「编辑」两个字**，⚠️ **占地方 + 呆板**。
              ⚠️ **⚠️ 必须有 `aria-label`** —— ⚠️ **图标按钮对屏幕阅读器是不可见的**。 */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('common.action.edit')}
            title={t('common.action.edit')}
            className="ss-header-action"
          >
            <IconEdit size={17} />
          </button>

          {/* ⚠️ **⭐ 用户区** —— ⚠️ **带下拉菜单** */}
          <SiteUserMenu name={t('ui.site.user.defaultName')} items={userMenuItems} />
        </div>
      }
    >
      {children}

      <Drawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={t('common.action.edit')}
        width={360}
      >
        <SettingsPanel />
      </Drawer>
    </SiteShell>
  );
}
