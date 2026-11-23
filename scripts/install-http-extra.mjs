#!/usr/bin/env node
/**
 * 给所有需要起 HTTP 服务的包装上运行依赖。
 *
 * ⚠️ **为什么需要** ——
 *    FastAPI/uvicorn 在一部分包里是**可选依赖**（领域层不需要），
 *    所以 `uv pip install -e ".[dev]"` 之后跑不了 uvicorn。
 *
 * ⚠️ **两种情况** ——
 *    ① 有 `[http]` extra 的包 → 装 `.[http]`
 *    ② 没有的（events/billing/federation/独立仓的 *-http）→
 *       它们的 HTTP 依赖应该直接装
 *
 * ⚠️ **只影响本仓和子仓** —— 不动全局 Python。
 *
 * 用法：node scripts/install-http-extra.mjs
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '..');
const workRoot = resolve(repoRoot, '..');

/** 需要能起 HTTP 的包。 */
const PACKAGES = [
  join(repoRoot, 'packages', 'services', 'auth'),
  join(repoRoot, 'packages', 'services', 'llm'),
  join(repoRoot, 'packages', 'services', 'events'),
  join(repoRoot, 'packages', 'services', 'storage'),
  join(repoRoot, 'packages', 'services', 'billing'),
  join(repoRoot, 'packages', 'services', 'federation'),
  join(repoRoot, 'apps', 'gateway'),
  join(workRoot, 'scholarspace-identity', 'libs', 'identity-http'),
  join(workRoot, 'scholarspace-paper', 'libs', 'paper-http'),
  join(workRoot, 'scholarspace-slides', 'libs', 'slides-http'),
  join(workRoot, 'scholarspace-orchestra', 'libs', 'orchestra-http'),
];

const UV = join(
  process.env.USERPROFILE ?? process.env.HOME ?? '',
  'AppData',
  'Local',
  'Programs',
  'Python',
  'Python313',
  'Scripts',
  'uv.exe',
);

const uvCommand = existsSync(UV) ? UV : 'uv';

/**
 * 这个包有没有 `[http]` extra。
 *
 * ⚠️ **用正则而不是 TOML 解析** ——
 *    就为了一个布尔值不值得引依赖。
 */
function hasHttpExtra(pkgDir) {
  const content = readFileSync(join(pkgDir, 'pyproject.toml'), 'utf8');
  return /^http\s*=\s*\[/m.test(content);
}

/** 跑 uv pip install。 */
function uvInstall(pkgDir, venvPython, specs) {
  return spawnSync(uvCommand, ['pip', 'install', '--python', venvPython, ...specs], {
    cwd: pkgDir,
    stdio: 'inherit',
  });
}

for (const pkg of PACKAGES) {
  if (!existsSync(pkg)) {
    console.log(`[SKIP] ${pkg} —— 不存在`);
    continue;
  }

  const venvPython = join(pkg, '.venv', 'Scripts', 'python.exe');
  if (!existsSync(venvPython)) {
    console.log(`[SKIP] ${pkg} —— 没有 venv`);
    continue;
  }

  const label = pkg.replace(workRoot, '..');
  console.log(`▶ ${label}`);

  // ── ① 装包自己的依赖 ────────────────────────────
  if (hasHttpExtra(pkg)) {
    uvInstall(pkg, venvPython, ['-e', '.[http]']);
  } else {
    // ⚠️ **没有 extra 的包** ——
    //    HTTP 依赖要么已经在 dependencies 里，要么根本没声明。
    uvInstall(pkg, venvPython, ['-e', '.']);
  }

  // ── ② 保证 uvicorn + fastapi 在 ─────────────────
  // ⚠️ **这是兜底** —— 有些包的 pyproject 漏声明了 HTTP 依赖。
  const probe = spawnSync(
    venvPython,
    ['-c', 'import uvicorn, fastapi'],
    { stdio: 'ignore' },
  );

  if (probe.status !== 0) {
    console.log('   ↻ 补装 uvicorn + fastapi');
    uvInstall(pkg, venvPython, ['uvicorn[standard]', 'fastapi', 'pydantic>=2.9']);
  }

  const verify = spawnSync(
    venvPython,
    ['-c', 'import uvicorn, fastapi'],
    { stdio: 'ignore' },
  );

  console.log(verify.status === 0 ? '   ✅' : '   ❌ 仍然缺依赖');
}

console.log('\n完成。');
