/**
 * tsup 配置。
 *
 * ⚠️ **不打包 React** —— 走 externals，
 *    避免跟主站用两份 React。
 */

import { cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

const here = dirname(fileURLToPath(import.meta.url));

/** 插画源目录（ui 包里）。 */
const ILLUSTRATION_SOURCE = resolve(here, '../../packages/ui/assets/illustrations');

/** 插画输出目录（应用的 public → 构建时会被 Vite 复制）。 */
const PUBLIC_DIR = resolve(here, 'public');

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  external: ['react', 'react-dom', 'react-router-dom', '@tanstack/react-query', 'zustand'],

  /**
   * ⚠️ **构建后把插画复制到 public/** ——
   *   插画是 144 张 WebP（4.95 MB），**不能进 JS bundle** ——
   *   否则每次更新都要重新下载全部图片。
   * ✅ 放在 `public/assets/illustrations/` → Vite 构建时原样复制到 dist。
   * ✅ 浏览器按需加载 + 长期缓存。
   *
   * ⚠️ **为什么在 build 之后做** ——
   *   `onSuccess` 钩子在产物写完之后跑，这时 cp 不会被打包流程干扰。
   */
  async onSuccess() {
    // ⚠️ **先建目标目录** —— cp 不建父目录
    await mkdir(resolve(PUBLIC_DIR, 'assets'), { recursive: true });

    await cp(ILLUSTRATION_SOURCE, resolve(PUBLIC_DIR, 'assets/illustrations'), {
      recursive: true,
      // ⚠️ **Windows 上 cp 会因为 EPERM 失败** —— 重试
      maxRetries: 3,
      retryDelay: 100,
    });
  },
});
