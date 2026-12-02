/*
 * Field —— 字段的「唯一真相源」。
 *
 * ======================================================================
 * 为什么要有这个
 * ======================================================================
 *
 * **同一份字段配置，要能在三个地方用**：
 *
 * | 地方       | 表现                       |
 * | ---------- | -------------------------- |
 * | 表格里     | 只读文本                   |
 * | 表单里     | 可编辑控件                 |
 * | 详情里     | 描述项                     |
 *
 * **不用抽象的话**，**每个字段要写三遍**，
 * **而且三遍很容易不一致**（**表格显示「男」，表单显示「1」**）。
 *
 * ======================================================================
 * 对齐 ProComponents
 * ======================================================================
 *
 * `valueType` 的取值**完全对齐 `@ant-design/pro-utils` 的
 * `ProFieldValueTypeWithFieldProps`**（**46 种**），
 * **这样从 ProComponents 迁移过来的列定义不用改**。
 *
 * **参考**：`@ant-design/pro-utils@2.18.0` 的 `es/typing.d.ts`。
 */

/**
 * 字段值的类型。
 *
 * **完全对齐 ProComponents 的 `ProFieldValueType`**。
 *
 * **为什么全对齐** ——
 * **迁移成本** —— **从 ProComponents 过来的列定义直接能用**。
 * **心智一致** —— **会用 ProComponents 就会用这个**。
 *
 * **用不到的先留着** —— **加一个值类型是加一个分支**，
 * **而删一个已经写好的值类型要改所有调用方**。
 */
export type FieldValueType =
  // ── 文本 ──
  | 'text'
  | 'password'
  | 'textarea'
  | 'code'
  | 'jsonCode'
  // ── 数值 ──
  | 'money'
  | 'percent'
  | 'digit'
  | 'digitRange'
  | 'second'
  | 'index'
  | 'indexBorder'
  | 'year'
  // ── 选择 ──
  | 'select'
  | 'option'
  | 'checkbox'
  | 'radio'
  | 'radioButton'
  | 'rate'
  | 'slider'
  | 'switch'
  | 'segmented'
  | 'cascader'
  | 'treeSelect'
  // ── 日期时间 ──
  | 'date'
  | 'dateWeek'
  | 'dateMonth'
  | 'dateQuarter'
  | 'dateYear'
  | 'dateTime'
  | 'fromNow'
  | 'dateRange'
  | 'dateTimeRange'
  | 'dateWeekRange'
  | 'dateMonthRange'
  | 'dateQuarterRange'
  | 'dateYearRange'
  | 'time'
  | 'timeRange'
  // ── 展示 ──
  | 'progress'
  | 'avatar'
  | 'image'
  | 'divider'
  // ── 表单专用 ──
  | 'group'
  | 'formList'
  | 'formSet'
  | 'dependency';

/**
 * 字段的渲染模式。
 *
 * **`'text'`** —— **只读渲染**（**表格 / 详情**）。
 * **`'edit'`** —— **可编辑控件**（**表单**）。
 * **`'filter'`** —— **筛选控件**（**搜索表单**）。
 */
export type FieldMode = 'text' | 'edit' | 'filter';

/**
 * 状态色 —— 对应 AntD `Badge` 的 `status`。
 */
export type FieldStatus = 'default' | 'success' | 'error' | 'processing' | 'warning' | 'info';

/**
 * 枚举项。
 */
export interface FieldValueEnumItem {
  /** 显示文本。 */
  text: React.ReactNode;
  /** 状态色。 */
  status?: FieldStatus | undefined;
  /** 附加的样式（**比如 Tag 的 color**）。 */
  color?: string | undefined;
  /** 是否禁用。 */
  disabled?: boolean | undefined;
}

/**
 * 枚举表 —— `{ 值: 显示 }`。
 *
 * **对齐 ProComponents 的 `ProFieldValueEnumMap`**。
 */
export type FieldValueEnum = Record<string, FieldValueEnumItem | React.ReactNode>;

/**
 * 远程选项的请求。
 *
 * **对齐 ProComponents 的 `ProFieldRequestData`**：
 * ```ts
 * request: (params, props) => Promise<{ label: ReactNode; value: string; disabled?: boolean }[]>
 * ```
 *
 * @param params 请求参数（**含 `keyWords`**）
 * @returns 选项列表
 */
export type FieldRequest = (
  params: { keyWords?: string } & Record<string, unknown>,
  props: FieldConfig,
) => Promise<FieldOption[]>;

/**
 * 远程选项。
 */
export interface FieldOption {
  /** 显示文本。 */
  label: React.ReactNode;
  /** 值。 */
  value: string | number;
  /** 是否禁用。 */
  disabled?: boolean;
  /** 子选项（**树形**）。 */
  children?: FieldOption[] | undefined;
}

/**
 * 「值对象」—— 描述 `progress` / `money` / `percent` / `image` 这类特殊类型的额外属性。
 *
 * **对齐 ProComponents 的 `ProFieldValueObjectType`**。
 */
export interface FieldValueObject {
  /** 类型。 */
  type?: 'progress' | 'money' | 'percent' | 'image' | undefined;
  /** 状态。 */
  status?: 'normal' | 'active' | 'success' | 'exception' | undefined;
  /** 本地化语言。 */
  locale?: string | undefined;
  /** 是否显示符号 —— **可以是「按值判断」的函数**。 */
  showSymbol?: ((value: any) => boolean) | boolean;
  /** 是否显示颜色 —— **可以是「按值判断」的函数**。 */
  showColor?: ((value: any) => boolean) | boolean;
  /** 精度。 */
  precision?: number | undefined;
  /**
   *  ** 是否显示千分位 **。
   *
   *  ** 为什么需要 ** ——
   *  ** 引用量要 `120,000`，** 但 **年份要 `2017`** ——
   *  ** 都是数字，** 但千分位对年份是错的 **。
   */
  thousandsSeparator?: boolean | undefined;
  /** 是否显示货币符号。 */
  moneySymbol?: boolean | undefined;
  /** 图片宽度。 */
  width?: number | undefined;
}

/**
 * 搜索时的值转换。
 *
 * **用途**：**把控件的值转成后端要的参数**。
 * ```ts
 * // 时间区间 → { startTime, endTime }
 * search: { transform: (value) => ({ startTime: value[0], endTime: value[1] }) }
 * ```
 */
export type FieldSearchTransform = (value: any) => Record<string, any>;

/**
 * 字段配置 —— **整个体系的核心**。
 *
 * **对齐 ProComponents 的 `ProColumns`**（**但更通用**，
 * **因为表格 / 表单 / 详情共用**）。
 */
export interface FieldConfig<T = any> {
  /** 字段名 —— **数据的 key**。 */
  dataIndex?: string | number | undefined;
  /** 显示名。 */
  title?: React.ReactNode | undefined;
  /** 值的类型 —— **决定用哪个控件、怎么显示**。 */
  valueType?: FieldValueType | undefined;
  /** 枚举表 —— **本地选项**。 */
  valueEnum?: FieldValueEnum | undefined;
  /**
   *  ** 选项列表 ** —— **`valueEnum` 的另一种写法**。
   *
   *  ** 为什么两个都要有 ** ——
   *  **`valueEnum` 是「值 → 显示」的映射**（**键就是值**），
   *  ** 但有些场景下「值」和「键」不一样 **，
   *  ** 或者需要额外的字段 **（**图标、禁用、描述**）。
   *
   *  ```ts
   *  // valueEnum：键就是值
   *  { valueEnum: { m: { text: '男' } } }
   *
   *  // options：值和键可以分开
   *  { options: [{ value: 1, label: '一', disabled: true }] }
   *  ```
   *
   *  ** 两者都有时，`options` 优先 **。
   */
  options?: FieldOption[] | undefined;
  /** 远程选项 —— **异步拉**。 */
  request?: FieldRequest | undefined;
  /** 自定义渲染 —— **优先级最高**。 */
  render?: ((dom: React.ReactNode, record: T, index: number) => React.ReactNode) | undefined;
  /** 值的额外描述 —— **给 `progress` / `money` 用的**。 */
  valueTypeProps?: FieldValueObject | undefined;
  /**
   * 搜索配置。
   *
   * - **`true`** —— 出现在搜索表单里（**最常用**）。
   * - **`false`** —— 不出现在搜索表单里。
   * - **对象** —— 出现在搜索表单里，**并且带值转换**。
   */
  search?:
    | boolean
    | {
        /** 值转换。 */
        transform?: FieldSearchTransform | undefined;
        /** 搜索表单里的默认占位文案。 */
        placeholder?: string | undefined;
      }
    | undefined;
  /** 表格里隐藏。 */
  hideInTable?: boolean | undefined;
  /** 表单里隐藏。 */
  hideInForm?: boolean | undefined;
  /** 详情里隐藏。 */
  hideInDescriptions?: boolean | undefined;
  /** 列表里隐藏。 */
  hideInList?: boolean | undefined;
  /** 必填。 */
  required?: boolean | undefined;
  /** 字段级校验规则。 */
  rules?: FieldRule[] | undefined;
  /** 字段宽度 —— **表格列宽**。 */
  width?: number | string | undefined;
  /** 固定列。 */
  fixed?: 'left' | 'right' | boolean | undefined;
  /** 文字对齐。 */
  align?: 'left' | 'center' | 'right' | undefined;
  /** 是否可复制。 */
  copyable?: boolean | undefined;
  /** 是否排序。 */
  sorter?: boolean | ((a: T, b: T) => number) | undefined;
  /** 排序的字段名 —— **传给 `request` 的 `sort` 用**。 */
  sortKey?: string | undefined;
  /** 空值时显示什么。 */
  emptyText?: React.ReactNode | undefined;
  /** 表单控件的额外属性。 */
  formItemProps?: Record<string, unknown> | undefined;
  /** 表格单元格的额外属性。 */
  fieldProps?: Record<string, unknown> | undefined;
  /** 占位符。 */
  placeholder?: string | undefined;
  /**
   *  ** 上传配置 ** —— **`avatar` / `image` 用**。
   *
   *  ** 为什么需要 ** ——
   *  ** 之前这两个类型的「上传按钮」点了等于没点 **：
   *  **`onClick` 就是「把值清空」**。
   *
   *  ```ts
   *  {
   *    dataIndex: 'cover',
   *    valueType: 'image',
   *    upload: {
   *      action: '/api/upload',
   *      onUpload: async (file) => {
   *        const res = await fetch('/api/upload', { method: 'POST', body: file });
   *        return (await res.json()).url;
   *      },
   *    },
   *  }
   *  ```
   */
  upload?: FieldUploadConfig | undefined;
  /** 是否禁用（**表单里**）。 */
  disabled?: boolean | undefined;
}

/**
 * 上传配置。
 */
export interface FieldUploadConfig {
  /**
   *  ** 上传地址 **。
   *
   *  ** 给了就用 AntD 的 `Upload` 走 HTTP 上传 **，
   *  ** 不给就用 `onUpload` 自己处理 **。
   */
  action?: string | undefined;
  /**
   *  ** 自定义上传 **。
   *
   *  ** 返回值就是存进 value 的东西 **（** 通常是 URL **）。
   */
  onUpload?: ((file: File) => Promise<string> | string) | undefined;
  /** 允许的文件类型。 */
  accept?: string | undefined;
  /** 上传中的提示。 */
  uploadingText?: string | undefined;
  /** 失败时的提示。 */
  errorText?: string | undefined;
  /** 没有值时的按钮文案。 */
  emptyText?: string | undefined;
}

/**
 * 字段级校验规则 —— **对齐 AntD 的 `FormItemRule`**，
 * **但只保留常用的几个**（**避免把 AntD 的类型漏进我们的公开 API**）。
 */
export interface FieldRule {
  /** 必填。 */
  required?: boolean | undefined;
  /** 提示文案。 */
  message?: string | undefined;
  /** 最小长度。 */
  min?: number | undefined;
  /** 最大长度。 */
  max?: number | undefined;
  /** 最小值。 */
  minValue?: number | undefined;
  /** 最大值。 */
  maxValue?: number | undefined;
  /** 校验正则。 */
  pattern?: RegExp | undefined;
  /** 自定义校验。 */
  validator?: ((rule: { value: any }, value: any) => Promise<void>) | undefined;
  /** 触发时机。 */
  validateTrigger?: 'onChange' | 'onBlur' | undefined;
}

/**
 * 搜索时的值转换集合 —— **多个字段可以共用一个 transform**。
 */
export type FieldSearchTransformKeyFn = (
  value: any,
  namePath: string,
  allValues: any,
) => Record<string, any>;
