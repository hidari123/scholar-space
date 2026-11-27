# ADR-0020　前端框架统一为 Next.js App Router

| 项 | 内容 |
|---|---|
| **状态** | ✅ **已采纳** |
| **日期** | 2026-11-27 |
| **决策人** | 项目所有者 |
| **相关** | ADR-0016（仓库布局与身份）、ADR-0018（G1 闸门评审）、[docs/27-视觉语言设计规范.md](../27-视觉语言设计规范.md) |

---

## 一、背景

当前 6 个前端形态不统一：

| 仓 | 前端形态 | 框架 | 现状 |
|---|---|---|---|
| `scholarspace`（主仓） | `apps/web` | **Vite 7 + React Router 7** | 纯客户端 SPA（无 loader / action / SSR） |
| `scholarspace-slides` | — | — | **0 个 `.tsx`**（只有 Python 库） |
| `scholarspace-paper` | — | — | **0 个 `.tsx`**（只有 Python 库） |
| `scholarspace-orchestra` | — | — | **0 个 `.tsx`**（只有 Python 库） |
| `scholarspace-community` | — | — | **0 个 `.tsx`**（只有 Python 库） |
| `scholarspace-identity` | `ui/` | tsup 打包的组件库 | 3 个 `.tsx`，**无运行时框架** |

⚠️ **问题 1 —— 路由/数据获取没有统一抽象。**
⚠️ **6 个站各自实现路由、各自处理 loading / error / 404，⚠️ **行为会漂移**。

⚠️ **问题 2 —— SEO 与首屏。**
⚠️ **论文公开页、文档站、演示稿分享页 ⚠️ **本质是「内容型页面」，⚠️ **需要被搜索引擎收录**，
⚠️ **纯 SPA 对 SEO 不友好**。

⚠️ **问题 3 —— 6 套构建链。**
⚠️ **Vite 配置、dev server、代理规则、HMR 补丁 ⚠️ **要维护 6 份**。

---

## 二、备选方案

### 方案 A：保持 Vite SPA

✅ 优点：零迁移成本；Vite 冷启动快；`packages/ui` 现有 tsup 打包链路不用动。

❌ 缺点：6 套路由抽象；SEO 弱；6 套构建链要维护。

### 方案 B：6 个站统一 Next.js App Router ← **已采纳**

✅ 优点：
- **一套路由/数据获取抽象**（`loading.tsx` / `error.tsx` / `not-found.tsx` / `layout.tsx`）
- **RSC + Server Actions**：⚠️ **论文/文档内容直接服务端渲染，⚠️ **SEO 与首屏都解决**
- **6 个站共用一份 Next 配置基线**（⚠️ **`packages/conventions/nextjs/`**）
- **元数据统一**：⚠️ **`metadata` / `sitemap.ts` / `robots.ts` 有标准位置**
- **图片/字体优化内置**

❌ 缺点：
- **迁移成本高**（⚠️ **`packages/ui` 要从 tsup 改成 Next 消费方式**）
- **⚠️ RSC 边界约束**（⚠️ **⚠️ **AntD + `motion` + 浏览器 API 全是 client-only，⚠️ **必须 `'use client'`**）
- **⚠️ CSS 管线要重做**（⚠️ **⚠️ **Tailwind v4 的 `@source` 扫描、`cssVar` 作用域**）

### 方案 C：混合（按站选）

❌ **❌ **已否决** —— ❌ **「每个站选不同框架」会让「同一套 UI、同一套交互」这个核心目标失效**，
❌ **也让「统一部署/统一监控」变得不可能**。

---

## 三、决策

> **全部 6 个站统一迁到 Next.js App Router。**

⚠️ **⚠️ **⚠️ **关键约束** ——
⚠️ **`packages/ui` 是所有站的共享依赖，⚠️ **⚠️ **⚠️ **⚠️ **它是迁移的「瓶颈」**：
⚠️ **⚠️ **⚠️ **⚠️ **UI 库必须先做到「在 Next.js 下能用」，⚠️ **⚠️ **⚠️ **⚠️ **否则 6 个站一起迁会同时炸**。

---

## 四、迁移顺序（⚠️ **严格串行**）

```
N0  packages/ui 适配 Next.js         ← ⭐ 瓶颈，必须先做
     ├─ CSS 管线（Tailwind v4 @source 扫描范围）
     ├─ 'use client' 边界梳理
     ├─ antd cssVar 作用域（当前在内部 div，不是 documentElement）
     ├─ 打包方式（保留 tsup 发 npm + Next transpilePackages 双轨）
     └─ 验证页：/dev/next-compat

N1  apps/web -> App Router            ← 主仓先迁，趟坑
N2  scholarspace-identity/ui           ← 纯组件库，最后接
N3  scholarspace-slides               ← 新建前端（从 0 开始，直接 Next）
N4  scholarspace-paper                ← 新建前端
N5  scholarspace-orchestra            ← 新建前端
N6  scholarspace-community            ← 新建前端
```

⚠️ **⚠️ **为什么 N3~N6 在 N1 之后** ——
⚠️ **新站从 0 开始，⚠️ **⚠️ **直接用最终形态（Next），⚠️ **⚠️ **⚠️ **⚠️ **⚠️ **不用先写 Vite 版再迁**。

---

---

## 五、关键技术风险与对策

### 风险 1：AntD 在 RSC 下不可用

AntD 全部依赖浏览器 API（`useLayoutEffect` / `document` / `window`）。

对策：
- 所有用 AntD 的组件标记 `'use client'`
- `packages/ui` 的「use client」边界要显式标注，而不是让每个站自己踩坑
- SSR 首屏只渲染纯展示组件（标题、正文、代码块），交互组件延后到 client

### 风险 2：AntD `cssVar` 作用域不在 `documentElement`

当前 `ConfigProvider` 的 `cssVar: true` 会把 CSS 变量挂在 AntD 内部的一个小 div 上，
不是 `documentElement`。这在 Next.js 的「多 layout 嵌套」下会导致变量作用域断裂。

对策：
- 改用 `cssVar: { key: 'scholarspace' }` 显式指定 key
- 主题变量改为挂在 `documentElement`（L4 层的 `--color-*` / `--gradient-*` 已经是这样）

### 风险 3：Tailwind v4 的 `@source` 扫描范围

Tailwind v4 靠 `@source` 指令扫描类名。Next.js 的扫描不到
`node_modules/@scholarspace/ui` 里的类名（我们把 `ss-*` 都写成了 plain CSS 类，
所以影响较小，但 `text-body` / `p-8` 这类 Tailwind 原生工具类仍需注意）。

对策：
- `packages/ui` 的 CSS 里显式 `@source "../../src"`（源码映射）
- 发到 npm 后用 `@source "../../node_modules/@scholarspace/ui/dist"` 兜底

### 风险 4：`motion`（Framer Motion）在 RSC 下不可用

`motion/react` 依赖 `window`。

对策：所有用动效的组件标 `'use client'`，并在 `packages/ui` 里集中导出。

### 风险 5：迁移期间双框架共存

`apps/web` 在 N1 迁移期间，Vite 和 Next 会在同一仓共存。

对策：迁移完成后立即删除 Vite 配置与 `src/app/App.tsx` 里的 `createBrowserRouter`，
用护栏 G37 禁止 `react-router-dom` 再次出现在依赖里。

---

## 六、后果

### 正面

- 6 个站一套路由抽象，loading / error / 404 行为一致
- 论文、文档、分享页天然 SSR，SEO 与首屏解决
- 构建链统一到一份 `packages/conventions/nextjs/` 基线
- `packages/ui` 的每个组件都有明确的 client / server 边界，架构更清晰

### 负面

- `packages/ui` 需要重构打包与样式管线（N0 是最大的工作量）
- 6 个站要各写一遍 `layout.tsx` / `loading.tsx` / `error.tsx` / `not-found.tsx`
- 学习成本：RSC / Server Actions / 缓存语义

### 需要额外做的准备

- `packages/conventions/nextjs/` 下一份 Next 配置基线
- 护栏 G37：禁止 `react-router-dom` 回归
- 护栏 G38：RSC 边界检查（client 组件里不能用服务端 API）

---

## 七、当前状态

| 阶段 | 状态 |
|---|---|
| ADR | 已采纳 |
| N0 `packages/ui` 适配 | **未开始**（迁移瓶颈） |
| N1 `apps/web` | 未开始 |
| N2 `identity/ui` | 未开始 |
| N3~N6 4 个独立仓前端 | 未开始（目前 0 个 `.tsx`） |
