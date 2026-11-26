/**
 * 设置面板 —— 语言 / 配色方案 / 品牌色。
 *
 * ⚠️ **用 `@scholarspace/ui` 的组件** ——
 * 业务代码不直接 import antd（护栏 G7）。
 */

import {
  Button,
  COLOR_SCHEMES,
  /**
   * ⚠️ **用 AntD 原版的 `ColorPicker`** ——
   *   这是完整的颜色选择器（吸管 + 渐变面板），回调给的是 `Color` 对象。
   *   ⚠️ **我们封装的是 `SwatchPicker`**（预设色板），不是同一个东西。
   */
  AntdColorPicker as ColorPicker,
  Divider,
  Flex,
  Segmented,
  Select,
  Space,
  Tag,
  Typography,
} from '@scholarspace/ui';
import { useMemo } from 'react';

import { type ColorSchemeId, usePreferences } from '../core/preferences';

/** 可选界面语言。 */
const LOCALES = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' },
  { value: 'ja-JP', label: '日本語' },
  { value: 'ko-KR', label: '한국어' },
  { value: 'fr-FR', label: 'Français' },
  { value: 'de-DE', label: 'Deutsch' },
  { value: 'es-ES', label: 'Español' },
  { value: 'ar-EG', label: 'العربية (RTL)' },
] as const;

/** 可选视觉风格。 */
const VISUAL_PRESETS = [
  { value: 'modern', label: '现代', hint: '圆润 · 轻阴影 · 半粗字重' },
  { value: 'conservative', label: '经典', hint: '方正 · 克制 · 期刊风格' },
] as const;

/** 可选颜色模式。 */
const COLOR_MODES = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' },
] as const;

/**
 * 设置面板。
 */
export function SettingsPanel() {
  const preferences = usePreferences();

  const localeOptions = useMemo(
    () => LOCALES.map((item) => ({ value: item.value, label: item.label })),
    [],
  );

  const currentScheme = COLOR_SCHEMES.find((scheme) => scheme.id === preferences.scheme);

  return (
    <Flex vertical gap="large" data-testid="settings-panel">
      <div>
        <Typography.Text strong>界面语言</Typography.Text>
        <Select
          value={preferences.locale}
          options={localeOptions}
          onChange={(value) => preferences.setLocale(value as typeof preferences.locale)}
          style={{ width: '100%' }}
          aria-label="界面语言"
        />
      </div>

      {/* ⚠️ **配色方案用「卡片列表」而不是下拉** ——
          6 个方案各带一整套色，下拉里看不清。 */}
      <div>
        <Typography.Text strong>配色方案</Typography.Text>
        <Flex vertical gap={8} style={{ marginTop: 8 }}>
          {COLOR_SCHEMES.map((scheme) => {
            const active = scheme.id === preferences.scheme;

            return (
              <button
                key={scheme.id}
                type="button"
                onClick={() => preferences.setScheme(scheme.id as ColorSchemeId)}
                aria-pressed={active}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  textAlign: 'left',
                  border: active ? `2px solid ${scheme.colorPrimary}` : '1px solid #e8e8f0',
                  background: active ? `${scheme.colorPrimary}0d` : 'transparent',
                }}
              >
                {/* ⚠️ **色块展示整套** —— 主色 + 4 个语义色 */}
                <Flex gap={2} style={{ flexShrink: 0 }}>
                  <span
                    style={{
                      width: 14,
                      height: 28,
                      borderRadius: 4,
                      background: scheme.colorPrimary,
                    }}
                  />
                  <span
                    style={{
                      width: 8,
                      height: 28,
                      borderRadius: 4,
                      background: scheme.colorSuccess,
                    }}
                  />
                  <span
                    style={{
                      width: 8,
                      height: 28,
                      borderRadius: 4,
                      background: scheme.colorWarning,
                    }}
                  />
                  <span
                    style={{
                      width: 8,
                      height: 28,
                      borderRadius: 4,
                      background: scheme.colorError,
                    }}
                  />
                  <span
                    style={{
                      width: 8,
                      height: 28,
                      borderRadius: 4,
                      background: scheme.colorInfo,
                    }}
                  />
                </Flex>

                <Flex vertical gap={0} style={{ flex: 1, minWidth: 0 }}>
                  <Space size={6}>
                    <Typography.Text strong style={{ fontSize: 13 }}>
                      {scheme.name}
                    </Typography.Text>
                    {/* ⚠️ **色相标签** —— 让用户一眼知道这是哪一系 */}
                    <Tag style={{ marginInlineEnd: 0 }}>{scheme.hue}</Tag>
                    {active ? <Tag color="processing">当前</Tag> : null}
                  </Space>
                  <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                    {scheme.summary}
                  </Typography.Text>
                </Flex>
              </button>
            );
          })}
        </Flex>
      </div>

      <div>
        <Typography.Text strong>颜色模式</Typography.Text>
        <div>
          <Segmented
            options={COLOR_MODES.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            value={preferences.colorMode}
            onChange={(value) => preferences.setColorMode(value as typeof preferences.colorMode)}
            aria-label="颜色模式"
          />
        </div>
      </div>

      {/* ⚠️ **视觉风格** —— 圆角/阴影/字重的整体档位 */}
      <div>
        <Typography.Text strong>视觉风格</Typography.Text>
        <div style={{ marginTop: 8 }}>
          <Segmented
            options={VISUAL_PRESETS.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            value={preferences.visualPreset}
            onChange={(value) =>
              preferences.setVisualPreset(value as typeof preferences.visualPreset)
            }
            aria-label="视觉风格"
          />
        </div>
        <Typography.Text type="secondary" style={{ fontSize: 11 }}>
          {VISUAL_PRESETS.find((item) => item.value === preferences.visualPreset)?.hint}
        </Typography.Text>
      </div>

      <div>
        <Typography.Text strong>自定义主色</Typography.Text>
        <Space>
          {/* ⚠️ **没有自定义色时不传 value** ——
              `exactOptionalPropertyTypes` 下，
              传 `undefined` 不等于不传。 */}
          {preferences.brandColor ? (
            <ColorPicker
              value={preferences.brandColor}
              onChangeComplete={(color) => preferences.setBrandColor(color.toHexString())}
              aria-label="品牌主色"
            />
          ) : (
            <ColorPicker
              onChangeComplete={(color) => preferences.setBrandColor(color.toHexString())}
              aria-label="品牌主色"
            />
          )}
          <Button
            size="small"
            onClick={() => preferences.setBrandColor(null)}
            disabled={preferences.brandColor === null}
          >
            恢复默认
          </Button>
        </Space>
        {preferences.brandColor ? (
          <Tag color="processing">自定义色生效中（{currentScheme?.name} 的其余色不变）</Tag>
        ) : null}
      </div>

      <Divider style={{ margin: 0 }} />

      <Button
        danger
        onClick={() => {
          preferences.setLocale('zh-CN');
          preferences.setScheme('aurora');
          preferences.setBrandColor(null);
          preferences.setColorMode('system');
          preferences.setVisualPreset('modern');
        }}
      >
        全部重置
      </Button>
    </Flex>
  );
}
