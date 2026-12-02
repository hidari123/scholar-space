'use client';

/* *
 * 布局层与导航层—— 剩下的组件全摊开。
 */

import {
  AsyncBoundary,
  AtomicPopover,
  AtomicTooltip,
  Button,
  CommandPalette,
  DocumentFlow,
  EntityList,
  FilterBar,
  FilterChips,
  IconBell,
  IconButton,
  IconFile,
  IconHelp,
  IconRefresh,
  IconSearch,
  IconSettings,
  InlineError,
  PageFrame,
  SearchBar,
  Section,
  type SiteConfig,
  SiteFooter,
  SiteHeader,
  SiteSidebar,
  SiteSwitcher,
  Spinner,
  SplitLayout,
  TagList,
} from '@scholarspace/ui';
import { useState } from 'react';

/* *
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

/* *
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

/* *
 * 布局与导航层。
 *
 * **为什么单独一页**——
 *   总览页（/dev/gallery）和原子页（/dev/atoms）之外，
 * **布局层和导航层还没有被完整展示过**。
 *
 *   这一页把剩下的组件全部摊开。
 */

/* *
 * 演示用的站点配置。
 *
 * **站点层是「配置驱动」的**—— 传一份配置就得到标准布局，
 * 各站不用自己拼头部/侧栏/页脚。
 */
const DEMO_SITE: SiteConfig = {
  id: 'main',
  brandName: 'ScholarSpace',
  brandTagline: '科研工作台',
  headerNav: [
    { key: 'workspace', label: '工作台', href: '/' },
    { key: 'apps', label: '应用', href: '/apps' },
  ],
  sidebar: [
    {
      title: '工作台',
      items: [
        { key: 'overview', label: '总览', href: '/' },
        { key: 'projects', label: '子项目', href: '/projects' },
      ],
    },
    {
      title: '资源',
      items: [
        { key: 'papers', label: '论文库', href: '/papers' },
        { key: 'slides', label: '演示文稿', href: '/slides' },
      ],
    },
  ],
  footer: {
    copyright: '© 2026 ScholarSpace',
  },
};

const PALETTE_ITEMS = [
  { key: 'aurora', label: '极光', hint: '蓝紫渐变' },
  { key: 'sky', label: '空青', hint: '清爽蓝' },
  { key: 'sakura', label: '樱粉', hint: '柔和粉' },
  { key: 'amber', label: '琥珀', hint: '暖橙' },
  { key: 'teal', label: '湖青', hint: '青绿' },
  { key: 'slate', label: '黛蓝', hint: '高级灰蓝' },
];

/* *
 * 布局与导航页。
 *
 * @returns the page markup
 */
export default function LayoutPage() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [popover, setPopover] = useState(false);
  const [selected] = useState('overview');
  //  ** 搜索框的值 ** —— ** 受控组件的值必须由 state 撑着 **。
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="ss-gallery">
      {/* ═══════════ 原子：图标 / 加载 / 浮层 ═══════════ */}
      <Group title="原子 · 图标与加载" hint="图标收的是节点不是名字；加载有 3 种尺寸">
        <Cell label="图标">
          <div className="flex items-center gap-3">
            <IconSearch size={18} />
            <IconSettings size={18} />
            <IconBell size={18} />
            <IconFile size={18} />
            <IconHelp size={18} />
          </div>
        </Cell>

        <Cell label="旋转图标">
          <IconRefresh size={18} />
        </Cell>

        <Cell label="加载">
          <div className="flex items-center gap-3">
            <Spinner size={14} />
            <Spinner size={20} />
            <Spinner size={28} />
          </div>
        </Cell>

        <Cell label="带标签的加载">
          <Spinner size={20} label="加载中" />
        </Cell>

        <Cell label="文字提示">
          <AtomicTooltip title="这是一个提示">
            <button type="button" className="ss-btn-secondary">
              悬停看提示
            </button>
          </AtomicTooltip>
        </Cell>

        <Cell label="气泡卡片">
          <AtomicPopover
            open={popover}
            onOpenChange={setPopover}
            content={<div className="w-56 text-body">这里是气泡卡片的内容。</div>}
          >
            <button type="button" className="ss-btn-secondary">
              点我
            </button>
          </AtomicPopover>
        </Cell>
      </Group>

      {/* ═══════════ 输入层剩余 ═══════════ */}
      <Group title="输入层 · 组合输入" hint="搜索栏 / 筛选栏 / 筛选下拉">
        <Cell label="搜索栏">
          <SearchBar
            /**
             *  受控 —— 值要由 state 撑着。
             *
             *  之前写的是 `value=""`（写死的常量），
             *  结果打字打不进去。
             */
            value={searchValue}
            onChange={setSearchValue}
            placeholder="搜索论文、作者、项目"
            onSearch={() => undefined}
            width={280}
          />
        </Cell>

        <Cell label="筛选栏">
          <FilterBar
            chips={[
              { label: '状态：进行中', field: 'status', value: 'open' },
              { label: '年份：2026', field: 'year', value: '2026' },
            ]}
            onRemoveChip={() => undefined}
            onReset={() => undefined}
          >
            <FilterChips chips={[{ label: '全部', field: 'status', value: 'all' }]} />
          </FilterBar>
        </Cell>
      </Group>

      {/* ═══════════ 展示层剩余 ═══════════ */}
      <Group title="展示层 · 列表与时间线" hint="EntityList / TimelineList / TagList">
        <Cell label="实体列表">
          <EntityList
            items={[
              { title: '基于多模态检索的学术问答系统', meta: '张三 · 2026' },
              { title: '科研工作流的增量式编排方法', meta: '李四 · 2025' },
            ]}
          />
        </Cell>

        <Cell label="时间线">
          <ul className="ss-timeline">
            {[
              { title: '创建项目', time: '2 分钟前' },
              { title: '导入 12 篇论文', time: '1 小时前' },
              { title: '生成演示文稿', time: '昨天' },
            ].map((item) => (
              <li key={item.title} className="ss-timeline-item">
                <span className="ss-timeline-dot" />
                <div className="flex flex-col">
                  <span className="text-body">{item.title}</span>
                  <span className="ss-text-tertiary text-small">{item.time}</span>
                </div>
              </li>
            ))}
          </ul>
        </Cell>

        <Cell label="标签列表">
          <TagList items={['检索增强', '多模态', '工作流', '向量检索', '溯源']} max={3} />
        </Cell>
      </Group>

      {/* ═══════════ 布局层 ═══════════ */}
      <Group
        title="布局层 · 页面骨架"
        hint="PageFrame / Section / SplitLayout / DocumentFlow / WorkspaceLayout"
      >
        <Cell label="页面框架">
          <PageFrame
            title="页面标题"
            description="这一行的说明文字"
            actions={<Button variant="primary">主要操作</Button>}
            toolbar={<div className="ss-inline-gap">工具栏内容</div>}
          >
            <div className="ss-text-tertiary text-small">页面主体</div>
          </PageFrame>
        </Cell>

        <Cell label="区块">
          <Section title="区块标题" description="区块说明" bordered>
            <div className="ss-text-tertiary text-small">区块内容</div>
          </Section>
        </Cell>

        <Cell label="左右分栏">
          <SplitLayout
            aside={<div className="ss-text-tertiary text-small">侧栏</div>}
            asideWidth={140}
          >
            <div className="ss-text-tertiary text-small">主内容</div>
          </SplitLayout>
        </Cell>

        <Cell label="文档流">
          <DocumentFlow maxWidth={420}>
            <div className="ss-text-tertiary text-small">文档流有最大宽度，正文读起来更舒服。</div>
          </DocumentFlow>
        </Cell>
      </Group>

      {/* ═══════════ 导航层 ═══════════ */}
      <Group title="导航层 · 站点头/侧/脚" hint="整站外壳 —— 6 个站必须完全一致">
        <Cell label="站点头">
          <div className="ss-demo-frame">
            <SiteHeader
              config={DEMO_SITE}
              actions={
                <div className="flex items-center gap-1">
                  <IconButton icon={<IconSearch size={16} />} label="搜索" />
                </div>
              }
              user={<span className="text-body">研究员</span>}
            />
          </div>
        </Cell>

        <Cell label="站点侧栏">
          <div className="ss-demo-frame ss-demo-frame-tall">
            <SiteSidebar config={DEMO_SITE} activeKey={selected} />
          </div>
        </Cell>

        <Cell label="站点脚">
          <div className="ss-demo-frame">
            <SiteFooter config={DEMO_SITE} />
          </div>
        </Cell>

        <Cell label="配色切换">
          <div className="flex flex-col gap-2">
            <button type="button" className="ss-btn-secondary">
              配色切换
            </button>
            <button type="button" className="ss-btn-secondary" onClick={() => setPaletteOpen(true)}>
              打开命令面板
            </button>
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 状态层剩余 ═══════════ */}
      <Group title="状态层 · 异步与行内错误" hint="AsyncBoundary / InlineError">
        <Cell label="行内错误">
          <InlineError error={new Error('字段格式不对')} onRetry={() => undefined} />
        </Cell>

        <Cell label="异步边界">
          <AsyncBoundary loading={false} error={null} empty={false} onRetry={() => undefined}>
            <div className="ss-text-tertiary text-small">有数据时的内容</div>
          </AsyncBoundary>
        </Cell>
      </Group>

      <SiteSwitcher currentId="main" onSwitch={() => undefined} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={PALETTE_ITEMS.map((item) => ({
          id: item.key,
          label: item.label,
          group: '配色方案',
          run: () => undefined,
        }))}
      />

      <div className="ss-gallery-footer">
        <p>这是布局层和导航层的全部。三个页面合起来就是 98 个组件的全貌。</p>
      </div>
    </div>
  );
}
