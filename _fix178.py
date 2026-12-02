# ⚠️ 1) types.ts 补 info 状态 ⚠️
p = r'packages\ui\src\react\field\types.ts'
s = open(p, encoding='utf-8').read()
old = """export type FieldStatus = 'default' | 'success' | 'error' | 'processing' | 'warning';"""
new = """export type FieldStatus = 'default' | 'success' | 'error' | 'processing' | 'warning' | 'info';"""
assert old in s
s = s.replace(old, new)
open(p, 'w', encoding='utf-8', newline='').write(s)
print('types OK')

# ⚠️ 2) text.tsx：Tag 换成我们自己的 + 加 info ⚠️
p2 = r'packages\ui\src\react\field\text.tsx'
s2 = open(p2, encoding='utf-8').read()

old2 = """import { Progress, Tag, Typography } from '../../antd';"""
new2 = """import { Progress, Typography } from '../../antd';
import { Tag } from '../atomic';"""
assert old2 in s2, 'tag import'
s2 = s2.replace(old2, new2)

old3 = """const STATUS_COLOR: Record<FieldStatus, string> = {
  default: 'default',
  success: 'success',
  error: 'error',
  processing: 'processing',
  warning: 'warning',
};"""
new3 = """const STATUS_COLOR: Record<FieldStatus, string> = {
  default: 'default',
  success: 'success',
  error: 'error',
  processing: 'processing',
  warning: 'warning',
  info: 'info',
};"""
assert old3 in s2, 'status color'
s2 = s2.replace(old3, new3)

# ⚠️ 3) 只读模式也要支持 options ⚠️
old4 = """      //  ** 本地枚举优先 **。
      const local = renderValueEnum(value, valueEnum);
      if (local !== null && local !== undefined) return <>{local}</>;

      //  ** 远程选项 **。
      if (options && options.length > 0) {
        const flat = flattenOptions(options);
        const found = flat.find((opt) => String(opt.value) === String(value));
        if (found) return <>{found.label}</>;
      }
      return <Typography.Text>{String(value)}</Typography.Text>;"""
new4 = """      //  ** 本地枚举优先 **。
      const local = renderValueEnum(value, valueEnum);
      if (local !== null && local !== undefined) return <>{local}</>;

      //  ** 远程选项 **。
      if (options && options.length > 0) {
        const flat = flattenOptions(options);
        const found = flat.find((opt) => String(opt.value) === String(value));
        if (found) return <>{found.label}</>;
      }

      //  ** `config.options` ** —— ** 显式给的选项列表 **。
      if (config.options && config.options.length > 0) {
        const flat = flattenOptions(config.options);
        const found = flat.find((opt) => String(opt.value) === String(value));
        if (found) return <>{found.label}</>;
      }

      return <Typography.Text>{String(value)}</Typography.Text>;"""
assert old4 in s2, 'options in text'
s2 = s2.replace(old4, new4)

open(p2, 'w', encoding='utf-8', newline='').write(s2)
print('text OK')
