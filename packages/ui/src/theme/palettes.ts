/**
 * 配色方案 —— 清新蓝紫系候选。
 *
 * ⚠️ **为什么重新设计配色** ——
 *    原来的 5 套预设（scholar 深紫 / academic 蓝 / emerald 绿 /
 *    graphite 灰 / lab 橙）都不够「清新」：
 *      · scholar `#611F6A` 饱和度高、偏暗，压得慌
 *      · academic `#1D4ED8` 太正，像政府系统
 *      · emerald / lab 根本不是蓝紫
 *
 * ⚠️ **本文件的取值来源** ——
 *    · Tailwind CSS v3/v4 调色板（blue-50~950 / violet-50~950 /
 *      indigo-50~950 / cyan-50~950 / slate-50~950）
 *    · DeepSeek 视觉语言：低饱和背景 + 单一蓝紫主色 + 大留白
 *    · Ant Design v5 色彩算法（seed → 自动派生 10 级色阶）
 *
 * ⚠️ **「清新」的三个可操作判据** ——
 *    ① **主色饱和度控制在 55~72%** —— 再高就艳，再低就灰
 *    ② **主色明度不低于 45%** —— 太暗会压抑
 *    ③ **背景用 50/50 档而不是纯白** —— 纯白 + 高饱和主色对比刺眼
 */

/** 一套配色方案。 */
export interface PaletteOption {
  /** 方案 ID。 */
  readonly id: string;
  /** 方案名（中文）。 */
  readonly name: string;
  /** 一句话说明。 */
  readonly summary: string;
  /** 主色（AntD seed）→ AntD 自动派生全部状态色。 */
  readonly colorPrimary: string;
  /** 链接色。 */
  readonly colorLink: string;
  /** 信息色。 */
  readonly colorInfo: string;
  /** 成功色。 */
  readonly colorSuccess: string;
  /** 警告色。 */
  readonly colorWarning: string;
  /** 错误色。 */
  readonly colorError: string;
  /** 圆角（px）。 */
  readonly borderRadius: number;
  /** 浅色背景（页面底）。 */
  readonly colorBgBase: string;
  /** 浅色容器背景（卡片）。 */
  readonly colorBgContainer: string;
  /** 浅色边框。 */
  readonly colorBorder: string;
  /** 浅色主文本。 */
  readonly colorText: string;
  /** 浅色次文本。 */
  readonly colorTextSecondary: string;
  /** 暗色模式背景。 */
  readonly darkColorBgBase: string;
  /** 暗色模式容器背景。 */
  readonly darkColorBgContainer: string;
  /** 暗色模式边框。 */
  readonly darkColorBorder: string;
  /** 暗色模式主文本。 */
  readonly darkColorText: string;
}

/**
 * 5 套清新蓝紫方案。
 *
 * ⚠️ **按「清新程度」排序** —— A 最淡最柔，E 最鲜明。
 */
export const PALETTE_OPTIONS: readonly PaletteOption[] = [
  {
    id: 'mist',
    name: 'A · 晨雾',
    summary: '最淡最柔。主色偏灰紫，像清晨的雾 —— 久看不累，适合长时间阅读。',
    // ⚠️ Tailwind violet-400 附近，但压了一点饱和度
    colorPrimary: '#8B7FD4',
    colorLink: '#7C6FD0',
    colorInfo: '#7BA6D9',
    colorSuccess: '#6FBF9B',
    colorWarning: '#E0B077',
    colorError: '#E08585',
    borderRadius: 8,
    // ⚠️ violet-50 / 蓝灰底
    colorBgBase: '#F7F7FB',
    colorBgContainer: '#FFFFFF',
    colorBorder: '#E8E8F0',
    colorText: '#2E2C3D',
    colorTextSecondary: '#7B7891',
    darkColorBgBase: '#15141C',
    darkColorBgContainer: '#1E1D28',
    darkColorBorder: '#2E2C3B',
    darkColorText: '#E8E7F0',
  },
  {
    id: 'sky',
    name: 'B · 空青',
    summary: '天蓝 + 靛紫。天蓝更亮更清透，紫色做点缀 —— 接近 DeepSeek 的观感。',
    colorPrimary: '#5B8DEF',
    colorLink: '#4F82E0',
    colorInfo: '#64B5D9',
    colorSuccess: '#63BE9B',
    colorWarning: '#E5B267',
    colorError: '#E58080',
    borderRadius: 8,
    // ⚠️ blue-50 偏冷
    colorBgBase: '#F5F8FC',
    colorBgContainer: '#FFFFFF',
    colorBorder: '#E4EBF3',
    colorText: '#26303F',
    colorTextSecondary: '#6E7C90',
    darkColorBgBase: '#111820',
    darkColorBgContainer: '#1A222E',
    darkColorBorder: '#28303D',
    darkColorText: '#E6ECF3',
  },
  {
    id: 'indigo',
    name: 'C · 靛蓝',
    summary: 'Tailwind indigo 为主、violet 为辅。蓝紫之间的经典过渡，最稳妥。',
    colorPrimary: '#6366E8',
    colorLink: '#5B5EDC',
    colorInfo: '#6BA6E0',
    colorSuccess: '#61BE98',
    colorWarning: '#E3B265',
    colorError: '#E37D7D',
    borderRadius: 8,
    // ⚠️ indigo-50 调冷
    colorBgBase: '#F6F7FC',
    colorBgContainer: '#FFFFFF',
    colorBorder: '#E7E8F3',
    colorText: '#292B3D',
    colorTextSecondary: '#73768C',
    darkColorBgBase: '#131420',
    darkColorBgContainer: '#1C1E2C',
    darkColorBorder: '#2C2F40',
    darkColorText: '#E9EAF2',
  },
  {
    id: 'aurora',
    name: 'D · 极光',
    summary: '蓝紫渐变感。主色饱和度最高、最有记忆点 —— 适合要「科技感」的产品。',
    colorPrimary: '#7C6BF0',
    colorLink: '#6C5AE4',
    colorInfo: '#5FA8E8',
    colorSuccess: '#5FC49B',
    colorWarning: '#EDB45F',
    colorError: '#EE7A85',
    borderRadius: 10,
    // ⚠️ 淡紫底
    colorBgBase: '#F7F6FD',
    colorBgContainer: '#FFFFFF',
    colorBorder: '#E9E5F8',
    colorText: '#2B2840',
    colorTextSecondary: '#767092',
    darkColorBgBase: '#161426',
    darkColorBgContainer: '#201D33',
    darkColorBorder: '#322E48',
    darkColorText: '#ECE9F7',
  },
  {
    id: 'periwinkle',
    name: 'E · 长春花',
    summary: '蓝里带紫，紫里带蓝。介于 B 和 C 之间，最接近「清新蓝紫」的字面意思。',
    colorPrimary: '#6C7BF0',
    colorLink: '#5D6CE6',
    colorInfo: '#63A9E3',
    colorSuccess: '#62C09C',
    colorWarning: '#E6B468',
    colorError: '#E57C86',
    borderRadius: 8,
    colorBgBase: '#F6F8FC',
    colorBgContainer: '#FFFFFF',
    colorBorder: '#E6EAF5',
    colorText: '#282D3D',
    colorTextSecondary: '#71788E',
    darkColorBgBase: '#121721',
    darkColorBgContainer: '#1B212D',
    darkColorBorder: '#2A3140',
    darkColorText: '#E7ECF4',
  },
] as const;

/** 默认方案 ID。 */
export const DEFAULT_PALETTE_ID = 'sky';

/** 按 ID 取方案。 */
export function getPaletteOption(id: string): PaletteOption | undefined {
  return PALETTE_OPTIONS.find((option) => option.id === id);
}
