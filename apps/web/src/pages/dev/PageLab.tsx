/**
 * ⭐ **页面骨架实验室** —— L4 页面骨架 7 个的可视化验证页。
 *
 * ⚠️ **不是示例页，⚠️ **是「视觉回归测试页」**（⚠️ **和 OverlayLab / ControlLab / CompositeLab 一个思路**）。
 */

import {
  AuthPage,
  Button,
  DashboardPage,
  DetailPage,
  EditorPage,
  FormPage,
  ListPage,
  PageTransition,
  SettingsPage,
} from '@scholarspace/ui';

/**
 * ⭐ **页面骨架实验室**。
 */
export function PageLab() {
  return (
    <div className="flex flex-col gap-10 p-8">
      <header>
        <h1 className="ss-gradient-text text-heading font-bold">页面骨架实验室</h1>
        <p className="ss-text-secondary mt-2 text-body">
          L4 页面骨架 7 个 + PageTransition —— 标题区、工具栏、统计磁贴、登录页氛围。
        </p>
      </header>

      {/* ⚠️ **① ListPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">ListPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          标题 + 描述 + 操作区 / 工具栏 / 内容区 / 分页。
        </p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <ListPage
            title="论文库"
            description="共 128 篇论文，最后同步于 3 分钟前。"
            actions={<Button type="primary">导入论文</Button>}
            toolbar={
              <>
                <Button>搜索</Button>
                <Button>筛选</Button>
              </>
            }
            pagination={<Button>上一页</Button>}
          >
            <p className="ss-text-secondary text-body">内容区</p>
          </ListPage>
        </div>
      </section>

      {/* ⚠️ **② DashboardPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">DashboardPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          统计磁贴 —— 顶部渐变条 + 渐变数字 + 涨跌色。
        </p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <DashboardPage
            title="工作台"
            description="本周概览。"
            stats={[
              { label: '论文总数', value: '128', trend: 12, trendLabel: '较上周' },
              { label: '待处理', value: '7', trend: -3 },
              { label: '引用数', value: '2.4', suffix: 'k' },
            ]}
          />
        </div>
      </section>

      {/* ⚠️ **③ DetailPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">DetailPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">面包屑 + 标题区 + 侧栏 + 主区。</p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <DetailPage
            title="Attention Is All You Need"
            breadcrumb={<span>论文库 / 注意力机制</span>}
            actions={<Button type="primary">引用</Button>}
            aside={<p className="ss-text-tertiary text-small">侧栏</p>}
          >
            <p className="ss-text-secondary text-body">主内容区</p>
          </DetailPage>
        </div>
      </section>

      {/* ⚠️ **④ FormPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">FormPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">窄栏表单 + 底部固定操作栏（毛玻璃）。</p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <FormPage
            title="新建项目"
            description="填一下基本信息。"
            footer={<Button type="primary">创建</Button>}
          >
            <p className="ss-text-secondary text-body">表单字段</p>
          </FormPage>
        </div>
      </section>

      {/* ⚠️ **⑤ SettingsPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">SettingsPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">左侧分组 + 右侧设置项。</p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <SettingsPage
            title="设置"
            sections={[
              { key: 'general', label: '通用' },
              { key: 'appearance', label: '外观' },
            ]}
            activeSection="general"
          >
            <p className="ss-text-secondary text-body">设置项</p>
          </SettingsPage>
        </div>
      </section>

      {/* ⚠️ **⑥ EditorPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">EditorPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">三栏 —— 左目录 / 中编辑区 / 右属性。</p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <EditorPage
            title="演示文稿.md"
            toolbar={<Button>保存</Button>}
            leftPanel={<p className="ss-text-tertiary text-small">目录</p>}
            rightPanel={<p className="ss-text-tertiary text-small">属性</p>}
          >
            <p className="ss-text-secondary text-body">编辑区</p>
          </EditorPage>
        </div>
      </section>

      {/* ⚠️ **⑦ AuthPage** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">AuthPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">背景双光晕 + 毛玻璃面板。</p>
        <div className="rounded-card border border-subtle overflow-hidden">
          <AuthPage>
            <div className="text-center">
              <h3 className="ss-auth-title">欢迎回来</h3>
              <p className="ss-auth-description">登录以继续你的研究。</p>
            </div>
          </AuthPage>
        </div>
      </section>

      {/* ⚠️ **⑧ PageTransition** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">PageTransition</h2>
        <p className="ss-text-tertiary mb-4 text-small">淡入 + 上移 8px（320ms）。</p>
        <div className="rounded-card border border-subtle bg-container p-6">
          <PageTransition>
            <p className="ss-text-secondary text-body">这一块是 PageTransition 包起来的。</p>
          </PageTransition>
        </div>
      </section>
    </div>
  );
}
