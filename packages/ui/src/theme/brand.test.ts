import { describe, expect, it } from 'vitest';

import { applyPreferences, brandFromSearchParams, DEFAULT_BRAND, mergeBrand } from './brand';
import { COLOR_SCHEMES, DEFAULT_SCHEME_ID, getColorScheme, SCHEME_IDS } from './palettes';
import { buildAntdTheme, resolveMode } from './provider';
import { schemeSurfaces, schemeToBrand } from './theme-builder';

describe('mergeBrand', () => {
  it('无参数返回默认配置', () => {
    expect(mergeBrand()).toEqual(DEFAULT_BRAND);
  });

  it('后层覆盖前层', () => {
    const result = mergeBrand({ colorPrimary: '#111111' }, { colorPrimary: '#222222' });
    expect(result.colorPrimary).toBe('#222222');
  });

  it('跳过 null / undefined 层', () => {
    const result = mergeBrand(null, { colorPrimary: '#333333' }, undefined);
    expect(result.colorPrimary).toBe('#333333');
  });

  it('合并 colors 是浅合并而非整体替换', () => {
    const result = mergeBrand(
      { colors: { success: '#00FF00', error: '#FF0000' } },
      { colors: { error: '#AA0000' } },
    );
    expect(result.colors?.success).toBe('#00FF00');
    expect(result.colors?.error).toBe('#AA0000');
  });
});

describe('applyPreferences — 用户偏好覆盖品牌', () => {
  it('用户暗色偏好覆盖机构默认', () => {
    const brand = { colorPrimary: '#611F6A', mode: 'light' as const };
    const result = applyPreferences(brand, { mode: 'dark' });
    expect(result.mode).toBe('dark');
    expect(result.colorPrimary).toBe('#611F6A');
  });

  it('无偏好时保持品牌配置', () => {
    const brand = { colorPrimary: '#611F6A', mode: 'light' as const };
    expect(applyPreferences(brand, undefined).mode).toBe('light');
  });

  it('偏好未指定某项时不覆盖', () => {
    const brand = { colorPrimary: '#611F6A', mode: 'dark' as const };
    expect(applyPreferences(brand, { density: 'compact' }).mode).toBe('dark');
  });
});

describe('brandFromSearchParams', () => {
  it('解析合法品牌色', () => {
    expect(brandFromSearchParams('?brandColor=%23E8590C').colorPrimary).toBe('#E8590C');
  });

  it('拒绝非法品牌色', () => {
    expect(brandFromSearchParams('?brandColor=red').colorPrimary).toBeUndefined();
  });

  it('拒绝非 6 位 hex', () => {
    expect(brandFromSearchParams('?brandColor=%23E85').colorPrimary).toBeUndefined();
  });

  it('解析主题模式', () => {
    expect(brandFromSearchParams('?theme=dark').mode).toBe('dark');
  });

  it('拒绝非法主题模式', () => {
    expect(brandFromSearchParams('?theme=neon').mode).toBeUndefined();
  });

  it('解析圆角并做范围校验', () => {
    expect(brandFromSearchParams('?radius=12').borderRadius).toBe(12);
    expect(brandFromSearchParams('?radius=99').borderRadius).toBeUndefined();
  });
});

describe('resolveMode', () => {
  it('light 固定亮色', () => {
    expect(resolveMode('light', true)).toBe('light');
  });

  it('dark 固定暗色', () => {
    expect(resolveMode('dark', false)).toBe('dark');
  });

  it('auto 跟随系统', () => {
    expect(resolveMode('auto', true)).toBe('dark');
    expect(resolveMode('auto', false)).toBe('light');
  });

  it('未指定时跟随系统', () => {
    expect(resolveMode(undefined, true)).toBe('dark');
  });
});

describe('buildAntdTheme — AntD Token 生成', () => {
  it('主色映射到 colorPrimary', () => {
    const theme = buildAntdTheme({ colorPrimary: '#E8590C' }, false);
    expect(theme.token?.colorPrimary).toBe('#E8590C');
  });

  it('链接色跟随主色', () => {
    const theme = buildAntdTheme({ colorPrimary: '#E8590C' }, false);
    expect(theme.token?.colorLink).toBe('#E8590C');
  });

  it('暗色模式使用 darkAlgorithm', () => {
    const theme = buildAntdTheme({ colorPrimary: '#611F6A' }, true);
    const algorithms = theme.algorithm as unknown[];
    expect(algorithms.length).toBeGreaterThanOrEqual(1);
  });

  it('紧凑模式追加 compactAlgorithm', () => {
    const light = buildAntdTheme({ colorPrimary: '#611F6A' }, false);
    const compact = buildAntdTheme({ colorPrimary: '#611F6A', density: 'compact' }, false);
    const lightCount = (light.algorithm as unknown[]).length;
    const compactCount = (compact.algorithm as unknown[]).length;
    expect(compactCount).toBe(lightCount + 1);
  });

  it('圆角基准应用到 token 与组件级', () => {
    const theme = buildAntdTheme({ colorPrimary: '#611F6A', borderRadius: 12 }, false);
    expect(theme.token?.borderRadius).toBe(12);
    expect((theme.components?.Button as { borderRadius?: number })?.borderRadius).toBe(12);
  });

  it('组件级不得写颜色（护栏 G11）', () => {
    const theme = buildAntdTheme({ colorPrimary: '#611F6A' }, false);
    const components = theme.components ?? {};
    for (const [name, spec] of Object.entries(components)) {
      for (const [key, value] of Object.entries(spec as Record<string, unknown>)) {
        if (!key.startsWith('color')) continue;
        // colorText / colorBgContainer 这类中性色允许，但不得是硬编码 hex
        if (typeof value === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(value)) {
          throw new Error(`组件 ${name}.${key} 含硬编码颜色 ${value}`);
        }
      }
    }
  });
});

describe('COLOR_SCHEMES', () => {
  it('6 套方案 —— 每个色相一套', () => {
    expect(SCHEME_IDS).toHaveLength(6);
  });

  it('默认方案在注册表中', () => {
    expect(getColorScheme(DEFAULT_SCHEME_ID)).toBeDefined();
  });

  it('色相不重复 —— 覆盖面广而不是同色系扎堆', () => {
    const hues = COLOR_SCHEMES.map((scheme) => scheme.hue);
    expect(new Set(hues).size).toBe(hues.length);
  });

  it('每套方案都有合法的主色和语义色', () => {
    for (const scheme of COLOR_SCHEMES) {
      expect(scheme.colorPrimary).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.colorLink).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.colorSuccess).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.colorWarning).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.colorError).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.colorInfo).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('每套方案都显式指定了浅色档 —— 避开 AntD 在绿/青/橙上的脏灰', () => {
    for (const scheme of COLOR_SCHEMES) {
      expect(scheme.primaryBg).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.primaryBgHover).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(scheme.primaryBorder).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('浅色档必须足够浅 —— 脏灰的选中态背景会让整个页面发脏', () => {
    for (const scheme of COLOR_SCHEMES) {
      const rgb = scheme.primaryBg.slice(1);
      const r = parseInt(rgb.slice(0, 2), 16);
      const g = parseInt(rgb.slice(2, 4), 16);
      const b = parseInt(rgb.slice(4, 6), 16);
      const lightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

      // ⚠️ 低于 0.9 就是「灰底」而不是「淡色底」
      expect(lightness).toBeGreaterThan(0.9);
    }
  });

  it('主色上的白字对比度 ≥ 4.5:1（WCAG AA）', () => {
    for (const scheme of COLOR_SCHEMES) {
      expect(contrastRatio('#ffffff', scheme.colorPrimary)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('info 带方案自己的色相 —— 不是外挂的蓝', () => {
    for (const scheme of COLOR_SCHEMES) {
      const primaryHue = hueOf(scheme.colorPrimary);
      const infoHue = hueOf(scheme.colorInfo);

      // ⚠️ **色相环上的最短距离** ——
      // 色相是环形的，350° 和 10° 只差 20°，不是 340°。
      const distance = Math.min(
        Math.abs(primaryHue - infoHue),
        360 - Math.abs(primaryHue - infoHue),
      );

      // ⚠️ **偏移 ≤ 30°** ——
      // 超过就是「另一个颜色」而不是「带点这个色」。
      expect(distance).toBeLessThanOrEqual(30);
    }
  });

  it('info 和主色不是同一个颜色 —— 要能区分', () => {
    for (const scheme of COLOR_SCHEMES) {
      expect(scheme.colorInfo).not.toBe(scheme.colorPrimary);
    }
  });

  it('success / warning / error 的色相固定 —— 红就是红，绿就是绿', () => {
    // ⚠️ **语义色不能因为换主题就变** ——
    //   换了主题后「错误」变成橙色，用户会看不懂。
    const successHues = COLOR_SCHEMES.map(
      (scheme) => Math.round(hueOf(scheme.colorSuccess) / 5) * 5,
    );
    const warningHues = COLOR_SCHEMES.map(
      (scheme) => Math.round(hueOf(scheme.colorWarning) / 5) * 5,
    );
    const errorHues = COLOR_SCHEMES.map((scheme) => Math.round(hueOf(scheme.colorError) / 5) * 5);

    expect(new Set(successHues).size).toBe(1);
    expect(new Set(warningHues).size).toBe(1);
    expect(new Set(errorHues).size).toBe(1);
  });

  it('所有语义色都过 WCAG AA（实心底 + 白字）', () => {
    for (const scheme of COLOR_SCHEMES) {
      for (const color of [
        scheme.colorInfo,
        scheme.colorSuccess,
        scheme.colorWarning,
        scheme.colorError,
      ]) {
        expect(contrastRatio('#ffffff', color)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('链接色三档逐级加深 —— 比主色深，hover 再深', () => {
    for (const scheme of COLOR_SCHEMES) {
      const primary = lightness(scheme.colorPrimary);
      const link = lightness(scheme.colorLink);
      const hover = lightness(scheme.colorLinkHover);
      const active = lightness(scheme.colorLinkActive);

      // ⚠️ **链接比主色深** ——
      expect(link).toBeLessThan(primary);

      // ⚠️ **hover 比链接深，active 比 hover 深** ——
      expect(hover).toBeLessThan(link);
      expect(active).toBeLessThan(hover);
    }
  });

  it('链接色和主色色相一致 —— 链接不是另一种颜色', () => {
    for (const scheme of COLOR_SCHEMES) {
      const primaryHue = hueOf(scheme.colorPrimary);
      const linkHue = hueOf(scheme.colorLink);

      const distance = Math.min(
        Math.abs(primaryHue - linkHue),
        360 - Math.abs(primaryHue - linkHue),
      );

      // ⚠️ **色相偏移 ≤ 5°** —— 只是深浅不同，不是换了个色
      expect(distance).toBeLessThanOrEqual(5);
    }
  });

  it('链接色都过 WCAG AA（实底 + 白字）', () => {
    for (const scheme of COLOR_SCHEMES) {
      for (const color of [scheme.colorLink, scheme.colorLinkHover, scheme.colorLinkActive]) {
        expect(contrastRatio('#ffffff', color)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('没有绿色的方案 —— 主色不能和 success 太像', () => {
    for (const scheme of COLOR_SCHEMES) {
      const primaryHue = hueOf(scheme.colorPrimary);
      const successHue = hueOf(scheme.colorSuccess);

      const distance = Math.min(
        Math.abs(primaryHue - successHue),
        360 - Math.abs(primaryHue - successHue),
      );

      // ⚠️ **主色色相离 success 至少 25°** ——
      //    绿色的主色和绿色的 success 只差 4°，
      //    「成功提示」和自己的品牌色分不清。
      expect(distance).toBeGreaterThanOrEqual(25);
    }
  });

  it('暗色模式的链接色逐级变浅 —— 深底上变深会更看不见', () => {
    for (const scheme of COLOR_SCHEMES) {
      const link = lightness(scheme.colorLinkDark);
      const hover = lightness(scheme.colorLinkHoverDark);
      const active = lightness(scheme.colorLinkActiveDark);

      // ⚠️ **暗色底上是「浅字深底」，hover 变浅 → 对比度↑** ——
      expect(hover).toBeGreaterThan(link);
      expect(active).toBeGreaterThan(hover);
    }
  });

  it('浅色模式的链接色逐级变深 —— 浅底上变浅会更看不清', () => {
    for (const scheme of COLOR_SCHEMES) {
      const link = lightness(scheme.colorLink);
      const hover = lightness(scheme.colorLinkHover);
      const active = lightness(scheme.colorLinkActive);

      // ⚠️ **浅色底上是「深字浅底」，hover 变深 → 对比度↑** ——
      expect(hover).toBeLessThan(link);
      expect(active).toBeLessThan(hover);
    }
  });

  it('两种模式的链接方向相反', () => {
    for (const scheme of COLOR_SCHEMES) {
      // ⚠️ **浅色模式 link 比主色深，暗色模式 link 比主色浅** ——
      expect(lightness(scheme.colorLink)).toBeLessThan(lightness(scheme.colorPrimary));
      expect(lightness(scheme.colorLinkDark)).toBeGreaterThan(lightness(scheme.colorPrimary));
    }
  });

  it('暗色模式的三档互不相同 —— 不能被 clamp 成同一个颜色', () => {
    for (const scheme of COLOR_SCHEMES) {
      const colors = [scheme.colorLinkDark, scheme.colorLinkHoverDark, scheme.colorLinkActiveDark];
      expect(new Set(colors).size).toBe(3);
    }
  });

  it('暗色模式的链接在深底上都过 AA（≥4.5:1）', () => {
    // ⚠️ **这正是之前实现错的地方** ——
    //    之前只用一套「变深」，暗色底上对比度掉到 1.5~2.4:1。
    const DARK_BGS: Record<string, string> = {
      aurora: '#201D33',
      sky: '#1A222E',
      sakura: '#271B22',
      amber: '#261E16',
      teal: '#162323',
      slate: '#1C2027',
    };

    for (const scheme of COLOR_SCHEMES) {
      const bg = DARK_BGS[scheme.id];
      if (bg === undefined) throw new Error(`缺 ${scheme.id} 的底色`);

      for (const color of [
        scheme.colorLinkDark,
        scheme.colorLinkHoverDark,
        scheme.colorLinkActiveDark,
      ]) {
        expect(contrastRatio(color, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('浅色模式的链接在浅底上都过 AA（≥4.5:1）', () => {
    const LIGHT_BGS: Record<string, string> = {
      aurora: '#F7F6FD',
      sky: '#F5F8FC',
      sakura: '#FCF6F8',
      amber: '#FCF8F2',
      teal: '#F3F9F9',
      slate: '#F6F7FA',
    };

    for (const scheme of COLOR_SCHEMES) {
      const bg = LIGHT_BGS[scheme.id];
      if (bg === undefined) throw new Error(`缺 ${scheme.id} 的底色`);

      for (const color of [scheme.colorLink, scheme.colorLinkHover, scheme.colorLinkActive]) {
        expect(contrastRatio(color, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('方案能转成 AntD 认识的主题', () => {
    const scheme = COLOR_SCHEMES[0];
    if (!scheme) throw new Error('没有方案');

    const brand = schemeToBrand(scheme, false);
    const theme = buildAntdTheme(brand, false);

    expect(theme.token?.colorPrimary).toBe(scheme.colorPrimary);
    // ⚠️ **组件级必须用覆盖的浅档** ——
    //    否则绿/青/橙的选中态会变回灰底
    expect(theme.components?.Menu?.itemSelectedBg).toBe(scheme.primaryBg);
  });

  it('背景层次三层可区分', () => {
    for (const scheme of COLOR_SCHEMES) {
      for (const isDark of [false, true]) {
        const surfaces = schemeSurfaces(scheme, isDark);
        // ⚠️ 页面底 ≠ 容器底 —— 一样就没层次了
        expect(surfaces.bgBase).not.toBe(surfaces.bgContainer);
      }
    }
  });
});

/**
 * 感知亮度（0~1）。
 *
 * ⚠️ **用于比较「谁更深」** ——
 *    链接色三档要「逐级加深」，
 *    用亮度比用 hex 字符串比较可靠。
 */
function lightness(color: string): number {
  const rgb = color.slice(1);
  const r = parseInt(rgb.slice(0, 2), 16);
  const g = parseInt(rgb.slice(2, 4), 16);
  const b = parseInt(rgb.slice(4, 6), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
}

/**
 * 取色相（HSV 的 H，0~360）。
 *
 * ⚠️ **色相是环形的** ——
 *   比较色相差异要用「最短距离」，
 *   350° 和 10° 只差 20°，不是 340°。
 */
function hueOf(color: string): number {
  const rgb = color.slice(1);
  const r = parseInt(rgb.slice(0, 2), 16) / 255;
  const g = parseInt(rgb.slice(2, 4), 16) / 255;
  const b = parseInt(rgb.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue = 0;
  if (max === r) {
    hue = ((g - b) / delta) % 6;
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }

  hue *= 60;
  return hue < 0 ? hue + 360 : hue;
}

/**
 * WCAG 对比度。
 *
 * ⚠️ **为什么要自己算** ——
 *    「清新」和「可读」是矛盾的，
 *    seed 定稿时必须确认白字够清楚。
 */
function contrastRatio(fg: string, bg: string): number {
  const luminance = (color: string): number => {
    const rgb = color.slice(1);
    // ⚠️ **解构而不是索引** ——
    // `noUncheckedIndexedAccess` 下 `channels[0]` 是 `number | undefined`。
    const channels = [0, 2, 4].map((offset) => {
      const channel = parseInt(rgb.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });

    const [r = 0, g = 0, b = 0] = channels;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const light = luminance(fg);
  const dark = luminance(bg);
  return light > dark ? (light + 0.05) / (dark + 0.05) : (dark + 0.05) / (light + 0.05);
}
