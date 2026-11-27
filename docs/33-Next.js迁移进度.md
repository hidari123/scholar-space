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
| **N3** | `scholarspace-identity` | 进行中 |
| **N4** | `scholarspace-paper` | 未开始 |
| **N5** | `scholarspace-slides` | 未开始 |
| **N6** | `scholarspace-orchestra` | 未开始 |
| **N7** | `scholarspace-community` | 未开始 |

---

## 二、5 个独立仓的真实状态

**关键发现：4 个仓连前端都还没有。**

| 仓 | 后端 | 前端 `.tsx` | `index.html` | `next.config.ts` |
|---|---|---|---|---|
| `scholarspace-identity` | 有（Python 5 个 lib） | 3（只是组件库） | 0 | 0 |
| `scholarspace-paper` | 有 | **0** | 0 | 0 |
| `scholarspace-slides` | 有 | **0** | 0 | 0 |
| `scholarspace-orchestra` | 有 | **0** | 0 | 0 |
| `scholarspace-community` | 有 | **0** | 0 | 0 |

### identity 的特殊情况

它的 `ui/` 目录是一个**组件库**（`@scholarspace/identity-ui`），
提供 3 个组件：

- `SignInForm.tsx`
- `SignUpForm.tsx`
- `WeChatQrCode.tsx`

**但它没有「登录站」本身** ——
现在只有能复用的组件，没有能独立部署的网页。

所以 N3 不是「迁移」，是「新建」 ——
要用 N1 验证过的 App Router 骨架，从零搭出登录站的页面。

---

## 三、N3 的页面清单

登录站是 6 个站里最简单的。

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | 登录 | 邮箱 / 手机号 + 密码 |
| `/register` | 注册 | 邮箱 + 密码 + 验证码 |
| `/forgot` | 找回密码 | 发重置邮件 |
| `/wechat` | 微信扫码 | 二维码轮询 |
| `/oauth/[provider]` | OAuth 回调 | Google / GitHub |

**服务端组件能做的**

- 页面骨架、SEO metadata
- 读 cookie 决定「已登录就跳首页」
- OAuth 回调的服务端交换 token

**必须 client 的**

- 表单输入和校验
- 微信二维码轮询
- 主题 / 语言切换

---

## 四、复用的东西

| 从哪来 | 用什么 |
|---|---|
| `packages/ui` | `AuthPage` 骨架、`Input`、`Button`、`Card`、图标 |
| `packages/conventions/nextjs/template` | `app/` 骨架 + 8 条约定 |
| `@scholarspace/identity-ui` | `SignInForm` / `SignUpForm` / `WeChatQrCode` |
| identity 的 Python 后端 | 认证 API（邮箱 / 微信 / Google / GitHub） |

---

## 五、下一步

N3 完成后，N4~N7 就是同一套流程的重复 ——
每个站从 `packages/conventions/nextjs/template` 复制 `app/`，
接上自己的 API 和页面。
