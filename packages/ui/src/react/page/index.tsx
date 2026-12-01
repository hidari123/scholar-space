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
import { Flex, Spin } from '../../antd';
import type { IllustrationScene } from '../../illustrations';
import { FadeIn, Stagger, StaggerItem } from '../../motion/primitives';
import { space } from '../../tokens';
import { EmptyState } from '../composite';

import { PageTransition, type PageTransitionProps } from './page-transition';

// ══════════════════════════════════════════════════════════
// ① 内部工具
// ══════════════════════════════════════════════════════════

/* *
 * 内部—— 页面标题栏。
 *
 * **所有页面骨架共用**—— 保证标题的字号、间距、按钮位置完全一致。
 */
function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode | undefined;
  actions?: ReactNode | undefined;
}) {
  return (
    <div className="ss-page-header">
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="ss-page-title">{title}</div>
        {description ? <div className="ss-page-description">{description}</div> : null}
      </div>

      {actions ? (
        <Flex gap={space.sm} align="center" style={{ flexShrink: 0 }}>
          {actions}
        </Flex>
      ) : null}
    </div>
  );
}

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
  className,
}: ListPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {toolbar ? (
        <FadeIn delay={60}>
          <div className="ss-page-toolbar">{toolbar}</div>
        </FadeIn>
      ) : null}

      <div className="ss-page-content">
        <ListPageContent loading={loading} empty={empty}>
          {children}
        </ListPageContent>
      </div>

      {pagination ? (
        <FadeIn delay={120}>
          <div className="ss-page-pagination">{pagination}</div>
        </FadeIn>
      ) : null}

      {footer ? (
        /** 用 `.ss-page-footer`**——**它有真毛玻璃 + 向下阴影**/
        <div className="ss-page-footer">{footer}</div>
      ) : null}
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
  loading = false,
  footer,
  className,
}: DetailPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      {breadcrumb ? (
        <FadeIn>
          <div className="ss-page-breadcrumb">{breadcrumb}</div>
        </FadeIn>
      ) : null}

      <FadeIn delay={40}>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {/**两栏布局**——**见 `styles/pages.css` 的 `.ss-page-detail`**/}
      <div className="ss-page-detail">
        <div className="ss-page-detail-main">
          {loading ? <PageLoading>{children}</PageLoading> : <FadeIn delay={80}>{children}</FadeIn>}
        </div>

        {aside ? (
          <aside className="ss-page-detail-aside">
            <FadeIn delay={120}>{aside}</FadeIn>
          </aside>
        ) : null}
      </div>

      {footer ? (
        /** 用 `.ss-page-footer`**——**它有真毛玻璃 + 向下阴影**/
        <div className="ss-page-footer">{footer}</div>
      ) : null}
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
  className,
}: FormPageProps) {
  return (
    <div className={['ss-page', 'ss-page-form', className ?? ''].filter(Boolean).join(' ')}>
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {/**窄栏居中**——**见 `styles/pages.css` 的 `.ss-page-form-body`**/}
      <div className="ss-page-form-body">
        <FadeIn delay={60}>{children}</FadeIn>
      </div>

      {footer ? (
        /** 真毛玻璃的底部操作栏**/
        <div className="ss-page-footer">
          {submitting ? <Spin size="small" /> : null}
          {footer}
        </div>
      ) : null}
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
  className,
}: DashboardPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {stats && stats.length > 0 ? (
        <Stagger>
          <div className="ss-dashboard-grid">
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
          {/**图表区**——**自适应两列**/}
          <div className="ss-page-grid-2">{charts}</div>
        </FadeIn>
      ) : null}

      {list ? <FadeIn delay={220}>{list}</FadeIn> : null}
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
  /** 中间画布/编辑区。*/
  children?: ReactNode;
  /** 右侧属性面板。*/
  rightPanel?: ReactNode | undefined;
  /** 底部状态栏。*/
  statusBar?: ReactNode | undefined;
  /** 左侧面板宽度。*/
  leftWidth?: number | undefined;
  /** 右侧面板宽度。*/
  rightWidth?: number | undefined;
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
  children,
  rightPanel,
  statusBar,
  leftWidth = 240,
  rightWidth = 280,
  className,
}: EditorPageProps) {
  return (
    <div
      className={['ss-page', 'ss-page--flush', className ?? ''].filter(Boolean).join(' ')}
      style={{ height: '100%' }}
    >
      {toolbar || title ? (
        /** 工具条**——**sticky，滚动时一直可见**/
        <div className="ss-page-editor-toolbar">
          {toolbar}
          {title ? <span className="ss-page-editor-title">{title}</span> : null}
        </div>
      ) : null}

      {/**三栏**——**见 `styles/pages.css` 的 `.ss-page-editor`**/}
      <div className="ss-page-editor">
        {leftPanel ? (
          <aside className="ss-page-editor-side" style={{ width: leftWidth }}>
            {leftPanel}
          </aside>
        ) : null}

        <div className="ss-page-editor-main">{children}</div>

        {rightPanel ? (
          <aside
            className="ss-page-editor-side ss-page-editor-side--right"
            style={{ width: rightWidth }}
          >
            {rightPanel}
          </aside>
        ) : null}
      </div>

      {statusBar ? <div className="ss-page-editor-status">{statusBar}</div> : null}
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
  className,
}: SettingsPageProps) {
  return (
    <div className={['ss-page', className ?? ''].filter(Boolean).join(' ')}>
      <FadeIn>
        <PageHeader title={title} />
      </FadeIn>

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
  className,
}: AuthPageProps) {
  return (
    <div className={['ss-auth', className ?? ''].filter(Boolean).join(' ')}>
      {background ? (
        <div
          aria-hidden
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
        >
          {background}
        </div>
      ) : null}

      {topRight ? (
        <div style={{ position: 'absolute', top: space.lg, right: space.lg, zIndex: 1 }}>
          {topRight}
        </div>
      ) : null}

      {brand ? (
        <div style={{ position: 'relative', zIndex: 1 }}>
          <FadeIn>{brand}</FadeIn>
        </div>
      ) : null}

      <div className="ss-auth-panel">
        <FadeIn delay={80}>{children}</FadeIn>
      </div>

      {footer ? (
        <div
          style={{
            position: 'relative',
            zIndex: 1,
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
export type { PageContainerProps, PageContentWidth } from './page-container';
export { PageContainer } from './page-container';
export type { PageTransitionProps };
export { PageTransition };
