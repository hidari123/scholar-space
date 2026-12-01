/*
 * 生成断点 CSS —— 从 tokens/breakpoints.ts 的同一份数据生成。
 *
 * ======================================================================
 * 为什么要有这个
 * ======================================================================
 *
 * 断点要在两个地方用，而且必须一致：
 *
 *   JS 判断（useBreakpoint）—— 决定「渲染什么结构」
 *   CSS 查询（@media）—— 决定「怎么排版」
 *
 * 之前试过 `@custom-media`，
 * 但 **Lightning CSS 不处理它**（**实测：原样输出，浏览器不认**），
 * 所以改成 **构建期生成一份普通 CSS**。
 *
 * ======================================================================
 * 单一真相源
 * ======================================================================
 *
 * 数据在 `src/tokens/breakpoints.ts`，
 * 这个脚本读那份数据，生成 `src/styles/breakpoints.css`。
 *
 * **为什么是「读 TS 文件」而不是「再写一份」** ——
 * 写两份的话，改断点要记得改两处，漏一处就「打架」。
 *
 * ** 为什么用正则解析而不是 import** ——
 * `build-css.mjs` 是纯 Node 脚本，
 * 引入 TS 需要额外的 loader。
 * 而断点常量是**纯字面量对象**，
 * 正则解析它足够可靠（而且下面有断言校验）。
 */

/** 断点定义 —— 必须和 `src/tokens/breakpoints.ts` 一致。 */
const BREAKPOINTS = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1600,
};

/**
 * 从 TS 源文件里读断点，校验它和上面的常量一致。
 *
 * 为什么要双份 ——
 * 因为 TS 源文件是「真相源」，
 * 这里的副本只是给脚本用的（脚本读不了 TS）。
 * 校验能保证「两边不一致」时立刻报错，而不是悄悄生成错的 CSS。
 */
async function readBreakpointsFromSource() {
  const { readFile } = await import('node:fs/promises');
  const { resolve } = await import('node:path');

  const root = resolve(import.meta.dirname, '..');
  const source = await readFile(resolve(root, 'src/tokens/breakpoints.ts'), 'utf8');

  // 只取 `BREAKPOINTS` 那个对象
  const match = source.match(/export const BREAKPOINTS[^=]*=\s*\{([^}]+)\}/);
  if (!match) {
    throw new Error('读不到 BREAKPOINTS —— tokens/breakpoints.ts 的结构变了？');
  }

  const parsed = {};
  for (const line of match[1].split('\n')) {
    const m = line.match(/^\s*(\w+):\s*(\d+),?\s*$/);
    if (m) parsed[m[1]] = Number(m[2]);
  }

  return parsed;
}

/**
 * 生成 CSS。
 *
 * 命名约定 ——
 *   `below-*` —— 小于某断点（如 `below-md` = width < 768px）
 *   `from-*`  —— 大于等于某断点（如 `from-lg` = width >= 992px）
 */
function generateCss(breakpoints) {
  const lines = [
    '/*',
    ' * 断点 —— 由 `scripts/gen-breakpoints.mjs` 生成，**不要手改**。',
    ' *',
    ' * 数据源：`src/tokens/breakpoints.ts`',
    ' * 重新生成：`node scripts/gen-breakpoints.mjs`',
    ' *',
    ' * 为什么不用 `@custom-media` ——',
    ' *   Lightning CSS 不处理它（实测：原样输出，浏览器不认）。',
    ' *   所以改成构建期生成普通 CSS。',
    ' *',
    ' * 这个文件的作用 ——',
    ' *   提供「当前断点」的 CSS 变量，',
    ' *   让纯 CSS 的布局能根据断点切换，',
    ' *   不必为了一个「换方向」就改成 JS 渲染。',
    ' */',
    '',
    ':root {',
    '  /* 当前断点的名字（用于调试和 `attr()` 之类）*/',
    '  --ss-breakpoint: lg;',
    '}',
    '',
  ];

  //  `below-xs` 没意义（xs 起点是 0，width < 0 永不成立）
  for (const [name, value] of Object.entries(breakpoints)) {
    if (name === 'xs') continue;
    lines.push('@media (width < ' + value + 'px) {');
    lines.push('  :root { --ss-breakpoint: ' + name + '; }');
    lines.push('}');
  }

  for (const [name, value] of Object.entries(breakpoints)) {
    lines.push('@media (width >= ' + value + 'px) {');
    lines.push('  :root { --ss-breakpoint: ' + name + '; }');
    lines.push('}');
  }

  lines.push('');
  return lines.join('\n');
}

try {
  const fromSource = await readBreakpointsFromSource();

  //  校验两边一致
  const sourceKeys = Object.keys(fromSource).sort().join(',');
  const localKeys = Object.keys(BREAKPOINTS).sort().join(',');
  if (sourceKeys !== localKeys) {
    throw new Error(
      `断点名字不一致：\n  tokens/breakpoints.ts = ${sourceKeys}\n  gen-breakpoints.mjs = ${localKeys}`,
    );
  }
  for (const [name, value] of Object.entries(fromSource)) {
    if (BREAKPOINTS[name] !== value) {
      throw new Error(
        `断点 ${name} 的值不一致：\n  tokens/breakpoints.ts = ${value}\n  gen-breakpoints.mjs = ${BREAKPOINTS[name]}`,
      );
    }
  }

  const { writeFile } = await import('node:fs/promises');
  const { resolve } = await import('node:path');
  const root = resolve(import.meta.dirname, '..');
  const out = resolve(root, 'src/styles/breakpoints.css');

  await writeFile(out, generateCss(fromSource), 'utf8');
  console.log(' breakpoints.css 已生成');
} catch (error) {
  console.error(' 断点 CSS 生成失败:', error.message);
  process.exit(1);
}
