/* *
 * 根布局—— 整站的 HTML 外壳。
 *
 * 这是 App Router 的唯一入口：
 * Next 把它渲染成 <html> + <body>。
 * app/page.tsx 才是首页。
 *
 * 为什么 metadata 要在这里导出
 *   App Router 的 metadata 约定是「离页面越近越优先」，
 *   根布局的 metadata 是所有页面的兜底。
 */

import type { Metadata, Viewport } from 'next';

import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ScholarSpace',
    template: '%s · ScholarSpace',
  },
  description: 'ScholarSpace —— 面向科研工作的一体化平台：论文库、演示文稿、编排、社区。',
  applicationName: 'ScholarSpace',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7fb' },
    { media: '(prefers-color-scheme: dark)', color: '#12121a' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
