/**
 * 猸?**淇℃伅椤甸鏋?* 鈥斺€?甯姪 / 闅愮 / 鏈嶅姟鏉℃ 绛夊叡鐢ㄣ€? *
 * 鈿狅笍 **鈿狅笍 涓轰粈涔堟斁鍦?UI 鍖?* 鈥斺€? *   鈿狅笍 **6 涓嫭绔嬬珯閮借杩欑被椤甸潰** 鈥斺€? *   鈿狅笍 **鈿狅笍 濡傛灉姣忎釜绔欒嚜宸卞啓锛屸殸锔?**6 涓珯鍋氬嚭 6 绉嶆牱瀛?*銆? *   鉁?**缁熶竴鍦ㄨ繖閲?* 鈥斺€?鈿狅笍 **鍚勭珯鍙紶鍐呭**銆? *
 * 鈿狅笍 **璁捐瑕佺偣** 鈥斺€? * 路 猸?**鐩綍渚ф爮**锛坰ticky锛夆€斺€?鈿狅笍 **闀挎枃妗ｈ兘蹇€熻烦杞?*
 * 路 猸?**鏍囬娓愬彉瀛?* 鈥斺€?鈿狅笍 **澶ф爣棰樻墠鏈夎川鎰?*
 * 路 猸?**绔犺妭鍗＄墖** 鈥斺€?鈿狅笍 **鏈夎竟妗?+ 鎮仠娴捣**
 * 路 猸?**鏇存柊鏃ユ湡** 鈥斺€?鈿狅笍 **娉曞緥椤甸潰蹇呴』鏈?*
 */

'use client';

import { useMemo, useState } from 'react';
import { IconChevronDown } from '../atomic/icons';
import { useSafeTranslate } from '../i18n-safe';
import { DocToc, useScrollSpy } from './doc-toc';

export interface DocSection {
  /** 绔犺妭 id锛堢敤浜庨敋鐐癸級銆?*/
  id: string;
  /** 绔犺妭鏍囬銆?*/
  title: string;
  /** 绔犺妭鍐呭锛堟钀芥暟缁勶級銆?*/
  paragraphs: string[];
  /** 鍙€夌殑鍒楄〃椤广€?*/
  items?: string[] | undefined;
}

export interface DocPageProps {
  /** 椤甸潰鏍囬銆?*/
  title: string;
  /** 鍓爣棰?涓€鍙ヨ瘽璇存槑銆?*/
  subtitle?: string | undefined;
  /** 鏇存柊鏃堕棿锛圛SO 瀛楃涓诧級銆?*/
  updatedAt?: string | undefined;
  /** 绔犺妭鍒楄〃銆?*/
  sections: DocSection[];
  /** 搴曢儴鎻愮ず锛堚殸锔?**姣斿銆屾湁闂鑱旂郴鎴戜滑銆?*锛夈€?*/
  footer?: string | undefined;
  className?: string | undefined;
}

/**
 * 猸?淇℃伅椤?鈥斺€?**甯姪 / 闅愮 / 鏉℃** 鐨勭粺涓€鐗堝紡銆? */
export function DocPage({ title, subtitle, updatedAt, sections, footer, className }: DocPageProps) {
  // 鈿狅笍 **褰撳墠绔犺妭**锛堟粴鍔ㄩ珮浜級
  // ⚠️ **文案要走 i18n** —— ⚠️ **G31 护栏会拦写死的中文**。
  const t = useSafeTranslate();

  // ⚠️ **⭐ 当前章节** —— ⚠️ **滚动时自动跟随**。
  // ⚠️ **⚠️ `useScrollSpy` 的 ids 要「稳定引用」**，
  // ⚠️ **⚠️ 否则每次渲染都会重建 effect**（⚠️ **⚠️ 会一直重绑事件**）。
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections]);
  const activeId = useScrollSpy(sectionIds);

  return (
    <div className={`mx-auto max-w-[760px] ${className ?? ''}`}>
      {/* 鈿狅笍 **澶撮儴** */}
      <header className="mb-10">
        <h1 className="text-heading font-bold ss-gradient-text">{title}</h1>
        {subtitle ? <p className="mt-2 text-body-lg ss-text-secondary">{subtitle}</p> : null}
        {updatedAt ? (
          <p className="mt-3 text-caption ss-text-tertiary">
            {/* 鈿狅笍 **i18n** 鈥斺€?鈿狅笍 **鎻掑€肩敤 `{{date}}` 鍗犱綅** */}
            {t('ui.doc.updatedAt', { date: updatedAt })}
          </p>
        ) : null}
      </header>

      {/* 鈿狅笍 **猸?鐩綍** 鈥斺€?          鈿狅笍 **鈿狅笍 鐢?`DocToc` 缁勪欢**锛堚殸锔?**鍜岀珯鐐圭骇宸︽爮鍏辩敤鍚屼竴濂楁牱寮?*锛夛紝
          鈿狅笍 **鈿狅笍 杩欐牱銆屽唴宓岀洰褰曘€嶅拰銆屽浐瀹氬乏鏍忋€嶁殸锔?**闀垮緱涓€鏍?*銆?*/}
      {/* ⚠️ **⭐ 目录** ——
          ⚠️ **⚠️ `pl-0` —— ⚠️ **目录要和下面的「章节标题」左边缘对齐**，
          ⚠️ **⚠️ 否则看起来像「缩进了一层」**。 */}
      <DocToc
        items={sections.map((section) => ({ id: section.id, title: section.title }))}
        {...(activeId ? { activeId } : {})}
        variant="inline"
        className="mb-10 pl-0"
      />

      {/* 鈿狅笍 **猸?姝ｆ枃** 鈥斺€?          鈿狅笍 **鈿狅笍 涓嶅啀濂椼€屽崱鐗囥€?* 鈥斺€?          鈿狅笍 **涓€鍫嗗甫杈规鐨勫崱鐗囧爢鍦ㄤ竴璧峰緢閲?*锛堚殸锔?**鐢ㄦ埛锛氥€屾潯娆惧崱鐗囧お涓戜簡銆?*锛夈€?          鉁?**鏀规垚銆屾棤杈规鐨勬鏂囨祦銆?* 鈥斺€?          鈿狅笍 **杩欐槸 Notion / Stripe / Vercel 鏂囨。鐨勫仛娉?*锛?          鈿狅笍 **绔犺妭涔嬮棿闈犮€岀暀鐧?+ 鏍囬銆嶅垎闅?*锛屸殸锔?**涓嶉潬杈规**銆?          鈿狅笍 **鈿狅笍 浣嗘瘡涓珷鑺備繚鐣欎竴涓€屽乏渚х珫绾?+ 鎮仠娴捣銆?*锛屸殸锔?**榧犳爣鎵繃鏃惰兘鎰熺煡鍒拌竟鐣?*銆?*/}
      <div className="flex flex-col gap-12">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-[88px] group relative">
            {/* 鈿狅笍 **猸?绔犺妭閿氱偣绾?* 鈥斺€?鈿狅笍 **鎮仠鏃舵诞鐜?*锛堚殸锔?**浣庤皟浣嗗彲鎰熺煡**锛?*/}
            <span
              aria-hidden
              className="absolute left-[-20px] top-1 bottom-0 w-[2px] rounded-full
                         opacity-0 transition-opacity duration-200
                         group-hover:opacity-100"
              style={{ backgroundImage: 'var(--gradient-primary)' }}
            />

            <h2 className="text-title font-semibold mb-4">{section.title}</h2>

            <div className="flex flex-col gap-4">
              {/* 鈿狅笍 **鈿狅笍 key 鐢ㄣ€屽唴瀹广€嶈€屼笉鏄笅鏍?* 鈥斺€?                    鈿狅笍 **Biome 鐨?`noArrayIndexKey` 绂佹涓嬫爣**锛?                    鈿狅笍 **鑰屼笖涓嬫爣纭疄浼氶殢鍒楄〃鍙樺寲瀵艰嚧鐘舵€侀敊浣?*銆?*/}
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="text-body text-primary leading-[1.85]">
                  {paragraph}
                </p>
              ))}
            </div>

            {section.items && section.items.length > 0 ? (
              <ul className="mt-5 flex flex-col gap-3">
                {section.items.map((item) => (
                  <li
                    key={item.slice(0, 40)}
                    className="flex items-start gap-3 text-body text-primary leading-[1.75]"
                  >
                    {/* 鈿狅笍 **猸?娓呭崟鍥炬爣** 鈥斺€?鈿狅笍 **鐢ㄣ€屽皬鍦嗙偣銆嶈€屼笉鏄€屄枫€?*锛?                          鈿狅笍 **鈿狅笍 銆屄枫€嶅お寮变簡锛屸殸锔?**鐪嬭捣鏉ュ儚鎺掔増澶辫**銆?*/}
                    <span
                      aria-hidden
                      className="mt-[9px] shrink-0 block"
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 'var(--radius-full)',
                        backgroundImage: 'var(--gradient-primary)',
                      }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {/* 鈿狅笍 **搴曢儴鎻愮ず** */}
        {footer ? (
          <div className="mt-2 rounded-card p-5 ss-surface-sunken ss-border-subtle">
            <p className="text-body ss-text-secondary leading-relaxed">{footer}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * 猸?**鎶樺彔闈㈡澘** 鈥斺€?淇℃伅椤甸噷銆屽父瑙侀棶棰樸€嶇敤銆? */
export function DocAccordion({
  items,
  className,
}: {
  /** 鎶樺彔椤广€?*/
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
