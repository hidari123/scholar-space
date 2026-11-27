/**
 * 站点壳布局。
 *
 * 路由组 (shell)
 *   括号目录不会出现在 URL 里，
 *   所以 /dev/gallery 还是在根上，
 *   但它用的是壳布局（带头/侧/脚）。
 *
 * 为什么 AppShell 还是 client 组件
 *   它用 useState / useNavigate / useLocation，
 *   这些都是 React Hook，只能在 client 跑。
 *   但这不影响页面内容的服务端渲染 ——
 *   壳是 client 的，children（服务端组件）依然在边界之外，
 *   Next 会把 children 作为 slot 传下来。
 */

import { AppShell } from '../AppShell';

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
