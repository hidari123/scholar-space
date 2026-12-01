'use client';

/* *
 * The component gallery.
 *
 * Every component in `@scholarspace/ui`, grouped by layer, so the whole
 * design system can be reviewed in one place.
 *
 * This page is a dev tool -- it lives under /dev, never in a real site.
 */

import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Callout,
  Card,
  Checkbox,
  Code,
  ConfirmDialog,
  Divider,
  EmptyState,
  EntityCard,
  ErrorState,
  FadeInContainer,
  FilterChips,
  FormField,
  IconButton,
  IconSearch,
  IconSettings,
  Input,
  Kbd,
  LoadingState,
  Modal,
  NumberInput,
  Progress,
  ProgressBanner,
  Radio,
  SearchInput,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  StatTile,
  Switch,
  Tabs,
  Tag,
  TagInput,
  TagList,
  Textarea,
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
 * The gallery page.
 *
 * @returns the page markup
 */
export default function GalleryPage() {
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState('a');
  const [toggle, setToggle] = useState(false);
  const [slider, setSlider] = useState(40);
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [tags, setTags] = useState<string[]>(['React', 'TypeScript']);
  const [segment, setSegment] = useState('list');
  const [tab, setTab] = useState('overview');

  return (
    <div className="ss-gallery">
      {/* ═══════════ L0 原子层 ═══════════ */}
      <Group
        title="L0 原子层"
        hint="Icon / Avatar / Badge / Tag / Kbd / Code / Spinner / Divider / Progress / Switch / Slider / Skeleton"
      >
        <Cell label="Icon">
          <IconSearch size={20} />
        </Cell>
        <Cell label="Avatar">
          <Avatar text="张三" />
        </Cell>
        <Cell label="AvatarGroup">
          <AvatarGroup people={[{ text: '张三' }, { text: '李四' }, { text: '王五' }]} />
        </Cell>
        <Cell label="Badge">
          <div className="flex items-center gap-3">
            <Badge content={5} />
            <Badge content={120} max={99} />
            <Badge status="success" text="正常" />
            <Badge status="error" text="失败" />
          </div>
        </Cell>
        <Cell label="Tag">
          <div className="flex items-center gap-2">
            <Tag>默认</Tag>
            <Tag color="primary">主色</Tag>
            <Tag color="success">成功</Tag>
            <Tag color="warning">警告</Tag>
          </div>
        </Cell>
        <Cell label="Kbd">
          <div className="flex items-center gap-2">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </div>
        </Cell>
        <Cell label="Code">
          <Code>npm run dev</Code>
        </Cell>
        <Cell label="Divider">
          <Divider />
        </Cell>
        <Cell label="Progress">
          <Progress percent={62} />
        </Cell>
        <Cell label="Switch">
          <Switch checked={toggle} onChange={(v) => setToggle(v)} />
        </Cell>
        <Cell label="Slider">
          <Slider value={slider} onChange={(v) => setSlider(v)} />
        </Cell>
        <Cell label="Skeleton">
          <Skeleton rows={2} />
        </Cell>
        <Cell label="IconButton">
          <IconButton icon={<IconSettings size={16} />} label="设置" />
        </Cell>
      </Group>

      {/* ═══════════ L1 控件层 ═══════════ */}
      <Group
        title="L1 控件层"
        hint="Button / Input / Textarea / NumberInput / Select / Checkbox / Radio / SegmentedControl / Tabs"
      >
        <Cell label="Button">
          <div className="flex items-center gap-2">
            <Button variant="primary">主按钮</Button>
            <Button variant="default">次按钮</Button>
            <Button variant="text">文字按钮</Button>
          </div>
        </Cell>
        <Cell label="Input">
          <Input placeholder="请输入" value={text} onChange={setText} />
        </Cell>
        <Cell label="Textarea">
          <Textarea placeholder="请输入" rows={3} />
        </Cell>
        <Cell label="NumberInput">
          <NumberInput value={3} onChange={() => undefined} />
        </Cell>
        <Cell label="Select">
          <Select
            value="a"
            onChange={() => undefined}
            options={[
              { value: 'a', label: '选项 A' },
              { value: 'b', label: '选项 B' },
            ]}
          />
        </Cell>
        <Cell label="Checkbox">
          <Checkbox checked={checked} onChange={setChecked} label="选中时主渐变底" />
        </Cell>
        <Cell label="Radio">
          <Radio
            value={radio}
            onChange={setRadio}
            options={[
              { value: 'a', label: '选项 X' },
              { value: 'b', label: '选项 Y' },
            ]}
          />
        </Cell>
        <Cell label="SegmentedControl">
          <SegmentedControl
            value={segment}
            onChange={setSegment}
            options={[
              { value: 'list', label: '列表' },
              { value: 'grid', label: '网格' },
            ]}
          />
        </Cell>
        <Cell label="Tabs">
          <Tabs
            activeKey={tab}
            onChange={setTab}
            items={[
              { key: 'overview', label: '概览' },
              { key: 'settings', label: '设置' },
            ]}
          />
        </Cell>
        <Cell label="SearchInput">
          <SearchInput placeholder="搜索" onSearch={() => undefined} />
        </Cell>
      </Group>

      {/* ═══════════ L1 输入层 ═══════════ */}
      <Group title="L1 输入层" hint="SearchBar / FilterChips / FilterBar / TagInput / FormField">
        <Cell label="SearchBar">
          <FormField label="关键词">
            <Input placeholder="输入后回车" />
          </FormField>
        </Cell>
        <Cell label="FilterChips">
          <FilterChips
            chips={[
              { label: '全部', field: 'status', value: 'all' },
              { label: '进行中', field: 'status', value: 'open' },
            ]}
          />
        </Cell>
        <Cell label="TagInput">
          <TagInput value={tags} onChange={setTags} />
        </Cell>
        <Cell label="FormField">
          <FormField label="论文标题" required hint="会显示在列表里">
            <Input placeholder="输入标题" />
          </FormField>
        </Cell>
      </Group>

      {/* ═══════════ L2 复合层 ═══════════ */}
      <Group title="L2 复合层" hint="Card / EmptyState / Modal / ConfirmDialog / ResultPage">
        <Cell label="Card">
          <Card title="卡片标题" extra={<span>操作</span>}>
            卡片内容。
          </Card>
        </Cell>
        {/**⭐ 卡片变体 —— 对齐 ProCard**/}
        <Cell label="Card 变体">
          <div className="grid grid-cols-2 gap-3">
            <Card variant="surface" title="surface">
              白底 + 淡边框（默认）。
            </Card>
            <Card variant="ghost" title="ghost">
              透明 —— 已经在卡片里时别再套一层。
            </Card>
            <Card variant="outline" title="outline">
              只有边框，没有底色。
            </Card>
            <Card variant="flat" title="flat">
              底色 + 无边框无阴影。
            </Card>
          </div>
        </Cell>
        <Cell label="EntityCard">
          <EntityCard
            title="基于多模态检索的学术问答系统"
            meta="张三、李四 · 2026"
            tags={['检索增强', '多模态']}
          />
        </Cell>
        <Cell label="EmptyState">
          {/**空数据也要有插画**——**之前没给 `illustration`，只有一行字**/}
          <EmptyState
            illustration="no-papers"
            title="还没有任何论文"
            description="把你的第一篇论文拖进来，或者从 DOI 导入。"
            action={
              <button type="button" className="ss-btn-primary">
                导入论文
              </button>
            }
          />
        </Cell>
        <Cell label="LoadingState">
          <LoadingState text="加载中" />
        </Cell>
        <Cell label="ErrorState">
          <ErrorState error={new Error('网络异常')} onRetry={() => undefined} />
        </Cell>
        <Cell label="Callout">
          <Callout tone="info" title="提示" description="这是一条说明。" />
        </Cell>
        <Cell label="Modal">
          <Button variant="default" onClick={() => setModal(true)}>
            打开弹窗
          </Button>
          <Modal open={modal} onCancel={() => setModal(false)} title="弹窗标题" footer={null}>
            弹窗内容。
          </Modal>
        </Cell>
        <Cell label="ConfirmDialog">
          <Button variant="default" onClick={() => setConfirm(true)}>
            打开确认框
          </Button>
          <ConfirmDialog
            open={confirm}
            title="确认删除？"
            description="这个操作不可撤销。"
            onCancel={() => setConfirm(false)}
            onConfirm={() => setConfirm(false)}
          />
        </Cell>
      </Group>

      {/* ═══════════ L2 展示层 ═══════════ */}
      <Group title="L2 展示层" hint="StatTile / TagList / TimelineList / DataTable">
        <Cell label="StatTile">
          <StatTile label="论文" value={128} />
        </Cell>
        <Cell label="TagList">
          <TagList items={['检索增强', '多模态', '工作流']} />
        </Cell>
        <Cell label="ProgressBanner">
          <ProgressBanner
            active
            title="正在生成演示文稿"
            description="预计还需要 20 秒"
            percent={62}
            onCancel={() => undefined}
          />
        </Cell>
        <Cell label="FadeInContainer">
          <FadeInContainer>
            <Card>淡入容器</Card>
          </FadeInContainer>
        </Cell>
      </Group>

      <div className="ss-gallery-footer">
        <p>这就是 @scholarspace/ui 的全部组件。有想改的地方直接说。</p>
      </div>
    </div>
  );
}
