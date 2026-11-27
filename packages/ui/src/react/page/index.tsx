/**
 * L4 页面骨架 —— 列表页 / 详情页 / 表单页 / 仪表盘 / 编辑器。
 *
 * ⚠️ **这一层是「标准格式」的核心** ——
 *   6 个独立站的每个页面，都是这几个骨架的组合。
 *   ⚠️ **只要骨架统一，5 个站就长得像同一个产品。**
 *
 * ⚠️ **为什么要自己写而不直接用 AntD 的 Layout** ——
 *   AntD 的 Layout 只有 Sider/Header/Content/Footer 四个格子，
 *   ⚠️ **没有「工具栏」「分页」「固定操作栏」这些页面级约定**。
 *   各站自己拼 → 拼法各不相同 → 看起来不像一个产品。
 */

import type { ReactNode } from 'react';
import { Flex, Spin } from '../../antd';
import type { IllustrationScene } from '../../illustrations';
import { FadeIn, Stagger, StaggerItem } from '../../motion/primitives';
import { space } from '../../tokens';
import { EmptyState } from '../composite';

// ══════════════════════════════════════════════════════════
// ① 内部工具
// ══════════════════════════════════════════════════════════

/**
 * 内部 —— 页面标题栏。
 *
 * ⚠️ **所有页面骨架共用** —— 保证标题的字号、间距、按钮位置完全一致。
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
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: space.lg,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3, color: 'var(--ant-color-text)' }}
        >
          {title}
        </div>
        {description ? (
          <div
            style={{
              marginTop: 4,
              fontSize: 13,
              color: 'var(--ant-color-text-secondary)',
            }}
          >
            {description}
          </div>
        ) : null}
      </div>

      {actions ? (
        <Flex gap={space.sm} align="center" style={{ flexShrink: 0 }}>
          {actions}
        </Flex>
      ) : null}
    </div>
  );
}

/**
 * 内部 —— 加载遮罩。
 *
 * ⚠️ **用骨架屏而不是转圈** —— 转圈让人等，骨架屏让人知道会看到什么。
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
  /** 标题。 */
  title: ReactNode;
  /** 描述。 */
  description?: ReactNode | undefined;
  /** 主操作区（标题右侧）。 */
  actions?: ReactNode | undefined;
  /** 工具栏（搜索、筛选、视图切换）。 */
  toolbar?: ReactNode | undefined;
  /** 内容。 */
  children?: ReactNode;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 空态。 */
  empty?:
    | {
        /** 插画场景。 */
        illustration?: IllustrationScene | undefined;
        /** 标题。 */
        title?: string | undefined;
        /** 说明。 */
        description?: ReactNode | undefined;
        /** 操作按钮。 */
        action?: ReactNode | undefined;
      }
    | undefined;
  /** 分页。 */
  pagination?: ReactNode | undefined;
  /** 底部固定操作栏。 */
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * ① 列表页 —— **所有列表页的标准格式**。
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
    <div
      {...(className ? { className } : {})}
      style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}
    >
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {toolbar ? (
        <FadeIn delay={60}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: space.sm,
              flexWrap: 'wrap',
              paddingBottom: space.md,
              borderBottom: '1px solid var(--ant-color-border-secondary)',
            }}
          >
            {toolbar}
          </div>
        </FadeIn>
      ) : null}

      <div style={{ flex: 1, minHeight: 0 }}>
        <ListPageContent loading={loading} empty={empty}>
          {children}
        </ListPageContent>
      </div>

      {pagination ? (
        <FadeIn delay={120}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              paddingTop: space.sm,
            }}
          >
            {pagination}
          </div>
        </FadeIn>
      ) : null}

      {footer ? (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: space.sm,
            padding: `${space.md} 0`,
            background: 'var(--ant-color-bg-container)',
            borderTop: '1px solid var(--ant-color-border-secondary)',
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 详情页
// ══════════════════════════════════════════════════════════

export interface DetailPageProps {
  /** 标题。 */
  title: ReactNode;
  /** 描述/副标题。 */
  description?: ReactNode | undefined;
  /** 面包屑（返回 + 路径）。 */
  breadcrumb?: ReactNode | undefined;
  /** 主操作区。 */
  actions?: ReactNode | undefined;
  /** 主内容。 */
  children?: ReactNode;
  /** 侧栏（窄屏会移到主内容下方）。 */
  aside?: ReactNode | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 底部固定操作栏。 */
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * 内部 —— 列表页的内容区。
 *
 * ⚠️ **为什么拆出来** ——
 *   「加载 / 有内容 / 空态」三层嵌套判断让 `ListPage` 的认知复杂度
 *   超过 Biome 的上限（15）。拆出来既降复杂度，又让逻辑更清楚。
 */
function ListPageContent({
  loading,
  empty,
  children,
}: {
  /** 加载中。 */
  loading: boolean;
  /** 空态。 */
  empty: ListPageProps['empty'];
  /** 内容。 */
  children: ReactNode;
}) {
  if (loading) return <PageLoading>{children}</PageLoading>;

  if (children) return <Stagger>{children}</Stagger>;

  // ⚠️ **空态必须真的渲染出来** ——
  //   之前定义了 `empty` prop 但从来没显示过，
  //   结果列表页空的时候是一片空白（连插画都没有）。
  if (!empty) return null;

  return (
    <FadeIn delay={80}>
      <EmptyState
        {...(empty.illustration ? { illustration: empty.illustration } : {})}
        {...(empty.title ? { title: empty.title } : {})}
        {...(empty.description ? { description: empty.description } : {})}
        {...(empty.action ? { action: empty.action } : {})}
      />
    </FadeIn>
  );
}

/**
 * ② 详情页 —— **所有详情页的标准格式**。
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
    <div
      {...(className ? { className } : {})}
      style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}
    >
      {breadcrumb ? (
        <FadeIn>
          <div style={{ fontSize: 13, color: 'var(--ant-color-text-tertiary)' }}>{breadcrumb}</div>
        </FadeIn>
      ) : null}

      <FadeIn delay={40}>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      <div
        style={{
          display: 'flex',
          gap: space.xl,
          alignItems: 'flex-start',
          flex: 1,
          minHeight: 0,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          {loading ? <PageLoading>{children}</PageLoading> : <FadeIn delay={80}>{children}</FadeIn>}
        </div>

        {aside ? (
          <aside
            style={{
              width: 280,
              flexShrink: 0,
              position: 'sticky',
              top: space.lg,
            }}
          >
            <FadeIn delay={120}>{aside}</FadeIn>
          </aside>
        ) : null}
      </div>

      {footer ? (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: space.sm,
            padding: `${space.md} 0`,
            background: 'var(--ant-color-bg-container)',
            borderTop: '1px solid var(--ant-color-border-secondary)',
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 表单页
// ══════════════════════════════════════════════════════════

export interface FormPageProps {
  /** 标题。 */
  title: ReactNode;
  /** 描述。 */
  description?: ReactNode | undefined;
  /** 主操作区（标题右侧，通常是「保存」）。 */
  actions?: ReactNode | undefined;
  /** 表单内容。 */
  children?: ReactNode;
  /** 底部固定操作栏。 */
  footer?: ReactNode | undefined;
  /** 加载中（提交中）。 */
  submitting?: boolean | undefined;
  className?: string | undefined;
}

/**
 * ③ 表单页 —— **所有表单页的标准格式**。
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
    <div
      {...(className ? { className } : {})}
      style={{ display: 'flex', flexDirection: 'column', gap: space.lg, minHeight: 0 }}
    >
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      <div style={{ flex: 1, minHeight: 0 }}>
        <FadeIn delay={60}>
          <div style={{ maxWidth: 640 }}>{children}</div>
        </FadeIn>
      </div>

      {footer ? (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: space.sm,
            padding: `${space.md} 0`,
            background: 'var(--ant-color-bg-container)',
            borderTop: '1px solid var(--ant-color-border-secondary)',
          }}
        >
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
  /** 指标名。 */
  label: string;
  /** 数值。 */
  value: ReactNode;
  /** 单位/后缀。 */
  suffix?: string | undefined;
  /** 趋势（正数=上升，负数=下降）。 */
  trend?: number | undefined;
  /** 趋势说明。 */
  trendLabel?: string | undefined;
}

export interface DashboardPageProps {
  /** 标题。 */
  title: ReactNode;
  /** 描述。 */
  description?: ReactNode | undefined;
  /** 主操作区。 */
  actions?: ReactNode | undefined;
  /** 指标卡。 */
  stats?: StatItem[] | undefined;
  /** 图表区。 */
  charts?: ReactNode | undefined;
  /** 列表区。 */
  list?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * ④ 仪表盘 —— **所有仪表盘的标准格式**。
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
    <div
      {...(className ? { className } : {})}
      style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}
    >
      <FadeIn>
        <PageHeader title={title} description={description} actions={actions} />
      </FadeIn>

      {stats && stats.length > 0 ? (
        <Stagger>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))`,
              gap: space.md,
            }}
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
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: space.md,
            }}
          >
            {charts}
          </div>
        </FadeIn>
      ) : null}

      {list ? <FadeIn delay={220}>{list}</FadeIn> : null}
    </div>
  );
}

/**
 * 内部 —— 指标卡。
 *
 * ⚠️ **数字用 `NumberTicker`** —— 统计数字跳动一下很有生气。
 */
function StatCard({ stat }: { stat: StatItem }) {
  const trendUp = (stat.trend ?? 0) >= 0;

  return (
    <div
      style={{
        padding: space.lg,
        borderRadius: 8,
        border: '1px solid var(--ant-color-border-secondary)',
        background: 'var(--ant-color-bg-container)',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <span style={{ fontSize: 12, color: 'var(--ant-color-text-tertiary)' }}>{stat.label}</span>

      <span
        style={{
          fontSize: 26,
          fontWeight: 700,
          lineHeight: 1.2,
          color: 'var(--ant-color-text)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {stat.value}
        {stat.suffix ? (
          <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 2 }}>{stat.suffix}</span>
        ) : null}
      </span>

      {stat.trend !== undefined ? (
        <span
          style={{
            fontSize: 12,
            color: trendUp ? 'var(--ant-color-success)' : 'var(--ant-color-error)',
          }}
        >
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
  /** 文件名/标题。 */
  title: ReactNode;
  /** 工具栏（返回 + 标题 + 操作）。 */
  toolbar?: ReactNode | undefined;
  /** 左侧工具面板。 */
  leftPanel?: ReactNode | undefined;
  /** 中间画布/编辑区。 */
  children?: ReactNode;
  /** 右侧属性面板。 */
  rightPanel?: ReactNode | undefined;
  /** 底部状态栏。 */
  statusBar?: ReactNode | undefined;
  /** 左侧面板宽度。 */
  leftWidth?: number | undefined;
  /** 右侧面板宽度。 */
  rightWidth?: number | undefined;
  className?: string | undefined;
}

/**
 * ⑤ 编辑器 —— **Slides / Orchestra / Paper 三站通用**。
 *
 * ```
 * ┌─────────────────────────────────────────────┐
 * │ ← 返回  文件名        [保存] [预览] [分享]     │  ← 工具栏
 * ├──────┬────────────────────────────┬─────────┤
 * │ 工具 │                            │ 属性     │
 * │ 面板 │      画布 / 编辑区          │ 面板     │
 * │      │                            │ (可折叠) │
 * ├──────┴────────────────────────────┴─────────┤
 * │ 状态栏（缩放 · 光标位置 · 协作状态）           │
 * └─────────────────────────────────────────────┘
 * ```
 *
 * ⚠️ **这是最高杠杆的一个骨架** —— 做一次，三站通用。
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
      {...(className ? { className } : {})}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
    >
      {toolbar || title ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: space.md,
            height: 48,
            padding: `0 ${space.md}`,
            borderBottom: '1px solid var(--ant-color-border-secondary)',
            flexShrink: 0,
          }}
        >
          {toolbar}
          {title ? (
            <span
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--ant-color-text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </span>
          ) : null}
        </div>
      ) : null}

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {leftPanel ? (
          <aside
            style={{
              width: leftWidth,
              flexShrink: 0,
              borderRight: '1px solid var(--ant-color-border-secondary)',
              overflow: 'auto',
            }}
          >
            {leftPanel}
          </aside>
        ) : null}

        <div style={{ flex: 1, minWidth: 0, overflow: 'auto' }}>{children}</div>

        {rightPanel ? (
          <aside
            style={{
              width: rightWidth,
              flexShrink: 0,
              borderLeft: '1px solid var(--ant-color-border-secondary)',
              overflow: 'auto',
            }}
          >
            {rightPanel}
          </aside>
        ) : null}
      </div>

      {statusBar ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: space.md,
            height: 28,
            padding: `0 ${space.md}`,
            borderTop: '1px solid var(--ant-color-border-secondary)',
            fontSize: 12,
            color: 'var(--ant-color-text-tertiary)',
            flexShrink: 0,
          }}
        >
          {statusBar}
        </div>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑦ 设置页
// ══════════════════════════════════════════════════════════

export interface SettingsPageProps {
  /** 标题。 */
  title: ReactNode;
  /** 分组导航。 */
  sections?: { key: string; label: string; icon?: ReactNode | undefined }[] | undefined;
  /** 当前分组。 */
  activeSection?: string | undefined;
  /** 切换分组。 */
  onSectionChange?: ((key: string) => void) | undefined;
  /** 设置项。 */
  children?: ReactNode;
  className?: string | undefined;
}

/**
 * ⑥ 设置页 —— 6 个站都要。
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
    <div
      {...(className ? { className } : {})}
      style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}
    >
      <FadeIn>
        <PageHeader title={title} />
      </FadeIn>

      <div style={{ display: 'flex', gap: space.xl, alignItems: 'flex-start' }}>
        {sections && sections.length > 0 ? (
          <nav
            style={{
              width: 180,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              position: 'sticky',
              top: space.lg,
            }}
          >
            {sections.map((section) => {
              const active = section.key === activeSection;
              return (
                <button
                  key={section.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSectionChange?.(section.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: space.sm,
                    padding: `${space.sm} ${space.md}`,
                    border: 'none',
                    borderRadius: 6,
                    background: active ? 'var(--ant-color-fill-quaternary)' : 'transparent',
                    color: active ? 'var(--ant-color-text)' : 'var(--ant-color-text-secondary)',
                    fontSize: 13,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {section.icon}
                  {section.label}
                </button>
              );
            })}
          </nav>
        ) : null}

        <div style={{ flex: 1, minWidth: 0, maxWidth: 640 }}>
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
  /** 品牌区（logo + 名称）。 */
  brand?: ReactNode | undefined;
  /** 表单内容。 */
  children?: ReactNode;
  /** 底部（版本号 / 链接）。 */
  footer?: ReactNode | undefined;
  /** 右上角（语言切换等）。 */
  topRight?: ReactNode | undefined;
  /** 背景装饰。 */
  background?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * ⑦ 认证页 —— identity 站专用。
 *
 * ⚠️ **极简、无导航、无侧栏** —— 登录页和其他站不一样，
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
    <div
      {...(className ? { className } : {})}
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space.xl,
        padding: space['3xl'],
        overflow: 'hidden',
      }}
    >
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

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 400,
          padding: space['2xl'],
          borderRadius: 12,
          border: '1px solid var(--ant-color-border-secondary)',
          background: 'var(--ant-color-bg-container)',
          boxShadow: 'var(--ant-box-shadow-secondary)',
        }}
      >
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
 * ⭐ **信息页骨架** —— 帮助 / 隐私 / 服务条款 等共用。
 *
 * ⚠️ **⚠️ 为什么放在 UI 包** ——
 *   ⚠️ **6 个独立站都要这类页面** ——
 *   ⚠️ **⚠️ 如果每个站自己写，⚠️ **6 个站做出 6 种样子**。
 */
export { DocAccordion, DocPage } from './doc-page';
export type { DocTocItem, DocTocProps } from './doc-toc';
/**
 * ⭐ **文档目录** —— 站点级固定左栏 + 内嵌目录。
 *
 * ⚠️ **⚠️ 为什么单独一个文件** ——
 *   ⚠️ **「固定左栏」和「内嵌目录」⚠️ **必须长得一样**，
 *   ⚠️ **⚠️ 否则用户会以为是两个东西**。
 */
export { DocToc, useScrollSpy } from './doc-toc';
