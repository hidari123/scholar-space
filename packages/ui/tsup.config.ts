import { defineConfig } from 'tsup';

export default defineConfig({
  // ⚠️ **两个入口** ——
  //   `index.ts` 是 JS 入口
  //   `styles.css` 单独作为入口，产出 `dist/styles.css`
  //   ⚠️ **为什么不能靠 `injectStyle`** ——
  //     `injectStyle: true` 会把 CSS 注入到 JS 里，
  //     这样消费方 import 组件就自动带样式 —— 但那样就没法
  //     「先引样式文件，再引组件」的顺序控制，而且 SSR 会有闪烁。
  //
  // ⚠️ **⚠️ CSS 不走 esbuild** ——
  //   Tailwind v4 的 `@import "tailwindcss"` esbuild 不认识，
  //   ⚠️ **会报 `Could not resolve "tailwindcss"`**。
  //   ✅ **CSS 改由 `@tailwindcss/cli` 编译**（见 package.json 的 build 脚本）。
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  external: ['react', 'react-dom', 'antd'],
  injectStyle: false,
});
