# Next.js 选型分析（不考虑迁移成本）

> ⚠️ **前置**：[ADR-0020](./adr/0020-nextjs-app-router.md)（决策：6 站统一 Next.js）
> ⚠️ **本文档回答**：到底该不该用 Next.js —— 只谈产品诉求，不谈迁移成本

---

## 一、结论

**用 Next.js。** 但不是「把现在的 SPA 搬进 Next.js」—— 那样 SSR 收益是 0。

⚠️ **正确的用法**：内容型页面把「数据 + 正文」放 server 侧渲染，
交互型页面（工作台、编排台）用 client 组件。

⚠️ **一句话判据**：
> **Next.js 对「3 个内容型站」是刚需，对「2 个应用型站」是锦上添花。**

---

## 二、6 个站的产品形态（实测）

| 站 | 类型 | 登录墙 | SEO 需求 | 首屏诉求 |
|---|---|---|---|---|
| scholarspace（工作台） | 应用型 | 是 | 低 | 快（大量交互） |
| scholarspace-paper（论文库） | **内容型** | 部分 | **极高** | **内容直出** |
| scholarspace-slides（演示文稿） | 混合 | 部分 | 中 | **分享页必须快** |
| scholarspace-orchestra（编排） | 应用型 | 是 | 极低 | 一般 |
| scholarspace-community（社区） | **内容型** | 部分 | **极高** | **内容直出** |
| scholarspace-identity（登录页） | 内容型 | 否 | 低（OAuth 回调需要） | 必须快 |

**统计**：内容型 3 个（paper / community / identity）、应用型 2 个、混合型 1 个。

---


## 三、四个诉求逐条对比

### 诉求 1：SEO（论文/文档/分享页要被搜到）

**纯 SPA —— 不行**

- 首屏 HTML 是空 div，爬虫要执行 JS 才能拿到内容
- Google 能执行 JS，但有渲染延迟，索引优先级更低
- 百度 / 微信 / 小红书等国内渠道基本不执行 JS → 收录不了
- Open Graph / Twitter Card 预览抓不到内容 → **「分享一个演示稿链接」这个动作直接废了**

**Next.js —— 行**

- RSC 直接把内容渲染进 HTML，所有爬虫都能拿到
- 社交平台预览卡片正常
- 注意：Next.js 也不保证收录，还要配 sitemap / robots / canonical

**结论：这是决定性的一条。** 产品要做「公开论文库」「社区」「分享演示稿」，
就必须要 SSR。

---

### 诉求 2：首屏速度 / SSR

**纯 SPA**

```
HTML(空) → 下载 JS → 解析 → 执行 → 渲染 → 拉数据 → 再渲染
```
三到四跳白屏，而且 AntD + motion 全在首屏 JS 里。

**Next.js**

内容直出，首屏 HTML 就有内容。

**⚠️ 但有个大坑**（见第四节）：如果页面的可见内容全部由 client 组件渲染，
SSR 就只输出了一个空壳 + loading 状态 —— **收益 0，JS 体积一点没少**。

---

### 诉求 3：统一路由抽象（loading/error/404 一套）

**纯 SPA**：React Router 7 支持 loader / errorElement / 嵌套路由，
但要「6 个站各写一遍」。

**Next.js**：约定式 —— 文件名即路由，`loading.tsx` / `error.tsx` /
`not-found.tsx` 放在约定位置，嵌套 layout 自动共享外壳。

**⚠️ 诚实地说**：React Router 7 也能做到，只是要靠脚手架 + 团队纪律。
Next.js 的优势是「零配置就有」。

---

### 诉求 4：统一构建/部署链

**纯 SPA**：Vite 配置要维护 6 份（dev server / proxy / alias / env）。

**Next.js**：一份 `next.config.ts` 基线 + 6 份薄配置，
一份 Dockerfile 模板，输出结构统一（standalone）。

---


## 四、⚠️ Next.js 在这个项目里的三个真实代价

### 代价 1：组件库是 client-only，SSR 收益可能归零

**实测**：`packages/ui` 的 36 个 `.tsx` 里，22 个（61%）必须标 `'use client'`。
AntD 本身是 client-only，`motion/react` 是 client-only，
连业务页面骨架（ListPage / DetailPage / EditorPage）也是 client。

**⚠️ 这意味着**：如果一个页面的「可见内容」全部由 client 组件渲染，
服务端渲染出来就是个空壳。

**✅ 解法**：内容型页面必须走「children 模式」：

```tsx
// app/papers/[id]/page.tsx —— server component
export default async function Page({ params }) {
  const { id } = await params;
  const paper = await getPaper(id);          // server 侧 fetch

  return (
    <PaperShell title={paper.title}>          {/* client 外壳 */}
      <PaperContent paper={paper} />          {/* server 渲染的纯 HTML */}
    </PaperShell>
  );
}
```

⚠️ **⚠️ 这不是 Next.js 的「默认用法」，⚠️ **⚠️ **是「正确用法」**。
⚠️ **如果按默认用法（整页 client），Next.js 就白迁了。**

---

### 代价 2：React Router 7 框架模式是等价物

**这个反驳成立**，必须正视：

| 能力 | Next.js | React Router 7 框架模式 |
|---|---|---|
| 路由约定 | 文件名即路由 | 需自己写路由表 |
| 数据获取 | server component | loader |
| 错误边界 | error.tsx 约定 | errorElement |
| loading | loading.tsx 约定 | HydrateFallback |
| 流式 | Suspense / Await | defer / Await |
| 部署 | 自带 server | 自己写 express |
| 元数据 | metadata 约定 | 自己写 |

**⚠️ 结论**：Next.js 的真正优势不是「能不能做」，而是「约定」。
⚠️ **如果团队纪律好，用 React Router 7 + 脚手架也能达到同等效果。**

⚠️ **但这个项目的情况是**：
⚠️ **6 个仓独立开发、独立上线，「靠纪律」的可靠性远低于「靠框架约定」。**

---

### 代价 3：Next.js 的心智负担

- RSC / Server Actions / 缓存语义（`revalidate`, `cache()`, `dynamic`）
- `params` / `searchParams` 在 Next 15 是 async
- client / server 边界的判断要靠经验


## 五、⚠️ **关键**：什么情况下 Next.js 是错的

⚠️ **如果出现下面任一条，Next.js 就不划算**：

| 条件 | 后果 |
|---|---|
| ⚠️ **全部页面都是 client 组件** | SSR 收益 0，但多背 RSC 心智负担 |
| ⚠️ **不需要 SEO / 社交预览** | 纯 SPA 够了 |
| ⚠️ **强依赖 client-only 库且无法分层** | SSR 拿不到内容 |
| ⚠️ **需要 WebSocket 长连接为主** | SSR 帮不上忙 |

**⚠️ 这个项目命中哪几条？**

- ❌ 「全部页面都是 client 组件」→ **不命中**（但**要主动设计**才能避免）
- ❌ 「不需要 SEO」→ **命中反面**（论文库 + 社区必须 SEO）
- ❠️ 「强依赖 client-only 库」→ ⚠️ **部分命中**（AntD + motion）
- ❌ 「WebSocket 为主」→ ❌ **不命中**

**⚠️ 结论**：Next.js 的收益成立，但**取决于怎么用**，


## 六、✅ 落地方案（如果采纳 Next.js）

### 6.1 分层策略 —— 每个站不是「全 client」也不是「全 server」

```
┌─────────────────────────────────────────────────┐
│  layout.tsx  (server)                           │
│   · <html> <head> <ThemeStyle> ← SSR 就有主题    │
│   · 站点外壳（header / footer / 导航）            │
├─────────────────────────────────────────────────┤
│  page.tsx  (server)                             │
│   · fetch 数据                                   │
│   · generateMetadata → SEO / 社交卡片           │
│   · 渲染「内容」为纯 HTML                        │
├─────────────────────────────────────────────────┤
│  <XxxShell>  (client)                           │
│   · 交互外壳（筛选、编辑、分页、弹层）             │
│   · 通过 children 接收 server 渲染的内容           │
└─────────────────────────────────────────────────┘
```

⚠️ **关键**：**内容在 server，外壳在 client**，不是反过来。

### 6.2 各站的 server / client 分界

| 站 | server 侧（要 SSR 的） | client 侧（要交互的） |
|---|---|---|
| paper | 论文列表、详情页、作者页、搜索结果页 | 编辑器、评论框、点赞 |
| community | 帖子流、帖子详情、个人主页 | 发帖、回复、点赞、关注 |
| slides | **分享出来的演示稿页** | 编辑器、播放控制 |
| orchestra | 任务列表 | 编排器、拖拽 |
| scholarspace | 站状态卡片 | 全部 |
| identity | 登录/注册页 | 表单交互、OAuth 跳转 |

### 6.3 必须做的三件事

1. **`packages/ui` 保持 client 组件库** —— 已完成（N0-1）
2. **每个站有 server 侧的「纯展示」组件** —— ⚠️ **不能只有 client 版本**
   ⚠️ **（比如 `PaperContent` 要有一个 server-safe 的版本）**
3. **护栏强制** —— ⚠️ **加一条 G40：内容型站必须有 server 侧页面组件**

### 6.4 ⚠️ 需要注意的坑

| 坑 | 说明 |
|---|---|
| ⚠️ **`cookies()` / `headers()` 让整页变 dynamic** | 认证态的页面不能静态化，要配 `revalidate` 或 ISR |
| ⚠️ **`params` 在 Next 15 是 async** | `const { id } = await params` |
| ⚠️ **AntD 的 `cssVar` 作用域** | 嵌套 layout 下变量会断（已在 N0-3 处理） |
| ⚠️ **AntD 的 wave 在 SSR 下不触发** | 点击光圈本来就是 client 行为，没影响 |
| ⚠️ **Tailwind `@source` 扫描范围** | 每个站都要声明自己的（已在 N0-4 处理） |
| ⚠️ **`motion` 的 `layoutId`** | 需要 client 渲染，SSR 时降级 |

---

## 七、最终建议

**采纳 Next.js**，但要接受一个前提：

> Next.js 只解决「内容型页面」的问题。
> 工作台、编排台这两个应用型站点，Next.js 的收益主要在
> 「路由约定统一」和「构建链统一」，SSR 收益很小。

**理由（按重要性排序）**：

1. **SEO / 社交预览是刚需** —— 论文库 + 社区 + 演示稿分享，
   这三个场景纯 SPA 直接做不到。这是唯一「不做就不行」的一条。

2. **6 仓独立开发，靠约定比靠纪律可靠** —— Next.js 的文件名即路由、
   `error.tsx` / `loading.tsx` 约定位置，对多团队并行更友好。

3. **构建/部署链统一** —— 一份配置基线 + 6 份薄配置。

**但必须同时接受 3 个约束**：

1. ⚠️ **内容型页面必须走「server 渲染内容 + client 外壳」的 children 模式**，
   ⚠️ **不然 SSR 收益归零**
2. ⚠️ **`packages/ui` 保持 client 组件库**，⚠️ **不为了 SSR 拆成两套**
3. ⚠️ **加护栏强制约束**（G40：内容型站必须有 server 侧页面组件）

**⚠️ 如果这 3 条做不到，就不该用 Next.js** —— ⚠️ **那纯 SPA + 脚手架更划算。**

---

## 八、与已有工作的关系

⚠️ **本分析不推翻已完成的 N0 工作**：

| 已完成 | 是否因为这个结论而作废 |
|---|---|
| N0-1 `'use client'` 边界 + 护栏 G38 | ❌ 不作废（Next.js 必需） |
| N0-2 Next 配置基线 + 护栏 G39 | ❌ 不作废（Next.js 必需） |
| N0-3 SSR 安全的 CSS 变量注入 | ❌ 不作废（Next.js 必需） |
| N0-4 Tailwind `@source` | ❌ 不作废（Next.js 必需） |
| ADR-0020 + 迁移方案 | ❌ 不作废 |
