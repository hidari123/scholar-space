'use client';

/**
 * 原子规范。
 *
 * 设计实验室页是 client 组件 ——
 * 它们大量用 useState（交互演示），
 * 但 SSR 阶段依然会渲染出完整 HTML。
 */

import AtomsPage from '../../../../src/screens/dev/AtomsPage';

export default function Page() {
  return <AtomsPage />;
}
