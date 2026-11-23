/**
 * 完整配色方案 —— 像 AntD 那样内置几套好看的整套颜色。
 *
 * ⚠️ **为什么不是只给 primary** ——
 *    AntD 的 seed 算法只派生**主色**的 10 档色阶。
 *    但一套能用的主题还需要：
 *      · 成功 / 警告 / 错误 / 信息 —— 语义色
 *      · 浅色模式的背景层次（页面底 / 容器 / 浮层）
 *      · 暗色模式的背景层次
 *      · 边框（分强 / 弱两档）
 *      · 文本（分 2 档）
 *    这些**不派生，手工定** —— 因为它们是「设计决策」不是「数学结果」。
 *
 * ⚠️ **⚠️ 6 个色相各一套 —— 不是 6 套紫** ——
 *    紫 / 蓝 / 绿 / 粉 / 橙 / 青 各一套，覆盖面广。
 *
 * ⚠️ **⚠️ 踩过的最大坑：AntD 的算法在绿/青/橙上会派生出「脏」的浅色阶**
 *
 *    AntD 的 `getSaturation()` 对浅色档强制 **s ≤ 0.1**：
 *
 *    ```js
 *    if (light && i === lightColorCount && saturation > 0.1) saturation = 0.1;
 *    ```
 *
 *    于是绿色 seed `#1F8A5C` 派生的 1~2 档是：
 *      `#bdc9c2` / `#a2bdae`   ← **灰绿，不是薄荷绿**
 *
 *    青色更糟：`#b4bfbd` / `#a8b2b1` —— **灰青色**。
 *    橙色 `#f7efdf` —— **土黄色**。
 *
 *    ⚠️ **这些是 AntD 的 `colorPrimaryBg` / `colorPrimaryBgHover`** ——
 *    选中态背景、Tag 底色、Table 选中行都用它。
 *    灰绿底配绿字 = 整个页面发脏。
 *
 *    **修法**：每套方案**显式指定浅色档**（`lightPrimaryBg` 等），
 *    不用 AntD 派生的。深色档（6~10）仍然用派生的 —— 那几档本来就该深。
 *
 * ⚠️ **所有 seed 都过 WCAG AA** ——
 *    主按钮上的白字对比度必须 ≥ 4.5:1。
 *    第一版 6 套里有 4 套不达标（见 `docs/04-主题与设计系统.md`）。
 */

/** 一套完整配色方案。 */
export interface ColorScheme {
  /** 方案 ID。 */
  readonly id: string;
  /** 方案名（中文）。 */
  readonly name: string;
  /** 一句话说明。 */
  readonly summary: string;
  /** 色相标签。 */
  readonly hue: '紫' | '蓝' | '绿' | '粉' | '橙' | '青';

  // ── 主色（AntD seed）→ AntD 自动派生 10 档 ─────────
  /** 主色。 */
  readonly colorPrimary: string;
  /** 链接色。 */
  readonly colorLink: string;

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
  /** 信息色。 */
  readonly colorInfo: string;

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
    colorLink: '#5D4BCC',
    // ⚠️ AntD 派生的浅档本来就干净（紫的 hue 在 60~240 区间，饱和度控制生效）
    primaryBg: '#F0ECFF',
    primaryBgHover: '#E5DFFF',
    primaryBorder: '#C0B1FA',
    colorSuccess: '#3FA97A',
    colorWarning: '#D68A2E',
    colorError: '#DC5B62',
    colorInfo: '#4E8FD4',
    borderRadius: 10,
    lightBgBase: '#F7F6FD',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(106, 87, 224, 0.10)',
    lightBorderStrong: 'rgba(106, 87, 224, 0.20)',
    lightText: '#2B2840',
    lightTextSecondary: '#767092',
    darkBgBase: '#161426',
    darkBgContainer: '#201D33',
    darkBgElevated: '#282440',
    darkBorder: 'rgba(255, 255, 255, 0.10)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.18)',
    darkText: '#ECE9F7',
    darkTextSecondary: '#A29DBF',
  },

  {
    id: 'sky',
    name: '空青',
    summary: '天蓝主调。最清爽、最接近 DeepSeek 的观感 —— 长时间阅读不累。',
    hue: '蓝',
    colorPrimary: '#3D6FD9',
    colorLink: '#3363C6',
    primaryBg: '#EDF4FF',
    primaryBgHover: '#DCE9FF',
    primaryBorder: '#91B6F2',
    colorSuccess: '#3E9F76',
    colorWarning: '#CE862F',
    colorError: '#D95C63',
    colorInfo: '#4B8ACB',
    borderRadius: 8,
    lightBgBase: '#F5F8FC',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(61, 111, 217, 0.10)',
    lightBorderStrong: 'rgba(61, 111, 217, 0.20)',
    lightText: '#26303F',
    lightTextSecondary: '#6E7C90',
    darkBgBase: '#111820',
    darkBgContainer: '#1A222E',
    darkBgElevated: '#222C3A',
    darkBorder: 'rgba(255, 255, 255, 0.09)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.16)',
    darkText: '#E6ECF3',
    darkTextSecondary: '#95A3B5',
  },

  {
    id: 'emerald',
    name: '翠微',
    summary: '清新绿。学术工具的「可靠」暗示 —— 比默认绿更透气。',
    hue: '绿',
    colorPrimary: '#1C8256',
    colorLink: '#187A50',
    // ⚠️ **这三个必须手动给** ——
    // AntD 派生出来是 `#bdc9c2`（灰绿），不是薄荷绿。
    primaryBg: '#E8F6EE',
    primaryBgHover: '#D6F0E2',
    primaryBorder: '#8FCBA9',
    colorSuccess: '#1C8256',
    colorWarning: '#C98A2E',
    colorError: '#D65A61',
    colorInfo: '#4E8CC4',
    borderRadius: 8,
    lightBgBase: '#F4FAF6',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(28, 130, 86, 0.12)',
    lightBorderStrong: 'rgba(28, 130, 86, 0.22)',
    lightText: '#22332C',
    lightTextSecondary: '#667C72',
    darkBgBase: '#0F1A15',
    darkBgContainer: '#17231D',
    darkBgElevated: '#1F2D26',
    darkBorder: 'rgba(255, 255, 255, 0.09)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.16)',
    darkText: '#E4F0E9',
    darkTextSecondary: '#93A79D',
  },

  {
    id: 'sakura',
    name: '樱粉',
    summary: '柔和的粉。审阅 / 批注 / 社区场景的好搭档。',
    hue: '粉',
    colorPrimary: '#C7447E',
    colorLink: '#B93E74',
    primaryBg: '#FDEFF4',
    primaryBgHover: '#FBE0EA',
    primaryBorder: '#E094B1',
    colorSuccess: '#3E9F76',
    colorWarning: '#CE862F',
    colorError: '#D95C63',
    colorInfo: '#B4559A',
    borderRadius: 10,
    lightBgBase: '#FCF6F8',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(199, 68, 126, 0.11)',
    lightBorderStrong: 'rgba(199, 68, 126, 0.20)',
    lightText: '#33222B',
    lightTextSecondary: '#806A76',
    darkBgBase: '#1C1318',
    darkBgContainer: '#271B22',
    darkBgElevated: '#30232B',
    darkBorder: 'rgba(255, 255, 255, 0.09)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.16)',
    darkText: '#F3E6EC',
    darkTextSecondary: '#B09AA5',
  },

  {
    id: 'amber',
    name: '暖橙',
    summary: '琥珀橙。提醒 / 配额 / 消耗类场景的天然色。',
    hue: '橙',
    colorPrimary: '#B85B03',
    colorLink: '#A85203',
    // ⚠️ **AntD 派生是 `#f7efdf`（土黄）** —— 必须手动给。
    primaryBg: '#FDF2E3',
    primaryBgHover: '#FAE6CB',
    primaryBorder: '#D19347',
    colorSuccess: '#3E9F76',
    colorWarning: '#B85B03',
    colorError: '#D4574E',
    colorInfo: '#C87A2C',
    borderRadius: 8,
    lightBgBase: '#FCF8F2',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(184, 91, 3, 0.12)',
    lightBorderStrong: 'rgba(184, 91, 3, 0.22)',
    lightText: '#33291D',
    lightTextSecondary: '#7D6E5E',
    darkBgBase: '#1C1610',
    darkBgContainer: '#261E16',
    darkBgElevated: '#2E251C',
    darkBorder: 'rgba(255, 255, 255, 0.09)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.16)',
    darkText: '#F2E8DC',
    darkTextSecondary: '#AFA295',
  },

  {
    id: 'teal',
    name: '青碧',
    summary: '蓝绿过渡。冷静克制，工具感强 —— 长表格、数据密集页不刺眼。',
    hue: '青',
    colorPrimary: '#1F7A7A',
    colorLink: '#1A7171',
    // ⚠️ **AntD 派生是 `#b4bfbd`（灰青）** —— 必须手动给。
    primaryBg: '#E6F4F4',
    primaryBgHover: '#D4EDED',
    primaryBorder: '#7FB8B6',
    colorSuccess: '#2F8F63',
    colorWarning: '#C0862F',
    colorError: '#D4585F',
    colorInfo: '#2F87A8',
    borderRadius: 8,
    lightBgBase: '#F3F9F9',
    lightBgContainer: '#FFFFFF',
    lightBgElevated: '#FFFFFF',
    lightBorder: 'rgba(31, 122, 122, 0.12)',
    lightBorderStrong: 'rgba(31, 122, 122, 0.22)',
    lightText: '#203130',
    lightTextSecondary: '#647B7A',
    darkBgBase: '#0E1A1A',
    darkBgContainer: '#162323',
    darkBgElevated: '#1D2C2C',
    darkBorder: 'rgba(255, 255, 255, 0.09)',
    darkBorderStrong: 'rgba(255, 255, 255, 0.16)',
    darkText: '#E4F0EF',
    darkTextSecondary: '#93A8A6',
  },
] as const;

/** 默认方案 ID（极光）。 */
export const DEFAULT_SCHEME_ID = 'aurora';

/** 按 ID 取方案。 */
export function getColorScheme(id: string): ColorScheme | undefined {
  return COLOR_SCHEMES.find((scheme) => scheme.id === id);
}

/** 全部方案 ID。 */
export const SCHEME_IDS = COLOR_SCHEMES.map((scheme) => scheme.id);
