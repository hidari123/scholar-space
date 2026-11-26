"""补齐缺失的插画 —— 带重试和限速。

⚠️ **为什么要这个脚本** ——
   第一次批量跑到 105/144 时撞上 MiniMax 的 Token Plan 上限：
     `rate_limit_error: 已达到 Token Plan 用量上限`
   ⚠️ **所以要**：
     · 每组之间 sleep（避免打爆）
     · 遇到限流就退避重试
     · **断点续跑**（已存在的跳过）
"""

import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API_BASE = "https://api.minimaxi.com/v1"
KEY = os.environ.get("MINIMAX_CN_API_KEY", "")

PROJECT = Path(r"C:\work\scholarspace")
REFS_DIR = PROJECT / "assets" / "illustration" / "refs"
RAW_DIR = PROJECT / "assets" / "illustration" / "raw"

sys.path.insert(0, str(PROJECT / "tools" / "illustration"))
from prompts import SCHEMES, SCENES, build_prompt  # noqa: E402


def call_edits(prompt: str, reference_paths: list[Path], n: int = 1) -> dict:
    """multipart/form-data 调 /v1/images/edits。

    ⚠️ **多张参考图必须用同名 `image` 重复传** —— `image1`/`image2` 会报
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


def is_rate_limited(result: dict) -> bool:
    return "rate_limit" in str(result.get("body", "")) or "用量上限" in str(result.get("body", ""))


def main() -> int:
    references = sorted(REFS_DIR.glob("ref-*.png"))
    if not references:
        print("没有参考图")
        return 1

    # ⚠️ **断点续跑** —— 只补缺失的
    todo = [
        (scene_id, scheme_id)
        for scene_id in SCENES
        for scheme_id in SCHEMES
        if not (RAW_DIR / f"{scene_id}--{scheme_id}--0.png").exists()
    ]

    print(f"待补 {len(todo)} 组")
    print("")

    done = 0
    failed = 0
    consecutive_limits = 0

    for scene_id, scheme_id in todo:
        prompt = build_prompt(SCENES[scene_id], SCHEMES[scheme_id])

        result = call_edits(prompt, references, n=1)

        # ⚠️ **限流退避** ——
        if is_rate_limited(result):
            consecutive_limits += 1
            wait = min(60 * consecutive_limits, 300)
            print(f"  ⏳ {scene_id}/{scheme_id}: 限流，等 {wait}s")
            time.sleep(wait)
            # ⚠️ **重试一次**
            result = call_edits(prompt, references, n=1)
            if is_rate_limited(result):
                print(f"  ❌ {scene_id}/{scheme_id}: 仍然限流")
                failed += 1
                continue

        if "__error__" in result:
            print(f"  ❌ {scene_id}/{scheme_id}: {result.get('body', '')[:110]}")
            failed += 1
            time.sleep(3)
            continue

        saved = 0
        for index, item in enumerate(result.get("data") or []):
            if item.get("b64_json"):
                path = RAW_DIR / f"{scene_id}--{scheme_id}--{index}.png"
                path.write_bytes(base64.b64decode(item["b64_json"]))
                saved += 1

        if saved:
            consecutive_limits = 0
            done += 1
            print(f"  ✅ {scene_id}/{scheme_id}")
        else:
            failed += 1
            print(f"  ⚠️ {scene_id}/{scheme_id}: 无图")

        # ⚠️ **限速** —— 每组之间停一下
        time.sleep(2)

    print("")
    print(f"补齐 {done} 组，仍失败 {failed} 组")
    remaining = [
        (s, c)
        for s in SCENES
        for c in SCHEMES
        if not (RAW_DIR / f"{s}--{c}--0.png").exists()
    ]
    print(f"还缺 {len(remaining)} 组")
    for scene_id, scheme_id in remaining:
        print(f"  {scene_id}/{scheme_id}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
