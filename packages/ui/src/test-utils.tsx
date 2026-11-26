/**
 * 测试辅助 —— 带 i18n Provider 的 render。
 *
 * ⚠️ **为什么需要** ——
 *   B7 之后组件里的文案全部走 i18n，
 *   ⚠️ **没有 Provider 时组件渲染的是 key 本身**（`ui.control.password.show`），
 *   ⚠️ **测试断言中文就会全部失败**。
 *
 * ✅ **解法** —— 提供一个默认包了 `I18nProvider` 的 render。
 *   ⚠️ **不强制每个测试都包** —— 简单组件测试还是用原生的 `render`。
 */

import { type RenderOptions, type RenderResult, render } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { I18nProvider } from './i18n/provider';

/** 测试用的默认语言。 */
export const TEST_LOCALE = 'zh-CN';

/**
 * 中文环境的 Provider 包装。
 *
 * ⚠️ **提到模块级** —— Biome 的 `noComponentHookFactories` 不允许
 * ⚠️ **在函数内部定义组件**（每次渲染都会创建新组件类型）。
 */
function ZhCnWrapper({ children }: { children: ReactNode }) {
  return <I18nProvider locale={TEST_LOCALE}>{children}</I18nProvider>;
}

/**
 * 英文环境的 Provider 包装。
 */
function EnUsWrapper({ children }: { children: ReactNode }) {
  return <I18nProvider locale="en-US">{children}</I18nProvider>;
}

/**
 * 带 i18n Provider 的 render（中文）。
 *
 * @param ui 要渲染的界面
 * @param options testing-library 的选项
 * @returns 渲染结果
 */
export function renderWithI18n(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult {
  return render(ui, { ...options, wrapper: ZhCnWrapper });
}

/**
 * 英文环境下的 render（测多语言时用）。
 *
 * @param ui 要渲染的界面
 * @param options testing-library 的选项
 * @returns 渲染结果
 */
export function renderWithI18nEn(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
): RenderResult {
  return render(ui, { ...options, wrapper: EnUsWrapper });
}
