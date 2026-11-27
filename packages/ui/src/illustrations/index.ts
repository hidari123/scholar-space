/**
 * 插画系统 —— 24 场景 × 6 配色 = 144 张。
 *
 * ⚠️ **为什么按配色分目录** ——
 *   运行时切色需要重新绘制图片，代价太大。
 *   ✅ **按配色分目录 + 运行时按主题加载** —— 零运行时成本。
 *
 * ⚠️ **文件位置** ——
 *   `packages/ui/assets/illustrations/<配色>/<场景>.webp`
 *   → 512px · WebP q88 · 单张 17~36 KB · 带 alpha 通道
 */

import type { ColorSchemeId } from '../theme/palettes';

/**
 * 插画场景枚举 —— 24 个。
 *
 * ⚠️ **和 `packages/ui/assets/illustrations/` 的目录一一对应** ——
 *    改名会导致图片 404（有测试守着）。
 */
export const ILLUSTRATION_SCENES = [
  'empty-list',
  'search-empty',
  'not-found',
  'server-error',
  'offline',
  'forbidden',
  'processing',
  'uploading',
  'success',
  'welcome',
  'invitation',
  'settings',
  'no-papers',
  'no-slides',
  'no-community',
  'no-projects',
  'no-bookmarks',
  'no-comments',
  'ai-chat',
  'ai-assistant',
  'analytics',
  'workflow',
  'teamwork',
  'researching',
] as const;

/** 插画场景类型。 */
export type IllustrationScene = (typeof ILLUSTRATION_SCENES)[number];

/**
 * ⚠️ **校验某个场景名是否有效** ——
 *   传错会 404（图片不显示但也不会报错，很难发现）。
 *
 * @param value 待校验的字符串
 * @returns 是否是合法的场景名
 */
export function isIllustrationScene(value: string): value is IllustrationScene {
  return (ILLUSTRATION_SCENES as readonly string[]).includes(value);
}

/**
 * 插画路径基础前缀。
 *
 * ⚠️ **⚠️ 不用 `import.meta`** ——
 *   在 Next.js 的 server bundle 里，`import.meta` 不是普通对象，
 *   顶层访问 `.env` 会让整个模块初始化失败，
 *   ⚠️ **结果就是组件变成 undefined，报「Element type is invalid」**。
 *
 * ⚠️ **所以改成读环境变量** ——
 *   · Next.js：读 `NEXT_PUBLIC_BASE_PATH`（部署到子路径时设）
 *   · 其他环境：读 `BASE_URL`（Vite 等）
 *   都没有就兜底成根路径。
 */
const BASE_URL = (() => {
  // ⚠️ **process.env 在浏览器里会被内联** —— ⚠️ **所以要写成属性访问**，
  // ⚠️ **不能解构**（解构会让 webpack 静态分析失败）。
  const fromNext = process.env.NEXT_PUBLIC_BASE_PATH;
  const fromGeneric = process.env.BASE_URL;

  const value = fromNext || fromGeneric || '/';

  // ⚠️ **保证末尾有斜杠** —— 后面拼的是 `assets/...`。
  return value.endsWith('/') ? value : `${value}/`;
})();

/**
 * 取插画的 URL。
 *
 * ⚠️ **为什么按配色取** ——
 *   6 套配色各有一套插画（144 张），
 *   切主题时插画自动跟着变，**零额外代码**。
 *
 * @param scene 场景
 * @param scheme 配色方案 id
 * @returns 插画 URL
 */
export function illustrationUrl(scene: IllustrationScene, scheme: ColorSchemeId): string {
  return `${BASE_URL}assets/illustrations/${scheme}/${scene}.webp`;
}

/**
 * 取插画的 URL（带降级）。
 *
 * ⚠️ **场景名可能来自用户输入**（比如动态配置），
 *    所以要校验 —— 传错会 404。
 *
 * @param scene 场景（未校验）
 * @param scheme 配色方案 id
 * @returns 插画 URL；场景无效时返回空串
 */
export function safeIllustrationUrl(scene: string, scheme: ColorSchemeId): string {
  if (!isIllustrationScene(scene)) return '';
  return illustrationUrl(scene, scheme);
}
