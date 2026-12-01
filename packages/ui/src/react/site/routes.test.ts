/*
 * 路由联动 —— 路由表 → 菜单 / 面包屑 / 高亮 / 标题。
 */

import { describe, expect, it } from 'vitest';
import {
  getActiveMenuKey,
  getBreadcrumb,
  getMenuData,
  getPageTitle,
  type RouteItem,
} from './routes';

const routes: RouteItem[] = [
  {
    path: '/',
    name: '工作台',
    routes: [
      { path: '/papers', name: '论文库' },
      { path: '/projects', name: '子项目' },
      { path: '/hidden', name: '隐藏的', hideInMenu: true },
    ],
  },
  {
    path: '/community',
    name: '社区',
    routes: [
      { path: '/community/topics', name: '话题' },
      { path: '/community/posts', name: '帖子' },
    ],
  },
];

describe('路由联动', () => {
  describe('getMenuData', () => {
    it('生成菜单树', () => {
      const menu = getMenuData(routes);
      expect(menu.length).toBe(2);
      expect(menu[0]?.name).toBe('工作台');
      expect(menu[0]?.children?.length).toBe(2);
    });

    it('hideInMenu 的不出现', () => {
      const menu = getMenuData(routes);
      const names = menu[0]?.children?.map((item) => item.name);
      expect(names).not.toContain('隐藏的');
    });

    it('没有路由表时返回空', () => {
      expect(getMenuData(undefined)).toEqual([]);
    });
  });

  describe('getBreadcrumb', () => {
    it('根路径的路径只有一层', () => {
      const crumb = getBreadcrumb(routes, '/papers');
      expect(crumb.length).toBe(2);
      expect(crumb[0]?.name).toBe('工作台');
      expect(crumb[1]?.name).toBe('论文库');
    });

    it('深层路径', () => {
      const crumb = getBreadcrumb(routes, '/community/posts');
      expect(crumb.map((item) => item.name)).toEqual(['社区', '帖子']);
    });

    it('不存在的路径返回空', () => {
      expect(getBreadcrumb(routes, '/nope')).toEqual([]);
    });
  });

  describe('getPageTitle', () => {
    it('返回最深的一层', () => {
      expect(getPageTitle(routes, '/community/topics')).toBe('话题');
    });

    it('找不到时返回空', () => {
      expect(getPageTitle(routes, '/nope')).toBe('');
    });
  });

  describe('getActiveMenuKey', () => {
    it('精确匹配', () => {
      expect(getActiveMenuKey(routes, '/papers')).toBe('/papers');
    });

    it('详情页高亮到列表页', () => {
      //  /papers/123 的高亮项应该是 /papers，不是 /papers/123
      expect(getActiveMenuKey(routes, '/papers/123')).toBe('/papers');
    });

    it('深层路径高亮到最长前缀', () => {
      expect(getActiveMenuKey(routes, '/community/posts/42')).toBe('/community/posts');
    });

    it('没有路由表时返回 undefined', () => {
      expect(getActiveMenuKey(undefined, '/papers')).toBeUndefined();
    });
  });
});
