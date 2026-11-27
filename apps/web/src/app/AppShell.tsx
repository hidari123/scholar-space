/**
 * 应用外壳 —— 主站（集成壳）。
 *
 * ⚠️ **用 `@scholarspace/ui` 的 `SiteShell`** ——
 *    各站的外观必须完全一致，
 *    所以外壳不能各站自己写。
 *
 * ⚠️ **主站只有集成壳** ——
 *    业务功能在各自的独立仓里（各自独立部署）。
 *    这里只做导航跳转 + 工作台聚合。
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
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { SettingsPanel } from '../components/SettingsPanel';
import { SITES, type SiteId, siteUrl } from '../data/queries';

/**
 * 应用外壳。
 */
export function AppShell() {
  const t = useTranslate();
  const navigate = useNavigate();
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // ⚠️ **⭐ 用户菜单项** ——
  //   ⚠️ **分组**：⚠️ **同组的项之间不画分隔线**。
  const userMenuItems: UserMenuItem[] = [
    {
      key: 'login',
      label: t('ui.site.user.login'),
      icon: <IconUser size={15} />,
      group: 'account',
      onClick: () => navigate('/login'),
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
      onClick: () => navigate('/login'),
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
          onClick: () => navigate('/'),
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
      .find((item) => item.key !== '/' && location.pathname.startsWith(item.key))?.key ??
    (location.pathname === '/' ? '/' : '');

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
            className="inline-flex items-center justify-center
                       size-9 rounded-control bg-transparent border-none
                       cursor-pointer ss-text-secondary ss-interactive ss-pressable
                       hover:bg-surface-hover hover:text-primary"
          >
            <IconEdit size={18} />
          </button>

          {/* ⚠️ **⭐ 用户区** —— ⚠️ **带下拉菜单** */}
          <SiteUserMenu name={t('ui.site.user.defaultName')} items={userMenuItems} />
        </div>
      }
    >
      <Outlet />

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
