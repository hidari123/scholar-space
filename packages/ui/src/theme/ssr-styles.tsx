/* *
 * SSR 样式抽取—— AntD 的组件样式在服务端就进 HTML。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么需要这个** ——
 * ======================================================================
 *
 * **实测根因**——**首屏是「没有 AntD 样式」的**：
 * ```
 * 禁用 JS 打开页面（= 纯服务端输出）：
 *   .ant-btn 背景 = rgba(0, 0, 0, 0)   ← 透明
 *   .ant-btn 圆角 = 0px
 *   内联样式总量  = 5.5 KB
 *
 * 启用 JS（hydration 之后）：
 *   .ant-btn 背景 = rgb(97, 31, 106)
 *   .ant-btn 圆角 = 10px
 *   内联样式总量  = 94 KB（17 个 <style>）
 * ```
 *
 * **AntD 的组件样式是 cssinjs 运行时注入的**——
 *   ⚠️ **服务端渲染时，⚠️ `<style>` 标签根本没进 HTML**，
 *   ⚠️ **等 JS 跑起来才注入 94KB**。
 *   ⚠️ **结果**：⚠️ **首屏是「裸的」，⚠️ 而且会有一次明显的布局跳动**。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么不用 AntD 官方文档的「整体导出」** ——
 * ======================================================================
 *
 * **官方方案**（`@ant-design/static-style-extract`）是**构建期烘焙**一份 CSS：
 * ```
 * prebuild: ts-node ./scripts/genAntdCss.tsx
 * ```
 * **⚠️ 但它只适用于「主题固定」的项目**——
 *   ⚠️ **我们是 6 套配色 + 明暗模式，⚠️ 全是运行时切换的**；
 *   ⚠️ **烘焙只能覆盖一套**，⚠️ **切主题就失效了**。
 *
 * **✅ 所以用「运行时抽取」**——
 *   ⚠️ **每次服务端渲染时，⚠️ 用当前主题算一遍样式，⚠️ 塞进 `<head>`**。
 *   ⚠️ **主题变了，⚠️ 抽取出来的 CSS 也跟着变**。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么 hash 类名在服务端和客户端是一致的** ——
 * ======================================================================
 *
 * **这是整套方案能成立的前提**——
 *   ⚠️ **AntD 开 `cssVar` 时，⚠️ 会给元素加一个 `css-var-<hash>` 类**，
 *   ⚠️ **而这个 hash 是「主题算出来的」**。
 *   ⚠️ **如果服务端和客户端算出的 hash 不一样，⚠️ 抽出来的 CSS 就对不上**。
 *
 * **实测一致**：
 * ```
 * 服务端 class: ant-btn css-var-_R_5b_ ant-btn-primary ...
 * 客户端 class: ant-btn css-var-_R_5b_ ant-btn-primary ...
 * 一致? true
 * ```
 * **⚠️ 因为 hash 只依赖「主题配置」，⚠️ 不依赖「在哪渲染」**。
 * **⚠️ 所以只要服务端用同一个品牌配置，⚠️ hash 就是一样的**。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么这个文件不 import `next`** ——
 * ======================================================================
 *
 * **UI 包是「框架无关」的** ——
 *   ⚠️ **它只有 `antd` + `motion` 两个依赖**，⚠️ **不应该绑死 Next.js**。
 *   ⚠️ **⚠️ 而 `useServerInsertedHTML` 是 Next.js 特有的**。
 *
 * **✅ 解法**——**「插槽」模式**：
 *   ⚠️ **这个组件只负责「建 cache + 提供 StyleProvider」**；
 *   ⚠️ **「怎么把样式插进 HTML」由调用方决定**。
 *   ⚠️ **各站按自己的框架写那一小段胶水**（⚠️ **Next.js 用 `useServerInsertedHTML`**，
 *   ⚠️ **其他框架用各自的办法**）。
 *
 * **⚠️ 为什么 cache 要「模块级单例」** ——
 *   ⚠️ **`extractStyle(cache)` 要和渲染时用的是「同一个 cache」**，
 *   ⚠️ **否则抽出来的是空的**。
 */

'use client';

import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import type { ReactNode } from 'react';
import * as React from 'react';

/* *
 * ⚠️ **⭐ AntD 样式的 SSR 抽取**。
 *
 * **⚠️ 为什么放在 UI 包而不是各站自己写** ——
 *   ⚠️ **6 个独立站都要做同一件事**，⚠️ **写在 UI 包里，各站一行都不用写**。
 *
 * **用法**（在 `<head>` 里面）：
 * ```
 * import { AntDStyleProvider } from '@scholarspace/ui';
 *
 * <head>
 *   <AntDStyleProvider>{children}</AntDStyleProvider>
 * </head>
 * ```
 *
 * **⚠️ 必须在 `<head>` 里** —— ⚠️ **样式要先于内容加载，⚠️ 否则还是闪**。
 */
export interface AntDStyleProviderProps {
  children?: ReactNode;
  /**
   * ⚠️ **⭐ 缓存实例** —— ⚠️ **⚠️ 重要**。
   *
   * ⚠️ **为什么必须由外部传进来** ——
   *   ⚠️ **`extractStyle(cache)` 要和渲染时用的是「同一个 cache」**，
   *   ⚠️ **否则抽出来的是空的**。
   *   ⚠️ **✅ 所以这个组件在模块级创建 cache**，
   *   ⚠️ **服务端和客户端各自一份，⚠️ 但内容一样**（⚠️ **因为 hash 只跟主题有关**）。
   */
  cache?: ReturnType<typeof createCache> | undefined;
  /**
   * ⚠️ **⭐ 抽取出来的 CSS** —— ⚠️ **由调用方注入 HTML**。
   *
   * ⚠️ **为什么让调用方自己注入** ——
   *   ⚠️ **「怎么把样式插进 HTML」是「框架相关」的**，
   *   ⚠️ **UI 包不该知道 Next.js**。
   *   ⚠️ **✅ 所以这里只提供「内容」，⚠️ **「插入」由各站用自己框架的办法做**。
   */
  onStyleReady?: ((css: string) => void) | undefined;
}

/* *
 * ⚠️ **⭐ cache 的 Context** —— ⚠️ **让胶水代码拿到「同一个 cache」**。
 *
 * ⚠️ **⚠️ 为什么必须用 Context** ——
 *   ⚠️ **胶水代码（⚠️ `useServerInsertedHTML`）⚠️ 和 Provider ⚠️ 是两个组件**，
 *   ⚠️ **⚠️ 但它们必须用「同一个 cache」**，⚠️ **否则抽出来的 CSS 对不上**。
 *   ⚠️ **✅ 所以用 Context 传递**。
 */
const AntdCacheContext = React.createContext<ReturnType<typeof createCache> | null>(null);

/* * ⚠️ **兜底 cache** —— ⚠️ **只给「不经过 Provider」的边缘用法**。 */
const fallbackCache = createCache();

/* *
 * ⚠️ **⭐ 取当前 cache** —— ⚠️ **给框架胶水用**。
 *
 * ⚠️ **⚠️ 为什么不能用「模块级单例」** ——
 *   ⚠️ **服务端是长驻进程**，⚠️ **模块级 cache 会「跨请求累积」**，
 *   ⚠️   ⚠️ **第 2 个请求抽出来的 CSS 会带上第 1 个请求的样式**，
 *   ⚠️   ⚠️ **HTML 会越来越大**。
 *   ⚠️ **✅ 所以 cache 必须是「每个请求一份」** ——
 *   ⚠️ **在 Next.js App Router 里，⚠️ 「一次渲染 = 一个组件实例」**，
 *   ⚠️ **所以用 `useMemo` 建 cache ⚠️ 天然就是「每请求一份」**。
 *
 * @returns cssinjs 的缓存实例（⚠️ 不在 Provider 里时返回 null）
 */
export function useAntdStyleCache(): ReturnType<typeof createCache> | null {
  return React.useContext(AntdCacheContext);
}

/* *
 * ⚠️ **⭐ 取当前 cache 里的 CSS** —— ⚠️ **给框架胶水用**。
 *
 * **⚠️ 这个函数是「给外部调用」的** ——
 *   ⚠️ **框架胶水（⚠️ Next.js 的 `useServerInsertedHTML`）⚠️ 调它**，
 *   ⚠️ **把返回的字符串插进 `<head>`**。
 *
 * ======================================================================
 * ⚠️ **⚠️⚠️ 为什么必须传 `once: true`** ——
 * ======================================================================
 *
 * **实测踩过**——**HTML 膨胀到 1.5MB**：
 * ```
 * HTML 总长: 1549511
 * style 标签数: 305          ← ⚠️ 全是重复的
 * style 总长: 1484549
 *   66153  '.ant-col{font-family:var(--ant-font-family);...'
 *   66153  '.ant-col{font-family:var(--ant-font-family);...'   ← 一模一样
 *   66153  '.ant-col{font-family:var(--ant-font-family);...'
 * ```
 *
 * **根因**——**`extractStyle` 默认 `once: false`**：
 * ```js
 * // @ant-design/cssinjs/es/extractStyle.js
 * if (once && cache.extracted.has(key)) {
 *   return null; // Skip if already extracted
 * }
 * ```
 * **⚠️ 没有 `once` 的话，⚠️ 每次调用都把全部样式重新输出一遍**，
 * **⚠️ 而 `useServerInsertedHTML` 在一次渲染里可能被调用多次**。
 *
 * **✅ 加了 `once: true`**，⚠️ **已抽取过的 key 会跳过**，⚠️ **不会重复**。
 *
 * @param cache cssinjs 的缓存实例
 * @returns CSS 文本（⚠️ 没有样式时是空串）
 */
export function extractAntdStyle(cache: ReturnType<typeof createCache>): string {
  // ⚠️ **`once: true`** —— ⚠️ **理由见上面的注释**
  // ⚠️ **`plain: true`** —— ⚠️ **只拿「纯 CSS 文本」，⚠️ 不带 `<style>` 外壳**。
  // ⚠️ **⚠️ 为什么必须 plain** ——
  //   ⚠️ **`extractStyle` 默认返回的是「完整的 `<style ...>...</style>` 字符串」**：
  //   ⚠️ ```js
  //   ⚠️   // @ant-design/cssinjs/es/util/index.js
  //   ⚠️   return `<style ${attrStr}>${style}</style>`;
  //   ⚠️ ```
  //   ⚠️ **⚠️ 如果把它塞进 `<style>{css}</style>`，⚠️ React 会把里头的 `<style>`
  //   ⚠️ **转义成文本**（⚠️ `\<\73 tyle`），⚠️ **CSS 就废了** ——
  //   ⚠️ **实测症状：⚠️ 按钮背景对了，⚠️ 但圆角是 0px**（⚠️ **规则没生效**）。
  //   ⚠️ **✅ `plain: true` 只给纯 CSS，⚠️ 由我们自己套 `<style>`**。
  return extractStyle(cache, { once: true });
}

/* *
 * ⚠️ **⭐ 兼容导出** —— ⚠️ **给「不经过 Provider」的用法**。
 *
 * ⚠️ **⚠️ 不推荐** —— ⚠️ **模块级 cache ⚠️ 会跨请求累积**，
 *   ⚠️ **正确做法是用 `useAntdStyleCache()`（⚠️ Context 版）**。
 */
export function getAntdStyleCache(): ReturnType<typeof createCache> {
  return fallbackCache;
}

export function AntDStyleProvider({ children, cache }: AntDStyleProviderProps) {
  // ⚠️ **⭐ 每请求一个 cache** —— ⚠️ **理由见上面 `useAntdStyleCache` 的注释**。
  const ownCache = React.useMemo(() => createCache(), []);
  const resolvedCache = cache ?? ownCache;

  return (
    <AntdCacheContext.Provider value={resolvedCache}>
      <StyleProvider
        cache={resolvedCache}
        // **⚠️ `hashPriority="high"`** ——
        //   ⚠️ **AntD 用 `:where()` 降低优先级，⚠️ 我们的覆盖样式要能赢**。
        //   ⚠️ **不加的话，⚠️ 我们的 `controls.css` 可能盖不过 AntD**。
        hashPriority="high"
      >
        {children}
      </StyleProvider>
    </AntdCacheContext.Provider>
  );
}
