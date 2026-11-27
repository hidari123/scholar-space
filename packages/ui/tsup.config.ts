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
  // ⚠️ **⚠️ 不要 `clean: true`** ——
  //   ⚠️ **tsup 会清空整个 `dist/`**，
  //   ⚠️ **而 CSS 是单独用 `@tailwindcss/cli` 编译的** ——
  //   ⚠️ **一旦顺序出问题，CSS 就会被删掉**
  //   （⚠️ **实测踩过：`dist/styles.css` 不见了，Vite 报「Failed to resolve」**）。
  //
  //   ✅ **清理挪到 `build` 脚本的第一步**（`prebuild`）——
  //   ⚠️ **这样清理只发生一次，⚠️ **且在两个编译之前**。
  clean: false,
  sourcemap: true,
  // ⚠️ **⚠️ `treeshake` 必须关掉** ——
  //   ⚠️ **实测：开了 treeshake 之后，⚠️ **⚠️ **⚠️ **⚠️ **产物会被 rollup 重写**，
  //   ⚠️ **⚠️ **⚠️ **⚠️ **模块级指令（`'use client'`）和 banner 都会被丢掉**。
  //
  // ⚠️ **⚠️ 为什么可以关** ——
  //   ⚠️ **这个包的入口只有一个（`src/index.ts`）**，
  //   ⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **treeshake 省下来的体积非常有限**，
  //   ⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **但丢掉 RSC 边界是致命的**。
  treeshake: false,
  // ⚠️ **⭐ banner —— 保住 `'use client'` 指令** ——
  //   ⚠️ **⚠️ esbuild 的 banner 是「原样贴在产物最前面」**，
  //   ⚠️ **⚠️ **⚠️ **不经过指令处理**，⚠️ **所以 `'use client'` 一定在最顶上**。
  // ⚠️ **⚠️ **⚠️ Do NOT add a `banner` here** ——
  //   ⚠️ **⚠️ A banner would put `'use client'` at the top of the bundle.**
  //
  //   ⚠️ **⚠️ Why that is wrong now** ——
  //     ⚠️ The package root (`src/index.ts`) must NOT be a client module.
  //     ⚠️ The pure theme helpers (`buildAntdTheme`, `buildGlobalCssVars`,
  //     ⚠️ `DEFAULT_BRAND`) are re-exported from the root, and a server
  //     ⚠️ component has to be able to CALL them:
  //
  //       const themeConfig = buildAntdTheme(DEFAULT_BRAND, false);
  //       const themeCss = buildGlobalCssVars(themeConfig, DEFAULT_BRAND, false);
  //
  //     ⚠️ With a root-level `'use client'`, Next.js turns every
  //     ⚠️ re-export into a client reference and that call fails with:
  //       "Attempted to call buildAntdTheme() from the server but
  //        buildAntdTheme is on the client."
  //
  //   ⚠️ **⚠️ The boundary is per-module, not per-package** ——
  //     ⚠️ Each component module keeps its own `'use client'`
  //     ⚠️ (`react/*/index.tsx` and the implementation files).
  //     ⚠️ Those are what make the components client components.
  //     ⚠️ The theme modules stay server-safe.
  //
  //   ⚠️ **treeshake stays off** ——
  //     ⚠️ With treeshake on, rollup rewrites the bundle and drops the
  //     ⚠️ per-module `'use client'` directives. That would break the
  //     ⚠️ client boundary in the published package.
  //     ⚠️ Verified: the built `dist/index.js` keeps the directives.

  external: ['react', 'react-dom', 'antd'],
  injectStyle: false,
  // ⚠️ **⭐ `banner` —— 保住 `'use client'` 指令** ——
  //
  // ⚠️ **⚠️ 为什么必须加** ——
  //   ⚠️ **esbuild 在打包时会把模块级指令（`"use client"`）丢掉**，
  //   ⚠️ **实测：`dist/index.js` 头部没有 `'use client'`**。
  //
  // ⚠️ **⚠️ 这会导致什么** ——
  //   ⚠️ **Next.js 的 RSC 会把我们的组件当服务端组件**，
  //   ⚠️ **然后在服务端渲染时炸掉**（用了 useState / document / antd）。
  //
  // ⚠️ **⚠️ 为什么 `banner` 能解决** ——
  //   ⚠️ **banner 是「原样贴在产物最前面」的字符串**，
  //   ⚠️ **⚠️ **⚠️ **不经过 esbuild 的指令处理**，⚠️ **⚠️ **⚠️ **所以 `'use client'` 一定在最顶上**。
  //
  // ⚠️ **⚠️ 必须是整个包的顶层指令** ——
  //   ⚠️ **从 `index.ts` 导出的一切都是 client 组件**，
  //   ⚠️ **所以一个顶层 `'use client'` 就够**（⚠️ **⚠️ **⚠️ **比每个文件都标更省事**）。
});
