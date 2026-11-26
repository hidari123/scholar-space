import { describe, expect, it } from 'vitest';
import {
  ILLUSTRATION_SCENES,
  illustrationUrl,
  isIllustrationScene,
  safeIllustrationUrl,
} from './index';

describe('插画系统', () => {
  describe('场景枚举', () => {
    it('⚠️ **正好 24 个场景** —— 6 配色 × 24 = 144 张', () => {
      expect(ILLUSTRATION_SCENES).toHaveLength(24);
    });

    it('⚠️ **没有重复**', () => {
      expect(new Set(ILLUSTRATION_SCENES).size).toBe(ILLUSTRATION_SCENES.length);
    });

    it('⚠️ **全部是小写连字符格式**（拼错会 404）', () => {
      for (const scene of ILLUSTRATION_SCENES) {
        expect(scene).toMatch(/^[a-z][a-z0-9-]*$/);
      }
    });

    it('关键场景都在', () => {
      // ⚠️ **这些是每个站都会用到的** —— 缺一个就有一处空白页
      for (const required of [
        'empty-list',
        'not-found',
        'server-error',
        'success',
        'no-projects',
        'no-papers',
        'ai-chat',
      ]) {
        expect(ILLUSTRATION_SCENES).toContain(required);
      }
    });
  });

  describe('isIllustrationScene', () => {
    it('合法场景返回 true', () => {
      expect(isIllustrationScene('empty-list')).toBe(true);
    });

    it('⚠️ **非法场景返回 false**（防 404）', () => {
      expect(isIllustrationScene('not-a-scene')).toBe(false);
      expect(isIllustrationScene('')).toBe(false);
      expect(isIllustrationScene('Empty-List')).toBe(false);
    });
  });

  describe('illustrationUrl', () => {
    it('路径包含配色和场景', () => {
      const url = illustrationUrl('empty-list', 'aurora');
      expect(url).toContain('aurora');
      expect(url).toContain('empty-list');
      expect(url.endsWith('.webp')).toBe(true);
    });

    it('⚠️ **不同配色 → 不同路径**（切主题插画跟着变）', () => {
      const aurora = illustrationUrl('empty-list', 'aurora');
      const sky = illustrationUrl('empty-list', 'sky');
      expect(aurora).not.toBe(sky);
    });

    it('⚠️ **同一配色同一场景 → 同一路径**（浏览器缓存生效）', () => {
      expect(illustrationUrl('not-found', 'teal')).toBe(illustrationUrl('not-found', 'teal'));
    });
  });

  describe('safeIllustrationUrl', () => {
    it('合法场景返回正常路径', () => {
      expect(safeIllustrationUrl('success', 'sakura')).toContain('sakura/success.webp');
    });

    it('⚠️ **非法场景返回空串**（而不是拼出一个 404 的路径）', () => {
      expect(safeIllustrationUrl('hack/../etc', 'aurora')).toBe('');
      expect(safeIllustrationUrl('', 'aurora')).toBe('');
    });
  });
});
