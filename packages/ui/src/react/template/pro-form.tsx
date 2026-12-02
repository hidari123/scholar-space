/*
 * ProForm —— 模板表单。
 *
 * ======================================================================
 * 它和 `Form` 的区别
 * ======================================================================
 *
 * `Form` 是「**AntD 的表单**」——
 * **调用方自己写 `Form.Item`**，**自己管布局**。
 *
 * `ProForm` 是「**会自己干活的表单**」——
 *
 * ```
 * 调用方给一份 FieldConfig[]（**和 ProTable 同一份**），
 * 剩下的它自己搞定：
 *   · 布局（one / two / three / inline）
 *   · 栅格（每字段占几列）
 *   · 分组（可折叠）
 *   · 校验规则（在字段上声明，不散落）
 *   · 提交中 loading
 *   · 编辑态自动回填（request）
 *   · actionRef（submit / resetFields / getFieldValue）
 * ```
 */

'use client';

import * as React from 'react';
import type { FormInstance } from '../../antd';
import { Button, Form, Space } from '../../antd';
import type { FieldConfig, FieldRule } from '../field';
import { Field } from '../field';
import { useSafeTranslate } from '../i18n-safe';

/**
 * 表单的布局预设 —— **和 ProComponents 对齐**。
 *
 * - **`horizontal`** —— **标签和控件同一行**（**默认**）。
 * - **`vertical`** —— **标签在上，控件在下**。
 * - **`inline`** —— **一行放不下就换行**。
 * - **`mixed`** —— **混合**。
 *
 * **我们额外保留的别名**（**老代码不用改**）：
 *
 * - **`one`** —— 等同 **`horizontal`**。
 * - **`two`** —— 等同 **`horizontal`**，**默认两列**。
 * - **`three`** —— 等同 **`horizontal`**，**默认三列**。
 *
 * **列数不是靠 `layout` 定的** —— **靠 `grid` / `ProFormGrid`**。
 */
export type ProFormLayout =
  | 'horizontal'
  | 'vertical'
  | 'inline'
  | 'mixed'
  //  ** 别名 ** ——  ** 老代码兼容 **。
  | 'one'
  | 'two'
  | 'three';

/**
 * 操作句柄。
 */
export interface ProFormActionRef {
  /** 提交。 */
  submit: () => void;
  /** 重置。 */
  resetFields: () => void;
  /** 设置值。 */
  setFieldsValue: (values: Record<string, unknown>) => void;
  /** 读取值。 */
  getFieldsValue: () => Record<string, unknown>;
  /** 校验。 */
  validateFields: () => Promise<Record<string, unknown>>;
}

/**
 * 请求的返回结果 —— **编辑态回填**。
 */
export interface ProFormRequestResult<T> {
  /** 数据。 */
  data?: T;
  /** 是否成功。 */
  success?: boolean;
}

/**
 * 请求函数。
 */
export type ProFormRequest<T> = (
  params: Record<string, unknown>,
) => Promise<ProFormRequestResult<T>>;

/**
 * 表单项的属性。
 */
export interface ProFormFieldProps<T = any> {
  /** 字段配置 —— **和 ProTable 共用**。 */
  config: FieldConfig<T>;
  /** 栅格占几列 —— **24 栅格**。 */
  colProps?: { span?: number | undefined; offset?: number | undefined } | undefined;
}

/**
 * 分组的属性。
 */
export interface ProFormGroupProps {
  /** 分组标题。 */
  title?: React.ReactNode | undefined;
  /** 分组说明。 */
  description?: React.ReactNode | undefined;
  /** 是否可折叠。 */
  collapsible?: boolean | undefined;
  /** 折叠图标。 */
  collapseIcon?: React.ReactNode | undefined;
  /** 子项。 */
  children?: React.ReactNode | undefined;
}

/**
 * ProForm 的属性。
 */
export interface ProFormProps<T = any> {
  /** 字段配置 —— **和 ProTable 共用**。 */
  columns?: FieldConfig<T>[] | undefined;
  /** 子节点 —— **手写的表单项**。 */
  children?: React.ReactNode | undefined;
  /** 表单实例。 */
  form?: FormInstance | undefined;
  /** 操作句柄。 */
  actionRef?: React.MutableRefObject<ProFormActionRef | undefined> | undefined;
  /** 提交。 */
  onFinish?: ((values: Record<string, unknown>) => void | Promise<void>) | undefined;
  /** 提交失败。 */
  onFinishFailed?:
    | ((errorInfo: { values: Record<string, unknown>; errorFields: unknown[] }) => void)
    | undefined;
  /** 布局预设。 */
  layout?: ProFormLayout | undefined;
  /**
   *  ** 栅格列数 ** —— **24 栅格**。
   *
   *  ** ProComponents 的 `ProFormGrid` 用 `cols` 控制列数 **，
   *  ** 我们的 `grid` 也支持 **。
   */
  gridCols?: number | undefined;
  /**
   *  ** 提交按钮的配置 **。
   *
   *  - **`false`** —— ** 不显示提交按钮 **。
   *  - ** 对象 ** —— ** 自定义文案和按钮属性 **。
   *
   *  ** ProComponents 的 `submitter` **。
   */
  submitter?:
    | false
    | {
        submitText?: React.ReactNode | undefined;
        resetText?: React.ReactNode | undefined;
        searchConfig?:
          | { submitText?: React.ReactNode | undefined; resetText?: React.ReactNode | undefined }
          | undefined;
        submitButtonProps?: Record<string, unknown> | undefined;
        resetButtonProps?: Record<string, unknown> | undefined;
      }
    | undefined;
  /** 提交中。 */
  loading?: boolean | undefined;
  /** 值变化。 */
  onValuesChange?:
    | ((changed: Record<string, unknown>, values: Record<string, unknown>) => void)
    | undefined;
  /** 保留字段值 —— **删掉字段也不清空**。 */
  preserve?: boolean | undefined;
  /** 提交失败时滚动到第一个错误。 */
  scrollToFirstError?: boolean | undefined;
  /** 同步到 URL —— **表单状态进地址栏**。 */
  syncToUrl?: boolean | undefined;
  /** 是否用栅格。 */
  grid?: boolean | undefined;
  /** 请求 —— **编辑态自动回填**。 */
  request?: ProFormRequest<T> | undefined;
  /** 请求参数。 */
  params?: Record<string, unknown> | undefined;
  /** 标签宽度。 */
  labelWidth?: number | undefined;
  /** 标签位置。 */
  labelAlign?: 'left' | 'right' | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
  /** 底部按钮 —— **`false` 隐藏**。 */
  actions?: React.ReactNode | false | undefined;
  /** 额外的 className。 */
  className?: string | undefined;
}

/**
 * 各布局对应的列数。
 */
const LAYOUT_COLUMNS: Record<ProFormLayout, number> = {
  horizontal: 1,
  vertical: 1,
  inline: 3,
  mixed: 2,
  //  ** 别名 **。
  one: 1,
  two: 2,
  three: 3,
};

/**
 * ProForm —— 模板表单。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProForm<T = any>({
  columns,
  children,
  form,
  actionRef,
  onFinish,
  onFinishFailed,
  layout = 'horizontal',
  grid = true,
  gridCols,
  submitter,
  loading: loadingProp,
  onValuesChange,
  preserve,
  scrollToFirstError,
  syncToUrl,
  request,
  params,
  labelWidth,
  labelAlign = 'right',
  disabled,
  actions,
  className,
}: ProFormProps<T>) {
  const t = useSafeTranslate();

  //  ** 自己管一个表单实例 ** ——  ** 没传就用内部的 **。
  const [innerForm] = Form.useForm();
  const formInstance = (form ?? innerForm) as FormInstance;

  //  ** 编辑态回填 **。
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!request) return;

    let alive = true;
    setLoading(true);

    void request(params ?? {}).then((result) => {
      if (!alive) return;
      if (result.data) {
        formInstance.setFieldsValue(result.data as Record<string, unknown>);
      }
      setLoading(false);
    });

    return () => {
      alive = false;
    };
  }, [request, params, formInstance]);

  //  ** 操作句柄 **。
  React.useEffect(() => {
    if (!actionRef) return;
    actionRef.current = {
      submit: () => formInstance.submit(),
      resetFields: () => formInstance.resetFields(),
      setFieldsValue: (values) => formInstance.setFieldsValue(values),
      getFieldsValue: () => formInstance.getFieldsValue(),
      validateFields: () => formInstance.validateFields(),
    };
  }, [actionRef, formInstance]);

  //  ** 提交中 **。
  const [submitting, setSubmitting] = React.useState(false);

  const handleFinish = async (values: Record<string, unknown>): Promise<void> => {
    if (!onFinish) return;
    setSubmitting(true);
    try {
      await onFinish(values);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   *  ** 同步到 URL **。
   *
   *  ** ProComponents 的 `syncToUrl` ** ——
   *  ** 表单值的变化写进地址栏的查询参数 **，
   *  ** 这样刷新页面 / 分享链接能还原表单 **。
   *
   *  ** 实现 ** ——
   *  ** 监听值变化，把值序列化成 query string **，
   *  ** 用 `history.replaceState` 更新（** 不刷新页面 **）**。
   */
  const serializedRef = React.useRef<string>('');

  const handleValuesChange = React.useCallback(
    (changed: Record<string, unknown>, values: Record<string, unknown>) => {
      onValuesChange?.(changed, values);

      if (!syncToUrl) return;

      const search = new URLSearchParams();
      for (const [key, value] of Object.entries(values)) {
        if (value === null || value === undefined || value === '') continue;
        search.set(key, String(value));
      }

      const next = search.toString();
      //  ** 没变就不动地址栏 **。
      if (next === serializedRef.current) return;
      serializedRef.current = next;

      const url = `${window.location.pathname}${next ? `?${next}` : ''}`;
      window.history.replaceState(null, '', url);
    },
    [onValuesChange, syncToUrl],
  );

  //  ** 要渲染的字段 **。
  const visibleColumns = React.useMemo(
    () => (columns ?? []).filter((column) => !column.hideInForm),
    [columns],
  );

  /**
   *  把 `FieldConfig` 转成 AntD 的 `Form.Item`。
   */
  const renderField = (config: FieldConfig<T>, key: string): React.ReactNode => {
    const rules: FieldRule[] = config.rules ?? [];

    //  ** `required` 转成 AntD 的规则 **。
    if (config.required && !rules.some((rule) => rule.required)) {
      rules.unshift({ required: true });
    }

    return (
      <Form.Item
        key={key}
        name={config.dataIndex as string}
        label={config.title}
        rules={rules as never}
        {...(labelWidth !== undefined ? { labelCol: { span: labelWidth } } : {})}
        labelAlign={labelAlign}
        extra={typeof config.search === 'object' ? config.search.placeholder : undefined}
      >
        <Field config={config} mode="edit" disabled={disabled} />
      </Form.Item>
    );
  };

  const formContent = (
    <>
      {visibleColumns.map((config) =>
        renderField(config, String(config.dataIndex ?? config.title ?? '')),
      )}
      {children}
    </>
  );

  return (
    <div className={['ss-pro-form', className ?? ''].filter(Boolean).join(' ')}>
      <Form
        form={formInstance}
        layout={
          layout === 'inline' ? 'horizontal' : layout === 'vertical' ? 'vertical' : 'horizontal'
        }
        onFinish={handleFinish}
        onFinishFailed={onFinishFailed as never}
        {...(disabled !== undefined ? { disabled } : {})}
        {...(onValuesChange || syncToUrl ? { onValuesChange: handleValuesChange } : {})}
        {...(preserve !== undefined ? { preserve } : {})}
        {...(scrollToFirstError !== undefined ? { scrollToFirstError } : {})}
        {...(layout === 'inline' ? { className: 'ss-pro-form-inline' } : {})}
      >
        {layout === 'inline' ? (
          formContent
        ) : grid ? (
          <div
            className="ss-pro-form-grid"
            style={{
              gridTemplateColumns: `repeat(${gridCols ?? LAYOUT_COLUMNS[layout]}, minmax(0, 1fr))`,
            }}
          >
            {formContent}
          </div>
        ) : (
          formContent
        )}

        {/**
         *  底部按钮 **必须在 `<Form>` 里面** ——
         *
         *  ** 为什么 ** ——
         *  ** `htmlType="submit"` 靠的是「原生 form 元素的 submit 事件」**，
         *  ** 按钮在 `<Form>` 外面的话 **，
         *  ** 它找不到 form，点了没反应 **。
         *
         *  ** 用 `Form.Item` 包一层 ** ——
         *  ** 让 AntD 把它当成表单项 **，
         *  ** 还能拿到校验状态 **。
         */}
        {actions !== false && submitter !== false ? (
          <Form.Item className="ss-pro-form-actions" label={undefined}>
            <Space>
              {actions ?? (
                <>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting || loading || loadingProp === true}
                    {...(submitter && typeof submitter === 'object'
                      ? (submitter.submitButtonProps ?? {})
                      : {})}
                  >
                    {submitter && typeof submitter === 'object'
                      ? (submitter.submitText ??
                        submitter.searchConfig?.submitText ??
                        t('common.action.submit'))
                      : t('common.action.submit')}
                  </Button>
                  <Button
                    onClick={() => formInstance.resetFields()}
                    {...(submitter && typeof submitter === 'object'
                      ? (submitter.resetButtonProps ?? {})
                      : {})}
                  >
                    {submitter && typeof submitter === 'object'
                      ? (submitter.resetText ??
                        submitter.searchConfig?.resetText ??
                        t('common.action.reset'))
                      : t('common.action.reset')}
                  </Button>
                </>
              )}
            </Space>
          </Form.Item>
        ) : null}
      </Form>
    </div>
  );
}
