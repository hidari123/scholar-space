/* *
 * @scholarspace/ui — 共享设计系统。
 *
 * **铁律说「业务代码只能 import from '@scholarspace/ui'」**，
 *    但如果 `@scholarspace/ui` 不再导出组件，业务代码就**别无选择**
 *    `import { Button, Form, Input } from '@scholarspace/ui';`
 *    并让 `@scholarspace/ui` 的体积检查（G21）失去意义。
 *
 * **三层结构**——
 *    T0 基础（Provider/主题/i18n）
 *    T1~T6 组件（原语/布局/导航/展示/输入/反馈）
 *    T7 业务组件——**不进这个包**（各站自己写）
 */

export type {
  ButtonProps,
  FormInstance,
  FormItemProps,
  FormProps,
  InputProps,
  MenuProps,
  ModalProps,
  SelectProps,
  TableProps,
  TabsProps,
} from './antd';
// ── T0 基础 ───────────────────────────────────────────
/* *
 * AntD 底层再导出——**`antd.ts` 现在只给包内部用**。
 *
 * 为什么不在这里 `export * from './antd'`——
 * 我们封装了自己的 `Avatar` `Badge` `Divider` `Progress`
 * `Skeleton` `Switch` `Tag`，
 * 而 `export *` 遇到同名会**静默覆盖**（后者盖前者）：
 * 业务代码 `import { Tag } from '@scholarspace/ui'` 会拿到我们的版本，
 * AntD 的 `Tag`（带 `color` 属性）就再也拿不到了。
 *
 * 规则是：
 *   根导出 = 我们封装的（唯一公开 API）
 *   需要 AntD 原版的，用 `Antd` 前缀显式导出
 */
/* *
 * AntD 原版的这几个组件—— 我们的封装还没覆盖到它们，
 * 但业务代码（`apps/web` 的设置面板）已经在用。
 * 加 `Antd` 前缀避免和我们的 `Tag` / `Badge` 撞名。
 *
 * 等我们的封装覆盖后，这些就可以删了。
 */
export {
  Alert,
  App,
  AutoComplete,
  Avatar as AntdAvatar,
  Badge as AntdBadge,
  Breadcrumb,
  Button as AntdButton,
  Card as AntdCard,
  Checkbox as AntdCheckbox,
  Col,
  Collapse,
  ColorPicker as AntdColorPicker,
  ConfigProvider,
  DatePicker,
  Descriptions,
  Divider as AntdDivider,
  Drawer as AntdDrawer,
  Dropdown,
  Empty,
  Flex,
  Form,
  Grid,
  Input as AntdInput,
  InputNumber as AntdInputNumber,
  Layout,
  List,
  Menu,
  Modal as AntdModal,
  Popconfirm,
  Progress as AntdProgress,
  Radio as AntdRadio,
  Result,
  Row,
  Segmented as AntdSegmented,
  Select as AntdSelect,
  Skeleton as AntdSkeleton,
  Space,
  Spin,
  Statistic,
  Steps,
  Switch as AntdSwitch,
  Table,
  Tabs as AntdTabs,
  Tag as AntdTag,
  Tooltip,
  Typography,
  theme,
  Upload,
} from './antd';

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
// ── 插画系统 ─────────────────────────────────────────────
export type { IllustrationScene } from './illustrations';
export {
  ILLUSTRATION_SCENES,
  illustrationUrl,
  isIllustrationScene,
  safeIllustrationUrl,
} from './illustrations';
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
  CountUp,
  FadeIn,
  Magnetic,
  MotionCollapse,
  motionVars,
  NumberTicker,
  ScaleIn,
  SlideIn,
  Spotlight,
  Stagger,
  StaggerItem,
  TextShimmer,
  Typewriter,
  useReducedMotion,
} from './motion/primitives';
export type { ScholarSpaceProviderProps } from './provider';
export { ScholarSpaceProvider } from './provider';
// ── L1 原子组件 ─────────────────────────────────────────
export type {
  AppIconProps,
  AtomicPopoverProps,
  AtomicTooltipProps,
  AvatarGroupProps,
  AvatarProps,
  AvatarSizeToken,
  BadgeProps,
  BeamPreset,
  BeamPresetKey,
  BorderBeamCardProps,
  BorderBeamProps,
  CodeProps,
  DividerProps,
  FadeInProps,
  IconButtonProps,
  IconProps,
  IconSizeToken,
  KbdProps,
  ProgressProps,
  SkeletonProps,
  SliderProps,
  SpinnerProps,
  StateMarkProps,
  SwitchProps,
  TagProps,
} from './react/atomic';

export {
  Atmosphere,
  AtomicPopover,
  AtomicTooltip,
  Avatar,
  AvatarGroup,
  Badge,
  BEAM_PRESETS,
  BorderBeamCard,
  Code,
  Divider,
  FadeInContainer,
  getBeamPreset,
  Icon,
  IconBell,
  IconButton,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCopy,
  IconEdit,
  IconFile,
  IconGlobe,
  IconHelp,
  IconInfo,
  IconLogout,
  IconMenu,
  IconPalette,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconShield,
  IconSun,
  IconUser,
  IconWarning,
  iconSize,
  Kbd,
  PointerGlow,
  Progress,
  Skeleton,
  Slider,
  Spinner,
  StateMark,
  Switch,
  Tag,
} from './react/atomic';

// ── L3 复合组件 ─────────────────────────────────────────
export type {
  CardProps as CompositeCardProps,
  CardVariant,
  DataTableProps as CompositeDataTableProps,
  DrawerProps as CompositeDrawerProps,
  EmptyStateProps,
  IllustrationProps,
  ModalProps as CompositeModalProps,
  ResultPageProps,
  ToastItem,
  ToastProviderProps,
} from './react/composite';
export {
  Card,
  DataTable,
  Drawer,
  EmptyState,
  Illustration,
  Modal,
  Optimistic,
  ResultPage,
  SuccessCheck,
  ToastProvider,
  useToast,
} from './react/composite';
// ── L2 控件组件 ─────────────────────────────────────────
/* *
 * **类型名要加 `Control` 前缀**——
 *   AntD 的 `ButtonProps` / `InputProps` / `SelectProps` / `TabsProps`
 *   也从根导出，**同名会冲突**。
 *   组件名用 `Button` / `Input`（我们的是标准名），
 *   类型名用 `ControlButtonProps`（区分来源）。
 */
export type {
  ButtonGroupProps,
  ButtonProps as ControlButtonProps,
  ButtonSize,
  ButtonVariant,
  CheckboxProps,
  ControlGroupProps,
  ControlStatus,
  InputProps as ControlInputProps,
  NumberInputProps,
  RadioProps,
  SearchInputProps,
  SegmentedControlProps,
  SelectOption as ControlSelectOption,
  SelectProps as ControlSelectProps,
  TabItem,
  TabsProps as ControlTabsProps,
  TextareaProps,
} from './react/control';
export {
  Button,
  ButtonGroup,
  Checkbox,
  ControlGroup,
  Input,
  NumberInput,
  Radio,
  SearchInput,
  SegmentedControl,
  /**
   * AntD 兼容别名—— 业务代码原来写的是 `Segmented`。
   * **指向我们的 `SegmentedControl`**（带滑块指示器）。
   */
  SegmentedControl as Segmented,
  Select,
  Tabs,
  Textarea,
} from './react/control';
export type {
  DropdownItem,
  DropdownMenuProps,
  DropZoneProps,
  MenuBarProps,
  MenuItem,
  PopoverCardProps,
  RateProps,
  SwatchPickerProps,
} from './react/control/extra';
export {
  DropdownMenu,
  DropZone,
  MenuBar,
  PopoverCard,
  Rate,
  SwatchPicker,
} from './react/control/extra';
export type {
  DetailPanelProps,
  EntityCardProps,
  EntityListProps,
  StatisticProps as StatisticDisplayProps,
  StatTileProps,
  TagListProps,
  TimelineItem,
} from './react/display';
// ── T4 数据展示 ───────────────────────────────────────
/* *
 * **旧的 `DataTable` 不再从根导出**——
 *   `react/composite` 提供了更好的版本（空态接 144 张插画）。
 */
export {
  DetailPanel,
  EntityCard,
  EntityList,
  Statistic as StatisticDisplay,
  StatTile,
  TagList,
  TimelineList,
} from './react/display';
export type { CalloutProps, ConfirmDialogProps, ProgressBannerProps } from './react/feedback';
// ── T6 反馈 ───────────────────────────────────────────
export { Callout, ConfirmDialog, ProgressBanner } from './react/feedback';
// ── T5.5 模板层 · Field ─────────────────────────────────
/* *
 * **Field 是模板层的地基** ——
 *   同一份字段配置，在表格里是只读文本、
 *   在表单里是可编辑控件、在详情里是描述项。
 *
 * **`valueType` 的取值完全对齐 ProComponents**
 *   （`@ant-design/pro-utils` 的 `ProFieldValueTypeWithFieldProps`，**46 种**），
 *   **这样从 ProComponents 迁移过来的列定义不用改**。
 */
export type {
  FieldConfig,
  FieldMode,
  FieldOption,
  FieldRequest,
  FieldRule,
  FieldSearchTransform,
  FieldSearchTransformKeyFn,
  FieldStatus,
  FieldValueEnum,
  FieldValueEnumItem,
  FieldValueObject,
  FieldValueType,
} from './react/field';
export {
  enumToOptions,
  Field,
  FieldEditor,
  FieldText,
  flattenOptions,
  formatDate,
  formatFromNow,
  formatMoney,
  formatNumber,
  pickValue,
  renderValueEnum,
  useFieldOptions,
} from './react/field';
/* *
 * **安全版文案 hook**——
 *   没有 `I18nProvider` 时不抛错（返回 key 本身）。
 * **组件库里的组件应该用它**，这样宿主没包 Provider 也不会崩。
 */
export { useSafeTranslate } from './react/i18n-safe';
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
  BottomNavItem,
  BottomNavProps,
  BottomSheetProps,
  FilterSheetProps,
  ResponsiveDialogProps,
  SafeAreaProps,
  StickyActionBarProps,
} from './react/mobile';
export {
  BottomNav,
  BottomSheet,
  FilterSheet,
  ResponsiveDialog,
  SafeArea,
  StickyActionBar,
} from './react/mobile';
// ── L6 移动端 ─────────────────────────────────────────
/* *
 * **响应式契约**——
 *   组件内部用 `useBreakpoint()` 判断形态，
 * **业务代码不用自己判断断点**。
 */
export type {
  Breakpoint,
  BreakpointState,
} from './react/mobile/breakpoint';
export {
  BREAKPOINTS,
  MOBILE_MAX_WIDTH,
  SAFE_AREA,
  SAFE_AREA_BOTTOM_PADDING,
  useBreakpoint,
  useIsMobile,
  useViewportWidth,
} from './react/mobile/breakpoint';
export type {
  CardListItem,
  CardListProps,
  CarouselProps,
  InfiniteScrollProps,
  PullState,
  PullToRefreshProps,
  SwipeAction,
  SwipeActionsProps,
  ViewportProps,
} from './react/mobile/gestures';
export {
  CardList,
  Carousel as MobileCarousel,
  InfiniteScroll,
  PullToRefresh,
  SwipeActions,
  Viewport,
} from './react/mobile/gestures';
/* *
 * **旧的插槽版 `SiteShell` / `SiteHeader` / `SiteSidebar` / `SiteFooter` / `SiteBrand`
 *    不再从根导出**——
 *   `react/site` 提供了**配置驱动**的版本（传一份 `SiteConfig` 就出标准布局）。
 * **旧文件保留**—— 里面还有 `SiteUserTrigger` / `SiteHeaderAction` 在用，
 *   后面 B5 会把它们也搬进 `react/site`。
 */
export type { SidebarItem } from './react/navigation';
// ── T3 导航 ───────────────────────────────────────────
export {
  FOOTER_HEIGHT,
  HEADER_HEIGHT,
  SiteHeaderAction,
  SiteUserTrigger,
} from './react/navigation';
// ── L4 页面骨架 ─────────────────────────────────────────
/* *
 * **页面骨架是「标准格式」的核心**——
 *   6 个独立站的每个页面都是这几个骨架的组合，
 * **只要骨架统一，5 个站就长得像同一个产品。**
 */
export type {
  AuthPageProps,
  DashboardPageProps,
  DetailPageProps,
  DocPageProps,
  DocSection,
  EditorPageProps,
  FormPageProps,
  ListPageProps,
  PageContainerProps,
  PageTransitionProps,
  SettingsPageProps,
  StatItem,
} from './react/page';
export {
  AuthPage,
  DashboardPage,
  DetailPage,
  DocAccordion,
  DocPage,
  EditorPage,
  FormPage,
  ListPage,
  PageContainer,
  PageTransition,
  SettingsPage,
} from './react/page';
export type {
  AsyncBoundaryProps,
  ErrorStateProps,
  LoadingStateProps,
} from './react/primitives';
// ── T1 原语 ───────────────────────────────────────────
/* *
 * **旧的 `EmptyState` 不再从根导出**——
 *   `react/composite` 提供了更好的版本（接 144 张插画，按配色自动切换）。
 */
export {
  AsyncBoundary,
  describeError,
  ErrorState,
  InlineError,
  LoadingState,
} from './react/primitives';
// ── L5 站点层 ─────────────────────────────────────────
/* *
 * **配置驱动**——
 *   5 个独立站共用一套壳，只喂不同的 `SiteConfig`。
 */
export type {
  BackdropProps,
  BackdropVariant,
  BreadcrumbItem,
  CommandItem,
  CommandPaletteProps,
  HeaderNavItem,
  MenuDataItem,
  RouteItem,
  SidebarGroup,
  SidebarNavItem,
  SiteBrandProps,
  SiteConfig,
  SiteFeatures,
  SiteFooterConfig,
  SiteFooterProps,
  SiteHeaderProps,
  SiteId,
  SiteProviderProps,
  SiteSearchProps,
  SiteShellProps,
  SiteSidebarProps,
  SiteSwitcherProps,
  SiteUserMenuProps,
  UserMenuItem,
} from './react/site';
export {
  Backdrop,
  CommandPalette,
  getActiveMenuKey,
  getBreadcrumb,
  getMenuData,
  getMenuWithActive,
  getPageTitle,
  getSiteConfig,
  listSites,
  renderBreadcrumb,
  resolveLabel,
  SITE_REGISTRY,
  SiteBrand,
  SiteFooter,
  SiteHeader,
  SiteProvider,
  SiteRegistry,
  SiteSearch,
  SiteShell,
  SiteSidebar,
  SiteSwitcher,
  SiteUserMenu,
  useSite,
} from './react/site';
// ── T5.5 模板层 ─────────────────────────────────────────
/* *
 * **模板层是「会自己干活」的组件**——
 *   `ProTable` 自己取数、自己分页、自己生成搜索表单；
 *   `ProForm` 自己校验、自己提交；
 *   `ProList` 复用 `ProTable` 的 request。
 *
 * **它们的地基是 `Field`**（**上面那组导出**）——
 *   **同一份字段配置，在表格 / 表单 / 详情里都能用**。
 */
export type {
  CheckCardGroupProps,
  CheckCardOption,
  CheckCardProps,
  GridColProps,
  GridContentProps,
  GridGutter,
  GridRowProps,
  ProCardBreakpoint,
  ProCardCollapsible,
  ProCardColSpan,
  ProCardGroupProps,
  ProCardGutter,
  ProCardProps,
  ProCardRatio,
  ProCardSplit,
  ProDescriptionsColumnRenderContext,
  ProDescriptionsProps,
  ProDescriptionsRequest,
  ProDescriptionsRequestResult,
  ProDescriptionsRowRenderContext,
  ProFormActionRef,
  ProFormFieldProps,
  ProFormFieldTemplateProps,
  ProFormGroupProps,
  ProFormLayout,
  ProFormProps,
  ProFormRequest,
  ProFormRequestResult,
  ProListItem,
  ProListProps,
  ProListToolbarConfig,
  ProSkeletonPage,
  ProSkeletonProps,
  ProTableActionRef,
  ProTableFilter,
  ProTableProps,
  ProTableRequest,
  ProTableRequestResult,
  ProTableSearchConfig,
  ProTableSort,
  ProTableToolbarConfig,
  StatisticCardProps,
} from './react/template';
export {
  CheckCard,
  CheckCardGroup,
  DetailPageSkeleton,
  FormPageSkeleton,
  GridCol,
  GridContent,
  GridRow,
  ListPageSkeleton,
  ProCard,
  ProCardGroup,
  ProDescriptions,
  ProForm,
  ProFormAvatar,
  ProFormCascader,
  ProFormCheckbox,
  ProFormCode,
  ProFormColorPicker,
  ProFormDatePicker,
  ProFormDateRangePicker,
  ProFormDateTimePicker,
  ProFormDigit,
  ProFormGroup,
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
  ProList,
  ProSkeleton,
  ProTable,
  StatisticCard,
} from './react/template';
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
export type { AntDStyleProviderProps } from './theme/ssr-styles';
export {
  AntDStyleProvider,
  extractAntdStyle,
  getAntdStyleCache,
  useAntdStyleCache,
} from './theme/ssr-styles';
export {
  buildGlobalCssVars,
  schemeSurfaces,
  schemeToBrand,
} from './theme/theme-builder';
export type { ThemeStyleProps } from './theme/theme-style';
export { ThemeStyle } from './theme/theme-style';
export type {
  RadiusScale,
  ShadowScale,
  SpacingScale,
  VisualPreset,
  VisualTokens,
} from './theme/visual';
/* *
 * **视觉档位**——「现代」还是「保守」。
 *   圆角分级 / 阴影两档 / 字重克制 / 过渡跟手。
 */
export {
  applyVisualTokens,
  CONSERVATIVE_VISUAL,
  getVisualTokens,
  MODERN_VISUAL,
} from './theme/visual';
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
