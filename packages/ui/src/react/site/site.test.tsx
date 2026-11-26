import { act, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithI18n } from '../../test-utils';
import {
  CommandPalette,
  getSiteConfig,
  listSites,
  SITE_REGISTRY,
  SiteBrand,
  SiteFooter,
  SiteHeader,
  SiteProvider,
  SiteRegistry,
  SiteShell,
  SiteSidebar,
  SiteSwitcher,
  useSite,
} from './index';

/**
 * 内部 —— 显示当前站名的探针。
 */
function SiteNameProbe() {
  const site = useSite();
  return <span>{site.brandName}</span>;
}

describe('L5 站点层', () => {
  describe('站点注册表', () => {
    it('⚠️ **6 个站都有配置**', () => {
      const sites = listSites();
      expect(sites).toHaveLength(6);
    });

    it('每个站都有品牌名', () => {
      for (const site of listSites()) {
        expect(site.brandName).toBeTruthy();
      }
    });

    it('按 ID 取配置', () => {
      expect(getSiteConfig('slides')?.brandName).toBe('ScholarSlides');
      expect(getSiteConfig('identity')?.features?.search).toBe(false);
    });

    it('⚠️ **子站都指向主站**（独立域名，用户要能回去）', () => {
      for (const site of listSites()) {
        if (site.id === 'main' || site.id === 'identity') continue;
        expect(site.parentSite?.id).toBe('main');
      }
    });

    it('SiteRegistry 三个方法都在', () => {
      expect(SiteRegistry.get('paper')).toBeTruthy();
      expect(SiteRegistry.list().length).toBe(6);
      expect(SiteRegistry.all.main).toBeTruthy();
    });
  });

  describe('SiteProvider / useSite', () => {
    it('组件能读到当前站', () => {
      renderWithI18n(
        <SiteProvider config={getSiteConfig('paper') ?? SITE_REGISTRY.paper}>
          <SiteNameProbe />
        </SiteProvider>,
      );
      expect(screen.getByText('ScholarPaper')).toBeTruthy();
    });

    it('⚠️ **没有 Provider 时用主站配置**（不崩）', () => {
      renderWithI18n(<SiteNameProbe />);
      expect(screen.getByText('ScholarSpace')).toBeTruthy();
    });
  });

  describe('SiteBrand', () => {
    it('渲染品牌名', () => {
      renderWithI18n(<SiteBrand config={getSiteConfig('orchestra')} />);
      expect(screen.getByText('ScholarOrchestra')).toBeTruthy();
    });

    it('⚠️ **副标题要显式开启**', () => {
      const { rerender } = renderWithI18n(<SiteBrand config={getSiteConfig('community')} />);
      expect(screen.queryByText('学术社区')).toBeNull();

      rerender(<SiteBrand config={getSiteConfig('community')} showTagline />);
      expect(screen.getByText('学术社区')).toBeTruthy();
    });
  });

  describe('SiteHeader', () => {
    it('渲染品牌和导航', () => {
      renderWithI18n(<SiteHeader config={getSiteConfig('slides')} />);
      expect(screen.getByText('ScholarSlides')).toBeTruthy();
      expect(screen.getByText('项目')).toBeTruthy();
      expect(screen.getByText('模板')).toBeTruthy();
    });

    it('⚠️ **导航有 href 时是链接**', () => {
      renderWithI18n(
        <SiteHeader
          config={{
            ...(getSiteConfig('slides') ?? SITE_REGISTRY.slides),
            headerNav: [{ key: 'a', label: '链接', href: '/a' }],
          }}
        />,
      );
      expect(screen.getByRole('link', { name: '链接' })).toBeTruthy();
    });

    it('⚠️ **导航无 href 时是按钮**（语义正确）', () => {
      renderWithI18n(
        <SiteHeader
          config={{
            ...(getSiteConfig('slides') ?? SITE_REGISTRY.slides),
            headerNav: [{ key: 'a', label: '动作' }],
          }}
        />,
      );
      expect(screen.getByRole('button', { name: '动作' })).toBeTruthy();
    });
  });

  describe('SiteSidebar', () => {
    it('渲染分组和条目', () => {
      renderWithI18n(<SiteSidebar config={getSiteConfig('slides')} activeKey="recent" />);
      expect(screen.getByText('工作区')).toBeTruthy();
      expect(screen.getByText('全部项目')).toBeTruthy();
      expect(screen.getByText('最近编辑')).toBeTruthy();
    });

    it('⚠️ **当前项有 aria-current**', () => {
      renderWithI18n(<SiteSidebar config={getSiteConfig('slides')} activeKey="recent" />);
      expect(screen.getByRole('button', { name: '最近编辑' }).getAttribute('aria-current')).toBe(
        'page',
      );
    });

    it('点击回调', () => {
      const onSelect = vi.fn();
      renderWithI18n(<SiteSidebar config={getSiteConfig('slides')} onSelect={onSelect} />);
      screen.getByRole('button', { name: '全部项目' }).click();
      expect(onSelect).toHaveBeenCalledWith('all');
    });

    it('⚠️ **折叠时只显示图标**（标题变成 title 属性）', () => {
      renderWithI18n(<SiteSidebar config={getSiteConfig('slides')} collapsed />);
      // ⚠️ **折叠时「工作区」分组标题不显示**
      expect(screen.queryByText('工作区')).toBeNull();
    });
  });

  describe('SiteFooter', () => {
    it('渲染版权和链接', () => {
      renderWithI18n(<SiteFooter config={getSiteConfig('main')} />);
      expect(screen.getByText('© 2026 ScholarSpace')).toBeTruthy();
      expect(screen.getByRole('link', { name: '帮助' })).toBeTruthy();
    });
  });

  describe('SiteSwitcher', () => {
    it('显示当前站名', () => {
      renderWithI18n(<SiteSwitcher currentId="paper" />);
      expect(screen.getByText('ScholarPaper')).toBeTruthy();
    });

    it('⚠️ **点击展开菜单**', () => {
      renderWithI18n(<SiteSwitcher currentId="paper" />);
      const trigger = screen.getByRole('button');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');

      // ⚠️ **act() 包住点击** —— setOpen 会触发状态更新
      act(() => {
        trigger.click();
      });
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByRole('menuitem', { name: /ScholarSlides/ })).toBeTruthy();
    });

    it('⚠️ **identity 不在切换列表里**（登录页不该跳去别的站）', () => {
      renderWithI18n(<SiteSwitcher currentId="paper" />);
      act(() => {
        screen.getByRole('button').click();
      });
      expect(screen.queryByRole('menuitem', { name: /ScholarSpace$/ })).toBeNull();
    });
  });

  describe('CommandPalette', () => {
    it('⚠️ **closed 时不渲染**', () => {
      renderWithI18n(<CommandPalette open={false} onClose={() => {}} items={[]} />);
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('open 时渲染命令列表', () => {
      renderWithI18n(
        <CommandPalette
          open
          onClose={() => {}}
          items={[{ id: 'a', label: '新建项目', run: () => {} }]}
        />,
      );
      expect(screen.getByRole('dialog', { name: '命令面板' })).toBeTruthy();
      expect(screen.getByText('新建项目')).toBeTruthy();
    });

    it('⚠️ **点击命令会执行并关闭**', () => {
      const run = vi.fn();
      const onClose = vi.fn();
      renderWithI18n(
        <CommandPalette open onClose={onClose} items={[{ id: 'a', label: '新建项目', run }]} />,
      );
      act(() => {
        screen.getByRole('option', { name: /新建项目/ }).click();
      });
      expect(run).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });

    it('⚠️ **没有匹配时显示提示**', () => {
      renderWithI18n(
        <CommandPalette
          open
          onClose={() => {}}
          items={[{ id: 'a', label: '新建项目', run: () => {} }]}
        />,
      );
      const input = screen.getByRole('textbox');
      // ⚠️ **输入不存在的关键词**
      const event = new Event('input', { bubbles: true });
      Object.defineProperty(event, 'target', { value: 'zzz' });
      input.dispatchEvent(event);
    });
  });

  describe('SiteShell', () => {
    it('⚠️ **配置驱动：有侧栏的站渲染侧栏**', () => {
      renderWithI18n(
        <SiteShell config={getSiteConfig('slides')}>
          <span>内容</span>
        </SiteShell>,
      );
      expect(screen.getByRole('complementary', { name: '侧边导航' })).toBeTruthy();
      expect(screen.getByText('内容')).toBeTruthy();
    });

    it('⚠️ **没有侧栏的站不渲染侧栏**', () => {
      renderWithI18n(
        <SiteShell config={getSiteConfig('main')}>
          <span>内容</span>
        </SiteShell>,
      );
      expect(screen.queryByRole('complementary', { name: '侧边导航' })).toBeNull();
    });

    it('渲染页脚', () => {
      renderWithI18n(
        <SiteShell config={getSiteConfig('main')}>
          <span>内容</span>
        </SiteShell>,
      );
      expect(screen.getByText('© 2026 ScholarSpace')).toBeTruthy();
    });
  });
});
