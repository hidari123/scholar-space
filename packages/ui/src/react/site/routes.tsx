/*
 * 路由 → 菜单 / 面包屑。
 *
 * ======================================================================
 * 为什么有这一层
 * ======================================================================
 *
 * **ProComponents 的 `ProLayout` 是「路由驱动」的**——
 * **给它一份路由表，它自己生成菜单和面包屑**。
 *
 * **但我们不能改成路由驱动**——
 * **我们是多站共用一个 UI 包**，
 * **每个站的路由结构不一样**，
 * **而且我们已经有「配置驱动」的 `SiteConfig`**。
 *
 * ======================================================================
 * 所以的折中
 * ======================================================================
 *
 * **保留配置驱动**，**但加上路由联动**：
 *
 * ```
 * 1. getMenuData(routes)      —— 路由表 → 菜单树
 * 2. getPageTitle(routes, path) —— 路由 → 页面标题
 * 3. getBreadcrumb(routes, path) —— 路由 → 面包屑
 * ```
 *
 * **然后 `SiteShell` 多接一个 `pathname` prop**——
 * **当前路径变了，菜单高亮和面包屑自动跟着变**。
 *
 * **路由表是可选的**——
 * **不传就退回「纯配置驱动」**，
 * **原来的站点一点都不用改**。
 */

import type * as React from 'react';

/**
 * 路由项 —— **对齐 ProComponents 的 `MenuDataItem`**，
 * **但更简单**（**我们不需要 `authority` / `hideInMenu` 那一堆**）。
 */
export interface RouteItem {
  /** 路由路径。 */
  path?: string | undefined;
  /** 路由名 —— **面包屑上显示的就是它**。 */
  name?: string | undefined;
  /** 菜单里的图标。 */
  icon?: React.ReactNode | undefined;
  /** 子路由。 */
  routes?: RouteItem[] | undefined;
  /** 在菜单里隐藏 —— **但面包屑还要显示**。 */
  hideInMenu?: boolean | undefined;
  /** 跳转的重定向目标。 */
  redirect?: string | undefined;
}

/**
 * 菜单项 —— **路由处理后的结果**。
 */
export interface MenuDataItem {
  /** 路径。 */
  path: string;
  /** 名称。 */
  name: string;
  /** 图标。 */
  icon?: React.ReactNode | undefined;
  /** 子项。 */
  children?: MenuDataItem[] | undefined;
}

/**
 * 面包屑项。
 */
export interface BreadcrumbItem {
  /** 路径。 */
  path: string;
  /** 名称。 */
  name: string;
}

/**
 * 拼路径 —— **处理前导斜杠**。
 *
 * @param parent 父路径
 * @param child 子路径
 * @returns 完整路径
 */
function joinPath(parent: string, child: string): string {
  if (!child) return parent;
  if (child.startsWith('/')) return child;
  return `${parent.replace(/\/$/, '')}/${child}`;
}

/**
 * 路由表 → 菜单树。
 *
 * **为什么按「路径匹配」而不是「逐级找」** ——
 * **菜单可能有多层**，
 * **但当前路径只需要知道「自己在哪棵树上」**。
 *
 * @param routes 路由表
 * @param parentPath 父路径（**递归时传**）
 * @returns 菜单树
 */
export function getMenuData(routes: RouteItem[] | undefined, parentPath = ''): MenuDataItem[] {
  if (!routes) return [];

  return routes
    .filter((route) => !route.hideInMenu && route.name)
    .map((route) => {
      const path = route.path ? joinPath(parentPath, route.path) : parentPath;

      const children = route.routes ? getMenuData(route.routes, path) : undefined;

      return {
        path,
        name: route.name as string,
        ...(route.icon ? { icon: route.icon } : {}),
        ...(children && children.length > 0 ? { children } : {}),
      };
    });
}

/**
 * 当前路径 → 面包屑。
 *
 * @param routes 路由表
 * @param pathname 当前路径
 * @returns 面包屑（**从根到当前**）
 */
export function getBreadcrumb(routes: RouteItem[] | undefined, pathname: string): BreadcrumbItem[] {
  if (!routes) return [];

  const trail: RouteItem[] = [];

  /**
   *  递归找路径 —— **找到就把沿途的都记下来**。
   *
   *  ** 为什么「先往下找，再看自己」** ——
   *  **`/community/posts` 同时匹配 `/community` 和 `/community/posts`**。
   *  ** 如果先看自己 **，** 就会停在 `/community` **，
   *  ** 面包屑少了最关键的那一层 **。
   *
   *  ** 所以：先递归，** ** 递归找到了就用递归的结果 **，
   *  ** 递归没找到才用自己 **。
   */
  const walk = (items: RouteItem[], parentPath: string, current: RouteItem[]): boolean => {
    for (const route of items) {
      const path = route.path ? joinPath(parentPath, route.path) : parentPath;
      const next = [...current, route];

      //  ** 先往下找 **。
      if (route.routes && walk(route.routes, path, next)) {
        return true;
      }

      //  ** 往下没找到，才看自己 **。
      if (pathname === path || (path !== '/' && pathname.startsWith(`${path}/`))) {
        trail.length = 0;
        trail.push(...next.filter((item) => item.name));
        return true;
      }
    }
    return false;
  };

  walk(routes, '', []);

  return trail.map((item) => ({
    path: item.path ?? '',
    name: item.name ?? '',
  })) as BreadcrumbItem[];
}

/**
 * 当前路径 → 页面标题。
 *
 * @param routes 路由表
 * @param pathname 当前路径
 * @returns 标题（**没找到返回空字符串**）
 */
export function getPageTitle(routes: RouteItem[] | undefined, pathname: string): string {
  const crumb = getBreadcrumb(routes, pathname);
  return crumb[crumb.length - 1]?.name ?? '';
}

/**
 * 当前路径 → 菜单高亮 key。
 *
 * **为什么不用「路径相等」** ——
 * **详情页 `/papers/123` 的菜单项是 `/papers`**，
 * **「相等」匹配不上**，
 * **用户会看不到自己「在哪一节」**。
 *
 * @param routes 路由表
 * @param pathname 当前路径
 * @returns 高亮的 key（**菜单项的 path**）
 */
export function getActiveMenuKey(
  routes: RouteItem[] | undefined,
  pathname: string,
): string | undefined {
  if (!routes) return undefined;

  let best: string | undefined;

  const walk = (items: RouteItem[], parentPath: string): void => {
    for (const route of items) {
      const path = route.path ? joinPath(parentPath, route.path) : parentPath;

      //  ** 找「前缀最长」的匹配 ** ——  **最具体的那个才是高亮项**。
      if (pathname === path || (path !== '/' && pathname.startsWith(`${path}/`))) {
        if (!best || path.length > best.length) {
          best = path;
        }
      }

      if (route.routes) walk(route.routes, path);
    }
  };

  walk(routes, '');

  return best;
}

/**
 * 路由表 → 菜单树（**带高亮**）。
 *
 * @param routes 路由表
 * @param pathname 当前路径
 * @returns 菜单树
 */
export function getMenuWithActive(
  routes: RouteItem[] | undefined,
  pathname: string,
): MenuDataItem[] {
  return getMenuData(routes).map((item) => ({
    ...item,
    children: item.children
      ? getMenuWithActive(item.children as unknown as RouteItem[], pathname)
      : undefined,
  }));
}

/**
 * 渲染面包屑。
 *
 * **为什么放在这个文件** ——
 * **它和「路由 → 面包屑」是同一件事 **，
 * **拆开反而不好维护**。
 *
 * @param items 面包屑项
 * @returns 渲染结果
 */
export function renderBreadcrumb(items: BreadcrumbItem[]): React.ReactNode {
  if (items.length === 0) return null;

  return (
    <nav aria-label="breadcrumb" className="ss-site-breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.path}-$index`} className="ss-site-breadcrumb-item">
            {index > 0 ? (
              <span aria-hidden className="ss-site-breadcrumb-sep">
                /
              </span>
            ) : null}
            <span className={isLast ? 'ss-site-breadcrumb-current' : undefined}>{item.name}</span>
          </span>
        );
      })}
    </nav>
  );
}
