"""清理插画资源 —— 只保留真正需要的。

⚠️ **现状** ——
   raw/   145 张绿幕原图   179 MB  ⚠️ 中间产物，不进仓库
   cut/   145 张透明 PNG   152 MB  ⚠️ 1024×1024 原尺寸，太大
   refs/   3 张参考图        5 MB  ⚠️ 你的图，不是我们的
   preview/ 2 张验收图      2 MB  ⚠️ 临时产物

⚠️ **要留什么** ——
   ① **成品** —— 24 场景 × 6 色系 = 144 张透明 PNG
      ⚠️ **但要缩到 512×512** —— 空状态插画显示尺寸约 160~240px，
         512 足够覆盖 2× 屏。1024 是浪费。
      ⚠️ **而且要压成 WebP 或优化 PNG** —— PNG 用 palette 模式能小 10 倍。

   ② **目录结构** ——
      ```
      packages/ui/assets/illustrations/
        ├── aurora/empty-list.webp
        ├── sky/empty-list.webp
        └── ...
      ```
      ⚠️ 按配色分目录 → 运行时按主题加载，不用运行时切色。

⚠️ **删什么** ——
   · raw/ 绿幕原图 —— 中间产物，可从 refs 重新生成
   · refs/ —— 你的参考图，不进我们的仓库
   · preview/ —— 临时验收图
   · 多余的候选图（empty-list--aurora--1.png 等）
"""

from pathlib import Path

PROJECT = Path(r"C:\work\scholarspace")
ILLUS = PROJECT / "assets" / "illustration"

# ⚠️ **成品输出位置** —— 放进 UI 包，随包发布
TARGET = PROJECT / "packages" / "ui" / "assets" / "illustrations"

# ⚠️ **成品尺寸** —— 空状态插画显示约 160~240px，512 覆盖 2× 屏
SIZE = 512

# ⚠️ **6 套配色**
SCHEMES = ["aurora", "sky", "sakura", "amber", "teal", "slate"]


def main() -> None:
    from PIL import Image

    cut_dir = ILLUS / "cut"
    if not cut_dir.exists():
        print("没有 cut 目录")
        return

    for scheme in SCHEMES:
        (TARGET / scheme).mkdir(parents=True, exist_ok=True)

    converted = 0
    skipped = 0

    for source in sorted(cut_dir.glob("*.png")):
        # ⚠️ **只处理 --0 的成品候选**（--1 是备选，丢掉）
        if not source.stem.endswith("--0"):
            skipped += 1
            continue

        parts = source.stem.split("--")
        if len(parts) != 3:
            skipped += 1
            continue

        scene_id, scheme_id, _ = parts

        # ⚠️ **裁掉透明边** —— 主体周围的大片透明是浪费
        with Image.open(source) as image:
            rgba = image.convert("RGBA")
            bbox = rgba.getchannel("A").getbbox()
            if bbox is None:
                skipped += 1
                continue

            cropped = rgba.crop(bbox)
            # ⚠️ **缩到 SIZE** —— 保持比例
            cropped.thumbnail((SIZE, SIZE), Image.LANCZOS)

            # ⚠️ **转 WebP** —— 比 PNG 小 10 倍，且支持 alpha
            target = TARGET / scheme_id / f"{scene_id}.webp"
            cropped.save(target, "WEBP", quality=88, method=6)

            converted += 1

    print(f"转换 {converted} 张，跳过 {skipped} 张")
    print(f"输出: {TARGET}")


if __name__ == "__main__":
    main()
