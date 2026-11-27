/**
 * 构建 CSS —— **原子输出**。
 *
 * ⚠️ **⚠️ 为什么不用 `tailwindcss -o dist/styles.css` 直接写** ——
 *   ⚠️ **它会「写到一半」** ——
 *   ⚠️ **如果这时 Vite 的 dev server 正在读这个文件**，
 *   ⚠️ **它会读到「半截 CSS」**（⚠️ **症状是样式错乱，不是 404**，
 *   ⚠️ **比 404 更难排查**）。
 *
 * ✅ **解法** ——
 *   ① 先输出到 `dist/styles.css.tmp`
 *   ② 再用 `rename` **原子替换**（⚠️ **同一文件系统内的 rename 是原子的**）
 *   ⚠️ **dev 要么读到完整的旧文件，要么读到完整的新文件**。
 */

import { execFileSync } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tmp = resolve(root, 'dist/styles.css.tmp');
const out = resolve(root, 'dist/styles.css');

/**
 * 找 `node_modules/.bin` 下的可执行文件。
 *
 * ⚠️ **⚠️ 为什么必须用绝对路径** ——
 *   ⚠️ **脚本可能从别的目录被调用**（⚠️ **比如 `apps/web` 的 dev 脚本**），
 *   ⚠️ **这时候 PATH 里没有 `tailwindcss`**（⚠️ **实测踩过**）。
 *
 * ⚠️ **⚠️ 为什么搜两个地方** ——
 *   ⚠️ **`nodeLinker: hoisted`**（⚠️ **pnpm 12 的配置**）
 *   ⚠️ **会把依赖提升到 workspace 根的 `node_modules`** ——
 *   ⚠️ **所以 `packages/ui/node_modules/.bin` 可能不存在**（⚠️ **实测**）。
 */
function binPath(name) {
  const dirs = [resolve(root, 'node_modules/.bin'), resolve(root, '../../node_modules/.bin')];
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
  // ⚠️ **① 编译到临时文件**
  // ⚠️ **⚠️ `shell: true` 是必须的** ——
  //   ⚠️ **Windows 上 `spawnSync('tailwindcss.cmd')` 会报 `EINVAL`**，
  //   ⚠️ **因为 `.cmd` 不是真正的可执行文件**。
  //
  // ⚠️ **⚠️⚠️ 不能加 `--minify`** ——
  //   实测（V3）：**minify 会把标准的 `backdrop-filter` 删掉**，
  //   ⚠️ **只留下 `-webkit-backdrop-filter`** ——
  //   ⚠️ **Chrome/Safari 不认 `-webkit-` 那个（现代浏览器用标准名）**，
  //   ⚠️ **结果：毛玻璃完全失效**（`backdropFilter: "none"`）。
  //
  //   ⚠️ **实测对照** ——
  //   ```
  //   不加 --minify: .ss-glass { backdrop-filter: blur(16px) ...; }        ✅
  //   加了 --minify: .ss-glass { -webkit-backdrop-filter: blur(16px) ...; }  ❌
  //   ```
  //
  // ⚠️ **⚠️ 体积代价** —— ⚠️ **CSS 从 12KB 变成约 18KB**，
  //   ⚠️ **⚠️ 但「毛玻璃失效」比「多 6KB」严重得多**。
  //   ⚠️ **真要压缩的话**，⚠️ **应该给 lightningcss 配 browserslist 目标**，
  //   ⚠️ **而不是让默认行为把标准属性删掉**。
  const tailwind = binPath('tailwindcss');
  if (!tailwind) {
    console.error('❌ 找不到 tailwindcss（node_modules/.bin）');
    process.exit(1);
  }

  execFileSync(tailwind, ['-i', 'src/styles.css', '-o', 'dist/styles.css.tmp'], {
    cwd: root,
    stdio: 'inherit',
    shell: true,
  });

  // ⚠️ **② 原子替换**
  if (!existsSync(tmp)) {
    console.error('❌ Tailwind 没产出临时文件');
    process.exit(1);
  }
  rmSync(out, { force: true });
  renameSync(tmp, out);

  console.log('✅ styles.css 已生成');
} catch (error) {
  rmSync(tmp, { force: true });
  console.error('❌ CSS 构建失败:', error.message);
  process.exit(1);
}
