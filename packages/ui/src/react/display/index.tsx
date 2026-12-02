/* *
 * T4 数据展示层—— 卡片 / 列表 / 表格 / 详情面板。
 *
 * **「壳」与「内容」分离**——
 *    各站只传内容，外观由 ui 包统一。
 *    这样「论文卡片」和「流程卡片」长得一样，
 *    但内容完全不同。
 */

'use client';

import type { ReactNode } from 'react';
import type { StatisticProps as AntStatisticProps } from '../../antd';
import { Statistic as AntStatistic, Drawer, Flex, Space, Table, Tag, Typography } from '../../antd';
// **用我们自己的 `Card`（不是 AntD 原生的）**——**理由见 `StatTile` 的注释**。
import { Card } from '../composite';

/* *
 * 生成列表项的唯一 key。
 *
 * **不能用数组下标**—— biome 的 `noArrayIndexKey` 会拦，
 *    而且下标会随插入变化，React 会误认成同一项。
 * **也不能只用内容**—— 内容可能重复（同名论文、同名标签）。
 *
 * 折中：内容 +「到这一项为止，同内容出现了第几次」。
 */
export function uniqueKey(text: string, all: string[], index: number): string {
  const seen = all.slice(0, index + 1).filter((item) => item === text).length;
  return `${text}#${seen}`;
}

export interface EntityCardProps {
  /** 标题。*/
  title: string;
  /** 元信息（作者 · 年份 · 期刊）。*/
  meta?: ReactNode;
  /** 摘要。*/
  summary?: string | undefined;
  /** 标签组。*/
  tags?: ReactNode;
  /** 操作区。*/
  actions?: ReactNode;
  /** 点击标题。*/
  onTitleClick?: (() => void) | undefined;
  /** 右上角标记（状态标签等）。*/
  badge?: ReactNode;
}

/* *
 * 实体卡片。
 */
export function EntityCard({
  title,
  meta,
  summary,
  tags,
  actions,
  onTitleClick,
  badge,
}: EntityCardProps) {
  return (
    <Card bodyPadding={16}>
      <Flex vertical gap="small" style={{ width: '100%' }}>
        <Flex justify="space-between" align="flex-start" gap="small" wrap>
          <Typography.Link
            strong
            onClick={onTitleClick}
            style={{ fontSize: 15, cursor: onTitleClick ? 'pointer' : undefined }}
          >
            {title}
          </Typography.Link>
          {badge}
        </Flex>

        {meta ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {meta}
          </Typography.Text>
        ) : null}

        {summary ? (
          <Typography.Paragraph
            type="secondary"
            ellipsis={{ rows: 2 }}
            style={{ marginBottom: 0, fontSize: 13 }}
          >
            {summary}
          </Typography.Paragraph>
        ) : null}

        {tags}
        {actions ? (
          <Space size="small" wrap>
            {actions}
          </Space>
        ) : null}
      </Flex>
    </Card>
  );
}

export interface EntityListProps {
  /** 条目。*/
  items: EntityCardProps[];
  /** 空态。*/
  empty?: ReactNode;
  /** 间距。*/
  gap?: number | undefined;
}

/* *
 * 实体列表。
 */
export function EntityList({ items, empty, gap = 12 }: EntityListProps) {
  if (items.length === 0 && empty) {
    return <>{empty}</>;
  }

  return (
    <Flex vertical gap={gap} style={{ width: '100%' }}>
      {items.map((item, index) => (
        // **key 不能只带下标**——
        // biome 的 `noArrayIndexKey` 会拦。
        // **标题可能重复**—— 所以内容 + 出现次数。
        <EntityCard
          key={uniqueKey(
            item.title,
            items.map((entry) => entry.title),
            index,
          )}
          {...item}
        />
      ))}
    </Flex>
  );
}

export interface DataTableProps<T> {
  /** 列定义。*/
  columns: unknown[];
  /** 数据。*/
  dataSource: T[];
  /** 行 key 字段。*/
  rowKey: string;
  /** 分页。*/
  pagination?: false | object | undefined;
  /** 加载中。*/
  loading?: boolean | undefined;
  /** 表格大小（紧凑模式）。*/
  size?: 'small' | 'middle' | 'large' | undefined;
}

/* *
 * 数据表—— 封装 AntD Table。
 *
 * **为什么封装**——
 *    三态（加载/空/错误）+ 密度 + 固定列，
 *    各站各写一遍必错。
 */
export function DataTable<T>({
  columns,
  dataSource,
  rowKey,
  pagination = false,
  loading = false,
  size = 'middle',
}: DataTableProps<T>) {
  return (
    <Table
      // **列定义的类型交给 AntD**——
      //    这里用 unknown 收窄是为了不把 AntD 的泛型泄漏到调用方。
      columns={columns as never}
      dataSource={dataSource}
      rowKey={rowKey}
      pagination={pagination as never}
      loading={loading}
      size={size}
    />
  );
}

export interface DetailPanelProps {
  /** 是否打开。*/
  open: boolean;
  /** 关闭。*/
  onClose: () => void;
  /** 标题。*/
  title: string;
  /** 内容。*/
  children: ReactNode;
  /** 底部操作区。*/
  footer?: ReactNode;
  /** 宽度。*/
  width?: number | undefined;
}

/* *
 * 详情面板—— 右侧滑出。
 *
 * **无遮罩**——
 *    有遮罩就变成「弹窗」，用户感知是打断。
 *    无遮罩才能「不跳页」。
 */
export function DetailPanel({
  open,
  onClose,
  title,
  children,
  footer,
  width = 440,
}: DetailPanelProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      width={width}
      // **无遮罩 + 无 push**——
      //    底下的列表要保持可见、可点。
      mask={false}
      push={false}
      styles={{ body: { padding: 16 } }}
      footer={footer}
      destroyOnClose
    >
      {children}
    </Drawer>
  );
}

export interface TagListProps {
  /** 标签。*/
  items: string[];
  /** 标签颜色。*/
  color?: string | undefined;
  /** 最多显示几个（超出显示 +N）。*/
  max?: number | undefined;
}

/* *
 * 标签组。
 */
export function TagList({ items, color, max = 8 }: TagListProps) {
  if (items.length === 0) return null;

  const visible = items.slice(0, max);
  const rest = items.length - visible.length;

  return (
    <Space size={4} wrap>
      {visible.map((item) => (
        // **不能传 `color={undefined}`**——
        // `exactOptionalPropertyTypes` 下不合法。
        <Tag key={item} {...(color ? { color } : {})}>
          {item}
        </Tag>
      ))}
      {rest > 0 ? <Tag>+{rest}</Tag> : null}
    </Space>
  );
}

/**
 * 统计数值 —— **基于 AntD 的 `Statistic`**。
 *
 * ======================================================================
 * 为什么加这个
 * ======================================================================
 *
 * **ProComponents 的 `StatisticCard` 内部就是 `<Statistic>`** ——
 * ** 它的 `statistic` prop 直接透传 AntD 的 `StatisticProps` **，
 * ** 再加上 `description` / `tip` / `status` / `icon` / `trend` **。
 *
 * ```ts
 * // @ant-design/pro-card 的 StatisticProps
 * export interface StatisticProps extends AntdStatisticProps {
 *   description?: React.ReactNode;   // 描述性标签
 *   tip?: React.ReactNode;          // 标题提示
 *   status?: BadgeProps['status'];   // 状态点
 *   icon?: React.ReactNode;         // 图标
 *   layout?: 'horizontal' | 'vertical' | 'inline';
 *   trend?: 'up' | 'down';          // 趋势
 * }
 * ```
 */
export interface StatisticProps extends Omit<AntStatisticProps, 'status'> {
  /** 描述性标签。 */
  description?: ReactNode | undefined;
  /** 标题提示。 */
  tip?: ReactNode | undefined;
  /** 当前项显示的状态。 */
  status?: 'success' | 'error' | 'default' | 'processing' | 'warning' | undefined;
  /** 图标。 */
  icon?: ReactNode | undefined;
  /** 布局。 */
  layout?: 'horizontal' | 'vertical' | 'inline' | undefined;
  /** 趋势。 */
  trend?: 'up' | 'down' | undefined;
}

/**
 * 统计数值 —— **基于 AntD 的 `Statistic`**。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function Statistic({
  description,
  tip,
  status,
  icon,
  layout,
  trend,
  title,
  ...rest
}: StatisticProps) {
  const titleNode =
    tip !== undefined ? (
      <span className="ss-statistic-title">
        {title}
        <span className="ss-statistic-tip">{tip}</span>
      </span>
    ) : (
      title
    );

  return (
    <AntStatistic
      {...rest}
      {...(title !== undefined ? { title: titleNode } : {})}
      {...(layout !== undefined ? { layout } : {})}
      {...(status !== undefined ? { status } : {})}
      {...(icon !== undefined ? { prefix: icon } : {})}
      className="ss-statistic"
    />
  );
}

export interface StatTileProps {
  /** 标签。*/
  label: string;
  /** 数值。*/
  value: number | string;
  /** 单位 / 后缀。*/
  suffix?: string | undefined;
  /** 趋势（正负）。*/
  trend?: number | undefined;
  /** 点击。*/
  onClick?: (() => void) | undefined;
}

/* *
 * 统计块。
 *
 * **为什么改用我们自己的 `Card`**——
 * **用户反馈：「页面级组合太呆板空洞」**。
 * **实测**：**原来用的是 AntD 原生 `Card`**——**没有 `ss-card` 类**，
 * **所以没有「顶部高光 + 双层阴影」，和 L4 骨架的磁贴长得不一样**。
 * **现在**：**用我们自己的 `Card`**，**表面层统一**。
 */
export function StatTile({ label, value, suffix, trend, onClick }: StatTileProps) {
  return (
    <Card
      hoverable={Boolean(onClick)}
      {...(onClick ? { onClick } : {})}
      bodyPadding={16}
      className="ss-stat-tile"
    >
      <Statistic
        title={label}
        value={value}
        {...(suffix ? { suffix } : {})}
        {...(trend !== undefined
          ? // **走主题 token** —— 写死 hex 的话切主题时颜色不变
            {
              valueStyle: {
                color: trend >= 0 ? 'var(--ant-color-success)' : 'var(--ant-color-error)',
              },
            }
          : {})}
      />
    </Card>
  );
}

export interface TimelineItem {
  /** 标题。*/
  title: string;
  /** 描述。*/
  description?: string | undefined;
  /** 时间。*/
  time?: string | undefined;
  /** 状态色。*/
  color?: string | undefined;
}

/* *
 * 时间线—— 事件流 / 审计日志。
 */
export function TimelineList({ items }: { items: TimelineItem[] }) {
  return (
    <Flex vertical gap="middle" style={{ width: '100%' }}>
      {items.map((item, index) => (
        <Flex
          key={uniqueKey(
            item.title,
            items.map((entry) => entry.title),
            index,
          )}
          gap="middle"
          align="flex-start"
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              marginTop: 6,
              flexShrink: 0,
              background: item.color ?? 'var(--ant-color-border)',
            }}
          />
          <Flex vertical gap={0} style={{ flex: 1, minWidth: 0 }}>
            <Flex justify="space-between" align="baseline" gap="small">
              <Typography.Text strong style={{ fontSize: 13 }}>
                {item.title}
              </Typography.Text>
              {item.time ? (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {item.time}
                </Typography.Text>
              ) : null}
            </Flex>
            {item.description ? (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {item.description}
              </Typography.Text>
            ) : null}
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
}
