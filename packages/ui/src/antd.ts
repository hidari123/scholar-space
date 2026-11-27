/**
 * AntD 底层再导出 —— **仅供 `@scholarspace/ui` 内部使用**。
 *
 * ⚠️ **为什么单独拆一个文件** ——
 *   我们在 `react/atomic` 里封装了自己的 `Avatar` `Badge` `Divider`
 *   `Progress` `Skeleton` `Switch` `Tag`。
 *   ⚠️ **如果这两个都从 `@scholarspace/ui` 的根导出，业务代码
 *   `import { Tag } from '@scholarspace/ui'` 会拿到哪一个？**
 *   → TS 的 `export *` 冲突规则是**后者覆盖前者**，静默换掉 API，
 *   ⚠️ **后果**：`apps/web` 里的 `<Tag color="purple">` 突然报
 *   「color 属性不存在」——因为拿到的是我们的 `Tag`。
 *
 * ⚠️ **架构规则** ——
 *   · **根导出** = 唯一公开 API（我们的封装优先）
 *   · **本文件** = 底层实现，业务代码**禁止**直接 import
 *   · 护栏 G7/G29 会盯着这件事
 *
 * ⚠️ **只再导出需要的** —— 全量再导出会让 tree-shaking 失效，
 *    并让 `@scholarspace/ui` 的体积检查（G21）失去意义。
 */

// ⚠️ **类型也要隔离** —— 否则 `TagProps` 这类名字会跟我们的冲突
/**
 * ⚠️ **⚠️ React 19 兼容补丁** —— ⚠️ **必须放在最前面！**
 *
 * ⚠️ **为什么需要** ——
 *   AntD v5 的**点击光圈（wave / ripple）**依赖 `unstableSetRender`，
 *   ⚠️ **而 AntD 自带的 `defaultReactRender` 用的是 React 18 的 `ReactDOM.render`** ——
 *   ⚠️ **React 19 移除了这个 API** → ⚠️ **光圈渲染不出来**。
 *
 * ⚠️ **实测证据（V3 排查）** ——
 * ```
 * ❌ 点击时按钮内 0 次 DOM 变化（MutationObserver 抓到空数组）
 * ❌ 600ms 内找不到任何 .ant-wave 元素
 * ❌ --wave-color / --ant-motion-duration-slow 都是空
 * ```
 *
 * ✅ **这个包做的事** ——
 * ```js
 * unstableSetRender((node, container) => {
 *   container._reactRoot ||= createRoot(container);
 *   container._reactRoot.render(node);
 *   return () => new Promise((resolve) => setTimeout(() => {
 *     container._reactRoot.unmount();
 *     resolve();
 *   }, 0));
 * });
 * ```
 *
 * ⚠️ **⚠️ 顺序很重要** —— ⚠️ **必须在渲染任何 AntD 组件之前执行**，
 * ⚠️ **所以放在这个文件的最顶部**（所有 `antd` import 之前）。
 */
/**
 * ⚠️ **⚠️ Why this file is a Client Component** ——
 *   ⚠️ It imports `@ant-design/v5-patch-for-react-19`, which calls
 *   ⚠️ `unstableSetRender()` at module scope.
 *
 *   ⚠️ **Without the directive, a server component that imports this
 *   ⚠️ file evaluates the import chain on the server, and Next.js fails:
 *   ⚠️   "Attempted to call unstableSetRender() from the server but
 *   ⚠️    unstableSetRender is on the client."
 *
 *   ⚠️ The patch package itself already has 'use client', but that only
 *   ⚠️ helps when the importer is a client module too.
 */
'use client';

import '@ant-design/v5-patch-for-react-19';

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
} from 'antd';
// ⚠️ **这些 AntD 原生组件我们**还没有**封装** ——
//    如果哪天要封装（比如我们的 `Tag`），从这里移除即可，
//    ⚠️ **但必须同时在根导出里加上我们的版本**，
//    否则会出现「业务代码 import 的是我们的，但内部用的是 AntD 的」分裂。
export {
  Alert,
  App,
  AutoComplete,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Col,
  Collapse,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  Descriptions,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  Flex,
  Form,
  Grid,
  Input,
  InputNumber,
  Layout,
  List,
  Menu,
  Modal,
  Popconfirm,
  Progress,
  Radio,
  Result,
  Row,
  Segmented,
  Select,
  Skeleton,
  Space,
  Spin,
  Statistic,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  theme,
  Upload,
} from 'antd';
