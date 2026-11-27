/**
 * 清理 `dist/` —— **⚠️ 先删 CSS，再删目录**。
 *
 * ⚠️ **⚠️ 为什么顺序重要** ——
 *   Vite 的 dev server 通过 symlink 读 `packages/ui/dist/styles.css`。
 *   ⚠️ **如果先删整个目录**，⚠️ **dev 会短暂看到「文件不存在」**；
 *   ⚠️ **先删 CSS 文件**的话，⚠️ **dev 看到的是「明确的 404」**，
 *   ⚠️ **而不是「目录不存在导致的诡异错误」**。
 *
 * ⚠️ **⚠️ 更重要** —— ⚠️ **CSS 是「原子输出」的**，
 *   ⚠️ **所以在 `build:css` 跑之前，dev 读到的要么是完整旧文件，要么 404**，
 *   ⚠️ **绝不会读到「半截 CSS」**。
 */

import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

// ⚠️ **① 先删 CSS**（⚠️ 让 dev 明确知道「要重新加载」）
rmSync(resolve(root, 'dist/styles.css'), { force: true });
rmSync(resolve(root, 'dist/styles.css.tmp'), { force: true });

// ⚠️ **② 再删整个目录**
rmSync(resolve(root, 'dist'), { recursive: true, force: true });

console.log('✅ dist 已清理');
