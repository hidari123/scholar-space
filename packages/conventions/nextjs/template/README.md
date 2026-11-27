# Next.js 站点模板

> 这是 6 个站共用的骨架。新建站点时从这里复制，然后改站点专属的部分。

## 目录结构

```
app/
├── layout.tsx          根布局（<html> + <body> + metadata）
├── globals.css         全局样式（import UI 源码 + tailwindcss）
├── providers.tsx       client Provider 层
└── (shell)/            路由组（括号不进 URL）
    ├── layout.tsx      站点壳
    └── page.tsx        首页
```

## 复制步骤

```bash
cp -r packages/conventions/nextjs/template/app <你的站>/app
```

然后改这 4 处：

| 文件 | 改什么 |
|---|---|
| `next.config.ts` | `siteId` 和 `backendUrl` |
| `app/layout.tsx` | `metadata` 里的标题和描述 |
| `app/globals.css` | `@source` 的路径 |
| `app/providers.tsx` | `namespaces` 里的命名空间名 |

## 关键约定

**① 必须用 webpack**

```json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack"
  }
}
```

实测 Turbopack 在 pnpm hoisted 布局下找不到 `next` 包。

**② UI 包必须从源码编译**

`next.config.ts` 里要有：

```ts
transpilePackages: ['@scholarspace/ui'],
```

**③ CSS 必须 import 源码**

```css
@import '@scholarspace/ui/styles.css';
@import 'tailwindcss';
```

不能写 `@import '@scholarspace/ui/src/styles.css'` ——
exports 里没有这个子路径，会报
「not exported under the condition style」。

**④ PostCSS 配置用 `.postcssrc.json`**

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

不要用 `postcss.config.mjs` ——
在 pnpm hoisted 下 Next 的 findConfig + require.resolve 对不上，
报「Cannot find module '@tailwindcss/postcss'」。

**⑤ 客户端 Provider 集中在一个文件**

根布局是服务端组件，不能直接用带 hook 的 Provider。
把 Provider 全部放进一个带 `'use client'` 的文件，
根布局只 import 这一个文件。

页面内容（服务端组件）依然在 boundary 之外 ——
这就是「壳是 client 的、内容是服务端的」的实现方式。

**⑥ 环境变量用 `process.env.NEXT_PUBLIC_*`**

不要用 `import.meta.env` ——
它在 Next 的 server bundle 里不是普通对象，
顶层访问会让整个模块初始化失败
（表现是「Element type is invalid」）。

**⑦ i18n 的 namespaces 要包一层**

```tsx
namespaces={{ app: APP_MESSAGES }}
```

`namespaces` 的类型是 `Record<string, LocaleTable>`（命名空间 -> 语言表）。
直接传 `APP_MESSAGES`（语言 -> 文案）等于类型错位，
界面会全是原始 key。

**⑧ 目录改名（Next 的硬性要求）**

Next 把 `app/` 和 `pages/` 当成两个路由系统，两个都存在就报错。

所以各站要迁的时候：
- 老的 `src/pages/` -> `src/screens/`
- 老的 `src/app/`（如果是 SPA 路由）-> `src/spa/`
- 路由段里不能有叫 `pages` 的目录（会被当成 Pages Router）
