/**
 * 应用级文案 —— 简体中文（L2）。
 *
 * ⚠️ **为什么单独一个命名空间** ——
 *   `app.*` 是「站点配置」用到的文案（导航、页脚、品牌语），
 * ⚠️ **它们跟着站点走，不是通用组件文案**。
 */

export const zhCNApp = {
  // ── 品牌 ──────────────────────────────────────────────
  'app.brand.tagline.main': '学术协作工作台',
  'app.brand.tagline.slides': 'AI 演示文稿生成',
  'app.brand.tagline.paper': '文献检索与管理',
  'app.brand.tagline.orchestra': '研究工作流编排',
  'app.brand.tagline.community': '学术社区',
  'app.brand.tagline.identity': '登录',

  // ── 导航 ──────────────────────────────────────────────
  'app.nav.dashboard': '工作台',
  'app.nav.apps': '应用',
  'app.nav.projects': '项目',
  'app.nav.templates': '模板',
  'app.nav.workspace': '工作区',
  'app.nav.allProjects': '全部项目',
  'app.nav.recentlyEdited': '最近编辑',
  'app.nav.sharedWithMe': '共享给我',
  'app.nav.library': '文献库',
  'app.nav.myLibrary': '我的文献',
  'app.nav.allPapers': '全部文献',
  'app.nav.recentlyRead': '最近阅读',
  'app.nav.collections': '收藏夹',
  'app.nav.flows': '流程',
  'app.nav.runs': '运行',
  'app.nav.workflows': '工作流',
  'app.nav.allFlows': '全部流程',
  'app.nav.running': '正在运行',
  'app.nav.failed': '失败',
  'app.nav.feed': '动态',
  'app.nav.topics': '话题',
  'app.nav.guidelines': '社区规范',
  'app.nav.subprojects': '子项目',

  // ── 页脚 ──────────────────────────────────────────────
  'app.footer.copyright': '© {year} ScholarSpace',
} as const;
