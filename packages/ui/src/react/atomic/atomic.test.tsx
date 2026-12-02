import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  Avatar,
  Badge,
  Code,
  Divider,
  Icon,
  IconButton,
  Kbd,
  Progress,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tag,
} from './index';

describe('L1 原子组件', () => {
  describe('Icon', () => {
    it('有 label 时可被辅助技术识别', () => {
      render(<Icon icon={<span>x</span>} label="搜索" />);
      const icon = screen.getByRole('img', { name: '搜索' });
      expect(icon).toBeTruthy();
    });

    it(' 没有 label 时标记为装饰性（不打扰屏幕阅读器）', () => {
      const { container } = render(<Icon icon={<span>x</span>} />);
      expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
    });

    it('spinning 时加 ss-spin 类', () => {
      const { container } = render(<Icon icon={<span>x</span>} spinning />);
      expect(container.querySelector('.ss-spin')).toBeTruthy();
    });
  });

  describe('IconButton', () => {
    it(' 图标按钮必须有无障碍标签', () => {
      render(<IconButton icon={<span>x</span>} label="删除" />);
      expect(screen.getByRole('button', { name: '删除' })).toBeTruthy();
    });

    it('disabled 时不可点', () => {
      render(<IconButton icon={<span>x</span>} label="删除" disabled />);
      const button = screen.getByRole('button', { name: '删除' });
      expect(button.hasAttribute('disabled')).toBe(true);
    });
  });

  describe('Switch', () => {
    it('正确暴露选中状态', () => {
      render(<Switch checked onChange={() => {}} label="暗色模式" />);
      expect(screen.getByRole('switch', { name: '暗色模式' }).getAttribute('aria-checked')).toBe(
        'true',
      );
    });

    it('点击时切换', () => {
      let value = false;
      render(
        <Switch
          checked={value}
          onChange={(next) => {
            value = next;
          }}
          label="开关"
        />,
      );
      const button = screen.getByRole('switch');
      button.click();
      expect(value).toBe(true);
    });
  });

  describe('Progress', () => {
    it('条形形态暴露进度值', () => {
      render(<Progress percent={42} label="上传" />);
      const bar = screen.getByRole('progressbar', { name: '上传' });
      expect(bar.getAttribute('aria-valuenow')).toBe('42');
    });

    it(' 百分比被夹在 0-100', () => {
      render(<Progress percent={150} label="超了" />);
      expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100');
    });

    it('环形形态也暴露进度值', () => {
      render(<Progress percent={75} variant="ring" label="环形" />);
      expect(screen.getByRole('progressbar', { name: '环形' }).getAttribute('aria-valuenow')).toBe(
        '75',
      );
    });
  });

  describe('Skeleton', () => {
    it('多行时用 AntD 的 paragraph 渲染', () => {
      // **改用 AntD 的 `Skeleton` 之后 **，
      // ** 行的结构由 AntD 决定 **，
      // ** 我们只断言「渲染出来了」**。
      const { container } = render(<Skeleton variant="text" rows={3} />);
      expect(container.querySelector('.ant-skeleton-paragraph')).toBeTruthy();
    });
  });

  describe('Slider', () => {
    it('暴露数值', () => {
      render(<Slider value={30} onChange={() => {}} label="音量" />);
      // **改用 AntD 的 `Slider` 之后 **，
      // ** 它内部还是 `<input type="range">` **，
      // ** 但 `aria-label` 挂在容器上 **（** AntD 的实现 **）。
      expect(screen.getByLabelText('音量')).toBeTruthy();
    });
  });

  describe('其余', () => {
    it('Avatar 只渲染第一个字', () => {
      // 头像里放完整名字会挤爆小尺寸的头像，
      // 所以组件层只取第一个字符。
      render(<Avatar text="AB" />);
      expect(screen.getByText('A')).toBeTruthy();
      expect(screen.queryByText('AB')).toBeNull();
    });

    it('Badge 渲染计数', () => {
      render(
        <Badge content={5}>
          <span>内容</span>
        </Badge>,
      );
      expect(screen.getByText('5')).toBeTruthy();
    });

    it('Tag 渲染文案', () => {
      render(<Tag>标签</Tag>);
      expect(screen.getByText('标签')).toBeTruthy();
    });

    it('Kbd 渲染按键', () => {
      render(<Kbd>⌘K</Kbd>);
      expect(screen.getByText('⌘K')).toBeTruthy();
    });

    it('Code 行内模式', () => {
      const { container } = render(<Code>npm i</Code>);
      expect(container.querySelector('code')).toBeTruthy();
    });

    it('Divider 竖向模式用 AntD 的 vertical', () => {
      const { container } = render(<Divider direction="vertical" />);
      // **改用 AntD 的 `Divider` 之后 **，
      // ** 竖向是 `type="vertical"` **，** AntD 用 `<div class="ant-divider-vertical">` **。
      expect(container.querySelector('hr')).toBeNull();
      expect(container.querySelector('.ant-divider-vertical')).toBeTruthy();
    });

    it('Spinner 有 loading 状态播报', () => {
      render(<Spinner label="加载数据" />);
      expect(screen.getByRole('status', { name: '加载数据' })).toBeTruthy();
    });
  });
});
