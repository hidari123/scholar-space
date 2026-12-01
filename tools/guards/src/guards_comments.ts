/**
 *G45 ——注释里禁止emoji。*
 *======================================================================
 *为什么要有这条护栏*======================================================================
 *
 *用户明确要求过两次：*
 * 「现在的注释多了很多emoji比如三角形警告都去掉以后也不要加emoji进去」
 *
 *但靠「记住」是守不住的——同一个坑踩了两次。*所以把它变成机器检查。*
 *======================================================================
 *为什么只查「注释」
 *======================================================================
 *
 *代码里的emoji是有意义的（图标名、文案），*注释里的emoji只是装饰——而且是「噪音」。*
 *用户抱怨的正是注释里的三角形警告符号，*所以只扫注释，不动字符串和标识符。*/

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

import type { Guard } from './guards';

/**严重级别。*/
export type Severity = 'error' | 'warn';

/**要检查的扩展名。*/
const TARGET_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.css', '.scss', '.py', '.mjs'];

/**要跳过的目录。*/
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.venv',
  '__pycache__',
  'coverage',
  'build',
  '.next',
  'assets',
]);

/**
 *禁止的emoji。*
 *覆盖「用户明确点名的」+「常见装饰性符号」。*不做全Unicode emoji检测——那会误伤中文里的*合法符号（比如全角括号、箭头）。*/
const FORBIDDEN_EMOJI = [
  '\u26a0\ufe0f', // 警告三角形（用户点名要去的）
  '\u26a0', // 警告三角形（无变体选择符）
  '\u2b50', // 星星
  '\u2705', // 对勾
  '\u274c', // 叉
  '\u2139\ufe0f', // 信息
  '\u2049', // 感叹号
  'U0001f4a1', // 灯泡
  'U0001f50d', // 放大镜
  'U0001f525', // 火
  'U0001f4cc', // 图钉
  'U0001f4dd', // 铅笔
  'U0001f680', // 火箭
  'U0001f6a7', // 警报
  'U0001f6e0', // 工具
  'U0001f512', // 锁
  'U0001f513', // 开锁
];

/**
 *去掉代码字符串和注释里的「非注释部分」——
 *我们只想检查注释本身。*
 *简化策略：先抽出所有注释，再在注释里找emoji。*/
function extractComments(content: string): string[] {
  const comments: string[] = [];

  //块注释
  for (const match of content.matchAll(/\/\*[\s\S]*?\*\//g)) {
    comments.push(match[0]);
  }

  //行注释（只取//到行尾，不处理URL里的//）
  for (const line of content.split('\n')) {
    const trimmed = line.trimStart();
    if (!trimmed.startsWith('//')) continue;
    comments.push(trimmed);
  }

  //Python的#注释
  for (const line of content.split('\n')) {
    const trimmed = line.trimStart();
    if (!trimmed.startsWith('#')) continue;
    comments.push(trimmed);
  }

  return comments;
}

/**
 *找出一个文件里的emoji违规。*/
function checkFile(root: string, file: string): string[] {
  let content: string;
  try {
    content = readFileSync(file, 'utf8');
  } catch {
    return [];
  }

  const violations: string[] = [];
  const relFile = relative(root, file).replace(/\\/g, '/');

  for (const comment of extractComments(content)) {
    for (const emoji of FORBIDDEN_EMOJI) {
      if (!comment.includes(emoji)) continue;

      const line = comment
        .split('\n')
        .find((item) => item.includes(emoji))
        ?.trim()
        .slice(0, 60);

      violations.push(`${relFile}:注释里有emoji "${emoji}" —— ${line ?? ''}`);
      //同一文件里同一种emoji只报一次
      break;
    }
  }

  return violations;
}

/**
 *递归收集文件。*/
function collect(dir: string, out: string[] = []): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry)) continue;

    const full = join(dir, entry);
    try {
      if (statSync(full).isDirectory()) {
        collect(full, out);
      } else if (TARGET_EXTENSIONS.includes(extname(full))) {
        out.push(full);
      }
    } catch {
      //忽略无权限的路径
    }
  }

  return out;
}

/**
 *G45 ——注释里禁止emoji。*/
export const g45: Guard = {
  id: 'G45',
  name: '注释里禁止emoji',
  description: '注释只用文字说明，不要加三角形警告之类的装饰符号',
  severity: 'error',
  scope: 'packages',
  run(root) {
    const violations: string[] = [];

    for (const dir of ['packages', 'apps', 'tools', 'cli', 'libs']) {
      const base = join(root, dir);
      for (const file of collect(base)) {
        //测试文件排除（里面可能有故意造的emoji样例）
        const normalized = file.replace(/\\/g, '/');
        const name = normalized.split('/').pop() ?? normalized;
        if (name.includes('.test.') || name.includes('.spec.')) continue;

        violations.push(...checkFile(root, file));
      }
    }

    return violations;
  },
};
