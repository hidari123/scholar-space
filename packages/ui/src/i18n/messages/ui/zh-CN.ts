/* *
 * UI 组件文案—— 简体中文（L2）。
 *
 * **为什么要单独一个命名空间**——
 *   `common.*` 是「业务通用」的文案（确定 / 取消 / 保存…），
 * **`ui.*` 是「组件自带」的文案**（加载中 / 下拉刷新 / 隐藏密码…）。
 *
 * **分开的理由**——
 *   业务包也会用到 `common.*`，但**不会用到 `ui.*`**——
 *   组件的内部文案不该泄漏到业务层。
 *
 * key 规范：<domain>.<section>.<element>[.<state>]
 */

export const zhCNUi = {
  // ── 原子层 ────────────────────────────────────────────
  'ui.atom.progress.label': '进度',
  'ui.atom.switch.on': '开',
  'ui.atom.switch.off': '关',
  'ui.atom.spinner.loading': '加载中',

  // ── 控件层 ────────────────────────────────────────────
  'ui.control.password.show': '显示密码',
  'ui.control.password.hide': '隐藏密码',
  'ui.control.dropdown.more': '更多',
  'ui.control.dropzone.hint': '把文件拖到这里，或点击选择',
  'ui.control.rate.label': '评分',
  'ui.control.rate.star': '{count} 星',
  'ui.control.swatch.label': '颜色',

  // ── 复合层 ────────────────────────────────────────────
  'ui.composite.toast.close': '关闭',
  'ui.composite.toast.label': '通知',
  'ui.composite.modal.close': '关闭',

  // ── 页面层 ────────────────────────────────────────────
  'ui.page.list.empty': '还没有内容',
  'ui.page.dashboard.stats': '统计',

  // ── 站点层 ────────────────────────────────────────────
  'ui.site.nav.primary': '主导航',
  'ui.site.nav.sidebar': '侧边导航',
  'ui.site.nav.footer': '页脚导航',
  'ui.site.sidebar.collapse': '收起',
  'ui.site.sidebar.expand': '展开侧栏',
  'ui.site.user.defaultName': '研究员',
  'ui.doc.toc': '目录',
  'ui.doc.updatedAt': '最后更新：{{date}}',
  'ui.command.title': '命令面板',
  'ui.command.placeholder': '搜索命令…',
  'ui.command.empty': '没有匹配的命令',
  'ui.sheet.close': '关闭',
  'ui.site.user.login': '登录',
  'ui.site.user.logout': '退出登录',
  'ui.site.user.theme': '主题外观',
  'ui.site.user.settings': '账户设置',
  'ui.site.footer.copyright': '© {year} ScholarSpace',
  'ui.site.command.placeholder': '搜索命令…',
  'ui.site.command.empty': '没有匹配的命令',
  'ui.site.switcher.label': '切换站点',

  // ── 移动端 ────────────────────────────────────────────
  'ui.mobile.nav.label': '底部导航',
  'ui.mobile.filter.title': '筛选',
  'ui.editor.leftPanel': '工具面板',
  'ui.editor.rightPanel': '属性面板',
  'ui.mobile.filter.apply': '应用',
  'ui.mobile.filter.reset': '重置',
  'ui.mobile.pull.idle': '',
  'ui.mobile.pull.pulling': '下拉刷新',
  'ui.mobile.pull.ready': '松开刷新',
  'ui.mobile.pull.refreshing': '正在刷新…',
  'ui.mobile.scroll.loading': '加载中…',
  'ui.mobile.scroll.end': '没有更多了',
  'ui.mobile.carousel.label': '轮播',

  // ── 表单 ──────────────────────────────────────────────
  'ui.input.required': '必填',
  'ui.input.optional': '可选',
  'ui.input.all': '全部',

  // ── 状态 ──────────────────────────────────────────────
  'ui.status.error.unknown': '未知错误',
  'ui.composite.toast.undo': '撤销',
  'ui.site.command.label': '命令面板',
} as const;
