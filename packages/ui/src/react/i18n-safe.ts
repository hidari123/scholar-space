/**
 * 安全版文案 hook —— **没有 Provider 时不抛错**。
 *
 * ⚠️ **为什么需要** ——
 *   `useTranslate()` 在没有 `I18nProvider` 时会**抛错**。
 *   ⚠️ **但组件库里的组件不该因为宿主没包 Provider 就整个崩掉** ——
 *   ⚠️ **单元测试也是这个问题**（每个测试都要包 Provider 太烦）。
 *
 * ✅ **行为** ——
 *   · 有 Provider → 正常解析（含变量插值）
 *   · 没有 → **返回 key 本身**
 *     ⚠️ **这样开发时一眼能看出「这个词没翻译」**，
 *     而不是看到空白或 undefined。
 */

import { useContext } from 'react';

import { I18nContext } from '../i18n/provider';
import type { MessageVars } from '../i18n/resolver';

/**
 * 安全版文案解析函数。
 *
 * @returns 解析函数；无 Provider 时返回 key 本身
 */
export function useSafeTranslate(): (key: string, vars?: MessageVars) => string {
  const context = useContext(I18nContext);

  // ⚠️ **没有 Provider** —— 返回 key 本身（一眼看出缺翻译）
  if (!context) return (key: string) => key;

  return context.t;
}
