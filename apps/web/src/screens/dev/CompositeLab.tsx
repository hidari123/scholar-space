'use client';

/**
 * ⭐ **复合层实验室** —— L3 复合 11 个的可视化验证页。
 *
 * ⚠️ **⚠️ 为什么要有这个页面** ——
 *   ⚠️ **规范 §5.3 的设计（卡片扫光、表格选中条、空态光晕、成功对勾）**
 *   ⚠️ **⚠️ 全是「AntD 的 class 做不到」的**，⚠️ **必须眼见为实**。
 */

import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ResultPage,
  Space,
  SuccessCheck,
  // ⚠️ **⭐ AntD 的类型也要从 UI 包拿** —— ⚠️ **G7 护栏禁止直接 import antd**
  type TableProps,
} from '@scholarspace/ui';
import { useState } from 'react';

interface PaperRow {
  id: string;
  title: string;
  author: string;
  year: number;
}

/** ⭐ **复合层实验室**。 */
export function CompositeLab() {
  const [selected, setSelected] = useState<string | undefined>(undefined);

  const columns: TableProps<PaperRow>['columns'] = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '作者', dataIndex: 'author', key: 'author' },
    { title: '年份', dataIndex: 'year', key: 'year', width: 90 },
  ];

  const rows: PaperRow[] = [
    { id: 'p1', title: 'Attention Is All You Need', author: 'Vaswani et al.', year: 2017 },
    { id: 'p2', title: 'Deep Residual Learning', author: 'He et al.', year: 2015 },
    {
      id: 'p3',
      title: 'Language Models are Few-Shot Learners',
      author: 'Brown et al.',
      year: 2020,
    },
  ];

  return (
    <div className="p-8 flex flex-col gap-6 max-w-3xl">
      <header>
        <h1 className="text-heading font-bold ss-gradient-text">复合层实验室</h1>
        <p className="mt-2 text-body ss-text-secondary">
          L3 复合 11 个 —— 卡片扫光、表格选中条、空态光晕、成功对勾。
        </p>
      </header>

      {/* ⚠️ **① Card** */}
      <section>
        <h2 className="text-title font-semibold mb-1">Card</h2>
        <p className="text-small ss-text-tertiary mb-4">悬停看顶部渐变条 + 扫光 + 抬升。</p>
        <div className="grid grid-cols-2 gap-4">
          <Card title="普通卡片" extra={<Button type="text">操作</Button>}>
            <p className="text-body ss-text-secondary">
              卡片内容。悬停时顶部出现渐变条，并有渐变扫光从左划过。
            </p>
          </Card>
          <Card title="聚光灯卡片" spotlight>
            <p className="text-body ss-text-secondary">鼠标位置会有一圈主色光晕跟随。</p>
          </Card>
        </div>
      </section>

      {/* ⚠️ **② DataTable** */}
      <section>
        <h2 className="text-title font-semibold mb-1">DataTable</h2>
        <p className="text-small ss-text-tertiary mb-4">
          表头深底 + 细线；行悬停主色浅底；点一行看左侧渐变条。
        </p>
        <DataTable<PaperRow>
          columns={columns}
          dataSource={rows}
          rowKey="id"
          pagination={false}
          onRow={(record) => ({
            onClick: () => setSelected(record.id),
            className: record.id === selected ? 'ss-row-selected' : '',
          })}
        />
        <div className="mt-2 text-caption ss-text-tertiary">
          当前选中：{selected ?? '（点表格里的行）'}
        </div>
      </section>

      {/* ⚠️ **③ EmptyState** */}
      <section>
        <h2 className="text-title font-semibold mb-1">EmptyState</h2>
        <p className="text-small ss-text-tertiary mb-4">插画带光晕背景 + 渐变标题。</p>
        <Card>
          <EmptyState
            illustration="no-papers"
            title="还没有任何论文"
            description="把你的第一篇论文拖进来，或者从 DOI 导入。"
            action={<Button type="primary">导入论文</Button>}
          />
        </Card>
      </section>

      {/* ⚠️ **④ ResultPage + SuccessCheck** */}
      <section>
        <h2 className="text-title font-semibold mb-1">ResultPage / SuccessCheck</h2>
        <p className="text-small ss-text-tertiary mb-4">状态色光晕 + 成功对勾的环形扩散。</p>
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <div className="flex flex-col items-center gap-3 py-6">
              <SuccessCheck size={56} />
              <span className="text-body font-semibold">导入成功</span>
            </div>
          </Card>
          <Card>
            <ResultPage status="404" title="页面不存在" subTitle="这个链接可能已经失效了。" />
          </Card>
        </div>
      </section>

      {/* ⚠️ **⑤ Space / 间距校验** */}
      <section>
        <h2 className="text-title font-semibold mb-4">Space（间距）</h2>
        <Space wrap>
          <Button>一</Button>
          <Button>二</Button>
          <Button>三</Button>
        </Space>
      </section>
    </div>
  );
}
