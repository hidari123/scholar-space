'use client';

/* *
 * 原子层 · 状态与交互。
 *
 * 主流 UI 库的组件总览页不只展示「正常长什么样」，
 * 还会展示每个状态：hover / active / focus / disabled / loading / error。
 * 这一页把这些状态全摊开。
 */

import {
  Button,
  Checkbox,
  EmptyState,
  ErrorState,
  FilterChips,
  InlineError,
  Input,
  LoadingState,
  Radio,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Tabs,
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
 * 原子层 · 状态与交互。
 *
 * 主流 UI 库的组件总览页不只展示「正常长什么样」，
 * 还会展示每个状态：hover / active / focus / disabled / loading / error。
 * 这一页把这些状态全摊开。
 */

export default function StatesPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);
  const [toggle, setToggle] = useState(false);
  const [radio, setRadio] = useState('a');
  const [slider, setSlider] = useState(45);
  const [segment, setSegment] = useState('list');
  const [tab, setTab] = useState('one');

  return (
    <div className="ss-gallery">
      {/* ═══════════ 按钮状态 ═══════════ */}
      <Group
        title="按钮 · 全部状态"
        hint="默认 / 悬停 / 按下 / 聚焦 / 禁用 / 加载 —— 每个变体都要有"
      >
        <Cell label="主按钮">
          <div className="flex w-full flex-wrap items-center gap-2">
            <Button variant="primary">正常</Button>
            <Button variant="primary" className="ss-state-hover">
              悬停态
            </Button>
            <Button variant="primary" className="ss-state-active">
              按下态
            </Button>
            <Button variant="primary" className="ss-state-focus">
              聚焦态
            </Button>
            <Button variant="primary" disabled>
              禁用
            </Button>
            <Button variant="primary" loading>
              加载中
            </Button>
          </div>
        </Cell>

        <Cell label="次按钮">
          <div className="flex w-full flex-wrap items-center gap-2">
            <Button variant="default">正常</Button>
            <Button variant="default" className="ss-state-hover">
              悬停态
            </Button>
            <Button variant="default" className="ss-state-active">
              按下态
            </Button>
            <Button variant="default" className="ss-state-focus">
              聚焦态
            </Button>
            <Button variant="default" disabled>
              禁用
            </Button>
          </div>
        </Cell>

        <Cell label="危险按钮">
          <div className="flex w-full flex-wrap items-center gap-2">
            <Button variant="danger">正常</Button>
            <Button variant="danger" className="ss-state-hover">
              悬停态
            </Button>
            <Button variant="danger" className="ss-state-active">
              按下态
            </Button>
            <Button variant="danger" disabled>
              禁用
            </Button>
          </div>
        </Cell>

        <Cell label="文字按钮">
          <div className="flex w-full flex-wrap items-center gap-2">
            <Button variant="text">正常</Button>
            <Button variant="text" className="ss-state-hover">
              悬停态
            </Button>
            <Button variant="text" disabled>
              禁用
            </Button>
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 输入状态 ═══════════ */}
      <Group title="输入 · 全部状态" hint="空 / 已填 / 聚焦 / 禁用 / 错误">
        <Cell label="输入框">
          <div className="flex flex-col gap-2">
            <Input placeholder="空（占位符）" value="" onChange={() => undefined} />
            <Input
              placeholder="已填写"
              value="已填的内容"
              onChange={() => undefined}
              className="ss-state-filled"
            />
            <Input
              placeholder="聚焦态"
              value=""
              onChange={() => undefined}
              className="ss-state-focus"
            />
            <Input
              placeholder="禁用"
              value="禁用"
              onChange={() => undefined}
              disabled
              className="ss-state-disabled"
            />
            <Input
              placeholder="错误态"
              value={error}
              onChange={setError}
              className="ss-state-error"
            />
          </div>
        </Cell>

        <Cell label="下拉">
          <div className="flex flex-col gap-2">
            <Select
              value="a"
              onChange={() => undefined}
              options={[
                { value: 'a', label: '正常' },
                { value: 'b', label: '另一个' },
              ]}
            />
            <Select
              value="a"
              onChange={() => undefined}
              disabled
              options={[{ value: 'a', label: '禁用' }]}
            />
          </div>
        </Cell>

        <Cell label="复选/单选">
          <div className="flex flex-col gap-2">
            <Checkbox checked={checked} onChange={setChecked} label="未选中" />
            <Checkbox checked onChange={() => undefined} label="已选中" />
            <Checkbox checked disabled onChange={() => undefined} label="禁用" />
            <Radio
              value={radio}
              onChange={setRadio}
              options={[
                { value: 'a', label: '选项 A' },
                { value: 'b', label: '选项 B' },
              ]}
            />
          </div>
        </Cell>

        <Cell label="开关/滑块">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Switch checked={toggle} onChange={(v) => setToggle(v)} />
              <Switch checked={false} disabled onChange={() => undefined} />
            </div>
            <Slider value={slider} onChange={(v) => setSlider(v)} />
            <Slider value={60} onChange={() => undefined} />
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 导航状态 ═══════════ */}
      <Group title="导航 · 选中与禁用" hint="分段控件 / 标签页 / 筛选芯片">
        <Cell label="分段控件">
          <div className="flex flex-col gap-2">
            <SegmentedControl
              value={segment}
              onChange={setSegment}
              options={[
                { value: 'list', label: '列表' },
                { value: 'grid', label: '网格' },
              ]}
            />
            <SegmentedControl
              value="list"
              onChange={() => undefined}
              options={[{ value: 'list', label: '禁用' }]}
            />
          </div>
        </Cell>

        <Cell label="标签页">
          <div className="flex flex-col gap-2">
            <Tabs
              activeKey={tab}
              onChange={setTab}
              items={[
                { key: 'one', label: '第一个' },
                { key: 'two', label: '第二个' },
              ]}
            />
            <Tabs
              activeKey="one"
              onChange={() => undefined}
              items={[{ key: 'one', label: '禁用' }]}
            />
          </div>
        </Cell>

        <Cell label="筛选芯片">
          <div className="flex flex-col gap-2">
            <FilterChips
              chips={[
                { label: '进行中', field: 'status', value: 'open' },
                { label: '已完成', field: 'status', value: 'done' },
              ]}
            />
            <FilterChips chips={[{ label: '不可移除', field: 'status', value: 'x' }]} />
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 反馈状态 ═══════════ */}
      <Group title="反馈 · 加载与错误" hint="加载 / 错误 / 空数据">
        <Cell label="加载">
          <div className="flex flex-col gap-3">
            <Button variant="primary" loading onClick={() => setLoading(!loading)}>
              {loading ? '正在处理' : '点我模拟'}
            </Button>
            <LoadingState />
          </div>
        </Cell>

        <Cell label="错误">
          <div className="flex flex-col gap-3">
            <ErrorState error={new Error('网络异常')} onRetry={() => undefined} />
          </div>
        </Cell>

        <Cell label="空数据">
          {/**空数据也要有插画**——**之前没给 `illustration`，只有一行字**/}
          <EmptyState
            illustration="empty-list"
            title="还没有内容"
            description="创建第一条记录试试。"
            action={<Button variant="primary">新建</Button>}
          />
        </Cell>

        <Cell label="行内错误">
          <InlineError error={new Error('标题不能为空')} onRetry={() => undefined} />
        </Cell>
      </Group>

      <div className="ss-gallery-footer">
        <p>状态是最容易漏的 —— 每个组件的每个变体都要有 disabled / loading / error。</p>
      </div>
    </div>
  );
}
