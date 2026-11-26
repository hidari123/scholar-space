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
 * ⚠️ **用 `import.meta.env.BASE_URL`** ——
 *   部署到子路径（GitHub Pages）时，静态资源路径要跟着变。
 *   ⚠️ **打包成库时 `import.meta` 会被替换成空对象** ——
 *   所以要用可选链兜底。
 */
const BASE_URL = (() => {
  try {
    const meta = import.meta as unknown as { env?: { BASE_URL?: string } };
    return meta.env?.BASE_URL ?? '/';
  } catch {
    // ⚠️ **打包环境可能没有 import.meta** —— 兜底成根路径
    return '/';
  }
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
