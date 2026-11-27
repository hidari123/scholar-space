/**
 * 应用根组件 —— Provider + 路由。
 *
 * ⚠️ **Provider 顺序不能反** ——
 * 主题 Provider 在外，i18n 在内：
 * AntD 的 locale 依赖 i18n 的 locale 值。
 */

import {
  type BrandConfig,
  getColorScheme,
  PalettePreview,
  ScholarSpaceProvider,
  schemeToBrand,
} from '@scholarspace/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { usePreferences } from '../core/preferences';
import { APP_MESSAGES } from '../i18n';
import AtomsPage from '../pages/dev/AtomsPage';
import { CompositeLab } from '../pages/dev/CompositeLab';
import { ControlLab } from '../pages/dev/ControlLab';
import ErrorsPage from '../pages/dev/ErrorsPage';
import GalleryPage from '../pages/dev/GalleryPage';
import LayoutPage from '../pages/dev/LayoutPage';
import { MobileLab } from '../pages/dev/MobileLab';
import MotionPage from '../pages/dev/MotionPage';
import { OverlayLabWithToasts } from '../pages/dev/OverlayLab';
import { PageLab } from '../pages/dev/PageLab';
import StatesPage from '../pages/dev/StatesPage';
import { HelpPage, PrivacyPage, TermsPage } from '../pages/legal/LegalPages';
import { AppShell } from './AppShell';
import { DashboardPage } from './pages';

/**
 * 路由表。
 *
 * ⚠️ **主仓是「集成壳」** ——
 *    业务功能都在各自的独立仓里（各自独立部署）。
 *    这里只保留工作台，以及到各独立站的跳转入口。
 *
 * ⚠️ **`/palette` 是配色预览** ——
 *    临时页面，选完配色就删。
 *    它不走 `AppShell` —— 要的是「裸」的对比环境。
 */
const router = createBrowserRouter([
  {
    path: '/palette',
    element: <PalettePreview />,
  },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      // ⚠️ **⭐ 信息页** —— ⚠️ **帮助 / 隐私 / 条款**
      // ⚠️ **⚠️ 三页的版式一样**，⚠️ **所以共用一个 `DocPage` 骨架**。
      { path: 'help', element: <HelpPage /> },
      // ⚠️ **⭐ 弹层实验室** —— ⚠️ **V3 的可视化验证页**
      { path: 'dev/overlays', element: <OverlayLabWithToasts /> },
      // ⚠️ **⭐ 控件实验室** —— ⚠️ **L2 控件 18 个的可视化验证页**
      { path: 'dev/controls', element: <ControlLab /> },
      // ⚠️ **⭐ 复合层实验室** —— ⚠️ **L3 复合组件的可视化验证页**
      { path: 'dev/composite', element: <CompositeLab /> },
      // ⚠️ **⭐ 页面骨架实验室** —— ⚠️ **L4 页面骨架的可视化验证页**
      { path: 'dev/pages', element: <PageLab /> },
      // ⚠️ **⭐ 移动端实验室** —— ⚠️ **L6 移动端组件的可视化验证页**
      { path: 'dev/mobile', element: <MobileLab /> },
      { path: 'dev/gallery', element: <GalleryPage /> },
      { path: 'dev/atoms', element: <AtomsPage /> },
      { path: 'dev/layout', element: <LayoutPage /> },
      { path: 'dev/errors', element: <ErrorsPage /> },
      { path: 'dev/states', element: <StatesPage /> },
      { path: 'dev/motion', element: <MotionPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'terms', element: <TermsPage /> },
    ],
  },
]);

/**
 * 应用根组件。
 */
export function App() {
  const preferences = usePreferences();

  // ⚠️ **配色方案 → 品牌配置** ——
  // 用户选的方案优先；
  // 找不到（比如旧版本存的 ID）就退回默认方案。
  const scheme = getColorScheme(preferences.scheme);

  // ⚠️ **⚠️ 用 `schemeToBrand()` 而不是手工拼** ——
  //   手工拼只能拿到「主色 + 4 个语义色」，
  //   ⚠️ **表面色（背景/边框/文字）和渐变/光晕全都拿不到** ——
  //   ⚠️ **结果就是页面全白、边框是冷灰、6 套配色看起来一模一样**。
  const baseBrand: BrandConfig = scheme
    ? schemeToBrand(scheme, false)
    : { colorPrimary: '#6A57E0', mode: 'auto' };

  const brand: BrandConfig = {
    ...baseBrand,
    // ⚠️ **用户偏好覆盖品牌** —— 自定义主色 > 方案主色
    colorPrimary: preferences.brandColor ?? baseBrand.colorPrimary,
    // ⚠️ **视觉档位** —— 「现代」还是「保守」
    ...(preferences.visualPreset !== undefined ? { visualPreset: preferences.visualPreset } : {}),
  };

  return (
    <ScholarSpaceProvider
      brand={brand}
      locale={preferences.locale}
      // ⚠️ **主站文案** —— 通过 namespaces 合并，
      //    这样 `common.*` 那些公共文案不会丢。
      namespaces={{ app: APP_MESSAGES }}
      preferences={{
        // ⚠️ **'system' 对应 AntD 的 'auto'** ——
        // 两套命名不一样，这里做一次映射。
        mode: preferences.colorMode === 'system' ? 'auto' : preferences.colorMode,
        density: preferences.density === 'compact' ? 'compact' : 'default',
      }}
    >
      <QueryClientProvider
        client={
          new QueryClient({
            defaultOptions: {
              queries: {
                // ⚠️ **重试 2 次** —— 网络抖动不该直接报错
                retry: 2,
                // ⚠️ **不自动刷新** —— 学术数据不会秒级变化
                staleTime: 30_000,
              },
            },
          })
        }
      >
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ScholarSpaceProvider>
  );
}
