# Next.js 验证报告（实测）

> ⚠️ **配套**：[ADR-0020](./adr/0020-nextjs-app-router.md)、[29-Next.js选型分析.md](./29-Next.js选型分析.md)
> ⚠️ **日期**：2026-11-27
> ⚠️ **目的**：⚠️ **用真刀真枪验证「packages/ui 在 Next.js 下能不能 SSR」**

---

## 一、结论

> **✅ 值。Next.js 方案成立。**

⚠️ **但有 3 个必须做的前提**，⚠️ **本报告逐条给出实测证据**。

---

## 二、实测环境

| 项 | 值 |
|---|---|
| Next.js | **16.4.6**（⚠️ 不是 15，⚠️ **16 是当前最新**） |
| React | 19.3.1 |
| TypeScript | 5.9.3 |
| Node | 24.18.0 |
| pnpm | 12.21.0 |
| 打包器 | Turbopack（Next 16 默认）+ webpack（备选） |
| Tailwind | v4.3.5，走 `@tailwindcss/postcss` |


---

## 三、核心证据：SSR HTML 里有没有内容

⚠️ **这是「值不值」的决定性证据。**

### 3.1 主页面（Server Component）

⚠️ **构建产物** `.next/server/app/index.html`（28.8 KB）实测包含：

| 检查项 | 结果 |
|---|---|
| 页面标题「Next.js SSR 验证」 | ✅ 有 |
| 论文 1「基于多模态检索的学术问答系统」 | ✅ 有 |
| 论文 2「科研工作流的增量式编排方法」 | ✅ 有 |
| 论文 3「向量数据库在文献溯源中的应用」 | ✅ 有 |
| 作者名「张三, 李四」 | ✅ 有 |
| 统计块「论文数 / 作者数 / 年份跨度」 | ✅ 有 |
| client 组件的静态部分 | ✅ 有 |
| 空态「这里是空态」 | ✅ 有 |
| **主题变量 `--ant-color-primary`** | ✅ 有 |
| **`data-scholarspace-theme`（N0-3 的修复）** | ✅ 有 |
| AntD 组件 `ant-btn-primary` | ✅ 有 |
| 我们的 `ss-empty-state` | ✅ 有 |

⚠️ **实测标签数**：`<h1>` 1 个、`<li>` 2 个。

### 3.2 对照组（全 client 页面）

⚠️ **同一个构建里的 `/client-only` 页面**（数据在 `useEffect` 里拿）：

| 检查项 | 结果 |
|---|---|
| 标题「对照组：全 client 页面」 | ✅ 有 |
| **「论文 A」（浏览器才拿到的数据）** | ❌ **没有** |

### 3.3 对比结论


| | Server Component 页 | 全 client 页 |
|---|---|---|
| SSR HTML 里有论文标题 | ✅ 有 | ❌ 没有 |
| SSR HTML 里有作者 | ✅ 有 | ❌ 没有 |
| 服务端知道数据吗 | ✅ 知道 | ❌ 不知道 |

> ⚠️ **⚠️ 这就是「SSR 到底值不值」的答案**：
> ⚠️ **同样一套 `packages/ui`，⚠️ 写法不同，⚠️ 首屏 HTML 一个有内容、一个只有骨架。**


---

## 四、交互验证

SSR 出来的只是 HTML，还要确认 hydrate 之后交互正常。

用 CDP 实测：

```
DOM: h1 = "Next.js SSR 验证"
     cards = 7, btn = 2, empty = 1
     --ant-color-primary = #611f6a
click: clicked
after click: counter=1
```

结论：

- 客户端组件在浏览器里正常 hydrate
- 点击「点我」按钮，计数器从 0 变成 1
- 主题色变量在浏览器里生效（`#611f6a`）

截图确认视觉正确：AntD 卡片、紫色主题按钮、我们的 `ss-empty-state`
空态、统计块，全部正常渲染。

---


## 五、踩到的 5 个坑（都是真 bug / 真限制）

### 坑 1：AntD 的 wave 补丁是模块级副作用

`packages/ui/src/antd.ts` 里有：

```ts
import '@ant-design/v5-patch-for-react-19';
```

这个包在**模块作用域**调用 `unstableSetRender()`。
server 组件 import 这个文件就会炸：

```
Attempted to call unstableSetRender() from the server but
unstableSetRender is on the client.
```

**修复**：`antd.ts` 加 `'use client'`。

（补丁包自己已经带 `'use client'`，但只有 importer 也是 client 模块时才有用。）

### 坑 2：`theme/provider.tsx` 用了 hooks 但没标 client

```
You're importing a module that depends on `useState` into a
React Server Component module.
```

**修复**：加 `'use client'`。

这个 bug 在纯 Vite 下**永远看不出来**（所有东西都在浏览器跑）。

### 坑 3：AntD 的 `theme.getDesignToken` 在服务端不可用

`antd/es/theme/index.js` 带 `'use client'`，
所以从 `antd` 根导入的 `theme.getDesignToken` 在 RSC 下是 client reference：

```
TypeError: e.theme.getDesignToken is not a function
```

**修复**：深路径导入无副作用的底层实现：

```ts
import getDesignToken from 'antd/es/theme/getDesignToken';
import defaultAlgorithm from 'antd/es/theme/themes/default';
import darkAlgorithm from 'antd/es/theme/themes/dark';
import compactAlgorithm from 'antd/es/theme/themes/compact';
```

实测确认这 4 个文件都没有 `'use client'`。

### 坑 4：混合 barrel 会把 server helper 变成 client reference

`packages/ui/src/index.ts` 同时 re-export 了：
- client 组件（`react/*`、`antd`）
- server 安全的 theme helper（`theme/theme-builder`）

**实测**：server 组件从根导入调用 `buildAntdTheme()` 会失败：

```
Attempted to call buildAntdTheme() from the server but
buildAntdTheme is on the client.
```

**修复**：新增服务端专用入口 `packages/ui/src/theme/index.ts`，
导出 `buildAntdTheme` / `buildGlobalCssVars` / `DEFAULT_BRAND` 等，
包名 `@scholarspace/ui/theme`。

**同时**：根入口的 `'use client'` 必须去掉，tsup 的 `banner` 也必须去掉
（banner 会把 `'use client'` 贴回产物顶部，等于没改）。

### 坑 5：打包会破坏 RSC 边界

**实测**：`dist/index.js` 里 `'use client'` 出现 **0 次**。

原因：tsup/esbuild 把模块图拍平了，per-module 的指令全丢了。

**这意味着**：
- workspace 内（Next 从源码编译）—— **没问题**
- 发布了 npm 包再用 —— **⚠️ 边界会丢**

**待决**：npm 包要么保留源码作为 exports 条件，要么站点用
`transpilePackages` + workspace 源码。

---


## 六、两个环境限制（不是我们的 bug，但影响方案）

### 限制 1：pnpm hoisted 布局下 Turbopack 找不到 next

**实测**：`apps/next-verify` 里放一个最简 Next 页面（不 import 任何我们的包），
构建照样失败：

```
Error: Could not find the Next.js package (next/package.json)
Filesystem root used for resolution: C:\work\scholarspace\apps\next-verify
```

原因：`nodeLinker: hoisted` 把 `next` 放在**workspace 根**的
`node_modules`，而 Turbopack 从 app 目录解析。

`turbopack.root` 在 Next 16 里**不生效**（实测设了相对和绝对路径都一样）。

**绕法**（本次验证用的）：
- 验证 app 放在 workspace 外（`C:/work/nxt-standalone`），`pnpm install --ignore-workspace`
- 或者用 webpack（`next build --webpack`），它对 monorepo 更宽容


### 限制 2：Turbopack 不让 symlink 指向项目外

```
Symlink node_modules/@scholarspace/ui/src/index.ts could not be resolved:
the symlink target leaves the filesystem root
```

**影响**：如果独立仓要引用主仓的 `packages/ui` 源码，
**必须用相对路径在 workspace 内**，不能用 junction 指向外面。

⚠️ 这其实**印证了 polyrepo 的现实**：独立仓之间本来就是各自独立的，
⚠️ 它们要装 `@scholarspace/ui` 就得走 npm —— ⚠️ 而 npm 包的边界问题
（坑 5）必须先解决。

---

## 七、这一批改了什么（都是 packages/ui 的真 bug）

| 文件 | 改动 | 为什么 |
|---|---|---|
| `src/antd.ts` | 加 `'use client'` | 模块级副作用不能跑在服务端 |
| `src/theme/provider.tsx` | 加 `'use client'` | 用了 hooks |
| `src/theme/theme-builder.ts` | 深路径导入 `getDesignToken` + 3 个算法 | 根导出的 `theme.*` 是 client reference |
| `src/index.ts` | **去掉** `'use client'` | 根 barrel 混合了 client 和 server 模块 |
| `src/theme/index.ts` | **新增**（服务端专用入口） | server 组件要能 CALL 主题助手 |
| `tsup.config.ts` | **去掉** `banner` | banner 会把 `'use client'` 贴回产物顶部 |
| `package.json` | 加 `./theme` 子路径导出 | 让 server 侧能 import 服务端入口 |

### 新增护栏

| 编号 | 作用 |
|---|---|
| **G38**（已改） | 层入口必须有 `'use client'`；**根入口必须没有** |
| **G39** | 站配置必须从基线派生 |
| **G41**（新） | `theme/index.ts` 只能导出无 client 指令、无 hooks 的模块 |

⚠️ **G41 修了一个「护栏形同虚设」的 bug**：
⚠️ **正则 `/from '\.\/(\w+)'/g` 匹配不到 `./theme-builder`**
⚠️ **（因为 `\w` 不含连字符），⚠️ **⚠️ **导致模块列表永远是空的**。
⚠️ **改完正则后护栏才真正开始工作。**

---

## 八、验证

- `pnpm run verify` → EXIT 0
- `node tools/guards/dist/cli.js run` → **22/23 通过，0 错误**
  （G38/G39/G41 三个新护栏全绿）
- packages/ui 单测：241 → **245**（新增 4 个 ThemeStyle 测试）
- guards 单测：**15 个** Next.js 相关用例全过
- 浏览器实测：SSR HTML 有完整内容 + client 组件能 hydrate + 点击有效

---

## 九、还剩什么

| 项 | 状态 |
|---|---|
| 独立仓的 npm 包如何保留 RSC 边界 | **待决**（坑 5） |
| pnpm hoisted + Turbopack 的 `next` 解析 | **待解**（限制 1） |
| 各站迁移到 App Router | N1~N6 |
| 4 个独立仓的前端 | 还没开始（现在 0 个 .tsx） |

⚠️ **⚠️ 下一步建议**：


⚠️ **下一步建议**：

⚠️ **先解「限制 1」（pnpm hoisted + Turbopack 找不到 next）**，
⚠️ **因为这是所有 6 个站都会撞上的**。

实测过的三条路：

| 方案 | 实测结果 |
|---|---|
| 站点在 workspace 内 + Turbopack | 失败（找不到 next） |
| 站点在 workspace 内 + webpack | **成功** |
| 站点在 workspace 外 + `--ignore-workspace` + Turbopack | **成功** |

⚠️ **最省事的路**：⚠️ **6 个站都用 webpack（`next build --webpack`）**。
