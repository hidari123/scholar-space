/**
 * 配色预览 —— 整套配色方案并排对比。
 *
 * ⚠️ **为什么要「预览页」而不是只给 hex** ——
 *    颜色好不好看是**看到才知道**的。
 *    光给一堆 hex 值没法判断：
 *    主色和背景的对比够不够、状态色搭不搭、
 *    卡片和边框分不分得开。
 *
 * ⚠️ **预览要展示真实场景** ——
 *    所以这里渲染的是真的组件（Button / Card / Tag / Table），
 *    不是色块。色块好看但组件难看 = 白搭。
 *
 * ⚠️ **要展示「整套」** ——
 *    主色阶（AntD 派生的 10 档）+ 语义色 + 背景层次 + 文本层次。
 *    只看主色会漏掉「背景层次对不对」这个问题。
 */

/**
 * ⚠️ **Why this file is a Client Component** ——
 *   ⚠️ It uses useState / useMemo —— 配色预览交互.
 *
 *   ⚠️ **Without the directive, a server component that imports this
 *   ⚠️ file fails under Next.js RSC:
 *   ⚠️   "You're importing a module that depends on `useState` into a
 *   ⚠️    React Server Component module."
 */
'use client';

import { useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Divider,
  Flex,
  Progress,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  theme,
} from '../antd';

import { COLOR_SCHEMES, type ColorScheme } from './palettes';
import { buildAntdTheme, schemeSurfaces, schemeToBrand } from './theme-builder';

/**
 * 造预览主题。
 *
 * ⚠️ **用 AntD 的 `getDesignToken` 拿到派生的 10 档色阶** ——
 *    这才是真实渲染用的值，不是我们自己算的。
 */
function buildPreviewTheme(scheme: ColorScheme, isDark: boolean) {
  const brand = schemeToBrand(scheme, isDark);
  const base = buildAntdTheme(brand, isDark);
  const surfaces = schemeSurfaces(scheme, isDark);

  const config = {
    ...base,
    token: {
      ...base.token,
      colorBgBase: surfaces.bgBase,
      colorBgContainer: surfaces.bgContainer,
      colorBgElevated: surfaces.bgElevated,
      colorBgLayout: surfaces.bgBase,
      colorBorder: surfaces.border,
      colorText: surfaces.text,
      colorTextSecondary: surfaces.textSecondary,
      colorLink: scheme.colorLink,
    },
  };

  // ⚠️ **拿到 AntD 真正派生的色阶** ——
  const tokens = theme.getDesignToken(config);

  return { config, tokens, surfaces };
}

/**
 * 链接色四档的「全部值」—— 给 `uniqueKey` 用。
 *
 * ⚠️ **实际值随方案变** —— 但这四个色相+明度不同，
 *    不会重复，所以用固定的占位长度就够。
 */
const LINK_COLORS = ['a', 'b', 'c', 'd'];

/**
 * 生成列表项的唯一 key。
 *
 * ⚠️ **不能用数组下标** —— biome 的 `noArrayIndexKey` 会拦，
 *    而且下标会随插入变化，React 会误认成同一项。
 */
function uniqueKey(text: string, all: string[], index: number): string {
  const seen = all.slice(0, index + 1).filter((item) => item === text).length;
  return `${text}#${seen}`;
}

/**
 * 色阶条 —— 展示 AntD 派生的主色档位。
 */
function ColorScale({
  tokens,
  scheme,
}: {
  tokens: ReturnType<typeof theme.getDesignToken>;
  scheme: ColorScheme;
}) {
  // ⚠️ **浅档用「覆盖后的实际值」** ——
  //    AntD 派生的浅档在绿/青/橙上是脏灰，
  //    方案里显式给了干净的值，要展示那个。
  const scale = [
    scheme.primaryBg,
    scheme.primaryBgHover,
    scheme.primaryBorder,
    tokens.colorPrimaryBorderHover,
    tokens.colorPrimaryTextHover,
    tokens.colorPrimary,
    tokens.colorPrimaryHover,
    tokens.colorPrimaryActive,
    tokens.colorPrimaryTextActive,
    tokens.colorPrimaryText,
  ];

  return (
    <Flex gap={2} style={{ width: '100%' }}>
      {scale.map((color, index) => (
        <div
          // ⚠️ **key 不能只带下标** ——
          // biome 的 `noArrayIndexKey` 会拦。
          // 颜色本身可能重复（AntD 派生的浅色档偶尔撞色），
          // 所以内容 + 出现次数。
          key={uniqueKey(color, scale, index)}
          title={`${index + 1}: ${color}`}
          style={{
            flex: 1,
            height: 28,
            background: color,
            borderRadius: index === 0 || index === scale.length - 1 ? 4 : 0,
          }}
        />
      ))}
    </Flex>
  );
}

/** ⚠️ **链接色四档的标签** —— 主色 + 正常 + hover + active */
const LINK_LABELS = ['主', 'link', 'hover', 'active'] as const;

/**
 * 取色相（HSV 的 H，0~360）。
 */
function hueOf(color: string): number {
  const rgb = color.slice(1);
  const r = parseInt(rgb.slice(0, 2), 16) / 255;
  const g = parseInt(rgb.slice(2, 4), 16) / 255;
  const b = parseInt(rgb.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue = 0;
  if (max === r) {
    hue = ((g - b) / delta) % 6;
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }

  hue *= 60;
  return hue < 0 ? hue + 360 : hue;
}

/**
 * 色相环示意 —— 主色和 info 在环上的相对位置。
 *
 * ⚠️ **为什么要这个** ——
 *    光看 6 个色块看不出「info 是紫的还是蓝的」。
 *    环上一画就一目了然。
 */
function HueRing({ primary, info }: { primary: string; info: string }) {
  const size = 52;
  const radius = size / 2 - 6;

  const point = (hue: number): { x: number; y: number } => {
    const rad = (hue - 90) * (Math.PI / 180);
    return { x: size / 2 + radius * Math.cos(rad), y: size / 2 + radius * Math.sin(rad) };
  };

  const primaryPoint = point(hueOf(primary));
  const infoPoint = point(hueOf(info));

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e8e8f0" strokeWidth={2} />
      {/* 主色 */}
      <circle cx={primaryPoint.x} cy={primaryPoint.y} r={5} fill={primary} />
      {/* info —— 用空心圈，表示「同一家但略偏」 */}
      <circle cx={infoPoint.x} cy={infoPoint.y} r={4} fill="none" stroke={info} strokeWidth={2} />
    </svg>
  );
}

/**
 * 单个方案的预览卡片。
 */
function SchemeCard({
  scheme,
  isDark,
  onSelect,
  selected,
}: {
  scheme: ColorScheme;
  isDark: boolean;
  onSelect: () => void;
  selected: boolean;
}) {
  const { config, tokens, surfaces } = useMemo(
    () => buildPreviewTheme(scheme, isDark),
    [scheme, isDark],
  );

  const columns = [
    { title: '论文标题', dataIndex: 'title', key: 'title' },
    { title: '状态', dataIndex: 'status', key: 'status' },
  ];

  const rows = [
    { key: '1', title: 'Attention Is All You Need', status: 'published' },
    { key: '2', title: 'Deep Residual Learning', status: 'draft' },
  ];

  const semanticColors = [
    { label: '主', color: scheme.colorPrimary },
    { label: '链接', color: scheme.colorLink },
    { label: '成功', color: scheme.colorSuccess },
    { label: '警告', color: scheme.colorWarning },
    { label: '错误', color: scheme.colorError },
    { label: '信息', color: scheme.colorInfo },
  ];

  const surfaceColors = [
    { label: '页面', color: surfaces.bgBase },
    { label: '卡片', color: surfaces.bgContainer },
    { label: '浮层', color: surfaces.bgElevated },
    { label: '边框', color: surfaces.border },
  ];

  return (
    <ConfigProvider theme={config ?? {}}>
      <Card
        title={
          <Flex justify="space-between" align="center">
            <Space>
              <span>{scheme.name}</span>
              <Tag>{scheme.hue}</Tag>
            </Space>
            {selected ? <Tag color="processing">当前</Tag> : null}
          </Flex>
        }
        extra={
          <Button type={selected ? 'primary' : 'default'} size="small" onClick={onSelect}>
            {selected ? '已选' : '选它'}
          </Button>
        }
        style={{ width: '100%' }}
      >
        <Flex vertical gap="middle">
          <Typography.Text type="secondary">{scheme.summary}</Typography.Text>

          {/* ── 主色阶（AntD 真实派生）── */}
          <div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              主色阶（浅档为方案指定值，其余 AntD 派生）
            </Typography.Text>
            <ColorScale tokens={tokens} scheme={scheme} />
          </div>

          {/* ── 语义色 ── */}
          <div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              语义色（info 带主色相 {hueOf(scheme.colorPrimary)}°→{hueOf(scheme.colorInfo)}°）
            </Typography.Text>
            <Flex gap={4} wrap>
              {semanticColors.map((item) => (
                <div
                  key={item.label}
                  title={`${item.label} ${item.color}（色相 ${hueOf(item.color)}°）`}
                  style={{
                    width: 48,
                    height: 28,
                    borderRadius: 4,
                    background: item.color,
                    border: '1px solid rgba(0,0,0,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    color: '#fff',
                  }}
                >
                  {item.label}
                </div>
              ))}
            </Flex>
            {/* ⚠️ **色相环示意** —— 一眼看出 info 和主色的关系 */}
            <HueRing primary={scheme.colorPrimary} info={scheme.colorInfo} />
          </div>

          {/* ── 链接色三档 ── */}
          <div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              链接色三档 —— 浅色底**变深**，暗色底**变浅**
            </Typography.Text>

            {/* ⚠️ **两套都展示** —— 方向相反，要能对照看 */}
            <Flex vertical gap={4}>
              <Flex gap={4} wrap align="center">
                <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                  浅
                </Typography.Text>
                {[
                  scheme.colorPrimary,
                  scheme.colorLink,
                  scheme.colorLinkHover,
                  scheme.colorLinkActive,
                ].map((color, index) => (
                  <div
                    // ⚠️ **key 不能只带下标** —— biome 会拦。
                    key={uniqueKey(color, LINK_COLORS, index)}
                    title={`浅色 ${LINK_LABELS[index]} ${color}`}
                    style={{
                      width: 48,
                      height: 24,
                      borderRadius: 4,
                      background: color,
                      border: '1px solid rgba(0,0,0,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      color: '#fff',
                    }}
                  >
                    {LINK_LABELS[index]}
                  </div>
                ))}
              </Flex>

              <Flex gap={4} wrap align="center">
                <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                  暗
                </Typography.Text>
                {[
                  scheme.colorPrimary,
                  scheme.colorLinkDark,
                  scheme.colorLinkHoverDark,
                  scheme.colorLinkActiveDark,
                ].map((color, index) => (
                  <div
                    key={uniqueKey(color, LINK_COLORS, index)}
                    title={`暗色 ${LINK_LABELS[index]} ${color}`}
                    style={{
                      width: 48,
                      height: 24,
                      borderRadius: 4,
                      background: color,
                      border: '1px solid rgba(255,255,255,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      color: '#fff',
                    }}
                  >
                    {LINK_LABELS[index]}
                  </div>
                ))}
              </Flex>
            </Flex>
          </div>

          {/* ── 背景层次 ── */}
          <div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              背景层次（页面 / 卡片 / 浮层 / 边框）
            </Typography.Text>
            <Flex gap={4}>
              {surfaceColors.map((item) => (
                <div
                  key={item.label}
                  title={item.color}
                  style={{
                    flex: 1,
                    height: 28,
                    borderRadius: 4,
                    background: item.color,
                    border: `1px solid ${surfaces.borderStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    color: surfaces.text,
                  }}
                >
                  {item.label}
                </div>
              ))}
            </Flex>
          </div>

          <Divider style={{ margin: 0 }} />

          {/* ── 真实组件 ── */}
          <Space wrap>
            <Button type="primary">主按钮</Button>
            <Button>次按钮</Button>
            <Button type="text">文字按钮</Button>
            {/* ⚠️ **真的链接** —— 看 hover 是不是变深 */}
            <Typography.Link href="#preview">这是链接（hover 看颜色变深）</Typography.Link>
          </Space>

          <Space wrap>
            <Tag color="processing">处理中</Tag>
            <Tag color="success">已完成</Tag>
            <Tag color="warning">待审</Tag>
            <Tag color="error">失败</Tag>
            <Tag>默认</Tag>
          </Space>

          <Alert
            type="info"
            showIcon
            message="这是一条说明"
            description="用来检查说明块的底色和主色搭不搭。"
          />

          <Progress percent={62} />

          <Statistic title="论文总数" value={1250} />

          <Table size="small" columns={columns} dataSource={rows} pagination={false} />

          <Flex gap="middle" align="center">
            <Avatar style={{ background: scheme.colorPrimary }}>SS</Avatar>
            <Typography.Text type="secondary">次要文本的样子</Typography.Text>
          </Flex>
        </Flex>
      </Card>
    </ConfigProvider>
  );
}

/**
 * 配色预览页。
 */
export function PalettePreview() {
  const [isDark, setIsDark] = useState(false);
  const [selected, setSelected] = useState<string>('aurora');

  return (
    <Flex vertical gap="large" style={{ padding: 24, minHeight: '100vh' }}>
      <Flex justify="space-between" align="center" wrap gap="middle">
        <Flex vertical gap={4}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            配色方案对比
          </Typography.Title>
          <Typography.Text type="secondary">
            每张卡片渲染真实组件 + AntD 真实派生的 10 档主色阶 + 背景层次。
          </Typography.Text>
        </Flex>
        <Segmented
          value={isDark ? 'dark' : 'light'}
          onChange={(value) => setIsDark(value === 'dark')}
          options={[
            { label: '浅色', value: 'light' },
            { label: '暗色', value: 'dark' },
          ]}
        />
      </Flex>

      <Flex gap="middle" wrap>
        {COLOR_SCHEMES.map((scheme) => (
          <div key={scheme.id} style={{ flex: '1 1 460px', minWidth: 400 }}>
            <SchemeCard
              scheme={scheme}
              isDark={isDark}
              selected={selected === scheme.id}
              onSelect={() => setSelected(scheme.id)}
            />
          </div>
        ))}
      </Flex>
    </Flex>
  );
}
