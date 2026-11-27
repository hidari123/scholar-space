'use client';

/**
 * 原子层设计规范 —— 尺寸 / 状态 / 令牌。
 *
 * ⚠️ **为什么单独一页** ——
 *   用户反馈：「头像 button card tag 等等等等 会有很多大小，
 *   都展示出来我看看设计的大小如何，还有字体颜色 粗细」。
 *
 *   所以这一页把「设计原子」摊开 ——
 *   尺寸阶梯、字重阶梯、颜色阶梯、圆角、阴影、渐变。
 */

import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Checkbox,
  IconCheck,
  IconSearch,
  Input,
  NumberInput,
  Radio,
  Select,
  Slider,
  StateMark,
  Switch,
  Tag,
  Textarea,
} from '@scholarspace/ui';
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
 * 原子层设计规范 —— 尺寸 / 状态 / 令牌。
 *
 * ⚠️ **为什么单独一页** ——
 *   用户反馈：「头像 button card tag 等等等等 会有很多大小，
 *   都展示出来我看看设计的大小如何，还有字体颜色 粗细」。
 *
 *   所以这一页把「设计原子」摊开 ——
 *   尺寸阶梯、字重阶梯、颜色阶梯、圆角、阴影、动效时长。
 */

const SIZES = [
  { token: 'xs', label: 'xs' },
  { token: 'sm', label: 'sm' },
  { token: 'md', label: 'md' },
  { token: 'lg', label: 'lg' },
  { token: 'xl', label: 'xl' },
] as const;

/**
 * 设计原子页。
 *
 * @returns the page markup
 */
export default function AtomsPage() {
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState('a');
  const [toggle, setToggle] = useState(false);
  const [slider, setSlider] = useState(40);
  const [value, setValue] = useState('');

  return (
    <div className="ss-gallery">
      {/* ═══════════ 头像尺寸阶梯 ═══════════ */}
      <Group
        title="头像 · 尺寸阶梯"
        hint="xs 20 / sm 24 / md 32 / lg 40 / xl 48 —— 字号按 0.4× 直径缩放"
      >
        <Cell label="尺寸">
          <div className="flex items-end gap-3">
            {SIZES.map((s) => (
              <div key={s.token} className="flex flex-col items-center gap-1">
                <Avatar text="张" sizeToken={s.token} />
                <span className="ss-lab-note">{s.label}</span>
              </div>
            ))}
          </div>
        </Cell>

        <Cell label="不同颜色">
          <div className="flex items-center gap-2">
            <Avatar text="张" color="#6A57E0" />
            <Avatar text="李" color="#3D6FD9" />
            <Avatar text="王" color="#C7447E" />
            <Avatar text="赵" color="#E08A2E" />
            <Avatar text="钱" color="#2E9E8F" />
          </div>
        </Cell>

        <Cell label="状态点">
          <div className="flex items-center gap-2">
            <Avatar text="张" status="online" />
            <Avatar text="李" status="busy" />
            <Avatar text="王" status="offline" />
          </div>
        </Cell>

        <Cell label="柔和底">
          <div className="flex items-center gap-2">
            <Avatar text="张" variant="plain" />
            <Avatar text="李" variant="plain" />
          </div>
        </Cell>

        <Cell label="方形">
          <Avatar text="张" shape="square" />
        </Cell>

        <Cell label="头像组">
          <AvatarGroup
            people={[
              { text: '张', color: '#6A57E0' },
              { text: '李', color: '#3D6FD9' },
              { text: '王', color: '#C7447E' },
              { text: '赵', color: '#E08A2E' },
              { text: '钱', color: '#2E9E8F' },
            ]}
          />
        </Cell>
      </Group>

      {/* ═══════════ 按钮尺寸阶梯 ═══════════ */}
      <Group title="按钮 · 尺寸阶梯" hint="sm 24 / md 32 / lg 36 —— 圆角统一 8px，字重 600/500">
        <Cell label="尺寸">
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm">
              小
            </Button>
            <Button variant="primary" size="md">
              中
            </Button>
            <Button variant="primary" size="lg">
              大
            </Button>
          </div>
        </Cell>

        <Cell label="变体">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary">主</Button>
            <Button variant="default">次</Button>
            <Button variant="text">文字</Button>
            <Button variant="link">链接</Button>
            <Button variant="danger">危险</Button>
          </div>
        </Cell>

        <Cell label="状态">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" disabled>
              禁用
            </Button>
            <Button variant="primary" loading>
              加载中
            </Button>
          </div>
        </Cell>

        <Cell label="带图标">
          <Button variant="primary" icon={<IconSearch size={14} />}>
            搜索
          </Button>
        </Cell>
      </Group>

      {/* ═══════════ 标签尺寸与语义 ═══════════ */}
      <Group title="标签 · 尺寸与语义" hint="马卡龙色系 —— 底色浅、描边淡、文字深">
        <Cell label="语义">
          <div className="flex flex-wrap items-center gap-2">
            <Tag color="primary">主色</Tag>
            <Tag color="success">成功</Tag>
            <Tag color="warning">警告</Tag>
            <Tag color="error">错误</Tag>
            <Tag color="info">信息</Tag>
            <Tag>默认</Tag>
          </div>
        </Cell>

        <Cell label="可关闭">
          <Tag closable onClose={() => undefined}>
            可关闭
          </Tag>
        </Cell>

        <Cell label="带图标">
          <Tag icon={<IconCheck size={11} />} color="success">
            已完成
          </Tag>
        </Cell>
      </Group>

      {/* ═══════════ 徽标 ═══════════ */}
      <Group title="徽标 · 计数与状态" hint="99+ 折叠 / 状态点 / 呼吸动画">
        <Cell label="计数">
          <div className="flex items-center gap-3">
            <Badge content={5} />
            <Badge content={120} max={99} />
            <Badge content={0} showZero />
          </div>
        </Cell>

        <Cell label="状态">
          <div className="flex flex-col gap-2">
            <Badge status="success" text="正常" />
            <Badge status="error" text="失败" />
            <Badge status="processing" text="处理中" pulse />
            <Badge status="warning" text="警告" />
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 状态标记 ═══════════ */}
      <Group title="状态标记 · 成功与失败" hint="柔和的圆底 + 手绘感的勾/叉，不是纯红大叉">
        <Cell label="成功">
          <StateMark status="success" size={52} />
        </Cell>
        <Cell label="失败">
          <StateMark status="error" size={52} />
        </Cell>
        <Cell label="小号">
          <div className="flex items-center gap-2">
            <StateMark status="success" size={32} />
            <StateMark status="error" size={32} />
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 开关与选择 ═══════════ */}
      <Group title="开关与选择" hint="选中态不要描边，改成淡主题色阴影">
        <Cell label="开关">
          <Switch checked={toggle} onChange={(v) => setToggle(v)} />
        </Cell>
        <Cell label="复选框">
          <Checkbox checked={checked} onChange={setChecked} label="选中时主渐变底" />
        </Cell>
        <Cell label="单选">
          <Radio
            value={radio}
            onChange={setRadio}
            options={[
              { value: 'a', label: '选项 X' },
              { value: 'b', label: '选项 Y' },
            ]}
          />
        </Cell>
        <Cell label="滑块">
          <Slider value={slider} onChange={(v) => setSlider(v)} showValue />
        </Cell>
      </Group>

      {/* ═══════════ 字阶 ═══════════ */}
      <Group
        title="字阶 · 标题与正文"
        hint="display / heading / title / subtitle / body-lg / body / small / caption"
      >
        <Cell label="全字阶">
          <div className="flex flex-col gap-1">
            <span className="text-display font-bold">Display 大标题</span>
            <span className="text-heading font-bold">Heading 标题</span>
            <span className="text-title font-semibold">Title 副标题</span>
            <span className="text-subtitle font-semibold">Subtitle 小标题</span>
            <span className="text-body-lg">Body-lg 大正文</span>
            <span className="text-body">Body 正文</span>
            <span className="text-small">Small 小字</span>
            <span className="text-caption">Caption 说明文字</span>
          </div>
        </Cell>

        <Cell label="字重">
          <div className="flex flex-col gap-1">
            <span className="text-body font-normal">Normal 常规</span>
            <span className="text-body font-medium">Medium 中等</span>
            <span className="text-body font-semibold">Semibold 半粗</span>
            <span className="text-body font-bold">Bold 加粗</span>
          </div>
        </Cell>

        <Cell label="文本色">
          <div className="flex flex-col gap-1">
            <span className="text-body text-primary">Primary 主要文字</span>
            <span className="text-body ss-text-secondary">Secondary 次要文字</span>
            <span className="text-body ss-text-tertiary">Tertiary 三级文字</span>
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 圆角与阴影 ═══════════ */}
      <Group title="圆角与阴影" hint="control 8 / card 12 / overlay 16 / full">
        <Cell label="圆角">
          <div className="flex items-center gap-3">
            <div className="ss-token-box ss-radius-control">8</div>
            <div className="ss-token-box ss-radius-card">12</div>
            <div className="ss-token-box ss-radius-overlay">16</div>
            <div className="ss-token-box ss-radius-full">●</div>
          </div>
        </Cell>

        <Cell label="阴影">
          <div className="flex items-center gap-3">
            <div className="ss-token-box ss-shadow-resting">resting</div>
            <div className="ss-token-box ss-shadow-lift">lift</div>
            <div className="ss-token-box ss-shadow-float">float</div>
          </div>
        </Cell>

        <Cell label="渐变">
          <div className="flex items-center gap-3">
            <div className="ss-token-box ss-gradient-primary" />
            <div className="ss-token-box ss-gradient-fade" />
            <div className="ss-token-box ss-gradient-sheen" />
          </div>
        </Cell>
      </Group>

      {/* ═══════════ 输入控件 ═══════════ */}
      <Group title="输入控件" hint="聚焦光晕 / 圆角 / 描边">
        <Cell label="输入框">
          <Input placeholder="请输入" value={value} onChange={setValue} />
        </Cell>
        <Cell label="文本域">
          <Textarea placeholder="请输入" rows={3} />
        </Cell>
        <Cell label="数字">
          <NumberInput value={3} onChange={() => undefined} />
        </Cell>
        <Cell label="下拉">
          <Select
            value="a"
            onChange={() => undefined}
            options={[
              { value: 'a', label: '选项 A' },
              { value: 'b', label: '选项 B' },
            ]}
          />
        </Cell>
      </Group>

      <div className="ss-gallery-footer">
        <p>这就是原子层的全部设计。哪里不对直接说。</p>
      </div>
    </div>
  );
}
