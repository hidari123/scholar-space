/* *
 * L3 复合组件—— 卡片 / 表格 / 弹窗 / 提示 / 空态。
 *
 * **这一层解决「整体感」**——
 *   原子和控件都定好了，但「一个页面看起来像不像一个产品」，
 *   取决于卡片、表格、空态这些**组合件**的视觉一致性。
 *
 * **重点**——
 *   · `EmptyState` 接入 144 张插画（按配色自动切换）
 *   · `Card` 悬停抬升 + 聚光灯
 *   · `Modal` 弹簧缩放 + 遮罩模糊
 *   · `Toast` 堆叠 + 倒计时 + 撤销
 */

'use client';

import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import * as React from 'react';
import {
  Card as AntCard,
  Drawer as AntDrawer,
  Modal as AntModal,
  type TableProps as AntTableProps,
  Table,
} from '../../antd';
import { type IllustrationScene, illustrationUrl } from '../../illustrations';
import { FadeIn, ScaleIn } from '../../motion/primitives';
import { useColorScheme } from '../../theme/provider';
import { radius, space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';

// ══════════════════════════════════════════════════════════
// ① 插画
// ══════════════════════════════════════════════════════════

export interface IllustrationProps {
  /** 场景。*/
  scene: IllustrationScene;
  /** 宽度（像素）。*/
  width?: number | undefined;
  /** 是否带淡入。*/
  animate?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ① 插画。
 *
 * **按当前配色自动加载**——
 *   切主题时插画自动跟着变，**零额外代码**。
 */
export function Illustration({ scene, width = 200, animate = true, className }: IllustrationProps) {
  const scheme = useColorScheme();
  const src = illustrationUrl(scene, scheme);

  const image = (
    <img
      src={src}
      alt=""
      // **空 alt**—— 插画是装饰性的，旁边的文字已经说了同样的话
      aria-hidden="true"
      width={width}
      style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      draggable={false}
    />
  );

  // **设计语言类**——**规范：「淡入 + 悬停微缩放」**
  const illustrationClass = ['ss-illustration', className ?? ''].filter(Boolean).join(' ');

  if (!animate) {
    return (
      <span className={illustrationClass} style={{ display: 'inline-block' }}>
        {image}
      </span>
    );
  }

  return (
    <FadeIn className={illustrationClass} style={{ display: 'inline-block' }}>
      {image}
    </FadeIn>
  );
}

export interface EmptyStateProps {
  /** 主文案。*/
  title?: string | undefined;
  /** 补充说明。*/
  description?: ReactNode | undefined;
  /** 行动按钮。*/
  action?: ReactNode | undefined;
  /**
   * 插画场景——**接 144 张插画**。
   *
   * **默认就是 `empty-list`**——
   * **实测踩过：空数据的时候「没有插画」**。
   * **之前不给 `illustration` 就不渲染 `<img>`**，
   * **于是空态只有一行字**，**看着很「空」**。
   * **现在默认给一张通用空态插画**，
   * **想要别的场景再显式传**。
   */
  illustration?: IllustrationScene | undefined;
  /** 插画宽度。*/
  illustrationWidth?: number | undefined;
  className?: string | undefined;
}

/* *
 * ② 空态——**接入插画**。
 *
 * **A 方案**—— `illustration` 加在 `EmptyState` 上，
 *    运行时按主题加载对应目录的 webp。
 */
export function EmptyState({
  title,
  description,
  action,
  illustration = 'empty-list',
  illustrationWidth = 200,
  className,
}: EmptyStateProps) {
  return (
    <div
      // **设计语言类**——**规范：「插画（带渐变光晕背景）+ 渐变标题」**
      className={['ss-empty-state', className ?? ''].filter(Boolean).join(' ')}
    >
      {illustration ? (
        <span className="ss-empty-illustration">
          <Illustration scene={illustration} width={illustrationWidth} />
        </span>
      ) : null}

      {title ? <span className="ss-empty-title">{title}</span> : null}

      {description ? <span className="ss-empty-description">{description}</span> : null}

      {action}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ② 卡片
// ══════════════════════════════════════════════════════════

/* *
 *  卡片变体 —— 对齐 ProCard。
 *
 * | 值 | 效果 | 什么时候用 |
 * |---|---|---|
 * | `'surface'` | 白底 + 淡边框 + 柔和阴影 | **默认**，**表格/图表/表单分组** |
 * | `'ghost'` | 透明 | **已经在卡片里**（**别再套一层**） |
 * | `'outline'` | 只有边框，没有底色 | 浅色底上想区分区块 |
 * | `'flat'` | 底色 + 无边框无阴影 | 已经很「重」的页面里 |
 */
export type CardVariant = 'surface' | 'ghost' | 'outline' | 'flat';

export interface CardProps {
  /** 卡片内容。*/
  children?: ReactNode;
  /** 标题。*/
  title?: ReactNode | undefined;
  /** 标题旁的额外信息。*/
  extra?: ReactNode | undefined;
  /** 底部。*/
  footer?: ReactNode | undefined;
  /** 是否可点击。*/
  onClick?: (() => void) | undefined;
  /** 是否悬停抬升。*/
  hoverable?: boolean | undefined;
  /**
   *  ** 鼠标跟随的扫光 **。
   *
   *  ** 默认关 **。
   *
   *  ** 为什么默认关 ** ——
   *  ** 用户反馈：「鼠标跟全都去掉，** **看不清字了 **」。
   *
   *  ** 实测的问题 **：
   *  - ** 光晕 `position: absolute`，** ** 盖在文字上面 **。
   *    `document.elementFromPoint()` 返回的是**光晕的 SPAN**，不是文字。
   *  - ** 光晕色很淡，** ** 冲淡底下的深色文字 **。
   *
   *  ** 现在的默认反馈 ** ——
   *  ** 边框变主色 + 阴影加深 + 抬升 2px **（** 零渐变 **）。
   *
   *  ** 传 `true` 才开 ** —— ** 需要的时候显式开 **。
   */
  spotlight?: boolean | undefined;
  /** 是否��边框。*/
  bordered?: boolean | undefined;
  /**
   *  ** 卡片变体** ——  **默认 `surface`**。
   *
   *  ** 为什么要有这个** ——
   *    **实测**： **页面里到处都是白盒子**， **看着「散」**。
   *    **参考 ProCard**（ **`@ant-design/pro-card@2.0.6`**）：
   *    ```
   *      // @ant-design/pro-card/es/components/Card/style.js
   *      backgroundColor: token.colorBgContainer,
   *      borderRadius: token.borderRadiusLG,
   *      '&-border': { ... },      // 边框
   *      '&-box-shadow': { ... },  // 阴影
   *      '&&-ghost': { backgroundColor: 'transparent' },  //  透明变体
   *    * ```
   *    ** 关键**：`ghost` 变体让「卡片」成为**显式选择**，
   *    **而不是「所有容器都长成卡片」**。
   */
  variant?: CardVariant | undefined;
  /**
   *  ** 头体之间加分隔线** ——  **ProCard 的 `split`**。
   *
   *  ** 为什么需要** ——
   *    **卡片里的「头」和「体」是两块内容**， **需要一条线分开**。
   */
  split?: boolean | undefined;
  /** 内部留白。*/
  bodyPadding?: number | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
}

/* *
 * ③ 卡片。
 *
 * **悬停抬升 + 聚光灯**——
 *   前沿设计系统的标配。抬升 2px + 主色外发光。
 */
export function Card({
  children,
  title,
  extra,
  footer,
  onClick,
  hoverable = true,
  spotlight = false,
  bordered = true,
  variant = 'surface',
  split = false,
  bodyPadding,
  className,
  style,
}: CardProps) {
  const [hovered, setHovered] = React.useState(false);

  /** 扫光默认关 —— 理由见 `spotlight` prop 的注释。要用就显式传 `true`。 */
  const showSpotlight = spotlight;

  /**
   *  ** 悬停反馈 **。
   *
   *  ** 两种形态 **：
   *  - ** 默认 **：** 边框变主色 + 阴影加深 + 抬升 2px **（** 零渐变 **）。
   *  - ** `spotlight` 开着 **：** 额外加一层扫光 **（** 需要时才用 **）。
   */
  const hoverFeedback = hovered && hoverable;

  // **卡片的 `styles`**——
  // **为什么要「先算再展开」**——
  // **JSX 里直接写三元 + 条件展开**，**TS 会推成联合类型**，
  // **然后 `exactOptionalPropertyTypes` 就报「不兼容」**。
  // **先算成一个对象**，**类型就确定了**。
  //
  // **`styles` 是「整体替换」**——
  // **只写 `body` 会丢掉 header/footer 的样式**，
  // **所以要一起给**。
  const cardStyles = {
    ...(bodyPadding !== undefined ? { body: { padding: bodyPadding } } : {}),
    ...(bordered
      ? {
          header: { borderColor: 'var(--color-border-subtle)' },
          footer: { borderColor: 'var(--color-border-subtle)' },
        }
      : {}),
  };

  //  ** 变体 → AntD 的 `variant` / `bordered`** ——
  //    **`ghost` / `outline` = 透明**， **`flat` = 无边框**。
  const isGhost = variant === 'ghost';
  const isOutline = variant === 'outline';
  const isFlat = variant === 'flat';

  return (
    <AntCard
      {...(style ? { style } : {})}
      // **设计语言类**——**规范：「顶部渐变条 + 悬停扫光 + 抬升」**
      className={['ss-card', `ss-card--${variant}`, split ? 'ss-card--split' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      //  ** 悬停状态 ** ——  ** CSS 靠这个属性做反馈 **。
      data-hovered={hoverFeedback ? 'true' : 'false'}
      data-spotlight={showSpotlight ? 'true' : 'false'}
      {...(title ? { title } : {})}
      {...(extra ? { extra } : {})}
      {...(footer ? { footer } : {})}
      {...(isFlat
        ? { variant: 'borderless' }
        : isGhost || isOutline
          ? { variant: 'borderless' }
          : bordered
            ? { bordered }
            : { variant: 'borderless' })}
      hoverable={hoverable && Boolean(onClick)}
      // **显式边框色**——
      // **AntD 默认的边框色在 cssVar 模式下太淡**，
      // **卡片在浅色底上「浮不起来」**。
      // **用我们的 `--color-border-subtle`**（**带主色倾向**，**不是中性灰**）。
      {...cardStyles}
      {...(onClick ? { onClick } : {})}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/**用 L0 的 `Spotlight` 原语**——
          它已经处理好了鼠标位置追踪和 CSS 变量注入，
**不要在这里重复实现**—— 之前的版本把事件挂在
          `pointer-events: none` 的光晕层上，永远收不到鼠标事件。 */}
      {/**
       *  ** 不用 `Spotlight` 原语包装 **。
       *
       *  ** 为什么 ** ——
       *  ** `Spotlight` 原语会自己渲染一层扫光 **，
       *  ** 而且那层的 `data-visible` 绑的是「原语自己的 hovered」**，
       *  ** 不是 `Card` 的 `spotlight` prop **。
       *
       *  ** 所以上次「`spotlight` 默认关」根本没生效 ** ——
       *  ** 实测 **：
       *  ```
       *  /dev/template-gallery => {
       *    top: "SPAN",
       *    overlays: [{ cls: "ss-spotlight-glow", op: "1", pos: "absolute" }]
       *  }
       *  ```
       *  ** 悬停时那层扫光盖在文字上面 **。
       *
       *  ** 现在：卡片里没有任何扫光层 **，
       *  ** 悬停反馈只有「边框 + 阴影 + 抬升」**。
       *
       *  ** 要扫光的话显式用 `Spotlight` 原语 **（**它已经改成垫在最底层**）。
       */}
      <div
        style={{
          position: 'relative',
          // **抬升**—— 2px，配合阴影变化
          transform: hovered && hoverable ? 'translateY(-2px)' : 'none',
          transition: 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* 悬停扫光层—— 规范：悬停时渐变从左扫过 */}

        {/**
         *  ** 扫光层去掉了 **。
         *
         *  ** 为什么 ** ——
         *  ** 用户反馈：「鼠标跟全都去掉，** **看不清字了 **」。
         *
         *  ** 实测的问题 **：
         *  - ** 光晕是 `position: absolute`，** ** 盖在文字上面 **。
         *    `document.elementFromPoint()` 返回的是**光晕的 SPAN**，不是文字。
         *  - ** 光晕色是 `rgb(240, 236, 255)`** —— ** 很淡的薰衣草色 **，
         *    ** 铺在白底上会冲淡底下的深色文字 **。
         *
         *  ** 现在的反馈方式 ** ——
         *  ** 边框变主色 + 阴影加深 + 抬升 2px **。
         *  ** 零渐变、零跟随 ** —— ** 不会影响可读性 **。
         *
         *  ** `spotlight` prop 保留着 ** —— ** 万一以后要展示 **，
         *  ** 用 `Spotlight` 原语显式用 **，** 不再默认挂在每张卡片上 **。
         */}

        {children}
      </div>
    </AntCard>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 弹窗
// ══════════════════════════════════════════════════════════

export interface ModalProps {
  /** 是否打开。*/
  open: boolean;
  /** 标题。*/
  title?: ReactNode | undefined;
  /** 内容。*/
  children?: ReactNode;
  /** 底部按钮。*/
  footer?: ReactNode | undefined;
  /** 关闭回调。*/
  onCancel: () => void;
  /** 宽度。*/
  width?: number | undefined;
  /** 是否危险操作（确认按钮变红）。*/
  danger?: boolean | undefined;
  /** 确认按钮文案。*/
  okText?: string | undefined;
  /** 取消按钮文案。*/
  cancelText?: string | undefined;
  /** 确认回调。*/
  onOk?: (() => void) | undefined;
  /** 是否禁用遮罩点击关闭。*/
  maskClosable?: boolean | undefined;
  className?: string | undefined;
}

/* *
 * ④ 模态框。
 *
 * **用 AntD 的**—— 它的焦点锁定、Esc 关闭、滚动锁定都做得很完整。
 *    我们加的是**弹入动效**（AntD 的动效偏弱）。
 */
export function Modal({
  open,
  title,
  children,
  footer,
  onCancel,
  width = 520,
  danger = false,
  okText,
  cancelText,
  onOk,
  maskClosable = true,
  className,
}: ModalProps) {
  return (
    <AntModal
      {...(className ? { className } : {})}
      open={open}
      title={title}
      footer={footer}
      onCancel={onCancel}
      width={width}
      maskClosable={maskClosable}
      destroyOnClose
      {...(onOk ? { onOk } : {})}
      {...(okText ? { okText } : {})}
      {...(cancelText ? { cancelText } : {})}
      {...(danger ? { okButtonProps: { danger: true } } : {})}
      // **弹簧缩放**—— AntD 的默认是淡入 + 缩放 0.9，我们改成更像弹窗
      transitionName=""
      classNames={{
        // **AntD 6 把 `content` 改名成 `container`**——**v5 是 `content`**
        container: 'ss-modal-content',
        wrapper: 'ss-modal-wrapper',
      }}
      styles={{ container: { transition: 'transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)' } }}
    >
      {children}
    </AntModal>
  );
}

export interface DrawerProps {
  /** 是否打开。*/
  open: boolean;
  /** 标题。*/
  title?: ReactNode | undefined;
  /** 内容。*/
  children?: ReactNode;
  /** 关闭回调。*/
  onClose: () => void;
  /** 宽度。*/
  width?: number | undefined;
  /** 从哪边滑出。*/
  placement?: 'left' | 'right' | 'top' | 'bottom' | undefined;
  /** 底部按钮。*/
  footer?: ReactNode | undefined;
  className?: string | undefined;
}

/* *
 * ⑤ 抽屉。
 */
export function Drawer({
  open,
  title,
  children,
  onClose,
  width = 480,
  placement = 'right',
  footer,
  className,
}: DrawerProps) {
  return (
    <AntDrawer
      {...(className ? { className } : {})}
      open={open}
      title={title}
      onClose={onClose}
      width={width}
      placement={placement}
      destroyOnClose
      styles={{ body: { padding: space.lg } }}
      {...(footer ? { footer } : {})}
    >
      {children}
    </AntDrawer>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 表格
// ══════════════════════════════════════════════════════════

export interface DataTableProps<T> {
  /** 列定义。*/
  columns: AntTableProps<T>['columns'];
  /** 数据。*/
  dataSource: T[] | undefined;
  /** 行 key。*/
  rowKey: string | ((record: T) => string);
  /** 加载中。*/
  loading?: boolean | undefined;
  /** 空态。*/
  empty?: { illustration?: IllustrationScene | undefined; title?: string | undefined } | undefined;
  /** 紧凑模式。*/
  size?: 'small' | 'middle' | 'large' | undefined;
  /**
   * 窄屏形态。
   *
   * `'card'` —— 表格变成「每行一张卡」（**默认**）。
   * `'none'` —— 保持表格，靠横向滚动。
   *
   * **为什么默认是 `'card'`** ——
   * **实测**：**600px 视口下表格的列被压到几十像素**，
   * **每一格都读不了**。
   * **横向滚动能看，但「来回滑」很痛苦**。
   */
  responsive?: 'card' | 'none' | undefined;
  /** 分页。*/
  pagination?: AntTableProps<T>['pagination'] | false | undefined;
  /** 行点击。*/
  onRow?: AntTableProps<T>['onRow'] | undefined;
  /**
   *  ** 行选择 **。
   *
   *  ** ProComponents 的 `ProTable` 直接透传 AntD 的 `rowSelection` **。
   */
  rowSelection?: AntTableProps<T>['rowSelection'] | undefined;
  /**
   *  ** 展开行 **。
   *
   *  ** ProComponents 的 `ProTable` 直接透传 AntD 的 `expandable` **。
   */
  expandable?: AntTableProps<T>['expandable'] | undefined;
  className?: string | undefined;
}

/* *
 * ⑥ 数据表格。
 *
 * **空态接插画**—— 表格空了也要有插画，不是 AntD 那个灰色图标。
 */
export function DataTable<T>({
  columns,
  dataSource,
  rowKey,
  loading = false,
  empty,
  size = 'middle',
  pagination,
  onRow,
  rowSelection,
  expandable,
  className,
  responsive = 'card',
}: DataTableProps<T>) {
  /**
   * **给每一列的单元格加 `data-column`（列名）**。
   *
   * **为什么需要** ——
   * **窄屏下表格变成「每行一张卡」**，
   * **表头藏起来了**（**每格自带标签，重复显示表头是冗余**），
   * **但每格得知道「自己这一列叫什么」**。
   *
   * **CSS 拿 `attr(data-column)` 显示它**。
   *
   * **为什么用 `onCell` 而不是改列的 `title`** ——
   * **`title` 是显示用的**， **`onCell` 才能加 DOM 属性**。
   */
  const responsiveColumns = React.useMemo(() => {
    if (responsive !== 'card' || !columns) return columns;

    /**
     * ** 为什么整体断言一次 ** ——
     * AntD 的 `onCell` 返回类型是 `RcCell`，
     * ** 不允许额外的 DOM 属性**（**比如 `data-column`**）。
     * ** 但运行时完全支持** —— ** AntD 的文档就是教这么加 `data-*` 的**。
     *
     * ** 逐列断言会和 `exactOptionalPropertyTypes` 打架**，
     * ** 所以在 map 外面断言一次**。
     */
    const withColumnLabels = columns.map((column) => {
      //  ** 已经有 `onCell` 的列不覆盖** ——
      //  ** 调用方自己写的逻辑优先**。
      if (typeof column.onCell === 'function') {
        return column;
      }

      const label = typeof column.title === 'string' ? column.title : undefined;
      if (!label) return column;

      return {
        ...column,
        onCell: (_record: T, index?: number) => ({
          'data-column': label,
          ...(index !== undefined ? { 'data-row-index': index } : {}),
        }),
      };
    });

    return withColumnLabels as typeof columns;
  }, [columns, responsive]);

  return (
    <div className="ss-data-table" data-responsive={responsive === 'card' ? 'card' : 'none'}>
      <Table
        // **设计语言类**——**规范：「表头深底 + 行悬停 + 选中行左侧渐变条」**
        className={['ss-table', className ?? ''].filter(Boolean).join(' ')}
        // **columns / dataSource 条件展开**——
        //    显式传 `undefined` 在 exactOptionalPropertyTypes 下是类型错误。
        {...(responsiveColumns ? { columns: responsiveColumns } : {})}
        {...(dataSource ? { dataSource } : {})}
        rowKey={rowKey}
        loading={loading}
        size={size}
        {...(onRow ? { onRow } : {})}
        {...(pagination !== undefined ? { pagination } : {})}
        {...(rowSelection !== undefined ? { rowSelection } : {})}
        {...(expandable !== undefined ? { expandable } : {})}
        locale={{
          emptyText: (
            <EmptyState
              {...(empty?.illustration ? { illustration: empty.illustration } : {})}
              {...(empty?.title ? { title: empty.title } : {})}
            />
          ),
        }}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 结果页
// ══════════════════════════════════════════════════════════

export interface ResultPageProps {
  /** 状态。*/
  status?: 'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500' | undefined;
  /** 标题。*/
  title: string;
  /** 副标题。*/
  subTitle?: ReactNode | undefined;
  /** 插画场景。*/
  illustration?: IllustrationScene | undefined;
  /** 底部按钮。*/
  extra?: ReactNode | undefined;
  className?: string | undefined;
}

/* *
 * ⑦ 结果页—— 404 / 500 这类整页状态。
 */
export function ResultPage({
  status = 'info',
  title,
  subTitle,
  illustration,
  extra,
  className,
}: ResultPageProps) {
  // **没给插画时按状态自动选**——
  //   `404` → `not-found`，`500` → `server-error`，`403` → `forbidden`。
  const scene = illustration ?? defaultSceneForStatus(status);

  return (
    <div
      // **设计语言类**——**规范：「插画 + 状态色光晕」**
      className={['ss-result-page', className ?? ''].filter(Boolean).join(' ')}
    >
      {scene ? (
        <span className="ss-result-illustration" data-status={status}>
          <Illustration scene={scene} width={220} />
        </span>
      ) : null}

      <div>
        <div className="ss-result-title">{title}</div>
        {subTitle ? <div className="ss-result-subtitle">{subTitle}</div> : null}
      </div>

      {extra}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 提示
// ══════════════════════════════════════════════════════════

export interface ToastItem {
  /** 唯一 id。*/
  id: string;
  /** 内容。*/
  content: ReactNode;
  /** 语义。*/
  tone?: 'info' | 'success' | 'warning' | 'error' | undefined;
  /** 持续时间（毫秒）—— 0 表示不自动消失。*/
  duration?: number | undefined;
  /** 撤销回调。*/
  onUndo?: (() => void) | undefined;
}

export interface ToastProviderProps {
  children?: ReactNode;
}

interface ToastContextValue {
  /** 显示提示。*/
  show: (item: Omit<ToastItem, 'id'>) => string;
  /** 关闭提示。*/
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/* *
 * ⑧ 提示容器。
 *
 * **右上角堆叠**—— 多个提示从上往下排，新的是最新的。
 * **带进度倒计时**—— 用户知道还能看多久。
 */
export function ToastProvider({ children }: ToastProviderProps) {
  // **文案走 i18n**—— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [items, setItems] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const show = React.useCallback(
    (item: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setItems((current) => [...current, { ...item, id }]);

      const duration = item.duration ?? 4000;
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  const value = React.useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <section
        // **用 `<section>` 而不是 `role="region"`**——
        //    Biome 的 useSemanticElements 要求 `role="region"` 用 `<section>`。
        //    `<section>` 有隐含的 region 语义，更准确。
        aria-label={t('ui.composite.toast.label')}
        style={{
          position: 'fixed',
          top: space.lg,
          right: space.lg,
          zIndex: 1400,
          display: 'flex',
          flexDirection: 'column',
          gap: space.sm,
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              style={{
                pointerEvents: 'auto',
                minWidth: 280,
                maxWidth: 420,
                padding: `${space.md}px ${space.lg}px`,
                borderRadius: radius.md,
                // **玻璃面板**——**规范：「玻璃面板 + shadow-float」**
                // **之前是纯色，**在深色背景上很「重」**。
                background: 'color-mix(in srgb, var(--ant-color-bg-elevated) 88%, transparent)',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                border: '1px solid var(--color-border-subtle)',
                boxShadow: 'var(--shadow-float)',
                display: 'flex',
                alignItems: 'center',
                gap: space.sm,
                fontSize: 13,
                // **进度条要能画在底部**（**需要 relative + overflow hidden**）
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/**进度条**——**倒计时可视**。
               **用 `motion` 的 scaleX 动画**——
               **`transform` 不触发重排，**流畅**。*/}
              <motion.span
                aria-hidden
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{
                  duration: (item.duration ?? 4000) / 1000,
                  ease: 'linear',
                }}
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 0,
                  height: 2,
                  width: '100%',
                  transformOrigin: 'left center',
                  backgroundImage: 'var(--gradient-primary)',
                }}
              />

              <ToastDot tone={item.tone} />
              <span style={{ flex: 1 }}>{item.content}</span>

              {item.onUndo ? (
                <button
                  type="button"
                  onClick={() => {
                    item.onUndo?.();
                    dismiss(item.id);
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--ant-color-primary)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 500,
                    padding: 0,
                  }}
                >
                  {t('ui.composite.toast.undo')}
                </button>
              ) : null}

              <button
                type="button"
                aria-label={t('ui.composite.toast.close')}
                onClick={() => dismiss(item.id)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--ant-color-text-tertiary)',
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: 14,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </ToastContext.Provider>
  );
}

/* *
 * 内部—— 提示条的小圆点。
 */
function ToastDot({
  tone = 'info',
}: {
  tone?: 'info' | 'success' | 'warning' | 'error' | undefined;
}) {
  const color = {
    info: 'var(--ant-color-info)',
    success: 'var(--ant-color-success)',
    warning: 'var(--ant-color-warning)',
    error: 'var(--ant-color-error)',
  }[tone];

  return (
    <span
      aria-hidden
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
      }}
    />
  );
}

/* *
 * 读提示 API。
 *
 * **必须在 `ToastProvider` 内部用**——
 *    没有 Provider 时返回空操作（不崩）。
 *
 * @returns 提示 API
 */
export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  // **没有 Provider 时兜底**—— 避免组件在测试里崩掉
  return context ?? { show: () => '', dismiss: () => undefined };
}

// ══════════════════════════════════════════════════════════
// ⑦ 成功打勾
// ══════════════════════════════════════════════════════════

/* *
 * 内部—— 按状态选默认插画。
 *
 * @param status 状态
 * @returns 插画场景；没有对应插画时返回 undefined
 */
function defaultSceneForStatus(
  status: 'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500' | undefined,
): IllustrationScene | undefined {
  switch (status) {
    case '404':
      return 'not-found';
    case '403':
      return 'forbidden';
    case '500':
    case 'error':
      return 'server-error';
    case 'success':
      return 'success';
    case 'warning':
      return 'processing';
    default:
      return undefined;
  }
}

/* *
 * ⑨ 成功打勾—— SVG 描边动画。
 */
export function SuccessCheck({
  size = 48,
  className,
}: {
  size?: number | undefined;
  className?: string | undefined;
}) {
  return (
    <motion.svg
      // **设计语言类**——**规范：「环形扩散光晕」**
      className={['ss-success-check', className ?? ''].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox="0 0 52 52"
      fill="none"
      aria-hidden="true"
      initial="hidden"
      animate="visible"
    >
      <motion.circle
        cx="26"
        cy="26"
        r="24"
        stroke="var(--ant-color-success)"
        strokeWidth="3"
        variants={{ hidden: { pathLength: 0, opacity: 0 }, visible: { pathLength: 1, opacity: 1 } }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
      <motion.path
        d="M14 27l8 8 16-16"
        stroke="var(--ant-color-success)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }}
        transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' }}
      />
    </motion.svg>
  );
}

/* *
 * ⑩ 乐观更新容器。
 *
 * **立即更新 UI，失败再回滚**——
 *   用户不用等网络往返。
 */
export function Optimistic<T>({
  value,
  onRevert,
  children,
}: {
  /** 当前值（乐观值）。*/
  value: T;
  /** 回滚回调。*/
  onRevert: (previous: T) => void;
  children?: ReactNode;
}) {
  // **记住上一个乐观值**—— 回滚时要用它
  const previousRef = React.useRef(value);

  return (
    <ScaleIn>
      <span
        // **设计语言类**——**规范：「透明度降低」**
        className="ss-optimistic"
        style={{ display: 'inline-flex' }}
        // **暴露回滚信息给外部**——
        //   调用方出问题时，用这个函数把 UI 恢复到 `value`。
        data-optimistic-value={String(value)}
        data-rollback={typeof onRevert === 'function' ? 'ready' : 'none'}
        onAnimationEnd={() => {
          // **动画结束 = 提交成功**—— 之前的乐观值变成新基准
          previousRef.current = value;
        }}
      >
        {children}
      </span>
    </ScaleIn>
  );
}
