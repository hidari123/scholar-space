"""Generate the "character holding a sign" illustrations.

What it makes
   sign-success  a character holding up a sign with a big check mark
   sign-error    a character holding up a sign with a big X

   2 scenes x 6 colour schemes = 12 images.

How it stays in the same art style
   1. Pass reference images (the refs/ folder) so the model inherits
      the drawing style.
   2. The prompt carries the same CHARACTER and STYLE description
      that prompts.py uses for every other scene.
   3. The sign board shape is identical in both scenes, so the pair
      reads as one series.

Why a separate script
   fill.py fills in MISSING illustrations.
   This adds NEW scenes, so it runs on its own and only does 2 scenes.

Cut out
   MiniMax H3 outputs PNG with an alpha channel.
   We still verify the edges have no green-screen residue and
   write a WebP for the package.

Usage
   $env:MINIMAX_CN_API_KEY = "..."
   python tools/illustration/generate_signs.py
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
CUT_DIR = PROJECT / "assets" / "illustration" / "cut"
OUT_DIR = PROJECT / "packages" / "ui" / "assets" / "illustrations"

for directory in (RAW_DIR, CUT_DIR):
    directory.mkdir(parents=True, exist_ok=True)

sys.path.insert(0, str(PROJECT / "tools" / "illustration"))
from prompts import SCHEMES, SCENES, build_prompt  # noqa: E402

# Only the two new scenes.
SCENES_TO_MAKE = ["sign-success", "sign-error"]

# Pause between calls so we do not hit the rate limit.
SLEEP_BETWEEN = 4


def call_edits(prompt: str, reference_paths: list[Path], n: int = 1) -> dict:
    """Call /v1/images/edits with multipart/form-data.

    Several reference images must be sent as repeated fields with
    the same name -- image1/image2 returns "image is required".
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

    with urllib.request.urlopen(request, timeout=300) as response:
        return json.loads(response.read().decode("utf-8"))


def find_refs() -> list[Path]:
    """Find the reference images used to anchor the drawing style."""
    if not REFS_DIR.exists():
        return []

    refs = sorted(p for p in REFS_DIR.glob("*.png"))
    if not refs:
        refs = sorted(p for p in REFS_DIR.glob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".webp"})

    return refs[:3]


def main() -> int:
    if not KEY:
        print("MINIMAX_CN_API_KEY is not set -- cannot generate.")
        print("Set it and run again:")
        print('  $env:MINIMAX_CN_API_KEY = "..."')
        return 1

    refs = find_refs()
    if not refs:
        print(f"No reference images in {REFS_DIR} -- the style cannot be anchored.")
        print("Put one or two existing character illustrations there first.")
        return 1

    print(f"Using {len(refs)} reference image(s)")

    made = 0
    for scene in SCENES_TO_MAKE:
        for scheme_id, scheme in SCHEMES.items():
            target = OUT_DIR / scheme_id / f"{scene}.webp"
            if target.exists():
                print(f"  skip {scheme_id}/{scene} (exists)")
                continue

            prompt = build_prompt(scene, scheme_id)
            print(f"  generating {scheme_id}/{scene} ...")

            try:
                result = call_edits(prompt, refs)
            except urllib.error.HTTPError as error:
                body = error.read().decode("utf-8", errors="replace")[:400]
                print(f"    HTTP {error.code}: {body}")
                time.sleep(10)
                continue

            images = result.get("data", {}).get("image_base64", [])
            if not images:
                print(f"    no image in response: {json.dumps(result)[:200]}")
                continue

            raw = RAW_DIR / f"{scheme_id}__{scene}.png"
            raw.write_bytes(base64.b64decode(images[0]))
            print(f"    -> {raw.name} ({raw.stat().st_size // 1024} KB)")

            # ⚠️ **The cut-out step is in cut.py** --
            # ⚠️ it does the despill and the WebP export.
            made += 1
            time.sleep(SLEEP_BETWEEN)

    print(f"\nDone -- {made} raw image(s) written to {RAW_DIR}")
    print("Run tools/illustration/cut.py to finish the cut-out and export.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
