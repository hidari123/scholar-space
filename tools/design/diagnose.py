"""收集「组件重设计」的诊断证据 —— 让方案可验证。"""

import re
from pathlib import Path

UI = Path(r"C:\work\scholarspace\packages\ui\src")

print("=" * 70)
print("① 6 套配色的表面色 —— 定义了但没进主题")
print("=" * 70)

palettes = (UI / "theme" / "palettes.ts").read_text(encoding="utf-8")

# 各方案的表面色
scheme_blocks = re.split(r"\n  \{\n", palettes)
print("\n各方案的 lightBgBase（页面底色）：")
for match in re.finditer(r"id: '(\w+)'.*?lightBgBase: '([^']+)'", palettes, re.DOTALL):
    print(f"  {match.group(1):10s} {match.group(2)}")

print("\n⚠️ **但 theme-builder.ts 里有没有引用这些字段？**")
builder = (UI / "theme" / "theme-builder.ts").read_text(encoding="utf-8")
for field in ["lightBgBase", "lightBgContainer", "lightBorder", "lightText"]:
    in_palettes = field in palettes
    in_builder = field in builder
    marker = "❌ 没接入" if (in_palettes and not in_builder) else "✅ 已接入"
    print(f"  {field:20s} palettes:{in_palettes!s:5s}  builder:{in_builder!s:5s}  {marker}")

print("\n" + "=" * 70)
print("② 哪些组件是 AntD 的直接包装")
print("=" * 70)

total_custom = 0
total_antd = 0

for layer_dir in sorted((UI / "react").iterdir()):
    if not layer_dir.is_dir():
        continue

    custom = []
    antd = []

    for tsx in sorted(layer_dir.glob("*.tsx")):
        text = tsx.read_text(encoding="utf-8")

        # 自研组件
        for match in re.finditer(r"^export function ([A-Z][A-Za-z0-9]*)", text, re.MULTILINE):
            custom.append(match.group(1))

        # 从 antd.ts 导入的（= AntD 原版）
        for match in re.finditer(
            r"import\s*\{([^}]*)\}\s*from\s*'\.\./(?:\.\./)?antd'", text, re.DOTALL
        ):
            for name in match.group(1).split(","):
                name = name.strip()
                if re.fullmatch(r"[A-Z][A-Za-z0-9]*", name):
                    antd.append(name)

    if not custom and not antd:
        continue

    total_custom += len(custom)
    total_antd += len(antd)

    print(f"\n── {layer_dir.name} ──")
    print(f"  自研({len(custom)}): {', '.join(custom[:8])}{' …' if len(custom) > 8 else ''}")
    if antd:
        print(f"  ⚠️ 直接用 AntD({len(antd)}): {', '.join(antd)}")

print(f"\n合计：自研 {total_custom} 个 / 直接用 AntD {total_antd} 个")
print(f"⚠️ **AntD 直接占比 {total_antd / (total_custom + total_antd) * 100:.0f}%**")

print("\n" + "=" * 70)
print("③ 重复的目录结构")
print("=" * 70)

nav = set(re.findall(r"^export function ([A-Z][A-Za-z0-9]*)", (UI / "react" / "navigation" / "index.tsx").read_text(encoding="utf-8"), re.MULTILINE))
site = set(re.findall(r"^export function ([A-Z][A-Za-z0-9]*)", (UI / "react" / "site" / "index.tsx").read_text(encoding="utf-8"), re.MULTILINE))

dupes = nav & site
print(f"\n  navigation/ 和 site/ 重复: {', '.join(sorted(dupes))}")

prim = set(re.findall(r"^export function ([A-Z][A-Za-z0-9]*)", (UI / "react" / "primitives" / "index.tsx").read_text(encoding="utf-8"), re.MULTILINE))
comp = set(re.findall(r"^export function ([A-Z][A-Za-z0-9]*)", (UI / "react" / "composite" / "index.tsx").read_text(encoding="utf-8"), re.MULTILINE))
disp = set(re.findall(r"^export function ([A-Z][A-Za-z0-9]*)", (UI / "react" / "display" / "index.tsx").read_text(encoding="utf-8"), re.MULTILINE))

print(f"  primitives/ 和 composite/ 重复: {', '.join(sorted(prim & comp))}")
print(f"  display/ 和 composite/ 重复: {', '.join(sorted(disp & comp))}")

print("\n" + "=" * 70)
print("④ 遮罩透明度（弹层为什么浮不起来）")
print("=" * 70)

for tsx in sorted((UI / "react").rglob("*.tsx")):
    text = tsx.read_text(encoding="utf-8")
    for match in re.finditer(r"rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)", text):
        r, g, b, a = match.groups()
        is_black = r == g == b == "0"
        kind = "纯黑遮罩" if is_black else "彩色"
        print(f"  {tsx.relative_to(UI)}: rgba({r},{g},{b},{a})  ← {kind}")
