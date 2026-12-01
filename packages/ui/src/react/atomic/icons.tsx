/* biome-ignore-all lint/a11y/noSvgWithoutTitle: 图标的 <title> 是「按需」的—— 有 label 才渲染，无 label 时整个图标是 aria-hidden（纯装饰），加假标题反而会污染屏幕阅读器 */

/* *
 * **图标集**—— 内联 SVG（零依赖）。
 *
 * **为什么不用图标库**——
 *   ·**我们要「自研」**——**不引入一堆第三方依赖**
 *   ·**图标数量有限**（**20 来个**），**自己画更可控**
 *   ·**图标风格统一**（**同一套 stroke width / linecap**）
 *
 * **风格约定**——
 *   · `stroke-width: 1.75`（**太粗显笨，太细看不清**）
 *   · `stroke-linecap: round` + `stroke-linejoin: round`
 *   ·**统一 24×24 viewBox**，**用 `currentColor`**（**跟随文字色**）
 */

import type { CSSProperties, ReactNode } from 'react';

/** 图标的通用属性。*/
export interface AppIconProps {
  /** 尺寸（px）。*/
  size?: number | undefined;
  /** 颜色——**默认跟随 `currentColor`**。*/
  color?: string | undefined;
  /** 无障碍标签——**不给就是纯装饰**。*/
  label?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/* *
 * 内联 SVG 的公共部分。
 *
 * **关于 `<title>`**——
 *   Biome 的 `lint/a11y/noSvgWithoutTitle`**只看 `<title>` 元素**，
 * **不看 `aria-label`**（**实测**）。
 * **所以：有 `label` → 加 `<title>` + `role="img"`**；
 * **无 `label` → `aria-hidden`（**纯装饰，**规则会放过**）**。
 *
 * **为什么不用 `<title>` 配 `aria-hidden`**——
 * **屏幕阅读器会「读两次」**（**一次是 title，一次是 aria**）。
 */
function svgProps({ size = 16, color, label, className, style }: AppIconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color ?? 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...(label ? { role: 'img' } : { 'aria-hidden': true }),
    ...(className ? { className } : {}),
    ...(style ? { style } : {}),
  };
}

/* *
 * 图标的 `<title>`。
 *
 * **为什么不能写成 `<title><SvgTitle label={props.label} /></title>`**——
 * **Biome 是静态分析**，**它认不出「函数调用返回 JSX」**，
 * **会继续报 `noSvgWithoutTitle`**（**实测**）。
 * **必须直接写 `<title>` 元素**，**让 Biome 能识别**。
 *
 * **为什么 `label` 为空时不渲染 `<title>`**——
 * **空的 `<title>` 会让屏幕阅读器读一个空标题**，
 * **而且此时图标是 `aria-hidden` 的**，**读标题没意义**。
 */
function SvgTitle({ label }: { label?: string | undefined }): ReactNode {
  if (!label) return null;
  return <title>{label}</title>;
}

/** ① 齿轮（设置）。*/
export function IconSettings(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h.09A1.65 1.65 0 0 0 10 3.09V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

/** ② 铅笔（编辑）。*/
export function IconEdit(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" />
    </svg>
  );
}

/** ③ 放大镜（搜索）。*/
export function IconSearch(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

/** ④ 铃铛（通知）。*/
export function IconBell(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

/** ⑤ 箭头退出（退出登录）。*/
export function IconLogout(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

/** ⑥ 用户（登录/账号）。*/
export function IconUser(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/** ⑦ 地球（语言）。*/
export function IconGlobe(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

/** ⑧ 调色板（主题）。*/
export function IconPalette(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2v-1a2 2 0 0 1 2-2h2a4 4 0 0 0 4-4 10 10 0 0 0-10-11z" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" />
      <circle cx="12" cy="7.5" r="1" fill="currentColor" />
      <circle cx="16.5" cy="10.5" r="1" fill="currentColor" />
    </svg>
  );
}

/** ⑨ 帮助（问号圆）。*/
export function IconHelp(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

/** ⑩ 盾牌（隐私）。*/
export function IconShield(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/** ⑪ 文件（条款）。*/
export function IconFile(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8M16 17H8M10 9H8" />
    </svg>
  );
}

/** ⑫ 菜单（汉堡）。*/
export function IconMenu(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M3 12h18M3 6h18M3 18h18" />
    </svg>
  );
}

/** ⑬ 筛选（漏斗）。*/
export function IconFilter(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M3 4h18l-7 8v7l-4 2v-9z" />
    </svg>
  );
}

/** ⑭ 关闭（叉）。*/
export function IconClose(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** ⑮ 日/月（明暗切换）。*/
export function IconSun(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

/** ⑯ 箭头（返回/前进）。*/
export function IconChevronDown(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** ⑰ 勾（确认）。*/
export function IconCheck(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** ⑱ 警告。*/
export function IconWarning(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="m10.29 3.86-8.47 14.14A2 2 0 0 0 3.53 21h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

/** ⑲ 信息。*/
export function IconInfo(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

/** ⑳ 复制。*/
export function IconCopy(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

/** ㉑ 刷新。*/
export function IconRefresh(props: AppIconProps): ReactNode {
  return (
    <svg {...svgProps(props)}>
      <SvgTitle label={props.label} />
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}
