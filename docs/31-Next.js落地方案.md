# Next.js 落地方案（推荐版）

> ⚠️ **配套**：[ADR-0020](./adr/0020-nextjs-app-router.md)、[29-Next.js选型分析.md](./29-Next.js选型分析.md)、[30-Next.js验证报告.md](./30-Next.js验证报告.md)
> ⚠️ **日期**：2026-11-27
> ⚠️ **前提**：N0-5 / N0-6 已实测跑通 SSR，本方案基于实测结论

---

## 一、结论先行

> **推荐：6 个站统一用 Next.js 16 App Router，但有 3 条硬约束。**

⚠️ **实测已经证明**（不是分析）：

| 已验证 | 结果 |
|---|---|
| `packages/ui` 能不能 SSR | ✅ 能，HTML 里有完整内容 |
| AntD 能不能在 RSC 下用 | ✅ 能，但 `theme.getDesignToken` 要深路径导入 |
| client 组件能不能 hydrate | ✅ 能，点击/输入实测有效 |
| 主题变量能不能进首屏 HTML | ✅ 能（`data-scholarspace-theme`） |
| Turbopack 在 pnpm hoisted 布局下 | ❌ 找不到 `next` |
| npm 打包会不会丢 RSC 边界 | ❌ 会（实测 0 次 `'use client'`） |

---

## 二、3 条硬约束（不做就一定出问题）

### 约束 1：内容页必须用「服务端内容 + client 外壳」

⚠️ **实测对照**：

| | Server Component 页 | 全 client 页 |
|---|---|---|
| SSR HTML 有论文标题 | ✅ 有 | ❌ 没有 |
| 服务端知道数据吗 | ✅ 知道 | ❌ 不知道 |

⚠️ **写法**：

```tsx
// app/papers/page.tsx —— 服务端组件，负责取数 + 渲染内容
export default async function PapersPage() {
  const papers = await db.queryPapers();   // 直接查，不用 fetch 自己
  return (
    <>
      <PaperList papers={papers} />          {/* 纯展示，服务端渲染 */}
      <FilterPanel />                       {/* 交互部分，client 组件 */}
    </>
  );
}
```

⚠️ **反模式**（❌ 千万别写）：

```tsx
'use client';                              // ❌ 整个页面变成 client
export default function PapersPage() {
  const [papers, setPapers] = useState([]);
  useEffect(() => { fetch('/api/papers')... }, []);   // ❌ 首屏空白
}
```

### 约束 2：服务端助手必须走专用入口

⚠️ **实测**：从根 `@scholarspace/ui` 导入 `buildAntdTheme` 会炸：

```
Attempted to call buildAntdTheme() from the server but
buildAntdTheme is on the client.
```

✅ **正确写法**：

```tsx
import { ScholarThemeProvider, ThemeStyle } from '@scholarspace/ui';   // 组件
import { DEFAULT_BRAND, buildAntdTheme } from '@scholarspace/ui/theme'; // 助手
```

⚠️ **护栏 G41 盯着这条**。

### 约束 3：打包不能带 `next`，且要用 webpack

⚠️ **实测**：
- `dist/index.js` 里 `'use client'` 出现 **0 次**（tsup 拍平了模块图）
- Turbopack 在 pnpm hoisted 布局下找不到 `next`

✅ **对策**：
1. **打包不带 next**：`createNextConfig` 里的 `transpilePackages` 只列 UI 包
2. **站点用 webpack**：`next build --webpack` / `next dev --webpack`
3. **UI 包从源码编译**：`transpilePackages: ['@scholarspace/ui']`

---

## 三、目录与分层

⚠️ **每个站都是独立的 Next 应用，共享 packages/ui。**

```
scholarspace/                     主仓（scholarspace.com）
├── apps/web/                     主站
│   ├── app/
│   │   ├── layout.tsx            服务端：主题变量注入
│   │   ├── page.tsx              服务端：首屏内容
│   │   └── (client)/             交互区（client 组件）
│   ├── next.config.ts            createNextConfig({ siteId: 'scholarspace' })
│   └── src/styles.css            @import ui 源码 + @source
├── packages/ui/                  共享组件库（npm）
├── packages/conventions/nextjs/  Next 配置基线
└── packages/services/            Python 后端

scholarspace-slides/              PPT 站（独立仓）
scholarspace-paper/               论文站（独立仓）
scholarspace-orchestra/           编排站（独立仓）
scholarspace-community/           社区站（独立仓）
scholarspace-identity/            登录站（独立仓）
```

⚠️ **server / client 分界表**（每个站都一样）：

| 层 | 位置 | 能否服务端 |
|---|---|---|
| 主题变量注入 | `layout.tsx` | ✅ 服务端 |
| 首屏内容 | `page.tsx` | ✅ 服务端 |
| 列表/详情数据 | `page.tsx` 的 async 函数 | ✅ 服务端 |
| 表单/筛选/弹层 | `(client)/` 目录 | ❌ client |
| 图表/编辑器 | `(client)/` 目录 | ❌ client |

---

## 四、执行顺序（N1 ~ N7）

| 阶段 | 内容 | 产出 |
|---|---|---|
| **N1** | `apps/web` 迁到 App Router | 主站跑通，作为样板 |
| **N2** | 样板固化到 `packages/conventions` | 其他站直接抄 |
| **N3** | `scholarspace-identity` | 登录站（最简单，先做） |
| **N4** | `scholarspace-paper` | 论文站（SEO 最刚需） |
| **N5** | `scholarspace-slides` | PPT 站 |
| **N6** | `scholarspace-orchestra` | 编排站 |
| **N7** | `scholarspace-community` | 社区站（最复杂，最后做） |

⚠️ **每个阶段一个 commit**，遵循「多审查 / 多注释 / 多 commit」。


---

## 五、要改的基线配置

### 5.1 `packages/conventions/nextjs/next.config.base.ts`

⚠️ **要加的 3 样东西**：

**① `transpilePackages` 只列 UI 包**

```ts
transpilePackages: ['@scholarspace/ui'],
```

⚠️ **绝对不能把 `next` 放进去** —— 那是把 Next 自己重新编译一遍。

**② 站点用 webpack 的约定**

⚠️ 实测 Turbopack 在 pnpm hoisted 布局下找不到 `next`，
⚠️ 所以约定每个站用 webpack：

```json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack",
    "start": "next start"
  }
}
```

**③ `outputFileTracingRoot` 指向 workspace 根**

⚠️ 实测 Next 会警告：
`Both outputFileTracingRoot and turbopack.root are set, but they must have the same value.`

⚠️ 而且站独立部署时需要把 workspace 根的文件（monorepo 的依赖）打进去。

### 5.2 每个站的 `styles.css`

⚠️ **必须 import 源码版样式表**（实测：import dist 产物不会生成 app 的类）：

```css
@import '@scholarspace/ui/styles.css';

@source '../app';
@source '../src';
```

⚠️ **`@source` 相对于 CSS 文件所在目录**，不是项目根。

### 5.3 `packages/ui` 的发布方式

⚠️ **这是最大的未决项**。实测 `dist/index.js` 里 `'use client'` 是 0 次 ——
⚠️ **发布成 npm 包后，RSC 边界就丢了**。

⚠️ **三个选项**：

| 方案 | 做法 | 优点 | 缺点 |
|---|---|---|---|
| **A（推荐）** | npm 包保留**源码**作为 exports 条件 | 边界完整 | 包体积大 |
| B | 站点用 `transpilePackages` + workspace 源码 | 边界完整 | 独立仓拿不到源码 |
| C | 每个组件单独打一个入口文件 | 边界完整 | 构建配置复杂 |

⚠️ **推荐 A**：

```json
"exports": {
  ".": {
    "types": "./dist/index.d.ts",
    "import": "./src/index.ts"
  },
  "./theme": {
    "types": "./src/theme/index.ts",
    "import": "./src/theme/index.ts"
  }
}
```

⚠️ 这样 `next` 的 `transpilePackages` 会把它当源码编译，
⚠️ per-module 的 `'use client'` 就完整了。

⚠️ 需要先验证 npm 发布后 `transpilePackages` 能不能编译 node_modules 里的源码，
⚠️ **这是 N2 的第一件事**。


---

## 六、风险与回退

| 风险 | 概率 | 影响 | 对策 |
|---|---|---|---|
| npm 包发布后 RSC 边界丢失 | 中 | 高 | N2 先验证；不行就退回「站点内联源码」 |
| Turbopack 在别的环境也找不到 next | 中 | 中 | 已约定用 webpack |
| 6 个站同时改，出问题难定位 | 中 | 中 | 严格按 N1→N7 顺序，N1 跑通再往下 |
| 独立仓的 Python 后端对接变复杂 | 低 | 中 | 后端不动，只改前端 |
| `box-sizing` 这类 CSS 坑还有别的 | 中 | 中 | 加护栏 G42（见下） |

⚠️ **回退方案**：每个站保留 `vite` 分支，随时可以切回去。
⚠️ `packages/ui` 本身是框架无关的，迁移期间两边都能用。

---

## 七、要加的护栏

| 编号 | 作用 | 状态 |
|---|---|---|
| G38 | 层入口必须有 `'use client'`；根入口必须没有 | ✅ 已加 |
| G39 | 站配置必须从基线派生 | ✅ 已加 |
| G41 | 服务端主题入口只能导出无 client 指令、无 hooks 的模块 | ✅ 已加 |
| **G42** | 禁止在 `@theme` 里占用 Tailwind 保留命名空间 | ⬜ 待加 |
| **G43** | 禁止在源码里硬编码 `var(--spacing-*)`（要用 `--space-*`） | ⬜ 待加 |
| **G44** | 内容站必须存在服务端 page 组件（不能全是 `'use client'`） | ⬜ 待加 |

⚠️ **G42 / G43 的必要性**（实测教训）：

```css
/* ❌ 绝对不能这样 —— 撞 Tailwind 的宽度刻度 */
--spacing-5xl: 4rem;

/* ✅ 自己的命名空间 */
--space-5xl: 4rem;
```

⚠️ 这个 bug 的杀伤力：**所有用了 `max-w-*` / `w-*` / `p-*` / `gap-*` 的页面全废**。

---

## 八、工作量估算

| 阶段 | 内容 | 预估 |
|---|---|---|
| N1 | `apps/web` 迁 App Router | 2~3 天 |
| N2 | 基线固化 + npm 发布验证 | 1~2 天 |
| N3 | identity 登录站 | 1 天 |
| N4 | paper 论文站 | 2~3 天 |
| N5 | slides PPT 站 | 2~3 天 |
| N6 | orchestra 编排站 | 2~3 天 |
| N7 | community 社区站 | 3~4 天 |
| — | 4 个独立仓的 UI 组件接入 | 3~5 天 |

⚠️ **总计约 3 周**（不含各站自己的业务功能开发）。

---

## 九、第一步做什么

> **N1：把 `apps/web` 迁到 App Router。**

⚠️ **理由**：
1. `apps/web` 是主仓里的，工具链最全，出了问题最好查
2. 迁完就是**其他 5 个站的样板**
3. 顺便把 `packages/conventions` 补齐（配置基线 + 样式约定 + 目录约定）

⚠️ **N1 的验收标准**：
- `pnpm run build` 通过（用 webpack）
- 首屏 HTML 里有真实内容（curl 能看到）
- 主题变量在首屏 HTML 里
- client 组件 hydrate 正常
- `pnpm run verify` EXIT 0
- 护栏 0 错误
