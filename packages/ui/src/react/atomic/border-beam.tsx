/* *
 * **边框流光（BorderBeam）**。
 *
 * **直接用 AntD 6 的 `BorderBeam`**——
 * **用户反馈：「边缘流光也太丑了吧，按照 antd 的来」**+
 * **「antd 你不用最新的吗？？」**。
 *
 * **AntD 6.7.2 自带 `BorderBeam`**——
 * **它内部就是「渐变边框 + 光点沿着边框跑」**，
 * **而且**：
 *      ·**`color` 直接吃 `[{ color, percent }]`**（**0-100 百分比**）；
 *      ·**圆角、线宽、外扩、速度都能配**；
 *      ·**兼容性、圆角处理、非正方形容器**官方都处理好了**。
 *
 * **之前的自研版为什么删掉**——
 *   1.**`offset-path: rect()` 需要 Chrome 116+ / Safari 17.4+ / Firefox 122+**——
 * **老浏览器直接没有流光**；
 *   2.**`offset-anchor` 在「非正方形容器」上算不准**——
 * **光点会跑到边框外面**；
 *   3.**`mask-composite: exclude` 挖边框环，圆角容器上边缘会「发虚」**；
 *   4.**颜色硬编码，6 套主题长得一模一样**。
 *
 * **为什么还要保留这个封装**——
 * **① 统一「6 套主题 → 各自的流光配色」**（**AntD 默认只有一套**）；
 * **② 业务方不用知道 AntD 的 API 细节**；
 * **③ 以后换实现，业务代码不用动**。
 */

'use client';

import type { BorderBeamGradient } from '../../antd';
import { BorderBeam as AntBorderBeam } from '../../antd';

/**
 **流光的配色方案**——**和 6 套主题一一对应**。
 *
 **为什么不是 AntD 官方那 6 套**——
 **用户反馈：「边缘流光我没看出来 6 套主题色的啊」**+
 **「不要用它原生的渐变色，你自己根据 6 个主题设计六套三色渐变」**。
 **现在**：**每个 key 对应一套主题，三色就是那套主题自己的配色**。
 */
export type BeamPresetKey =
  /** 极光**——**深空蓝 → 电光紫 → 霓虹粉**。*/
  | 'aurora'
  /** 天穹**——**深海蓝 → 天空青 → 薄荷绿**。*/
  | 'sky'
  /** 樱**——**暗玫瑰 → 樱粉 → 蜜桃**。*/
  | 'sakura'
  /** 琥珀**——**赭石 → 橙金 → 蜜蜡黄**。*/
  | 'amber'
  /** 青瓷**——**墨绿 → 青玉 → 水波**。*/
  | 'teal'
  /** 石板**——**深钢 → 石灰蓝 → 雾银**。*/
  | 'slate';

/** 一套流光配色——**和 AntD 的 `BorderBeamGradient` 结构一致**。*/
export interface BeamPreset {
  /** 唯一 key。*/
  key: BeamPresetKey;
  /** 显示名。*/
  name: string;
  /** 适用场景。*/
  usage: string;
  /** 说明。*/
  description: string;
  /** 渐变色——**直接给 AntD 用**。*/
  color: BorderBeamGradient;
}

/**
 **6 套预设**——**和 AntD 官方 demo 一致**。
 *
 **`percent` 是「0-100」**——**不是 0-1**。
 */
export const BEAM_PRESETS: readonly BeamPreset[] = [
  {
    key: 'aurora',
    name: '极光',
    usage: '主色 · AI',
    description: '深空蓝 → 电光紫 → 霓虹粉。色相跨度最大，最有记忆点。',
    color: [
      { color: '#3B2FA8', percent: 0 },
      { color: '#7C4DFF', percent: 46 },
      { color: '#FF6FD8', percent: 100 },
    ],
  },
  {
    key: 'sky',
    name: '天穹',
    usage: '冷静 · 数据',
    description: '深海蓝 → 天空青 → 薄荷绿。通透、克制，适合数据看板。',
    color: [
      { color: '#123A8C', percent: 0 },
      { color: '#2E9BE0', percent: 50 },
      { color: '#7CF0D4', percent: 100 },
    ],
  },
  {
    key: 'sakura',
    name: '樱',
    usage: '柔和 · 内容',
    description: '暗玫瑰 → 樱粉 → 蜜桃。柔和温暖，适合内容型卡片。',
    color: [
      { color: '#A62E63', percent: 0 },
      { color: '#FF7EB3', percent: 48 },
      { color: '#FFC2D6', percent: 100 },
    ],
  },
  {
    key: 'amber',
    name: '琥珀',
    usage: '升级 · 引导',
    description: '赭石 → 橙金 → 蜜蜡黄。厚重有质感，适合升级引导。',
    color: [
      { color: '#8C2F04', percent: 0 },
      { color: '#F5892B', percent: 46 },
      { color: '#FFD98A', percent: 100 },
    ],
  },
  {
    key: 'teal',
    name: '青瓷',
    usage: '推荐 · 增长',
    description: '墨绿 → 青玉 → 水波。东方且通透，适合推荐位。',
    color: [
      { color: '#046B6E', percent: 0 },
      { color: '#12B5AC', percent: 52 },
      { color: '#7FEBD8', percent: 100 },
    ],
  },
  {
    key: 'slate',
    name: '石板',
    usage: '实验 · 高级',
    description: '深钢 → 石灰蓝 → 雾银。克制高级，适合实验室模块。',
    color: [
      { color: '#2B3A52', percent: 0 },
      { color: '#5D708F', percent: 50 },
      { color: '#A8B6CC', percent: 100 },
    ],
  },
];

/* *
 * **取一套预设**——**找不到就返回第一套**。
 *
 * @param key 预设 key
 * @returns 预设
 */
export function getBeamPreset(key: BeamPresetKey): BeamPreset {
  const found = BEAM_PRESETS.find((preset) => preset.key === key);
  if (found) return found;

  // **`BEAM_PRESETS[0]` 的类型是 `BeamPreset | undefined`**（`noUncheckedIndexedAccess`），
  // **但数组是 `readonly [...]` 字面量，第一个一定存在**。
  const first = BEAM_PRESETS[0];
  if (!first) {
    // **理论上走不到**——**但 TS 要求处理 undefined**
    throw new Error('BEAM_PRESETS 不能为空');
  }
  return first;
}

export interface BorderBeamProps {
  /**
   * 预设 key——**不给就用 `theme`（跟随当前主题）**。
   *
   * **为什么默认是「跟随主题」**——
   * **用户反馈：「渐变色自己来设定，按照主题色配置」**。
   * **组件从 CSS 变量读当前主题的三档色**，
   * **切主题时流光自动跟着变**（**不用业务方操心**）。
   */
  preset?: BeamPresetKey | 'theme' | undefined;
  /** 自定义渐变——**给了就覆盖预设**。*/
  color?: BorderBeamGradient | undefined;
  /** 边框宽度。*/
  lineWidth?: number | undefined;
  /** 光点大小。*/
  size?: number | undefined;
  /** 绕一圈的时长（秒）。*/
  duration?: number | undefined;
  /** 圆角。*/
  borderRadius?: number | undefined;
  className?: string | undefined;
}

/* *
 * **读当前主题的流光三色**——**从 CSS 变量取**。
 *
 * **为什么用 CSS 变量而不是 JS 传值**——
 * **切主题时 Provider 会重新注入 `<style>`，变量跟着变**，
 * **组件不用重新渲染也能拿到新颜色**。
 *
 * @returns AntD `BorderBeam` 要的颜色数组
 */
function getThemeBeamGradient(): BorderBeamGradient {
  // **SSR / 无 DOM 时回退到「极光」的三色**——
  // **`getComputedStyle` 需要真实 DOM**。
  if (typeof window === 'undefined' || !document.body) {
    return getBeamPreset('aurora').color;
  }

  const styles = getComputedStyle(document.body);
  const from = styles.getPropertyValue('--ss-beam-from').trim();
  const via = styles.getPropertyValue('--ss-beam-via').trim();
  const to = styles.getPropertyValue('--ss-beam-to').trim();

  // **变量没注入（比如 Provider 还没挂上）→ 用默认值**/
  if (!from || !via || !to) {
    return getBeamPreset('aurora').color;
  }

  return [
    { color: from, percent: 0 },
    { color: via, percent: 44 },
    { color: to, percent: 100 },
  ];
}

/**
 **「带边框流光的容器」**——**直接用 AntD 6 的 `BorderBeam`**。
 */
export interface BorderBeamCardProps extends BorderBeamProps {
  /** 容器的内容。*/
  children: React.ReactNode;
  /** 内容层的 className——**用来控制卡片宽度等**。*/
  containerClassName?: string | undefined;
  /** 内容层的内联样式。*/
  containerStyle?: React.CSSProperties | undefined;
}

export function BorderBeamCard({
  children,
  containerClassName,
  containerStyle,
  preset = 'theme',
  color,
  lineWidth,
  size,
  duration,
  borderRadius,
  className,
}: BorderBeamCardProps) {
  // **配色优先级**：**自定义 > 预设 > 主题色**
  const resolved =
    color ?? (preset === 'theme' ? getThemeBeamGradient() : getBeamPreset(preset).color);

  return (
    /** 必须包一个「单一子元素」**——
     **AntD 的 `BorderBeam` 用 `useChildDom(children)`**——
     **它要「拿到唯一那个子元素的 ref」，才能把光效 portal 进去**。
     **如果直接传多个 children，`React.isValidElement(children)` 为 false，
     **光效就没有宿主，整个流光不渲染**（**实测：DOM 里什么都没有**）。
     **所以这里统一包一层**（**业务方想传几个都行**）。*/
    <AntBorderBeam
      {...(className ? { className } : {})}
      color={resolved}
      {...(lineWidth !== undefined ? { lineWidth } : {})}
      {...(size !== undefined ? { size } : {})}
      {...(duration !== undefined ? { duration } : {})}
      {...(borderRadius !== undefined ? { style: { borderRadius } } : {})}
    >
      <div
        {...(containerClassName ? { className: containerClassName } : {})}
        style={containerStyle}
        className="ss-beam-content"
      >
        {children}
      </div>
    </AntBorderBeam>
  );
}
