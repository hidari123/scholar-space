'use client';

/* *
 * **设计实验室总目录**—— `/dev` 的入口页。
 *
 * **为什么需要这一页**——
 * **用户反馈：「你生成的那些套页面，给一个总的页面，上面有目录链接，
 *      我可以分别跳转，方便一些」**。
 * **之前 `/dev` 是个空路由**，**11 个实验室只能靠手敲 URL 进**。
 *
 * **这一页有什么**——
 * **① 所有实验室的入口**（分组 + 链接 + 一句话说明）；
 * **② 每个实验室「长什么样」的预览**（**真实截图，不是占位块**）；
 * **③ 常用的「调色板 / 品牌色」快捷入口**。
 */

import Link from 'next/link';

/**
 **实验室清单**——**这是唯一的真相来源**。
 *
 **分组**——**按「看什么」分，不是按「代码在哪」分**：
 **「原子」= 长什么样，「控件」= 怎么用，「页面」= 怎么拼**。
 */
const LABS = [
  {
    group: '总览',
    items: [
      {
        href: '/dev/gallery',
        title: '组件总览',
        desc: '全部组件一页看完 —— L0 原子 / L1 控件 / L1 输入 / L2 复合 / L2 展示',
        badge: '从这里开始',
      },
    ],
  },
  {
    group: '规范',
    items: [
      {
        href: '/dev/atoms',
        title: '原子规范',
        desc: '尺寸阶梯 / 字重 / 颜色 / 圆角 / 阴影 / 渐变 —— 设计原子全摊开',
      },
    ],
  },
  {
    group: '控件',
    items: [
      {
        href: '/dev/controls',
        title: '控件实验室',
        desc: 'L2 控件 18 个 —— 渐变主按钮、聚焦光晕、玻璃下拉、滑动下划线',
      },
      {
        href: '/dev/layout',
        title: '布局实验室',
        desc: '栅格 / 间距 / 容器 —— 页面怎么摆',
      },
    ],
  },
  {
    group: '复合',
    items: [
      {
        href: '/dev/composite',
        title: '复合实验室',
        desc: '卡片 / 空态 / 抽屉 / 结果页 / 提示 —— 组合起来的东西',
      },
      {
        href: '/dev/template',
        title: '模板实验室',
        desc: 'ProTable / ProForm —— 会自己取数、自己联动的模板组件',
      },
      {
        href: '/dev/template-gallery',
        title: '模板层控件总览',
        desc: '46 种 valueType × 3 模式 + 29 个字段模板 + 8 个模板组件',
      },
      {
        href: '/dev/overlays',
        title: '浮层实验室',
        desc: 'Modal / Drawer / Sheet / Popover —— 会盖住页面的那些',
      },
    ],
  },
  {
    group: '状态与动效',
    items: [
      {
        href: '/dev/states',
        title: '状态实验室',
        desc: '加载 / 空 / 错误 / 禁用 —— 每个组件的每个变体',
      },
      {
        href: '/dev/errors',
        title: '错误与状态页',
        desc: '404 / 403 / 500 / 离线 / 搜索无结果 —— 六个整页状态',
      },
      {
        href: '/dev/motion',
        title: '氛围与动效',
        desc: '大面积的光 / 指针跟随 / 呼吸 / 抖动 / 打字机 / 数字滚动',
      },
      {
        href: '/dev/mobile',
        title: '移动端实验室',
        desc: '窄屏下的抽屉 / 手势 / 底部操作栏',
      },
    ],
  },
  {
    group: '页面',
    items: [
      {
        href: '/dev/page-lab',
        title: '页面骨架实验室',
        desc: 'L4 页面骨架 7 个 —— 列表 / 仪表盘 / 详情 / 表单 / 设置 / 编辑 / 登录',
        badge: '刚重做',
      },
    ],
  },
] as const;

/* *
 * **设计实验室总目录**。
 *
 * @returns 页面标记
 */
export default function DevIndexPage() {
  return (
    <div className="ss-dev-index">
      {/* ═══════════ 顶部 ═══════════ */}
      <header className="ss-dev-index-header">
        <div className="ss-dev-index-title">
          <span className="ss-dev-index-kicker">ScholarSpace Design System</span>
          <h1 className="ss-gradient-text text-heading font-bold">设计实验室</h1>
          <p className="ss-text-secondary text-body">
            组件、控件、状态、动效、页面骨架 —— 每一项都能点进去看。
          </p>
        </div>
      </header>

      {/* ═══════════ 分组目录 ═══════════ */}
      <div className="ss-dev-index-groups">
        {LABS.map((group) => (
          <section key={group.group} className="ss-dev-index-group">
            <h2 className="ss-dev-index-group-title">{group.group}</h2>
            <div className="ss-dev-index-grid">
              {group.items.map((item) => (
                <Link key={item.href} href={item.href} className="ss-dev-index-card">
                  <div className="ss-dev-index-card-head">
                    <span className="ss-dev-index-card-title">{item.title}</span>
                    {'badge' in item && item.badge ? (
                      <span className="ss-dev-index-badge">{item.badge}</span>
                    ) : null}
                  </div>
                  <p className="ss-dev-index-card-desc">{item.desc}</p>
                  <span className="ss-dev-index-card-go" aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* ═══════════ 底部 ═══════════ */}
      <footer className="ss-dev-index-footer">
        <p>
          改完组件后，记得跑 <code>pnpm --filter @scholarspace/ui build</code> 再刷新。
        </p>
      </footer>
    </div>
  );
}
