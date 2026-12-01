/* *
 * L5 站点层—— 站点配置契约 + 注册表。
 *
 * **这一层解决「5 个站看起来像一个产品」**——
 *   之前的 `SiteShell` 是纯插槽，每个站都要自己想：
 *   · 放什么、什么顺序、什么宽度
 * **结果 5 个站做出 5 种样子。**
 *
 * **解法：配置驱动**——
 *   每个站只写一份 `SiteConfig`，
 *   壳和交互完全复用。
 */

import type { ReactNode } from 'react';
import type { ColorSchemeId } from '../../theme/palettes';
import type { ContentWidth } from '../../tokens/width';

/* *
 * 站点 ID—— 6 个站。
 *
 * **为什么是字面量联合**——
 *   `string` 的话拼错了不报错。
 */
export type SiteId = 'main' | 'slides' | 'paper' | 'orchestra' | 'community' | 'identity';

/** 顶栏导航项。*/
export interface HeaderNavItem {
  /** 唯一 key。*/
  key: string;
  /**
   * 显示文案。
   *
   * **可以是 i18n key**（如 `'app.nav.dashboard'`）——
   *   渲染时由 `SiteHeader` 解析。
   */
  label: string;
  /** 路由路径。*/
  href?: string | undefined;
  /** 图标。*/
  icon?: ReactNode | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
}

/** 侧栏分组。*/
export interface SidebarGroup {
  /** 分组标题（空 = 不分组）。*/
  title?: string | undefined;
  /** 组内条目。*/
  items: SidebarNavItem[];
}

/** 侧栏条目。*/
export interface SidebarNavItem {
  /** 唯一 key。*/
  key: string;
  /** 显示文案。*/
  label: string;
  /** 路由路径。*/
  href?: string | undefined;
  /** 图标。*/
  icon?: ReactNode | undefined;
  /** 是否禁用。*/
  disabled?: boolean | undefined;
  /** 徽标数量。*/
  badge?: number | undefined;
  /**
   * 点击回调。
   *
   * **为什么需要**——
   *   侧栏条目常常是运行时数据（比如从 API 来的站点列表），
   * **光有 `href` 不够**—— 各站的跳转逻辑不一样
   *（主站是内部路由，独立站是开新标签）。
   */
  onClick?: (() => void) | undefined;
}

/** 页脚配置。*/
export interface SiteFooterConfig {
  /** 版权文案。*/
  copyright?: string | undefined;
  /** 链接组。*/
  links?: { label: string; href: string; external?: boolean | undefined }[] | undefined;
  /** 版本号。*/
  version?: string | undefined;
  /** 额外的底部内容。*/
  extra?: ReactNode | undefined;
}

/* *
 * 功能开关。
 *
 * **为什么要有开关**——
 *   各站功能不一样（identity 没有全局搜索，community 没有通知中心），
 * **如果壳写死，用户区和搜索栏在每个站都在—— 但点了没用。**
 */
export interface SiteFeatures {
  /** 命令面板（⌘K）。*/
  commandPalette?: boolean | undefined;
  /** 全局搜索。*/
  search?: boolean | undefined;
  /** 通知中心。*/
  notifications?: boolean | undefined;
  /** 主题切换。*/
  themeSwitcher?: boolean | undefined;
  /** 语言切换。*/
  languageSwitcher?: boolean | undefined;
  /** 用户菜单。*/
  userMenu?: boolean | undefined;
  /** 侧栏。*/
  sidebar?: boolean | undefined;
}

/* *
 * 站点配置——**一个站的完整身份**。
 *
 * **这是「统一」的核心**——
 *   5 个站共用一套壳，只喂不同的配置。
 */
export interface SiteConfig {
  /** 站点 ID—— 决定插画目录、默认主题等。*/
  id: SiteId;

  /** 品牌名。*/
  brandName: string;

  /** 品牌副标题。*/
  brandTagline?: string | undefined;

  /** 品牌图标（logo）。*/
  brandIcon?: ReactNode | undefined;

  /** 主色覆盖（不填用全局主题）。*/
  primaryColor?: string | undefined;

  /** 该站默认的配色方案。*/
  schemeId?: ColorSchemeId | undefined;

  /** 顶栏导航。*/
  headerNav?: HeaderNavItem[] | undefined;

  /** 侧栏分组。*/
  sidebar?: SidebarGroup[] | undefined;

  /** 页脚。*/
  footer?: SiteFooterConfig | undefined;

  /** 功能开关。*/
  features?: SiteFeatures | undefined;

  /** 该站是「另一个站的子站」—— 顶栏显示「返回主站」链接。*/
  parentSite?: { id: SiteId; label: string; href: string } | undefined;

  /**
   * ⚠️ **⭐ 站点内容宽度** —— ⚠️ **默认 `fluid`（满宽）**。
   *
   * ⚠️ **⚠️⚠️ 为什么这个开关在「站点配置」而不是「页面」** ——
   *   ⚠️ **参考 ProComponents 的 `ProLayout`**：
   *   ⚠️ **内容宽度是「布局层」的职责**，⚠️ **不是每个页面各管各的**。
   *   ⚠️ **实测**：⚠️ **每个页面自己定宽度**，⚠️ **结果 6 个站宽窄不一**，
   *   ⚠️ **切页面时内容会「跳」**。
   *
   * ⚠️ **⚠️ 但页面仍然可以覆盖** ——
   *   ⚠️ **`PageContainer` 的 `contentWidth` 优先级更高**，
   *   ⚠️ **表单页要窄栏、仪表盘要满宽**，⚠️ **页面级的需求是真实的**。
   *
   * | 值 | 宽度 |
   * |---|---|
   * | `fluid` | 100%（**默认**） |
   * | `fixed` | 1152px（**ProComponents 默认**） |
   * | `narrow` | 760px |
   */
  contentWidth?: ContentWidth | undefined;
}

/* *
 * 站点注册表—— 6 个站的标准配置。
 *
 * **每个独立仓都可以从这里取自己那份**——
 *   避免 6 个仓各写一份、慢慢跑偏。
 */
export const SITE_REGISTRY: Record<SiteId, SiteConfig> = {
  main: {
    id: 'main',
    brandName: 'ScholarSpace',
    brandTagline: 'app.brand.tagline.main',
    schemeId: 'aurora',
    headerNav: [
      // **key 要和侧栏的 key 对得上**——
      // **顶栏和侧栏共用 `activeKey`**（**否则指示条永远不亮**）。
      { key: '/', label: 'app.nav.dashboard' },
      { key: '/sites', label: 'app.nav.apps' },
    ],
    features: {
      commandPalette: true,
      search: false,
      notifications: true,
      themeSwitcher: true,
      languageSwitcher: true,
      userMenu: true,
      sidebar: false,
    },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [
        { label: 'common.action.help', href: '/help' },
        { label: 'common.action.privacy', href: '/privacy' },
        { label: 'common.action.terms', href: '/terms' },
      ],
    },
  },

  slides: {
    id: 'slides',
    brandName: 'ScholarSlides',
    brandTagline: 'app.brand.tagline.slides',
    schemeId: 'aurora',
    headerNav: [
      { key: 'projects', label: 'app.nav.projects' },
      { key: 'templates', label: 'app.nav.templates' },
    ],
    sidebar: [
      {
        title: 'app.nav.workspace',
        items: [
          { key: 'all', label: 'app.nav.allProjects' },
          { key: 'recent', label: 'app.nav.recentlyEdited' },
          { key: 'shared', label: 'app.nav.sharedWithMe' },
        ],
      },
    ],
    features: {
      commandPalette: true,
      search: false,
      notifications: false,
      themeSwitcher: true,
      languageSwitcher: true,
      userMenu: true,
      sidebar: true,
    },
    parentSite: { id: 'main', label: 'ScholarSpace', href: '/' },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [{ label: 'common.action.help', href: '/help' }],
    },
  },

  paper: {
    id: 'paper',
    brandName: 'ScholarPaper',
    brandTagline: 'app.brand.tagline.paper',
    schemeId: 'sky',
    headerNav: [
      { key: 'library', label: 'app.nav.library' },
      { key: 'import', label: 'common.action.import' },
    ],
    sidebar: [
      {
        title: 'app.nav.myLibrary',
        items: [
          { key: 'all', label: 'app.nav.allPapers' },
          { key: 'recent', label: 'app.nav.recentlyRead' },
          { key: 'collections', label: 'app.nav.collections' },
        ],
      },
    ],
    features: {
      commandPalette: true,
      search: true,
      notifications: false,
      themeSwitcher: true,
      languageSwitcher: true,
      userMenu: true,
      sidebar: true,
    },
    parentSite: { id: 'main', label: 'ScholarSpace', href: '/' },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [{ label: 'common.action.help', href: '/help' }],
    },
  },

  orchestra: {
    id: 'orchestra',
    brandName: 'ScholarOrchestra',
    brandTagline: 'app.brand.tagline.orchestra',
    schemeId: 'teal',
    headerNav: [
      { key: 'flows', label: 'app.nav.flows' },
      { key: 'runs', label: 'app.nav.runs' },
    ],
    sidebar: [
      {
        title: 'app.nav.workflows',
        items: [
          { key: 'all', label: 'app.nav.allFlows' },
          { key: 'running', label: 'app.nav.running' },
          { key: 'failed', label: 'app.nav.failed' },
        ],
      },
    ],
    features: {
      commandPalette: true,
      search: false,
      notifications: true,
      themeSwitcher: true,
      languageSwitcher: true,
      userMenu: true,
      sidebar: true,
    },
    parentSite: { id: 'main', label: 'ScholarSpace', href: '/' },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [{ label: 'common.action.help', href: '/help' }],
    },
  },

  community: {
    id: 'community',
    brandName: 'ScholarCommunity',
    brandTagline: 'app.brand.tagline.community',
    schemeId: 'sakura',
    headerNav: [
      { key: 'feed', label: 'app.nav.feed' },
      { key: 'topics', label: 'app.nav.topics' },
    ],
    features: {
      commandPalette: false,
      search: true,
      notifications: true,
      themeSwitcher: true,
      languageSwitcher: true,
      userMenu: true,
      sidebar: false,
    },
    parentSite: { id: 'main', label: 'ScholarSpace', href: '/' },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [{ label: 'app.nav.guidelines', href: '/guidelines' }],
    },
  },

  identity: {
    id: 'identity',
    brandName: 'ScholarSpace',
    brandTagline: 'app.brand.tagline.identity',
    features: {
      commandPalette: false,
      search: false,
      notifications: false,
      themeSwitcher: false,
      languageSwitcher: true,
      userMenu: false,
      sidebar: false,
    },
    footer: {
      copyright: '© 2026 ScholarSpace',
      links: [
        { label: 'common.action.privacy', href: '/privacy' },
        { label: 'common.action.terms', href: '/terms' },
      ],
    },
  },
};

/* *
 * 按 ID 取站点配置。
 *
 * @param id 站点 ID
 * @returns 站点配置；未知 ID 返回 undefined
 */
export function getSiteConfig(id: SiteId): SiteConfig | undefined {
  return SITE_REGISTRY[id];
}

/* *
 * 全部站点列表（给站点切换器用）。
 *
 * @returns 站点配置数组
 */
export function listSites(): SiteConfig[] {
  return Object.values(SITE_REGISTRY);
}

/* *
 * 站点注册表（给消费者一个稳定的名字）。
 *
 * **为什么再包一层**——
 *   `SITE_REGISTRY` 是数据，`SiteRegistry` 是「数据的入口」——
 *   消费方 import 名字时更清楚，也能以后换成函数。
 */
export const SiteRegistry = {
  /** 按 ID 取配置。*/
  get: getSiteConfig,
  /** 全部站点。*/
  list: listSites,
  /** 原始表。*/
  all: SITE_REGISTRY,
} as const;
