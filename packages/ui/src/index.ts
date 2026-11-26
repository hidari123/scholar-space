/**
 * @scholarspace/ui — 共享设计系统。
 *
 * ⚠️ **铁律说「业务代码只能 import from '@scholarspace/ui'」**，
 *    但如果 `@scholarspace/ui` 不再导出组件，业务代码就**别无选择**
 *    `import { Button, Form, Input } from '@scholarspace/ui';`
 *    并让 `@scholarspace/ui` 的体积检查（G21）失去意义。
 *
 * ⚠️ **三层结构** ——
 *    T0 基础（Provider/主题/i18n）
 *    T1~T6 组件（原语/布局/导航/展示/输入/反馈）
 *    T7 业务组件 —— **不进这个包**（各站自己写）
 */

// ── T0 基础 ───────────────────────────────────────────
export * from './antd';
export type { LocaleDefinition } from './i18n/locales';
export {
  BUILTIN_LOCALES,
  DEFAULT_LOCALE,
  detectLocale,
  getLocaleDefinition,
  isLocaleSupported,
  L1_LOCALES,
  LOCALES,
} from './i18n/locales';
export type { CommonMessageKey, NamespaceMessages } from './i18n/messages';
export { BUILTIN_MESSAGES, enUS, mergeMessages, zhCN } from './i18n/messages';
export type { I18nContextValue, I18nProviderProps } from './i18n/provider';
export { I18nProvider, useI18n, useTranslate } from './i18n/provider';
export type {
  LocaleTable,
  MessageTable,
  MessageVars,
  PartialMessageTable,
} from './i18n/resolver';
export {
  buildLocaleTable,
  findPlaceholderMismatches,
  interpolate,
  measureCoverage,
  resolveMessage,
} from './i18n/resolver';
// ── L0 动效原语 ─────────────────────────────────────────
export {
  type DistanceToken,
  type DurationToken,
  distance,
  distanceValue,
  duration,
  durationValue,
  type EasingToken,
  easing,
  stagger,
} from './motion/config';
export type { MotionPrimitiveProps, SlideDirection } from './motion/primitives';
export {
  AnimatedPresence,
  BorderTrail,
  Collapse,
  CountUp,
  FadeIn,
  Magnetic,
  motionVars,
  NumberTicker,
  ScaleIn,
  SlideIn,
  Spotlight,
  Stagger,
  StaggerItem,
  TextShimmer,
} from './motion/primitives';
export type { ScholarSpaceProviderProps } from './provider';
export { ScholarSpaceProvider } from './provider';
export type {
  DataTableProps,
  DetailPanelProps,
  EntityCardProps,
  EntityListProps,
  StatTileProps,
  TagListProps,
  TimelineItem,
} from './react/display';
// ── T4 数据展示 ───────────────────────────────────────
export {
  DataTable,
  DetailPanel,
  EntityCard,
  EntityList,
  StatTile,
  TagList,
  TimelineList,
} from './react/display';
export type { CalloutProps, ConfirmDialogProps, ProgressBannerProps } from './react/feedback';
// ── T6 反馈 ───────────────────────────────────────────
export { Callout, ConfirmDialog, ProgressBanner } from './react/feedback';
export type {
  FilterBarProps,
  FilterChip,
  FormFieldProps,
  SearchBarProps,
  SelectOption,
  TagInputProps,
} from './react/input';
// ── T5 输入 ───────────────────────────────────────────
export {
  FilterBar,
  FilterChips,
  FilterSelect,
  FormField,
  SearchBar,
  TagInput,
} from './react/input';
export type {
  DocumentFlowProps,
  PageFrameProps,
  SectionProps,
  SplitLayoutProps,
  WorkspaceLayoutProps,
} from './react/layout';
// ── T2 布局 ───────────────────────────────────────────
export {
  DocumentFlow,
  PageFrame,
  Section,
  SplitLayout,
  WorkspaceLayout,
} from './react/layout';
export type {
  SidebarGroup,
  SidebarItem,
  SiteFooterProps,
  SiteHeaderProps,
  SiteShellProps,
  SiteSidebarProps,
} from './react/navigation';
// ── T3 导航 ───────────────────────────────────────────
export {
  FOOTER_HEIGHT,
  HEADER_HEIGHT,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_WIDTH,
  SiteBrand,
  SiteFooter,
  SiteHeader,
  SiteHeaderAction,
  SiteShell,
  SiteSidebar,
  SiteUserTrigger,
} from './react/navigation';
export type {
  AsyncBoundaryProps,
  EmptyStateProps,
  ErrorStateProps,
  LoadingStateProps,
} from './react/primitives';
// ── T1 原语 ───────────────────────────────────────────
export {
  AsyncBoundary,
  describeError,
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from './react/primitives';
export type { BrandConfig, UserPreferences } from './theme/brand';
export {
  applyPreferences,
  brandFromSearchParams,
  DEFAULT_BRAND,
  mergeBrand,
} from './theme/brand';
export { PalettePreview } from './theme/PalettePreview';
// ── 配色方案 ──────────────────────────────────────────
export type { ColorScheme } from './theme/palettes';
export {
  COLOR_SCHEMES,
  DEFAULT_SCHEME_ID,
  getColorScheme,
  SCHEME_IDS,
} from './theme/palettes';
export type { ScholarThemeProviderProps } from './theme/provider';
export {
  buildAntdTheme,
  resolveMode,
  ScholarThemeProvider,
  useSystemPrefersDark,
} from './theme/provider';
export { schemeSurfaces, schemeToBrand } from './theme/theme-builder';
// ── L0 设计令牌 ─────────────────────────────────────────
export {
  type ControlSizeToken,
  control,
  controlValue,
  type FontSizeToken,
  fontSize,
  fontSizeValue,
  fontWeight,
  lineHeight,
  MIN_TOUCH_TARGET,
  MOBILE_MIN_INPUT_FONT_SIZE,
  type RadiusToken,
  radius,
  type SpaceToken,
  space,
  spaceValue,
  type ZIndexToken,
  zIndex,
} from './tokens';
