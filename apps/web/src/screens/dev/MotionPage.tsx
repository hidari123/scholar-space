'use client';

/**
 * 氛围层与动效 —— 大面积的光 + 交互反馈。
 */

import { Atmosphere, Button, CountUp, PointerGlow } from '@scholarspace/ui';
import { useState } from 'react';

/**
 * A labelled group of components.
 *
 * @param props the component props
 * @returns the section markup
 */
function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="ss-lab-section">
      <div className="ss-lab-section-head">
        <h3>{title}</h3>
        <p>{hint}</p>
      </div>
      <div className="ss-lab-grid">{children}</div>
    </section>
  );
}

/**
 * A single demo cell.
 *
 * @param props the component props
 * @returns the cell markup
 */
function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="ss-lab-cell">
      <span className="ss-lab-cell-label">{label}</span>
      <div className="ss-lab-cell-body">{children}</div>
    </div>
  );
}

/**
 * 氛围层与动效。
 *
 * ⚠️ **为什么单独一页** ——
 *   用户反馈：「请再次完善所有的组件 包括动态效果
 *   大的 ui 框架效果 看看是否齐全」。
 *
 *   这一页把「氛围」和「动效」摊开 ——
 *   大面积的光、流动、网格、指针跟随、数字滚动。
 */

const ATMOSPHERES = [
  { variant: 'aurora', label: '极光', hint: '两团柔光，最通用' },
  { variant: 'grid', label: '网格', hint: '技术感' },
  { variant: 'spotlight', label: '聚光', hint: '顶部打下来的光' },
  { variant: 'noise', label: '噪点', hint: '去塑料感' },
  { variant: 'scanlines', label: '扫描线', hint: '极淡的科技感' },
  { variant: 'corners', label: '双角光晕', hint: '右上 + 左下' },
] as const;

export default function MotionPage() {
  const [count, setCount] = useState(128);

  return (
    <div className="ss-gallery">
      {/* ═══════════ 氛围层 ═══════════ */}
      <Group title="氛围层 · 大面积的光" hint="六种氛围 —— 都是低频、克制的装饰">
        {ATMOSPHERES.map((item) => (
          <div key={item.variant} className="ss-lab-full">
            <div className="ss-lab-full-head">
              <span className="ss-lab-cell-label">{item.label}</span>
              <span className="ss-text-tertiary text-small">{item.hint}</span>
            </div>
            <div className="ss-lab-full-body">
              <Atmosphere variant={item.variant} className="ss-atmo-demo">
                <div className="ss-atmo-demo-content">
                  <div className="text-title font-semibold">{item.label}</div>
                  <div className="text-small ss-text-secondary">{item.hint}</div>
                </div>
              </Atmosphere>
            </div>
          </div>
        ))}
      </Group>

      {/* ═══════════ 指针跟随 ═══════════ */}
      <Group
        title="指针跟随光晕"
        hint="鼠标在区域内移动时，柔光跟着走 —— 直接写 CSS 变量，不触发重渲染"
      >
        <Cell label="指针光晕">
          <PointerGlow className="ss-atmo-demo ss-pointer-demo">
            <div className="ss-atmo-demo-content">
              <div className="text-title font-semibold">把鼠标移进来</div>
              <div className="text-small ss-text-secondary">光晕会跟着指针</div>
            </div>
          </PointerGlow>
        </Cell>
      </Group>

      {/* ═══════════ 悬停与按下 ═══════════ */}
      <Group title="悬停与按下" hint="卡片类组件的反馈动效">
        <Cell label="抬升">
          <div className="ss-hover-lift ss-motion-card">
            <div className="text-body font-medium">悬停抬升</div>
            <div className="text-small ss-text-secondary">上移 2px + 边框变主色</div>
          </div>
        </Cell>

        <Cell label="按下">
          <div className="ss-press-down ss-motion-card">
            <div className="text-body font-medium">按下压陷</div>
            <div className="text-small ss-text-secondary">缩小 + 阴影收拢</div>
          </div>
        </Cell>

        <Cell label="放大">
          <div className="ss-zoom-in ss-motion-card">
            <div className="ss-motion-block" />
            <div className="text-small ss-text-secondary">内容放大 1.04 倍</div>
          </div>
        </Cell>

        <Cell label="竖线指示">
          <div className="ss-motion-nav">
            {['总览', '子项目', '论文库', '演示文稿'].map((item, index) => (
              <div
                key={item}
                className="ss-side-indicator ss-motion-nav-item"
                data-active={index === 1 ? 'true' : 'false'}
              >
                {item}
              </div>
            ))}
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 状态动效 ═══════════ */}
      <Group title="状态动效" hint="呼吸 / 抖动 / 打字机 / 骨架微光">
        <Cell label="呼吸">
          <div className="flex items-center gap-3">
            <span className="ss-breathe ss-motion-dot" />
            <span className="text-small ss-text-secondary">在线状态点</span>
          </div>
        </Cell>

        <Cell label="抖动">
          <div className="ss-motion-card ss-shake">
            <div className="text-body">保存失败</div>
            <div className="text-small ss-text-secondary">横向抖动 380ms</div>
          </div>
        </Cell>

        <Cell label="打字机">
          <span className="ss-typing-cursor text-body">正在生成演示文稿</span>
        </Cell>

        <Cell label="骨架微光">
          <div className="ss-skeleton-shimmer ss-motion-skeleton">
            <div className="text-small ss-text-secondary">加载中</div>
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 数字滚动 ═══════════ */}
      <Group title="数字滚动" hint="数值变化时从旧值滚到新值，easeOutExpo 减速">
        <Cell label="计数器">
          <div className="flex flex-col gap-3">
            <div className="ss-motion-stat">
              <CountUp value={count} className="ss-motion-stat-value" />
              <span className="text-small ss-text-secondary">篇论文</span>
            </div>
            <Button variant="default" onClick={() => setCount((c) => c + 37)}>
              加 37
            </Button>
          </div>
        </Cell>
      </Group>

      <div className="ss-gallery-footer">
        <p>氛围层负责「氛围」，交互层负责「反馈」。两层分开，改一个不会影响另一个。</p>
      </div>
    </div>
  );
}
