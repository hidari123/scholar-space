import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  AuthPage,
  DashboardPage,
  DetailPage,
  EditorPage,
  FormPage,
  ListPage,
  SettingsPage,
} from './index';

describe('L4 页面骨架', () => {
  describe('ListPage', () => {
    it('渲染标题和描述', () => {
      render(<ListPage title="项目列表" description="所有项目" />);
      expect(screen.getByText('项目列表')).toBeTruthy();
      expect(screen.getByText('所有项目')).toBeTruthy();
    });

    it('渲染工具栏', () => {
      render(<ListPage title="列表" toolbar={<span>工具栏内容</span>} />);
      expect(screen.getByText('工具栏内容')).toBeTruthy();
    });

    it('渲染主操作区', () => {
      render(<ListPage title="列表" actions={<button type="button">新建</button>} />);
      expect(screen.getByRole('button', { name: '新建' })).toBeTruthy();
    });

    it('渲染内容', () => {
      render(
        <ListPage title="列表">
          <span>列表项</span>
        </ListPage>,
      );
      expect(screen.getByText('列表项')).toBeTruthy();
    });

    it(' **空态会真的渲染出来**（含插画）', () => {
      const { container } = render(
        <ListPage title="列表" empty={{ illustration: 'empty-list', title: '还没有项目' }} />,
      );
      expect(screen.getByText('还没有项目')).toBeTruthy();
      const image = container.querySelector('img');
      expect(image?.getAttribute('src')).toContain('empty-list.webp');
    });

    it(' **有内容时不显示空态**', () => {
      render(
        <ListPage title="列表" empty={{ title: '空的' }}>
          <span>有内容</span>
        </ListPage>,
      );
      expect(screen.queryByText('空的')).toBeNull();
    });

    it('渲染分页', () => {
      render(<ListPage title="列表" pagination={<span>分页器</span>} />);
      expect(screen.getByText('分页器')).toBeTruthy();
    });

    it('渲染底部操作栏', () => {
      render(<ListPage title="列表" footer={<button type="button">批量操作</button>} />);
      expect(screen.getByRole('button', { name: '批量操作' })).toBeTruthy();
    });
  });

  describe('DetailPage', () => {
    it('渲染标题', () => {
      render(<DetailPage title="论文详情" />);
      expect(screen.getByText('论文详情')).toBeTruthy();
    });

    it('渲染面包屑', () => {
      render(<DetailPage title="详情" breadcrumb={<span>首页 / 详情</span>} />);
      expect(screen.getByText('首页 / 详情')).toBeTruthy();
    });

    it('渲染侧栏', () => {
      render(<DetailPage title="详情" aside={<span>侧栏内容</span>} />);
      expect(screen.getByText('侧栏内容')).toBeTruthy();
    });

    it('渲染操作区', () => {
      render(<DetailPage title="详情" actions={<button type="button">编辑</button>} />);
      expect(screen.getByRole('button', { name: '编辑' })).toBeTruthy();
    });
  });

  describe('FormPage', () => {
    it('渲染标题和表单', () => {
      render(
        <FormPage title="创建项目">
          <input aria-label="项目名" />
        </FormPage>,
      );
      expect(screen.getByText('创建项目')).toBeTruthy();
      expect(screen.getByRole('textbox', { name: '项目名' })).toBeTruthy();
    });

    it('渲染底部操作栏', () => {
      render(
        <FormPage title="表单" footer={<button type="button">保存</button>}>
          <span>内容</span>
        </FormPage>,
      );
      expect(screen.getByRole('button', { name: '保存' })).toBeTruthy();
    });

    it(' **提交中显示加载指示**', () => {
      render(
        <FormPage title="表单" submitting footer={<span>操作</span>}>
          <span>内容</span>
        </FormPage>,
      );
      /**
       * 底部操作栏走 Portal（挂在 `document.body` 下），
       * 所以要在 `document` 里查，不能查 `container`。
       */
      expect(document.querySelector('.ant-spin')).toBeTruthy();
    });
  });

  describe('DashboardPage', () => {
    it('渲染指标卡', () => {
      render(
        <DashboardPage
          title="总览"
          stats={[
            { label: '项目数', value: 12 },
            { label: '论文数', value: 340 },
          ]}
        />,
      );
      expect(screen.getByText('项目数')).toBeTruthy();
      expect(screen.getByText('12')).toBeTruthy();
      expect(screen.getByText('340')).toBeTruthy();
    });

    it(' **趋势有涨跌方向和颜色**', () => {
      render(
        <DashboardPage
          title="总览"
          stats={[
            { label: '增长', value: 10, trend: 5 },
            { label: '下降', value: 3, trend: -2 },
          ]}
        />,
      );
      expect(screen.getByText(/↑/)).toBeTruthy();
      expect(screen.getByText(/↓/)).toBeTruthy();
    });

    it('渲染图表区和列表区', () => {
      render(<DashboardPage title="总览" charts={<span>图表</span>} list={<span>列表</span>} />);
      expect(screen.getByText('图表')).toBeTruthy();
      expect(screen.getByText('列表')).toBeTruthy();
    });
  });

  describe('EditorPage', () => {
    it('渲染标题', () => {
      render(<EditorPage title="演示文稿.pptx" />);
      expect(screen.getByText('演示文稿.pptx')).toBeTruthy();
    });

    it('渲染三栏（工具/画布/属性）', () => {
      render(
        <EditorPage
          title="文件"
          leftPanel={<span>工具面板</span>}
          rightPanel={<span>属性面板</span>}
          statusBar={<span>状态栏</span>}
        >
          <span>画布</span>
        </EditorPage>,
      );
      expect(screen.getByText('工具面板')).toBeTruthy();
      expect(screen.getByText('画布')).toBeTruthy();
      expect(screen.getByText('属性面板')).toBeTruthy();
      expect(screen.getByText('状态栏')).toBeTruthy();
    });
  });

  describe('SettingsPage', () => {
    it('渲染分组导航', () => {
      render(
        <SettingsPage
          title="设置"
          sections={[
            { key: 'general', label: '通用' },
            { key: 'appearance', label: '外观' },
          ]}
          activeSection="general"
        />,
      );
      expect(screen.getByRole('button', { name: '通用' })).toBeTruthy();
      expect(screen.getByRole('button', { name: '外观' })).toBeTruthy();
    });

    it(' **当前分组有 aria-current**', () => {
      render(
        <SettingsPage
          title="设置"
          sections={[{ key: 'general', label: '通用' }]}
          activeSection="general"
        />,
      );
      expect(screen.getByRole('button', { name: '通用' }).getAttribute('aria-current')).toBe(
        'page',
      );
    });
  });

  describe('AuthPage', () => {
    it('渲染品牌和表单', () => {
      render(
        <AuthPage brand={<span>ScholarSpace</span>}>
          <input aria-label="邮箱" />
        </AuthPage>,
      );
      expect(screen.getByText('ScholarSpace')).toBeTruthy();
      expect(screen.getByRole('textbox', { name: '邮箱' })).toBeTruthy();
    });

    it('渲染右上角（语言切换）', () => {
      render(
        <AuthPage topRight={<button type="button">EN</button>}>
          <span>表单</span>
        </AuthPage>,
      );
      expect(screen.getByRole('button', { name: 'EN' })).toBeTruthy();
    });

    it('渲染页脚', () => {
      render(
        <AuthPage footer={<span>© 2026 ScholarSpace</span>}>
          <span>表单</span>
        </AuthPage>,
      );
      expect(screen.getByText('© 2026 ScholarSpace')).toBeTruthy();
    });
  });
});
