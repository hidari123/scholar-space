'use client';

/**
 **设计实验室总目录**—— `/dev` 的入口页。
 *
 **用户反馈：「给一个总的页面，上面有目录链接，我可以分别跳转」**。
 **之前 `/dev` 是个空路由**，**11 个实验室只能靠手敲 URL 进**。
 *
 **为什么放在 `(shell)` 路由组里**——
 **它要带站点的头 / 侧边栏 / 脚**，**和别的实验室页保持一致**。
 */

import DevIndexPage from '../../../src/screens/dev/DevIndexPage';

export default function Page() {
  return <DevIndexPage />;
}
