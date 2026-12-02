/*
 * 模板层 —— 「会自己干活」的组件。
 *
 * ======================================================================
 * 模板层 vs 其它层
 * ======================================================================
 *
 * | 层 | 特点 |
 * | --- | --- |
 * | L1~L6 | **无状态** —— **给什么显示什么** |
 * | **模板层** | **有状态、有数据流** —— **自己取数、自己联动** |
 *
 * **模板层依赖下面所有层**，**但下面不能依赖模板层**。
 *
 * ======================================================================
 * 里面有什么
 * ======================================================================
 *
 * - `Field` —— 字段抽象（**在 `react/field`**）—— **模板层的地基**。
 * - `ProTable` —— 模板表格。
 * - `ProForm` —— 模板表单。
 * - `ProList` —— 模板列表。
 * - `ProDescriptions` —— 模板描述列表。
 * - `ProSkeleton` —— 页面级骨架屏。
 */

export type { GridColProps, GridContentProps, GridGutter, GridRowProps } from './grid-content';
export { GridCol, GridContent, GridRow } from './grid-content';
export type {
  CheckCardGroupProps,
  CheckCardOption,
  CheckCardProps,
  ProCardBreakpoint,
  ProCardCollapsible,
  ProCardColSpan,
  ProCardGroupProps,
  ProCardGutter,
  ProCardProps,
  ProCardRatio,
  ProCardSplit,
  StatisticCardProps,
} from './pro-card';
export { CheckCard, CheckCardGroup, ProCard, ProCardGroup, StatisticCard } from './pro-card';
export type {
  ProDescriptionsColumnRenderContext,
  ProDescriptionsProps,
  ProDescriptionsRequest,
  ProDescriptionsRequestResult,
  ProDescriptionsRowRenderContext,
} from './pro-descriptions';
export { ProDescriptions } from './pro-descriptions';
export type {
  ProFormActionRef,
  ProFormFieldProps,
  ProFormGroupProps,
  ProFormLayout,
  ProFormProps,
  ProFormRequest,
  ProFormRequestResult,
} from './pro-form';
export { ProForm } from './pro-form';
export type { ProFormFieldTemplateProps } from './pro-form-fields';
export {
  ProFormAvatar,
  ProFormCascader,
  ProFormCheckbox,
  ProFormCode,
  ProFormColorPicker,
  ProFormDatePicker,
  ProFormDateRangePicker,
  ProFormDateTimePicker,
  ProFormDigit,
  ProFormImage,
  ProFormJsonCode,
  ProFormMoney,
  ProFormPassword,
  ProFormPercent,
  ProFormRadio,
  ProFormRadioButton,
  ProFormRate,
  ProFormSegmented,
  ProFormSelect,
  ProFormSelectWithEnum,
  ProFormSlider,
  ProFormSwitch,
  ProFormText,
  ProFormTextArea,
  ProFormTimePicker,
  ProFormTimeRangePicker,
  ProFormTreeSelect,
} from './pro-form-fields';
export { ProFormGroup } from './pro-form-group';
export type { ProListItem, ProListProps, ProListToolbarConfig } from './pro-list';
export { ProList } from './pro-list';
export type { ProSkeletonPage, ProSkeletonProps } from './pro-skeleton';
export {
  DetailPageSkeleton,
  FormPageSkeleton,
  ListPageSkeleton,
  ProSkeleton,
} from './pro-skeleton';
export type {
  ProTableActionRef,
  ProTableFilter,
  ProTableProps,
  ProTableRequest,
  ProTableRequestResult,
  ProTableSearchConfig,
  ProTableSort,
  ProTableToolbarConfig,
} from './pro-table';
export { ProTable } from './pro-table';
