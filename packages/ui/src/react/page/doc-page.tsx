/**
 * ⭐ **信息页骨架** —— 帮助 / 隐私 / 服务条款 等共用。
 *
 * ⚠️ **⚠️ 为什么放在 UI 包** ——
 *   ⚠️ **6 个独立站都要这类页面** ——
 *   ⚠️ **⚠️ 如果每个站自己写，⚠️ **6 个站做出 6 种样子**。
 *   ✅ **统一在这里** —— ⚠️ **各站只传内容**。
 *
 * ⚠️ **设计要点** ——
 * · ⭐ **目录侧栏**（sticky）—— ⚠️ **长文档能快速跳转**
 * · ⭐ **标题渐变字** —— ⚠️ **大标题才有质感**
 * · ⭐ **章节卡片** —— ⚠️ **有边框 + 悬停浮起**
 * · ⭐ **更新日期** —— ⚠️ **法律页面必须有**
 */

import { useState } from 'react';
import { IconChevronDown } from '../atomic/icons';
import { useSafeTranslate } from '../i18n-safe';

export interface DocSection {
  /** 章节 id（用于锚点）。 */
  id: string;
  /** 章节标题。 */
  title: string;
  /** 章节内容（段落数组）。 */
  paragraphs: string[];
  /** 可选的列表项。 */
  items?: string[] | undefined;
}

export interface DocPageProps {
  /** 页面标题。 */
  title: string;
  /** 副标题/一句话说明。 */
  subtitle?: string | undefined;
  /** 更新时间（ISO 字符串）。 */
  updatedAt?: string | undefined;
  /** 章节列表。 */
  sections: DocSection[];
  /** 底部提示（⚠️ **比如「有问题联系我们」**）。 */
  footer?: string | undefined;
  className?: string | undefined;
}

/**
 * ⭐ 信息页 —— **帮助 / 隐私 / 条款** 的统一版式。
 */
export function DocPage({ title, subtitle, updatedAt, sections, footer, className }: DocPageProps) {
  // ⚠️ **当前章节**（滚动高亮）
  // ⚠️ **⚠️ 文案要走 i18n** —— ⚠️ **G31 护栏会拦写死的中文**。
  const t = useSafeTranslate();

  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  return (
    <div className={`mx-auto max-w-[880px] ${className ?? ''}`}>
      {/* ⚠️ **头部** */}
      <header className="mb-8">
        <h1 className="text-heading font-bold ss-gradient-text">{title}</h1>
        {subtitle ? <p className="mt-2 text-body-lg ss-text-secondary">{subtitle}</p> : null}
        {updatedAt ? (
          <p className="mt-3 text-caption ss-text-tertiary">
            {/* ⚠️ **i18n** —— ⚠️ **插值用 `{{date}}` 占位** */}
            {t('ui.doc.updatedAt', { date: updatedAt })}
          </p>
        ) : null}
      </header>

      <div className="flex gap-8 items-start">
        {/* ⚠️ **⭐ 目录侧栏** —— sticky */}
        <nav
          aria-label={t('ui.doc.toc')}
          className="hidden lg:block w-[180px] shrink-0 sticky top-[80px]"
        >
          <div className="text-caption font-semibold ss-text-tertiary mb-2 tracking-wide">
            {t('ui.doc.toc')}
          </div>
          <ul className="flex flex-col gap-0.5">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={() => setActiveId(section.id)}
                  className={[
                    'block py-1.5 pl-3 rounded-control text-small no-underline',
                    'border-l-2 transition-colors duration-200',
                    activeId === section.id
                      ? 'border-primary text-primary font-medium bg-primary-bg'
                      : 'border-transparent ss-text-secondary hover:text-primary',
                  ].join(' ')}
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ⚠️ **正文** */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-[80px] rounded-card p-6
                         ss-surface-container ss-border-subtle ss-shadow-resting
                         ss-hover-lift"
            >
              <h2 className="text-title font-semibold mb-3">{section.title}</h2>

              <div className="flex flex-col gap-3">
                {/* ⚠️ **⚠️ key 用「内容」而不是下标** ——
                    ⚠️ **Biome 的 `noArrayIndexKey` 禁止下标**，
                    ⚠️ **而且下标确实会随列表变化导致状态错位**。 */}
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="text-body ss-text-secondary leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {section.items && section.items.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-2">
                  {section.items.map((item) => (
                    <li
                      key={item.slice(0, 40)}
                      className="flex items-start gap-2 text-body ss-text-secondary"
                    >
                      <span aria-hidden className="text-primary mt-0.5">
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          {/* ⚠️ **底部提示** */}
          {footer ? (
            <div className="mt-2 rounded-card p-5 ss-surface-sunken ss-border-subtle">
              <p className="text-body ss-text-secondary leading-relaxed">{footer}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * ⭐ **折叠面板** —— 信息页里「常见问题」用。
 */
export function DocAccordion({
  items,
  className,
}: {
  /** 折叠项。 */
  items: { question: string; answer: string }[];
  className?: string | undefined;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div
            key={item.question.slice(0, 40)}
            className="rounded-card ss-surface-container ss-border-subtle overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : index)}
              aria-expanded={open}
              className="w-full flex items-center justify-between gap-3 px-5 py-4
                         bg-transparent border-none cursor-pointer text-left
                         ss-interactive hover:bg-surface-hover"
            >
              <span className="text-body font-medium">{item.question}</span>
              <span
                aria-hidden
                className="shrink-0 ss-text-tertiary transition-transform duration-200"
                style={{ transform: open ? 'rotate(180deg)' : 'none' }}
              >
                <IconChevronDown size={16} />
              </span>
            </button>

            {open ? (
              <div className="px-5 pb-4">
                <p className="text-body ss-text-secondary leading-relaxed">{item.answer}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
