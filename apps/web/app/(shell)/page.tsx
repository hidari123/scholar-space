/**
 * 首页 —— 工作台。
 *
 * 服务器组件
 *   数据在服务端取，HTML 直接带上内容。
 *   首屏不空白 —— 这是 SSR 的核心价值。
 *
 * 客户端部分
 *   「打开」按钮的跳转逻辑在 client 组件里（SiteCard），
 *   页面本身不需要是 client。
 */

import { DashboardPage } from '../../src/screens/dashboard/DashboardPage';

export default function HomePage() {
  return <DashboardPage />;
}
