'use client';

/**
 * ⭐ **控件实验室** —— L2 控件 18 个的可视化验证页。
 *
 * ⚠️ **⚠️ 为什么要有这个页面** ——
 *   ⚠️ **规范 §5.2 给每个控件指定了「关键设计」**，
 *   ⚠️ **⚠️ 光看代码看不出来，⚠️ **必须眼见为实**。
 *   ⚠️ **而且 6 个独立站都要用这些控件**，⚠️ **一个「总览页」最省事**。
 *
 * ⚠️ **⚠️ 这不是「示例页」** ——
 *   ⚠️ **它是「视觉回归测试页」**，⚠️ **每次改设计语言都该看一眼**。
 */

import {
  Button,
  ButtonGroup,
  Checkbox,
  ControlGroup,
  DropdownMenu,
  Input,
  NumberInput,
  Radio,
  SearchInput,
  SegmentedControl,
  Select,
  Space,
  SwatchPicker,
  Tabs,
  Textarea,
} from '@scholarspace/ui';
import { useState } from 'react';

/** ⭐ **控件实验室**。 */
export function ControlLab() {
  const [input, setInput] = useState('');
  const [textarea, setTextarea] = useState('');
  const [number, setNumber] = useState<number | undefined>(3);
  const [select, setSelect] = useState<string | undefined>('a');
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState('x');
  const [segmented, setSegmented] = useState('1');
  const [tab, setTab] = useState('t1');
  const [color, setColor] = useState('#6A57E0');

  return (
    <div className="p-8 flex flex-col gap-6 max-w-3xl">
      <header>
        <h1 className="text-heading font-bold ss-gradient-text">控件实验室</h1>
        <p className="mt-2 text-body ss-text-secondary">
          L2 控件 18 个 —— 渐变主按钮、聚焦光晕、玻璃下拉、自绘对勾、滑动下划线。
        </p>
      </header>

      {/* ⚠️ **① Button** */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">Button</h2>
        <p className="text-small ss-text-tertiary mb-4">
          主按钮 = 渐变底 + 光晕 + 悬停渐变流动 + 顶部内高光。
        </p>
        <Space wrap>
          <Button type="primary">主按钮</Button>
          <Button>次按钮</Button>
          <Button type="text">文字按钮</Button>
          <Button type="primary" danger>
            危险按钮
          </Button>
          <Button type="primary" disabled>
            禁用
          </Button>
          <Button type="primary" loading>
            加载中
          </Button>
        </Space>
        <div className="mt-4">
          <ButtonGroup>
            <Button>左</Button>
            <Button>中</Button>
            <Button>右</Button>
          </ButtonGroup>
        </div>
      </section>

      {/* ⚠️ **② Input 系列** */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">Input / Textarea / NumberInput</h2>
        <p className="text-small ss-text-tertiary mb-4">深底 + 聚焦主色边框 + 聚焦光晕。</p>
        <div className="flex flex-col gap-3">
          <Input value={input} onChange={setInput} placeholder="聚焦看看光晕" />
          <Input placeholder="带前缀" prefix={<span className="text-caption">@</span>} />
          <Input placeholder="普通输入框" />
          <Textarea value={textarea} onChange={setTextarea} placeholder="多行输入" rows={3} />
          <NumberInput value={number} onChange={setNumber} min={0} max={10} />
          <SearchInput value={input} onChange={setInput} />
        </div>
      </section>

      {/* ⚠️ **③ Select / Checkbox / Radio** */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">Select / Checkbox / Radio</h2>
        <p className="text-small ss-text-tertiary mb-4">
          下拉面板玻璃模糊；Checkbox 自绘对勾 + 描边动画。
        </p>
        <div className="flex flex-col gap-3">
          <Select
            value={select}
            onChange={setSelect}
            options={[
              { value: 'a', label: '选项 A' },
              { value: 'b', label: '选项 B' },
              { value: 'c', label: '选项 C' },
            ]}
            placeholder="选一个"
          />
          <Checkbox checked={checked} onChange={setChecked} label="选中时主渐变底 + 对勾" />
          <Radio
            value={radio}
            onChange={setRadio}
            options={[
              { value: 'x', label: '选项 X' },
              { value: 'y', label: '选项 Y' },
            ]}
          />
          <ControlGroup label="带标签的一组">
            <Input placeholder="组内控件" />
          </ControlGroup>
        </div>
      </section>

      {/* ⚠️ **④ Segmented / Tabs** */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">SegmentedControl / Tabs</h2>
        <p className="text-small ss-text-tertiary mb-4">
          分段器深底 + 选中项光晕；Tabs 滑动渐变下划线。
        </p>
        <div className="flex flex-col gap-4">
          <SegmentedControl
            value={segmented}
            onChange={setSegmented}
            options={[
              { value: '1', label: '列表' },
              { value: '2', label: '网格' },
              { value: '3', label: '看板' },
            ]}
          />
          <Tabs
            activeKey={tab}
            onChange={setTab}
            items={[
              { key: 't1', label: '概览' },
              { key: 't2', label: '设置' },
              { key: 't3', label: '成员' },
            ]}
          />
        </div>
      </section>

      {/* ⚠️ **⑤ Dropdown / Swatch** */}
      <section className="rounded-card p-6 ss-surface-container ss-border-subtle ss-shadow-resting">
        <h2 className="text-title font-semibold mb-1">DropdownMenu / SwatchPicker</h2>
        <p className="text-small ss-text-tertiary mb-4">
          下拉玻璃面板 + 阴影；色块选中加描边 + 光晕。
        </p>
        <Space wrap>
          <DropdownMenu
            items={[
              { key: 'edit', label: '编辑' },
              { key: 'copy', label: '复制' },
              { key: 'sep', label: '危险操作', danger: true },
            ]}
          >
            <Button>打开菜单</Button>
          </DropdownMenu>

          <SwatchPicker
            value={color}
            onChange={setColor}
            presets={['#6A57E0', '#3D6FD9', '#C7447E', '#B85B03', '#1C8180', '#4A5A78']}
          />
        </Space>
      </section>
    </div>
  );
}
