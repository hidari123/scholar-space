import { act, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithI18n } from '../../test-utils';
import {
  Card,
  DataTable,
  Drawer,
  EmptyState,
  Illustration,
  Modal,
  ResultPage,
  SuccessCheck,
  ToastProvider,
  useToast,
} from './index';

/* *
 * 内部—— 没有 Provider 时读 useToast。
 */
function ToastProbeWithoutProvider() {
  const toast = useToast();
  return <span>{typeof toast.show}</span>;
}

/* *
 * 内部—— 触发一条普通提示。
 */
function ToastProbe() {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show({ content: '已保存' })}>
      触发
    </button>
  );
}

/* *
 * 内部—— 触发一条带撤销的提示。
 */
function ToastUndoProbe() {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show({ content: '已删除', onUndo: () => {} })}>
      触发
    </button>
  );
}

describe('L3 复合组件', () => {
  describe('EmptyState', () => {
    it('渲染文案', () => {
      renderWithI18n(<EmptyState title="还没有项目" description="创建一个开始吧" />);
      expect(screen.getByText('还没有项目')).toBeTruthy();
      expect(screen.getByText('创建一个开始吧')).toBeTruthy();
    });

    it(' **有 illustration 时加载对应图片**', () => {
      const { container } = renderWithI18n(<EmptyState illustration="empty-list" title="空的" />);
      const image = container.querySelector('img');
      expect(image).toBeTruthy();
      // **路径里要有配色和场景**
      expect(image?.getAttribute('src')).toContain('empty-list.webp');
    });

    it(' **没给 illustration 时用默认的空态插画**', () => {
      // **实测踩过：空数据的时候「没有插画」**——
      // **之前不给 `illustration` 就不渲染 `<img>`**，
      // **于是空态只有一行字**，**看着很「空」**。
      // **现在默认给一张 `empty-list`**。
      const { container } = renderWithI18n(<EmptyState title="空的" />);
      const image = container.querySelector('img');
      expect(image).toBeTruthy();
      expect(image?.getAttribute('src')).toContain('empty-list.webp');
    });

    it(' **插画是装饰性的**（空 alt，避免读屏重复念）', () => {
      const { container } = renderWithI18n(<EmptyState illustration="empty-list" title="空的" />);
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('');
      expect(image?.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('Illustration', () => {
    it('按当前配色加载', () => {
      const { container } = renderWithI18n(<Illustration scene="not-found" />);
      const src = container.querySelector('img')?.getAttribute('src') ?? '';
      // **默认是 aurora（极光紫）**
      expect(src).toContain('aurora');
    });
  });

  describe('Card', () => {
    it('渲染标题和内容', () => {
      renderWithI18n(
        <Card title="论文卡片">
          <span>内容</span>
        </Card>,
      );
      expect(screen.getByText('论文卡片')).toBeTruthy();
      expect(screen.getByText('内容')).toBeTruthy();
    });

    it('可点击时是 button 语义', () => {
      const onClick = vi.fn();
      renderWithI18n(<Card onClick={onClick}>点击</Card>);
      screen.getByText('点击').click();
      expect(onClick).toHaveBeenCalled();
    });
  });

  describe('Modal', () => {
    it('open 时渲染内容', () => {
      renderWithI18n(
        <Modal open title="标题" onCancel={() => {}}>
          内容
        </Modal>,
      );
      expect(screen.getByText('标题')).toBeTruthy();
      expect(screen.getByText('内容')).toBeTruthy();
    });

    it('closed 时不渲染', () => {
      renderWithI18n(
        <Modal open={false} title="标题" onCancel={() => {}}>
          内容
        </Modal>,
      );
      expect(screen.queryByText('标题')).toBeNull();
    });
  });

  describe('Drawer', () => {
    it('open 时渲染', () => {
      renderWithI18n(
        <Drawer open title="抽屉标题" onClose={() => {}}>
          内容
        </Drawer>,
      );
      expect(screen.getByText('抽屉标题')).toBeTruthy();
    });
  });

  describe('DataTable', () => {
    it('渲染列和数据', () => {
      renderWithI18n(
        <DataTable
          columns={[{ title: '名称', dataIndex: 'name' }]}
          dataSource={[{ id: '1', name: '第一项' }]}
          rowKey="id"
        />,
      );
      expect(screen.getByText('名称')).toBeTruthy();
      expect(screen.getByText('第一项')).toBeTruthy();
    });

    it(' **空数据时显示插画空态**', () => {
      renderWithI18n(
        <DataTable
          columns={[{ title: '名称', dataIndex: 'name' }]}
          dataSource={[]}
          rowKey="id"
          empty={{ illustration: 'empty-list', title: '还没有数据' }}
        />,
      );
      expect(screen.getByText('还没有数据')).toBeTruthy();
      const image = document.querySelector('img');
      expect(image?.getAttribute('src')).toContain('empty-list.webp');
    });
  });

  describe('ResultPage', () => {
    it(' **status=404 自动选 not-found 插画**', () => {
      const { container } = renderWithI18n(<ResultPage status="404" title="页面不存在" />);
      const src = container.querySelector('img')?.getAttribute('src') ?? '';
      expect(src).toContain('not-found.webp');
    });

    it(' **status=500 自动选 server-error 插画**', () => {
      const { container } = renderWithI18n(<ResultPage status="500" title="服务器错误" />);
      const src = container.querySelector('img')?.getAttribute('src') ?? '';
      expect(src).toContain('server-error.webp');
    });

    it('显式给的 illustration 优先', () => {
      const { container } = renderWithI18n(
        <ResultPage status="404" illustration="offline" title="离线" />,
      );
      const src = container.querySelector('img')?.getAttribute('src') ?? '';
      expect(src).toContain('offline.webp');
    });
  });

  describe('SuccessCheck', () => {
    it('渲染 SVG 打勾', () => {
      const { container } = renderWithI18n(<SuccessCheck />);
      expect(container.querySelector('svg')).toBeTruthy();
    });
  });

  describe('Toast', () => {
    it(' **没有 Provider 时不崩**', () => {
      renderWithI18n(<ToastProbeWithoutProvider />);
      expect(screen.getByText('function')).toBeTruthy();
    });

    it('Provider 里能显示提示', () => {
      renderWithI18n(
        <ToastProvider>
          <ToastProbe />
        </ToastProvider>,
      );
      // **act() 包住点击**—— toast.show() 会触发状态更新，
      //    不包的话 React 会警告「not wrapped in act(...)」
      act(() => {
        screen.getByRole('button', { name: '触发' }).click();
      });
      expect(screen.getByText('已保存')).toBeTruthy();
    });

    it(' **带撤销的提示显示撤销按钮**', () => {
      renderWithI18n(
        <ToastProvider>
          <ToastUndoProbe />
        </ToastProvider>,
      );
      act(() => {
        screen.getByRole('button', { name: '触发' }).click();
      });
      expect(screen.getByRole('button', { name: '撤销' })).toBeTruthy();
    });
  });
});
