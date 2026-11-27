"""插画生成 —— 24 个场景 × 6 套配色。

⚠️ **核心设计** ——
   ① **角色锁定** —— 所有场景用**同一个角色**（参考图里的男生），
      这样整套插画有连续性，是「我们的吉祥物」。
   ② **风格锚定** —— 传参考图，让模型继承画风。
   ③ **配色方案化** —— 毛衣=主色，裤子=辅色，头发=深色，鞋子=浅色。

⚠️ **实测踩过的坑** ——
   · `prompt_optimizer=False` → 空白图（image-01），H3 用 `disable_prompt_enhanced`
   · JSON 传 images → 各种 `wrong type`；✅ 必须 multipart + 同名 `image` 重复传
   · 绿幕必须给 hex（#00B140）+ saturated，否则 dominance 只有 20 抠不动
   · 必须 despill，否则边缘 85% 带绿边
   · prompt 里写 "light-coloured shirt" → 模型理解成素体
     ⚠️ 必须写 "completely different colour from their skin"
"""

import base64
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

API_BASE = "https://api.minimaxi.com/v1"
KEY = os.environ.get("MINIMAX_CN_API_KEY", "")

# ⚠️ **项目路径**
PROJECT = Path(r"C:\work\scholarspace")
REFS_DIR = PROJECT / "assets" / "illustration" / "refs"
RAW_DIR = PROJECT / "assets" / "illustration" / "raw"
CUT_DIR = PROJECT / "assets" / "illustration" / "cut"
PREVIEW_DIR = PROJECT / "assets" / "illustration" / "preview"

for directory in (RAW_DIR, CUT_DIR, PREVIEW_DIR):
    directory.mkdir(parents=True, exist_ok=True)


# ══════════════════════════════════════════════════════
# ① 角色设定 —— 24 个场景共用
# ══════════════════════════════════════════════════════
CHARACTER = (
    "a small cartoon character with a round head, simple dot eyes, a tiny nose and a small mouth, "
    "messy tufted hair with an irregular shape, slightly oversized head, "
    "cream white skin"
)

STYLE = (
    "hand-drawn illustration in exactly the same style as the reference images: "
    "same naive amateur drawing quality, same thick uneven black ink outlines, "
    "same risograph grainy paper texture, same simple cartoon character design, "
    "same charming slightly clumsy hand-drawn look"
)

# ══════════════════════════════════════════════════════
# ② 6 套配色
# ══════════════════════════════════════════════════════
SCHEMES = {
    "aurora": {
        "label": "极光",
        "sweater": "#6A57E0",
        "pants": "#3D6FD9",
        "hair": "#483B98",
        "shoes": "#C0B1FA",
        "accent": "#6565E0",
    },
    "sky": {
        "label": "空青",
        "sweater": "#3D6FD9",
        "pants": "#5A8FE8",
        "hair": "#294B94",
        "shoes": "#91B6F2",
        "accent": "#4274BA",
    },
    "sakura": {
        "label": "樱粉",
        "sweater": "#C7447E",
        "pants": "#E885AC",
        "hair": "#872E56",
        "shoes": "#F2B9D0",
        "accent": "#C14F72",
    },
    "amber": {
        "label": "暖橙",
        "sweater": "#B85B03",
        "pants": "#E08214",
        "hair": "#7D3E02",
        "shoes": "#F5C99B",
        "accent": "#B85B28",
    },
    "teal": {
        "label": "青碧",
        "sweater": "#1C8180",
        "pants": "#2FA8A6",
        "hair": "#105755",
        "shoes": "#8FD2D0",
        "accent": "#286C7A",
    },
    "slate": {
        "label": "雾岩",
        "sweater": "#4A5A78",
        "pants": "#6B7C9C",
        "hair": "#323D52",
        "shoes": "#A8B2C6",
        "accent": "#4A6E9E",
    },
}


# ══════════════════════════════════════════════════════
# ③ 24 个场景
# ══════════════════════════════════════════════════════
SCENES = {
    # --- Character holding a sign board (3) ---
    # The sign board shape is identical across all three,
    # so the set reads as one series.
    "sign-404": (
        "The character holds up a large rounded rectangular sign board with both hands "
        "above their head, and on the sign are the three big hand-drawn digits 4 0 4 "
        "written in thick uneven ink strokes, the character looks up at the sign "
        "with a puzzled tilted-head expression"
    ),
    "sign-success": (
        "The character holds up a large rounded rectangular sign board with both hands "
        "above their head, and on the sign is one big hand-drawn check mark in thick "
        "uneven ink strokes, the character smiles and looks up at the sign"
    ),
    "sign-error": (
        "The character holds up a large rounded rectangular sign board with both hands "
        "above their head, and on the sign is one big hand-drawn X cross in thick "
        "uneven ink strokes, the character looks up at the sign with a worried "
        "slightly open-mouthed expression"
    ),
    # ── 通用状态（12）──
    "empty-list": (
        "The character stands beside a large open empty document folder, "
        "looking at it with a curious expression, one hand slightly raised"
    ),
    "search-empty": (
        "The character holds a large magnifying glass up in one hand, "
        "looking through it at three scattered blank document cards on the ground"
    ),
    "not-found": (
        "The character stands at a fork where three paths diverge, "
        "looking uncertain and slightly puzzled, arms a little out to the sides"
    ),
    "server-error": (
        "The character stands in front of a rounded computer monitor showing a simple gear "
        "and a small warning triangle, with an unplugged cable trailing from it"
    ),
    "offline": (
        "The character kneels and looks at a disconnected plug lying on the ground, "
        "its cable curled beside it, with a small broken chain link nearby"
    ),
    "forbidden": (
        "The character stands in front of a large rounded closed padlock, "
        "with both hands pressed against it trying to push it open"
    ),
    "processing": (
        "The character sits cross-legged and watches a circular loading spinner "
        "of a ring with three rounded dots floating above their hands"
    ),
    "uploading": (
        "The character lifts a document card up high above their head with both hands, "
        "a simple upward arrow beneath it"
    ),
    "success": (
        "The character raises both arms in celebration, "
        "with three small confetti shapes floating around them"
    ),
    "welcome": (
        "The character waves one hand hello, standing beside a large rounded panel "
        "showing simple horizontal placeholder lines"
    ),
    "invitation": (
        "The character holds an open envelope with a rounded card sticking out of it, "
        "a small key shape resting beside their feet"
    ),
    "settings": (
        "The character reaches towards three horizontal slider controls of different "
        "lengths with round knobs, arranged vertically in front of them"
    ),
    # ── 业务状态（12）──
    "no-papers": (
        "The character stands in front of an empty bookshelf with neat empty shelves, "
        "reaching up towards it"
    ),
    "no-slides": (
        "The character stands beside a large blank projection screen on a simple stand, "
        "holding a small pointer stick"
    ),
    "no-community": (
        "The character sits between two empty speech bubbles, "
        "a large empty circle floating above them"
    ),
    "no-projects": (
        "The character stands before three empty kanban columns, "
        "each with a small rounded label block at the top"
    ),
    "no-bookmarks": (
        "The character holds an open book with a plain empty bookmark ribbon hanging out"
    ),
    "no-comments": (
        "The character looks up at three empty speech bubbles of different sizes "
        "floating in a vertical column"
    ),
    "ai-chat": (
        "The character sits facing a large rounded chat bubble containing four simple dots, "
        "with a smaller bubble beside it"
    ),
    "ai-assistant": (
        "The character holds up a rounded square chip with four small pins, "
        "a little glowing circle floating above it"
    ),
    "analytics": (
        "The character points at a rounded panel showing three simple bar chart shapes "
        "of different heights and a single line graph"
    ),
    "workflow": (
        "The character walks along a path connecting three rounded squares, "
        "one of which is empty and open"
    ),
    "teamwork": (
        "The character stands with two other simple cartoon characters around a "
        "large rounded whiteboard"
    ),
    "researching": (
        "The character leans over a table looking at a document, "
        "a large magnifying glass resting on the table beside it"
    ),
}


# ══════════════════════════════════════════════════════
# ④ prompt 构造
# ══════════════════════════════════════════════════════
def build_prompt(scene_description: str, colors: dict) -> str:
    """拼出完整 prompt。

    ⚠️ **顺序很关键**（实测）——
       ① 风格（锚定参考图）
       ② 角色 + 服装（明确颜色 + 明确不是肤色）
       ③ 场景主体
       ④ 构图
       ⑤ 绿幕背景
       ⑥ 禁止项
    """
    return (
        f"{STYLE}. "
        # 角色 + 服装
        f"The character is: {CHARACTER}. "
        f"The character is FULLY DRESSED and clearly wearing clothes: "
        f"a solid {colors['sweater']} long-sleeved sweater that is a completely different "
        f"colour from their skin, "
        f"solid {colors['pants']} trousers, "
        f"solid {colors['shoes']} shoes, "
        f"and {colors['hair']} hair. "
        f"Skin is cream white. Every garment must be a clearly separate solid colour block "
        f"with a black outline, absolutely no bare skin body, no naked figure. "
        # 场景
        f"{scene_description}. "
        # 构图
        "Composition: the character is small, placed in the lower centre of the frame, "
        "with a large empty area above and around. "
        # 背景
        "Background: solid chroma key green #00B140 filling the entire frame, "
        "with absolutely no other background elements, no scenery, no floor, no sky, "
        "no texture, no gradient. "
        # 禁止项
        "No text, no letters, no numbers, no watermark."
    )


# ══════════════════════════════════════════════════════
# ⑤ API 调用
# ══════════════════════════════════════════════════════
def call_edits(prompt: str, reference_paths: list[Path], n: int = 1) -> dict:
    """multipart/form-data 调 /v1/images/edits。

    ⚠️ **多张参考图要用同名 `image` 重复传** —— `image1`/`image2` 会报
       "image is required"。
    """
    boundary = "----DSHBoundary1234567890"
    parts = []

    for name, value in {
        "model": "MiniMax-H3-Image",
        "prompt": prompt,
        "aspect_ratio": "1:1",
        "area": "1K",
        "n": str(n),
        "output_format": "png",
        "response_format": "b64_json",
    }.items():
        parts.append(f"--{boundary}".encode())
        parts.append(f'Content-Disposition: form-data; name="{name}"'.encode())
        parts.append(b"")
        parts.append(str(value).encode())

    for path in reference_paths:
        parts.append(f"--{boundary}".encode())
        parts.append(
            f'Content-Disposition: form-data; name="image"; filename="{path.name}"'.encode()
        )
        parts.append(b"Content-Type: image/png")
        parts.append(b"")
        parts.append(path.read_bytes())

    parts.append(f"--{boundary}--".encode())

    request = urllib.request.Request(
        f"{API_BASE}/images/edits",
        data=b"\r\n".join(parts),
        headers={
            "Authorization": f"Bearer {KEY}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=600) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        return {
            "__error__": f"HTTP {error.code}",
            "body": error.read().decode("utf-8", "replace")[:300],
        }
    except Exception as error:  # noqa: BLE001
        return {"__error__": str(error)}


def save_results(result: dict, scene_id: str, scheme_id: str) -> int:
    """保存生成的原始图。"""
    saved = 0
    for index, item in enumerate(result.get("data") or []):
        if not item.get("b64_json"):
            continue
        path = RAW_DIR / f"{scene_id}--{scheme_id}--{index}.png"
        path.write_bytes(base64.b64decode(item["b64_json"]))
        saved += 1
    return saved


if __name__ == "__main__":
    import sys

    # ⚠️ **命令行参数** —— 只跑指定场景/配色，方便分批
    only_scene = sys.argv[1] if len(sys.argv) > 1 else None
    only_scheme = sys.argv[2] if len(sys.argv) > 2 else None
    candidates = int(sys.argv[3]) if len(sys.argv) > 3 else 1

    references = sorted(REFS_DIR.glob("ref-*.png"))
    print(f"参考图 {len(references)} 张: {[p.name for p in references]}")
    print(f"场景 {len(SCENES)} 个 × 配色 {len(SCHEMES)} 套")
    print("")

    total_done = 0
    total_failed = 0

    for scene_id, scene_description in SCENES.items():
        if only_scene and scene_id != only_scene:
            continue

        for scheme_id, colors in SCHEMES.items():
            if only_scheme and scheme_id != only_scheme:
                continue

            target = RAW_DIR / f"{scene_id}--{scheme_id}--0.png"
            if target.exists() and only_scene is None and only_scheme is None:
                print(f"  ⏭ {scene_id}/{scheme_id}: 已存在")
                continue

            prompt = build_prompt(scene_description, colors)
            result = call_edits(prompt, references, n=candidates)

            if "__error__" in result:
                print(f"  ❌ {scene_id}/{scheme_id}: {result.get('body', '')[:120]}")
                total_failed += 1
                continue

            saved = save_results(result, scene_id, scheme_id)
            if saved:
                print(f"  ✅ {scene_id}/{scheme_id}: {saved} 张")
                total_done += 1
            else:
                print(f"  ⚠️ {scene_id}/{scheme_id}: 无图")
                total_failed += 1

            time.sleep(1)

    print("")
    print(f"完成 {total_done} 组，失败 {total_failed} 组")
    print(f"输出: {RAW_DIR}")
