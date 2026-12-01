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
  CheckCard,
  type FieldConfig,
  ProCard,
  ProCardGroup,
  ProDescriptions,
  ProForm,
  ProFormGroup,
  ProList,
  ProSkeleton,
  ProTable,
  type ProTableActionRef,
  type ProTableRequest,
  StatisticCard,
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

      <Card title="ProDescriptions（和 ProTable 共用同一份列定义）" bordered>
        <ProDescriptions<PaperRow> columns={columns} data={ALL_ROWS[0]} />
      </Card>

      <Card title="ProForm" bordered>
        <ProForm<PaperRow>
          columns={columns.filter((column) => column.dataIndex !== 'id')}
          layout="two"
          onFinish={(values) => {
            setLastParams(`表单提交：${JSON.stringify(values)}`);
          }}
        />
      </Card>

      <Card title="ProCard —— 任意比例切分" bordered>
        <ProCard split="horizontal" ratio="2:1">
          <ProCard title="主内容" subTitle="占 2/3">
            <p className="m-0 text-body ss-text-secondary">
              ratio=&quot;2:1&quot; —— ProComponents 的 split 只有固定的 1:1， 我们的 ratio
              支持任意比例。
            </p>
          </ProCard>
          <ProCard title="侧栏" subTitle="占 1/3">
            <p className="m-0 text-body ss-text-secondary">
              详情页 2:1，仪表盘 3:1，编辑器 4:1 —— 写死一个比例每个页面都要改 CSS。
            </p>
          </ProCard>
        </ProCard>
      </Card>

      <Card title="StatisticCard" bordered>
        <ProCardGroup columns={3}>
          <StatisticCard
            title="总引用量"
            value="128,450"
            trend={12.4}
            sparkline={[12, 18, 15, 24, 22, 31, 28, 36]}
            footer="较上月"
          />
          <StatisticCard
            title="录用率"
            value="88.5%"
            trend={-2.1}
            trendDirection="down"
            sparkline={[30, 28, 31, 27, 26, 24, 25, 22]}
            footer="较上季"
          />
          <StatisticCard title="新增论文" value="1,204" suffix="篇" footer="本月" />
        </ProCardGroup>
      </Card>

      <Card title="CheckCard" bordered>
        <CheckCard
          options={[
            { value: 'all', title: '全部', description: '所有论文' },
            { value: 'mine', title: '我的', description: '我参与的' },
            { value: 'cited', title: '被引用', description: '被引用过的' },
          ]}
          value="mine"
          onChange={(value) => setLastParams(`CheckCard 选中：${value}`)}
        />
      </Card>

      <Card title="ProFormGroup —— 可折叠分组" bordered>
        <ProFormGroup title="高级选项" description="很少用到的" collapsible>
          <p className="m-0 text-body ss-text-secondary">
            表单超过 10 个字段就很难读了 —— 分组把字段切成块。
          </p>
        </ProFormGroup>
      </Card>

      <Card title="ProSkeleton —— 页面级骨架屏" bordered>
        <ProSkeleton page="list" rows={4} columns={4} />
      </Card>

      <Card title="ProList —— 卡片列表" bordered>
        <ProList<PaperRow>
          request={request}
          rowKey="id"
          metas={[
            { dataIndex: 'title', title: '标题' },
            {
              dataIndex: 'status',
              title: '状态',
              valueType: 'select',
              valueEnum: {
                draft: { text: '草稿', status: 'default' },
                reviewing: { text: '审稿中', status: 'processing' },
                published: { text: '已发表', status: 'success' },
              },
            },
            { dataIndex: 'year', title: '年份', valueType: 'year' },
          ]}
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
