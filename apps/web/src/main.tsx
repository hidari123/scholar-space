/**
 * 浏览器入口。
 *
 * ⚠️ **`StrictMode` 要开** —— 开发时暴露副作用问题。
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './app/App';

// ⚠️ **⚠️ ⚠️ UI 的样式表（Tailwind + 关键帧）** ——
//   ⚠️ **必须引！** ——
//   ⚠️ **之前所有组件都是 inline `style={{ }}`（JS 里直接给值）**，
//   ⚠️ **所以「不引 CSS」这个 bug 一直隐身**。
//   ✅ **改用 Tailwind 之后，不引就一个工具类都不生效**：
//   ```
//   probeBg: "rgba(0, 0, 0, 0)"   ← ss-surface-base 完全没作用
//   rules: []                       ← 没有任何 CSS 规则匹配
//   ```
//
//   ⚠️ **顺序** —— 样式表要在 App 之前引，
//   ⚠️ **但 Vite 会把 CSS 抽出来按 `<link>` 放 `<head>`**，
//   ⚠️ **实际顺序由 Vite 决定，这里不用操心**。
import '@scholarspace/ui/styles.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('找不到 #root 容器');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
