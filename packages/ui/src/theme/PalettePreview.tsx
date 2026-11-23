/**
 * 配色预览 —— 5 套方案并排对比。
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
 */

import { useMemo, useState } from 'react';
// ⚠️ **不能用 `@scholarspace/ui` 自引用** ——
//    esbuild 打包时解析不了自己的包名（exports 指向还没生成的 dist）。
//    组件内部一律用相对路径。
import {
  Alert,
  Avatar,
  Button,
  Card,
  ConfigProvider,
  Flex,
  Progress,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  type theme,
} from '../antd';
import { PALETTE_OPTIONS, type PaletteOption } from './palettes';
import { buildAntdTheme } from './provider';

/**
 * 把方案转成 AntD 主题（含浅色/暗色）。
 */
function buildPreviewTheme(
  option: PaletteOption,
  isDark: boolean,
): Parameters<typeof theme.getDesignToken>[0] {
  const base = buildAntdTheme(
    {
      colorPrimary: option.colorPrimary,
      borderRadius: option.borderRadius,
      colors: {
        info: option.colorInfo,
        success: option.colorSuccess,
        warning: option.colorWarning,
        error: option.colorError,
      },
    },
    isDark,
  );

  return {
    ...base,
    token: {
      ...base.token,
      // ⚠️ **链接色单独覆盖** ——
      //   buildAntdTheme 里 colorLink = colorPrimary，
      //   但方案里链接色是独立配的（要更沉一点）。
      colorLink: option.colorLink,
      ...(isDark
        ? {
            colorBgBase: option.darkColorBgBase,
            colorBgContainer: option.darkColorBgContainer,
            colorBgLayout: option.darkColorBgBase,
            colorBorder: option.darkColorBorder,
            colorText: option.darkColorText,
          }
        : {
            colorBgBase: option.colorBgBase,
            colorBgContainer: option.colorBgContainer,
            colorBgLayout: option.colorBgBase,
            colorBorder: option.colorBorder,
            colorText: option.colorText,
            colorTextSecondary: option.colorTextSecondary,
          }),
    },
  };
}

/**
 * 单个方案的预览卡片。
 */
function PaletteCard({
  option,
  isDark,
  onSelect,
  selected,
}: {
  option: PaletteOption;
  isDark: boolean;
  onSelect: () => void;
  selected: boolean;
}) {
  const config = useMemo(() => buildPreviewTheme(option, isDark), [option, isDark]);

  const columns = [
    { title: '论文标题', dataIndex: 'title', key: 'title' },
    { title: '状态', dataIndex: 'status', key: 'status' },
  ];

  const rows = [
    { key: '1', title: 'Attention Is All You Need', status: 'published' },
    { key: '2', title: 'Deep Residual Learning', status: 'draft' },
  ];

  return (
    <ConfigProvider theme={config ?? {}}>
      <Card
        title={
          <Flex justify="space-between" align="center">
            <span>{option.name}</span>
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
          <Typography.Text type="secondary">{option.summary}</Typography.Text>

          {/* 色板 */}
          <Flex gap={4} wrap>
            {[
              option.colorPrimary,
              option.colorLink,
              option.colorInfo,
              option.colorSuccess,
              option.colorWarning,
              option.colorError,
            ].map((color) => (
              <div
                key={color}
                title={color}
                style={{
                  width: 36,
                  height: 24,
                  borderRadius: 4,
                  background: color,
                  border: '1px solid rgba(0,0,0,0.06)',
                }}
              />
            ))}
          </Flex>

          {/* 真实组件 */}
          <Space wrap>
            <Button type="primary">主按钮</Button>
            <Button>次按钮</Button>
            <Button type="text">文字按钮</Button>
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

          <Row>
            <Statistic title="论文总数" value={1250} />
          </Row>

          <Table size="small" columns={columns} dataSource={rows} pagination={false} />

          <Flex gap="middle" align="center">
            <Avatar style={{ background: option.colorPrimary }}>SS</Avatar>
            <Typography.Text type="secondary">次要文本的样子</Typography.Text>
          </Flex>
        </Flex>
      </Card>
    </ConfigProvider>
  );
}

/**
 * 小工具 —— 避免直接依赖 Row 的导入顺序问题。
 */
function Row({ children }: { children: React.ReactNode }) {
  return <div style={{ width: '100%' }}>{children}</div>;
}

/**
 * 配色预览页。
 */
export function PalettePreview() {
  const [isDark, setIsDark] = useState(false);
  const [selected, setSelected] = useState<string>('sky');

  return (
    <Flex vertical gap="large" style={{ padding: 24, minHeight: '100vh' }}>
      <Flex justify="space-between" align="center" wrap gap="middle">
        <Flex vertical gap={4}>
          <Typography.Title level={2} style={{ margin: 0 }}>
            配色方案对比
          </Typography.Title>
          <Typography.Text type="secondary">
            每张卡片里渲染的是真实组件（按钮 / 标签 / 表格 / 提示），不是色块。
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
        {PALETTE_OPTIONS.map((option) => (
          <div key={option.id} style={{ flex: '1 1 420px', minWidth: 380 }}>
            <PaletteCard
              option={option}
              isDark={isDark}
              selected={selected === option.id}
              onSelect={() => setSelected(option.id)}
            />
          </div>
        ))}
      </Flex>
    </Flex>
  );
}
