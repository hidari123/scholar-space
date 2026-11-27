'use client';

/**
 * ⭐ **移动端实验室** —— L6 移动端 13 个组件的可视化验证页。
 *
 * ⚠️ **不是示例页，⚠️ **是「视觉回归测试页」**（⚠️ **和 OverlayLab / ControlLab / CompositeLab / PageLab 一个思路**）。
 */

import {
  BottomNav,
  BottomSheet,
  Button,
  Card,
  FilterSheet,
  InfiniteScroll,
  MobileCarousel,
  PullToRefresh,
  ResponsiveDialog,
  SafeArea,
  StickyActionBar,
} from '@scholarspace/ui';
import { useState } from 'react';

/**
 * ⭐ **移动端实验室**。
 */
export function MobileLab() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [navKey, setNavKey] = useState('home');

  return (
    <div className="flex flex-col gap-10 p-8">
      <header>
        <h1 className="ss-gradient-text text-heading font-bold">移动端实验室</h1>
        <p className="ss-text-secondary mt-2 text-body">
          L6 移动端 13 个 —— 底部弹层把手、底部导航突出按钮、轮播指示点、渐变加载条。
        </p>
      </header>

      {/* ⚠️ **① BottomSheet** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">BottomSheet</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          顶部渐变把手 + 顶部 2px 渐变边 + 圆角 overlay + 遮罩模糊。
        </p>
        <Button type="primary" onClick={() => setSheetOpen(true)}>
          打开底部弹层
        </Button>
      </section>

      {/* ⚠️ **② BottomNav** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">BottomNav</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          中间突出按钮 = 主渐变 + 光晕；徽标 = 主渐变 + 脉冲。
        </p>
        <div className="rounded-card border border-subtle overflow-hidden">
          <BottomNav
            activeKey={navKey}
            onChange={setNavKey}
            items={[
              { key: 'home', label: '首页', icon: '⌂' },
              { key: 'library', label: '论文', icon: '📄' },
              { key: 'create', label: '新建', icon: '＋', prominent: true },
              { key: 'community', label: '社区', icon: '👥', badge: 3 },
              { key: 'me', label: '我的', icon: '👤' },
            ]}
          />
        </div>
        <p className="ss-text-tertiary mt-2 text-caption">当前：{navKey}</p>
      </section>

      {/* ⚠️ **③ Carousel** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">Carousel</h2>
        <p className="ss-text-tertiary mb-4 text-small">指示点激活时渐变 + 放大。</p>
        <div className="rounded-card border border-subtle overflow-hidden">
          <MobileCarousel gap={12} showIndicators>
            <div className="flex h-32 items-center justify-center bg-container text-body">
              第一张
            </div>
            <div className="flex h-32 items-center justify-center bg-container text-body">
              第二张
            </div>
            <div className="flex h-32 items-center justify-center bg-container text-body">
              第三张
            </div>
          </MobileCarousel>
        </div>
      </section>

      {/* ⚠️ **④ PullToRefresh / ⑤ InfiniteScroll** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">PullToRefresh / InfiniteScroll</h2>
        <p className="ss-text-tertiary mb-4 text-small">旋转渐变环 + 渐变加载条。</p>
        <div className="rounded-card border border-subtle">
          <PullToRefresh onRefresh={() => Promise.resolve()}>
            <div className="p-6">
              <p className="ss-text-secondary text-body">往下拉试试。</p>
            </div>
          </PullToRefresh>
        </div>
        <div className="rounded-card border border-subtle mt-3">
          <InfiniteScroll loading hasMore={false} onLoadMore={() => {}}>
            <div className="p-6">
              <p className="ss-text-secondary text-body">滚动到底看加载指示。</p>
            </div>
          </InfiniteScroll>
        </div>
      </section>

      {/* ⚠️ **⑥ StickyActionBar** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">StickyActionBar</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          玻璃底 + 顶部渐变分隔线（⚠️ **只在移动端宽度下出现**）。
        </p>
        <div className="rounded-card border border-subtle">
          <p className="ss-text-secondary p-6 text-body">
            把窗口缩窄到 767px 以下，这个栏就会出现。
          </p>
          <StickyActionBar left={<span className="ss-text-tertiary text-small">已选 3 项</span>}>
            <Button type="primary">确定</Button>
          </StickyActionBar>
        </div>
      </section>

      {/* ⚠️ **⑦ SafeArea** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">SafeArea</h2>
        <p className="ss-text-tertiary mb-4 text-small">四边安全区内缩。</p>
        <div className="rounded-card border border-subtle">
          <SafeArea edges={['top', 'bottom', 'left', 'right']}>
            <p className="ss-text-secondary p-6 text-body">安全区容器</p>
          </SafeArea>
        </div>
      </section>

      {/* ⚠️ **⑧ ResponsiveDialog / ⑨ FilterSheet** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">ResponsiveDialog / FilterSheet</h2>
        <p className="ss-text-tertiary mb-4 text-small">桌面居中 / 移动贴底。</p>
        <div className="flex gap-3">
          <Button onClick={() => setDialogOpen(true)}>响应式对话框</Button>
          <Button onClick={() => setFilterOpen(true)}>筛选抽屉</Button>
        </div>
      </section>

      {/* ⚠️ **弹层挂载点** */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="底部弹层"
        height="md"
        footer={
          <div className="flex gap-2">
            <Button onClick={() => setSheetOpen(false)}>取消</Button>
            <Button type="primary" onClick={() => setSheetOpen(false)}>
              确定
            </Button>
          </div>
        }
      >
        <p className="ss-text-secondary text-body">弹层内容。</p>
      </BottomSheet>

      <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} onApply={() => {}}>
        <Card>
          <p className="ss-text-secondary text-body">筛选条件</p>
        </Card>
      </FilterSheet>

      <ResponsiveDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="响应式对话框"
        footer={
          <Button type="primary" onClick={() => setDialogOpen(false)}>
            知道了
          </Button>
        }
      >
        <p className="ss-text-secondary text-body">桌面端居中，移动端贴底。</p>
      </ResponsiveDialog>
    </div>
  );
}
