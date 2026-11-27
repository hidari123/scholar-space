# Next.js 迁移方案

> ⚠️ **配套 ADR**：[ADR-0020 前端框架统一为 Next.js App Router](./adr/0020-nextjs-app-router.md)
> ⚠️ **状态**：✅ **已采纳，N0 待开工**

---

## 一、目标

⚠️ **6 个站全部迁到 Next.js App Router**：

| 仓 | 站点 | 迁移前 | 迁移后 |
|---|---|---|---|
| `scholarspace` | 工作台 | Vite SPA（`apps/web`） | Next.js App Router |
| `scholarspace-slides` | 演示文稿 | **无前端** | Next.js App Router（新建） |
| `scholarspace-paper` | 论文库 | **无前端** | Next.js App Router（新建） |
| `scholarspace-orchestra` | 编排 | **无前端** | Next.js App Router（新建） |
| `scholarspace-community` | 社区 | **无前端** | Next.js App Router（新建） |
| `scholarspace-identity` | 账号 | 纯组件库（tsup） | 组件库 + Next.js 登录页 |

---

## 二、现状勘察（⚠️ **实测数据，不是估计**）

### 2.1 `packages/ui`

| 项 | 实测 | 影响 |
|---|---|---|
| `'use client'` 标记 | **0 个文件** | ⚠️ **全部要补** |
| 依赖浏览器 API 的目录 | `control/` `mobile/` `page/doc-toc` `site/` `composite/` | ⚠️ **这些必须 client** |
| 打包方式 | tsup（`build:js` + `build:css` 两步） | ⚠️ **Next 不消费 tsup 产物，需要双轨** |
| CSS 入口 | `styles.css` 里 10 个 `@import` | ✅ **Next 直接 import 这个文件就行** |
| Tailwind v4 `@source` | **没有** | ⚠️ **要补，否则 Next 扫不到工具类** |
| `sideEffects` | 指向 CSS 文件 | 已经对了 |
| `exports` | 有 `./styles.css` 子路径 | ✅ **Next 可以直接 import** |

⚠️ **关键结论**：
⚠️ **`packages/ui` 现在是「纯客户端库」的形态**（⚠️ **tsup 打包 + 0 个 `'use client'`**）。
⚠️ **Next.js 的 RSC 会把没标 `'use client'` 的组件当服务端组件**，⚠️ **凡是用了 hook / 事件处理器的都会炸**。

### 2.2 `apps/web`

| 项 | 实测 |
|---|---|
| 构建 | Vite + `react-router-dom` |
| 路由 | `createBrowserRouter`（⚠️ **无 loader / action / SSR**） |
| 状态 | `@tanstack/react-query` + `zustand` |
| `next.config.ts` | ❌ 不存在 |

### 2.3 4 个独立仓

⚠️ **全部 0 个 `.tsx`，也都没有 `@scholarspace/ui` 依赖**。

⚠️ **这是最大的缺口** —— ⚠️ **用户明确要求「每个项目都能独立上线运行」**，
⚠️ **但它们现在连前端都没有**。

---

## 三、迁移总策略

---


### 3.1 ⚠️ 关键决策：`packages/ui` 不改造成 RSC-native

⚠️ **两个方案**：

| 方案 | 做法 | 代价 | 收益 |
|---|---|---|---|
| **A（推荐）** | `packages/ui` 整体是 **client 组件库**（入口文件加 `'use client'`） | ⚠️ 服务端渲染时这些组件不参与 SSR | ✅ 改动最小，零心智负担 |
| B | 拆成 server / client 两套 | ⚠️ 工作量翻倍，所有组件重新分类 | ✅ SSR 能吃到组件库 |

⚠️ **选 A**，理由：

1. ⚠️ **AntD 本身就是 client-only**，选 B 也要标 `'use client'`
2. ⚠️ **我们 6 个站里，真正需要 SSR 的只有「公开内容页」**（论文详情、文档、分享页）
3. ⚠️ **这些页面的做法**：
   - ⚠️ **`layout.tsx` / `page.tsx` 是 server component**（拿数据、生成 metadata）
   - ⚠️ **内部用 client 的 UI 组件**（`<Suspense>` 包起来）
   - ⚠️ **首屏 HTML 里会有「外壳 + 内容骨架」，⚠️ **⚠️ **正文数据是 SSR 出来的**

### 3.2 关键决策：`packages/ui` 保持 tsup 打包，Next 用 `transpilePackages`


---

## 四、分阶段实施计划

### N0 — `packages/ui` 适配 Next.js（**瓶颈，必须先做**）

| # | 任务 | 具体做法 | 验收 |
|---|---|---|---|
| N0-1 | **`'use client'` 边界** | 给 `packages/ui` 的所有入口文件加 `'use client'` | 护栏 G38 检查通过 |
| N0-2 | **CSS 入口打通** | Next 里 `import '@scholarspace/ui/styles.css'` | 页面样式完全一致 |
| N0-3 | **Tailwind `@source`** | `packages/ui` 的 CSS 里补 `@source "../../src"` | Tailwind 工具类在 Next 下也生效 |
| N0-4 | **AntD `cssVar` 作用域** | 改成 `cssVar: { key: 'scholarspace' }` + 主题变量挂 `documentElement` | 嵌套 layout 下变量不断 |
| N0-5 | **`transpilePackages`** | Next 配置里加 `transpilePackages: ['@scholarspace/ui']` | 源码映射能打到 TS 源码 |
| N0-6 | **验证页** | 建一个最小的 Next app 渲染全部组件 | 截图对比 Vite 版无差异 |

**N0 的产出**：
- `packages/ui/src/index.ts` 顶部加 `'use client'`
- `packages/conventions/nextjs/` 下的配置基线
- 一个能跑的 Next 验证 app

### N1 — `apps/web` -> App Router（**趟坑阶段**）

```
apps/web/
├── next.config.ts          ← 新建
├── app/
│   ├── layout.tsx          ← 根布局（SiteProvider + 全局 CSS）
│   ├── page.tsx            ← 工作台首页
│   ├── loading.tsx         ← 全局 loading
│   ├── error.tsx           ← 全局 error
│   ├── not-found.tsx       ← 404
│   ├── (dev)/              ← 路由组：/dev/* 实验室（不参与生产导航）
│   ├── help/page.tsx
│   ├── privacy/page.tsx
│   └── terms/page.tsx
├── src/
│   ├── components/         ← client 组件
│   ├── lib/                ← 数据获取（server）
│   └── stores/             ← zustand（client）
```

**N1 的关键决策**：

### N1 的关键决策

1. **`app/` 下只放「路由 + 数据获取 + metadata」**，交互组件全在 `src/components/`
2. **路由分组 `(dev)/`**：实验室页面放进路由组，⚠️ **不污染生产 URL 结构**

3. **保留 `@tanstack/react-query`**：客户端缓存仍然需要，Next 不替代它
4. **`zustand` 移到 `src/stores/`**：标 `'use client'`，只在 client 组件里用
5. **`metadata` 统一在 `layout.tsx` / `page.tsx` 导出**，不在组件里写 SEO 标签
6. **`PageTransition` 改造**：现在是 CSS animation，Next 下改为 `template.tsx` 的 key 变化触发
7. **删除 `createBrowserRouter`**：⚠️ 路由完全由 `app/` 目录结构决定

### N1 的路由映射

| Vite 路由 | Next App Router | 文件 |
|---|---|---|
| `/` | `/` | `app/page.tsx` |
| `/help` | `/help` | `app/help/page.tsx` |
| `/privacy` | `/privacy` | `app/privacy/page.tsx` |
| `/terms` | `/terms` | `app/terms/page.tsx` |
| `/dev/overlays` | `/dev/overlays` | `app/(dev)/dev/overlays/page.tsx` |
| `/dev/controls` | `/dev/controls` | `app/(dev)/dev/controls/page.tsx` |
| `/dev/composite` | `/dev/composite` | `app/(dev)/dev/composite/page.tsx` |
| `/dev/pages` | `/dev/pages` | `app/(dev)/dev/pages/page.tsx` |
| `/dev/mobile` | `/dev/mobile` | `app/(dev)/dev/mobile/page.tsx` |

---

## 五、N2~N6 —— 4 个独立仓 + identity

### N2 — `scholarspace-identity/ui`

- 保留现有 tsup 打包（它是**纯组件库**，⚠️ **不一定要做成站点**）
- 额外加一个 `apps/web/` 的 Next 站（登录/注册页）

### N3~N6 —— 4 个独立仓的新前端

⚠️ 这 4 个仓**目前 0 个 .tsx**，所以是「从 0 建」，不是「迁移」。

每个仓的最小结构（⚠️ 完全一样，只换站名和内容）：

```
scholarspace-<site>/
├── package.json           # 加 next / react / @scholarspace/ui
├── next.config.ts
├── tsconfig.json
├── app/
│   ├── layout.tsx         # 站级布局（SiteProvider + 全局 CSS）
│   ├── page.tsx           # 首页
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
└── src/
    └── components/        # 该站特有组件
```

各站定位：

| 仓 | 站点 | 首个页面 | SSR 要点 |
|---|---|---|---|
| `slides` | 演示文稿 | 演示稿列表 / 编辑器 | 分享页必须 SSR（SEO + 预览卡片） |
| `paper` | 论文库 | 论文详情 | **全部公开论文页 SSR**（SEO 核心） |
| `orchestra` | 编排 | 编排任务 | 任务列表可 client |
| `community` | 社区 | 帖子流 | 公开帖 SSR |

⚠️ **关键前置条件**：`@scholarspace/ui` 必须先发布到 npm，
否则这 4 个仓装不上 UI 库（⚠️ **现在它们连依赖都没写**）。

---

## 六、配套的护栏（G37~G40）

| 编号 | 名称 | 检查什么 | 级别 |
|---|---|---|---|
| **G37** | 禁 react-router-dom 回归 | 6 个仓的 `package.json` 不许再出现 | 错误 |
| **G38** | RSC 边界 | `packages/ui` 的入口文件必须有 `'use client'` | 错误 |
| **G39** | Next 配置基线 | 6 个仓的 `next.config.ts` 必须从基线派生 | 警告 |
| **G40** | 禁直接 import antd | 已有 G7，⚠️ **扩展到 `packages/ui` 之外的所有仓** | 错误 |

⚠️ **⚠️ G38 的实现思路**：
⚠️ **检查 `packages/ui/src/index.ts` 和每个 `react/*/index.tsx` 的第一行**，

### G38 的实现思路

- 检查 `packages/ui/src/index.ts` 和每个 `react/*/index.tsx` 的第一行，必须是 `'use client';`
- 允许白名单（纯 server 安全的模块，比如 `tokens.ts` / `breakpoint.ts`）

---

## 七、验收标准

### 每个阶段的验收

| 项 | 标准 |
|---|---|
| 构建 | 该仓 `pnpm run build` EXIT=0 |
| 类型 | `pnpm run typecheck` 无错误 |
| 测试 | 该仓全部测试通过 |
| 护栏 | `node tools/guards/dist/cli.js run` 0 错误 |
| 视觉 | 截图对比 Vite 版，⚠️ **关键页面像素级一致** |
| SSR | `curl` 页面源码，⚠️ **能看到正文内容**（⚠️ **不是空 div**） |

### 全流程完成的标准

1. 6 个仓都能 `pnpm run build` 出生产包
2. 6 个仓都跑在 Next.js 上，⚠️ **都能独立部署**

3. `packages/ui` 已发布到 npm，4 个独立仓能真正装上
4. 公开内容页（论文详情 / 分享页）的 SSR 生效，源码里有正文
5. 新增护栏 G37~G40 全部通过

---

## 八、风险与回退

| 风险 | 概率 | 影响 | 对策 |
|---|---|---|---|
| `'use client'` 漏标导致运行时报错 | 高 | N0 阶段炸 | N0-1 一次性全标 + G38 护栏兜底 |
| CSS 变量在嵌套 layout 下断裂 | 中 | 样式错乱 | N0-4 改成挂 `documentElement` + `cssVar: { key }` |
| Tailwind 工具类在 Next 下失效 | 中 | 布局塌了 | N0-3 补 `@source` + N0-6 验证页 |
| `motion` 的 `layoutId` 在 SSR 下报错 | 低 | 导航指示条失效 | 该组件标 client，⚠️ 只在 client 渲染 |
| Next 15 的 async `params` 改动 | 中 | 动态路由取不到参数 | 全部用 `await params` |
| npm 发布流程没通 | 中 | 独立仓装不上 UI | N0 先做一次真实发布演练 |

### 回退策略

- ⚠️ 每个阶段一个 commit，⚠️ 出问题就 `git revert` 那一个 commit
- ⚠️ N1 期间 Vite 和 Next 共存，⚠️ 迁移稳定后再删 Vite 配置
- ⚠️ N3~N6 是新建，⚠️ 出问题直接删目录重来，⚠️ 不影响其他仓

---

## 九、工作量估算

| 阶段 | 主要工作量 | 难度 |
|---|---|---|
| N0 `packages/ui` 适配 | 加 `'use client'`、CSS `@source`、`cssVar` 作用域、验证页 | 中 |
| N1 `apps/web` | 路由搬迁、`layout.tsx`、metadata、SSR 数据获取 | 中高 |
| N2 identity | 加一个 Next 站 | 低 |
| N3~N6 4 个独立仓 | 各建一个 Next 站 + 首个页面 | 低（模板化） |

⚠️ **N0 是所有后续阶段的前置**，⚠️ 不做完 N0，N1 没法开工。

---

## 十、下一步

⚠️ **立即开始 N0**，⚠️ 拆成 6 个小步（每个一个 commit）：

1. `packages/ui` 加 `'use client'` 边界 + 护栏 G38
2. `packages/conventions/nextjs/` 配置基线
3. AntD `cssVar` 作用域修正
4. Tailwind `@source` 补齐
5. 建最小 Next 验证 app（渲染全部实验室页面）
6. 截图对比 Vite 版，⚠️ 确认零差异
