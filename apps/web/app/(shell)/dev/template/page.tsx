'use client';

/* *
 * 模板层实验室。
 *
 * 设计实验室页是 client 组件——
 * 它们大量用 useState（交互演示），
 * 但 SSR 阶段依然会渲染出完整 HTML。
 */

import { TemplateLab } from '../../../../src/screens/dev/TemplateLab';

export default function Page() {
  return <TemplateLab />;
}
