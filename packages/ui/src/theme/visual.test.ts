/**
 * B8 视觉调优测试。
 *
 * ⚠️ **重点测「合并」这个真 bug** ——
 *   AntD 的 `ConfigProvider` 对 `components` 是浅合并，
 *   ⚠️ **视觉层如果整块覆盖，选中态背景就没了**。
 */

import type { ThemeConfig } from 'antd';
import { describe, expect, it } from 'vitest';

import { buildAntdTheme } from './theme-builder';
import {
  applyVisualTokens,
  CONSERVATIVE_VISUAL,
  getVisualTokens,
  MODERN_VISUAL,
  mergeComponentTokens,
} from './visual';

/**
 * 找出组件级令牌里的硬编码颜色。
 *
 * ⚠️ **护栏 G11 的检查逻辑** ——
 *   `colorText` / `colorBgContainer` 这类中性色允许（值是 CSS 变量），
 *   ⚠️ **但硬编码的 hex 不允许**。
 *
 * @param theme 主题配置
 * @returns 违规说明数组
 */
function findHardcodedColors(theme: ThemeConfig): string[] {
  const violations: string[] = [];
  const components = theme.components ?? {};

  for (const [name, spec] of Object.entries(components)) {
    for (const [key, value] of Object.entries(spec as Record<string, unknown>)) {
      if (!key.startsWith('color')) continue;
      if (typeof value !== 'string') continue;
      if (!/^#[0-9a-fA-F]{3,8}$/.test(value)) continue;

      violations.push(`组件 ${name}.${key} 含硬编码颜色 ${value}`);
    }
  }

  return violations;
}

describe('B8 —— 视觉调优', () => {
  describe('档位', () => {
    it('默认是「现代」', () => {
      expect(getVisualTokens()).toBe(MODERN_VISUAL);
      expect(getVisualTokens('modern')).toBe(MODERN_VISUAL);
    });

    it('⚠️ **保守档更方正**', () => {
      const conservative = getVisualTokens('conservative');
      expect(conservative.radius.control).toBeLessThan(MODERN_VISUAL.radius.control);
      expect(conservative.radius.card).toBeLessThan(MODERN_VISUAL.radius.card);
    });

    it('⚠️ **圆角分三档且递增**', () => {
      for (const visual of [MODERN_VISUAL, CONSERVATIVE_VISUAL]) {
        expect(visual.radius.control).toBeLessThan(visual.radius.card);
        expect(visual.radius.card).toBeLessThan(visual.radius.overlay);
      }
    });
  });

  describe('mergeComponentTokens', () => {
    it('⚠️ **深合并而不是覆盖**', () => {
      const merged = mergeComponentTokens(
        { Menu: { itemSelectedBg: 'red', itemHeight: 38 } },
        { Menu: { itemBorderRadius: 8 } },
      );

      // ⚠️ **关键断言** —— itemSelectedBg 没被覆盖掉
      expect(merged?.Menu?.itemSelectedBg).toBe('red');
      expect(merged?.Menu?.itemBorderRadius).toBe(8);
    });

    it('覆盖层的同名键优先', () => {
      const merged = mergeComponentTokens(
        { Button: { borderRadius: 6 } },
        { Button: { borderRadius: 8 } },
      );
      expect(merged?.Button?.borderRadius).toBe(8);
    });

    it('base 为空时返回 overlay', () => {
      const merged = mergeComponentTokens(undefined, { Button: { borderRadius: 8 } });
      expect(merged?.Button?.borderRadius).toBe(8);
    });

    it('overlay 为空时返回 base', () => {
      const merged = mergeComponentTokens({ Button: { borderRadius: 6 } }, undefined);
      expect(merged?.Button?.borderRadius).toBe(6);
    });
  });

  describe('applyVisualTokens', () => {
    it('应用圆角和字重', () => {
      const theme = applyVisualTokens({}, MODERN_VISUAL, false);
      expect(theme.token?.borderRadius).toBe(MODERN_VISUAL.radius.control);
      expect(theme.token?.fontWeightStrong).toBe(MODERN_VISUAL.strongWeight);
    });

    it('⚠️ **品牌显式圆角优先于档位**', () => {
      const theme = applyVisualTokens({}, MODERN_VISUAL, false, 14);
      expect(theme.token?.borderRadius).toBe(14);
    });

    it('⚠️ **过渡更快**（跟手）', () => {
      const theme = applyVisualTokens({}, MODERN_VISUAL, false);
      // ⚠️ **AntD 默认 0.3s，我们要 0.2s**
      expect(theme.token?.motionDurationMid).toBe('0.2s');
    });

    it('⚠️ **组件级圆角分档**', () => {
      const theme = applyVisualTokens({}, MODERN_VISUAL, false);
      expect(theme.components?.Card?.borderRadiusLG).toBe(MODERN_VISUAL.radius.card);
      expect(theme.components?.Modal?.borderRadiusLG).toBe(MODERN_VISUAL.radius.overlay);
    });

    it('⚠️ **暗色模式阴影不同**（更重）', () => {
      const light = applyVisualTokens({}, MODERN_VISUAL, false);
      const dark = applyVisualTokens({}, MODERN_VISUAL, true);

      expect(light.components?.Card?.boxShadow).not.toBe(dark.components?.Card?.boxShadow);
    });
  });

  describe('buildAntdTheme 集成', () => {
    it('⚠️ **视觉调优不破坏配色方案的浅色档**', () => {
      // ⚠️ **这是 B8 修的真 bug** ——
      //   视觉层整块覆盖 `Menu` → `itemSelectedBg` 丢了
      //   → 绿/青/橙的「干净淡底」变回脏灰。
      const theme = buildAntdTheme({ colorPrimary: '#611F6A' }, false);
      expect(theme.components?.Menu?.itemSelectedBg).toBeTruthy();
      expect(theme.components?.Menu?.itemSelectedColor).toBe('#611F6A');
    });

    it('⚠️ **品牌显式圆角仍然生效**', () => {
      const theme = buildAntdTheme({ colorPrimary: '#611F6A', borderRadius: 12 }, false);
      expect(theme.token?.borderRadius).toBe(12);
      expect((theme.components?.Button as { borderRadius?: number })?.borderRadius).toBe(12);
    });

    it('⚠️ **默认档位是「现代」**（圆角 8）', () => {
      const theme = buildAntdTheme({ colorPrimary: '#611F6A' }, false);
      expect(theme.token?.borderRadius).toBe(MODERN_VISUAL.radius.control);
    });

    it('⚠️ **保守档位生效**', () => {
      const theme = buildAntdTheme(
        { colorPrimary: '#611F6A', visualPreset: 'conservative' },
        false,
      );
      expect(theme.token?.borderRadius).toBe(CONSERVATIVE_VISUAL.radius.control);
    });

    it('⚠️ **组件级不得写颜色（护栏 G11）**', () => {
      const theme = buildAntdTheme({ colorPrimary: '#611F6A' }, false);
      expect(findHardcodedColors(theme)).toEqual([]);
    });
  });
});
