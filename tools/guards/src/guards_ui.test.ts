/**
 * G29~G32 测试 —— UI 层的一致性护栏。
 *
 * ⚠️ **这四条护栏对应 B1~B6 建完组件后发现的真实漂移** ——
 *   · 16 处写死颜色（切主题时不变）
 *   · 10 个文件写死中文（只有中文用户能用）
 *   · 写死间距（各组件节奏不一致）
 *   · 可以绕过统一出口 import 内部 antd
 */

import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { g29, g30, g31, g32 } from './guards_ui';

/**
 * 建一个测试根目录。
 *
 * @param files 要写的文件（相对根目录的路径 → 内容）
 */
function makeRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'guards-ui-'));

  for (const [relPath, content] of Object.entries(files)) {
    const full = join(root, relPath);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }

  return root;
}

describe('G29 —— 禁止 import 内部 antd 出口', () => {
  it('正常情况通过', () => {
    const root = makeRoot({
      'apps/web/src/App.tsx': "import { Button } from '@scholarspace/ui';\n",
    });
    expect(g29.run(root)).toEqual([]);
  });

  it('⚠️ **import @scholarspace/ui/antd 时报错**', () => {
    const root = makeRoot({
      'apps/web/src/App.tsx': "import { Button } from '@scholarspace/ui/antd';\n",
    });
    const violations = g29.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('统一出口');
  });

  it('⚠️ **相对路径 import ../antd 时报错**', () => {
    const root = makeRoot({
      'apps/web/src/x/App.tsx': "import { Button } from '../antd';\n",
    });
    expect(g29.run(root)).toHaveLength(1);
  });

  it('⚠️ **ui 包自己可以 import（内部实现）**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx': "import { Button } from '../../antd';\n",
    });
    expect(g29.run(root)).toEqual([]);
  });

  it('⚠️ **注释里的 import 不算违规**', () => {
    const root = makeRoot({
      'apps/web/src/App.tsx': "// ⚠️ 不要这样写：import { Button } from '@scholarspace/ui/antd';\n",
    });
    expect(g29.run(root)).toEqual([]);
  });

  it('⚠️ **测试文件不算违规**', () => {
    const root = makeRoot({
      'apps/web/src/App.test.tsx': "import { Button } from '@scholarspace/ui/antd';\n",
    });
    expect(g29.run(root)).toEqual([]);
  });
});

describe('G30 —— 组件里禁止写死颜色', () => {
  it('用 CSS 变量时通过', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ color: 'var(--ant-color-primary)' }} />;\n",
    });
    expect(g30.run(root)).toEqual([]);
  });

  it('⚠️ **hex 颜色报错**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ color: '#ff0000' }} />;\n",
    });
    const violations = g30.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('#ff0000');
  });

  it('⚠️ **纯黑遮罩豁免**（UI 惯例，不是主题色）', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ background: 'rgba(0, 0, 0, 0.45)' }} />;\n",
    });
    expect(g30.run(root)).toEqual([]);
  });

  it('⚠️ **非纯黑 rgba 报错**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ background: 'rgba(255, 0, 0, 0.45)' }} />;\n",
    });
    expect(g30.run(root)).toHaveLength(1);
  });

  it('⚠️ **注释里的颜色不算违规**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        '// ⚠️ 别用 #ff0000，用 var(--ant-color-error)\nexport const A = () => null;\n',
    });
    expect(g30.run(root)).toEqual([]);
  });

  it('⚠️ **theme 目录不扫**（那里必须写颜色）', () => {
    const root = makeRoot({
      'packages/ui/src/theme/provider.tsx': "const color = '#ff0000';\n",
    });
    expect(g30.run(root)).toEqual([]);
  });
});

describe('G31 —— 组件里禁止写死中文文案', () => {
  it('纯英文时通过', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx': 'export const A = () => <div>Loading</div>;\n',
    });
    expect(g31.run(root)).toEqual([]);
  });

  it('⚠️ **中文文案报错**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx': 'export const A = () => <div>加载中</div>;\n',
    });
    const violations = g31.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('i18n');
  });

  it('⚠️ **注释里的中文不算违规**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx': '/** ⚠️ 这里显示「加载中」 */\nexport const A = () => null;\n',
    });
    expect(g31.run(root)).toEqual([]);
  });

  it('⚠️ **文件名类的不算**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx': "const name = '中文文档.pdf';\n",
    });
    expect(g31.run(root)).toEqual([]);
  });

  it('⚠️ **i18n 文案表目录不扫**（那里必须写中文）', () => {
    const root = makeRoot({
      'packages/ui/src/i18n/messages/zh-CN.ts': "export const m = { 'a.b.c': '加载中' };\n",
    });
    expect(g31.run(root)).toEqual([]);
  });
});

describe('G32 —— 组件里禁止写死间距', () => {
  it('用令牌时通过', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "import { space } from '../../tokens';\nexport const A = () => <div style={{ padding: space.lg }} />;\n",
    });
    expect(g32.run(root)).toEqual([]);
  });

  it('⚠️ **写死间距提醒**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ padding: '12px' }} />;\n",
    });
    const violations = g32.run(root);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('12px');
  });

  it('⚠️ **结构尺寸（宽度/高度）不提醒**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        'export const A = () => <div style={{ width: 320, height: 48 }} />;\n',
    });
    expect(g32.run(root)).toEqual([]);
  });

  it('⚠️ **border 宽度不提醒**', () => {
    const root = makeRoot({
      'packages/ui/src/react/x.tsx':
        "export const A = () => <div style={{ border: '1px solid red' }} />;\n",
    });
    expect(g32.run(root)).toEqual([]);
  });
});
