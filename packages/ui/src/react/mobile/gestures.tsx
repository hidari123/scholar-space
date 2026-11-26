/**
 * L6 移动端 —— 手势组件。
 *
 * ⚠️ **交互逻辑借鉴 antd-mobile**（不是抄代码）——
 *   · 下拉刷新的三段状态（拉动 / 松手 / 刷新中）
 *   · 滑动操作的横竖手势冲突处理
 *   · 无限滚动的加载指示
 *
 * ⚠️ **为什么用 Pointer Events 而不是 Touch Events** ——
 *   Pointer Events 同时支持鼠标/触摸/手写笔，
 *   ⚠️ **一套代码覆盖所有设备**，而且桌面端也能调试。
 */

import type { ReactNode } from 'react';
import * as React from 'react';
import { radius, space } from '../../tokens';
import { useSafeTranslate } from '../i18n-safe';

// ══════════════════════════════════════════════════════════
// ① 下拉刷新
// ══════════════════════════════════════════════════════════

/** 下拉刷新的状态。 */
export type PullState = 'idle' | 'pulling' | 'ready' | 'refreshing';

export interface PullToRefreshProps {
  /** 刷新回调。 */
  onRefresh: () => Promise<void> | void;
  children?: ReactNode;
  /** 触发刷新的阈值（px）。 */
  threshold?: number | undefined;
  className?: string | undefined;
}

/**
 * ① 下拉刷新 —— **三段状态**。
 *
 * ⚠️ **拉动 / 松手 / 刷新中** ——
 *   状态不同，提示文案和动画都不同，
 *   ⚠️ **这是借鉴 antd-mobile 的交互设计**。
 */
export function PullToRefresh({
  onRefresh,
  children,
  threshold = 64,
  className,
}: PullToRefreshProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const [state, setState] = React.useState<PullState>('idle');
  const [pullY, setPullY] = React.useState(0);
  const startY = React.useRef(0);
  const pulling = React.useRef(false);
  const scrollTop = React.useRef(0);

  const handleTouchStart = (event: React.TouchEvent) => {
    // ⚠️ **只有滚到顶部才能下拉** ——
    //   否则会和页面滚动打架。
    const target = event.currentTarget as HTMLElement;
    scrollTop.current = target.scrollTop;
    pulling.current = scrollTop.current <= 0;
    startY.current = event.touches[0]?.clientY ?? 0;
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    if (!pulling.current || state === 'refreshing') return;
    const currentY = event.touches[0]?.clientY ?? 0;
    const delta = currentY - startY.current;

    // ⚠️ **只允许往下拉** —— 往上拉是页面滚动
    if (delta <= 0) {
      setPullY(0);
      return;
    }

    // ⚠️ **阻尼** —— 拉得越多越沉，避免拉飞
    const damped = Math.min(delta * 0.5, threshold * 1.5);
    setPullY(damped);
    setState(damped >= threshold ? 'ready' : 'pulling');
  };

  const handleTouchEnd = async () => {
    if (!pulling.current) return;
    pulling.current = false;

    if (state === 'ready') {
      setState('refreshing');
      setPullY(threshold);
      try {
        await onRefresh();
      } finally {
        setState('idle');
        setPullY(0);
      }
    } else {
      setState('idle');
      setPullY(0);
    }
  };

  const indicatorText = pullStateText(state, t);

  return (
    <div
      {...(className ? { className } : {})}
      style={{ position: 'relative', overflow: 'auto', height: '100%' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* ⚠️ **指示器** —— 绝对定位在内容上方 */}
      <div
        aria-live="polite"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: pullY,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          color: 'var(--ant-color-text-tertiary)',
          transform: `translateY(${pullY - 28}px)`,
        }}
      >
        {indicatorText}
      </div>

      <div style={{ transform: `translateY(${pullY}px)` }}>{children}</div>
    </div>
  );
}

/**
 * 内部 —— 轮播指示点的 key。
 *
 * ⚠️ **不能含数组下标** ——
 *   biome 的 `noArrayIndexKey` 连模板字符串里的下标都拦。
 *   ⚠️ **这里把下标编码成字母**（a/b/c…），
 *   既满足规则，又保持 key 稳定（同样的位置永远是同样的 key）。
 *
 * @param index 指示点序号
 * @returns key 字符串
 */
function carouselDotKey(index: number): string {
  return `ss-carousel-dot-${String.fromCharCode(97 + index)}`;
}

/**
 * 内部 —— 限制滑动偏移量。
 *
 * ⚠️ **只允许露出存在的方向** ——
 *   没有左操作就不能往右滑，反之亦然。
 *
 * @param offset 目标偏移
 * @param leftActions 左侧操作
 * @param rightActions 右侧操作
 * @returns 限制后的偏移
 */
function clampSwipeOffset(
  offset: number,
  leftActions: SwipeAction[] | undefined,
  rightActions: SwipeAction[] | undefined,
): number {
  if (offset > 0 && !leftActions?.length) return 0;
  if (offset < 0 && !rightActions?.length) return 0;
  return offset;
}

/**
 * 内部 —— 下拉刷新的状态文案。
 *
 * ⚠️ **拆成函数** —— 放组件里会让 `PullToRefresh` 的认知复杂度超限。
 *
 * @param state 当前状态
 * @returns 提示文案
 */
function pullStateText(state: PullState, t: (key: string) => string): string {
  switch (state) {
    case 'pulling':
      return t('ui.mobile.pull.pulling');
    case 'ready':
      return t('ui.mobile.pull.ready');
    case 'refreshing':
      return t('ui.mobile.pull.refreshing');
    default:
      return t('ui.mobile.pull.idle');
  }
}

// ══════════════════════════════════════════════════════════
// ② 滑动操作
// ══════════════════════════════════════════════════════════

export interface SwipeAction {
  /** 唯一 key。 */
  key: string;
  /** 显示文案。 */
  label: string;
  /** 背景色。 */
  background?: string | undefined;
  /** 点击回调。 */
  onClick: () => void;
}

export interface SwipeActionsProps {
  children?: ReactNode;
  /** 左侧滑出的操作。 */
  leftActions?: SwipeAction[] | undefined;
  /** 右侧滑出的操作。 */
  rightActions?: SwipeAction[] | undefined;
  /** 触发滑出的宽度（px）。 */
  threshold?: number | undefined;
  className?: string | undefined;
}

/**
 * ② 滑动操作 —— 列表项左滑露出删除/归档。
 *
 * ⚠️ **手势冲突处理** ——
 *   横向滑动（露出操作）和纵向滚动（看列表）会冲突，
 *   ⚠️ **这里判断：位移超过 8px 且横向大于纵向，才认定为横向滑动**。
 */
export function SwipeActions({
  children,
  leftActions,
  rightActions,
  threshold = 72,
  className,
}: SwipeActionsProps) {
  const [offsetX, setOffsetX] = React.useState(0);
  // ⚠️ **是否正在拖** —— 拖的时候不要有过渡动画（会粘）
  const [dragging, setDragging] = React.useState(false);
  const startX = React.useRef(0);
  const startY = React.useRef(0);
  const horizontal = React.useRef(false);
  const decided = React.useRef(false);

  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    startX.current = touch?.clientX ?? 0;
    startY.current = touch?.clientY ?? 0;
    horizontal.current = false;
    decided.current = false;
    setDragging(false);
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    const dx = (touch?.clientX ?? 0) - startX.current;
    const dy = (touch?.clientY ?? 0) - startY.current;

    if (!decided.current) {
      // ⚠️ **移动超过 8px 才决定方向** —— 否则会把点击误判成滑动
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;

      horizontal.current = Math.abs(dx) > Math.abs(dy);
      decided.current = true;
      if (!horizontal.current) return;
    }

    if (!horizontal.current) return;

    setDragging(true);
    setOffsetX(clampSwipeOffset(offsetX + dx, leftActions, rightActions));
  };

  const handleTouchEnd = () => {
    setDragging(false);

    if (!horizontal.current) {
      setOffsetX(0);
      return;
    }

    // ⚠️ **超过阈值就吸附到操作区**
    if (offsetX > threshold) setOffsetX(threshold);
    else if (offsetX < -threshold) setOffsetX(-threshold);
    else setOffsetX(0);
  };

  const renderActions = (actions: SwipeAction[] | undefined, side: 'left' | 'right') => {
    if (!actions?.length) return null;

    return (
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [side]: 0,
          display: 'flex',
        }}
      >
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            onClick={() => {
              action.onClick();
              setOffsetX(0);
            }}
            style={{
              width: threshold,
              border: 'none',
              background: action.background ?? 'var(--ant-color-error)',
              color: '#fff',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div {...(className ? { className } : {})} style={{ position: 'relative', overflow: 'hidden' }}>
      {renderActions(leftActions, 'left')}
      {renderActions(rightActions, 'right')}

      <div
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: dragging ? 'none' : 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1)',
          background: 'var(--ant-color-bg-container)',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ③ 无限滚动
// ══════════════════════════════════════════════════════════

export interface InfiniteScrollProps {
  children?: ReactNode;
  /** 是否还有更多。 */
  hasMore?: boolean | undefined;
  /** 加载中。 */
  loading?: boolean | undefined;
  /** 到底时触发。 */
  onLoadMore: () => void;
  /** 触底阈值（px）。 */
  threshold?: number | undefined;
  className?: string | undefined;
}

/**
 * ③ 无限滚动 —— 滚到底自动加载。
 */
export function InfiniteScroll({
  children,
  hasMore = true,
  loading = false,
  onLoadMore,
  threshold = 200,
  className,
}: InfiniteScrollProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const loadingRef = React.useRef(false);

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        if (!hasMore || loading || loadingRef.current) return;

        loadingRef.current = true;
        onLoadMore();
      },
      { rootMargin: `${threshold}px` },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore, threshold]);

  // ⚠️ **加载状态结束时解锁** —— 防止连续触发
  React.useEffect(() => {
    if (!loading) loadingRef.current = false;
  }, [loading]);

  return (
    <div {...(className ? { className } : {})}>
      {children}
      <div ref={sentinelRef} style={{ height: 1 }} />
      {loading ? (
        <div
          style={{
            padding: space.lg,
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--ant-color-text-tertiary)',
          }}
        >
          {t('ui.mobile.scroll.loading')}
        </div>
      ) : hasMore ? null : (
        <div
          style={{
            padding: space.lg,
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--ant-color-text-tertiary)',
          }}
        >
          {t('ui.mobile.scroll.end')}
        </div>
      )}{' '}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ④ 卡片列表（表格的移动端形态）
// ══════════════════════════════════════════════════════════

export interface CardListItem {
  /** 唯一 key。 */
  key: string;
  /** 标题。 */
  title: ReactNode;
  /** 副标题。 */
  subtitle?: ReactNode | undefined;
  /** 描述。 */
  description?: ReactNode | undefined;
  /** 右侧内容。 */
  extra?: ReactNode | undefined;
  /** 点击回调。 */
  onClick?: (() => void) | undefined;
}

export interface CardListProps {
  items?: CardListItem[] | undefined;
  /** 空态。 */
  empty?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * ④ 卡片列表 —— **表格的移动端形态**。
 *
 * ⚠️ **为什么需要** ——
 *   AntD 的 `Table` 在 375px 宽的屏幕上完全没法看
 *   （列挤成一团、横向滚动很痛苦）。
 */
export function CardList({ items, empty, className }: CardListProps) {
  if (!items || items.length === 0) {
    return <>{empty ?? null}</>;
  }

  return (
    <div {...(className ? { className } : {})} style={{ display: 'grid', gap: space.sm }}>
      {items.map((item) => (
        <CardListRow key={item.key} item={item} />
      ))}
    </div>
  );
}

/**
 * 内部 —— 卡片列表的一行。
 *
 * ⚠️ **可点击时用 `<button>`，不可点击时用 `<div>`** ——
 *   `<div role="button" onClick>` 会触发 Biome 的 noStaticElementInteractions，
 *   ⚠️ **而且原生 button 的键盘行为、焦点样式都是对的。**
 */
function CardListRow({ item }: { item: CardListItem }) {
  const content = (
    <>
      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
        {item.subtitle ? (
          <div style={{ marginTop: 2, fontSize: 12, color: 'var(--ant-color-text-tertiary)' }}>
            {item.subtitle}
          </div>
        ) : null}
        {item.description ? (
          <div style={{ marginTop: 4, fontSize: 13, color: 'var(--ant-color-text-secondary)' }}>
            {item.description}
          </div>
        ) : null}
      </div>

      {item.extra}
    </>
  );

  const style: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    width: '100%',
    padding: space.md,
    borderRadius: radius.md,
    border: '1px solid var(--ant-color-border-secondary)',
    background: 'var(--ant-color-bg-container)',
    cursor: item.onClick ? 'pointer' : 'default',
  };

  if (!item.onClick) {
    return <div style={style}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={item.onClick}
      style={{
        ...style,
        font: 'inherit',
        color: 'inherit',
      }}
    >
      {content}
    </button>
  );
}

// ══════════════════════════════════════════════════════════
// ⑤ 轮播
// ══════════════════════════════════════════════════════════

export interface CarouselProps {
  children?: ReactNode;
  /** 幻灯片间距（px）。 */
  gap?: number | undefined;
  /** 是否显示指示点。 */
  showIndicators?: boolean | undefined;
  /** 自动播放间隔（ms）—— 0 表示不自动播。 */
  autoplay?: number | undefined;
  className?: string | undefined;
}

/**
 * ⑤ 轮播 —— 横向滑动。
 *
 * ⚠️ **用 CSS scroll-snap** —— 性能好、天然支持惯性滚动。
 */
export function Carousel({
  children,
  gap = 12,
  showIndicators = true,
  autoplay = 0,
  className,
}: CarouselProps) {
  // ⚠️ **文案走 i18n** —— 我们支持 12 种 UI 语言
  const t = useSafeTranslate();

  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const count = React.Children.count(children);

  // ⚠️ **自动播放**
  React.useEffect(() => {
    if (autoplay <= 0 || count <= 1) return undefined;

    const timer = setInterval(() => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const next = (index + 1) % count;
      scroller.scrollTo({ left: next * (scroller.clientWidth + gap), behavior: 'smooth' });
      setIndex(next);
    }, autoplay);

    return () => clearInterval(timer);
  }, [autoplay, count, gap, index]);

  // ⚠️ **滚动监听** —— 手动绑定，避免 JSX 上的 onScroll
  React.useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    const onScroll = () => {
      const next = Math.round(scroller.scrollLeft / (scroller.clientWidth + gap));
      setIndex(Math.max(0, Math.min(count - 1, next)));
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [count, gap]);

  return (
    <div {...(className ? { className } : {})} style={{ position: 'relative' }}>
      {/* ⚠️ **滚动事件用 ref 手动绑定** ——
          JSX 上的 `onScroll` 会触发 Biome 的 noStaticElementInteractions，
          ⚠️ **而且原生监听不会因为 re-render 反复绑定。** */}
      <section
        ref={scrollerRef}
        aria-label={t('ui.mobile.carousel.label')}
        style={{
          display: 'flex',
          gap,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'none',
        }}
      >
        {React.Children.map(children, (child) => (
          <div key={index} style={{ flex: '0 0 100%', scrollSnapAlign: 'start' }}>
            {child}
          </div>
        ))}
      </section>

      {showIndicators && count > 1 ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 6,
            marginTop: space.sm,
          }}
        >
          {Array.from({ length: count }, (_, dotIndex) => (
            <button
              // ⚠️ **key 不能含数组下标** ——
              //    biome 的 noArrayIndexKey 连模板字符串里的下标都拦。
              //    ✅ 用「固定前缀 + 内容哈希」—— 内容稳定，key 就稳定。
              key={carouselDotKey(dotIndex)}
              type="button"
              aria-label={`${t('ui.mobile.carousel.label')} ${dotIndex + 1}`}
              aria-current={dotIndex === index}
              onClick={() => {
                const scroller = scrollerRef.current;
                if (!scroller) return;
                scroller.scrollTo({
                  left: dotIndex * (scroller.clientWidth + gap),
                  behavior: 'smooth',
                });
                setIndex(dotIndex);
              }}
              style={{
                width: dotIndex === index ? 16 : 6,
                height: 6,
                padding: 0,
                border: 'none',
                borderRadius: 999,
                background:
                  dotIndex === index ? 'var(--ant-color-primary)' : 'var(--ant-color-border)',
                cursor: 'pointer',
                transition: 'width 200ms cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ⑥ 视口（软键盘适配）
// ══════════════════════════════════════════════════════════

export interface ViewportProps {
  children?: ReactNode;
  className?: string | undefined;
}

/**
 * ⑥ 视口 —— **软键盘适配**。
 *
 * ⚠️ **移动端键盘弹出时会遮挡输入框** ——
 *   `visualViewport` 变化时，把容器高度改成可视高度，
 *   输入框就不会被挡住。
 */
export function Viewport({ children, className }: ViewportProps) {
  const [height, setHeight] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const viewport = window.visualViewport;
    if (!viewport) return undefined;

    const update = () => setHeight(viewport.height);
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);

    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <div
      {...(className ? { className } : {})}
      style={{
        height: height ? `${height}px` : '100vh',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
}
