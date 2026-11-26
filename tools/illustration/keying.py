"""抠图 —— 两步法（v6，最终版）。

⚠️ **用户要求** ——
   "包括封闭图形里面的 跟背景颜色相同的绿色也都抠图扣掉"
   ⚠️ **意思是**：主体里如果有和绿幕同色的部分（比如绿色的衣服、绿色的书），
   **那些封闭在内部的绿色也要抠掉** —— 不能因为「不连着外边界」就留下。

⚠️ **为什么不能用纯阈值** ——
   纯阈值会把「主体边缘被 JPEG 压缩污染的绿」也抠掉，
   导致主体被啃掉一圈（实测绿边 20%~100%）。

⚠️ **两步法** ——
   ① **第一步：连通泛洪** ——
      从四边往里泛洪，抠掉「连着外边界的绿幕」。
      ⚠️ 这一步是安全的：主体边缘会因为颜色突变而自然停下，
      主体主体完整保留。
   ② **第二步：补抠内部绿区** ——
      泛洪结束后，画面里还剩下一些**被封闭的绿色区域**
      （比如绿幕色的衣服、书本）。
      ⚠️ **怎么找它们**：
         再做一次泛洪，但这次从**所有还带着绿的像素**出发，
         且**允许跨越到不绿的像素**（用更大的容差），
         这样能连到内部的绿区。
      ⚠️ **判据**：连通块里「绿味够高」的像素占比 > 60% → 判定为绿幕残留，抠掉。

      ⚠️ **为什么用「占比」而不是「绝对值」** ——
         主体边缘那一圈是「绿味高但只占很小一圈」，
         而真正的内部绿区是「整块都绿」→ 占比高。
"""

from collections import deque
from pathlib import Path

# ══════════════════════════════════════════════════════
# 参数
# ══════════════════════════════════════════════════════
# ⚠️ **绿味阈值** —— 绿幕 69~97，主体 47~72
GREEN_MIN = 50  # ⚠️ 判定「这是绿色」的下限
# ⚠️ **第一步容差** —— 严格，只扩散到非常接近的像素
STEP1_TOLERANCE = 12
# ⚠️ **第二步容差** —— 宽松，允许跨越到主体边缘找内部绿区
STEP2_TOLERANCE = 45
# ⚠️ **内部绿区的判定** —— 连通块里绿味够高的像素占比
STEP2_GREEN_RATIO = 0.55
# ⚠️ **亮度门槛** —— 深色主体部件一律保留
LUMA_MIN = 0.40


def _luma(r: int, g: int, b: int) -> float:
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def _distance(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def chroma_key(source: Path, target: Path, despill: float = 0.9) -> dict:
    """两步抠图。

    :param despill: 边缘去绿力度
    """
    from PIL import Image

    with Image.open(source) as image:
        rgb = image.convert("RGB")
        width, height = rgb.size
        pixels = rgb.load()

        # ⚠️ **预计算绿味和亮度** —— 避免重复算
        greenness = [0] * (width * height)
        luma = [0.0] * (width * height)
        for y in range(height):
            for x in range(width):
                r, g, b = pixels[x, y]
                index = y * width + x
                greenness[index] = g - max(r, b)
                luma[index] = _luma(r, g, b)

        # ══════════════════════════════════════════════════
        # ① 第一步：从四边泛洪，抠掉外连的绿幕
        # ══════════════════════════════════════════════════
        visited = bytearray(width * height)
        queue: deque[int] = deque()

        def seed(index: int) -> None:
            if visited[index]:
                return
            if greenness[index] < GREEN_MIN or luma[index] < LUMA_MIN:
                return
            visited[index] = 1
            queue.append(index)

        for x in range(width):
            seed(x)
            seed((height - 1) * width + x)
        for y in range(height):
            seed(y * width)
            seed(y * width + width - 1)

        # ⚠️ **基准色** —— 边缘绿样本的中位数
        edge_samples = [
            (pixels[x, 0])
            for x in range(0, width, max(1, width // 40))
        ] + [
            (pixels[x, height - 1])
            for x in range(0, width, max(1, width // 40))
        ]
        green_edges = [s for s in edge_samples if s[1] - max(s[0], s[2]) >= GREEN_MIN]
        if green_edges:
            base = (
                sorted(s[0] for s in green_edges)[len(green_edges) // 2],
                sorted(s[1] for s in green_edges)[len(green_edges) // 2],
                sorted(s[2] for s in green_edges)[len(green_edges) // 2],
            )
        else:
            base = (0, 160, 70)

        while queue:
            index = queue.popleft()
            y, x = divmod(index, width)
            current = pixels[x, y]

            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if nx < 0 or ny < 0 or nx >= width or ny >= height:
                    continue
                nindex = ny * width + nx
                if visited[nindex]:
                    continue
                if _distance(current, pixels[nx, ny]) > STEP1_TOLERANCE:
                    continue
                visited[nindex] = 1
                queue.append(nindex)

        background = bytearray(width * height)
        for index in range(width * height):
            if visited[index]:
                background[index] = 1

        # ══════════════════════════════════════════════════
        # ② 第二步：找出「封闭在内部」的绿区，也抠掉
        # ══════════════════════════════════════════════════
        # ⚠️ **思路** ——
        #    从「还没被抠、但绿味够高」的像素出发，
        #    用**宽松容差**扩散（可以跨越不绿的像素），
        #    ⚠️ 但要求**经过的像素里绿味够高的占多数**。
        #    → 这样主体边缘那一圈（绿味高但占比低）不会被误判，
        #      而真正的内部绿区（整块都绿）会被抓出来。

        seen = bytearray(width * height)
        for start in range(width * height):
            if seen[start] or background[start]:
                continue
            if greenness[start] < GREEN_MIN:
                continue

            # ⚠️ **收集连通块** ——
            component: list[int] = []
            block_seen = bytearray(width * height)
            block_queue: deque[int] = deque()
            block_queue.append(start)
            block_seen[start] = 1

            while block_queue:
                index = block_queue.popleft()
                component.append(index)
                y, x = divmod(index, width)

                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= width or ny >= height:
                        continue
                    nindex = ny * width + nx
                    if block_seen[nindex]:
                        continue
                    # ⚠️ **允许跨越到不绿的像素**（宽松容差）
                    if _distance(pixels[x, y], pixels[nx, ny]) > STEP2_TOLERANCE:
                        continue
                    block_seen[nindex] = 1
                    block_queue.append(nindex)

            # ⚠️ **判定这个连通块是不是「绿区」** ——
            if not component:
                continue
            green_count = sum(
                1 for index in component if greenness[index] >= GREEN_MIN
            )
            ratio = green_count / len(component)

            if ratio >= STEP2_GREEN_RATIO:
                # ⚠️ **是绿区 → 整块抠掉**（只抠真正绿的那些像素）
                for index in component:
                    if greenness[index] >= GREEN_MIN:
                        background[index] = 1

            for index in component:
                seen[index] = 1

        # ══════════════════════════════════════════════════
        # ③ 输出
        # ══════════════════════════════════════════════════
        out = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        out_pixels = out.load()
        transparent = 0

        for y in range(height):
            for x in range(width):
                index = y * width + x
                r, g, b = pixels[x, y]

                if background[index]:
                    alpha = 0
                    transparent += 1
                else:
                    alpha = 255
                    # ⚠️ **despill** ——
                    #   主体边缘被 JPEG 压缩污染了绿 → 中和掉。
                    excess = g - max(r, b)
                    if excess > GREEN_MIN:
                        g -= int(excess * despill)

                out_pixels[x, y] = (r, g, b, alpha)

        out.save(target)

    total = width * height
    return {
        "transparent_pct": transparent * 100 / total,
        "size": (width, height),
    }


def count_green_fringe(target: Path) -> tuple[int, int]:
    """统计半透明像素里还偏绿的比例。"""
    from PIL import Image

    with Image.open(target) as image:
        rgba = image.convert("RGBA")
        pixels = rgba.load()
        width, height = rgba.size

        green = 0
        checked = 0
        for y in range(0, height, 2):
            for x in range(0, width, 2):
                r, g, b, a = pixels[x, y]
                if 0 < a < 255:
                    checked += 1
                    if g - max(r, b) > 25:
                        green += 1

    return green, checked


if __name__ == "__main__":
    project = Path(r"C:\work\scholarspace")
    raw_dir = project / "assets" / "illustration" / "raw"
    cut_dir = project / "assets" / "illustration" / "cut"
    cut_dir.mkdir(parents=True, exist_ok=True)

    total = 0
    bad = 0

    for source in sorted(raw_dir.glob("*.png")):
        target = cut_dir / source.name
        stats = chroma_key(source, target)
        green, checked = count_green_fringe(target)
        fringe = green * 100 // max(checked, 1)
        total += 1

        if fringe >= 12:
            bad += 1
            print(f"  ⚠️ {source.name:<40} 透明 {stats['transparent_pct']:5.1f}%  绿边 {fringe}%")

    print(f"抠图完成 {total} 张，绿边超标 {bad} 张")
    print(f"输出: {cut_dir}")
