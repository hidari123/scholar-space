# Next.js 迁移进度

> 配套：[ADR-0020](./adr/0020-nextjs-app-router.md)、[31-Next.js落地方案.md](./31-Next.js落地方案.md)、[32-UI设计总览页索引.md](./32-UI设计总览页索引.md)
> 更新：2026-11-27

---

## 一、进度

| 阶段 | 内容 | 状态 |
|---|---|---|
| **N0** | Next.js 16 实测验证 + 基线配置 | 完成 |
| **N1** | `apps/web` 迁到 App Router | 完成 —— 15 路由，SSR 验证通过 |
| **N2** | 样板固化到 `packages/conventions` | 完成 —— 站点模板 + G44 护栏 |
| **N3** | `scholarspace-identity` | 完成 —— **新建**登录站，5 路由 |
| **N4** | `scholarspace-paper` | 进行中 |
| **N5** | `scholarspace-slides` | 未开始 |
| **N6** | `scholarspace-orchestra` | 未开始 |
| **N7** | `scholarspace-community` | 未开始 |

---

## 二、5 个独立仓的真实状态

**关键发现：4 个仓连前端都还没有。**

| 仓 | 后端 | 前端 `.tsx` | `index.html` | `next.config.ts` |
|---|---|---|---|---|
| `scholarspace-identity` | 有（Python 4 个 lib） | 3（组件库）+ **5（新站）** | 0 | **1** |
| `scholarspace-paper` | 有 | **0** | 0 | 0 |
| `scholarspace-slides` | 有 | **0** | 0 | 0 |
| `scholarspace-orchestra` | 有 | **0** | 0 | 0 |
| `scholarspace-community` | 有 | **0** | 0 | 0 |

### identity 的特殊情况

它的 `ui/` 目录是**组件库**（`@scholarspace/identity-ui`），
提供 3 个组件：

- `SignInForm.tsx`
- `SignUpForm.tsx`
- `WeChatQrCode.tsx`

**原本它没有「登录站」本身** ——
只有能复用的组件，没有能独立部署的网页。

所以 N3 不是「迁移」，是**从零新建**。

---

## 三、N3 的页面清单

| 路由 | 类型 | 页面 |
|---|---|---|
| `/` | 静态 | 登录（邮箱 / 手机号 + 密码） |
| `/register` | 静态 | 注册（邮箱 + 密码 + 验证码） |
| `/wechat` | 静态 | 微信扫码 |
| `/oauth/[provider]` | **动态** | OAuth 回调（服务端换 token） |

**服务端组件能做的**

- 页面骨架、SEO metadata
- OAuth 回调的服务端 token 交换

**必须 client 的**

- 表单输入和校验
- 微信 SDK 加载
- 主题 / 语言切换

---

## 四、⚠️ AntD 的 SSR 样式必须提取

AntD v5 是 CSS-in-JS，样式在**运行时**注入 `<style>`。
SSR 阶段 React 不跑 effect，
所以服务端渲染出来的 HTML 里**一条 AntD 样式都没有**。

**表现**：Tabs 标签竖排、Input 没边框、Button 是浏览器默认灰色按钮。

**修法**：`@ant-design/cssinjs` 的 `createCache` + `extractStyle`，
配合 Next.js 的 `useServerInsertedHTML`。

**效果**：首页 HTML 从 17 KB 变成 805 KB。

参考实现：`scholarspace-identity/web/src/providers/AntdStyleProvider.tsx`

---

## 五、复用的东西

| 从哪来 | 用什么 |
|---|---|
| `packages/ui` | `AuthPage` 骨架、`Input`、`Button`、`Card`、图标 |
| `packages/conventions/nextjs/template` | `app/` 骨架 + 8 条约定 |
| `@scholarspace/identity-ui` | `SignInForm` / `SignUpForm` / `WeChatQrCode` |
| identity 的 Python 后端 | 认证 API（邮箱 / 微信 / Google / GitHub） |

---

## 六、下一步

N4~N7 是同一套流程的重复 ——
每个站从 `packages/conventions/nextjs/template` 复制 `app/`，
接上自己的 API 和页面。

**⚠️ 每个站都要做 AntD 的 SSR 样式提取** ——
不然首屏是没样式的原始 HTML。
