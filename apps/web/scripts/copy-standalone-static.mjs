/* *
 * 把 `static/` 和 `public/` 复制进 standalone 产物。
 *
 * **为什么需要这个**——
 * **`output: 'standalone'` 的产物里「两样都没有」**。
 * **Next 的 standalone 构建只打包「运行期需要的 JS」**，
 * **`static/`（CSS / 字体）和 `public/`（图片等静态资源）要自己拷**。
 *
 * **实测踩过 ①**：`next start` 起来后，页面 HTML 里已经有
 *      `<link rel="stylesheet" href="/_next/static/css/xxx.css">`，
 * **但那个 URL 404**——**页面完全没样式**（一片裸 HTML）。
 *
 * **实测踩过 ②**：`<img src="/assets/illustrations/aurora/not-found.webp">`
 * **404**——**错误页的插画全是空的**。
 *      原因一样：`public/` 没被拷进 standalone。
 *
 * **为什么放在 `build` 之后跑**——
 * **`next build` 每次都会重建 `.next/standalone`**，
 * **所以拷贝必须发生在 build 之后**，否则会被下次 build 覆盖。
 *
 * **`public/` 要拷到 `standalone/public/`，不是 `standalone/` 根**——
 * **Next 的 `getPublicDir()` 是 `dir + 'public'`**（见
 *      `next/dist/server/next-server.js` 的 `getPublicDir()`），
 * **而 standalone 的 `dir` 就是 standalone 根目录**。
 * **所以必须拷到 `standalone/public/`**，
 * **拷到根目录的话，Next 根本找不到**（**实测踩过**：文件在、URL 404）。
 *
 * **用法**——
 *   ```sh
 *   pnpm --filter @scholarspace/web build
 *   ```
 *（`build` 脚本里已经串上这个脚本了）
 */

import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const webRoot = resolve(import.meta.dirname, '..');
const nextDir = resolve(webRoot, '.next');
const staticSrc = resolve(nextDir, 'static');
const publicSrc = resolve(webRoot, 'public');
const standaloneDir = resolve(nextDir, 'standalone');

/* *
 * **检查一个路径存在**。
 *
 * @param {string} p 路径
 * @returns {boolean} 是否存在
 */
function exists(p) {
  return existsSync(p);
}

/* *
 * **数一个目录里有多少个文件**（递归）。
 *
 * **用来做「回执」**——**让部署的人知道资源到底拷过去了没**。
 *
 * @param {string} dir 目录
 * @returns {number} 文件数
 */
function countFiles(dir) {
  if (!exists(dir)) return 0;
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) count += countFiles(full);
    else count += 1;
  }
  return count;
}

// **① 前置检查**——**没 build 就直接退出**，**别静默成功**
if (!exists(staticSrc)) {
  console.error(' 没找到 .next/static —— 请先跑 `next build`');
  process.exit(1);
}

if (!exists(standaloneDir)) {
  console.error(' 没找到 .next/standalone —— 请确认 next.config 里有 `output: "standalone"`');
  process.exit(1);
}

// **② 拷 `static/`**——**挂到 `.next/static`**（URL 前缀是 `/_next/static/`）
const staticDest = resolve(standaloneDir, '.next', 'static');
mkdirSync(staticDest, { recursive: true });
cpSync(staticSrc, staticDest, { recursive: true, force: true });

// **③ 拷 `public/`**——**挂到 `standalone/public/`**
// **Next 的 `getPublicDir()` = `dir + 'public'`**，
// **所以必须是 `standalone/public/`，不能是 `standalone/`**。
// **没有 public/ 就不拷**（**不是所有站都有**）
let publicCount = 0;
if (exists(publicSrc)) {
  const publicDest = resolve(standaloneDir, 'public');
  mkdirSync(publicDest, { recursive: true });
  cpSync(publicSrc, publicDest, { recursive: true, force: true });
  publicCount = countFiles(resolve(publicDest, 'assets'));
}

// **④ 回执**——**让部署的人知道 CSS / 图片到底在不在**
const cssDir = resolve(staticDest, 'css');
const cssFiles = exists(cssDir) ? readdirSync(cssDir).filter((f) => f.endsWith('.css')) : [];

console.log(' standalone 资源已补齐');
console.log(`   static/ -> .next/standalone/.next/static`);
console.log(`     CSS 文件：${cssFiles.length} 个`);
for (const f of cssFiles) {
  console.log(`       - ${f}`);
}
console.log(`   public/ -> .next/standalone/public/`);
console.log(`     assets 文件：${publicCount} 个`);

if (cssFiles.length === 0) {
  console.warn('  没有 CSS 文件 —— 页面会没样式，检查 next build 是否真的产出了 CSS');
}

if (publicCount === 0) {
  console.warn('  public/assets 是空的 —— 插画会 404');
}

// **⑤ 抽查一张插画**——**确认真的拷到位了**
const sampleIllustration = resolve(
  standaloneDir,
  'public',
  'assets',
  'illustrations',
  'aurora',
  'not-found.webp',
);
if (exists(sampleIllustration)) {
  console.log(`    抽查：assets/illustrations/aurora/not-found.webp`);
} else {
  console.warn('  抽查失败：assets/illustrations/aurora/not-found.webp 不存在');
}
