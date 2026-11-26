import { describe, expect, it } from 'vitest';
import { distance, duration, easing, stagger } from '../index';

describe('动效令牌', () => {
  describe('缓动', () => {
    it('每条曲线都是 4 个数的 cubic-bezier', () => {
      for (const curve of Object.values(easing)) {
        expect(curve).toHaveLength(4);
        for (const point of curve) {
          expect(point).toBeGreaterThanOrEqual(0);
          expect(point).toBeLessThanOrEqual(1);
        }
      }
    });

    it('⚠️ 退场曲线要比进场曲线「更快」', () => {
      // ⚠️ **cubic-bezier(x1, y1, x2, y2)** ——
      //    控制点越靠右，曲线越「早到终点」。
      //    exit   = (0.4, 0, 1, 1)   → x2=1，立刻冲到底 → 快
      //    swift  = (0.4, 0, 0.2, 1) → x2=0.2，慢慢磨 → 慢
      //    ⚠️ **所以比较的是 index 2（x2）**
      expect(easing.exit[2]).toBeGreaterThan(easing.swift[2]);
    });

    it('emphasized 前段比 swift 更「郑重」', () => {
      // ⚠️ **emphasized = (0.2, 0, 0, 1)** ——
      //    x1=0.2（起步慢）、x2=0（几乎没有加速段）
      //    → 整条曲线「黏」在前段 → 制造郑重感
      expect(easing.emphasized[0]).toBeLessThan(easing.swift[0]);
      expect(easing.emphasized[2]).toBeLessThan(easing.swift[2]);
    });
  });

  describe('时长', () => {
    it('严格递增', () => {
      const values = Object.values(duration);
      for (let index = 1; index < values.length; index += 1) {
        expect(values[index]).toBeGreaterThan(values[index - 1] as number);
      }
    });

    it('⚠️ 微交互要够快（≤150ms）', () => {
      // ⚠️ **超过 150ms 用户会感觉到「卡」**
      expect(duration.instant).toBeLessThanOrEqual(150);
    });

    it('⚠️ 页面级不要超过 500ms', () => {
      expect(duration.slow).toBeLessThanOrEqual(500);
    });
  });

  describe('位移', () => {
    it('⚠️ 不超过 24px（超过会让人觉得页面在晃）', () => {
      for (const value of Object.values(distance)) {
        expect(value).toBeLessThanOrEqual(24);
      }
    });

    it('严格递增', () => {
      const values = Object.values(distance);
      for (let index = 1; index < values.length; index += 1) {
        expect(values[index]).toBeGreaterThan(values[index - 1] as number);
      }
    });
  });

  describe('错峰', () => {
    it('⚠️ 最多错峰 8 项', () => {
      // ⚠️ **超过 8 项 → 第 20 项要等 800ms，太慢**
      expect(stagger.maxItems).toBeLessThanOrEqual(8);
    });

    it('步长在 30~60ms 之间', () => {
      expect(stagger.step).toBeGreaterThanOrEqual(30);
      expect(stagger.step).toBeLessThanOrEqual(60);
    });
  });
});
