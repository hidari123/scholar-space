/**
 * 完整配色方案 —— 像 AntD 那样内置几套好看的整套颜色。
 *
 * ⚠️ **为什么不是只给 primary** ——
 *    AntD 的 seed 算法只派生**主色**的 10 档色阶。
 *    但一套能用的主题还需要：
 *      · 成功 / 警告 / 错误 / 信息 —— 语义色
 *      · 链接色三档（正常 / hover / active）
 *      · 浅色模式的背景层次（页面底 / 容器 / 浮层）
 *      · 暗色模式的背景层次
 *      · 边框（分强 / 弱两档）
 *      · 文本（分 2 档）
 *    这些**不派生，手工定** —— 因为它们是「设计决策」不是「数学结果」。
 *
 * ⚠️ **⚠️ 6 个色相各一套** —— 紫 / 蓝 / 粉 / 橙 / 青 / 灰蓝。
 *    ⚠️ **原本的绿色（翠微）被去掉了** ——
 *    它的主色 `#1C8256` 和 success 色 `#34845C` 太像，
 *    绿色的「成功提示」和自己的主色分不清。
 *
 * ⚠️ **⚠️ 踩过的最大坑：AntD 的算法在绿/青/橙上会派生出「脏」的浅色阶**
 *
 *    AntD 的 `getSaturation()` 对浅色档强制 **s ≤ 0.1**：
 *
 *    ```js
 *    if (light && i === lightColorCount && saturation > 0.1) saturation = 0.1;
 *    ```
 *
 *    于是绿色 seed 派生出的 1~2 档是：
 *      `#b6c2bb` / `#9cb5a7`   ← **灰绿，不是薄荷绿**
 *
 *    青色更糟：`#b4bfbd` / `#a8b2b1` —— **灰青色**。
 *    橙色 `#f7efdf` —— **土黄色**。
 *
 *    ⚠️ **这些是 AntD 的 `colorPrimaryBg` / `colorPrimaryBgHover`** ——
 *    选中态背景、Tag 底色、Table 选中行都用它。
 *    灰绿底配绿字 = 整个页面发脏。
 *
 *    **修法**：每套方案**显式指定浅色档**（`primaryBg` 等），
 *    不用 AntD 派生的。深色档（6~10）仍然用派生的 —— 那几档本来就该深。
 *
 * ⚠️ **所有 seed 都过 WCAG AA** ——
 *    主按钮上的白字对比度必须 ≥ 4.5:1。
 */

/**
 * 配色方案 ID。
 *
 * ⚠️ **为什么单独定义** ——
 *   `ColorScheme['id']` 是 `string`，但插画要按目录名拼路径，
 *   ⚠️ **拼错了会 404（图片不显示也不报错，很难发现）**。
 *   ✅ 用字面量联合类型，让 TS 帮忙挡掉拼错的。
 */
export type ColorSchemeId = 'aurora' | 'sky' | 'sakura' | 'amber' | 'teal' | 'slate';

/** 一套完整配色方案。 */
export interface ColorScheme {
  /** 方案 ID。 */
  readonly id: ColorSchemeId;
  /** 方案名（中文）。 */
  readonly name: string;
  /** 一句话说明。 */
  readonly summary: string;
  /** 色相标签。 */
  readonly hue: '紫' | '蓝' | '粉' | '橙' | '青' | '灰';

  // ── 主色（AntD seed）→ AntD 自动派生 10 档 ─────────
  /** 主色。 */
  readonly colorPrimary: string;

  // ── ⚠️ 链接色三档 ─────────────────────────────────
  // ⚠️ **AntD 的默认行为和需求相反** ——
  //    `genColorMapToken.js`：
  //      colorLinkHover:  linkColors[4]  ← 比主色**浅**
  //      colorLink:       linkColors[6]  ← = 主色
  //      colorLinkActive: linkColors[7]  ← 比主色**深**
  //    所以默认 hover 是变浅的，必须显式覆盖。
  //
  // ⚠️ **本方案的三档都比主色深，且逐级加深** ——
  //    链接在白底上，hover 变浅会更难读。
  /** 链接色（正常）—— 比主色深一档。 */
  readonly colorLink: string;
  /** 链接 hover —— 再深一档。 */
  readonly colorLinkHover: string;
  /** 链接 active（按下）—— 再深一档。 */
  readonly colorLinkActive: string;

  // ── ⚠️ 暗色模式的链接三档（逐级变**浅**）────────────
  // ⚠️ **为什么暗色要反过来** ——
  //    浅色模式是「深字浅底」，hover 变深 → 对比度↑。
  //    暗色模式是「浅字深底」，hover 变深 → 对比度**↓**，链接几乎看不见。
  //    实测：之前只用一套「变深」，暗色底上对比度掉到 1.5~2.4:1。
  //
  // ⚠️ **这三档都是按「≥ 4.5:1」反推出来的** ——
  //    明度到顶还不够时降饱和度，确保三档都能达标且互相不同。
  /** 暗色模式的链接色。 */
  readonly colorLinkDark: string;
  /** 暗色模式的链接 hover 色 —— 再浅一档。 */
  readonly colorLinkHoverDark: string;
  /** 暗色模式的链接 active 色 —— 再浅一档。 */
  readonly colorLinkActiveDark: string;

  // ── ⚠️ 手动覆盖的浅色档 ────────────────────────────
  // ⚠️ AntD 派生出来的这几档在绿/青/橙上会发灰发脏，
  //    所以这里显式给「干净的淡色」。
  /** 选中态背景（AntD 的 colorPrimaryBg）。 */
  readonly primaryBg: string;
  /** 选中态悬停背景。 */
  readonly primaryBgHover: string;
  /** 边框色（AntD 的 colorPrimaryBorder）。 */
  readonly primaryBorder: string;

  // ── 语义色 ────────────────────────────────────────
  /** 成功色。 */
  readonly colorSuccess: string;
  /** 警告色。 */
  readonly colorWarning: string;
  /** 错误色。 */
  readonly colorError: string;
  /** 信息色 —— 带方案自己的色相（偏移 ≤ 10°）。 */
  readonly colorInfo: string;

  // ── ⚠️ **渐变三档**（V1 新增）──────────────────────────
  // ⚠️ **为什么渐变要「三段」而不是「两段」** ——
  //   两段渐变在中间会有「色相断层」（紫→粉直接跳），
  //   ⚠️ **三段加一个过渡色最自然**（紫→紫粉→粉）。
  //
  // ⚠️ **⚠️ 为什么必须逐套定义，而不是用 `color-mix` 派生** ——
  //   `color-mix` 从主色派生的话，6 套的渐变会长得一模一样，
  //   ⚠️ **只有显式定义才能让每套有「自己的性格」**。

  /** 主渐变 · 第一档（起始色）。 */
  readonly gradientFrom: string;
  /** 主渐变 · 第二档（过渡色）。 */
  readonly gradientVia: string;
  /** 主渐变 · 第三档（结束色）。 */
  readonly gradientTo: string;

  // ── ⚠️ **光晕色**（V1 新增）──────────────────────────────
  /** 光晕色 —— 元素背后的柔光（比主色更亮更饱和）。 */
  readonly glowColor: string;

  // ── 结构 ──────────────────────────────────────────
  /** 圆角基准（px）。 */
  readonly borderRadius: number;

  // ── 浅色模式 ──────────────────────────────────────
  /** 页面底色（比容器色深一档）。 */
  readonly lightBgBase: string;
  /** 容器底色（卡片）。 */
  readonly lightBgContainer: string;
  /** 浮层底色（弹窗/下拉）。 */
  readonly lightBgElevated: string;
  /** 边框（弱）。 */
  readonly lightBorder: string;
  /** 边框（强）。 */
  readonly lightBorderStrong: string;
  /** 主文本。 */
  readonly lightText: string;
  /** 次文本。 */
  readonly lightTextSecondary: string;

  // ── 暗色模式 ──────────────────────────────────────
  /** 页面底色。 */
  readonly darkBgBase: string;
  /** 容器底色。 */
  readonly darkBgContainer: string;
  /** 浮层底色。 */
  readonly darkBgElevated: string;
  /** 边框（弱）。 */
  readonly darkBorder: string;
  /** 边框（强）。 */
  readonly darkBorderStrong: string;
  /** 主文本。 */
  readonly darkText: string;
  /** 次文本。 */
  readonly darkTextSecondary: string;
}

/**
 * 6 套完整配色方案 —— **每个色相一套**。
 *
 * ⚠️ **全部 seed 过 WCAG AA**（白字 ≥ 4.5:1）。
 * ⚠️ **浅色档全部手工指定** —— 避开 AntD 在绿/青/橙上的脏色问题。
 */
export const COLOR_SCHEMES: readonly ColorScheme[] = [
  {
    id: 'aurora',
    name: '极光',
    summary: '蓝紫渐变感。饱和度最高、最有记忆点 —— 学术产品的主力色。',
    hue: '紫',
    colorPrimary: '#6A57E0',
    colorLink: '#5D4DC5',
    colorLinkHover: '#5344AF',
    colorLinkActive: '#483B98',
    colorLinkDark: '#8672FF',
    colorLinkHoverDark: '#9787FF',
    colorLinkActiveDark: '#A596FF',
    primaryBg: '#F0ECFF',
    primaryBgHover: '#E5DFFF',
    primaryBorder: '#C0B1FA',
    colorSuccess: '#38845E',
    colorWarning: '#A36723',
    colorError: '#A32F36',
    colorInfo: '#6565E0',
    glowColor: '#8B5CF6',
    gradientTo: '#C86DD7',
    gradientVia: '#9B6EF3',
    gradientFrom: '#6A57E0',
    borderRadius: 10,
    lightBgBase: '#F7F5FE',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(106, 87, 224, 0.12)',
    lightBorderStrong: 'rgba(106, 87, 224, 0.22)',
    lightText: '#2B2840',
    lightTextSecondary: '#767092',
    darkBgBase: '#161426',
    darkBgContainer: '#201D33',
    darkBgElevated: '#282440',
    darkBorder: 'rgba(139, 92, 246, 0.16)',
    darkBorderStrong: 'rgba(139, 92, 246, 0.28)',
    darkText: '#ECE9F7',
    darkTextSecondary: '#A29DBF',
  },

  {
    id: 'sky',
    name: '空青',
    summary: '天蓝主调。最清爽、最接近 DeepSeek 的观感 —— 长时间阅读不累。',
    hue: '蓝',
    colorPrimary: '#3D6FD9',
    colorLink: '#3662BF',
    colorLinkHover: '#3057A9',
    colorLinkActive: '#294B94',
    colorLinkDark: '#4882FF',
    colorLinkHoverDark: '#6495FF',
    colorLinkActiveDark: '#7BA5FF',
    primaryBg: '#EDF4FF',
    primaryBgHover: '#DCE9FF',
    primaryBorder: '#91B6F2',
    colorSuccess: '#35845D',
    colorWarning: '#A3651F',
    colorError: '#A32B33',
    colorInfo: '#4274BA',
    glowColor: '#3D8FE0',
    gradientTo: '#22C3D6',
    gradientVia: '#2E9BE0',
    gradientFrom: '#3D6FD9',
    borderRadius: 8,
    lightBgBase: '#F2F7FD',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(61, 111, 217, 0.12)',
    lightBorderStrong: 'rgba(61, 111, 217, 0.22)',
    lightText: '#26303F',
    lightTextSecondary: '#6E7C90',
    darkBgBase: '#111820',
    darkBgContainer: '#1A222E',
    darkBgElevated: '#222C3A',
    darkBorder: 'rgba(61, 143, 224, 0.16)',
    darkBorderStrong: 'rgba(61, 143, 224, 0.28)',
    darkText: '#E6ECF3',
    darkTextSecondary: '#95A3B5',
  },

  {
    id: 'sakura',
    name: '樱粉',
    summary: '柔和的粉。审阅 / 批注 / 社区场景的好搭档。',
    hue: '粉',
    colorPrimary: '#C7447E',
    colorLink: '#AF3C6F',
    colorLinkHover: '#9B3562',
    colorLinkActive: '#872E56',
    colorLinkDark: '#E64E91',
    colorLinkHoverDark: '#FF57A1',
    colorLinkActiveDark: '#FF71B0',
    primaryBg: '#FDEFF4',
    primaryBgHover: '#FBE0EA',
    primaryBorder: '#E094B1',
    colorSuccess: '#37845D',
    colorWarning: '#A36621',
    colorError: '#A32D35',
    colorInfo: '#C14F72',
    glowColor: '#F0699E',
    gradientTo: '#FF9EB5',
    gradientVia: '#E0699E',
    gradientFrom: '#C7447E',
    borderRadius: 10,
    lightBgBase: '#FDF4F8',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(199, 68, 126, 0.13)',
    lightBorderStrong: 'rgba(199, 68, 126, 0.23)',
    lightText: '#33222B',
    lightTextSecondary: '#806A76',
    darkBgBase: '#1C1318',
    darkBgContainer: '#271B22',
    darkBgElevated: '#30232B',
    darkBorder: 'rgba(240, 105, 158, 0.16)',
    darkBorderStrong: 'rgba(240, 105, 158, 0.28)',
    darkText: '#F3E6EC',
    darkTextSecondary: '#B09AA5',
  },

  {
    id: 'amber',
    name: '暖橙',
    summary: '琥珀橙。提醒 / 配额 / 消耗类场景的天然色。',
    hue: '橙',
    colorPrimary: '#B85B03',
    colorLink: '#A25003',
    colorLinkHover: '#904702',
    colorLinkActive: '#7D3E02',
    colorLinkDark: '#D76A03',
    colorLinkHoverDark: '#F07704',
    colorLinkActiveDark: '#FF8109',
    primaryBg: '#FDF2E3',
    primaryBgHover: '#FAE6CB',
    primaryBorder: '#D19347',
    colorSuccess: '#30845A',
    colorWarning: '#A86619',
    colorError: '#A3232C',
    colorInfo: '#B85B28',
    glowColor: '#F98F35',
    gradientTo: '#FF6B4A',
    gradientVia: '#F57C1F',
    gradientFrom: '#B85B03',
    borderRadius: 8,
    lightBgBase: '#FDF7EF',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(184, 91, 3, 0.13)',
    lightBorderStrong: 'rgba(184, 91, 3, 0.23)',
    lightText: '#33291D',
    lightTextSecondary: '#7D6E5E',
    darkBgBase: '#1C1610',
    darkBgContainer: '#261E16',
    darkBgElevated: '#2E251C',
    darkBorder: 'rgba(249, 143, 53, 0.16)',
    darkBorderStrong: 'rgba(249, 143, 53, 0.28)',
    darkText: '#F2E8DC',
    darkTextSecondary: '#AFA295',
  },

  {
    id: 'teal',
    name: '青碧',
    summary: '鲜亮的青。提亮后少了沉灰感 —— 数据密集页不刺眼。',
    hue: '青',
    colorPrimary: '#1C8180',
    colorLink: '#187372',
    colorLinkHover: '#146563',
    colorLinkActive: '#105755',
    colorLinkDark: '#229A99',
    colorLinkHoverDark: '#25AAA8',
    colorLinkActiveDark: '#28B9B8',
    primaryBg: '#E6F4F4',
    primaryBgHover: '#D4EDED',
    primaryBorder: '#7FB8B6',
    colorSuccess: '#35845C',
    colorWarning: '#A8681D',
    colorError: '#A32A32',
    colorInfo: '#286C7A',
    glowColor: '#16B39E',
    gradientTo: '#5FD9C0',
    gradientVia: '#20BFA8',
    gradientFrom: '#1C8180',
    borderRadius: 8,
    lightBgBase: '#EFFAF7',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(28, 129, 128, 0.13)',
    lightBorderStrong: 'rgba(28, 129, 128, 0.23)',
    lightText: '#203130',
    lightTextSecondary: '#647B7A',
    darkBgBase: '#0E1A1A',
    darkBgContainer: '#162323',
    darkBgElevated: '#1D2C2C',
    darkBorder: 'rgba(22, 179, 158, 0.16)',
    darkBorderStrong: 'rgba(22, 179, 158, 0.28)',
    darkText: '#E4F0EF',
    darkTextSecondary: '#93A8A6',
  },

  {
    id: 'slate',
    name: '雾岩',
    summary: '偏蓝的灰。克制中性 —— 长时间阅读论文最不累。',
    hue: '灰',
    colorPrimary: '#4A5A78',
    colorLink: '#414F6A',
    colorLinkHover: '#3A465E',
    colorLinkActive: '#323D52',
    colorLinkDark: '#7088B5',
    colorLinkHoverDark: '#7C97CA',
    colorLinkActiveDark: '#89A6DE',
    primaryBg: '#EEF1F6',
    primaryBgHover: '#E3E8F0',
    primaryBorder: '#A8B2C6',
    colorSuccess: '#35845C',
    colorWarning: '#A8681D',
    colorError: '#A32A32',
    colorInfo: '#4A6E9E',
    glowColor: '#6B7488',
    gradientTo: '#9AA3B5',
    gradientVia: '#6E7C96',
    gradientFrom: '#4A5A78',
    borderRadius: 8,
    lightBgBase: '#F4F5F7',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(74, 90, 120, 0.13)',
    lightBorderStrong: 'rgba(74, 90, 120, 0.23)',
    lightText: '#2A3040',
    lightTextSecondary: '#6B7488',
    darkBgBase: '#14171D',
    darkBgContainer: '#1C2027',
    darkBgElevated: '#242932',
    darkBorder: 'rgba(107, 116, 136, 0.18)',
    darkBorderStrong: 'rgba(107, 116, 136, 0.30)',
    darkText: '#E8EBF0',
    darkTextSecondary: '#98A0AE',
  },
] as const;

/** 默认方案 ID（极光）。 */
export const DEFAULT_SCHEME_ID: ColorSchemeId = 'aurora';

/** 按 ID 取方案。 */
export function getColorScheme(id: string): ColorScheme | undefined {
  return COLOR_SCHEMES.find((scheme) => scheme.id === id);
}

/** 全部方案 ID。 */
export const SCHEME_IDS = COLOR_SCHEMES.map((scheme) => scheme.id);
