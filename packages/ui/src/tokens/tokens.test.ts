import { describe, expect, it } from 'vitest';
import {
  control,
  fontSize,
  lineHeight,
  MIN_TOUCH_TARGET,
  MOBILE_MIN_INPUT_FONT_SIZE,
  radius,
  space,
  zIndex,
} from '../index';

describe('设计令牌', () => {
  describe('间距', () => {
    it('全部是 4px 的倍数', () => {
      for (const value of Object.values(space)) {
        expect(value % 4).toBe(0);
      }
    });

    it('严格递增', () => {
      const values = Object.values(space);
      for (let index = 1; index < values.length; index += 1) {
        expect(values[index]).toBeGreaterThan(values[index - 1] as number);
      }
    });
  });

  describe('字号', () => {
    it('严格递增', () => {
      const values = Object.values(fontSize);
      for (let index = 1; index < values.length; index += 1) {
        expect(values[index]).toBeGreaterThan(values[index - 1] as number);
      }
    });

    it('⚠️ 移动端输入框字号 ≥ 16px（iOS 会自动放大）', () => {
      expect(MOBILE_MIN_INPUT_FONT_SIZE).toBeGreaterThanOrEqual(16);
      // ⚠️ **正文以下的字号不能用于移动端输入框**
      expect(fontSize.body).toBeLessThan(MOBILE_MIN_INPUT_FONT_SIZE);
      expect(fontSize['body-lg']).toBeLessThan(MOBILE_MIN_INPUT_FONT_SIZE);
    });

    it('行高是倍数不是 px', () => {
      for (const value of Object.values(lineHeight)) {
        expect(value).toBeGreaterThan(1);
        expect(value).toBeLessThan(2);
      }
    });
  });

  describe('控件尺寸', () => {
    it('⚠️ 主操作按钮 ≥ 44px（移动端触控规范）', () => {
      expect(control.xl).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    });

    it('⚠️ 默认尺寸 36px（和 AntD 一致）', () => {
      expect(control.lg).toBe(36);
    });

    it('严格递增', () => {
      const values = Object.values(control);
      for (let index = 1; index < values.length; index += 1) {
        expect(values[index]).toBeGreaterThan(values[index - 1] as number);
      }
    });
  });

  describe('圆角', () => {
    it('full 是胶囊', () => {
      expect(radius.full).toBeGreaterThan(100);
    });
  });

  describe('层级', () => {
    it('⚠️ 顺序正确（下层必须小于上层）', () => {
      // ⚠️ **这个顺序错了会出现「模态框被下拉菜单盖住」的 bug**
      expect(zIndex.base).toBeLessThan(zIndex.raised);
      expect(zIndex.raised).toBeLessThan(zIndex.sticky);
      expect(zIndex.sticky).toBeLessThan(zIndex.dropdown);
      expect(zIndex.dropdown).toBeLessThan(zIndex.popover);
      expect(zIndex.popover).toBeLessThan(zIndex.header);
      expect(zIndex.header).toBeLessThan(zIndex.dragging);
      expect(zIndex.dragging).toBeLessThan(zIndex.modal);
      expect(zIndex.modal).toBeLessThan(zIndex.drawer);
      expect(zIndex.drawer).toBeLessThan(zIndex.bottomSheet);
      expect(zIndex.bottomSheet).toBeLessThan(zIndex.toast);
      expect(zIndex.toast).toBeLessThan(zIndex.notification);
      expect(zIndex.notification).toBeLessThan(zIndex.command);
    });

    it('⚠️ 下拉/气泡要盖过 AntD 的 1050 基准', () => {
      expect(zIndex.dropdown).toBeGreaterThanOrEqual(1050);
      expect(zIndex.popover).toBeGreaterThanOrEqual(1060);
    });
  });
});
