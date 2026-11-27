"""扫描**所有仓** —— 找出被 PowerShell 编码破坏的文件。

⚠️ **背景** ——
   我在会话中用过 `Set-Content -Encoding UTF8` 改文件，
   ⚠️ **那会把 UTF-8 内容按 GBK 解码再写回** → 中文全变乱码。
   已经在 `packages/ui/src/` 发现过两次。

⚠️ **⚠️ 这次发现了一个新的乱码形态** ——
   `scholarspace-identity/ui/package.json` 的 description：
   `scholarspace 鐧诲綍娉ㄥ唽鍓嶇缁勪欢 鈥斺€?閭...`
   ⚠️ **正确应该是** `scholarspace 登录注册前端组件 —— 邮箱/微信/Google/GitHub`

   ⚠️ **这说明「之前只扫主仓」是不够的** ——
   独立仓也有编码损坏，但没人扫过。

⚠️ **标记字符的来源** ——
   GBK 解码 UTF-8 时，「登」= E7 99 BB → 按 GBK 读成「鐧」
   「录」= E5 BD 95 → 「诲」
   ⚠️ **所以 `鐧诲` 这个组合是「登录」的乱码特征**。
"""

from pathlib import Path

# ══════════════════════════════════════════════════════════
# ⚠️ **所有要扫的仓**
# ══════════════════════════════════════════════════════════
ROOTS = [
    Path(r"C:\work\scholarspace"),
    Path(r"C:\work\scholarspace-slides"),
    Path(r"C:\work\scholarspace-paper"),
    Path(r"C:\work\scholarspace-orchestra"),
    Path(r"C:\work\scholarspace-community"),
    Path(r"C:\work\scholarspace-identity"),
]

# ⚠️ **这些字符是 UTF-8 被按 GBK 解读再存回的痕迹**
MOJIBAKE_MARKERS = (
    "鈿",  # 鈿
    "锟",  # 锟
    "闂",  # 闂
    "馃",  # 馃（emoji 被截断）
    "鐧诲",  # 登录
    "娉ㄥ唽",  # 注册
    "鍓嶇",  # 前端
    "缁勪欢",  # 组件
    "閭",  # 邮箱
    "寰俊",  # 微信
    "鈥斺€",  # ——
    "锛",  # ，
    "銆",  # 。
    "鍙戝睍",  # 发展
    "鑱规嵁",  # 根据
)

# ⚠️ **要跳过的目录**
SKIP = {
    "node_modules",
    ".git",
    "dist",
    ".venv",
    "__pycache__",
    ".pnpm",
    "coverage",
    ".next",
    "build",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",
}

# ⚠️ **只查文本文件**
TEXT_EXT = {
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".mjs",
    ".cjs",
    ".json",
    ".md",
    ".css",
    ".scss",
    ".html",
    ".yaml",
    ".yml",
    ".toml",
    ".py",
    ".txt",
    ".sh",
    ".ps1",
    ".cfg",
    ".ini",
}


def scan(root: Path) -> tuple[list[tuple[Path, str]], int]:
    """
    扫一个仓。

    @param root 仓根
    @returns (问题文件列表, 检查的文件数)
    """
    bad: list[tuple[Path, str]] = []
    checked = 0

    if not root.exists():
        return bad, 0

    for path in root.rglob("*"):
        if not path.is_file():
            continue

        if any(part in SKIP for part in path.parts):
            continue

        if path.suffix.lower() not in TEXT_EXT:
            continue

        try:
            raw = path.read_bytes()
        except OSError:
            continue

        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError as error:
            bad.append((path, f"not-utf8: {error}"))
            continue

        checked += 1

        if "�" in text:
            bad.append((path, "has U+FFFD"))
            continue

        for marker in MOJIBAKE_MARKERS:
            if marker in text:
                bad.append((path, f"mojibake: {marker}"))
                break

    return bad, checked


total_checked = 0
all_bad: list[tuple[Path, str]] = []

for root in ROOTS:
    bad, checked = scan(root)
    total_checked += checked
    all_bad.extend(bad)

    status = "OK" if not bad else f"BAD {len(bad)}"
    print(f"{root.name:28s} {checked:5d} files  {status}")

    for path, reason in bad:
        print(f"    {path.relative_to(root)}  [{reason}]")

print("")
print(f"checked {total_checked} text files across {len(ROOTS)} repos")

if all_bad:
    print(f"\nBAD {len(all_bad)} files:")
else:
    print("OK - no encoding damage found")
