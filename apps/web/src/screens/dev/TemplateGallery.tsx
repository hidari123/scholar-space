'use client';

/**
 **模板层控件总览** —— 把模板层的**每一个控件**都展示出来。
 *
 **为什么要有这个页面**——
 ** 模板层有 46 种 `valueType`、29 个字段模板、8 个模板组件**，
 ** 光看代码不知道「到底长什么样」**。
 *
 ** 这个页面分三块 **：
 * 1. **`valueType` 全表** —— ** 46 种，每种三列 **：
 *    ** 只读 / 可编辑 / 筛选 **。
 * 2. ** 字段模板 ** —— ** 29 个 **。
 * 3. ** 模板组件 ** —— ** ProTable / ProForm / ProCard / ProList /
 *    ProDescriptions / ProSkeleton / GridContent / CheckCard **。
 */

import {
  Button,
  Card,
  CheckCard,
  CheckCardGroup,
  Code,
  Field,
  type FieldConfig,
  type FieldValueType,
  GridCol,
  GridContent,
  GridRow,
  ProCard,
  ProCardGroup,
  ProDescriptions,
  ProForm,
  ProFormGroup,
  ProList,
  ProSkeleton,
  ProTable,
  type ProTableRequest,
  StatisticCard,
} from '@scholarspace/ui';
import * as React from 'react';
import { useState } from 'react';

/**
 * ** 46 种 `valueType` ** —— ** 每一行一个字段 **。
 *
 * ** 三列的含义 **：
 * - ** 只读 ** —— ** 表格 / 详情里显示的样子 **。
 * - ** 可编辑 ** —— ** 表单里的样子 **。
 * - ** 筛选 ** —— ** 搜索条里的样子 **。
 */
interface Demo {
  /** 值类型。 */
  valueType: FieldValueType;
  /** 中文名。 */
  label: string;
  /** 演示用的数据。 */
  value: unknown;
  /** 枚举表。 */
  valueEnum?: FieldConfig['valueEnum'];
  /** 选项列表。 */
  options?: FieldConfig['options'];
  /** 备注。 */
  note?: string;
}

/** 46 种 `valueType` 的演示数据。*/
const DEMOS: Demo[] = [
  // ── 文本 ──
  { valueType: 'text', label: 'text', value: 'Attention Is All You Need' },
  { valueType: 'password', label: 'password', value: 'secret123' },
  { valueType: 'textarea', label: 'textarea', value: '多行文本\n第二行' },
  { valueType: 'code', label: 'code', value: 'const x = 1;' },
  { valueType: 'jsonCode', label: 'jsonCode', value: { a: 1, b: ['x', 'y'] } },
  // ── 数值 ──
  { valueType: 'money', label: 'money', value: 12345.67 },
  { valueType: 'percent', label: 'percent', value: 88.5 },
  { valueType: 'digit', label: 'digit', value: 120000 },
  { valueType: 'digitRange', label: 'digitRange', value: [10, 50] },
  { valueType: 'second', label: 'second', value: 3600 },
  { valueType: 'index', label: 'index', value: 3 },
  { valueType: 'indexBorder', label: 'indexBorder', value: 3 },
  { valueType: 'year', label: 'year', value: 2024 },
  // ── 选择 ──
  {
    valueType: 'select',
    label: 'select',
    value: 'published',
    valueEnum: {
      draft: { text: '草稿', status: 'default' },
      reviewing: { text: '审稿中', status: 'processing' },
      published: { text: '已发表', status: 'success' },
    },
  },
  {
    valueType: 'option',
    label: 'option',
    value: 'a',
    valueEnum: { a: { text: '选项 A' }, b: { text: '选项 B' } },
  },
  {
    valueType: 'checkbox',
    label: 'checkbox',
    value: ['a'],
    options: [
      { value: 'a', label: '甲' },
      { value: 'b', label: '乙' },
    ],
  },
  {
    valueType: 'radio',
    label: 'radio',
    value: 'x',
    options: [
      { value: 'x', label: '西' },
      { value: 'y', label: '东' },
    ],
  },
  {
    valueType: 'radioButton',
    label: 'radioButton',
    value: 'x',
    options: [
      { value: 'x', label: '西' },
      { value: 'y', label: '东' },
    ],
  },
  {
    valueType: 'rate',
    label: 'rate',
    value: 4,
  },
  { valueType: 'slider', label: 'slider', value: 60 },
  { valueType: 'switch', label: 'switch', value: true },
  {
    valueType: 'segmented',
    label: 'segmented',
    value: 'b',
    valueEnum: { a: { text: 'A' }, b: { text: 'B' } },
  },
  {
    valueType: 'cascader',
    label: 'cascader',
    value: 'zhejiang',
    valueEnum: {
      zhejiang: { text: '浙江' },
      jiangsu: { text: '江苏' },
    },
  },
  {
    valueType: 'treeSelect',
    label: 'treeSelect',
    value: 'leaf',
    valueEnum: {
      leaf: { text: '叶子节点' },
    },
  },
  // ── 日期时间 ──
  { valueType: 'date', label: 'date', value: '2024-03-15' },
  { valueType: 'dateWeek', label: 'dateWeek', value: '2024-03-15' },
  { valueType: 'dateMonth', label: 'dateMonth', value: '2024-03-15' },
  { valueType: 'dateQuarter', label: 'dateQuarter', value: '2024-03-15' },
  { valueType: 'dateYear', label: 'dateYear', value: '2024-03-15' },
  { valueType: 'dateTime', label: 'dateTime', value: '2024-03-15 14:30:00' },
  { valueType: 'fromNow', label: 'fromNow', value: '2024-03-15 14:30:00' },
  { valueType: 'dateRange', label: 'dateRange', value: ['2024-01-01', '2024-06-30'] },
  {
    valueType: 'dateTimeRange',
    label: 'dateTimeRange',
    value: ['2024-01-01 00:00:00', '2024-06-30 23:59:59'],
  },
  { valueType: 'dateWeekRange', label: 'dateWeekRange', value: ['2024-01-01', '2024-06-30'] },
  { valueType: 'dateMonthRange', label: 'dateMonthRange', value: ['2024-01-01', '2024-06-30'] },
  {
    valueType: 'dateQuarterRange',
    label: 'dateQuarterRange',
    value: ['2024-01-01', '2024-06-30'],
  },
  { valueType: 'dateYearRange', label: 'dateYearRange', value: ['2022-01-01', '2024-06-30'] },
  { valueType: 'time', label: 'time', value: '14:30:00' },
  { valueType: 'timeRange', label: 'timeRange', value: ['09:00:00', '18:00:00'] },
  // ── 展示 ──
  { valueType: 'progress', label: 'progress', value: 72 },
  {
    valueType: 'avatar',
    label: 'avatar',
    value: 'https://example.com/a.png',
    note: '配 upload 才有上传按钮',
  },
  {
    valueType: 'image',
    label: 'image',
    value: 'https://example.com/a.png',
    note: '配 upload 才有上传按钮',
  },
  { valueType: 'divider', label: 'divider', value: '—' },
  // ── 表单专用 ──
  { valueType: 'group', label: 'group（表单专用）', value: null, note: '用 ProFormGroup' },
  { valueType: 'formList', label: 'formList（表单专用）', value: null, note: '可增删的子项列表' },
  { valueType: 'formSet', label: 'formSet（表单专用）', value: null, note: '可增删的字段集合' },
  {
    valueType: 'dependency',
    label: 'dependency（表单专用）',
    value: null,
    note: '字段之间的显隐依赖',
  },
];

/**
 * ** 表格演示用的数据 **。
 */
interface PaperRow {
  id: string;
  title: string;
  author: string;
  year: number;
  status: string;
  citations: number;
  acceptance: number;
  publishDate: string;
}

/** 假数据。*/
const ROWS: PaperRow[] = [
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
    title: 'Scaling Laws for Neural Language Models',
    author: 'Kaplan et al.',
    year: 2020,
    status: 'reviewing',
    citations: 12000,
    acceptance: 72.3,
    publishDate: '2020-01-23',
  },
];

/**
 * ** 模板层控件总览 **。
 */
/**
 * 头像组 / 卡片组的选项。
 *
 * **提到模块级 ** —— ** 每次渲染新建数组会让下游的重算 **。
 */
const CHECK_CARD_OPTIONS = [
  { value: 'all', title: '全部', description: '所有论文' },
  { value: 'mine', title: '我的', description: '我参与的' },
  { value: 'cited', title: '被引用', description: '被引用过的' },
];

const CHECK_CARD_MULTI_OPTIONS = [
  { value: 'a', title: '甲', description: '第一个' },
  { value: 'b', title: '乙', description: '第二个' },
  { value: 'c', title: '丙', description: '第三个', disabled: true },
];

export function TemplateGallery() {
  //  ** 卡片组的选中状态 ** —— ** 受控 **。
  const [checkValue, setCheckValue] = React.useState<string>('mine');
  const [checkMultiValue, setCheckMultiValue] = React.useState<string[]>(['a', 'b']);

  const [values, setValues] = useState<Record<string, unknown>>({});

  /**
   *  ** 假的请求 **。
   */
  const request: ProTableRequest<PaperRow> = async (params) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const current = params.current ?? 1;
    const pageSize = params.pageSize ?? 10;
    return {
      data: ROWS.slice((current - 1) * pageSize, current * pageSize),
      success: true,
      total: ROWS.length,
    };
  };

  const tableColumns: FieldConfig<PaperRow>[] = [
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
    { dataIndex: 'citations', title: '引用量', valueType: 'digit', width: 110 },
    {
      dataIndex: 'acceptance',
      title: '录用率',
      valueType: 'percent',
      valueTypeProps: { precision: 1, showColor: true },
      width: 100,
    },
    { dataIndex: 'publishDate', title: '发表日期', valueType: 'date', width: 120 },
  ];

  return (
    <div className="p-8 flex flex-col gap-6 max-w-6xl">
      <header>
        <h1 className="text-heading font-bold ss-gradient-text">模板层控件总览</h1>
        <p className="mt-2 text-body ss-text-secondary">
          46 种 valueType × 3 种模式 + 29 个字段模板 + 8 个模板组件。
        </p>
      </header>

      {/* ═══════════ ① valueType 全表 ═══════════ */}
      <Card title="① valueType 全表（46 种）" bordered>
        <p className="mt-0 mb-4 text-small ss-text-secondary">
          同一份配置，三种形态：只读（表格 / 详情）、可编辑（表单）、筛选（搜索条）。
        </p>

        <div className="ss-gallery-table">
          <div className="ss-gallery-table-head">
            <span>valueType</span>
            <span>只读</span>
            <span>可编辑</span>
            <span>筛选</span>
          </div>

          {DEMOS.map((demo) => {
            const config: FieldConfig = {
              dataIndex: 'v',
              title: demo.label,
              valueType: demo.valueType,
              ...(demo.valueEnum ? { valueEnum: demo.valueEnum } : {}),
              ...(demo.options ? { options: demo.options } : {}),
              ...(demo.valueType === 'avatar' || demo.valueType === 'image'
                ? {
                    upload: {
                      //  ** 假的上传 ** ——  ** 演示用 **。
                      onUpload: async (file: File) => URL.createObjectURL(file),
                    },
                  }
                : {}),
            };

            return (
              <div key={demo.valueType} className="ss-gallery-table-row">
                <div className="ss-gallery-table-name">
                  <code className="text-tiny">{demo.valueType}</code>
                  {demo.note ? <span className="ss-gallery-note">{demo.note}</span> : null}
                </div>

                <div className="ss-gallery-table-cell" data-mode="只读">
                  <Field config={config} record={{ v: demo.value }} mode="text" />
                </div>

                <div className="ss-gallery-table-cell" data-mode="编辑">
                  <Field
                    config={config}
                    value={values[demo.valueType] ?? demo.value}
                    onChange={(value) =>
                      setValues((prev) => ({ ...prev, [demo.valueType]: value }))
                    }
                    mode="edit"
                  />
                </div>

                <div className="ss-gallery-table-cell" data-mode="筛选">
                  <Field
                    config={config}
                    value={values[demo.valueType] ?? demo.value}
                    onChange={(value) =>
                      setValues((prev) => ({ ...prev, [demo.valueType]: value }))
                    }
                    mode="filter"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* ═══════════ ② 字段模板 ═══════════ */}
      <Card title="② 字段模板（29 个）" bordered>
        <p className="mt-0 mb-4 text-small ss-text-secondary">
          每个模板就是「把 FieldConfig 的常用字段变成 props」。
        </p>

        <ProForm
          layout="two"
          actions={
            <Button size="small" type="primary" onClick={() => setValues({})}>
              重置全部
            </Button>
          }
          columns={[
            { dataIndex: 'a', title: 'ProFormText', valueType: 'text' },
            { dataIndex: 'b', title: 'ProFormTextArea', valueType: 'textarea' },
            { dataIndex: 'c', title: 'ProFormPassword', valueType: 'password' },
            { dataIndex: 'd', title: 'ProFormDigit', valueType: 'digit' },
            { dataIndex: 'e', title: 'ProFormMoney', valueType: 'money' },
            { dataIndex: 'f', title: 'ProFormPercent', valueType: 'percent' },
            { dataIndex: 'g', title: 'ProFormSlider', valueType: 'slider' },
            { dataIndex: 'h', title: 'ProFormRate', valueType: 'rate' },
            { dataIndex: 'i', title: 'ProFormSwitch', valueType: 'switch' },
            { dataIndex: 'j', title: 'ProFormSegmented', valueType: 'segmented' },
            {
              dataIndex: 'k',
              title: 'ProFormRadio',
              valueType: 'radio',
              options: [
                { value: 'x', label: '西' },
                { value: 'y', label: '东' },
              ],
            },
            {
              dataIndex: 'l',
              title: 'ProFormRadioButton',
              valueType: 'radioButton',
              options: [
                { value: 'x', label: '西' },
                { value: 'y', label: '东' },
              ],
            },
            {
              dataIndex: 'm',
              title: 'ProFormCheckbox',
              valueType: 'checkbox',
              options: [
                { value: 'a', label: '甲' },
                { value: 'b', label: '乙' },
              ],
            },
            { dataIndex: 'n', title: 'ProFormSelect', valueType: 'select' },
            { dataIndex: 'o', title: 'ProFormTreeSelect', valueType: 'treeSelect' },
            { dataIndex: 'p', title: 'ProFormCascader', valueType: 'cascader' },
            { dataIndex: 'q', title: 'ProFormDatePicker', valueType: 'date' },
            { dataIndex: 'r', title: 'ProFormDateTimePicker', valueType: 'dateTime' },
            { dataIndex: 's', title: 'ProFormDateRangePicker', valueType: 'dateRange' },
            { dataIndex: 't', title: 'ProFormTimePicker', valueType: 'time' },
            { dataIndex: 'u', title: 'ProFormTimeRangePicker', valueType: 'timeRange' },
            { dataIndex: 'v', title: 'ProFormCode', valueType: 'code' },
            { dataIndex: 'w', title: 'ProFormJsonCode', valueType: 'jsonCode' },
            {
              dataIndex: 'x',
              title: 'ProFormImage',
              valueType: 'image',
              upload: { onUpload: async (file: File) => URL.createObjectURL(file) },
            },
            {
              dataIndex: 'y',
              title: 'ProFormAvatar',
              valueType: 'avatar',
              upload: { onUpload: async (file: File) => URL.createObjectURL(file) },
            },
            { dataIndex: 'z', title: 'ProFormColorPicker', valueType: 'select' },
          ]}
        />
      </Card>

      {/* ═══════════ ③ 模板组件 ═══════════ */}
      <Card title="③ 模板组件" bordered>
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="text-title mb-2 font-semibold">ProTable</h3>
            <ProTable<PaperRow>
              columns={tableColumns}
              request={request}
              rowKey="id"
              toolbar={{ title: '论文列表' }}
              rowSelection={{ type: 'checkbox' }}
              headerTitle="论文列表"
              footer={<span className="text-small ss-text-secondary">共 {ROWS.length} 条</span>}
            />
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProDescriptions</h3>
            <ProDescriptions<PaperRow> columns={tableColumns} data={ROWS[0]} copyable />
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProCard —— 任意比例切分</h3>
            <ProCard split="horizontal" ratio="2:1">
              <ProCard title="主内容" subTitle="占 2/3">
                <p className="m-0 text-body ss-text-secondary">ratio="2:1"</p>
              </ProCard>
              <ProCard title="侧栏" subTitle="占 1/3">
                <p className="m-0 text-body ss-text-secondary">ratio="1:3"</p>
              </ProCard>
            </ProCard>
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProCard.Group + StatisticCard</h3>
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
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">CheckCard.Group</h3>
            <p className="text-body ss-text-secondary mb-3">
              选中的卡右上角有一个主色折角 —— 纯 CSS 三角，零图标。
            </p>
            <CheckCardGroup
              options={CHECK_CARD_OPTIONS}
              value={checkValue}
              onChange={(next) => setCheckValue(next as string)}
            />
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">CheckCard.Group —— 多选</h3>
            <CheckCardGroup
              multiple
              options={CHECK_CARD_MULTI_OPTIONS}
              value={checkMultiValue}
              onChange={(next) => setCheckMultiValue(next as string[])}
            />
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">CheckCard —— 单个</h3>
            <div className="ss-gallery-check-card-single">
              <CheckCard title="我的" description="我参与的论文" />
            </div>
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProFormGroup —— 可折叠</h3>
            <ProFormGroup title="高级选项" description="很少用到的" collapsible>
              <p className="m-0 text-body ss-text-secondary">分组把字段切成块。</p>
            </ProFormGroup>
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProList</h3>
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
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">ProSkeleton —— 5 种页面</h3>
            <div className="flex flex-col gap-4">
              {(['list', 'detail', 'form', 'dashboard', 'result'] as const).map((page) => (
                <div key={page}>
                  <p className="text-small ss-text-tertiary mb-1">{page}</p>
                  <ProSkeleton page={page} rows={3} columns={4} />
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">GridContent / GridRow / GridCol</h3>
            <GridContent>
              <GridRow gutter={[16, 16]}>
                <GridCol span={8} xs={24} sm={12} md={8}>
                  <Card bordered>列 1（span 8）</Card>
                </GridCol>
                <GridCol span={8} xs={24} sm={12} md={8}>
                  <Card bordered>列 2（span 8）</Card>
                </GridCol>
                <GridCol span={8} xs={24} sm={12} md={8}>
                  <Card bordered>列 3（span 8）</Card>
                </GridCol>
              </GridRow>
            </GridContent>
          </section>

          <section>
            <h3 className="text-title mb-2 font-semibold">Code —— 代码块</h3>
            <Code block>{`const columns = [
  { dataIndex: 'title', title: '标题', search: true },
  { dataIndex: 'status', title: '状态', valueType: 'select' },
];`}</Code>
          </section>
        </div>
      </Card>
    </div>
  );
}
