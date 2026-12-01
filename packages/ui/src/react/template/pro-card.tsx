/*
 * ProCard —— 模板卡片。
 *
 * ======================================================================
 * 它和 `Card` 的区别
 * ======================================================================
 *
 * `Card` 是「**一张卡片**」——
 * **头、体、底**。
 *
 * `ProCard` 是「**会切分的卡片**」——
 *
 * ```
 * <ProCard split="vertical" ratio="2:1">
 *   <ProCard>主内容</ProCard>
 *   <ProCard>侧栏</ProCard>
 * </ProCard>
 * ```
 *
 * **加上**：
 *   · `direction` —— **横向 / 纵向**
 *   · `collapsible` —— **可折叠**
 *   · `tabs` —— **卡片内标签页**
 *   · `StatisticCard` —— **统计卡**（**趋势 + 迷你图**）
 *   · `CheckCard` —— **可选卡组**
 *   · `ProCard.Group` —— **卡片组**（**网格 / Flex**）
 *
 * ======================================================================
 * 任意比例的 split
 * ======================================================================
 *
 * **ProComponents 的 `split` 只有「垂直 / 水平」**，
 * **比例是固定的（1:1）**。
 *
 * **我们的 `ratio` 支持任意比例**（**`2:1` / `1:3` / `3:2`**）——
 * **因为「主内容 : 侧栏」的比例在不同页面差很多**。
 */

'use client';

import * as React from 'react';
import { Card, Collapse, Tabs } from '../../antd';
import type { StatTile } from '../display';
import type { FieldStatus } from '../field';

/**
 * 切分的方向。
 */
export type ProCardSplit = 'horizontal' | 'vertical' | false;

/**
 * 比例 —— **`主:次`**，**数字之间用冒号**。
 *
 * **例子**：`'2:1'`（**主内容占 2/3**）、`'1:3'`。
 */
export type ProCardRatio = `${number}:${number}`;

/**
 * ProCard 的属性。
 */
export interface ProCardProps {
  /** 内容。 */
  children?: React.ReactNode | undefined;
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 标题旁的额外信息。 */
  extra?: React.ReactNode | undefined;
  /** 副标题。 */
  subTitle?: React.ReactNode | undefined;
  /** 底部。 */
  footer?: React.ReactNode | undefined;
  /**
   *  ** 切分方向 **。
   *
   *  - **`'horizontal'`** —— **左右切**（**默认**）。
   *  - **`'vertical'`** —— **上下切**。
   *  - **`false`** —— **不切**。
   */
  split?: ProCardSplit | undefined;
  /**
   *  ** 比例 ** —— **只在切分时生效**。
   *
   *  ** 为什么需要 ** ——
   *  **「主内容 : 侧栏」的比例在不同页面差很多**：
   *  ** 详情页 2:1，** 仪表盘 3:1，** 编辑器 4:1**。
   *  ** 写死一个比例 **， **每个页面都要改 CSS**。
   */
  ratio?: ProCardRatio | undefined;
  /** 是否幽灵模式（**透明背景、无边框**）。 */
  ghost?: boolean | undefined;
  /** 是否可折叠。 */
  collapsible?: boolean | undefined;
  /** 折叠图标。 */
  collapseIcon?: React.ReactNode | undefined;
  /** 默认折叠。 */
  defaultCollapsed?: boolean | undefined;
  /** 折叠状态变化。 */
  onCollapse?: ((collapsed: boolean) => void) | undefined;
  /** 标签页。 */
  tabs?: { items?: { key: string; label: React.ReactNode }[] } | undefined;
  /** 卡片内的标签页内容。 */
  tabContent?: React.ReactNode | undefined;
  /** 是否可点击。 */
  onClick?: (() => void) | undefined;
  /** 是否悬停抬升。 */
  hoverable?: boolean | undefined;
  /** 是否有边框。 */
  bordered?: boolean | undefined;
  /** 内部留白。 */
  bodyPadding?: number | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
  /** 额外的 style。 */
  style?: React.CSSProperties | undefined;
}

/**
 * ProCard —— 模板卡片。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProCard({
  children,
  title,
  extra,
  subTitle,
  footer,
  split,
  ratio,
  ghost,
  collapsible,
  collapseIcon,
  defaultCollapsed,
  onCollapse,
  tabs,
  tabContent,
  onClick,
  hoverable,
  bordered,
  bodyPadding,
  className,
  style,
}: ProCardProps) {
  //  ** 折叠状态 **。
  const [, setCollapsed] = React.useState(defaultCollapsed ?? false);

  //  ** 切分的比例 ** ——  ** 解析成 CSS 的 grid 比例 **。
  const gridTemplate = React.useMemo(() => {
    if (!ratio) return undefined;
    const [main, side] = ratio.split(':').map((part) => Number(part.trim()));
    if (!main || !side) return undefined;
    return `${main}fr ${side}fr`;
  }, [ratio]);

  /**
   *  ** 卡片的壳 **。
   *
   *  ** 为什么单独抽出来 ** ——
   *  ** 切分时每个子卡片都要有自己的壳 **，
   *  ** 但外层也要一个 **。
   */
  const shell = (content: React.ReactNode, extraClass?: string): React.ReactNode => (
    <Card
      {...(onClick ? { onClick } : {})}
      {...(hoverable !== undefined ? { hoverable } : {})}
      {...(bordered !== undefined ? { bordered } : {})}
      {...(bodyPadding !== undefined ? { bodyPadding } : {})}
      className={['ss-pro-card', extraClass ?? '', className ?? ''].filter(Boolean).join(' ')}
      {...(style ? { style } : {})}
    >
      {title !== undefined || subTitle !== undefined || extra !== undefined ? (
        <div className="ss-pro-card-head">
          <div className="ss-pro-card-head-main">
            {title !== undefined ? <div className="ss-pro-card-title">{title}</div> : null}
            {subTitle !== undefined ? <div className="ss-pro-card-subtitle">{subTitle}</div> : null}
          </div>
          {extra !== undefined ? <div className="ss-pro-card-extra">{extra}</div> : null}
        </div>
      ) : null}

      {content}

      {footer !== undefined ? <div className="ss-pro-card-footer">{footer}</div> : null}
    </Card>
  );

  //  ** 标签页内容 **。
  const content = tabs?.items ? <Tabs items={tabs.items} /> : tabContent;

  //  ** 可折叠 **。
  if (collapsible) {
    const items = [
      {
        key: 'card',
        label: title ?? subTitle ?? '',
        children: <div className="ss-pro-card-collapse-body">{content ?? children}</div>,
      },
    ];

    return (
      <div className="ss-pro-card ss-pro-card--collapsible">
        <Collapse
          ghost
          defaultActiveKey={defaultCollapsed ? [] : ['card']}
          items={items}
          onChange={(keys) => {
            const next = keys.length === 0;
            setCollapsed(next);
            onCollapse?.(next);
          }}
          expandIcon={({ isActive }) =>
            collapseIcon ?? (
              <span
                aria-hidden
                style={{
                  display: 'inline-block',
                  transform: isActive ? 'rotate(180deg)' : 'none',
                  transition: 'transform 200ms var(--ease-swift)',
                  fontSize: 11,
                }}
              >
                ▾
              </span>
            )
          }
        />
      </div>
    );
  }

  //  ** 不切分 **。
  if (!split) {
    return shell(content ?? children);
  }

  //  ** 切分 **。
  return (
    <div
      className={[
        'ss-pro-card-split',
        split === 'vertical' ? 'ss-pro-card-split--vertical' : 'ss-pro-card-split--horizontal',
        ghost ? 'ss-pro-card-split--ghost' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={gridTemplate ? { gridTemplateColumns: gridTemplate } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * ProCard.Group —— 卡片组。
 */
export interface ProCardGroupProps {
  /** 子卡片。 */
  children?: React.ReactNode | undefined;
  /** 布局 —— **`grid` 是网格**，**`flex` 是弹性**。 */
  layout?: 'grid' | 'flex' | undefined;
  /** 网格的列数。 */
  columns?: number | undefined;
  /** 间距。 */
  gap?: number | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * ProCard.Group —— 卡片组。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProCardGroup({
  children,
  layout = 'grid',
  columns = 2,
  gap = 16,
  className,
}: ProCardGroupProps) {
  return (
    <div
      className={['ss-pro-card-group', `ss-pro-card-group--${layout}`, className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={
        layout === 'grid'
          ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap }
          : { gap }
      }
    >
      {children}
    </div>
  );
}

/**
 * StatisticCard —— 统计卡。
 */
export interface StatisticCardProps {
  /** 指标标题。 */
  title?: React.ReactNode | undefined;
  /** 指标值。 */
  value?: React.ReactNode | undefined;
  /** 单位 / 后缀。 */
  suffix?: React.ReactNode | undefined;
  /** 前缀。 */
  prefix?: React.ReactNode | undefined;
  /** 趋势 —— **正数是涨，负数是跌**。 */
  trend?: number | undefined;
  /** 趋势方向 —— **`'up'` 是涨**，**`'down'` 是跌**。 */
  trendDirection?: 'up' | 'down' | undefined;
  /** 迷你图的数据点。 */
  sparkline?: number[] | undefined;
  /** 状态色。 */
  status?: FieldStatus | undefined;
  /** 脚注。 */
  footer?: React.ReactNode | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * StatisticCard —— 统计卡。
 *
 * **为什么不用 `StatTile`** ——
 * **`StatTile` 是「一行文字 + 一个数字」**，
 * **这个是「一张卡」**—— **有迷你图、有趋势箭头、有状态色**。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function StatisticCard({
  title,
  value,
  suffix,
  prefix,
  trend,
  trendDirection,
  sparkline,
  status,
  footer,
  className,
}: StatisticCardProps) {
  //  ** 趋势方向 ** ——  ** 没给就按正负判断 **。
  const direction = trendDirection ?? (typeof trend === 'number' && trend < 0 ? 'down' : 'up');
  const isDown = direction === 'down';

  //  ** 迷你图 ** ——  ** 画一条折线 **。
  const sparkPath = React.useMemo(() => {
    if (!sparkline || sparkline.length < 2) return null;

    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const range = max - min || 1;
    const width = 100;
    const height = 24;

    return sparkline
      .map((point, index) => {
        const x = (index / (sparkline.length - 1)) * width;
        const y = height - ((point - min) / range) * height;
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(' ');
  }, [sparkline]);

  return (
    <Card
      bordered
      className={['ss-statistic-card', className ?? ''].filter(Boolean).join(' ')}
      styles={{ body: { padding: 16 } }}
    >
      {title !== undefined ? <div className="ss-statistic-card-title">{title}</div> : null}

      <div className="ss-statistic-card-value-row">
        <div className="ss-statistic-card-value">
          {prefix !== undefined ? <span className="ss-statistic-card-prefix">{prefix}</span> : null}
          <span>{value}</span>
          {suffix !== undefined ? <span className="ss-statistic-card-suffix">{suffix}</span> : null}
        </div>

        {sparkPath ? (
          <svg
            className="ss-statistic-card-sparkline"
            viewBox="0 0 100 24"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path d={sparkPath} fill="none" strokeWidth="1.5" stroke="currentColor" />
          </svg>
        ) : null}
      </div>

      {typeof trend === 'number' ? (
        <div
          className="ss-statistic-card-trend"
          data-direction={isDown ? 'down' : 'up'}
          data-status={status ?? 'default'}
        >
          <span aria-hidden>{isDown ? '↓' : '↑'}</span>
          <span>{Math.abs(trend)}%</span>
        </div>
      ) : null}

      {footer !== undefined ? <div className="ss-statistic-card-footer">{footer}</div> : null}
    </Card>
  );
}

/**
 * CheckCard —— 可选卡组。
 */
export interface CheckCardOption {
  /** 值。 */
  value: string;
  /** 标题。 */
  title: React.ReactNode;
  /** 说明。 */
  description?: React.ReactNode | undefined;
  /** 禁用。 */
  disabled?: boolean | undefined;
}

/**
 * CheckCard —— 可选卡组。
 */
export interface CheckCardProps {
  /** 选项。 */
  options: CheckCardOption[];
  /** 当前值。 */
  value?: string | undefined;
  /** 值变化。 */
  onChange?: ((value: string) => void) | undefined;
  /** 单选还是多选。 */
  multiple?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * CheckCard —— 可选卡组。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function CheckCard({
  options,
  value,
  onChange,
  multiple = false,
  className,
}: CheckCardProps) {
  const selected = multiple ? (value ? value.split(',') : []) : value ? [value] : [];

  const toggle = (option: CheckCardOption): void => {
    if (option.disabled) return;

    if (multiple) {
      const next = selected.includes(option.value)
        ? selected.filter((item) => item !== option.value)
        : [...selected, option.value];
      onChange?.(next.join(','));
      return;
    }
    onChange?.(option.value);
  };

  return (
    <div className={['ss-check-card', className ?? ''].filter(Boolean).join(' ')}>
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            className="ss-check-card-item"
            data-active={active ? 'true' : 'false'}
            {...(option.disabled ? { disabled: true } : {})}
            onClick={() => toggle(option)}
          >
            <span className="ss-check-card-title">{option.title}</span>
            {option.description ? (
              <span className="ss-check-card-desc">{option.description}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export type { StatTile };
