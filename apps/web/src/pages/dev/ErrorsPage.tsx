/**
 * 错误与状态页 —— 整页状态的完整清单。
 */

import { Button, Callout, InlineError, ResultPage } from '@scholarspace/ui';

/**
 * A labelled group of components.
 *
 * @param props the component props
 * @returns the section markup
 */
function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="ss-lab-section">
      <div className="ss-lab-section-head">
        <h3>{title}</h3>
        <p>{hint}</p>
      </div>
      <div className="ss-lab-grid">{children}</div>
    </section>
  );
}

/**
 * A single demo cell.
 *
 * @param props the component props
 * @returns the cell markup
 */
function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="ss-lab-cell">
      <span className="ss-lab-cell-label">{label}</span>
      <div className="ss-lab-cell-body">{children}</div>
    </div>
  );
}

/**
 * 错误与状态页。
 *
 * ⚠️ **为什么单独一页** ——
 *   用户反馈：「404 以及各种报错页面需要设计」。
 *
 *   这一页把「整页状态」全部摊开 ——
 *   404 / 403 / 500 / 离线 / 搜索无结果 / 无权限 / 处理中 / 成功。
 */

const ERROR_PAGES = [
  {
    status: '404',
    title: '页面不存在',
    subTitle: '这个链接可能已经失效，或者被移动到了别处。',
    scene: 'not-found',
    action: '回到首页',
  },
  {
    status: '403',
    title: '没有访问权限',
    subTitle: '这个资源需要更高的权限才能查看。',
    scene: 'forbidden',
    action: '申请权限',
  },
  {
    status: '500',
    title: '服务器开小差了',
    subTitle: '我们已经在处理了，稍后再试试。',
    scene: 'server-error',
    action: '重新加载',
  },
  {
    status: 'offline',
    title: '网络连接断开了',
    subTitle: '检查一下网络设置，然后重新连接。',
    scene: 'offline',
    action: '重试',
  },
  {
    status: 'search',
    title: '没有找到相关内容',
    subTitle: '换个关键词试试，或者放宽筛选条件。',
    scene: 'search-empty',
    action: '清空筛选',
  },
  {
    status: 'success',
    title: '导入成功',
    subTitle: '12 篇论文已经加入你的项目。',
    scene: 'success',
    action: '查看论文',
  },
] as const;

/**
 * 错误页展示。
 *
 * @returns the page markup
 */
export default function ErrorsPage() {
  return (
    <div className="ss-gallery">
      {/* ═══════════ 整页状态 ═══════════ */}
      <Group
        title="整页状态"
        hint="404 / 403 / 500 / 离线 / 搜索无结果 / 成功 —— 六个最常见的整页状态"
      >
        {ERROR_PAGES.map((page) => (
          <div key={page.status} className="ss-lab-full">
            <div className="ss-lab-full-head">
              <span className="ss-lab-cell-label">{page.status}</span>
            </div>
            <div className="ss-lab-full-body">
              <ResultPage
                status={
                  page.status === 'search'
                    ? 'info'
                    : page.status === 'offline'
                      ? 'error'
                      : page.status
                }
                title={page.title}
                subTitle={page.subTitle}
                illustration={page.scene}
                extra={
                  <div className="flex items-center gap-2">
                    <Button variant="default">返回</Button>
                    <Button variant="primary">{page.action}</Button>
                  </div>
                }
              />
            </div>
          </div>
        ))}
      </Group>

      {/* ═══════════ 行内状态 ═══════════ */}
      <Group title="行内状态" hint="不需要整页的轻量提示 —— 放在卡片/表单里">
        <Cell label="行内错误">
          <InlineError error={new Error('这个 DOI 格式不对')} onRetry={() => undefined} />
        </Cell>

        <Cell label="提示条">
          <Callout tone="info" title="提示" description="保存后需要 30 秒才会同步到云端。" />
        </Cell>

        <Cell label="警告">
          <Callout tone="warning" title="配额快满了" description="本月还剩 12% 的生成额度。" />
        </Cell>

        <Cell label="错误">
          <Callout tone="error" title="同步失败" description="网络中断，改动没有保存。" />
        </Cell>

        <Cell label="成功">
          <Callout tone="success" title="已保存" description="所有改动都已同步。" />
        </Cell>
      </Group>

      <div className="ss-gallery-footer">
        <p>这些页面就是各站会遇到的全部「整页状态」。每个站应该直接用 ResultPage。</p>
      </div>
    </div>
  );
}
