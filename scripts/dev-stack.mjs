#!/usr/bin/env node
/**
 * 本地开发编排 —— 一条命令起全套后端 + 前端。
 *
 * ⚠️ **为什么要这个** ——
 *    各服务分散在 6 个仓、各有各的 venv、各有各的入口 ——
 *    本地跑起来全靠记忆端口和命令。
 *
 * ⚠️ **只起「有 HTTP 层」的包** ——
 *    B 类底座里只有 `auth` 有 `interfaces/` 层；
 *    `llm` / `events` / `storage` / `billing` / `federation`
 *    是**纯库**（被别的服务 import，不是独立部署）。
 *    ⚠️ **别为了「看起来全」而去起它们** —— 没有 app.py。
 *
 * 用法：
 *   node scripts/dev-stack.mjs              # 起全套
 *   node scripts/dev-stack.mjs --only web   # 只起前端
 *   node scripts/dev-stack.mjs --list       # 看有哪些服务
 */

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '..');
const workRoot = resolve(repoRoot, '..');

/** ⚠️ **端口规划** —— 各服务不冲突，且和前端隔开。 */
const PORTS = {
  auth: 8001,
  identity: 8011,
  paper: 8012,
  slides: 8013,
  orchestra: 8014,
  gateway: 8080,
  web: 5199,
};

/**
 * 有 HTTP 层的服务。
 *
 * ⚠️ **`app` 是 FastAPI 的 `module:attr` 形式** ——
 *    `--factory` 表示后面跟的是工厂函数。
 */
const SERVICES = [
  {
    name: 'auth',
    label: '鉴权/管理员',
    cwd: join(repoRoot, 'packages', 'services', 'auth'),
    app: 'scholar_auth.interfaces.app:create_app',
    port: PORTS.auth,
  },
  {
    name: 'identity',
    label: '登录注册',
    cwd: join(workRoot, 'scholarspace-identity', 'libs', 'identity-http'),
    app: 'identity_http.app:create_app',
    port: PORTS.identity,
  },
  {
    name: 'paper',
    label: '论文库',
    cwd: join(workRoot, 'scholarspace-paper', 'libs', 'paper-http'),
    app: 'paper_http.app:create_app',
    port: PORTS.paper,
  },
  {
    name: 'slides',
    label: '演示文稿',
    cwd: join(workRoot, 'scholarspace-slides', 'libs', 'slides-http'),
    app: 'slides_http.app:create_app',
    port: PORTS.slides,
  },
  {
    name: 'orchestra',
    label: '编排',
    cwd: join(workRoot, 'scholarspace-orchestra', 'libs', 'orchestra-http'),
    app: 'orchestra_http.app:create_app',
    port: PORTS.orchestra,
  },
];

/**
 * 纯库服务（没有 HTTP 层，被别的服务 import）。
 *
 * ⚠️ **列出来是为了「别忘了它们」** ——
 *    改这些包的时候要重启依赖它们的服务。
 */
const LIBRARIES = [
  { name: 'llm', label: '模型网关', usedBy: 'orchestra（生成）/ slides（大纲）' },
  { name: 'events', label: '事件总线', usedBy: 'orchestra（SSE 推送）' },
  { name: 'storage', label: '对象存储', usedBy: 'paper（全文）/ slides（导出）' },
  { name: 'billing', label: '计费账本', usedBy: '⚠️ 还没被任何服务接' },
  { name: 'federation', label: '联邦', usedBy: 'community（还没 HTTP 层）' },
];

/** 找 Python 解释器。 */
function findPython(cwd) {
  for (const candidate of [
    join(cwd, '.venv', 'Scripts', 'python.exe'),
    join(cwd, '.venv', 'bin', 'python'),
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function printUsage() {
  console.log(`
本地开发编排

用法：
  node scripts/dev-stack.mjs                起全套后端 + 前端
  node scripts/dev-stack.mjs --only <名字>   只起指定的（多个用逗号分隔）
  node scripts/dev-stack.mjs --list          列出所有服务
  node scripts/dev-stack.mjs --skip <名字>   跳过指定的

端口规划：
${Object.entries(PORTS)
  .map(([name, port]) => `  ${name.padEnd(12)} ${port}`)
  .join('\n')}
`);
}

function listServices() {
  console.log('\n可启动的服务（有 HTTP 层）：');
  for (const service of SERVICES) {
    const python = findPython(service.cwd);
    const mark = python ? '✅' : '❌ 无 venv';
    console.log(
      `  ${mark} ${service.name.padEnd(12)} ${String(service.port).padEnd(6)} ${service.label}`,
    );
  }
  console.log(`  ✅ web           ${PORTS.web}    主站前端（集成壳）`);

  console.log('\n纯库服务（没有 HTTP 层，被 import 使用）：');
  for (const lib of LIBRARIES) {
    console.log(`  ·  ${lib.name.padEnd(12)} ${' '.repeat(6)}${lib.label} — ${lib.usedBy}`);
  }
  console.log('');
}

function startService(service) {
  const python = findPython(service.cwd);

  if (!python) {
    console.error(
      `❌ ${service.name}: 找不到 venv（${service.cwd}）\n   先跑：node scripts/install-http-extra.mjs`,
    );
    return null;
  }

  console.log(`▶ 启动 ${service.name} (${service.label}) — 端口 ${service.port}`);

  const child = spawn(
    python,
    ['-m', 'uvicorn', service.app, '--factory', '--port', String(service.port), '--host', '127.0.0.1'],
    {
      cwd: service.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUNBUFFERED: '1' },
    },
  );

  const prefix = `[${service.name}]`;
  const forward = (stream) => {
    stream.on('data', (chunk) => {
      for (const line of chunk.toString().split('\n')) {
        if (line.trim()) console.log(`${prefix} ${line}`);
      }
    });
  };
  forward(child.stdout);
  forward(child.stderr);

  child.on('exit', (code) => {
    console.error(`${prefix} 退出（code=${code}）`);
  });

  return child;
}

function startWeb() {
  const webDir = join(repoRoot, 'apps', 'web');
  const npmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

  console.log(`▶ 启动 web (主站前端) — 端口 ${PORTS.web}`);

  const child = spawn(npmCmd, ['run', 'dev'], {
    cwd: webDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, VITE_DEV_PORT: String(PORTS.web) },
  });

  return child;
}

// ══════════════════════════════════════════════════════
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  printUsage();
  process.exit(0);
}

if (args.includes('--list')) {
  listServices();
  process.exit(0);
}

const onlyIndex = args.indexOf('--only');
const skipIndex = args.indexOf('--skip');

const only = onlyIndex >= 0 ? (args[onlyIndex + 1] ?? '').split(',') : null;
const skip = skipIndex >= 0 ? (args[skipIndex + 1] ?? '').split(',') : [];

const children = [];

for (const service of SERVICES) {
  if (only && !only.includes(service.name)) continue;
  if (skip.includes(service.name)) continue;

  const child = startService(service);
  if (child) children.push(child);
}

// ⚠️ **前端只在没指定 --only 时起** ——
//    `--only paper` 明显只是想看后端。
if (!only) {
  const web = startWeb();
  if (web) children.push(web);
}

console.log('');
console.log('─'.repeat(60));
console.log(`已启动 ${children.length} 个进程。Ctrl+C 全部停止。`);
console.log('─'.repeat(60));
console.log(`  主站前端   http://localhost:${PORTS.web}`);
console.log('');

const shutdown = () => {
  console.log('\n停止所有进程…');
  for (const child of children) {
    try {
      child.kill();
    } catch {
      // ⚠️ 已经死了就忽略
    }
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
