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
