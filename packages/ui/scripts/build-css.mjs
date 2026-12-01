/* *
 * 构建 CSS——**原子输出**。
 *
 * **为什么不用 `tailwindcss -o dist/styles.css` 直接写**——
 * **它会「写到一半」**——
 * **如果这时 Vite 的 dev server 正在读这个文件**，
 * **它会读到「半截 CSS」**（**症状是样式错乱，不是 404**，
 * **比 404 更难排查**）。
 *
 * **解法**——
 *   ① 先输出到 `dist/styles.css.tmp`
 *   ② 再用 `rename`**原子替换**（**同一文件系统内的 rename 是原子的**）
 * **dev 要么读到完整的旧文件，要么读到完整的新文件**。
 */

import { execFileSync } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tmp = resolve(root, 'dist/styles.css.tmp');
const out = resolve(root, 'dist/styles.css');

/**
 **浏览器目标**——**给 Lightning CSS 看的**。
 *
 **为什么必须显式声明**——
 **实测踩过**：不给的话，Lightning CSS 用的默认目标**太老**，
 **它认为「浏览器只认 `-webkit-backdrop-filter`」**，
 **于是把标准 `backdrop-filter` 删掉**。
 **Chrome 读标准名**→**`backdropFilter` 算出来是 `none`**。
 **结果是「毛玻璃全线失效」**。
 *
 **为什么写 `90.0` 而不是 `>= 90`**——
 **实测踩过**：**本脚本用 `shell: true` 调 CLI**，
 **而 `>=` 里的 `>` 会被 cmd 当成「输出重定向」**，
 **于是在 `packages/ui/` 下生成了一个叫 `90` 的空文件**。
 **所以写成 `90.0`**——**语义一样，但没有 `>`**。
 *
 **和 `apps/web/.postcssrc.json` 里的要一致**——
 **两边是同一条流水线**（Tailwind v4 + Lightning CSS），
 **只改一边的话，另一边还是坏的**。
 */
const BROWSERSLIST = 'chrome 90.0, safari 15.0, firefox 90.0, edge 90.0';

/* *
 * 找 `node_modules/.bin` 下的可执行文件。
 *
 * **为什么必须用绝对路径**——
 * **脚本可能从别的目录被调用**（**比如 `apps/web` 的 dev 脚本**），
 * **这时候 PATH 里没有 `tailwindcss`**（**实测踩过**）。
 *
 * **为什么搜两个地方**——
 * **`nodeLinker: hoisted`**（**pnpm 12 的配置**）
 * **会把依赖提升到 workspace 根的 `node_modules`**——
 * **所以 `packages/ui/node_modules/.bin` 可能不存在**（**实测**）。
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
  // **⓪ 先生成断点 CSS**——
  // **为什么要在编译前**——
  //   **断点 CSS 是从 `tokens/breakpoints.ts` 生成的**，
  //   **而那个文件可能刚被改过**（**开发时经常改**）。
  //   **先生成再编译**，**保证产物和源码一致**。
  {
    const { execFileSync: exec } = await import('node:child_process');
    const gen = resolve(root, 'scripts/gen-breakpoints.mjs');
    exec(process.execPath, [gen], { cwd: root, stdio: 'inherit' });
  }

  // **① 编译到临时文件**
  // **`shell: true` 是必须的**——
  // **Windows 上 `spawnSync('tailwindcss.cmd')` 会报 `EINVAL`**，
  // **因为 `.cmd` 不是真正的可执行文件**。
  //
  // **不能加 `--minify`**——
  //   实测（V3）：**minify 会把标准的 `backdrop-filter` 删掉**，
  // **只留下 `-webkit-backdrop-filter`**——
  // **Chrome/Safari 不认 `-webkit-` 那个（现代浏览器用标准名）**，
  // **结果：毛玻璃完全失效**（`backdropFilter: "none"`）。
  //
  // **实测对照**——
  //   ```
  //   不加 --minify: .ss-glass { backdrop-filter: blur(16px) ...; }
  //   加了 --minify: .ss-glass { -webkit-backdrop-filter: blur(16px) ...; }
  //   ```
  //
  // **体积代价**——**CSS 从 12KB 变成约 18KB**，
  // **但「毛玻璃失效」比「多 6KB」严重得多**。
  //
  // **`--browserslist` 是必须的**——
  // **实测踩过**：Lightning CSS（Tailwind v4 的打包器）**默认的浏览器目标**
  // **太老**（不认标准 `backdrop-filter`），
  // **于是它把标准属性删掉、只留 `-webkit-` 版本**。
  // **Chrome 读的是标准名**，**结果 `getComputedStyle().backdropFilter`
  // **算出来是 `none`**——**毛玻璃全线失效**。
  // **连 `packages/ui/dist/styles.css` 和 Next 的构建产物都中招了**。
  //
  // **解法**——**显式声明浏览器目标**：
  // **Lightning CSS 就会认为「现代浏览器都认标准属性」，
  // **标准属性和 `-webkit-` 版本就都保留了**。
  //
  // **实测对照**——
  //   ```
  //   不带 --browserslist: .ss-glass { -webkit-backdrop-filter: blur(16px) ...; }
  //   带   --browserslist: .ss-glass { backdrop-filter: blur(16px) ...;
  //                                   -webkit-backdrop-filter: blur(16px) ...; }
  //   ```
  //
  // **Next 的 PostCSS 也要加**——
  // **`apps/web/.postcssrc.json` 里也要写 `browserslist`**，
  // **因为 Next 走的是 `@tailwindcss/postcss`**，**同样的问题**。
  const tailwind = binPath('tailwindcss');
  if (!tailwind) {
    console.error(' 找不到 tailwindcss（node_modules/.bin）');
    process.exit(1);
  }

  // **`--browserslist` 不能少**——**理由见上面的注释**
  // **少了它，Lightning CSS 会把标准 `backdrop-filter` 删掉**，
  // **毛玻璃就全线失效**。
  //
  // **为什么 browserslist 里不能有 `>=`**——
  // **实测踩过**：**`shell: true` 时，`>=` 里的 `>` 会被 cmd 当成「重定向」**，
  // **于是在当前目录生成了一个叫 `90` 的空文件**！
  // **解法**：**用 `90.0` 这种写法**——**语义完全一样，但没有 `>`**。
  execFileSync(
    tailwind,
    ['-i', 'src/styles.css', '-o', 'dist/styles.css.tmp', '--browserslist', BROWSERSLIST],
    {
      cwd: root,
      stdio: 'inherit',
      shell: true,
    },
  );

  // **② 原子替换**
  if (!existsSync(tmp)) {
    console.error(' Tailwind 没产出临时文件');
    process.exit(1);
  }
  rmSync(out, { force: true });
  renameSync(tmp, out);

  console.log(' styles.css 已生成');
} catch (error) {
  rmSync(tmp, { force: true });
  console.error(' CSS 构建失败:', error.message);
  process.exit(1);
}
