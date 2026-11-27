/**
 * ⭐ **边框流光（BorderBeam）**。
 *
 * ⚠️ **⚠️ 灵感来源** —— ⚠️ **AntD 6 的 `BorderBeam`**（⚠️ **v6.7.2 才有**）。
 * ⚠️ **⚠️ 我们用的是 AntD v5.29.3**，⚠️ **没有这个组件**，
 * ⚠️ **⚠️ 而且升 v6 是个大工程**（⚠️ **v6 改了很多 API**），
 * ⚠️ **所以自研**（⚠️ **而且要跟我们的 6 套配色联动**）。
 *
 * ⚠️ **⚠️ ⚠️ ⚠️ 实现的关键（⚠️ **⚠️ **踩了两次坑才明白**）** ——
 *
 * ### ⚠️ **坑 ①：`offset-path` 需要「真实的宿主元素」**
 * ⚠️ **`offset-path: rect(...)` ⚠️ **是相对于「元素的 containing block」** 计算的。
 * ⚠️ **⚠️ 如果把 `::before` 放在一个「和目标同尺寸的 overlay 兄弟节点」里**，
 * ⚠️ **⚠️ 它的 containing block 是那个 overlay**，
 * ⚠️ **⚠️ `rect()` 算出来的路径 ⚠️ **和目标元素的边框对不上**，
 * ⚠️ **⚠️ 光点就「跑到画面外」了**（⚠️ **实测：去掉 mask 也完全看不见**）。
 *
 * ✅ **正解（和 AntD 一样）** ——
 * ⚠️ **⭐ 用 `createPortal` 把效果元素「直接塞进目标元素的 DOM 里」**，
 * ⚠️ **这样它的 containing block 就是目标元素本身**，
 * ⚠️ **`rect()` 算出来的路径 ⚠️ **正好是目标的边框**。
 *
 * ### ⚠️ **坑 ②：`mask-composite` 挖出的是「padding 环」**
 * ⚠️ **我们要的「边框」= ⚠️ **内容盒子外、边框盒子内的那一圈**。
 * ⚠️ **用 `padding` 当边框**，⚠️ **再用 mask 把「内容区」挖掉**，
 * ⚠️ **剩下的就是那一圈**。
 *
 * ⚠️ **⚠️ 浏览器支持** ——
 *   `offset-path: rect()` ⚠️ **Chrome 116+ / Safari 17.4+ / Firefox 122+**。
 *   ⚠️ **⚠️ 老浏览器优雅降级**（⚠️ **没有流光，⚠️ **但内容照常显示**）。
 */

'use client';

import { type CSSProperties, type ReactNode, useState } from 'react';
import { createPortal } from 'react-dom';

/** 流光的视觉变体。 */
export type BorderBeamVariant =
  /** ⚠️ **主色渐变** —— ⚠️ **最常用**。 */
  | 'primary'
  /** ⚠️ **柔和** —— ⚠️ **大面积容器用**。 */
  | 'subtle'
  /** ⚠️ **快速** —— ⚠️ **「正在处理」的强调**。 */
  | 'fast';

export interface BorderBeamProps {
  /** 流光的视觉变体。 */
  variant?: BorderBeamVariant | undefined;
  /** 边框宽度（px）。 */
  lineWidth?: number | undefined;
  /** 流光块的大小（px）。 */
  size?: number | undefined;
  /** 一圈的时长（秒）。 */
  duration?: number | undefined;
  /** 延迟（秒）—— ⚠️ **用来错开多个流光**。 */
  delay?: number | undefined;
  /** 流光颜色 —— ⚠️ **不给就用变体的默认色**。 */
  gradient?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/**
 * ⭐ **「带边框流光的容器」**。
 *
 * ⚠️ **⚠️ 为什么不是「给任意 children 套一层」** ——
 *   ⚠️ **⚠️ `offset-path` 要求「正确的 containing block」**（⚠️ **见文件头「坑 ①」**），
 *   ⚠️ **⚠️ 而「套一层」的话，⚠️ **流光层和内容不在同一个盒子里**，
 *   ⚠️ **⚠️ 路径就对不上**。
 *   ✅ **所以：⚠️ **流光层和内容 ⚠️ **必须是同一个元素的子节点** ——
 *   ⚠️ **⚠️ 我们用 `createPortal` 把流光层「塞进容器 DOM 里」**。
 */
export interface BorderBeamCardProps extends BorderBeamProps {
  /** 容器的内容。 */
  children: ReactNode;
  /** 容器的 className。 */
  containerClassName?: string | undefined;
  /** 容器的内联样式。 */
  containerStyle?: CSSProperties | undefined;
}

export function BorderBeamCard({
  children,
  containerClassName,
  containerStyle,
  variant = 'primary',
  lineWidth = 2,
  size = 120,
  duration,
  delay,
  gradient,
  className,
  style,
}: BorderBeamCardProps) {
  // ⚠️ **⭐ 宿主 DOM** —— ⚠️ **流光层要 portal 进来**
  const [host, setHost] = useState<HTMLElement | null>(null);

  // ⚠️ **流光层的 CSS 变量**
  const beamVars = {
    '--ss-beam-line-width': `${lineWidth}px`,
    '--ss-beam-size': `${size}px`,
    ...(duration !== undefined ? { '--ss-beam-duration': `${duration}s` } : {}),
    ...(delay !== undefined ? { '--ss-beam-delay': `${delay}s` } : {}),
    ...(gradient ? { '--ss-beam-gradient': gradient } : {}),
  } as CSSProperties;

  return (
    <div
      // ⚠️ **⭐ ref 回调** —— ⚠️ **拿到 DOM 后就能 portal**
      ref={(node) => setHost(node)}
      className={containerClassName}
      style={{ position: 'relative', ...(containerStyle ?? {}) }}
    >
      {children}

      {/* ⚠️ **⭐ 流光层** —— ⚠️ **portal 进容器内部**。
          ⚠️ **⚠️ 这样它的 containing block 就是容器，⚠️ **`rect()` 路径才对得上**。 */}
      {host
        ? createPortal(
            <span
              aria-hidden
              className={['ss-beam-effect', `ss-beam-${variant}`, className ?? '']
                .filter(Boolean)
                .join(' ')}
              style={{ ...beamVars, ...(style ?? {}) }}
            />,
            host,
          )
        : null}
    </div>
  );
}
