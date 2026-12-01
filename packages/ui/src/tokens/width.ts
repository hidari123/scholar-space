/* *
 * 设计令牌—— 内容宽度。
 *
 * ======================================================================
 *  ** 为什么要有这个** ——
 * ======================================================================
 *
 * **用户反馈**：「DashboardPage 和 EditorPage 也是要最大宽度的，
 * **这个可以自行配置，不要写死**，**所有的组件都需要可配置**，
 * **可以传入最大宽度或者百分比或者百分比 vw 或者其他**」。
 *
 * **实测根因**——**宽度散落在各个地方写死**：
 * ```
 * pages.css:798   .ss-page-editor-main { max-width: 760px; }   ←  写死
 * pages.css:519   .ss-page-detail-aside { width: 280px; }     ←  写死
 * pages.css:466   .ss-page-grid-2 { minmax(320px, 1fr) }      ←  写死
 * pages.css:1175  .ss-auth-panel { max-width: 400px; }       ←  写死
 * ```
 * **而且 `PageContainer` 只认三个字面量**， **传不了任意值**。
 *
 * ======================================================================
 *  ** 三种形态** ——
 * ======================================================================
 *
 * | 形态 | 例 | 说明 |
 * |---|---|---|
 * | **预设** | `'fluid'` / `'fixed'` / `'narrow'` | 常用档位 |
 * | **长度** | `'900px'` / `'72rem'` | 绝对值 |
 * | **百分比** | `'80%'` | **相对父容器** |
 * | **视口** | `'90vw'` / `'50vh'` | **相对视口** |
 *
 * ** 百分比和 vw 的区别** ——
 *    **`'80%'`  相对「父容器」**（ **内容区宽度**）；
 *    **`'90vw'`  相对「视口」**（ **含侧栏**）。
 *    ** 侧栏展开时， `'90vw'` 会把内容顶出屏幕**，
 *    ** 所以侧栏布局里   优先用 `%`**。
 */

/* *
 *  ** 内容宽度** ——  **预设 / 长度 / 百分比 / 视口**。
 *
 *  ** 用模板字面量类型** ——  **TS 会校验格式**，
 *  **传错（比如 `'900'`  少单位） 编译期就报错**。
 */
export type ContentWidth =
  //  **预设**
  | 'fluid'
  | 'fixed'
  | 'narrow'
  //  **绝对长度**
  | `${number}px`
  | `${number}rem`
  | `${number}em`
  //  **相对父容器**
  | `${number}%`
  //  **相对视口**
  | `${number}vw`
  | `${number}vh`;

/* *
 *  ** 预设宽度表** ——  **和 ProComponents 对齐**。
 *
 *  ** 为什么 `fluid` 不再是 `100%`** ——
 *    **用户要求「每个宽度模式定个最大宽度」**。
 *    **实测**：**4K 屏（3840px）上 `100%` 会把表格的列间距拉到极开**，
 *    **眼睛要扫很远才能从一行看到下一行**。
 *    **所以 `fluid` 给 1600px 的天花板**。
 *
 *  ** 为什么不用 `none`** ——
 *    **`none`  会让 `max-width` 完全失效**，
 *    **但 `100%`  在有 padding 的容器里  会溢出**。
 *    ** 统一用百分比**， **配合 `box-sizing: border-box`**（ **全局已设**）。
 *
 *  ** 窄屏怎么降级** ——
 *    **预设值在窄屏上一律降到 `100%`（撑满）**，
 *    **因为 1152px 在 600px 屏上必然溢出**。
 *    **这个降级由 `responsive.css` 负责**（ **CSS 变量 + media query**）。
 */
export const CONTENT_WIDTH_PRESETS = {
  /** 满宽 —— 仪表盘、宽表格。4K 屏上封顶 1600px。 */
  fluid: '1600px',
  /** 1152px —— ProComponents 的默认值，列表页/详情页。 */
  fixed: '1152px',
  /** 760px —— 表单页、登录页。 */
  narrow: '760px',
} as const;

/**
 *  ** 解析内容宽度** ——  **把预设和任意值统一成 CSS 长度**。
 *
 *  ** 为什么不在 CSS 里做** ——
 *    **预设是「语义名」**（`'fixed'`）， **CSS 不认识它**；
 *    **必须在 JS 里映射成实际长度**。
 *    ** 其它值（`px` / `%` / `vw`） 原样透传**，
 *    ** 所以「不传就默认最大宽度」这条规则  只作用于预设**。
 *
 * @param width 内容宽度（ 预设名或任意 CSS 长度）
 * @returns CSS 长度字符串
 */
export function resolveContentWidth(width: ContentWidth | undefined): string {
  if (width === undefined) {
    //  ** 默认给「最大宽度」** ——
    //    **用户要求：「如果没传的话， 默认要给最大宽度的，
    //     跟之前的保持一致」**。
    return CONTENT_WIDTH_PRESETS.fluid;
  }

  if (width === 'fluid') return CONTENT_WIDTH_PRESETS.fluid;
  if (width === 'fixed') return CONTENT_WIDTH_PRESETS.fixed;
  if (width === 'narrow') return CONTENT_WIDTH_PRESETS.narrow;

  //  **任意 CSS 长度** ——  **原样透传**
  return width;
}

/**
 *  ** 解析「有上限」的宽度** ——  **给「吃满剩余空间」的布局用**。
 *
 *  ** 为什么要有这个** ——
 *    **三栏布局的中间栏  要「fit 剩下的宽度」**，
 *    **但  也不能无限拉宽**（ **一行太长不好读**）。
 *    ** 所以： 默认 `100%`（吃满）， 调用方可以传一个上限**。
 *
 * @param maxWidth 最大宽度（ 预设名或任意 CSS 长度）
 * @returns CSS 长度字符串
 */
export function resolveContentMaxWidth(maxWidth: ContentWidth | undefined): string {
  if (maxWidth === undefined) {
    //  **默认「最大」** ——  **吃满剩余空间**
    return '100%';
  }

  return resolveContentWidth(maxWidth);
}
