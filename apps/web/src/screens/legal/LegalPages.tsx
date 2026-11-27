'use client';

/**
 * ⭐ **静态信息页** —— 帮助 / 隐私 / 服务条款。
 *
 * ⚠️ **⚠️ 为什么要「一个文件三个页面」** ——
 *   ⚠️ **三页的版式完全一样**（⚠️ **用 `DocPage` 骨架**），
 *   ⚠️ **⚠️ 分成三个文件会重复三遍**。
 *   ✅ **一个文件 + 三份内容数据**。
 *
 * ⚠️ **⚠️ 内容是「占位」** ——
 *   ⚠️ **⚠️ 法律条款必须由法务起草**，⚠️ **这里只给结构和示例**。
 *   ⚠️ **上线前必须替换**（⚠️ **见文件末尾的 TODO**）。
 */

import { DocAccordion, DocPage, useTranslate } from '@scholarspace/ui';

/**
 * ⭐ 帮助中心。
 */
export function HelpPage() {
  const t = useTranslate();

  return (
    <div className="mx-auto max-w-[880px]">
      <DocPage
        title={t('app.help.title')}
        subtitle={t('app.help.subtitle')}
        updatedAt="2026-11-20"
        sections={[
          {
            id: 'start',
            title: t('app.help.start.title'),
            paragraphs: [t('app.help.start.body')],
            items: [
              t('app.help.start.item1'),
              t('app.help.start.item2'),
              t('app.help.start.item3'),
            ],
          },
          {
            id: 'sites',
            title: t('app.help.sites.title'),
            paragraphs: [t('app.help.sites.body')],
          },
          {
            id: 'account',
            title: t('app.help.account.title'),
            paragraphs: [t('app.help.account.body')],
          },
          {
            id: 'contact',
            title: t('app.help.contact.title'),
            paragraphs: [t('app.help.contact.body')],
          },
        ]}
      />

      {/* ⚠️ **⭐ 常见问题** —— 折叠面板 */}
      <div className="mt-8">
        <h2 className="text-title font-semibold mb-3">{t('app.help.faq.title')}</h2>
        <DocAccordion
          items={[
            {
              question: t('app.help.faq.q1'),
              answer: t('app.help.faq.a1'),
            },
            {
              question: t('app.help.faq.q2'),
              answer: t('app.help.faq.a2'),
            },
            {
              question: t('app.help.faq.q3'),
              answer: t('app.help.faq.a3'),
            },
          ]}
        />
      </div>
    </div>
  );
}

/**
 * ⭐ 隐私政策。
 */
export function PrivacyPage() {
  const t = useTranslate();

  return (
    <DocPage
      title={t('app.privacy.title')}
      subtitle={t('app.privacy.subtitle')}
      updatedAt="2026-11-20"
      sections={[
        {
          id: 'collect',
          title: t('app.privacy.collect.title'),
          paragraphs: [t('app.privacy.collect.body')],
          items: [
            t('app.privacy.collect.item1'),
            t('app.privacy.collect.item2'),
            t('app.privacy.collect.item3'),
          ],
        },
        {
          id: 'usage',
          title: t('app.privacy.usage.title'),
          paragraphs: [t('app.privacy.usage.body')],
        },
        {
          id: 'storage',
          title: t('app.privacy.storage.title'),
          paragraphs: [t('app.privacy.storage.body')],
        },
        {
          id: 'rights',
          title: t('app.privacy.rights.title'),
          paragraphs: [t('app.privacy.rights.body')],
        },
        {
          id: 'contact',
          title: t('app.privacy.contact.title'),
          paragraphs: [t('app.privacy.contact.body')],
        },
      ]}
      footer={t('app.privacy.footer')}
    />
  );
}

/**
 * ⭐ 服务条款。
 */
export function TermsPage() {
  const t = useTranslate();

  return (
    <DocPage
      title={t('app.terms.title')}
      subtitle={t('app.terms.subtitle')}
      updatedAt="2026-11-20"
      sections={[
        {
          id: 'accept',
          title: t('app.terms.accept.title'),
          paragraphs: [t('app.terms.accept.body')],
        },
        {
          id: 'account',
          title: t('app.terms.account.title'),
          paragraphs: [t('app.terms.account.body')],
          items: [t('app.terms.account.item1'), t('app.terms.account.item2')],
        },
        {
          id: 'content',
          title: t('app.terms.content.title'),
          paragraphs: [t('app.terms.content.body')],
        },
        {
          id: 'license',
          title: t('app.terms.license.title'),
          paragraphs: [t('app.terms.license.body')],
        },
        {
          id: 'liability',
          title: t('app.terms.liability.title'),
          paragraphs: [t('app.terms.liability.body')],
        },
        {
          id: 'changes',
          title: t('app.terms.changes.title'),
          paragraphs: [t('app.terms.changes.body')],
        },
      ]}
      footer={t('app.terms.footer')}
    />
  );
}

// ⚠️ **⚠️ TODO** —— ⚠️ **上线前必须让法务替换全部条款内容**。
// ⚠️ **⚠️ 现在的文案只是「示例」，⚠️ **不构成有效条款**。
