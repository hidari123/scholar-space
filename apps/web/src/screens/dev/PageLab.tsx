/**
 **页面骨架实验室**—— L4 页面骨架 7 个的可视化验证页。
 *
 **不是示例页，是「视觉回归测试页」**（**和 OverlayLab / ControlLab / CompositeLab 一个思路**）。
 *
 **为什么骨架外面套了「氛围壳」**——
 **用户反馈：「页面级组合太呆板空洞，AuthPage 的还可以」**。
 **根因**：
 **① 骨架外面又包了一层卡片**——**「卡片里的卡片」**，**看着就别扭**；
 **② 骨架里全是「内容区」「侧栏」这种占位字**——**当然空**；
 **③ 没有背景**——**`AuthPage` 好看是因为它有两团光晕**。
 **解法**：
 **① 骨架直接铺在「氛围壳」上**（**不再套卡片**）；
 **② 每个骨架填真实内容**（**表格有行、正文有段落**）；
 **③ 壳自带光晕背景**。
 */

import {
  AuthPage,
  Button,
  DashboardPage,
  DetailPage,
  EditorPage,
  FormPage,
  Input,
  ListPage,
  PageContainer,
  PageTransition,
  SettingsPage,
  Switch,
  Tag,
} from '@scholarspace/ui';

/* *
 * **氛围壳**——**给骨架一个「有氛围的背景」**。
 *
 * @param props 组件属性
 * @returns 外壳标记
 */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ss-page-shell">
      <div className="ss-page-shell-content">{children}</div>
    </div>
  );
}

/**
 **页面骨架实验室**。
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

      {/* ⚠️ **⭐ PageContainer** —— ⚠️ **唯一的页面内容容器** */}
      <section>
        <h2 className="text-title mb-1 font-semibold">PageContainer</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          透明容器 + ghost 页头 + 渐隐工具栏 —— 参考 Ant Design Pro。宽度可配：
          <code className="ss-text-secondary">px / rem / % / vw</code> 都能传，不传默认最大宽度。
        </p>
        <Shell>
          <PageContainer
            title="论文库"
            description="共 128 篇论文，最后同步于 3 分钟前。"
            actions={<Button type="primary">导入论文</Button>}
            toolbar={
              <>
                <Button>搜索</Button>
                <Button>筛选</Button>
                <Button>视图</Button>
              </>
            }
          >
            <div className="ss-page-surface ss-page-surface-bordered overflow-hidden">
              {[
                ['基于多模态检索的学术问答系统', '张三、李四 · 2026 · 12 引用'],
                ['Attention Is All You Need', 'Vaswani 等 · 2017 · 128 引用'],
                ['检索增强生成的可靠性评估', '王五 · 2025 · 8 引用'],
              ].map(([title, meta]) => (
                <div key={title} className="ss-page-row">
                  <div className="min-w-0">
                    <div className="truncate text-body font-medium">{title}</div>
                    <div className="text-small ss-text-tertiary">{meta}</div>
                  </div>
                  <Tag>已读</Tag>
                </div>
              ))}
            </div>
          </PageContainer>
        </Shell>
      </section>

      {/* ⚠️ **⭐ 宽度可配** —— ⚠️ **所有页面骨架的 `contentWidth`**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">宽度可配</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          <code className="ss-text-secondary">contentWidth</code> 支持预设、
          <code className="ss-text-secondary">px / rem / % / vw</code>；不传默认最大宽度。
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          {(
            [
              ['fluid（默认）', undefined],
              ['fixed · 1152px', 'fixed'],
              ['narrow · 760px', 'narrow'],
              ['900px', '900px'],
              ['70%', '70%'],
              ['45vw', '45vw'],
            ] as const
          ).map(([label, width]) => (
            <div key={label} className="ss-page-surface ss-page-surface-bordered p-4">
              <div className="mb-2 text-small ss-text-tertiary">{label}</div>
              <PageContainer
                title="内容"
                contentWidth={width as never}
                className="ss-page-container--demo"
              >
                <div className="ss-page-surface ss-page-surface-bordered h-16" />
              </PageContainer>
            </div>
          ))}
        </div>
      </section>

      {/**① ListPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">ListPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          标题 + 描述 + 操作区 / 工具栏 / 内容区 / 分页。
        </p>
        <Shell>
          <ListPage
            title="论文库"
            description="共 128 篇论文，最后同步于 3 分钟前。"
            actions={<Button type="primary">导入论文</Button>}
            toolbar={
              <>
                <Button>搜索</Button>
                <Button>筛选</Button>
                <Button>视图</Button>
              </>
            }
            pagination={<Button>上一页</Button>}
          >
            {/**真实内容**——**不要写「内容区」三个字**/}
            <div className="ss-page-surface ss-page-surface-bordered overflow-hidden">
              {[
                ['基于多模态检索的学术问答系统', '张三、李四 · 2026 · 12 引用'],
                ['Attention Is All You Need', 'Vaswani 等 · 2017 · 128 引用'],
                ['检索增强生成的可靠性评估', '王五 · 2025 · 8 引用'],
                ['面向科研写作的图谱构建', '赵六 · 2025 · 5 引用'],
                ['长文档的层次化摘要', '孙七 · 2024 · 23 引用'],
              ].map(([title, meta], index) => (
                <div key={title} className="ss-page-row">
                  <div className="min-w-0">
                    <div className="truncate text-body font-medium">{title}</div>
                    <div className="text-small ss-text-tertiary">{meta}</div>
                  </div>
                  <Tag>{index < 2 ? '已读' : '未读'}</Tag>
                </div>
              ))}
            </div>
          </ListPage>
        </Shell>
      </section>

      {/**② DashboardPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">DashboardPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">
          统计磁贴 —— 顶部渐变条 + 渐变数字 + 涨跌色。
        </p>
        <Shell>
          <DashboardPage
            title="工作台"
            description="本周概览。"
            stats={[
              { label: '论文总数', value: '128', trend: 12, trendLabel: '较上周' },
              { label: '待处理', value: '7', trend: -3 },
              { label: '引用数', value: '2.4', suffix: 'k' },
            ]}
            charts={
              <>
                {/**真实图表位**——**用渐变柱状图占位，比空白强**/}
                <div className="ss-page-surface ss-page-surface-bordered p-5">
                  <div className="text-body mb-4 font-medium">本周活跃度</div>
                  <div className="flex h-28 items-end gap-2">
                    {(
                      [
                        ['一', 38],
                        ['二', 62],
                        ['三', 45],
                        ['四', 78],
                        ['五', 54],
                        ['六', 88],
                        ['日', 40],
                      ] as [string, number][]
                    ).map(([day, h], i) => (
                      <div
                        key={day}
                        className="flex-1 rounded-t"
                        style={{
                          height: `${h}%`,
                          backgroundImage: 'var(--gradient-primary)',
                          opacity: 0.45 + i * 0.07,
                        }}
                      />
                    ))}
                  </div>
                  <div className="text-small ss-text-tertiary mt-2 flex justify-between">
                    {['一', '二', '三', '四', '五', '六', '日'].map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>
                </div>
                <div className="ss-page-surface ss-page-surface-bordered p-5">
                  <div className="text-body mb-3 font-medium">最近活动</div>
                  <div className="ss-page-list">
                    {['导入了 3 篇论文', '生成了 1 份演示文稿', '修改了项目设置'].map((t) => (
                      <div key={t} className="ss-page-list-item text-small ss-text-secondary">
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            }
          />
        </Shell>
      </section>

      {/**③ DetailPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">DetailPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">面包屑 + 标题区 + 侧栏 + 主区。</p>
        <Shell>
          <DetailPage
            title="Attention Is All You Need"
            description="Transformer 架构 —— 2017 · NeurIPS · 被引 128 次"
            breadcrumb={<span>论文库 / 注意力机制</span>}
            actions={<Button type="primary">引用</Button>}
            aside={
              <div className="ss-page-surface ss-page-surface-bordered p-4">
                <div className="text-body mb-3 font-medium">目录</div>
                {['摘要', '引言', '模型结构', '实验结果', '结论'].map((t, i) => (
                  <div
                    key={t}
                    className="ss-page-toc-item"
                    data-active={i === 0 ? 'true' : 'false'}
                  >
                    {t}
                  </div>
                ))}
              </div>
            }
          >
            {/**真实正文**/}
            <div className="flex flex-col gap-4">
              <div className="text-body ss-text-secondary">
                摘要 —— 本文提出 Transformer 架构，完全基于注意力机制，
                摒弃了循环结构与卷积结构，在机器翻译任务上取得了更高的质量，
                并且显著地提升了并行化程度。
              </div>
              <div className="text-body ss-text-secondary">
                1 引言 —— 循环神经网络按时间步顺序计算，
                限制了长距离依赖关系的建模能力，并使并行化变得困难。
                本工作提出一种不依赖顺序性的网络结构。
              </div>
              <div className="text-body ss-text-secondary">
                2 模型结构 —— 我们的模型包含编码器和解码器各 6 层，
                全部由多头自注意力机制和逐位置前馈网络构成。
              </div>
            </div>
          </DetailPage>
        </Shell>
      </section>

      {/**④ FormPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">FormPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">窄栏表单 + 底部固定操作栏（毛玻璃）。</p>
        <Shell>
          <FormPage
            title="新建项目"
            description="填一下基本信息。"
            footer={<Button type="primary">创建</Button>}
          >
            {/**真实字段**——**按「分组」组织，用 `.ss-page-form-group`**/}
            <div className="ss-page-form-group">
              <div className="ss-page-form-group-title">基本信息</div>
              <div className="ss-page-form-group-desc">这些信息会显示在项目列表和分享链接里。</div>
              {(
                [
                  ['项目名称', '例如：多模态检索实验', true],
                  ['简介', '一句话说清楚这个项目要做什么', false],
                ] as [string, string, boolean][]
              ).map(([label, hint, required]) => (
                <div key={label}>
                  <div className="text-body mb-1.5 font-medium">
                    {label}
                    {required ? <span className="text-error"> *</span> : null}
                  </div>
                  <Input placeholder={hint} />
                </div>
              ))}
            </div>

            <div className="ss-page-form-group">
              <div className="ss-page-form-group-title">归属与可见性</div>
              <div className="ss-page-form-group-desc">决定谁能看到这个项目。</div>
              <div>
                <div className="text-body mb-1.5 font-medium">所属子项目</div>
                <Input placeholder="选择要归属的子项目" />
              </div>
            </div>
          </FormPage>
        </Shell>
      </section>

      {/**⑤ SettingsPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">SettingsPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">左侧分组 + 右侧设置项。</p>
        <Shell>
          <SettingsPage
            title="设置"
            sections={[
              { key: 'general', label: '通用' },
              { key: 'appearance', label: '外观' },
            ]}
            activeSection="general"
          >
            {/**真实设置项**/}
            <div className="ss-page-surface ss-page-surface-bordered">
              {(
                [
                  ['自动保存', '每次修改后自动保存草稿', true],
                  ['协作提醒', '有人评论时通知我', true],
                  ['匿名模式', '不记录我的浏览历史', false],
                ] as [string, string, boolean][]
              ).map(([label, desc, on]) => (
                <div key={label} className="ss-page-setting">
                  <div>
                    <div className="text-body font-medium">{label}</div>
                    <div className="text-small ss-text-tertiary">{desc}</div>
                  </div>
                  <Switch checked={on} onChange={() => undefined} />
                </div>
              ))}
            </div>
          </SettingsPage>
        </Shell>
      </section>

      {/**⑥ EditorPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">EditorPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">三栏 —— 左目录 / 中编辑区 / 右属性。</p>
        <Shell>
          <EditorPage
            title="演示文稿.md"
            toolbar={<Button>保存</Button>}
            leftPanel={
              <div>
                <div className="text-body mb-3 font-medium">目录</div>
                {['封面', '背景', '方法', '实验', '结论'].map((t, i) => (
                  <div
                    key={t}
                    className="ss-page-toc-item"
                    data-active={i === 2 ? 'true' : 'false'}
                  >
                    {t}
                  </div>
                ))}
              </div>
            }
            rightPanel={
              <div>
                <div className="text-body mb-3 font-medium">属性</div>
                {['字号', '颜色', '对齐', '间距'].map((t) => (
                  <div key={t} className="ss-page-list-item text-small ss-text-tertiary">
                    {t}
                  </div>
                ))}
              </div>
            }
          >
            {/**真实编辑区**/}
            <div className="flex flex-col gap-3">
              <div className="text-heading font-bold">方法</div>
              <div className="text-body ss-text-secondary">
                我们构建了一个多模态检索系统，将视觉编码器与文本编码器对齐到同一语义空间。
              </div>
              <div className="text-body ss-text-secondary">
                在 ScholarSpace 基准上，该系统的召回率比基线提升 18.4%，
                且在长文档场景下仍保持稳定表现。
              </div>
              <div className="h-px w-full bg-[var(--color-border-subtle)]" />
              <div className="text-body ss-text-secondary">
                消融实验表明，跨模态对齐损失是性能提升的主要来源。
              </div>
            </div>
          </EditorPage>
        </Shell>
      </section>

      {/**⑦ AuthPage**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">AuthPage</h2>
        <p className="ss-text-tertiary mb-4 text-small">背景双光晕 + 毛玻璃面板。</p>
        <div className="rounded-card border border-border-subtle overflow-hidden">
          <AuthPage>
            <div className="text-center">
              <h3 className="ss-auth-title">欢迎回来</h3>
              <p className="ss-auth-description">登录以继续你的研究。</p>
            </div>
          </AuthPage>
        </div>
      </section>

      {/**⑧ PageTransition**/}
      <section>
        <h2 className="text-title mb-1 font-semibold">PageTransition</h2>
        <p className="ss-text-tertiary mb-4 text-small">淡入 + 上移 8px（320ms）。</p>
        <Shell>
          <PageTransition>
            <p className="ss-text-secondary text-body">这一块是 PageTransition 包起来的。</p>
          </PageTransition>
        </Shell>
      </section>
    </div>
  );
}
