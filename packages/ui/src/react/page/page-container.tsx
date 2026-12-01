/* *
 *  PageContainer —— 唯一的页面内容容器。
 *
 * ======================================================================
 *  ** 为什么要有这个组件** ——
 * ======================================================================
 *
 * **实测问题**：**每个页面骨架都用白卡片包起来**， **看着很难看**。
 * ```
 * 页面外壳（白卡片）
 *   └─ 页头（白卡片）
 *      └─ 工具栏（白卡片）
 *         └─ 内容区（白卡片）
 *            └─ 侧栏（白卡片）
 * ```
 * ** 五层白卡片套在一起**， **页面就没有「空气」了**。
 *
 * ======================================================================
 *  **参考 Ant Design Pro 的做法** ——
 * ======================================================================
 *
 * **读了 `@ant-design/pro-layout@7.22.7` 的源码**，
 * **ProComponents 的页面结构是这样的**：
 * ```
 * ProLayout
 * ├── GlobalHeader        玻璃
 * ├── SiderMenu            玻璃
 * └── GridContent          ← 只有 max-width: 1152; margin: 0 auto
 *     └── PageContainer
 *         ├── PageHeader   ghost=true（透明）
 *         └── children     ← 直接铺在页面背景上
 * ```
 *
 * ** `GridContent` 的完整样式**：
 * ```js
 * { width: '100%', '&-wide': { maxWidth: 1152, margin: '0 auto' } }
 * ```
 * **没有背景、没有边框、没有阴影、没有圆角。**
 *
 * ** `PageContainer` 的完整样式**：
 * ```js
 * { position: 'relative', '&-children-container': { paddingBlockEnd: 24, paddingInline: 40 } }
 * ```
 * **同样没有背景、没有边框、没有阴影。**
 *
 * ** 页头为什么是透明的** —— `PageContainer` 内部强制传 `ghost: true`：
 * ```js
 * '&&-ghost': { backgroundColor: token.pageHeaderBgGhost }   // 透明
 * ```
 *
 * ======================================================================
 *  ** 我们的对应设计** ——
 * ======================================================================
 *
 * | ProComponents | 我们 |
 * |---|---|
 * | `GridContent` | `.ss-page-container`（透明 + 可选窄栏） |
 * | `PageContainer` | `PageContainer` 组件 |
 * | `PageHeader ghost` | `.ss-page-header`（无背景） |
 * | `PageContainer` 的 `tabList` | `.ss-page-tabs` |
 * | `PageContainer` 的 `footer` | `.ss-page-footer`（毛玻璃 + 上边线） |
 *
 * ** 关键**：
 * **① 容器本身没有背景** ——  **背景由布局层（`SiteShell`）提供**；
 * **② 页头没有背景** ——  **只靠「左侧色条 + 渐隐分隔线」区分**；
 * **③ 工具栏没有背景** ——  **只有一条渐隐分隔线**；
 * **④ 卡片只给「内容单元」** ——  **表格、图表、表单分组**。
 */

'use client';

import type { ReactNode } from 'react';
import * as React from 'react';
import { FadeIn } from '../../motion/primitives';
import { type ContentWidth, resolveContentWidth, space } from '../../tokens';
import { Portal } from '../atomic/portal';
import { useScrolled, useSelfFooterBounds } from './use-sticky-footer';

/* *
 *  ** 内容宽度** ——  **和 ProComponents 的 `contentWidth` 对齐**，
 *  **但支持任意 CSS 长度**（ **用户要求：「所有的组件都需要可配置」**）。
 *
 * | 值 | 宽度 | 适用 |
 * |---|---|---|
 * | `'fluid'` | 100% | 仪表盘、宽表格 |
 * | `'fixed'` | 1152px | 列表页、详情页（**ProComponents 的默认值**） |
 * | `'narrow'` | 760px | 表单页、登录页 |
 * | `'900px'` / `'72rem'` | 任意长度 |  **精确控制** |
 * | `'80%'` | 相对父容器 |  **按比例** |
 * | `'90vw'` | 相对视口 |  **按视口** |
 *
 *  ** 完整定义见 `tokens/width.ts`**。
 */
export type { ContentWidth } from '../../tokens/width';

export interface PageContainerProps {
  /** 标题。 */
  title?: ReactNode | undefined;
  /** 副标题 / 描述。 */
  description?: ReactNode | undefined;
  /** 面包屑。 */
  breadcrumb?: ReactNode | undefined;
  /** 右上角操作区。 */
  actions?: ReactNode | undefined;
  /** 工具栏（筛选、搜索、视图切换）。 */
  toolbar?: ReactNode | undefined;
  /** 标签页。 */
  tabs?: ReactNode | undefined;
  /** 主内容。 */
  children?: ReactNode | undefined;
  /** 底部固定操作栏。 */
  footer?: ReactNode | undefined;
  /**
   *  ** 内容宽度** ——  **默认「最大宽度」（100%）**。
   *
   *  ** 为什么默认是最大宽度** ——
   *    **用户要求：「如果没传的话， 默认要给最大宽度的，
   *     跟之前的保持一致」**。
   *
   *  ** 支持任意 CSS 长度** ——
   *    **`'900px'` / `'72rem'` / `'80%'` / `'90vw'`  都能传**。
   *    ** 为什么用 CSS 变量而不是 class** ——
   *    **class 映射只能覆盖「预设过的值」**，
   *    **CSS 变量  任意值都能传**。
   */
  contentWidth?: ContentWidth | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 *  PageContainer —— 唯一的页面内容容器。
 *
 *  ** 和旧骨架的差别** ——
 *    **① 没有白卡片外框** ——  **背景由布局层提供**；
 *    **② 页头 / 工具栏都不带背景** ——  **只靠分隔线区分**；
 *    **③ 内容区默认窄栏（1152px）** ——  **一行能读完**。
 *
 * @param props 组件属性
 * @returns 页面容器
 */
export function PageContainer({
  title,
  description,
  breadcrumb,
  actions,
  toolbar,
  tabs,
  children,
  footer,
  contentWidth,
  className,
}: PageContainerProps) {
  const hasHeader = Boolean(title || description || actions || breadcrumb);

  //  ** 滚动状态** ——  **底部操作栏「平时隐形，滚动时吸底」**。
  //  **理由见 `use-sticky-footer.ts` 的注释**。
  const scrolled = useScrolled();

  //  ** 内容区 ref** ——  ** 用来量底部栏的水平对齐**。
  //  ** 每个 `PageContainer` 各有一个** ——
  //  ** 一页上可能有多个 `PageContainer`**（ **演示页就有 5 个**），
  //  ** 共用一个 ref 会让底部栏对齐到「第一个」容器**。
  const contentRef = React.useRef<HTMLDivElement>(null);

  //  ** 底部栏的水平边界** ——  **`fixed` 默认是「相对视口」的**，
  //  ** 不对齐的话，操作栏会横跨整个屏幕**。
  const { bounds, footerRef } = useSelfFooterBounds(contentRef);

  return (
    <div
      /**
       * 宽度变量挂在外层 wrapper 上。
       *
       * 为什么不能直接挂在 `.ss-page-container` 上 ——
       * inline style 的优先级比 media query 高，
       * 响应式规则就盖不住它
       * （实测：窄屏的宽度降级没生效，`--ss-content-max` 一直是 1600px）。
       *
       * 挂到外层之后，
       * 响应式可以在 `.ss-page-container` 上重新设这个变量，
       * 内层的规则优先于继承来的外层值。
       */
      className="ss-page-container-outer"
      style={
        {
          //  ** 宽度走 CSS 变量** ——  **任意值都能传**。
          '--ss-content-max': resolveContentWidth(contentWidth),
        } as React.CSSProperties
      }
    >
      <div
        ref={contentRef}
        className={['ss-page-container', className ?? ''].filter(Boolean).join(' ')}
      >
        {hasHeader ? (
          <FadeIn>
            {breadcrumb ? <div className="ss-page-breadcrumb">{breadcrumb}</div> : null}

            <div className="ss-page-header">
              <div style={{ minWidth: 0, flex: 1 }}>
                {title ? <div className="ss-page-title">{title}</div> : null}
                {description ? <div className="ss-page-description">{description}</div> : null}
              </div>

              {actions ? (
                <div className="ss-page-actions" style={{ gap: space.sm }}>
                  {actions}
                </div>
              ) : null}
            </div>
          </FadeIn>
        ) : null}

        {tabs ? (
          <FadeIn delay={40}>
            <div className="ss-page-tabs">{tabs}</div>
          </FadeIn>
        ) : null}

        {toolbar ? (
          <FadeIn delay={60}>
            <div className="ss-page-toolbar">{toolbar}</div>
          </FadeIn>
        ) : null}

        {children ? (
          <div className="ss-page-content">
            <StaggerContent>{children}</StaggerContent>
          </div>
        ) : null}

        {footer ? (
          /**
           * 底部栏走 Portal ——
           *
           * 为什么要 Portal ——
           * `.ss-page-shell-content` 上有 `backdrop-filter`，
           * 而 **`backdrop-filter` 会给 `position: fixed` 的后代
           * 创造一个新的包含块**。
           *
           * 结果 footer's `left` / `right` 是相对那个盒子算的，
           * 不是相对视口 —— 实测底部栏偏了 459px。
           *
           * Portal 把它搬到 `body` 下，重新回到视口坐标系。
           */
          <Portal>
            <div
              ref={footerRef}
              className="ss-page-footer"
              data-scrolled={scrolled ? 'true' : 'false'}
              /**
               * 底部栏的水平对齐 ——
               *
               * 变量必须写在 **footer 自己** 上，
               * 不能写在内容容器上 ——
               * **footer 通过 Portal 挂在 `body` 下**，
               * **和内容容器不是父子关系**，**继承不到**。
               *
               * `left` / `right` 是相对视口的
               * （Portal 保证了没有别的包含块）。
               */
              style={
                {
                  '--ss-footer-left': `${bounds.left}px`,
                  '--ss-footer-right': `${bounds.right}px`,
                } as React.CSSProperties
              }
            >
              <div className="ss-page-footer-inner">{footer}</div>
            </div>
          </Portal>
        ) : null}
      </div>
    </div>
  );
}

/* *
 *  **内部 —— 内容错峰入场**。
 *
 *  **为什么单独拆出来** ——  **避免 `PageContainer` 的复杂度超标**（ **Biome 上限 15**）。
 */
function StaggerContent({ children }: { children: ReactNode }) {
  return <div className="ss-page-content-inner">{children}</div>;
}
