/**
 * G29~G32 —— UI 层的一致性护栏。
 *
 * ⚠️ **这四条护栏存在的理由** ——
 *   B1~B6 建了 6 层组件（101 个），⚠️ **但护栏只到 G28**，
 *   ⚠️ **UI 层的铁律没有一条被机器检查**。
 *
 *   铁律是：
 *   · G29 —— 业务代码不能直接 import `packages/ui/src/antd.ts`
 *   · G30 —— 组件里不能写死颜色（要用 CSS 变量 / 主题 token）
 *   · G31 —— 组件里不能写死中文（要用 i18n）
 *   · G32 —— 组件里不能写死尺寸（要用间距 / 尺寸 token）
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

/** 严重级别。 */
export type Severity = 'error' | 'warn';

/** 护栏结果。 */
export interface GuardResult {
  id: string;
  name: string;
  severity: Severity;
  ok: boolean;
  violations: string[];
  durationMs: number;
}

/** 护栏定义。 */
export interface Guard {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  scope: string;
  run: (root: string) => string[];
}

/**
 * 跳过这些目录。
 */
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.venv',
  '__pycache__',
  'coverage',
  'build',
  'assets',
]);

/**
 * 遍历目录下的文件。
 *
 * @param dir 起始目录
 * @param extensions 扩展名白名单
 * @returns 文件绝对路径数组
 */
export function walkFiles(dir: string, extensions: string[]): string[] {
  if (!existsSync(dir)) return [];

  const results: string[] = [];

  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;

    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full, extensions));
    } else if (extensions.includes(extname(full))) {
      results.push(full);
    }
  }

  return results;
}

/**
 * 读文本文件（容错）。
 */
function readText(path: string): string {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
}

/**
 * 去掉注释。
 *
 * ⚠️ **必须去掉** ——
 *   文档和注释里写「不要写 `#ff0000`」这种例子，
 *   不是真的写。
 */
function stripComments(content: string): string {
  return content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/**
 * 是不是测试文件。
 *
 * ⚠️ **测试文件要排除** ——
 *   测试会故意造违规来验证护栏，
 *   扫到它们就是「自己抓自己」。
 */
function isTestFile(file: string): boolean {
  const normalized = file.replace(/\\/g, '/');
  const name = normalized.split('/').pop() ?? normalized;

  return (
    name.includes('.test.') ||
    name.includes('.spec.') ||
    normalized.includes('/__tests__/') ||
    normalized.includes('/fixtures/')
  );
}

/**
 * UI 组件源码目录（相对仓根）。
 *
 * ⚠️ **只扫组件层** ——
 *   `src/index.ts` 是出口（要 re-export 各种东西），
 *   `src/theme/` 是主题定义（**必须写颜色**），
 *   `src/tokens/` 是令牌定义（**必须写数值**），
 *   `src/illustrations/` 是插画路径（不含 UI 逻辑）。
 */
const UI_COMPONENT_DIRS = ['packages/ui/src/react', 'packages/ui/src/motion'];

/**
 * 收集要检查的组件源文件。
 *
 * @param root 仓根
 * @returns 文件绝对路径数组
 */
function componentFiles(root: string): string[] {
  const results: string[] = [];

  for (const dir of UI_COMPONENT_DIRS) {
    const base = join(root, dir);
    if (!existsSync(base)) continue;

    for (const file of walkFiles(base, ['.ts', '.tsx'])) {
      if (isTestFile(file)) continue;
      results.push(file);
    }
  }

  return results;
}

// ══════════════════════════════════════════════════════════
// G29 —— 禁止直接 import 内部的 antd 出口
// ══════════════════════════════════════════════════════════

/**
 * G29 —— 禁止的 import 模式。
 */
const INTERNAL_ANTD_PATTERNS = [
  /from\s+['"]@scholarspace\/ui\/antd['"]/,
  /from\s+['"]\.\/antd['"]/,
  /from\s+['"]\.\.\/antd['"]/,
  /from\s+['"]\.\.\/\.\.\/antd['"]/,
];

/**
 * 收集要检查的源码文件（所有源码目录）。
 *
 * @param root 仓根
 * @returns 文件绝对路径数组
 */
function allSourceFiles(root: string): string[] {
  const scanDirs = ['packages', 'apps', 'tools', 'cli', 'examples', 'libs'];
  const results: string[] = [];

  for (const dir of scanDirs) {
    const base = join(root, dir);
    if (!existsSync(base)) continue;
    results.push(...walkFiles(base, ['.ts', '.tsx']));
  }

  return results;
}

/**
 * G29 —— 业务代码不能绕过 `@scholarspace/ui` 的统一出口。
 *
 * ⚠️ **为什么 G7 不够** ——
 *   G7 只拦 `from 'antd'`，
 *   ⚠️ **但 `packages/ui/src/antd.ts` 会把 59 个 AntD 组件原样再导出**，
 *   ⚠️ **业务代码 import 它就等于绕过了我们所有的包装层** ——
 *   配色、动效、圆角全都不生效。
 *
 * ⚠️ **B1 之后 `antd.ts` 已经收窄** ——
 *   这条护栏把「收窄」这个决定**锁死**，防止以后有人为了省事又放开。
 */
export const g29: Guard = {
  id: 'G29',
  name: '禁止 import UI 包的内部 antd 出口',
  description: '业务代码只能从 @scholarspace/ui 拿组件，不能 import @scholarspace/ui/antd',
  severity: 'error',
  scope: 'packages',
  run(root) {
    const violations: string[] = [];

    for (const file of allSourceFiles(root)) {
      const violation = checkNoInternalAntdImport(root, file);
      if (violation) violations.push(violation);
    }

    return violations;
  },
};

/**
 * G29 —— 检查单个文件。
 *
 * @param root 仓根
 * @param file 文件路径
 * @returns 违规说明；合规则返回 null
 */
function checkNoInternalAntdImport(root: string, file: string): string | null {
  const rel = relative(root, file).replace(/\\/g, '/');

  // ⚠️ **ui 包自己可以 import** —— 它就是内部实现
  if (rel.startsWith('packages/ui/src/')) return null;
  if (isTestFile(file)) return null;

  const content = stripComments(readText(file));

  for (const pattern of INTERNAL_ANTD_PATTERNS) {
    if (!pattern.test(content)) continue;

    return (
      `${rel}: 绕过了 @scholarspace/ui 的统一出口 —— ` +
      `直接 import 内部 antd 出口，配色/动效/圆角都不生效`
    );
  }

  return null;
}

// ══════════════════════════════════════════════════════════
// G30 —— 组件里不能写死颜色
// ══════════════════════════════════════════════════════════

/**
 * G30 —— 组件里不能写死颜色。
 *
 * ⚠️ **为什么** ——
 *   组件里写 `#3b82f6` 的话，**切主题时它不会变**，
 *   ⚠️ **6 套配色就废了**。
 *
 * ⚠️ **允许的写法** ——
 *   · `var(--ant-color-primary)` —— CSS 变量 ✅
 *   · `'var(--ant-color-text)'` ✅
 *   · `theme.useToken()` 拿到的 token ✅
 *   · `rgba(0, 0, 0, 0.45)` 遮罩 —— ⚠️ **纯黑遮罩是特例，允许**
 */
export const g30: Guard = {
  id: 'G30',
  name: '组件里禁止写死颜色',
  description: '颜色必须走 CSS 变量或主题 token，否则切主题时不会变',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    for (const file of componentFiles(root)) {
      const violation = checkNoHardcodedColor(root, file);
      if (violation) violations.push(violation);
    }

    return violations;
  },
};

/** hex 颜色（3/4/6/8 位都算）。 */
const HEX_COLOR_PATTERN = /['"`]#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b['"`]/g;

/** rgb/rgba 字面量。 */
const RGB_COLOR_PATTERN = /\brgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/g;

/** hsl/hsla 字面量。 */
const HSL_COLOR_PATTERN = /\bhsla?\(\s*\d/g;

/**
 * G30 —— 检查单个文件的写死颜色。
 *
 * @param root 仓根
 * @param file 文件路径
 * @returns 违规说明；合规则返回 null
 */
function checkNoHardcodedColor(root: string, file: string): string | null {
  const content = stripComments(readText(file));
  const rel = relative(root, file).replace(/\\/g, '/');
  const matches: string[] = [];

  for (const match of content.matchAll(HEX_COLOR_PATTERN)) {
    const value = match[0];
    // ⚠️ **纯黑/纯白允许** —— 那是 UI 惯例，不是主题色
    if (value === "'#000'" || value === '"#000"' || value === "'#fff'" || value === '"#fff"') {
      continue;
    }
    matches.push(value);
  }

  for (const match of content.matchAll(RGB_COLOR_PATTERN)) {
    // ⚠️ **纯黑遮罩豁免** ——
    //   `rgba(0, 0, 0, 0.45)` 是 UI 惯例（弹层背景压暗），
    //   ⚠️ **不是主题色** —— 换成主题色反而怪。
    const r = Number.parseInt(match[1] ?? '0', 10);
    const g = Number.parseInt(match[2] ?? '0', 10);
    const b = Number.parseInt(match[3] ?? '0', 10);
    const alpha = match[4] === undefined ? 1 : Number.parseFloat(match[4]);

    if (r === 0 && g === 0 && b === 0 && alpha <= 0.6) continue;

    matches.push(match[0]);
  }

  for (const match of content.matchAll(HSL_COLOR_PATTERN)) {
    matches.push(match[0]);
  }

  if (matches.length === 0) return null;

  return (
    `${rel}: 含写死的颜色 ${[...new Set(matches)].join(', ')} —— ` +
    `请用 var(--ant-color-*) 或主题 token`
  );
}

// ══════════════════════════════════════════════════════════
// G31 —— 组件里不能写死中文
// ══════════════════════════════════════════════════════════

/**
 * G31 —— 组件里不能写死中文文案。
 *
 * ⚠️ **为什么** ——
 *   我们支持 **12 种 UI 语言**（zh-CN / en-US / ja-JP / ko-KR / fr-FR / de-DE / es-ES / ar-EG…），
 *   ⚠️ **组件里写死中文 = 只有中文用户能用**。
 *
 * ⚠️ **例外** ——
 *   · 测试文件（不在扫描范围）
 *   · 注释（已剥离）
 */
export const g31: Guard = {
  id: 'G31',
  name: '组件里禁止写死中文文案',
  description: '文案必须走 i18n，否则只有中文用户能用（我们支持 12 种 UI 语言）',
  severity: 'error',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    for (const file of componentFiles(root)) {
      const violation = checkNoHardcodedChinese(root, file);
      if (violation) violations.push(violation);
    }

    return violations;
  },
};

/** 中文字符范围 —— CJK 统一表意文字 + 扩展 + 标点。 */
const CJK_PATTERN = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/;

/** 字符串字面量。 */
const STRING_LITERAL_PATTERN = /(['"`])(?:(?!\1)[^\\]|\\.)*\1/g;

/** JSX 文本内容（`>` 和 `<` 之间的纯文本）。 */
const JSX_TEXT_PATTERN = />([^<>{}]+)</g;

/** 文件名/路径类（是数据，不是 UI 文案）。 */
const FILE_NAME_PATTERN = /\.(pdf|png|jpg|jpeg|svg|webp|css|ts|tsx|md|json)'?$/;

/**
 * G31 —— 检查单个文件的写死中文。
 *
 * @param root 仓根
 * @param file 文件路径
 * @returns 违规说明；合规则返回 null
 */
function checkNoHardcodedChinese(root: string, file: string): string | null {
  const content = stripComments(readText(file));
  const rel = relative(root, file).replace(/\\/g, '/');
  const found: string[] = [];

  // ⚠️ **字符串字面量** ——
  //   标识符名、属性名不算文案。
  for (const match of content.matchAll(STRING_LITERAL_PATTERN)) {
    const literal = match[0];
    if (!CJK_PATTERN.test(literal)) continue;
    if (FILE_NAME_PATTERN.test(literal)) continue;

    found.push(literal.slice(0, 40));
  }

  // ⚠️ **JSX 文本内容也要查** ——
  //   `<div>加载中</div>` 里的中文**不是字符串字面量**，
  //   ⚠️ **但它是最常见的写死文案的方式！**
  for (const match of content.matchAll(JSX_TEXT_PATTERN)) {
    const jsxText = (match[1] ?? '').trim();
    if (!jsxText) continue;
    if (!CJK_PATTERN.test(jsxText)) continue;

    found.push(jsxText.slice(0, 40));
  }

  if (found.length === 0) return null;

  return (
    `${rel}: 含写死的中文文案 ${[...new Set(found)].slice(0, 3).join(', ')} —— ` +
    `请走 i18n（useTranslate / 消息表）`
  );
}

// ══════════════════════════════════════════════════════════
// G32 —— 组件里不能写死尺寸
// ══════════════════════════════════════════════════════════

/**
 * G32 —— 组件里不能写死间距/尺寸数值。
 *
 * ⚠️ **为什么** ——
 *   间距散落各处，各组件的间距节奏就不一致，
 *   ⚠️ **看起来像几个不同的产品拼起来的**。
 *
 * ⚠️ **允许的写法** ——
 *   · `space.lg` —— 令牌 ✅
 *   · `radius.md` ✅
 *   · `56` 这种「结构高度」（顶栏高度）—— ⚠️ **允许**
 *   · `0` / `1` / `2`（border 宽度、z-index 偏移）—— ⚠️ **允许**
 */
export const g32: Guard = {
  id: 'G32',
  name: '组件里禁止写死间距数值',
  description: '间距/圆角必须走令牌（space/radius），否则各组件节奏不一致',
  severity: 'warn',
  scope: 'packages/ui',
  run(root) {
    const violations: string[] = [];

    for (const file of componentFiles(root)) {
      const violation = checkNoHardcodedSpacing(root, file);
      if (violation) violations.push(violation);
    }

    return violations;
  },
};

/** px 数值。 */
const PX_PATTERN = /(?<![a-zA-Z0-9._-])(\d+)\s*px/g;

/**
 * G32 —— 检查单个文件的写死间距。
 *
 * @param root 仓根
 * @param file 文件路径
 * @returns 违规说明；合规则返回 null
 */
function checkNoHardcodedSpacing(root: string, file: string): string | null {
  const content = stripComments(readText(file));
  const rel = relative(root, file).replace(/\\/g, '/');
  const offenders: string[] = [];

  for (const match of content.matchAll(PX_PATTERN)) {
    const value = Number.parseInt(match[1] ?? '0', 10);

    // ⚠️ **0 / 1 / 2 允许** —— border 宽度、极小偏移
    if (value <= 2) continue;

    // ⚠️ **允许「结构尺寸」** ——
    //   这些是布局骨架（顶栏高、面板宽），不是「间距」。
    if (isStructuralSize(content, match.index)) continue;

    offenders.push(`${value}px`);
  }

  if (offenders.length === 0) return null;

  return (
    `${rel}: 含写死的间距 ${[...new Set(offenders)].join(', ')} —— ` +
    `请用 space.* / radius.* 令牌`
  );
}

/**
 * 判断某个 px 值是不是「结构尺寸」（宽度/高度）而不是「间距」。
 *
 * @param content 文件内容
 * @param index px 值的位置
 * @returns 是不是结构尺寸
 */
function isStructuralSize(content: string, index: number): boolean {
  const after = content.slice(index, index + 80);

  // ⚠️ **判据**：用在 width/height/flex-basis 上
  if (
    /^\s*px[^:]*:\s*(?:width|height|minWidth|minHeight|maxWidth|maxHeight|flexBasis|flex)\s*:/.test(
      after,
    )
  ) {
    return true;
  }

  // ⚠️ **允许 calc 表达式**
  return after.startsWith('px') && /calc\(/.test(after);
}

/** 新的护栏列表。 */
export const UI_GUARDS: Guard[] = [g29, g30, g31, g32];
