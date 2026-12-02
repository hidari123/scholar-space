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
import { Card, Collapse, Skeleton, Statistic, Tabs, Tooltip } from '../../antd';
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
 * 折叠方式。
 *
 * - **`'icon'`** —— **只显示折叠图标**。
 * - **`'header'`** —— **整个头部都能点**。
 * - **`true`** —— **等同 `'icon'`**。
 */
export type ProCardCollapsible = 'icon' | 'header' | boolean;

/**
 * 响应式断点。
 */
export type ProCardBreakpoint = 'xxl' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';

/**
 * 栅格间距 —— **数字**，**或者每个断点一个数字**。
 */
export type ProCardGutter = number | Partial<Record<ProCardBreakpoint, number>>;

/**
 * 栅格宽度 —— **24 栅格**。
 */
export type ProCardColSpan = number | string | Partial<Record<ProCardBreakpoint, number | string>>;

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
  /** 可折叠的方式。 */
  collapsible?: ProCardCollapsible | undefined;
  /** 折叠图标。 */
  collapseIcon?: React.ReactNode | undefined;
  /** 自定义折叠图标 —— **拿到当前折叠状态**。 */
  collapsibleIconRender?: ((props: { collapsed: boolean }) => React.ReactNode) | undefined;
  /** 默认折叠。 */
  defaultCollapsed?: boolean | undefined;
  /** 受控的折叠状态。 */
  collapsed?: boolean | undefined;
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
  /** 页头是否有分割线。 */
  headerBordered?: boolean | undefined;
  /** 标题说明。 */
  tooltip?: React.ReactNode | undefined;
  /** 布局 —— **`'center'` 是垂直居中**。 */
  layout?: 'default' | 'center' | undefined;
  /** 卡片类型。 */
  type?: 'default' | 'inner' | undefined;
  /** Flex 方向 —— **只在嵌套子卡片时有效**。 */
  direction?: 'column' | 'row' | undefined;
  /** 是否自动换行 —— **只在嵌套子卡片时有效**。 */
  wrap?: boolean | undefined;
  /** 尺寸。 */
  size?: 'default' | 'small' | undefined;
  /** 加载中。 */
  loading?: boolean | React.ReactNode | undefined;
  /** 栅格宽度。 */
  colSpan?: ProCardColSpan | undefined;
  /** 栅格间距。 */
  gutter?: ProCardGutter | undefined;
  /** 操作按钮区。 */
  actions?: React.ReactNode[] | React.ReactNode | undefined;
  /** 是否展示选中样式。 */
  checked?: boolean | undefined;
  /** 选中状态变化。 */
  onChecked?: ((event: React.MouseEvent<HTMLDivElement>) => void) | undefined;
  /** 是否显示阴影。 */
  boxShadow?: boolean | undefined;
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
  collapsibleIconRender,
  defaultCollapsed,
  collapsed: collapsedProp,
  onCollapse,
  tabs,
  tabContent,
  onClick,
  hoverable,
  bordered,
  headerBordered,
  tooltip,
  layout,
  type,
  direction,
  wrap,
  size,
  loading,
  colSpan,
  gutter,
  actions,
  checked,
  onChecked,
  boxShadow,
  bodyPadding,
  className,
  style,
}: ProCardProps) {
  //  ** 折叠状态 ** ——  ** 受控优先 **。
  const [innerCollapsed, setInnerCollapsed] = React.useState(defaultCollapsed ?? false);
  const collapsed = collapsedProp ?? innerCollapsed;

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      setInnerCollapsed(next);
      onCollapse?.(next);
    },
    [onCollapse],
  );

  //  ** 切分的比例 ** ——  ** 解析成 CSS 的 grid 比例 **。
  const gridTemplate = React.useMemo(() => {
    if (!ratio) return undefined;
    const [main, side] = ratio.split(':').map((part) => Number(part.trim()));
    if (!main || !side) return undefined;
    return `${main}fr ${side}fr`;
  }, [ratio]);

  /**
   *  ** 栅格宽度 **。
   *
   *  ** 24 栅格 ** —— ** `colSpan={8}` 就是三分之一宽 **。
   *  ** 响应式写法 `colSpan={{ xs: 24, md: 12 }}` ** 由外层 `GridRow` 处理 **，
   *  ** 这里只把「固定的数字」转成百分比 **。
   */
  const colSpanValue = React.useMemo(() => {
    if (colSpan === undefined) return undefined;
    if (typeof colSpan === 'object') return undefined;
    const span = Number(colSpan);
    if (!Number.isFinite(span) || span <= 0) return undefined;
    return `${(span / 24) * 100}%`;
  }, [colSpan]);

  /**
   *  ** 栅格间距 ** —— ** 数字直接用 **，
   *  ** 响应式的交给外层 `GridRow` **。
   */
  const gutterValue = React.useMemo(() => {
    if (gutter === undefined) return undefined;
    if (typeof gutter === 'number') return gutter;
    return undefined;
  }, [gutter]);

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
      {...(size !== undefined ? { size } : {})}
      {...(bodyPadding !== undefined ? { bodyPadding } : {})}
      {...(loading === true ? { loading: true } : {})}
      className={[
        'ss-pro-card',
        extraClass ?? '',
        checked ? 'ss-pro-card--checked' : '',
        type === 'inner' ? 'ss-pro-card--inner' : '',
        layout === 'center' ? 'ss-pro-card--center' : '',
        boxShadow === false ? 'ss-pro-card--no-shadow' : '',
        direction ? `ss-pro-card--${direction}` : '',
        wrap ? 'ss-pro-card--wrap' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...(onChecked
        ? { onClick: (event: React.MouseEvent<HTMLDivElement>) => onChecked(event) }
        : {})}
      style={{
        ...(style ?? {}),
        ...(colSpanValue ? { width: colSpanValue, flexBasis: colSpanValue } : {}),
        ...(gutterValue !== undefined ? { padding: gutterValue } : {}),
      }}
    >
      {loading !== undefined && loading !== true ? (
        <div className="ss-pro-card-loading">{loading}</div>
      ) : null}

      {title !== undefined || subTitle !== undefined || extra !== undefined ? (
        <div
          className={[
            'ss-pro-card-head',
            headerBordered ? 'ss-pro-card-head--bordered' : '',
            collapsible === 'header' ? 'ss-pro-card-head--clickable' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...(collapsible === 'header' && onClick
            ? { onClick: () => setCollapsed(!collapsed) }
            : {})}
        >
          <div className="ss-pro-card-head-main">
            {title !== undefined ? (
              <div className="ss-pro-card-title">
                {title}
                {tooltip !== undefined ? (
                  <span className="ss-pro-card-tooltip">
                    <Tooltip title={tooltip}>
                      <span aria-hidden className="ss-pro-card-tooltip-icon">
                        ?
                      </span>
                    </Tooltip>
                  </span>
                ) : null}
              </div>
            ) : null}
            {subTitle !== undefined ? <div className="ss-pro-card-subtitle">{subTitle}</div> : null}
          </div>
          {extra !== undefined ? <div className="ss-pro-card-extra">{extra}</div> : null}
        </div>
      ) : null}

      {content}

      {actions !== undefined ? (
        <div className="ss-pro-card-actions">
          {Array.isArray(actions)
            ? actions.map((action, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey:  actions 没有稳定 id
                <React.Fragment key={index}>{action}</React.Fragment>
              ))
            : actions}
        </div>
      ) : null}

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
          {...(collapsedProp === undefined ? { defaultActiveKey: collapsed ? [] : ['card'] } : {})}
          {...(collapsedProp !== undefined ? { activeKey: collapsed ? ['card'] : [] } : {})}
          items={items}
          onChange={(keys) => setCollapsed(keys.length === 0)}
          expandIcon={({ isActive }) =>
            collapseIcon ??
            collapsibleIconRender?.({ collapsed: !isActive }) ?? (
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
  /** Flex 方向。 */
  direction?: 'row' | 'column' | undefined;
  /** 是否自动换行。 */
  wrap?: boolean | undefined;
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
  direction = 'row',
  wrap = false,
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
          : { gap, flexDirection: direction, flexWrap: wrap ? 'wrap' : 'nowrap' }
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
  /**
   *  ** AntD `Statistic` 的配置 **。
   *
   *  ** ProComponents 的 `StatisticCard` 就是「`Statistic` + 图表」** ——
   *  ** 给了这个 prop 就走 AntD 的 `Statistic`**，
   *  ** 没给就用上面的 `title` / `value` / `suffix` / `prefix` **。
   */
  statistic?:
    | {
        title?: React.ReactNode | undefined;
        value?: string | number | undefined;
        precision?: number | undefined;
        prefix?: React.ReactNode | undefined;
        suffix?: React.ReactNode | undefined;
        valueStyle?: React.CSSProperties | undefined;
      }
    | undefined;
  /**
   *  ** 自定义图表 **。
   *
   *  ** ProComponents 的 `StatisticCard` 支持 `chart` + `chartPlacement`**。
   */
  chart?: React.ReactNode | undefined;
  /** 图表相对于数值的位置。 */
  chartPlacement?: 'right' | 'bottom' | 'left' | undefined;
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
  statistic,
  chart,
  /**
   *  ** 图表的位置 **。
   *
   *  ** ProComponents 的默认是「上下」** ——
   *  **`chartPlacement` 默认是 `bottom`**。
   */
  chartPlacement = 'bottom',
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

  //  ** 数值区 ** ——  ** 优先用 AntD 的 `Statistic` **。
  const statisticNode = statistic ? (
    <Statistic
      title={statistic.title ?? title}
      value={statistic.value ?? (typeof value === 'number' ? value : 0)}
      {...(statistic.precision !== undefined ? { precision: statistic.precision } : {})}
      {...(statistic.prefix !== undefined ? { prefix: statistic.prefix } : {})}
      {...(statistic.suffix !== undefined ? { suffix: statistic.suffix } : {})}
      {...(statistic.valueStyle !== undefined ? { valueStyle: statistic.valueStyle } : {})}
    />
  ) : (
    <>
      {title !== undefined ? <div className="ss-statistic-card-title">{title}</div> : null}
      <div className="ss-statistic-card-value-row">
        <div className="ss-statistic-card-value">
          {prefix !== undefined ? <span className="ss-statistic-card-prefix">{prefix}</span> : null}
          <span>{value}</span>
          {suffix !== undefined ? <span className="ss-statistic-card-suffix">{suffix}</span> : null}
        </div>
      </div>
    </>
  );

  //  ** 图表区 **。
  const chartNode =
    chart ??
    (sparkPath ? (
      <svg
        className="ss-statistic-card-sparkline"
        viewBox="0 0 100 24"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d={sparkPath} fill="none" strokeWidth="1.5" stroke="currentColor" />
      </svg>
    ) : null);

  return (
    <Card
      bordered
      className={['ss-statistic-card', className ?? ''].filter(Boolean).join(' ')}
      styles={{ body: { padding: 16 } }}
    >
      <div
        className="ss-statistic-card-main"
        //  ** ProComponents 的默认是「上下」** ——
        //  ** 只有 `chartPlacement` 是 `left` / `right` 时才横向 **。
        data-chart-placement={chartPlacement === 'bottom' ? 'bottom' : chartPlacement}
      >
        <div className="ss-statistic-card-statistic">{statisticNode}</div>
        {chartNode ? <div className="ss-statistic-card-chart">{chartNode}</div> : null}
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
 * CheckCard 的选项。
 */
export interface CheckCardOption {
  /** 值。 */
  value: string;
  /** 标题。 */
  title: React.ReactNode;
  /** 说明。 */
  description?: React.ReactNode | undefined;
  /** 头像。 */
  avatar?: React.ReactNode | undefined;
  /** 封面图。 */
  cover?: React.ReactNode | undefined;
  /** 禁用。 */
  disabled?: boolean | undefined;
}

/**
 * CheckCard —— 单个可选卡。
 *
 * **ProComponents 的设计** ——
 * ** `CheckCard` 是「一个卡」，`CheckCard.Group` 才是「一组卡」**。
 *
 * ```tsx
 * <CheckCard title="我的" checked={checked} onChange={setChecked} />
 * <CheckCard.Group options={options} value={value} onChange={setValue} />
 * ```
 */
export interface CheckCardProps {
  /** 值。 */
  value?: string | undefined;
  /** 标题。 */
  title?: React.ReactNode | undefined;
  /** 说明。 */
  description?: React.ReactNode | undefined;
  /** 头像。 */
  avatar?: React.ReactNode | undefined;
  /** 封面图。 */
  cover?: React.ReactNode | undefined;
  /** 是否选中。 */
  checked?: boolean | undefined;
  /** 初始是否选中。 */
  defaultChecked?: boolean | undefined;
  /** 选中状态变化。 */
  onChange?: ((checked: boolean) => void) | undefined;
  /** 点击。 */
  onClick?: ((event: React.MouseEvent<HTMLDivElement>) => void) | undefined;
  /** 禁用。 */
  disabled?: boolean | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * CheckCard —— 单个可选卡。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function CheckCard({
  value,
  title,
  description,
  avatar,
  cover,
  checked: checkedProp,
  defaultChecked = false,
  onChange,
  onClick,
  disabled = false,
  loading = false,
  className,
}: CheckCardProps) {
  //  ** 选中状态 ** ——  ** 受控优先 **。
  const [innerChecked, setInnerChecked] = React.useState(defaultChecked);
  const checked = checkedProp ?? innerChecked;

  const handleClick = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (disabled || loading) return;
    onClick?.(event);
    const next = !checked;
    setInnerChecked(next);
    onChange?.(next);
  };

  if (loading) {
    return (
      <div
        className={['ss-check-card', 'ss-check-card--loading', className ?? '']
          .filter(Boolean)
          .join(' ')}
      >
        <Skeleton active paragraph={{ rows: 2 }} />
      </div>
    );
  }

  return (
    <div
      className={['ss-check-card-item', className ?? ''].filter(Boolean).join(' ')}
      data-active={checked ? 'true' : 'false'}
      data-value={value}
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleClick(event as unknown as React.MouseEvent<HTMLDivElement>);
        }
      }}
    >
      {cover !== undefined ? <div className="ss-check-card-cover">{cover}</div> : null}

      <div className="ss-check-card-content">
        {avatar !== undefined ? <div className="ss-check-card-avatar">{avatar}</div> : null}

        <div className="ss-check-card-detail">
          {title !== undefined ? <div className="ss-check-card-title">{title}</div> : null}
          {description !== undefined ? (
            <div className="ss-check-card-desc">{description}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * CheckCard.Group 的属性。
 */
export interface CheckCardGroupProps {
  /** 选项。 */
  options?: CheckCardOption[] | undefined;
  /** 当前值 —— **单选是字符串**，**多选是数组**。 */
  value?: string | string[] | undefined;
  /**
   *  ** 初始值 ** —— ** 不写 `value` 时用它 **。
   *
   *  ** 为什么加 ** ——
   *  ** ProComponents 的 `CheckCard.Group` 没有这个 **，
   *  ** 但 `CheckCard` 有 `defaultChecked` **。
   *
   *  ** 不写 `value` 又不写 `defaultValue` **，
   *  ** 就只能看别人给不给 `onChange` **——
   *  ** 「点击没反应」就是这么来的 **。
   */
  defaultValue?: string | string[] | undefined;
  /** 值变化。 */
  onChange?: ((value: string | string[]) => void) | undefined;
  /** 多选。 */
  multiple?: boolean | undefined;
  /** 是否有边框。 */
  bordered?: boolean | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * CheckCard.Group —— 可选卡组。
 *
 * **ProComponents 的做法** ——
 * ** 用 Context 在父子之间共享「注册 / 取消 / 切换」**，
 * ** 子卡通过 `useContext` 拿到 `toggleOption`**。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function CheckCardGroup({
  options = [],
  value,
  defaultValue,
  onChange,
  multiple = false,
  bordered = true,
  loading = false,
  className,
}: CheckCardGroupProps) {
  /**
   *  ** 选项数组要缓存 **。
   *
   *  ** 为什么 ** ——
   *  ** 调用方每次渲染都写 `options={[...]}` **，
   *  ** 那是新数组 **。
   *  ** 如果直接依赖它 **，** 每次渲染都会重算 **。
   *
   *  ** 按「内容的 JSON」当 key ** —— ** 一样内容就复用 **。
   */
  const optionsKey = React.useMemo(() => JSON.stringify(options), [options]);
  const stableOptions = React.useMemo(
    () => JSON.parse(optionsKey) as CheckCardOption[],
    [optionsKey],
  );

  /**
   *  ** 内部状态 ** —— ** 只在「不受控」时用 **。
   *
   *  ** 受控（有 `value`）时以 `value` 为准 **。
   */
  const [innerValue, setInnerValue] = React.useState<string | string[] | undefined>(defaultValue);
  const isControlled = value !== undefined;
  const effectiveValue = isControlled ? value : innerValue;

  //  ** 当前选中的值 ** ——  ** 统一成数组 **。
  const selected = React.useMemo<string[]>(() => {
    if (Array.isArray(effectiveValue)) return effectiveValue;
    if (typeof effectiveValue === 'string') return [effectiveValue];
    return [];
  }, [effectiveValue]);

  const toggle = React.useCallback(
    (option: CheckCardOption): void => {
      if (option.disabled) return;

      if (multiple) {
        const next = selected.includes(option.value)
          ? selected.filter((item) => item !== option.value)
          : [...selected, option.value];
        //  ** 不受控时自己也更新 ** —— ** 点了就有反馈 **。
        if (!isControlled) setInnerValue(next);
        onChange?.(next);
        return;
      }

      if (!isControlled) setInnerValue(option.value);
      onChange?.(option.value);
    },
    [multiple, onChange, selected, isControlled],
  );

  return (
    <div
      className={['ss-check-card', className ?? ''].filter(Boolean).join(' ')}
      data-bordered={bordered ? 'true' : 'false'}
      data-multiple={multiple ? 'true' : 'false'}
    >
      {stableOptions.map((option) => (
        <CheckCard
          key={option.value}
          value={option.value}
          title={option.title}
          {...(option.description !== undefined ? { description: option.description } : {})}
          {...(option.avatar !== undefined ? { avatar: option.avatar } : {})}
          {...(option.cover !== undefined ? { cover: option.cover } : {})}
          {...(option.disabled !== undefined ? { disabled: option.disabled } : {})}
          checked={selected.includes(option.value)}
          loading={loading}
          onChange={() => toggle(option)}
        />
      ))}
    </div>
  );
}

export type { StatTile };
