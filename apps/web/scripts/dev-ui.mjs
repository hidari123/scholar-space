/**
 * 开发前的 UI 包构建。
 *
 * ⚠️ **⚠️ 为什么需要这个** ——
 *   `apps/web` 通过 workspace symlink 读 `packages/ui/dist`，
 *   ⚠️ **⚠️ `dist` 没建好，Vite 就会报「Failed to resolve」**（⚠️ **实测踩过**）。
 *
 * ⚠️ **⚠️ 为什么用 node 脚本而不是 `pnpm --filter`** ——
 *   ⚠️ **`pnpm --filter` 在 workspace 里的路径解析不稳**（⚠️ **实测失败**），
 *   ⚠️ **而且 `cd` 在 npm scripts 里有跨平台问题**。
 *   ✅ **node 脚本最稳**（⚠️ **路径用 `import.meta.dirname` 算**）。
 */

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const uiRoot = resolve(import.meta.dirname, '../../../packages/ui');

if (!existsSync(uiRoot)) {
  console.error('❌ 找不到 packages/ui');
  process.exit(1);
}

/** 跑一个命令（⚠️ **Windows 上 `.cmd` 需要 `shell: true`**）。 */
function run(command, args, cwd) {
  execFileSync(command, args, { cwd, stdio: 'inherit', shell: true });
}

/**
 * 找 `node_modules/.bin` 下的可执行文件。
 *
 * ⚠️ **⚠️ 为什么必须用绝对路径** ——
 *   ⚠️ **`apps/web` 的 PATH 里没有 `packages/ui` 的 bin**，
 *   ⚠️ **直接跑 `tsup` 会报「不是内部或外部命令」**（⚠️ **实测踩过**）。
 *
 * ⚠️ **⚠️ 为什么搜两个地方** ——
 *   ⚠️ **`nodeLinker: hoisted`**（⚠️ **pnpm 12 的配置**）
 *   ⚠️ **会把依赖提升到 workspace 根的 `node_modules`** ——
 *   ⚠️ **所以 `packages/ui/node_modules/.bin` 可能不存在**（⚠️ **实测**）。
 *   ✅ **两个地方都搜**。
 */
function binPath(name) {
  const dirs = [
    resolve(uiRoot, 'node_modules/.bin'),
    // ⚠️ **workspace 根**（⚠️ **hoisted 模式**）
    resolve(uiRoot, '../../node_modules/.bin'),
  ];
  const candidates = process.platform === 'win32' ? [`${name}.cmd`, `${name}.ps1`] : [name];

  for (const dir of dirs) {
    for (const candidate of candidates) {
      const full = resolve(dir, candidate);
      if (existsSync(full)) return full;
    }
  }
  return null;
}

try {
  // ⚠️ **① 清理**
  run('node', ['scripts/clean-dist.mjs'], uiRoot);

  // ⚠️ **② JS + 类型**
  const tsup = binPath('tsup');
  if (!tsup) {
    console.error('❌ 找不到 tsup（packages/ui/node_modules/.bin）');
    process.exit(1);
  }
  run(tsup, [], uiRoot);

  // ⚠️ **③ CSS**
  run('node', ['scripts/build-css.mjs'], uiRoot);

  console.log('✅ UI 包已构建');
} catch (error) {
  console.error('❌ UI 构建失败:', error.message);
  process.exit(1);
}
