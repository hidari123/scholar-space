/* *
 * L4 页面骨架—— 列表页 / 详情页 / 表单页 / 仪表盘 / 编辑器。
 *
 * **这一层是「标准格式」的核心**——
 *   6 个独立站的每个页面，都是这几个骨架的组合。
 * **只要骨架统一，5 个站就长得像同一个产品。**
 *
 * **为什么要自己写而不直接用 AntD 的 Layout**——
 *   AntD 的 Layout 只有 Sider/Header/Content/Footer 四个格子，
 * **没有「工具栏」「分页」「固定操作栏」这些页面级约定**。
 *   各站自己拼 → 拼法各不相同 → 看起来不像一个产品。
 */

'use client';

import type { ReactNode } from 'react';
import * as React from 'react';
import { Button, Drawer, Spin } from '../../antd';
import type { IllustrationScene } from '../../illustrations';
import { FadeIn, Stagger, StaggerItem } from '../../motion/primitives';
import {
  type ContentWidth,
  resolveContentMaxWidth,
  resolveContentWidth,
  space,
} from '../../tokens';
import { IconMenu, IconSettings } from '../atomic/icons';
import { EmptyState } from '../composite';
import { useSafeTranslate } from '../i18n-safe';
import { useIsHydrated, useIsMobile } from '../mobile/breakpoint';

import { PageContainer } from './page-container';
import { PageTransition, type PageTransitionProps } from './page-transition';

// ══════════════════════════════════════════════════════════
// ① 内部工具
// ══════════════════════════════════════════════════════════

/* *
 * 内部—— 加载遮罩。
 *
 * **用骨架屏而不是转圈**—— 转圈让人等，骨架屏让人知道会看到什么。
 */
function PageLoading({ children }: { children?: ReactNode }) {
  return (
    <div style={{ position: 'relative', minHeight: 240 }}>
      <Spin
        spinning
        fullscreen={false}
        style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center' }}
      />
      <div style={{ opacity: 0.35, pointerEvents: 'none' }}>{children}</div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ② 列表页
// ══════════════════════════════════════════════════════════

export interface ListPageProps {
  /** 标题。*/
  title: ReactNode;
  /** 描述。*/
  description?: ReactNode | undefined;
  /** 主操作区（标题右侧）。*/
  actions?: ReactNode | undefined;
  /** 工具栏（搜索、筛选、视图切换）。*/
  toolbar?: ReactNode | undefined;
  /** 内容。*/
  children?: ReactNode;
  /** 加载中。*/
  loading?: boolean | undefined;
  /** 空态。*/
  empty?:
    | {
        /** 插画场景。*/
        illustration?: IllustrationScene | undefined;
        /** 标题。*/
        title?: string | undefined;
        /** 说明。*/
        description?: ReactNode | undefined;
        /** 操作按钮。*/
        action?: ReactNode | undefined;
      }
    | undefined;
  /** 分页。*/
  pagination?: ReactNode | undefined;
  /** 底部固定操作栏。*/
  footer?: ReactNode | undefined;
  /**
   *  ** 内容宽度** ——  **默认「最大宽度」**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'1400px'` / `'85%'`  都能传**。
   */
  contentWidth?: ContentWidth | undefined;
  className?: string | undefined;
}

/* *
 * ① 列表页——**所有列表页的标准格式**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ 标题                          [主操作]        │  ← 标题栏
 * │ 描述                                        │
 * ├─────────────────────────────────────────────┤
 * │ [搜索] [筛选] [视图] [排序]                   │  ← 工具栏
 * ├─────────────────────────────────────────────┤
 * │              内容区                          │
 * ├─────────────────────────────────────────────┤
 * │              分页                            │
 * └─────────────────────────────────────────────┘
 * ```
 */
export function ListPage({
  title,
  description,
  actions,
  toolbar,
  children,
  loading = false,
  empty,
  pagination,
  footer,
  contentWidth,
  className,
}: ListPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      {/*  ** 组合 `PageContainer`** ——  **页头/工具栏/底部栏都归它管**。 */}
      <PageContainer
        title={title}
        description={description}
        actions={actions}
        toolbar={toolbar}
        footer={footer}
        contentWidth={contentWidth}
      >
        <ListPageContent loading={loading} empty={empty}>
          {children}
        </ListPageContent>

        {pagination ? (
          <FadeIn delay={120}>
            <div className="ss-page-pagination">{pagination}</div>
          </FadeIn>
        ) : null}
      </PageContainer>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 详情页
// ══════════════════════════════════════════════════════════

export interface DetailPageProps {
  /** 标题。*/
  title: ReactNode;
  /** 描述/副标题。*/
  description?: ReactNode | undefined;
  /** 面包屑（返回 + 路径）。*/
  breadcrumb?: ReactNode | undefined;
  /** 主操作区。*/
  actions?: ReactNode | undefined;
  /** 主内容。*/
  children?: ReactNode;
  /** 侧栏（窄屏会移到主内容下方）。*/
  aside?: ReactNode | undefined;
  /**
   *  ** 侧栏宽度** ——  **默认 `280px`**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'320px'` / `'20rem'` / `'25%'`  都能传**。
   */
  asideWidth?: ContentWidth | undefined;
  /**
   *  ** 正文的最大宽度** ——  **默认「吃满剩余空间」**。
   */
  mainWidth?: ContentWidth | undefined;
  /** 加载中。*/
  loading?: boolean | undefined;
  /** 底部固定操作栏。*/
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/* *
 * 内部—— 列表页的内容区。
 *
 * **为什么拆出来**——
 *「加载 / 有内容 / 空态」三层嵌套判断让 `ListPage` 的认知复杂度
 *   超过 Biome 的上限（15）。拆出来既降复杂度，又让逻辑更清楚。
 */
function ListPageContent({
  loading,
  empty,
  children,
}: {
  /** 加载中。*/
  loading: boolean;
  /** 空态。*/
  empty: ListPageProps['empty'];
  /** 内容。*/
  children: ReactNode;
}) {
  if (loading) return <PageLoading>{children}</PageLoading>;

  if (children) return <Stagger>{children}</Stagger>;

  // **空态必须真的渲染出来**——
  //   之前定义了 `empty` prop 但从来没显示过，
  //   结果列表页空的时候是一片空白（连插画都没有）。
  if (!empty) return null;

  return (
    <FadeIn delay={80}>
      <EmptyState
        // **默认给一张插画**——**理由见 `EmptyState` 的注释**。
        // **不传的话，空态只有一行字，看着很「空」**。
        illustration={empty.illustration ?? 'empty-list'}
        {...(empty.title ? { title: empty.title } : {})}
        {...(empty.description ? { description: empty.description } : {})}
        {...(empty.action ? { action: empty.action } : {})}
      />
    </FadeIn>
  );
}

/* *
 * ② 详情页——**所有详情页的标准格式**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ ← 返回   面包屑                              │
 * ├──────────────────────────┬──────────────────┤
 * │ 标题              [操作]  │                  │
 * │ 描述                     │  侧栏            │
 * │                          │  (窄屏移到下方)  │
 * │  主内容                  │                  │
 * └──────────────────────────┴──────────────────┘
 * ```
 */
export function DetailPage({
  title,
  description,
  breadcrumb,
  actions,
  children,
  aside,
  asideWidth = '280px',
  mainWidth,
  loading = false,
  footer,
  className,
}: DetailPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      {/*  ** 组合 `PageContainer`** ——  **面包屑/页头/底部栏都归它管**。 */}
      <PageContainer
        title={title}
        description={description}
        breadcrumb={breadcrumb}
        actions={actions}
        footer={footer}
      >
        {/**两栏布局**——**见 `styles/pages.css` 的 `.ss-page-detail`**/}
        <div
          className="ss-page-detail"
          /**
           * 侧栏宽度走父容器的 CSS 变量。
           *
           * 为什么挂在父容器上而不是侧栏自己——
           * 如果挂在侧栏上，就是 inline style，
           * 优先级比 media query 高，
           * 响应式规则盖不住它（实测 900px 下侧栏还是 280px）。
           *
           * 挂在父容器上，
           * 响应式就能用「侧栏自己上的规则」覆盖这个变量。
           */
          style={{ '--ss-aside-width': resolveContentWidth(asideWidth) } as React.CSSProperties}
        >
          {/**  正文 **fit 剩下的宽度** ——  **可传上限** */}
          <div
            className="ss-page-detail-main"
            style={{ maxWidth: resolveContentMaxWidth(mainWidth) }}
          >
            {loading ? (
              <PageLoading>{children}</PageLoading>
            ) : (
              <FadeIn delay={80}>{children}</FadeIn>
            )}
          </div>

          {aside ? (
            <aside className="ss-page-detail-aside">
              <FadeIn delay={120}>{aside}</FadeIn>
            </aside>
          ) : null}
        </div>
      </PageContainer>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 表单页
// ══════════════════════════════════════════════════════════

export interface FormPageProps {
  /** 标题。*/
  title: ReactNode;
  /** 描述。*/
  description?: ReactNode | undefined;
  /** 主操作区（标题右侧，通常是「保存」）。*/
  actions?: ReactNode | undefined;
  /** 表单内容。*/
  children?: ReactNode;
  /** 底部固定操作栏。*/
  footer?: ReactNode | undefined;
  /** 加载中（提交中）。*/
  submitting?: boolean | undefined;
  /**
   *  ** 内容宽度** ——  **默认 `narrow`（760px）**。
   *
   *  ** 为什么表单页默认窄栏** ——
   *    **表单是「一列一列填」的**， **太宽的话眼睛要来回扫**。
   *    ** 但可以覆盖** ——  ** 不传就用窄栏， 传了按传的来**。
   */
  contentWidth?: ContentWidth | undefined;
  className?: string | undefined;
}

/* *
 * ③ 表单页——**所有表单页的标准格式**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ 标题                          [保存]          │
 * │ 描述                                        │
 * ├─────────────────────────────────────────────┤
 * │  表单字段                                    │
 * │                                              │
 * ├─────────────────────────────────────────────┤
 * │              [取消] [保存]        ← 固定底部  │
 * └─────────────────────────────────────────────┘
 * ```
 */
export function FormPage({
  title,
  description,
  actions,
  children,
  footer,
  submitting = false,
  contentWidth = 'narrow',
  className,
}: FormPageProps) {
  return (
    <div className={['ss-page', 'ss-page-form', className ?? ''].filter(Boolean).join(' ')}>
      {/*  ** 组合 `PageContainer`** ——  **宽度可配**（ **默认窄栏**）。 */}
      <PageContainer
        title={title}
        description={description}
        actions={actions}
        contentWidth={contentWidth}
        footer={
          footer ? (
            <>
              {submitting ? <Spin size="small" /> : null}
              {footer}
            </>
          ) : undefined
        }
      >
        {/**窄栏居中**——**见 `styles/pages.css` 的 `.ss-page-form-body`**/}
        <div className="ss-page-form-body">
          <FadeIn delay={60}>{children}</FadeIn>
        </div>
      </PageContainer>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 仪表盘
// ══════════════════════════════════════════════════════════

export interface StatItem {
  /** 指标名。*/
  label: string;
  /** 数值。*/
  value: ReactNode;
  /** 单位/后缀。*/
  suffix?: string | undefined;
  /** 趋势（正数=上升，负数=下降）。*/
  trend?: number | undefined;
  /** 趋势说明。*/
  trendLabel?: string | undefined;
}

export interface DashboardPageProps {
  /** 标题。*/
  title: ReactNode;
  /** 描述。*/
  description?: ReactNode | undefined;
  /** 主操作区。*/
  actions?: ReactNode | undefined;
  /** 指标卡。*/
  stats?: StatItem[] | undefined;
  /** 图表区。*/
  charts?: ReactNode | undefined;
  /** 列表区。*/
  list?: ReactNode | undefined;
  /**
   *  ** 内容宽度** ——  **默认「最大宽度」**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'1600px'` / `'90vw'`  都能传**。
   */
  contentWidth?: ContentWidth | undefined;
  /**
   *  ** 指标卡的最小宽度** ——  **默认 `220px`**。
   *
   *  ** 为什么重要** ——
   *    **网格是 `repeat(auto-fit, minmax(220px, 1fr))`**，
   *    **最小宽���决定「一行放几个」**。
   */
  statMinWidth?: number | undefined;
  /**
   *  ** 图表的最小宽度** ——  **默认 `320px`**。
   */
  chartMinWidth?: number | undefined;
  className?: string | undefined;
}

/* *
 * ④ 仪表盘——**所有仪表盘的标准格式**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ 标题                                         │
 * ├─────────────────────────────────────────────┤
 * │ [指标卡] [指标卡] [指标卡] [指标卡]            │  ← 依次点亮
 * ├─────────────────────────────────────────────┤
 * │  ┌──────────────┐  ┌──────────────┐        │
 * │  │  主图表       │  │  次要图表     │        │
 * │  └──────────────┘  └──────────────┘        │
 * ├─────────────────────────────────────────────┤
 * │ 最近活动列表                                  │
 * └─────────────────────────────────────────────┘
 * ```
 */
export function DashboardPage({
  title,
  description,
  actions,
  stats,
  charts,
  list,
  contentWidth,
  statMinWidth = 220,
  chartMinWidth = 320,
  className,
}: DashboardPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      {/*  ** 组合 `PageContainer`** ——  **默认「最大宽度」**。 */}
      <PageContainer
        title={title}
        description={description}
        actions={actions}
        contentWidth={contentWidth}
      >
        {stats && stats.length > 0 ? (
          <Stagger>
            <div
              className="ss-dashboard-grid"
              style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${statMinWidth}px, 1fr))` }}
            >
              {stats.map((stat) => (
                <StaggerItem key={stat.label}>
                  <StatCard stat={stat} />
                </StaggerItem>
              ))}
            </div>
          </Stagger>
        ) : null}

        {charts ? (
          <FadeIn delay={160}>
            {/**图表区**——**自适应两列**， **最小宽度可配**/}
            <div
              className="ss-page-grid-2"
              style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${chartMinWidth}px, 1fr))` }}
            >
              {charts}
            </div>
          </FadeIn>
        ) : null}

        {list ? <FadeIn delay={220}>{list}</FadeIn> : null}
      </PageContainer>
    </div>
  );
}

/* *
 * 内部—— 指标卡。
 *
 * **数字用 `NumberTicker`**—— 统计数字跳动一下很有生气。
 */
function StatCard({ stat }: { stat: StatItem }) {
  const trendUp = (stat.trend ?? 0) >= 0;

  return (
    <div className="ss-stat-tile">
      <span className="ss-stat-label">{stat.label}</span>

      <span className="ss-stat-value">
        {stat.value}
        {stat.suffix ? (
          <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 2 }}>{stat.suffix}</span>
        ) : null}
      </span>

      {stat.trend !== undefined ? (
        <span className="ss-stat-trend" data-trend={trendUp ? 'up' : 'down'}>
          {trendUp ? '↑' : '↓'} {Math.abs(stat.trend)}%
          {stat.trendLabel ? ` · ${stat.trendLabel}` : ''}
        </span>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 编辑器
// ══════════════════════════════════════════════════════════

export interface EditorPageProps {
  /** 文件名/标题。*/
  title: ReactNode;
  /** 工具栏（返回 + 标题 + 操作）。*/
  toolbar?: ReactNode | undefined;
  /** 左侧工具面板。*/
  leftPanel?: ReactNode | undefined;
  /**
   *  ** 左侧面板标题** ——  ** 抽屉标题用**。
   *
   *  ** 为什么单独一个 prop** ——
   *  ** 桌面侧栏里通常自带标题**， ** 但抽屉里没有 **，
   *  ** 而面板内容是调用方给的**， ** 组件不知道它叫什么**。
   */
  leftPanelTitle?: string | undefined;
  /** 中间画布/编辑区。*/
  children?: ReactNode;
  /** 右侧属性面板。*/
  rightPanel?: ReactNode | undefined;
  /** 右侧面板标题 —— 抽屉标题用。理由同 `leftPanelTitle`。 */
  rightPanelTitle?: string | undefined;
  /** 底部状态栏。*/
  statusBar?: ReactNode | undefined;
  /**
   *  ** 左侧面板宽度** ——  **默认 `240px`**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'280px'` / `'18rem'` / `'20%'`  都能传**。
   */
  leftWidth?: ContentWidth | undefined;
  /**
   *  ** 右侧面板宽度** ——  **默认 `280px`**。
   */
  rightWidth?: ContentWidth | undefined;
  /**
   *  ** 中间正文的最大宽度** ——  **默认「吃满剩余空间」**。
   *
   *  ** 为什么默认吃满** ——
   *    **用户反馈：「这个三栏效果很分散，很丑」**。
   *    **实测**： **原来中间栏写死 `max-width: 760px` + `margin: 0 auto`**，
   *    **两边留下大片空白**， **看着「散」**。
   *    ** 现在**： **中间栏 `flex: 1`**， **fit 剩下的宽度**。
   *
   *  ** 想收窄就传上限** ——  **比如 `mainWidth="900px"`**。
   */
  mainWidth?: ContentWidth | undefined;
  className?: string | undefined;
}

/* *
 * ⑤ 编辑器——**Slides / Orchestra / Paper 三站通用**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ ← 返回  文件名        [保存] [预览] [分享]     │  ← 工具栏
 * ├──────┬────────────────────────────┬─────────┤
 * │ 工具 │                            │ 属性     │
 * │ 面板 │      画布 / 编辑区          │ 面板     │
 * │      │                            │ (可折叠) │
 * ├──────┴────────────────────────────┴─────────┤
 * │ 状态栏（缩放 · 光标位置 · 协作状态）│
 * └─────────────────────────────────────────────┘
 * ```
 *
 * **这是最高杠杆的一个骨架**—— 做一次，三站通用。
 */
export function EditorPage({
  title,
  toolbar,
  leftPanel,
  leftPanelTitle,
  children,
  rightPanel,
  rightPanelTitle,
  statusBar,
  leftWidth = '240px',
  rightWidth = '280px',
  mainWidth,
  className,
}: EditorPageProps) {
  //  ** 手机上侧栏变抽屉 ** ——
  //  ** 「打开」是交互**， **CSS 拦不住**。
  //  ** `useIsHydrated()` 兜底 ** ——
  //  ** 「左右面板换成上下」是 DOM 结构的变化 **。
  const hydrated = useIsHydrated();
  //  ** 一定要先无条件调用 hook **——
  //  ** `hydrated && useIsMobile()` 会短路，**不调 hook **→
  //  ** React 报 #310（渲染的 hook 数比上次多）**。
  const isMobile = useIsMobile();
  //  ** 再用 hydration 状态 gate 住结果 **。
  const mobile = hydrated && isMobile;
  const [leftOpen, setLeftOpen] = React.useState(false);
  const [rightOpen, setRightOpen] = React.useState(false);

  //  ** 文案走 i18n** ——  **我们支持 12 种 UI 语言**。
  const t = useSafeTranslate();

  /**
   *  ** 抽屉宽度** ——
   *
   *  ** 为什么算出来而不是写死 300px** ——
   *  ** 320px 的手机减去 48px 只剩 272px**， ** 抽屉不能比屏幕还宽**。
   *
   *  ** 为什么要留 48px 边距** ——
   *  ** 抽屉全屏的话看不到底下的内容**， ** 不知道「关掉」能回到哪**。
   */
  const drawerWidth = Math.min(
    300,
    Math.max(200, (typeof window === 'undefined' ? 375 : window.innerWidth) - 48),
  );

  //  ** 抽屉里的标题 ** ——  ** 桌面侧栏自己有标题**， ** 抽屉里也要有**。
  const leftTitle = leftPanelTitle ?? t('ui.editor.leftPanel');
  const rightTitle = rightPanelTitle ?? t('ui.editor.rightPanel');

  return (
    <div
      className={['ss-page', 'ss-page--flush', className ?? ''].filter(Boolean).join(' ')}
      style={{ height: '100%' }}
    >
      {toolbar || title ? (
        /** 工具条**——**sticky，滚动时一直可见**/
        <div className="ss-page-editor-toolbar">
          {/**
           * 手机上多两个「打开侧栏」的按钮 ——
           * **宽屏时由 CSS 藏起来**。
           */}
          {leftPanel ? (
            <Button
              className="ss-page-editor-panel-btn ss-page-editor-panel-btn--left"
              size="small"
              icon={<IconMenu size={15} />}
              onClick={() => setLeftOpen(true)}
            >
              {leftTitle}
            </Button>
          ) : null}

          {toolbar}
          {title ? <span className="ss-page-editor-title">{title}</span> : null}

          {rightPanel ? (
            <Button
              className="ss-page-editor-panel-btn ss-page-editor-panel-btn--right"
              size="small"
              icon={<IconSettings size={15} />}
              onClick={() => setRightOpen(true)}
            >
              {rightTitle}
            </Button>
          ) : null}
        </div>
      ) : null}

      {/**三栏**——**见 `styles/pages.css` 的 `.ss-page-editor`**/}
      <div
        className="ss-page-editor"
        // 侧栏宽度走父容器的 CSS 变量——理由同 DetailPage。
        style={
          {
            '--ss-side-width': resolveContentWidth(leftWidth),
            '--ss-side-width-right': resolveContentWidth(rightWidth),
          } as React.CSSProperties
        }
      >
        {leftPanel ? <aside className="ss-page-editor-side">{leftPanel}</aside> : null}

        {/**  中间栏 **fit 剩下的宽度** ——  **可传上限** */}
        <div
          className="ss-page-editor-main"
          style={{ maxWidth: resolveContentMaxWidth(mainWidth) }}
        >
          {children}
        </div>

        {rightPanel ? (
          <aside className="ss-page-editor-side ss-page-editor-side--right">{rightPanel}</aside>
        ) : null}
      </div>

      {statusBar ? <div className="ss-page-editor-status">{statusBar}</div> : null}

      {/**
       * 手机上的左右抽屉。
       *
       * **宽屏时 `isMobile` 是 false**，**根本不渲染**。
       */}
      {mobile && leftPanel ? (
        <Drawer
          open={leftOpen}
          onClose={() => setLeftOpen(false)}
          placement="left"
          width={drawerWidth}
          title={leftTitle}
          className="ss-page-editor-drawer"
          styles={{ body: { padding: 12 } }}
        >
          {leftPanel}
        </Drawer>
      ) : null}

      {mobile && rightPanel ? (
        <Drawer
          open={rightOpen}
          onClose={() => setRightOpen(false)}
          placement="right"
          width={drawerWidth}
          title={rightTitle}
          className="ss-page-editor-drawer"
          styles={{ body: { padding: 12 } }}
        >
          {rightPanel}
        </Drawer>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑦ 设置页
// ══════════════════════════════════════════════════════════

export interface SettingsPageProps {
  /** 标题。*/
  title: ReactNode;
  /** 分组导航。*/
  sections?: { key: string; label: string; icon?: ReactNode | undefined }[] | undefined;
  /** 当前分组。*/
  activeSection?: string | undefined;
  /** 切换分组。*/
  onSectionChange?: ((key: string) => void) | undefined;
  /** 设置项。*/
  children?: ReactNode;
  /**
   *  ** 内容宽度** ——  **默认「最大宽度」**。
   */
  contentWidth?: ContentWidth | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 设置页—— 6 个站都要。
 */
export function SettingsPage({
  title,
  sections,
  activeSection,
  onSectionChange,
  children,
  contentWidth,
  className,
}: SettingsPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      {/*  ** 组合 `PageContainer`** ——  **页头归它管**， **宽度可配**。 */}
      <PageContainer title={title} contentWidth={contentWidth}>
        {/**左分组 + 右内容**——**见 `styles/pages.css` 的 `.ss-page-settings`**/}
        <div className="ss-page-settings">
          {sections && sections.length > 0 ? (
            <nav className="ss-page-settings-nav">
              {sections.map((section) => {
                const active = section.key === activeSection;
                return (
                  <button
                    key={section.key}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSectionChange?.(section.key)}
                    className="ss-site-nav-item"
                    data-active={active ? 'true' : 'false'}
                  >
                    {section.icon}
                    {section.label}
                  </button>
                );
              })}
            </nav>
          ) : null}

          <div className="ss-page-settings-body">
            <FadeIn delay={60}>{children}</FadeIn>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑧ 认证页
// ══════════════════════════════════════════════════════════

export interface AuthPageProps {
  /** 品牌区（logo + 名称）。*/
  brand?: ReactNode | undefined;
  /** 表单内容。*/
  children?: ReactNode;
  /** 底部（版本号 / 链接）。*/
  footer?: ReactNode | undefined;
  /** 右上角（语言切换等）。*/
  topRight?: ReactNode | undefined;
  /** 背景装饰。*/
  background?: ReactNode | undefined;
  /**
   *  ** 面板宽度** ——  **默认 `400px`**。
   *
   *  ** 支持任意 CSS 长度** ——  **`'460px'` / `'28rem'`  都能传**。
   */
  panelWidth?: ContentWidth | undefined;
  className?: string | undefined;
}

/* *
 * ⑦ 认证页—— identity 站专用。
 *
 * **极简、无导航、无侧栏**—— 登录页和其他站不一样，
 *    但语言切换、品牌位置必须一致。
 */
export function AuthPage({
  brand,
  children,
  footer,
  topRight,
  background,
  panelWidth = '400px',
  className,
}: AuthPageProps) {
  return (
    <div className={['ss-auth', className ?? ''].filter(Boolean).join(' ')}>
      {background ? (
        <div
          aria-hidden
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
        >
          {background}
        </div>
      ) : null}

      {/*  ** z-index 全部提到 3** ——
       **光斑层是 `z-index: 2`**（ **`mix-blend-mode` 要求它在内容之上**），
       **内容压到 1 会被光斑盖住**。 */}
      {topRight ? (
        <div style={{ position: 'absolute', top: space.lg, right: space.lg, zIndex: 3 }}>
          {topRight}
        </div>
      ) : null}

      {brand ? (
        <div style={{ position: 'relative', zIndex: 3 }}>
          <FadeIn>{brand}</FadeIn>
        </div>
      ) : null}

      <div className="ss-auth-panel" style={{ maxWidth: resolveContentWidth(panelWidth) }}>
        <FadeIn delay={80}>{children}</FadeIn>
      </div>

      {footer ? (
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            fontSize: 12,
            color: 'var(--ant-color-text-tertiary)',
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

export type { DocPageProps, DocSection } from './doc-page';
/**
 **信息页骨架**—— 帮助 / 隐私 / 服务条款 等共用。
 *
 **为什么放在 UI 包**——
 **6 个独立站都要这类页面**——
 **如果每个站自己写，**6 个站做出 6 种样子**。
 */
export { DocAccordion, DocPage } from './doc-page';
export type { DocTocItem, DocTocProps } from './doc-toc';
/**
 **文档目录**—— 站点级固定左栏 + 内嵌目录。
 *
 **为什么单独一个文件**——
 **「固定左栏」和「内嵌目录」**必须长得一样**，
 **否则用户会以为是两个东西**。
 */
export { DocToc, useScrollSpy } from './doc-toc';
export type { PageContainerProps } from './page-container';
export { PageContainer } from './page-container';
export type { PageTransitionProps };
export { PageTransition };
