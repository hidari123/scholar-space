import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CardList } from './gestures';
import {
  BREAKPOINTS,
  MOBILE_MAX_WIDTH,
  SafeArea,
  useBreakpoint,
  useIsMobile,
  useViewportWidth,
} from './index';

/**
 * 内部 —— 显示视口宽度。
 */
function WidthProbe() {
  return <span>{useViewportWidth()}</span>;
}

/**
 * 内部 —— 显示当前断点。
 */
function BreakpointProbe() {
  const state = useBreakpoint();
  return <span>{state.current}</span>;
}

/**
 * 内部 —— 显示断点的布尔判断。
 */
function BreakpointFlagsProbe() {
  const state = useBreakpoint();
  return (
    <span>
      {state.isMobile ? 'mobile' : 'desktop'}-{state.isWide ? 'wide' : 'normal'}
    </span>
  );
}

/**
 * 内部 —— 显示是否移动端。
 */
function IsMobileProbe() {
  return <span>{useIsMobile() ? 'mobile' : 'desktop'}</span>;
}

describe('L6 移动端', () => {
  describe('断点', () => {
    it('⚠️ **和 AntD 对齐**', () => {
      // ⚠️ **AntD 的断点** —— 我们必须一样，
      //    否则 `Row`/`Col` 的 span 和我们的判断会打架。
      expect(BREAKPOINTS.sm).toBe(576);
      expect(BREAKPOINTS.md).toBe(768);
      expect(BREAKPOINTS.lg).toBe(992);
      expect(BREAKPOINTS.xl).toBe(1200);
      expect(BREAKPOINTS.xxl).toBe(1600);
    });

    it('⚠️ **移动端阈值是 768px**（平板竖屏也算移动端）', () => {
      expect(MOBILE_MAX_WIDTH).toBe(768);
    });
  });

  describe('useViewportWidth', () => {
    it('返回视口宽度', () => {
      render(<WidthProbe />);
      // ⚠️ **jsdom 默认 1024**
      expect(screen.getByText('1024')).toBeTruthy();
    });
  });

  describe('useBreakpoint', () => {
    it('⚠️ **1024px = 桌面端**', () => {
      render(<BreakpointProbe />);
      expect(screen.getByText('lg')).toBeTruthy();
    });

    it('⚠️ **暴露 isMobile / isDesktop 等判断**', () => {
      render(<BreakpointFlagsProbe />);
      expect(screen.getByText('desktop-normal')).toBeTruthy();
    });
  });

  describe('useIsMobile', () => {
    it('桌面端返回 false', () => {
      render(<IsMobileProbe />);
      expect(screen.getByText('desktop')).toBeTruthy();
    });
  });

  describe('SafeArea', () => {
    it('渲染子元素', () => {
      render(
        <SafeArea>
          <span>内容</span>
        </SafeArea>,
      );
      expect(screen.getByText('内容')).toBeTruthy();
    });
  });

  describe('CardList', () => {
    it('⚠️ **渲染所有项**', () => {
      render(
        <CardList
          items={[
            { key: '1', title: '第一项', subtitle: '副标题' },
            { key: '2', title: '第二项' },
          ]}
        />,
      );
      expect(screen.getByText('第一项')).toBeTruthy();
      expect(screen.getByText('副标题')).toBeTruthy();
      expect(screen.getByText('第二项')).toBeTruthy();
    });

    it('⚠️ **可点击的项是 button**（键盘可用）', () => {
      const onClick = vi.fn();
      render(<CardList items={[{ key: '1', title: '可点', onClick }]} />);
      screen.getByRole('button', { name: /可点/ }).click();
      expect(onClick).toHaveBeenCalled();
    });

    it('⚠️ **不可点击的项不是 button**', () => {
      render(<CardList items={[{ key: '1', title: '不可点' }]} />);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('⚠️ **空列表显示空态**', () => {
      render(<CardList items={[]} empty={<span>没有内容</span>} />);
      expect(screen.getByText('没有内容')).toBeTruthy();
    });
  });
});
