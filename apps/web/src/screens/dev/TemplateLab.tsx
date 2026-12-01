'use client';

/**
 **模板层实验室**—— T5.5 模板组件的可视化验证页。
 *
 **为什么要有这个页面**——
 ** 模板层是「会自己干活」的组件**——
 **request 怎么带参、搜索怎么联动、分页怎么翻**，
 **这些光看代码看不出来**，**必须眼见为实**。
 */

import {
  Button,
  Card,
  type FieldConfig,
  ProTable,
  type ProTableActionRef,
  type ProTableRequest,
} from '@scholarspace/ui';
import { useRef, useState } from 'react';

interface PaperRow {
  id: string;
  title: string;
  author: string;
  year: number;
  status: 'draft' | 'reviewing' | 'published';
  citations: number;
  acceptance: number;
  publishDate: string;
}

/** 假数据 —— 够看效果就行。*/
const ALL_ROWS: PaperRow[] = [
  {
    id: 'p1',
    title: 'Attention Is All You Need',
    author: 'Vaswani et al.',
    year: 2017,
    status: 'published',
    citations: 120000,
    acceptance: 95.5,
    publishDate: '2017-06-12',
  },
  {
    id: 'p2',
    title: 'Deep Residual Learning',
    author: 'He et al.',
    year: 2015,
    status: 'published',
    citations: 95000,
    acceptance: 88.2,
    publishDate: '2015-12-10',
  },
  {
    id: 'p3',
    title: 'Language Models are Few-Shot Learners',
    author: 'Brown et al.',
    year: 2020,
    status: 'published',
    citations: 88000,
    acceptance: 91.0,
    publishDate: '2020-05-28',
  },
  {
    id: 'p4',
    title: 'Scaling Laws for Neural Language Models',
    author: 'Kaplan et al.',
    year: 2020,
    status: 'reviewing',
    citations: 12000,
    acceptance: 72.3,
    publishDate: '2020-01-23',
  },
  {
    id: 'p5',
    title: 'Retrieval-Augmented Generation',
    author: 'Lewis et al.',
    year: 2020,
    status: 'published',
    citations: 8500,
    acceptance: 85.7,
    publishDate: '2020-05-22',
  },
  {
    id: 'p6',
    title: 'A Survey on Graph Neural Networks',
    author: 'Wu et al.',
    year: 2021,
    status: 'draft',
    citations: 3200,
    acceptance: 45.1,
    publishDate: '2021-09-15',
  },
  {
    id: 'p7',
    title: 'Vision Transformers',
    author: 'Dosovitskiy et al.',
    year: 2020,
    status: 'published',
    citations: 45000,
    acceptance: 93.4,
    publishDate: '2020-10-22',
  },
  {
    id: 'p8',
    title: 'Chain-of-Thought Prompting',
    author: 'Wei et al.',
    year: 2022,
    status: 'reviewing',
    citations: 9800,
    acceptance: 68.9,
    publishDate: '2022-01-28',
  },
];

/** 列定义 —— **用的是 `FieldConfig`**，**和表单、详情共用**。*/
const columns: FieldConfig<PaperRow>[] = [
  { dataIndex: 'title', title: '标题', search: true },
  { dataIndex: 'author', title: '作者', search: true },
  {
    dataIndex: 'status',
    title: '状态',
    valueType: 'select',
    valueEnum: {
      draft: { text: '草稿', status: 'default' },
      reviewing: { text: '审稿中', status: 'processing' },
      published: { text: '已发表', status: 'success' },
    },
    search: true,
    width: 110,
  },
  { dataIndex: 'year', title: '年份', valueType: 'year', width: 80 },
  {
    dataIndex: 'citations',
    title: '引用量',
    valueType: 'digit',
    width: 110,
    search: true,
  },
  {
    dataIndex: 'acceptance',
    title: '录用率',
    valueType: 'percent',
    valueTypeProps: { precision: 1, showColor: true },
    width: 100,
  },
  { dataIndex: 'publishDate', title: '发表日期', valueType: 'date', width: 120 },
  { dataIndex: 'id', title: 'ID', search: false, width: 70 },
];

/** 模板层实验室**。*/
export function TemplateLab() {
  const actionRef = useRef<ProTableActionRef | undefined>(undefined);
  const [lastParams, setLastParams] = useState<string>('（还没请求过）');

  /**
   * 假的请求 —— **模拟网络延迟**，**顺便把参数打出来看**。
   */
  const request: ProTableRequest<PaperRow> = async (params, sort, filter) => {
    const snapshot = JSON.stringify({ params, sort, filter });
    setLastParams(snapshot);

    await new Promise((resolve) => setTimeout(resolve, 600));

    //  ** 按搜索条件过滤 **。
    let rows = [...ALL_ROWS];

    const title = params.title;
    if (typeof title === 'string' && title) {
      rows = rows.filter((row) => row.title.toLowerCase().includes(title.toLowerCase()));
    }

    const author = params.author;
    if (typeof author === 'string' && author) {
      rows = rows.filter((row) => row.author.toLowerCase().includes(author.toLowerCase()));
    }

    const status = params.status;
    if (typeof status === 'string' && status) {
      rows = rows.filter((row) => row.status === status);
    }

    const citations = params.citations;
    if (typeof citations === 'number' && citations) {
      rows = rows.filter((row) => row.citations >= citations);
    }

    //  ** 分页 **。
    const current = params.current ?? 1;
    const pageSize = params.pageSize ?? 20;
    const start = (current - 1) * pageSize;

    return {
      data: rows.slice(start, start + pageSize),
      success: true,
      total: rows.length,
    };
  };

  return (
    <div className="p-8 flex flex-col gap-6 max-w-5xl">
      <header>
        <h1 className="text-heading font-bold ss-gradient-text">模板层实验室</h1>
        <p className="mt-2 text-body ss-text-secondary">
          T5.5 模板组件 —— ProTable 自己取数、自己分页、自己生成搜索表单。 列定义用的是
          FieldConfig，和表单、详情共用。
        </p>
      </header>

      <Card title="ProTable" bordered>
        <ProTable<PaperRow>
          columns={columns}
          request={request}
          rowKey="id"
          actionRef={actionRef}
          toolbar={{
            title: '论文列表',
            actions: (
              <Button size="small" type="primary" onClick={() => actionRef.current?.reload()}>
                刷新
              </Button>
            ),
          }}
        />
      </Card>

      <Card title="最近一次请求的参数" bordered>
        <pre
          style={{
            margin: 0,
            padding: '12px 14px',
            borderRadius: 'var(--radius-control)',
            background: 'var(--color-surface-sunken)',
            fontSize: 12,
            overflow: 'auto',
            maxHeight: 260,
          }}
        >
          {lastParams}
        </pre>
      </Card>
    </div>
  );
}
