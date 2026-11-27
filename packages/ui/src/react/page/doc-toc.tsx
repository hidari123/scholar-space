/**
 * ⭐ **文档目录（TOC）** —— 站点级的「固定左侧栏」。
 *
 * ⚠️ **⚠️ 为什么做成「独立的组件」而不是「写在 DocPage 里」** ——
 *   ⚠️ **用户：「目录需要固定在左侧，所有的目录都需要固定哈」** ——
 *   ⚠️ **⚠️ 意思是：⚠️ **所有文档页共用同一个左侧栏**，
 *   ⚠️ **⚠️ 而不是每个页面各自在正文里塞一个 TOC**。
 *   ✅ **这个组件被站点外壳（`SiteShell`）持有**，
 *   ⚠️ **⚠️ 路由切换时它不卸载**，⚠️ **位置永远不变**。
 *
 * ⚠️ **⚠️ 为什么 active 态「不要圆角」** ——
 *   ⚠️ **用户明确要求**：「所有的 active 的竖线都不要加 border-radios」。
 *   ⚠️ **原因**：⚠️ **左侧竖线是「连续的指示器」**，
 *   ⚠️ **⚠️ 一旦某一项有圆角 + 背景，⚠️ **竖线就会「断开」**，
 *   ⚠️ **⚠️ 看起来像「渲染错误」而不是「设计」**。
 *   ✅ **active = 竖线变主色 + 文字变主色 + 字重加深**，⚠️ **绝不加圆角/背景**。
 */

'use client';

import { useEffect, useState } from 'react';
import { useSafeTranslate } from '../i18n-safe';

/** 一个目录项。 */
export interface DocTocItem {
  /** 锚点 id（对应 section 的 id）。 */
  id: string;
  /** 显示文案。 */
  title: string;
}

export interface DocTocProps {
  /** 目录项。 */
  items: DocTocItem[];
  /** 当前激活项（⚠️ **受控**）。 */
  activeId?: string | undefined;
  /** 点击某项。 */
  onSelect?: (id: string) => void;
  /** ⚠️ **是否是「站点级」的固定侧栏**（⚠️ **⚠️ **外观不同**）。 */
  variant?: 'inline' | 'rail' | undefined;
  className?: string | undefined;
}

/**
 * ⭐ **目录** —— 两种形态：
 * · `inline` —— ⭐ **放在正文里**（⚠️ **窄屏时隐藏**）
 * · `rail` —— ⭐ **站点级的固定左栏**（⚠️ **宽屏时显示**）
 */
export function DocToc({ items, activeId, onSelect, variant = 'inline', className }: DocTocProps) {
  const t = useSafeTranslate();

  return (
    <nav
      aria-label={t('ui.doc.toc')}
      className={[
        variant === 'rail' ? 'hidden xl:block' : 'hidden lg:block',
        'shrink-0',
        variant === 'rail' ? 'w-[212px]' : 'w-[180px]',
        className ?? '',
      ].join(' ')}
    >
      <div className="text-caption font-semibold ss-text-tertiary mb-3 tracking-wide">
        {t('ui.doc.toc')}
      </div>

      {/*
        ⚠️ **⭐ 竖线容器** ——
        ⚠️ **⚠️ 关键：⚠️ **竖线是「整条连续的」**，
        ⚠️ **⚠️ 每项的 `border-l` 只负责「自己的那一段颜色」**。
        ⚠️ **⚠️ 所以「激活项」⚠️ **不能加圆角/背景** ——
        ⚠️ **⚠️ 否则竖线会「断开」**（⚠️ **用户明确要求**）。
      */}
      {/* ⚠️ **⚠️ `list-none` + `pl-0`** ——
          ⚠️ **⚠️ 因为 Tailwind 的 preflight 被我们关掉了**，
          ⚠️ **⚠️ `<ul>` 保留了浏览器默认的「项目符号 + 左内边距」**，
          ⚠️ **⚠️ 结果：目录前面有「·」，⚠️ **而且比标题右移 40px**。
          ⚠️ **⚠️ `list-none` 只改 list-style，⚠️ **⚠️ 还得显式 `pl-0`**。 */}
      <ul className="flex flex-col list-none pl-0 m-0">
        {items.map((item) => {
          const active = item.id === activeId;

          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => onSelect?.(item.id)}
                aria-current={active ? 'location' : undefined}
                className={[
                  'block py-1.5 pl-3 text-small no-underline',
                  'border-l-2 transition-colors duration-200',
                  // ⚠️ **⚠️ active：⚠️ **只有竖线 + 文字色**，
                  // ⚠️ **⚠️ 绝不加 `rounded-*`，⚠️ **也绝不加背景**。
                  active
                    ? 'border-primary text-primary font-semibold'
                    : 'border-transparent ss-text-secondary hover:text-primary hover:border-primary/40',
                ].join(' ')}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * ⭐ **滚动跟随** —— ⚠️ **滚动时自动高亮当前章节**。
 *
 * ⚠️ **⚠️ 为什么需要** —— ⚠️ **用户滚到一半时，
 * ⚠️ **⚠️ 不知道自己在哪一节**，⚠️ **目录不跟着动会很迷惘**。
 */
export function useScrollSpy(ids: string[], offset = 120): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0]);

  useEffect(() => {
    if (ids.length === 0) return;

    const onScroll = () => {
      // ⚠️ **找到「最后一个已经越过 offset 的章节」**
      let current: string | undefined;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      // ⚠️ **⚠️ 如果一个都没越过（⚠️ **在页面最顶部**），
      // ⚠️ **⚠️ 高亮第一个** —— ⚠️ **不然目录会「全灭」**。
      setActive(current ?? ids[0]);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids, offset]);

  return active;
}
