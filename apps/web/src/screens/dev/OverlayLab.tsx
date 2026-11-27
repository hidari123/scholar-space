'use client';

/**
 * ⭐ **弹层实验室** —— V3 / V4 的可视化验证页。
 *
 * ⚠️ **⚠️ 为什么要有这个页面** ——
 *   ⚠️ **规范 §8 的设计（遮罩模糊、渐变顶条、弹簧缩放、拖拽把手、流光边框）**
 *   ⚠️ **⚠️ 光看代码看不出来，⚠️ **必须眼见为实**。
 *   ⚠️ **⚠️ 而且 6 个独立站都要用这些组件**，⚠️ **一个「总览页」最省事**。
 *
 * ⚠️ **⚠️ 这不是「示例页」** ——
 *   ⚠️ **它是「视觉回归测试页」**，⚠️ **每次改设计语言都该看一眼**。
 */

import {
  BorderBeamCard,
  BottomSheet,
  Button,
  type CommandItem,
  CommandPalette,
  Drawer,
  Modal,
  Space,
  ToastProvider,
  useToast,
} from '@scholarspace/ui';
import { useState } from 'react';

/** ⭐ **弹层实验室**。 */
export function OverlayLab() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const toast = useToast();

  // ⚠️ **命令列表** —— ⚠️ **故意包含「模糊匹配」的测试项**
  const commands: CommandItem[] = [
    {
      id: 'new',
      label: '新建演示文稿',
      group: '操作',
      shortcut: '⌘N',
      run: () => toast.show({ content: '新建演示文稿' }),
    },
    {
      id: 'search',
      label: '搜索论文',
      group: '操作',
      shortcut: '⌘K',
      run: () => toast.show({ content: '搜索论文' }),
    },
    {
      id: 'settings',
      label: '打开设置',
      group: '操作',
      run: () => toast.show({ content: '打开设置' }),
    },
    {
      id: 'docs',
      label: '查看文档',
      group: '导航',
      run: () => toast.show({ content: '查看文档' }),
    },
    {
      id: 'community',
      label: '进入社区',
      group: '导航',
      run: () => toast.show({ content: '进入社区' }),
    },
    {
      id: 'theme',
      label: '切换主题',
      group: '偏好',
      run: () => toast.show({ content: '切换主题' }),
    },
  ];

  return (
    <div className="p-8 flex flex-col gap-6 max-w-3xl">
      <header>
        <h1 className="text-heading font-bold ss-gradient-text">弹层实验室</h1>
        <p className="mt-2 text-body ss-text-secondary">
          V3 / V4 的可视化验证页 —— 遮罩模糊、渐变顶条、弹簧缩放、拖拽把手、进度条、
          模糊匹配高亮、边框流光。
        </p>
      </header>

      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-4">各弹层</h2>
        <Space wrap>
          <Button type="primary" onClick={() => setDrawerOpen(true)}>
            打开抽屉
          </Button>
          <Button onClick={() => setModalOpen(true)}>打开弹窗</Button>
          <Button onClick={() => setSheetOpen(true)}>打开底部弹层</Button>
          <Button onClick={() => setPaletteOpen(true)}>打开命令面板</Button>
          <Button
            onClick={() => toast.show({ content: '这是一条带进度条的提示', tone: 'success' })}
          >
            发一条 Toast
          </Button>
        </Space>
      </section>

      {/* ⚠️ **⭐ 边框流光** —— ⚠️ **自研**（⚠️ **AntD v6 才有 BorderBeam**） */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">边框流光</h2>
        <p className="text-small ss-text-tertiary mb-5">
          用 mask-composite 挖出边框环 + offset-path 让光点沿着边框跑。
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <BorderBeamCard
            variant="primary"
            containerClassName="px-6 py-4 rounded-[12px] ss-surface-elevated ss-border-subtle"
          >
            <div className="text-body font-semibold">主色流光</div>
            <div className="text-caption ss-text-tertiary mt-1">5 秒一圈</div>
          </BorderBeamCard>

          <BorderBeamCard
            variant="subtle"
            containerClassName="px-6 py-4 rounded-[12px] ss-surface-elevated ss-border-subtle"
          >
            <div className="text-body font-semibold">柔和流光</div>
            <div className="text-caption ss-text-tertiary mt-1">7 秒一圈</div>
          </BorderBeamCard>

          <BorderBeamCard
            variant="fast"
            containerClassName="px-6 py-4 rounded-[12px] ss-surface-elevated ss-border-subtle"
          >
            <div className="text-body font-semibold">快速流光</div>
            <div className="text-caption ss-text-tertiary mt-1">2.5 秒一圈</div>
          </BorderBeamCard>

          {/* ⚠️ **⭐ 错峰延迟** —— ⚠️ **多个流光要错开，⚠️ **不然会同相位** */}
          <BorderBeamCard
            variant="primary"
            delay={1.6}
            containerClassName="px-6 py-4 rounded-[12px] ss-surface-elevated ss-border-subtle"
          >
            <div className="text-body font-semibold">延迟 1.6s</div>
            <div className="text-caption ss-text-tertiary mt-1">错峰用</div>
          </BorderBeamCard>
        </div>
      </section>

      {/* ⚠️ **抽屉** */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="抽屉标题"
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDrawerOpen(false)}>取消</Button>
            <Button type="primary" onClick={() => setDrawerOpen(false)}>
              确定
            </Button>
          </div>
        }
      >
        <p className="text-body ss-text-secondary">
          抽屉内容 —— 遮罩是深紫黑 + 8px 模糊，面板有 2px 渐变左缘边，顶部有渐变细线， 内容延迟 80ms
          错峰淡入，关闭钮悬停旋转 90°。
        </p>
      </Drawer>

      {/* ⚠️ **弹窗** */}
      <Modal open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => setModalOpen(false)}>
        <p className="text-body ss-text-secondary">
          弹窗内容 —— 顶部 3px 渐变条，弹簧缩放 0.95→1，关闭钮悬停旋转 90°，主按钮带光晕。
        </p>
      </Modal>

      {/* ⚠️ **底部弹层** */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="底部弹层"
        height="md"
      >
        <p className="text-body ss-text-secondary">
          底部弹层 —— 顶部渐变把手（36×4px）、面板顶部 2px 渐变边、圆角 16px、
          遮罩模糊、下拉跟手、拖过 80px 关闭。
        </p>
      </BottomSheet>

      {/* ⚠️ **命令面板** */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commands} />
    </div>
  );
}

/** ⚠️ **带 ToastProvider 的包装** —— ⚠️ **给路由用**。 */
export function OverlayLabWithToasts() {
  return (
    <ToastProvider>
      <OverlayLab />
    </ToastProvider>
  );
}
