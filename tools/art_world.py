"""Build Hourbound's indexed world art at its native pixel sizes.

Run with uv run --with pillow --with numpy tools/art_world.py.
Pass a section name to rebuild only that section, or pass review for previews.
"""

from pathlib import Path
from tempfile import gettempdir
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "art/out/world"
RAW = ROOT / "art/raw/world"
CLEAR = (0, 0, 0, 0)
INK = "#17192f"
SHADOW = "#2c2944"
GOLD = ("#745039", "#c18b50", "#f5ce85")
STEEL = ("#34455d", "#6988a2", "#b4d6d9")
GREEN = ("#254645", "#408265", "#8abd7e")
RED = ("#612b48", "#a64359", "#ed7b72")
VIOLET = ("#34325f", "#575391", "#9c92c9")
ORANGE = ("#7b3f42", "#c46844", "#ffae68")
WHITE = ("#5e6385", "#acbac7", "#fff1ce")
BROWN = ("#543647", "#966251", "#dca174")
TEAL = ("#224352", "#40727d", "#81b9ae")
SKIN = ("#a85552", "#db8a66", "#ffd09b")
STONE = ("#37394f", "#646476", "#a3a2a6")


class Pixel:
    def __init__(self, w=16, h=16, color=CLEAR):
        self.image = Image.new("RGBA", (w, h), color)
        self.draw = ImageDraw.Draw(self.image)

    def r(self, color, x, y, right, bottom):
        self.draw.rectangle((x, y, right, bottom), fill=color)

    def p(self, color, *points):
        self.draw.polygon(points, fill=color)

    def l(self, color, *points, width=1):
        self.draw.line(points, fill=color, width=width)

    def e(self, color, x, y, right, bottom):
        self.draw.ellipse((x, y, right, bottom), fill=color)

    def dot(self, color, x, y):
        self.draw.point((x, y), fill=color)

    def paste(self, image, x=0, y=0):
        self.image.alpha_composite(image, (x, y))


def indexed(image, limit=256):
    if image.mode == "RGB":
        return image.quantize(limit, dither=Image.Dither.NONE)
    # Allocate one index for fully transparent pixels and keep opaque colors exact.
    pixels = np.asarray(image)
    opaque = pixels[:, :, 3] != 0
    colors, inverse = np.unique(pixels[:, :, :3][opaque], axis=0, return_inverse=True)
    if len(colors) >= limit:
        reduced = Image.fromarray(pixels[:, :, :3][opaque][None, :, :]).quantize(
            limit - 1, dither=Image.Dither.NONE
        )
        inverse = np.asarray(reduced).ravel()
        colors = np.asarray(reduced.getpalette(), dtype=np.uint8).reshape(-1, 3)[:max(inverse) + 1]
    indices = np.zeros(opaque.shape, dtype=np.uint8)
    indices[opaque] = inverse + 1
    result = Image.fromarray(indices)
    result.putpalette([0, 0, 0] + colors.ravel().tolist())
    result.info["transparency"] = 0
    return result


def save(name, image, limit=256):
    OUT.mkdir(parents=True, exist_ok=True)
    result = indexed(image, limit)
    result.save(OUT / (name + ".png"), optimize=True)
    print(f"{name}.png  {(OUT / (name + '.png')).stat().st_size:,} bytes", flush=True)


def atlas(name, rows):
    w, h = rows[0][0].size
    image = Pixel(len(rows[0]) * w, len(rows) * h)
    for y, row in enumerate(rows):
        assert len(row) == len(rows[0])
        for x, cell in enumerate(row):
            assert cell.size == (w, h)
            image.paste(cell, x * w, y * h)
    save(name, image.image)


def strip(name, cells):
    atlas(name, [cells])


# The map sprites, battlers, and portraits share these costume colors.
CAST = [
    ("helm", STEEL, RED), ("hood", GREEN, TEAL), ("band", ORANGE, WHITE),
    ("veil", WHITE, GOLD), ("stars", VIOLET, WHITE), ("feather", RED, GOLD),
    ("helm", STEEL, GOLD), ("hood", TEAL, VIOLET), ("band", ORANGE, GOLD),
    ("veil", WHITE, GOLD), ("stars", VIOLET, GOLD), ("feather", RED, WHITE),
    ("crown", VIOLET, GOLD), ("helm", STEEL, TEAL), ("bun", VIOLET, GOLD),
    ("bob", WHITE, VIOLET), ("part", TEAL, BROWN), ("braid", RED, ORANGE),
    ("bald", BROWN, WHITE), ("bun", GREEN, WHITE), ("bob", ORANGE, TEAL),
    ("cap", BROWN, GOLD), ("hood", VIOLET, GOLD), ("mole", BROWN, GOLD),
    ("feather", TEAL, RED), ("braid", VIOLET, GOLD), ("helm", (INK, "#3d3a4c", "#676174"), GOLD),
    ("cat", BROWN, WHITE), ("cap", GREEN, TEAL), ("veil", TEAL, WHITE),
]


def map_sprite(index, direction, step):
    kind, main, trim = CAST[index]
    dark, mid, light = main
    promoted = 6 <= index < 12
    x = 1 if direction == "right" else 0
    y = -step
    back = direction == "up"
    side = direction == "right"
    a = Pixel()
    if kind == "cat":
        a.l(INK, (5, 12), (3, 11), (2, 8 - step), width=2)
        a.e(INK, 4, 8, 12, 14)
        a.e(mid, 5, 9, 11, 13)
        cx = 3 if side else 0
        a.p(INK, (4 + cx, 10), (4 + cx, 5), (7 + cx, 7), (9 + cx, 7),
            (11 + cx, 5), (11 + cx, 11), (9 + cx, 13), (6 + cx, 13))
        a.p(light, (5 + cx, 7), (7 + cx, 8), (9 + cx, 8), (10 + cx, 7),
            (10 + cx, 11), (8 + cx, 12), (5 + cx, 11))
        if not back:
            a.dot(INK, 7 + cx, 9)
            a.dot(INK, 10 + cx, 9)
            a.dot(WHITE[2], 9 + cx, 11)
        a.r(INK, 5, 13 - step, 6, 14 - step)
        a.r(INK, 10, 13 + step, 11, 14 + step)
        return a.image

    short = kind == "mole" or index in (15, 20)
    y += int(short)
    robe = kind in ("veil", "stars", "bun", "crown", "braid", "hood") or index == 15
    # Boots move in opposite directions around a one-pixel body bob.
    if side:
        a.r(INK, 5 - step, 12, 8 - step, 14 + step)
        a.r(INK, 8 + 2 * step, 12, 11 + 2 * step, 14)
        a.l(dark, (6 - step, 13), (7 - step, 13))
    else:
        a.r(INK, 4, 12, 7, 14 + step)
        a.r(INK, 9, 12 - step, 11, 14 - step)
        a.dot(light, 5, 13 + step)
        a.dot(dark, 10, 13 - step)
    a.p(INK, (5 + x, 7 + y), (10 + x, 7 + y), (12 + x, 10 + y),
        (12 + x, 13), (3 + x, 13), (3 + x, 10 + y))
    a.p(dark, (5 + x, 8 + y), (10 + x, 8 + y), (11 + x, 12), (4 + x, 12))
    a.p(mid, (5 + x, 8 + y), (9 + x, 8 + y), (9 + x, 11), (5 + x, 12))
    if robe:
        a.l(light, (5 + x, 10 + y), (5 + x, 12))
    a.dot(trim[2], 7 + x, 10 + y)
    if not back:
        a.dot(SKIN[1], 11 + x, min(12, 11 + y + step))
    if promoted or kind in ("helm", "veil", "feather", "mole"):
        a.l(trim[1], (4 + x, 9 + y), (5 + x, 9 + y))
        a.dot(trim[2], 10 + x, 9 + y)
    if promoted:
        for shoulder in (4 + x, 11 + x):
            a.l(trim[1], (shoulder, 9 + y), (shoulder, 10 + y))
            a.dot(trim[2], shoulder, 9 + y)
        a.l(trim[1], (8 + x, 10 + y), (8 + x, 12))
    if index in (2, 5, 8, 11, 12, 14, 21, 26):
        a.l(trim[1], (5 + x, 11 + y), (10 + x, 11 + y))
    a.p(INK, (5 + x, 2 + y), (10 + x, 2 + y), (12 + x, 4 + y),
        (12 + x, 7 + y), (10 + x, 9 + y), (6 + x, 9 + y),
        (4 + x, 7 + y), (4 + x, 4 + y))
    hair = mid if kind in ("helm", "hood", "veil", "stars", "feather", "cap") else BROWN[0]
    if kind in ("bun", "bald"):
        hair = WHITE[0]
    if kind == "mole":
        hair = BROWN[2]
    a.r(hair, 5 + x, 4 + y, 11 + x, 7 + y)
    a.r(hair, 6 + x, 3 + y, 10 + x, 3 + y)
    a.l(light if hair == mid else trim[1], (5 + x, 4 + y), (6 + x, 3 + y), (8 + x, 3 + y))
    if not back:
        left = 7 + x if side or kind in ("hood", "stars") else 5 + x
        a.r(SKIN[0], left, 5 + y, 11 + x, 7 + y)
        a.r(SKIN[2], left, 5 + y, 10 + x, 6 + y)
        a.dot(INK, 10 + x, 6 + y)
        if not side:
            a.dot(INK, max(6 + x, left), 6 + y)
        a.dot(SKIN[1], 9 + x, 7 + y)
    else:
        a.l(dark, (10 + x, 5 + y), (10 + x, 7 + y))

    if kind == "helm":
        a.l(INK, (4 + x, 5 + y), (11 + x, 5 + y))
        a.l(light, (5 + x, 4 + y), (10 + x, 4 + y))
        a.p(trim[1], (5 + x, 2 + y), (6 + x, max(0, y)), (9 + x, max(0, y)), (8 + x, 2 + y))
        if index == 26:
            a.l(GOLD[1], (5 + x, 7 + y), (10 + x, 7 + y))
    elif kind in ("hood", "stars"):
        a.l(light, (5 + x, 6 + y), (5 + x, 4 + y), (7 + x, 3 + y))
        a.l(trim[0], (6 + x, 8 + y), (11 + x, 8 + y))
        if kind == "stars":
            a.dot(WHITE[2], 7 + x, 5 + y)
            a.dot(trim[2], 5 + x, 11 + y)
    elif kind in ("feather", "cap", "mole"):
        a.l(INK, (3 + x, 5 + y), (13 + x, 5 + y))
        a.l(trim[1], (4 + x, 4 + y), (12 + x, 4 + y))
        if kind in ("cap", "mole"):
            a.r(trim[2], 7 + x, 3 + y, 8 + x, 4 + y)
        else:
            a.l(trim[2], (10 + x, 3 + y), (12 + x, max(0, 1 + y)))
    elif kind in ("crown", "veil"):
        a.l(trim[1], (5 + x, 4 + y), (11 + x, 4 + y))
        if kind == "crown" or promoted:
            for tip in (5, 8, 11):
                a.dot(trim[2], tip + x, 2 + y)
    elif kind in ("band", "braid"):
        a.l(trim[2], (5 + x, 4 + y), (11 + x, 4 + y))
        if kind == "braid":
            a.l(hair, (4 + x, 6 + y), (4 + x, 9 + y), (5 + x, 10 + y))
    elif kind == "bun":
        a.e(INK, 3 + x, 1 + y, 7 + x, 5 + y)
        a.r(WHITE[1], 4 + x, 2 + y, 5 + x, 3 + y)
    elif kind == "bald":
        a.l(SKIN[2], (6 + x, 3 + y), (10 + x, 3 + y))
        if not back:
            a.l(WHITE[2], (6 + x, 8 + y), (9 + x, 8 + y))
    if index in (8, 10, 22):
        a.dot(trim[2], 6 + x, 12)
    if index == 10:
        a.dot(trim[2], 8 + x, 2 + y)
    if index == 12 and not back:
        a.l(WHITE[2], (7 + x, 8 + y), (10 + x, 8 + y))
    if index == 15:
        a.dot(VIOLET[2], 10 + x, 3 + y)
        a.l(WHITE[1], (5 + x, 12), (10 + x, 12))
    if kind == "mole" and not back:
        a.p(BROWN[2], (6 + x, 7 + y), (10 + x, 6 + y), (11 + x, 8 + y), (8 + x, 8 + y))
        a.dot(INK, (11 if side else 8) + x, 7 + y)
    if index in (1, 7):
        a.l(trim[1], (5 + x, 8 + y), (10 + x, 8 + y))
        a.dot(trim[2], 6 + x, 8 + y)
    if index in (5, 11):
        right = 5 if side else 13
        slant = -1 if side else 1
        a.l(INK, (right - slant, 10 + y), (right + slant, 14 + y))
        a.l(STEEL[2], (right, 11 + y), (right + slant, 14 + y))
        a.l(GOLD[2], (right - 1, 10 + y), (right + 1, 10 + y))
    return a.image


def chars():
    atlas("chars", [
        [map_sprite(index, direction, step) for direction in ("down", "up", "right") for step in (0, 1)]
        for index in range(len(CAST))
    ])


def meadow(base, low, high, pattern=0):
    a = Pixel(color=base)
    for x, y in [(1, 3), (10, 1), (6, 8), (13, 11), (2, 13)]:
        x = (x + pattern * 3) % 15
        a.r(low, x, y + 1, x + 1, y + 1)
        a.dot(high, x, y)
    return a


def waves(colors, frame=0):
    dark, mid, light = colors
    a = Pixel(color=dark)
    for x, y, length in [(0, 3, 5), (9, 5, 5), (4, 9, 6), (14, 12, 5), (8, 15, 3)]:
        for dx in range(length):
            a.dot(light if dx == length - 2 else mid, (x + dx + frame * 3) % 16, y)
        if length > 4:
            a.dot(mid, (x + 1 + frame * 3) % 16, (y + 1) % 16)
    return a


def pine(a, x, y, colors, size=7):
    deep, mid, high = colors
    w = size // 2
    a.r(BROWN[0], x - 1, y + size - 2, x + 1, y + size)
    a.p(deep, (x, y), (x + w, y + size - 3), (x + w - 1, y + size - 3),
        (x + w + 1, y + size - 1), (x - w - 1, y + size - 1),
        (x - w + 1, y + size - 3), (x - w, y + size - 3))
    a.p(mid, (x, y + 1), (x + 1, y + size - 2), (x - w, y + size - 2))
    a.l(high, (x, y + 2), (x - 1, y + size - 4))
    a.l(high, (x - w + 1, y + size - 2), (x - 1, y + size - 2))


GRASS = ("#3e7255", "#35664e", "#588666")
SNOW = ("#b5ced4", "#94b3c4", "#e5ece3")
SEA = ("#254976", "#305b89", "#45759e")
RIVER = ("#346d8b", "#478aa3", "#73afb8")
ASH = ("#514854", "#483e50", "#77616b")
MARSH = ("#3f6355", "#345447", "#648569")
SAND = ("#ba8e60", "#a67b56", "#d5ae77")


def mountain(ground, rock, cap):
    a = meadow(*ground)
    dark, mid, light = rock
    a.p(ground[1], (0, 12), (3, 11), (12, 11), (15, 12), (15, 13), (11, 15), (2, 15), (0, 13))
    a.l(dark, (0, 12), (2, 12))
    a.l(dark, (13, 12), (15, 12))
    a.p(dark, (1, 13), (3, 8), (5, 7), (8, 1), (10, 3), (12, 7),
        (15, 13), (12, 14), (4, 14))
    a.p(mid, (2, 12), (6, 6), (8, 2), (9, 5), (8, 7), (9, 10),
        (7, 13), (4, 13), (5, 10))
    a.p(light, (5, 7), (8, 2), (9, 4), (7, 6), (7, 8), (4, 11))
    a.p(mid, (10, 8), (12, 8), (14, 12), (12, 12))
    if cap:
        a.p(cap[1], (8, 2), (10, 4), (11, 7), (9, 6), (8, 8), (7, 6), (5, 8))
        a.p(cap[2], (8, 2), (9, 4), (8, 5), (6, 6))
    return a


def bridge(vertical=False):
    a = waves(RIVER)
    if vertical:
        a.r(INK, 3, 0, 12, 15)
        a.r(BROWN[1], 5, 0, 10, 15)
        for y in range(0, 16, 4):
            a.l(BROWN[2], (5, y), (10, y))
            a.l(BROWN[0], (5, y + 3), (10, y + 3))
        for x in (4, 11):
            a.l(GOLD[1], (x, 0), (x, 15))
            for y in (2, 10):
                a.r(GOLD[2], x - 1, y, x + 1, y + 1)
    else:
        a.r(INK, 0, 3, 15, 12)
        a.r(BROWN[1], 0, 5, 15, 10)
        for x in range(0, 16, 4):
            a.l(BROWN[2], (x, 5), (x, 10))
            a.l(BROWN[0], (x + 3, 5), (x + 3, 10))
        for y in (4, 11):
            a.l(GOLD[1], (0, y), (15, y))
            for x in (2, 10):
                a.r(GOLD[2], x, y - 1, x + 1, y)
    return a


def overworld():
    grass = meadow(*GRASS)
    flowers = meadow(*GRASS)
    for x, y, color in [(5, 5, GOLD[2]), (11, 10, "#f3a3ac"), (13, 4, WHITE[2])]:
        flowers.l(GREEN[0], (x, y + 1), (x + 1, y + 2))
        flowers.l(color, (x, y), (x + 1, y))
    forest = Pixel(color="#284d45")
    winter = Pixel(color="#819fae")
    # Draw beyond both edges so crowns continue through each wrap.
    for a, colors in [(forest, ("#203b3f", "#36664f", "#6a9966")),
                      (winter, ("#4f7286", "#82a9b4", "#c7dbd9"))]:
        for row in (-1, 0, 1, 2):
            for col in (-1, 0, 1, 2):
                pine(a, col * 8 + (2 if row % 2 else 6), row * 8 + 1, colors, 8)
    hills = meadow(*GRASS)
    for x, y in [(3, 8), (11, 12)]:
        hills.p("#315b4c", (x - 3, y), (x, y - 5), (x + 2, y - 4),
                (x + 4, y), (x + 2, y + 1))
        hills.p("#6a9261", (x - 3, y), (x, y - 5), (x + 1, y - 4), (x, y - 1))
    sand = waves(SAND)
    marsh = meadow(*MARSH)
    marsh.p("#355d64", (1, 7), (4, 5), (10, 5), (13, 8), (10, 10), (3, 10))
    marsh.l("#61898b", (3, 8), (7, 8))
    for x, y in [(2, 11), (10, 5), (13, 12)]:
        marsh.l("#9e9e68", (x, y), (x + 1, y + 2), (x + 2, y - 1))
    road = meadow("#9c7457", "#8b654e", "#bd946b")
    road.l("#b38a66", (0, 6), (5, 6))
    road.l("#b38a66", (11, 11), (15, 11))
    burn = meadow(*ASH)
    for x, y in [(5, 3), (11, 8)]:
        burn.l(INK, (x - 2, y + 9), (x, y + 8), (x, y), width=2)
        burn.l("#96706c", (x, y + 7), (x, y + 2))
        burn.l(INK, (x, y + 5), (x - 2, y + 3), (x - 2, y + 1))
        burn.l(INK, (x, y + 5), (x + 3, y + 2))
    cells = [grass, flowers, forest, mountain(GRASS, STONE, None), hills, sand, marsh,
             meadow(*SNOW), winter, waves(SEA), waves(SEA, 1), waves(RIVER), waves(RIVER, 1),
             road, bridge(), bridge(True), meadow(*ASH), burn,
             mountain(SNOW, STEEL, SNOW), mountain(ASH, ("#30273c", "#625062", "#976969"), RED)]
    strip("overworld", [cell.image for cell in cells])


def blocks(colors, brick_w=8, brick_h=5):
    deep, mid, light = colors
    a = Pixel(color=deep)
    for row, y in enumerate(range(0, 16, brick_h)):
        for x in range(-brick_w + row % 2 * (brick_w // 2), 16, brick_w):
            a.r(mid, x + 1, y, x + brick_w - 1, y + brick_h - 2)
            a.l(light, (x + 2, y), (x + brick_w - 2, y))
    return a


def planks(vertical=False):
    a = Pixel(color=BROWN[0])
    for y in range(0, 16, 4):
        a.r(BROWN[1], 0, y, 15, y + 2)
        a.l("#c68b65", (0, y), (15, y))
        x = 4 if y % 8 else 11
        a.l(BROWN[0], (x, y), (x, y + 2))
        a.dot(GOLD[1], x + 1, y + 1)
    if vertical:
        a.image = a.image.transpose(Image.Transpose.ROTATE_90)
    return a


def arch(a, x, y, width, height, rim, center=INK):
    half = width // 2
    shape = [(x, y + height), (x, y + half), (x + 2, y + 1), (x + half, y),
             (x + width - 2, y + 1), (x + width, y + half), (x + width, y + height)]
    a.p(rim, *shape)
    a.p(center, (x + 1, y + height), (x + 1, y + half), (x + half, y + 2),
        (x + width - 1, y + half), (x + width - 1, y + height))


def town_cells():
    cells = [meadow(*GRASS), blocks(("#4e5066", "#767888", "#a1a3a8"), 8, 4)]
    bed = Pixel(color="#493749")
    bed.r("#765747", 0, 1, 15, 14)
    for x, y, color in [(2, 4, "#e78391"), (7, 2, GOLD[2]), (11, 6, WHITE[2]),
                        (5, 10, "#c790c1"), (13, 11, GOLD[2]), (0, 11, "#e78391")]:
        bed.l(GREEN[0], (x, y + 3), (x + 2, y + 3))
        bed.l(GREEN[1], (x + 1, y + 3), (x + 1, y + 1))
        bed.l(color, (x, y), (x + 2, y))
        bed.dot(WHITE[2], x + 1, y - 1)
    tree = Pixel()
    tree.r(INK, 6, 7, 10, 15)
    tree.r(BROWN[1], 7, 8, 8, 14)
    for x, y, radius in [(3, 7, 3), (10, 6, 4), (7, 4, 4), (7, 8, 4)]:
        tree.e(INK, x - radius, y - radius, x + radius, y + radius)
    for x, y, radius in [(3, 7, 2), (10, 6, 3), (7, 4, 3), (7, 8, 3)]:
        tree.e(GREEN[1], x - radius, y - radius, x + radius, y + radius)
        tree.l(GREEN[2], (x - 1, y - 1), (x, y - 2), (x + 1, y - 2))
    bush = meadow(*GRASS)
    for x, y in [(4, 8), (9, 6), (11, 9)]:
        bush.e(GREEN[0], x - 4, y - 3, x + 4, y + 4)
        bush.e(GREEN[1], x - 3, y - 3, x + 3, y + 1)
        bush.l(GREEN[2], (x - 2, y - 1), (x, y - 2))
    fence = meadow(*GRASS)
    for y in (6, 10):
        fence.r(BROWN[0], 0, y, 15, y + 2)
        fence.l(BROWN[2], (0, y), (15, y))
    for x in (2, 10):
        fence.p(INK, (x, 13), (x, 4), (x + 1, 2), (x + 3, 4), (x + 3, 13))
        fence.r(BROWN[2], x + 1, 4, x + 2, 11)
        fence.dot(GOLD[2], x + 1, 5)
    wall = blocks(STONE, 8, 4)
    wall.r(INK, 0, 13, 15, 15)
    wall.l(WHITE[0], (0, 1), (15, 1))
    cells += [bed, tree, bush, waves(RIVER), waves(RIVER, 1), fence, wall]
    for colors in (RED, STEEL):
        for side in ("left", "middle", "right"):
            a = Pixel(color=colors[0])
            for y in range(0, 14, 4):
                a.r(colors[1], 0, y, 15, y + 2)
                a.l(colors[2], (0, y), (15, y))
                for x in range(-2 if y % 8 else 2, 16, 5):
                    a.l(colors[0], (x, y + 1), (x, y + 2))
            a.r(INK, 0, 14, 15, 15)
            if side != "middle":
                x = 0 if side == "left" else 15
                a.l(INK, (x, 0), (x, 15), width=2)
                a.l(colors[2], (2 if x == 0 else 13, 1), (2 if x == 0 else 13, 13))
            cells.append(a)
    for detail in ("plain", "window", "door", "weapon", "armour", "item", "white", "black", "inn", "church"):
        a = blocks(("#785050", "#b58667", "#cb9e76"), 16, 4)
        a.r(BROWN[0], 0, 13, 15, 15)
        a.l(BROWN[2], (0, 13), (15, 13))
        if detail == "window":
            arch(a, 3, 3, 9, 8, BROWN[0], STEEL[0])
            a.r(GOLD[2], 5, 7, 10, 10)
            a.l(BROWN[1], (7, 5), (7, 11))
            a.l(BROWN[1], (4, 8), (11, 8))
            a.l(WHITE[0], (3, 12), (12, 12))
        elif detail == "door":
            arch(a, 2, 2, 11, 13, BROWN[0], "#573e4e")
            a.r(BROWN[1], 5, 6, 9, 14)
            a.l(GOLD[1], (5, 6), (5, 14))
            a.dot(GOLD[2], 10, 10)
        elif detail != "plain":
            a.l(INK, (3, 2), (12, 2))
            a.l(INK, (5, 2), (5, 5))
            a.l(INK, (10, 2), (10, 5))
            a.r(INK, 2, 4, 13, 12)
            a.r(TEAL[0], 3, 5, 12, 11)
            a.l(GOLD[1], (3, 5), (12, 5))
            if detail == "weapon":
                a.l(WHITE[2], (5, 10), (10, 6))
                a.l(GOLD[2], (5, 8), (7, 10))
            elif detail == "armour":
                a.p(WHITE[1], (5, 7), (10, 7), (10, 9), (8, 11), (5, 9))
                a.l(WHITE[2], (7, 7), (7, 9))
            elif detail == "item":
                a.e(RED[2], 6, 8, 10, 10)
                a.l(GOLD[2], (7, 7), (9, 7))
            elif detail == "white":
                a.p(WHITE[2], (4, 8), (7, 6), (10, 8), (7, 10))
                a.dot(TEAL[2], 7, 8)
            elif detail == "black":
                a.e("#cb8cdd", 5, 6, 10, 11)
                a.e(TEAL[0], 7, 5, 10, 9)
                a.dot(GOLD[2], 11, 7)
            elif detail == "inn":
                a.r(WHITE[2], 5, 8, 10, 9)
                a.l(GOLD[2], (5, 7), (5, 10))
                a.l(GOLD[2], (10, 9), (10, 10))
            else:
                a.l(GOLD[2], (5, 8), (10, 8))
                a.l(GOLD[2], (8, 6), (8, 10))
                a.dot(GOLD[1], 8, 11)
        cells.append(a)
    well = Pixel()
    well.e(INK, 1, 6, 14, 14)
    well.e(STONE[1], 2, 6, 13, 12)
    well.e(STEEL[0], 4, 7, 11, 10)
    well.l(STONE[2], (3, 11), (10, 11))
    well.l(BROWN[1], (3, 9), (3, 3), (12, 3), (12, 9))
    well.p(RED[1], (1, 4), (5, 0), (11, 0), (14, 4))
    well.l(RED[2], (2, 3), (5, 1), (10, 1))
    lamp = Pixel()
    lamp.r(INK, 6, 5, 8, 14)
    lamp.l(GOLD[0], (7, 6), (7, 13))
    lamp.r(INK, 5, 14, 9, 15)
    lamp.p(INK, (4, 3), (7, 0), (10, 3), (9, 7), (5, 7))
    lamp.r(GOLD[1], 5, 3, 9, 5)
    lamp.r(GOLD[2], 6, 3, 8, 5)
    barrel = Pixel()
    barrel.e(INK, 3, 2, 12, 15)
    barrel.r(BROWN[1], 4, 6, 11, 12)
    barrel.e(BROWN[2], 4, 3, 11, 6)
    barrel.l(GOLD[0], (6, 7), (6, 13))
    for y in (7, 12):
        barrel.l(INK, (4, y), (11, y))
        barrel.dot(STEEL[2], 5, y)
    crate = Pixel()
    crate.r(INK, 2, 4, 13, 15)
    crate.r(BROWN[1], 3, 5, 11, 13)
    crate.l(BROWN[2], (3, 13), (3, 5), (11, 5))
    crate.l(BROWN[2], (4, 12), (10, 6), width=2)
    cells += [well, lamp, barrel, crate, planks(), blocks(STONE, 8, 4)]
    carpet = Pixel(color=RED[0])
    carpet.r(RED[1], 2, 0, 13, 15)
    for x in (2, 13):
        carpet.l(GOLD[1], (x, 0), (x, 15))
    carpet.p(RED[2], (7, 5), (10, 8), (7, 11), (5, 8))
    carpet.dot(GOLD[2], 7, 8)
    interior = blocks(BROWN, 8, 4)
    interior.r(SHADOW, 0, 11, 15, 15)
    interior.l(GOLD[1], (0, 11), (15, 11))
    counter = planks()
    counter.r(INK, 0, 3, 15, 13)
    counter.r(BROWN[2], 0, 4, 15, 8)
    counter.r(BROWN[1], 0, 9, 15, 11)
    counter.l(GOLD[2], (0, 4), (15, 4))
    shelf = Pixel(color=BROWN[0])
    for y in (2, 9):
        shelf.r(INK, 1, y, 14, y + 5)
        for x, ink in enumerate((TEAL[2], RED[2], GOLD[2], VIOLET[2], WHITE[1], GREEN[2])):
            shelf.r(ink, 2 + x * 2, y + x % 2, 2 + x * 2, y + 3)
        shelf.l(BROWN[2], (0, y + 5), (15, y + 5))
    bedframe = planks()
    bedframe.r(INK, 2, 0, 13, 15)
    bedframe.r(BROWN[2], 3, 1, 12, 14)
    bedframe.r(WHITE[2], 4, 2, 11, 5)
    bedframe.r(TEAL[1], 4, 6, 11, 12)
    bedframe.l(TEAL[2], (4, 6), (11, 6))
    table = planks()
    table.r(INK, 2, 4, 13, 13)
    table.r(BROWN[1], 3, 4, 12, 10)
    table.l(GOLD[2], (3, 4), (12, 4))
    table.e(WHITE[1], 6, 6, 9, 8)
    throne = blocks(STONE, 8, 4)
    arch(throne, 2, 1, 11, 12, GOLD[1], RED[0])
    throne.r(RED[1], 5, 6, 10, 11)
    throne.l(GOLD[2], (3, 10), (12, 10))
    throne.r(GOLD[0], 3, 12, 12, 14)
    banner = blocks(BROWN, 8, 4)
    banner.p(RED[0], (3, 2), (12, 2), (12, 11), (8, 14), (3, 11))
    banner.l(GOLD[1], (2, 2), (13, 2))
    banner.e(GOLD[2], 6, 5, 9, 8)
    banner.l(RED[0], (8, 8), (8, 6), (9, 6))
    grave = Pixel()
    arch(grave, 3, 3, 9, 10, INK, STONE[1])
    grave.l(STONE[2], (4, 8), (4, 12))
    grave.l(STEEL[0], (6, 8), (9, 8))
    grave.l(STEEL[0], (7, 6), (7, 10))
    grave.r(STONE[0], 2, 13, 13, 14)
    dock = planks(True)
    dock.draw.line((0, 1, 15, 1), fill=GOLD[0])
    dock.draw.line((0, 14, 15, 14), fill=GOLD[0])
    cells += [carpet, interior, counter, shelf, bedframe, table, throne, banner, grave,
              dock, meadow(*SNOW)]
    return [cell.image for cell in cells]


def town():
    strip("town", town_cells())


DUNGEONS = {
    "cave": (("#383547", "#575363", "#77727d"), STONE, RIVER),
    "crypt": (("#3a344a", "#544661", "#74637b"), ("#302941", "#62526e", "#95809b"), VIOLET),
    "volcano": (("#483341", "#654451", "#8e5960"), ("#382638", "#61414b", "#9b6661"),
                ("#852d47", "#d0544e", "#ffb05c")),
    "ice": (("#37566e", "#51778d", "#6d9cae"), ("#263e61", "#52768e", "#a1c9d3"),
            ("#49677e", "#7eaebb", "#dfefdf")),
    "sunken": (("#2f4954", "#44666e", "#658c88"), ("#243448", "#39606c", "#78a29c"), SEA),
    "orrery": (("#3c354f", "#59516e", "#796983"), ("#30283e", "#695266", "#ae8a79"), VIOLET),
    "castle": (("#4e4454", "#67596b", "#877787"), ("#363143", "#6a6376", "#98909a"), RED),
    "marsh": (("#354a49", "#4c6351", "#64795c"), ("#293c43", "#52695e", "#8b956e"),
              ("#3d6356", "#577c65", "#93a66d")),
}


def dial(a, x, y, r, rim, face, hand=INK):
    a.e(INK, x - r - 1, y - r - 1, x + r + 1, y + r + 1)
    a.e(rim, x - r, y - r, x + r, y + r)
    a.e(face, x - r + 1, y - r + 1, x + r - 1, y + r - 1)
    a.l(hand, (x, y - max(1, r - 2)), (x, y), (x + max(1, r - 2), y - 1))


def dungeon(theme, ground, stone, hazard):
    floor = meadow(ground[1], ground[0], ground[2])
    if theme in ("crypt", "sunken", "orrery", "castle"):
        floor = blocks(ground, 8, 8)
    if theme == "ice":
        floor.l(ground[2], (0, 5), (4, 5), (7, 3), (12, 3), (15, 5))
        floor.l(ground[0], (7, 3), (9, 9), (13, 12))
    if theme == "marsh":
        floor.l(ground[0], (2, 8), (5, 8), (7, 9))
    alt = Pixel()
    alt.paste(floor.image)
    alt.l(ground[2], (4, 5), (7, 4), (9, 5))
    alt.l(ground[0], (8, 10), (11, 10))
    decor = Pixel()
    decor.paste(floor.image)
    if theme in ("orrery", "castle"):
        decor.p(stone[2], (7, 3), (12, 7), (7, 12), (3, 7))
        decor.p(ground[0], (7, 5), (10, 7), (7, 10), (5, 7))
        decor.dot(GOLD[1], 7, 7)
    else:
        decor.l(ground[0], (1, 12), (4, 10), (6, 10), (8, 7), (12, 6), (14, 3))
        decor.l(ground[0], (8, 7), (7, 5), (4, 4))
        decor.l(ground[2], (9, 8), (12, 7))
    top = Pixel(color=stone[0])
    for y in (3, 11):
        top.l(ground[0], (2, y), (7, y))
        top.l(ground[0], (11, y - 1), (14, y - 1))
    face = blocks(stone, 8, 4)
    if theme in ("cave", "ice", "volcano", "marsh"):
        face = Pixel(color=stone[0])
        for x, y, width in [(-3, 1, 9), (5, 1, 10), (13, 1, 9), (0, 7, 10), (8, 7, 8)]:
            face.p(stone[1], (x, y + 3), (x + 2, y), (x + width - 3, y),
                   (x + width, y + 3), (x + width - 2, y + 6), (x + 1, y + 5))
            face.l(stone[2], (x + 1, y + 3), (x + 2, y + 1), (x + width - 3, y + 1))
    face.l(stone[2], (0, 0), (15, 0))
    face.r(stone[0], 0, 13, 15, 15)
    face_decor = Pixel()
    face_decor.paste(face.image)
    if theme == "orrery":
        arch(face_decor, 3, 2, 9, 11, stone[2], stone[0])
        dial(face_decor, 7, 7, 2, GOLD[1], GOLD[2])
    elif theme in ("castle", "crypt"):
        arch(face_decor, 3, 2, 9, 11, stone[2], stone[0])
        if theme == "crypt":
            face_decor.e(stone[2], 5, 5, 10, 9)
            face_decor.r(stone[2], 6, 8, 9, 10)
            for x in (6, 9):
                face_decor.dot(stone[0], x, 7)
        else:
            face_decor.p(RED[1], (5, 5), (10, 5), (10, 9), (8, 11), (5, 9))
            face_decor.dot(GOLD[2], 7, 7)
    else:
        face_decor.p(stone[0], (3, 1), (6, 1), (8, 7), (11, 9), (10, 13), (7, 10))
        face_decor.l(hazard[2], (4, 2), (7, 8), (10, 10))
        face_decor.dot(stone[2], 10, 11)
    hazards = [waves(hazard, frame) for frame in (0, 1)]
    for frame, tile in enumerate(hazards):
        if theme == "ice":
            for x, y in [(3 + frame, 8), (11 - frame, 12), (12, 5)]:
                tile.p(stone[0], (x - 2, y), (x, y - 5), (x + 2, y))
                tile.p(hazard[2], (x - 1, y - 1), (x, y - 5), (x + 1, y - 1))
        elif theme == "volcano":
            for x, y in [(3 + frame, 7), (10 - frame, 13)]:
                tile.l(hazard[2], (x - 2, y), (x, y - 1), (x + 2, y - 1))
                tile.dot("#ffdf8b", x, y - 1)
        elif theme in ("orrery", "crypt"):
            tile.r(stone[0], 0, 0, 15, 15)
            for x, y in [(3, 3), (12, 6), (6, 11)]:
                tile.dot(hazard[2] if frame == x % 2 else hazard[1], x + frame, y)
        elif theme == "castle":
            for x in range(2, 16, 5):
                y = 10 + frame * 2
                tile.p(INK, (x - 2, y), (x, y - 7), (x + 2, y))
                tile.l(STEEL[2], (x - 1, y - 1), (x, y - 6))
    pillar = Pixel()
    pillar.r(INK, 3, 1, 12, 14)
    pillar.r(stone[1], 5, 2, 10, 12)
    pillar.r(stone[2], 5, 4, 6, 11)
    for y in (1, 12):
        pillar.r(stone[1], 3, y, 12, y + 1)
        pillar.l(stone[2], (4, y), (10, y))
    obstacle = Pixel()
    if theme in ("ice", "cave", "volcano"):
        mid = hazard[1] if theme != "cave" else TEAL[1]
        light = hazard[2] if theme != "cave" else TEAL[2]
        obstacle.p(INK, (2, 13), (3, 7), (6, 8), (8, 1), (11, 5), (12, 9),
                   (14, 12), (12, 15), (5, 15))
        obstacle.p(mid, (3, 12), (8, 2), (11, 7), (11, 12), (8, 14), (5, 14))
        obstacle.p(light, (5, 12), (8, 3), (9, 8), (8, 11))
    elif theme in ("crypt", "sunken", "marsh"):
        obstacle.e(INK, 3, 5, 12, 14)
        obstacle.e(stone[1], 4, 6, 11, 13)
        obstacle.r(stone[2], 5, 4, 10, 6)
        obstacle.l(ground[0], (4, 8), (11, 8))
        obstacle.l(stone[2], (5, 9), (6, 12))
        if theme == "marsh":
            obstacle.l(GREEN[1], (8, 11), (8, 5), (5, 2))
            obstacle.l(GREEN[2], (8, 7), (10, 3), (12, 2))
        if theme == "sunken":
            obstacle.l(TEAL[2], (5, 7), (7, 9), (10, 7))
    else:
        obstacle.r(INK, 4, 7, 11, 14)
        obstacle.r(stone[2], 5, 9, 10, 12)
        dial(obstacle, 7, 6, 4, GOLD[1], VIOLET[1], GOLD[2])
    stairs = []
    for down in (True, False):
        a = Pixel()
        a.paste(floor.image)
        a.p(stone[0], (2, 2), (13, 2), (14, 13), (1, 13))
        for i in range(4):
            y = 3 + 2 * i
            inset = i // 2 if down else (3 - i) // 2
            a.r(stone[1], 3 + inset, y, 12 - inset, y + 1)
            a.l(stone[2] if not down or i < 2 else ground[2], (3 + inset, y), (12 - inset, y))
        a.p(stone[0], (4, 11), (11, 11), (10, 13), (5, 13))
        pointer = [(6, 11), (10, 11), (8, 14)] if down else [(6, 14), (10, 14), (8, 11)]
        a.p(GOLD[2], *pointer)
        stairs.append(a)
    return [a.image for a in [floor, alt, decor, top, face, face_decor, *hazards, pillar, obstacle, *stairs]]


def dungeons():
    for theme, palettes in DUNGEONS.items():
        strip("dun_" + theme, dungeon(theme, *palettes))


def star(a, x, y, r, color, tip):
    a.l(color, (x - r, y), (x + r, y))
    a.l(color, (x, y - r), (x, y + r))
    a.p(tip, (x - 2, y), (x, y - 2), (x + 2, y), (x, y + 2))


def objects():
    cells = []
    for opened in (False, True):
        a = Pixel()
        a.r(INK, 1, 6, 14, 13)
        a.r(BROWN[0], 2, 8, 13, 12)
        a.r(BROWN[1], 3, 9, 12, 11)
        if opened:
            a.p(INK, (2, 8), (3, 3), (12, 3), (14, 7), (13, 8))
            a.l(BROWN[2], (3, 6), (4, 4), (11, 4), (12, 6))
            a.dot(GOLD[2], 7, 7)
        else:
            a.p(BROWN[2], (2, 7), (4, 5), (11, 5), (13, 7))
        for x in (2, 13):
            a.l(GOLD[1], (x, 8), (x, 12))
        a.r(GOLD[2], 7, 8, 8, 9)
        cells.append(a)
    for locked in (False, True):
        a = Pixel()
        arch(a, 2, 0, 11, 15, INK, BROWN[0])
        arch(a, 3, 1, 9, 14, BROWN[2], BROWN[1])
        a.l(BROWN[0], (7, 4), (7, 14))
        if locked:
            a.l(INK, (4, 8), (11, 8))
            dial(a, 8, 8, 3, GOLD[1], GOLD[2])
        else:
            a.dot(GOLD[2], 10, 9)
        cells.append(a)
    for frame in (0, 1):
        a = Pixel()
        a.p(INK, (2, 14), (2, 11), (5, 9), (5, 4), (10, 4), (10, 9), (13, 11), (13, 14))
        a.r(STEEL[1], 3, 12, 12, 13)
        a.r(STEEL[0], 6, 8, 9, 11)
        dial(a, 7, 6, 4, GOLD[1], TEAL[2] if frame else STEEL[1])
        a.l(TEAL[2], (5 + frame, 11), (8 + frame, 11))
        cells.append(a)
    for frame in (0, 1):
        a = Pixel()
        a.e(VIOLET[0], 2, 2, 13, 13)
        a.e(TEAL[1], 3, 3, 12, 12)
        a.e("#8ed5c4", 4, 4, 11, 11)
        star(a, 7 + frame, 7, 3, "#c1efe1", WHITE[2])
        a.dot(GOLD[2], 1 + frame * 12, 3)
        a.dot(TEAL[2], 13 - frame * 10, 12)
        cells.append(a)
    teleport = Pixel()
    teleport.e(INK, 1, 5, 14, 13)
    teleport.e(GOLD[1], 2, 5, 13, 11)
    teleport.e(VIOLET[0], 4, 6, 11, 10)
    teleport.p(TEAL[2], (4, 8), (7, 6), (11, 8), (7, 10))
    teleport.dot(WHITE[2], 7, 8)
    switch = Pixel()
    switch.p(INK, (2, 13), (3, 10), (12, 10), (14, 13), (12, 15), (3, 15))
    switch.r(STEEL[1], 4, 11, 11, 13)
    switch.l(INK, (7, 11), (10, 5), width=3)
    switch.l(GOLD[1], (7, 10), (10, 5))
    switch.e(RED[1], 8, 3, 12, 6)
    switch.dot(RED[2], 9, 4)
    boss = Pixel()
    boss.p(INK, (1, 15), (4, 11), (3, 7), (4, 2), (6, 4), (9, 4), (11, 1),
           (12, 7), (11, 10), (14, 15), (10, 13), (7, 15), (5, 13))
    boss.p(VIOLET[0], (4, 12), (6, 9), (5, 6), (7, 4), (9, 5), (8, 10), (10, 13))
    boss.l(RED[2], (5, 7), (6, 7))
    boss.l(RED[2], (9, 7), (10, 7))
    sparkle = Pixel()
    star(sparkle, 7, 7, 5, GOLD[1], WHITE[2])
    sparkle.dot(TEAL[2], 12, 3)
    sparkle.dot(GOLD[2], 3, 12)
    # The delver drill fills two by two cells: 12 and 13 are its top row, 14 and 15 are its bottom row.
    drill = Pixel(32, 32)
    drill.r(INK, 2, 2, 8, 10)
    drill.r(BROWN[1], 4, 5, 6, 10)
    drill.r(GOLD[1], 3, 3, 7, 4)
    drill.r(INK, 9, 5, 15, 11)
    drill.r(BROWN[1], 10, 6, 14, 11)
    drill.r(TEAL[2], 11, 7, 13, 9)
    drill.r(INK, 0, 10, 15, 26)
    drill.r(STEEL[1], 1, 11, 14, 25)
    drill.l(STEEL[2], (1, 11), (14, 11))
    drill.r(STEEL[0], 1, 23, 14, 25)
    for x, y in ((2, 13), (13, 13), (2, 21), (13, 21)):
        drill.dot(STEEL[2], x, y)
    dial(drill, 7, 17, 4, GOLD[1], STEEL[0], GOLD[2])
    drill.r(INK, 0, 25, 17, 31)
    drill.r(STONE[0], 1, 26, 16, 30)
    for x in (0, 17):
        drill.dot(CLEAR, x, 31)
    for x in (2, 7, 12):
        drill.e(STEEL[1], x, 27, x + 3, 30)
        drill.dot(STEEL[2], x + 1, 28)
    drill.r(INK, 15, 9, 19, 25)
    drill.r(GOLD[1], 16, 10, 18, 24)
    drill.l(GOLD[2], (16, 10), (18, 10))
    drill.l(GOLD[0], (16, 24), (18, 24))
    drill.p(INK, (19, 6), (31, 16), (31, 18), (19, 28))
    drill.p(STEEL[1], (20, 9), (30, 17), (20, 25))
    drill.l(STEEL[2], (20, 9), (29, 16))
    for x, top, bottom in ((21, 12, 23), (24, 13, 21), (27, 15, 19)):
        drill.l(STEEL[0], (x, top), (x + 1, bottom))
        drill.l(STEEL[2], (x + 1, top), (x + 2, bottom - 2))
    quads = [drill.image.crop((x, y, x + 16, y + 16)) for y in (0, 16) for x in (0, 16)]
    strip("objects", [a.image for a in cells + [teleport, switch, boss, sparkle]] + quads)


def islet(a, colors=GREEN):
    a.p(INK, (1, 25), (7, 22), (24, 22), (30, 25), (28, 29), (19, 31), (8, 30))
    a.p(colors[0], (2, 25), (8, 22), (23, 22), (29, 25), (27, 28), (18, 30), (8, 29))
    a.p(colors[1], (3, 25), (8, 23), (24, 23), (27, 25), (21, 27), (7, 27))
    a.l(colors[2], (5, 25), (9, 24), (13, 24))
    a.l(colors[1], (13, 29), (18, 29), (22, 28))


def house(a, x, y, w, h, roof, wall=BROWN, snow=False):
    a.p(INK, (x, y + 5), (x + w // 2, y), (x + w, y + 5),
        (x + w - 1, y + 6), (x + w - 1, y + h), (x + 1, y + h), (x + 1, y + 6))
    a.r(wall[1], x + 2, y + 5, x + w - 2, y + h - 1)
    a.l(wall[2], (x + 2, y + 6), (x + 2, y + h - 1))
    a.p(roof[1], (x + 1, y + 5), (x + w // 2, y + 1), (x + w - 1, y + 5))
    a.l(WHITE[2] if snow else roof[2], (x + 2, y + 4),
        (x + w // 2, y + 1), (x + w - 3, y + 4))
    a.r(INK, x + w // 2, y + h - 3, x + w // 2 + 1, y + h - 1)
    a.dot(GOLD[2], x + w - 3, y + 7)


def tower(a, x, y, w, bottom, stone, roof=None):
    a.r(INK, x, y, x + w, bottom)
    a.r(stone[1], x + 1, y + 1, x + w - 1, bottom - 1)
    a.l(stone[2], (x + 1, y + 1), (x + 1, bottom - 1))
    a.r(stone[0], x + w - 2, y + 2, x + w - 1, bottom - 1)
    for yy in range(y + 4, bottom, 4):
        a.l(stone[0], (x + 3, yy), (x + 5, yy))
    if roof:
        a.p(INK, (x - 1, y + 2), (x + w // 2, y - 6), (x + w + 1, y + 2))
        a.p(roof[1], (x, y + 1), (x + w // 2, y - 4), (x + w, y + 1))
        a.l(roof[2], (x + 1, y), (x + w // 2, y - 4))
    else:
        for xx in range(x, x + w, 3):
            a.r(INK, xx, y - 2, xx + 1, y)
            a.dot(stone[2], xx, y - 1)


def grotto(a, palette, gate, icy=False):
    a.p(INK, (2, 25), (5, 15), (9, 10), (12, 10), (17, 5),
        (21, 8), (24, 14), (28, 17), (30, 25), (26, 28), (6, 28))
    a.p(palette[1], (3, 24), (7, 15), (10, 11), (13, 11), (17, 6),
        (21, 9), (25, 16), (28, 21), (27, 25), (23, 26), (6, 26))
    a.p(palette[0], (17, 7), (21, 11), (25, 17), (28, 24), (23, 26), (20, 19))
    a.p(palette[2], (5, 22), (9, 14), (13, 13), (17, 7), (18, 9),
        (15, 14), (12, 15), (10, 20))
    arch(a, 9, 14, 13, 12, gate)
    a.l(palette[2], (10, 26), (20, 26))
    if icy:
        for x, y in [(5, 18), (10, 13), (16, 9), (24, 18)]:
            a.p(WHITE[2], (x, y), (x + 3, y), (x + 1, y + 5))


def sites():
    cells = []
    for i in range(16):
        a = Pixel(32, 32)
        base = {2: TEAL, 3: TEAL, 6: WHITE, 8: TEAL, 10: RED, 11: STEEL,
                12: VIOLET, 13: STEEL, 15: GOLD}.get(i, GREEN)
        if i != 14:
            islet(a, base)
        if i in (0, 5, 12):
            stone = {0: STONE, 5: BROWN, 12: VIOLET}[i]
            tower(a, 11, 8, 10, 24, stone, RED if i == 0 else None)
            tower(a, 3, 12, 7, 26, stone, STEEL if i == 0 else None)
            tower(a, 22, 12, 6, 26, stone, STEEL if i == 0 else None)
            a.r(INK, 9, 17, 23, 26)
            a.r(stone[1], 10, 18, 22, 25)
            a.l(stone[2], (10, 18), (22, 18))
            arch(a, 12, 18, 7, 8, stone[2])
            if i == 5:
                a.r(TEAL[2], 15, 10, 16, 13)
                a.dot(GOLD[2], 16, 9)
            elif i == 12:
                dial(a, 16, 12, 3, GOLD[1], GOLD[2])
                a.l(RED[2], (6, 15), (6, 20))
                a.l(RED[2], (25, 15), (25, 20))
            else:
                a.l(INK, (16, 1), (16, 6))
                a.p(RED[2], (17, 1), (22, 2), (17, 4))
        elif i in (1, 2, 3, 6):
            roof = {1: RED, 2: STEEL, 3: GOLD, 6: VIOLET}[i]
            house(a, 11, 5 if i != 3 else 8, 12, 15, roof, snow=i == 6)
            house(a, 2, 12, 11, 12, roof, WHITE if i == 6 else BROWN, i == 6)
            house(a, 19, 12, 11, 13, roof, WHITE if i == 6 else BROWN, i == 6)
            a.l(base[2], (14, 25), (18, 25))
            if i == 2:
                a.r(BROWN[0], 10, 25, 21, 28)
                a.l(BROWN[2], (10, 25), (21, 25))
                a.l(TEAL[2], (18, 30), (24, 30))
            elif i == 3:
                for x in (5, 9, 21, 25):
                    a.l(GOLD[0], (x, 22), (x, 27))
                a.l(GOLD[2], (12, 27), (19, 27))
            elif i == 6:
                pine(a, 5, 7, (STEEL[0], STEEL[1], WHITE[2]), 7)
        elif i in (4, 8, 10, 11):
            palette = {4: STONE, 8: GREEN, 10: ("#432d42", "#70515c", "#ab6867"), 11: STEEL}[i]
            grotto(a, palette, GOLD[1] if i in (4, 10) else palette[2], i == 11)
            if i == 4:
                for x in (10, 21):
                    a.l(BROWN[1], (x, 16), (x, 25))
                    a.dot(GOLD[2], x, 19)
                a.l(STEEL[1], (13, 30), (14, 25))
                a.l(STEEL[1], (18, 30), (17, 25))
            elif i == 8:
                a.l(TEAL[2], (3, 27), (8, 27))
                a.l(GREEN[2], (24, 20), (22, 24))
            elif i == 10:
                a.l(ORANGE[2], (18, 8), (20, 11), (19, 14), (21, 17))
                a.l(RED[2], (17, 25), (22, 26), (23, 29))
                a.l("#b98588", (15, 3), (18, 2), (22, 2))
        elif i == 7:
            tower(a, 10, 12, 12, 26, STONE)
            a.e(INK, 8, 5, 24, 16)
            a.e(TEAL[1], 9, 6, 23, 14)
            a.p(GOLD[1], (16, 9), (23, 1), (25, 2), (24, 4), (19, 11))
            a.l(GOLD[2], (16, 8), (23, 1))
            arch(a, 13, 17, 6, 9, STONE[2])
        elif i == 9:
            a.e(INK, 2, 10, 29, 28)
            a.e(GREEN[1], 3, 11, 28, 26)
            a.p(GREEN[2], (4, 21), (7, 16), (12, 12), (19, 12), (16, 14), (10, 16))
            arch(a, 9, 15, 13, 11, STONE[2])
            a.r(BROWN[0], 12, 19, 19, 25)
            a.l(BROWN[1], (14, 19), (14, 25))
            a.l(STONE[1], (10, 26), (21, 26))
        elif i == 13:
            for x, y, w in [(9, 11, 13), (5, 20, 7), (21, 17, 6)]:
                tower(a, x, y, w, 26, TEAL, STEEL)
            a.p(INK, (12, 8), (15, 1), (18, 8), (18, 17), (12, 17))
            a.p(TEAL[2], (13, 8), (15, 3), (16, 9), (16, 16), (13, 16))
            a.r(INK, 14, 12, 16, 17)
            a.l(TEAL[2], (3, 26), (9, 26), (12, 25), (21, 25), (24, 26), (29, 26))
            a.l(STEEL[2], (7, 29), (14, 29))
        elif i == 14:
            tower(a, 9, 8, 13, 28, (BROWN[0], GOLD[0], GOLD[1]), VIOLET)
            dial(a, 15, 12, 5, GOLD[1], GOLD[2])
            arch(a, 12, 20, 6, 8, GOLD[1])
            a.l(GOLD[2], (15, 1), (15, 3))
            for x, y in [(3, 24), (7, 27), (18, 25), (21, 22)]:
                a.e(WHITE[0], x, y, x + 8, y + 4)
                a.e(WHITE[1], x + 1, y, x + 7, y + 2)
        elif i == 15:
            a.p(INK, (3, 24), (8, 16), (11, 16), (11, 12), (14, 12),
                (14, 8), (21, 8), (21, 12), (24, 12), (28, 25))
            a.p(GOLD[1], (4, 24), (8, 17), (12, 17), (12, 13), (15, 13),
                (15, 9), (20, 9), (20, 13), (23, 13), (26, 24))
            a.l(GOLD[2], (6, 22), (22, 22))
            a.l(GOLD[2], (10, 17), (24, 17))
            arch(a, 14, 14, 6, 11, GOLD[0])
            a.p(GOLD[0], (4, 24), (3, 12), (6, 12), (7, 24))
            a.l(GOLD[2], (4, 13), (5, 23))
        cells.append(a.image)
    strip("sites", cells)


# Coordinates are in the 24 × 32 battle cell; characters attack to the left.
POSES = [
    ((9, 14), (6, 18), (5, 21), (10, 28), (16, 28), 0, 0),
    ((8, 14), (7, 19), (4, 18), (6, 29), (16, 27), -1, 0),
    ((12, 14), (16, 13), (20, 10), (9, 28), (18, 29), 2, -1),
    ((8, 15), (5, 15), (2, 14), (5, 28), (16, 29), -2, 0),
    ((9, 13), (6, 10), (5, 6), (9, 29), (16, 29), 0, -1),
    ((11, 19), (7, 21), (5, 25), (7, 28), (17, 29), 2, 4),
]


def limb(a, points, colors, thickness=4):
    a.l(INK, *points, width=thickness + 2)
    a.l(colors[0], *points, width=thickness)
    x, y = points[0]
    a.l(colors[1], (x - 1, y), *[(xx - 1, yy) for xx, yy in points[1:]], width=2)


def battle_head(a, index, x, y):
    kind, main, trim = CAST[index]
    dark, mid, light = main
    a.p(INK, (x - 5, y), (x - 2, y - 4), (x + 3, y - 4),
        (x + 6, y - 1), (x + 6, y + 4), (x + 3, y + 7),
        (x - 2, y + 6), (x - 5, y + 3))
    a.p(dark, (x - 4, y), (x - 2, y - 3), (x + 3, y - 3),
        (x + 5, y), (x + 5, y + 4), (x + 3, y + 6), (x - 2, y + 5))
    a.p(SKIN[0], (x - 4, y), (x, y - 1), (x + 2, y + 1),
        (x + 1, y + 4), (x - 1, y + 5), (x - 4, y + 4))
    a.p(SKIN[2], (x - 4, y + 1), (x, y), (x, y + 2), (x - 4, y + 3))
    a.dot(INK, x - 2, y + 1)
    a.dot(SKIN[1], x - 3, y + 4)
    if kind == "helm":
        a.p(mid, (x - 4, y), (x - 2, y - 3), (x + 3, y - 3),
            (x + 5, y), (x + 4, y + 4), (x + 2, y + 5), (x + 1, y))
        a.l(light, (x - 3, y - 1), (x - 1, y - 3), (x + 2, y - 3))
        a.l(INK, (x - 5, y + 1), (x - 1, y + 1))
        a.p(trim[0], (x - 1, y - 4), (x + 2, y - 7), (x + 5, y - 7), (x + 8, y - 4), (x + 3, y - 5))
        a.l(trim[2], (x, y - 5), (x + 2, y - 7), (x + 5, y - 7))
    elif kind in ("hood", "stars", "veil"):
        a.p(mid, (x - 4, y - 1), (x - 1, y - 3), (x + 3, y - 3),
            (x + 5, y + 1), (x + 5, y + 6), (x + 1, y + 6), (x + 2, y + 2), (x, y - 1))
        a.l(light, (x - 4, y - 1), (x - 1, y - 3), (x + 2, y - 3))
        if kind == "stars":
            a.l(WHITE[2], (x - 2, y - 1), (x, y - 1), (x + 1, y + 1))
            a.dot(trim[2], x + 4, y + 3)
        elif kind == "hood":
            a.l(trim[1], (x - 3, y + 5), (x + 3, y + 6), width=2)
        else:
            a.l(trim[1], (x + 2, y - 2), (x + 4, y + 1), (x + 4, y + 5))
    elif kind == "band":
        a.p(BROWN[0], (x - 4, y), (x - 3, y - 3), (x + 1, y - 5),
            (x + 4, y - 4), (x + 5, y + 3), (x + 2, y + 3), (x + 1, y))
        a.l(trim[2], (x - 4, y), (x + 4, y - 1))
        a.l(trim[1], (x + 4, y - 1), (x + 6, y + 1), (x + 7, y + 4))
    else:
        a.p(mid, (x - 6, y - 1), (x - 3, y - 4), (x + 1, y - 5),
            (x + 5, y - 3), (x + 7, y - 1))
        a.l(light, (x - 6, y - 1), (x + 6, y - 1))
        a.l(trim[2], (x + 2, y - 4), (x + 5, y - 7), (x + 7, y - 7))


def battler(index, frame):
    kind, main, trim = CAST[index]
    dark, mid, light = main
    a = Pixel(24, 32)
    if frame == 6:
        a.p(INK, (1, 29), (4, 25), (9, 25), (14, 23), (18, 24),
            (19, 26), (22, 27), (23, 30), (21, 31), (3, 31))
        a.p(mid, (8, 29), (10, 26), (15, 24), (18, 25), (19, 28), (16, 30))
        a.l(light, (9, 28), (13, 26), (16, 25))
        a.l(trim[1], (16, 25), (16, 29))
        a.r(SKIN[1], 4, 27, 8, 29)
        a.l(SKIN[2], (4, 27), (8, 27))
        a.p(dark, (2, 27), (4, 24), (7, 24), (9, 26), (6, 27), (4, 26))
        a.l(trim[2], (3, 25), (7, 25))
        a.l(INK, (4, 28), (5, 28))
        a.l(dark, (18, 29), (22, 29))
        return a.image
    shoulder, elbow, fist, front_foot, rear_foot, dx, dy = POSES[frame]
    robe = kind in ("veil", "stars", "hood", "feather")
    limb(a, [(15 + dx, 20 + dy), (16 + dx, 24 + dy // 2), rear_foot], (SHADOW, dark), 4)
    limb(a, [(11 + dx, 20 + dy), (11 + dx, 24 + dy // 2), front_foot], main)
    for x, y in (front_foot, rear_foot):
        a.p(INK, (x - 4, y + 1), (x - 2, y - 1), (x + 2, y - 1), (x + 2, y + 1))
        a.l(dark, (x - 2, y), (x + 1, y))
    other = (16 + dx, 14 + dy)
    if frame == 4:
        limb(a, [other, (19, 9), (18, 5)], main, 3)
        a.e(SKIN[1], 16, 3, 19, 6)
        a.dot(SKIN[2], 17, 4)
    else:
        limb(a, [other, (18 + dx, 17 + dy), (17 + dx, 21 + dy)], (dark, mid), 3)
    hem = 26 if robe else 22
    hem = min(28, hem + dy)
    a.p(INK, (7 + dx, 12 + dy), (14 + dx, 11 + dy), (17 + dx, 14 + dy),
        (17 + dx, 19 + dy), (20 + dx if robe else 17 + dx, hem),
        (8 + dx, hem), (7 + dx, 20 + dy), (6 + dx, 15 + dy))
    a.p(dark, (8 + dx, 12 + dy), (14 + dx, 12 + dy), (16 + dx, 15 + dy),
        (16 + dx, 20 + dy), (19 + dx if robe else 16 + dx, hem - 1), (9 + dx, hem - 1))
    a.p(mid, (8 + dx, 13 + dy), (13 + dx, 12 + dy), (14 + dx, 17 + dy),
        (12 + dx, 21 + dy), (13 + dx, hem - 1), (9 + dx, hem - 1))
    a.l(light, (10 + dx, 15 + dy), (12 + dx, 14 + dy), (13 + dx, 15 + dy))
    a.l(trim[1], (8 + dx, 19 + dy), (15 + dx, 19 + dy))
    a.dot(trim[2], 11 + dx, 19 + dy)
    if robe:
        a.l(trim[1], (14 + dx, 21 + dy), (16 + dx, hem - 1))
    if kind == "stars":
        for xx, yy in [(11, 16), (14, 22), (16, 24)]:
            a.dot(trim[2], xx + dx, yy + dy)
    if index >= 6:
        a.l(trim[2], (11 + dx, 13 + dy), (14 + dx, 12 + dy), (16 + dx, 14 + dy))
        a.dot(trim[2], 13 + dx, 21 + dy)
        a.l(trim[1], (10 + dx, hem - 1), (15 + dx, hem - 1))
        if robe:
            a.l(trim[2], (15 + dx, 21 + dy), (17 + dx, hem - 1))
            a.dot(trim[2], 12 + dx, hem - 3)
        else:
            a.l(light, (12 + dx, 21 + dy), (11 + dx, 24 + dy // 2))
    battle_head(a, index, 11 + dx, 8 + dy)
    limb(a, [shoulder, elbow, fist], main, 3)
    a.e(INK, fist[0] - 2, fist[1] - 2, fist[0] + 2, fist[1] + 2)
    a.e(SKIN[1], fist[0] - 1, fist[1] - 1, fist[0] + 1, fist[1] + 1)
    a.dot(SKIN[2], fist[0] - 1, fist[1])
    if index >= 6:
        a.dot(trim[2], shoulder[0] + 1, shoulder[1] - 1)
    return a.image


def battlers():
    atlas("battlers", [[battler(index, frame) for frame in range(7)] for index in range(12)])


WEAPON_NAMES = ("sword", "greatsword", "dagger", "claw", "staff", "hammer", "rapier", "axe", "bow")


def weapon(name):
    a = Pixel(24, 24)
    if name in ("sword", "greatsword", "dagger", "rapier"):
        start, width = {"sword": (1, 3), "greatsword": (0, 5), "dagger": (7, 3),
                        "rapier": (1, 1)}[name]
        if name == "rapier":
            a.l(INK, (1, 14), (16, 11), width=3)
            a.l(STEEL[2], (1, 14), (16, 11))
        else:
            a.p(INK, (start, 14), (start + 4, 11), (16, 11 - width // 2), (18, 12),
                (16, 14 + width // 2), (start + 5, 16))
            a.p(STEEL[2], (start + 1, 14), (start + 4, 12), (16, 12 - width // 2),
                (15, 13), (start + 5, 15))
            a.l(STEEL[1], (start + 5, 15), (16, 13 + width // 2))
        a.l(INK, (16, 8), (18, 16), width=3)
        a.l(GOLD[1], (16, 8), (18, 16))
        a.l(INK, (18, 12), (22, 10), width=4)
        a.l(BROWN[1], (18, 12), (22, 10), width=2)
        a.dot(GOLD[2], 22, 10)
        if name == "rapier":
            a.l(GOLD[1], (18, 15), (21, 14), (22, 12))
    elif name == "claw":
        a.p(INK, (10, 7), (19, 8), (22, 12), (18, 16), (10, 16), (7, 12))
        a.p(BROWN[1], (11, 8), (18, 9), (20, 12), (17, 15), (10, 15))
        for x, y in [(3, 8), (1, 12), (3, 16)]:
            a.p(INK, (x, y), (x + 6, y - 2), (x + 11, y - 1), (x + 11, y + 1),
                (x + 6, y + 1))
            a.l(STEEL[2], (x + 1, y), (x + 6, y - 1), (x + 10, y - 1))
    elif name == "bow":
        a.p(INK, (14, 1), (9, 3), (5, 8), (3, 12), (5, 17), (9, 20),
            (15, 22), (14, 19), (9, 16), (7, 12), (9, 8), (13, 5))
        a.l(GOLD[1], (13, 2), (9, 4), (6, 8), (5, 12), (7, 17), (10, 19), (14, 21), width=2)
        a.l(WHITE[1], (13, 3), (19, 12), (14, 20))
        a.l(BROWN[2], (3, 12), (20, 12))
        a.p(STEEL[2], (0, 12), (4, 10), (4, 14))
    else:
        a.l(INK, (4, 13), (21, 10), width=5)
        a.l(BROWN[1], (4, 13), (21, 10), width=3)
        a.l(GOLD[2], (8, 12), (21, 10))
        if name == "staff":
            a.e(INK, 1, 7, 10, 16)
            a.e(GOLD[1], 2, 8, 9, 15)
            a.e(TEAL[1], 4, 9, 8, 13)
            a.dot(TEAL[2], 4, 10)
            a.dot(WHITE[2], 5, 9)
        elif name == "hammer":
            a.p(INK, (1, 5), (8, 5), (11, 8), (11, 16), (8, 18), (1, 18))
            a.r(STEEL[0], 2, 7, 9, 16)
            a.r(STEEL[1], 2, 7, 6, 16)
            a.l(STEEL[2], (2, 7), (6, 7), (6, 15))
            a.l(GOLD[1], (8, 7), (8, 15))
        else:
            a.p(INK, (1, 4), (6, 6), (10, 10), (11, 13), (7, 17), (1, 20), (0, 16), (0, 7))
            a.p(STEEL[1], (1, 6), (5, 7), (9, 11), (9, 13), (5, 17), (1, 18))
            a.l(STEEL[2], (1, 7), (1, 17))
            a.l(GOLD[1], (8, 10), (8, 14))
    return a.image


ICON_PIXELS = [
    (".....ll.", "....lml.", "...lml..", "g.lml...", ".gml....", "..gl....", ".g.g....", "d......."),
    ("........", ".....l..", "....ll..", "...lm...", "...m....", ".ggg....", "..d.....", ".d......"),
    ("........", ".l.l.l..", ".l.l.l..", "..l.l.l.", "...l.lg.", "....ggg.", "....dd..", "........"),
    ("..gg....", ".gtlg...", ".gttg...", "..gg....", "...d....", "....g...", "....d...", ".....d.."),
    ("........", ".llll...", ".lmmm...", ".lmmm...", "..mgg...", "....d...", ".....g..", ".....d.."),
    ("......l.", ".....l..", "....l...", "...l....", "..lg....", ".gg.g...", "..gg....", ".d......"),
    ("..l.....", ".llm....", ".lmm....", ".lmgg...", "..lmd...", ".....g..", "......d.", "........"),
    ("...gg...", "..g..l..", ".g...l..", ".g....l.", ".g...l..", "..g..l..", "...gg...", "........"),
    ("........", ".gggggg.", ".gllmmg.", ".glmmtg.", ".gmtmtg.", "..gmtg..", "...gg...", "........"),
    ("........", ".mmllmm.", "mmllllmm", ".mltlmm.", ".mltlmm.", ".mmmmmm.", "..mmmm..", "........"),
    ("........", "..llll..", ".lmmmmg.", ".lmmmmg.", ".mddmmg.", "..ttmg..", "...gg...", "........"),
    ("........", "..mmm...", ".mllmm..", ".mlmmmg.", ".mmmmmg.", "..mgmg..", "..gggg..", "........"),
    ("........", "...lt...", "..lttg..", "..gggg..", ".g....g.", ".g....g.", "..gggg..", "........"),
    ("...gg...", "...ll...", "...ll...", "..lttl..", ".ltttrg.", ".lttrrg.", "..gggg..", "........"),
    ("........", ".ggg....", ".g.g....", ".ggggg..", "....g...", "....gg..", ".....g..", "........"),
    ("...l....", "...l....", "..lll...", "lllltll.", "..lll...", "...l....", "......l.", "........"),
    (".....t..", "..t.....", "...t.t..", "..tttr..", ".ttrrr..", "..trrr..", "...tt...", "........"),
    ("........", "...gg...", "..gllg..", "..gllg..", ".glmdlg.", ".lmdmlg.", "gggggggg", "........"),
    ("...r....", "...or...", ".r.oo...", ".roooro.", ".rolyor.", ".royyor.", "..ror...", "........"),
    ("...t....", ".t.l.t..", "..lll...", "ttlwltm.", "..lll...", ".t.l.t..", "...m....", "........"),
    ("....yyg.", "...yyg..", "..yyg...", ".ywwwyg.", "....yg..", "...yg...", "..yg....", ".y......"),
    ("........", "...l.l..", "..lg.lg.", ".lg.ggm.", ".lgm.gm.", "lgmm.mmm", "gmm.mmmm", "........"),
    ("........", "..ll....", ".lt...l.", ".tr..lll", ".tr...l.", ".ttr..t.", "..tttr..", "........"),
    ("......l.", ".....l..", "..l.l..g", "..w...g.", "lwwwl...", ".lwl....", ".g.g....", "........"),
    ("...g....", ".l.w.l..", "..lwl...", "glwwwlg.", "..lwl...", ".l.w.l..", "...g....", "........"),
    ("........", ".ll.ll..", "lwllllm.", "llllllm.", ".llllm..", "..llm...", "...m....", "........"),
    ("......w.", "...t.www", "..lt..w.", "..ltm...", ".lwltm..", ".llttm..", "..tmm...", "........"),
    ("......ll", "...llllm", "..llmm..", ".lllllm.", ".llmm...", ".lllm...", ".gm.....", "........"),
    ("...ll...", ".llwwll.", ".wl..lt.", ".wl..lt.", ".lt..tm.", "..ltmt..", "...tm...", "........"),
    ("........", ".t..l...", ".tt.ll..", "..tt.ll.", "..tt.ll.", ".tm.lm..", ".m..m...", "........"),
    ("....llll", "......l.", ".....l..", "....tttt", "ttt.....", "..t.....", ".t......", "mmm....."),
    ("......r.", "lllllrl.", "l...r.m.", "l..r..m.", "l.r...m.", "mrmmmmm.", "r...mm..", ".....m.."),
    ("........", "........", "l.....l.", ".ll.ll..", "..mlm...", ".m.m.m..", "........", "........"),
    (".gggggg.", ".l....l.", "..lyyl..", "...ll...", "...ll...", "..l..l..", ".l.yy.l.", ".gggggg."),
    ("........", "..lll...", ".lwtwl..", "lwt.twl.", ".mwtwm..", "..mmm...", "........", "........"),
    ("gggg....", "g..g.l..", "g....wl.", "g.lllwwl", "g....wl.", "g..g.t..", "gggg....", "........"),
]


def equipment():
    strip("weapons", [weapon(name) for name in WEAPON_NAMES])
    cells = []
    for index, rows in enumerate(ICON_PIXELS):
        a = Pixel(8, 8)
        colors = dict(l=STEEL[2], m=STEEL[1], g=GOLD[1], d=BROWN[0],
                      t=TEAL[2], r=RED[2], w=WHITE[2], y="#ffe470")
        if index == 13:
            colors["t"] = "#f09a8f"
        elif index == 16:
            colors.update(t="#c29be3", r="#76518e")
        elif index == 17:
            colors.update(l=WHITE[2], m=BROWN[2])
        elif index == 18:
            colors.update(r="#e55751", o=ORANGE[2], l=WHITE[2])
        elif index == 19:
            colors.update(t="#8bdcf1", l="#d5faff", m="#65adcf", w="#ffffff")
        elif index == 21:
            colors.update(l=GOLD[2], m=BROWN[1])
        elif index == 22:
            colors.update(l="#e4caff", t="#b286e2", r="#76518e")
        elif index in (23, 24):
            colors.update(l=GOLD[2], w="#fff8e1")
        elif index == 25:
            colors.update(l="#8cde91", m="#49a874", w="#d8ffc0")
        elif index in (26, 28):
            colors.update(l="#a0e8ff", t="#58bdec", m="#4d8ec7", w="#ffffff")
        elif index == 27:
            colors.update(l=WHITE[2], m=GOLD[2])
        elif index in (29, 35):
            colors.update(l="#a8f4d1", t="#56c7ad", m="#449898", g=GOLD[2])
        elif index in (30, 32):
            colors.update(l="#e4caff", t="#b5a7ed", m=VIOLET[2])
        elif index == 31:
            colors.update(r="#ff7776")
        elif index == 34:
            colors.update(t="#56c7ad", w="#ffffff")
        for y, row in enumerate(rows):
            for x, key in enumerate(row):
                if key != ".":
                    a.dot(colors[key], x, y)
        cells.append(a.image)
    strip("icons", cells)


def vehicle(kind, direction, frame=0):
    a = Pixel(24, 24)
    air = kind == "air"
    reed = kind == "reed"
    side = direction == "right"
    if side:
        hull = ((1, 15), (4, 16), (16, 16), (22, 13), (22, 17), (18, 21), (6, 21))
        a.p(INK, *hull)
        a.p(GOLD[0] if air else BROWN[1], (3, 16), (16, 17), (21, 15), (20, 18),
            (17, 20), (7, 20))
        a.l(GOLD[2] if air else BROWN[2], (5, 17), (17, 17), (20, 16))
        a.l(WHITE[0] if air else BROWN[0], (8, 19), (17, 19))
        if reed:
            a.p(TEAL[1], (4, 15), (8, 12), (14, 12), (20, 15), (17, 17), (7, 17))
            a.l(GOLD[2], (7, 15), (16, 15))
            a.l(BROWN[0], (14, 11), (9, 20))
            a.l(GOLD[1], (9, 20), (8, 21))
        else:
            a.l(INK, (11, 3), (11, 16), width=2)
            a.p(RED[2], (11, 3), (17, 4 + frame), (11, 6))
            a.p(INK, (10, 5), (16 + frame, 8), (19, 13), (9, 14), (8, 11))
            a.p(WHITE[1], (10, 6), (15 + frame, 9), (17, 12), (10, 13))
            a.p(WHITE[2], (10, 6), (12, 9), (12 + frame, 12), (10, 13))
            a.p(TEAL[2], (5, 8), (7, 9 + frame), (7, 14), (2, 13))
        if air:
            a.l(INK, (21, 10), (21, 21))
            a.l(GOLD[2], (21, 10 + frame * 2), (21, 19 + frame * 2))
            dial(a, 20, 16, 2, GOLD[1], GOLD[2])
            a.p(VIOLET[1], (5, 20), (15, 20), (11, 23), (7, 22))
        elif frame:
            a.l(TEAL[2], (1, 21), (5, 21))
            a.l(TEAL[2], (14, 22), (19, 22))
    else:
        up = direction == "up"
        tip = 2 if up else 22
        a.p(INK, (11, tip), (18, 8), (18, 16), (15, 20 if up else 19),
            (8, 20 if up else 19), (5, 16), (5, 8))
        a.p(GOLD[1] if air else BROWN[1], (11, 4 if up else 21), (17, 9),
            (17, 15), (14, 18), (8, 18), (6, 15), (6, 9))
        a.l(GOLD[2], (7, 9), (7, 15), (10, 18))
        if reed:
            a.r(TEAL[1], 8, 8, 15, 15)
            a.l(GOLD[2], (8, 9), (15, 9))
            a.l(GOLD[1], (4, 14), (19, 11))
        else:
            a.p(INK, (7, 3), (16, 3), (19, 10), (15, 13), (7, 12), (4, 10))
            a.p(WHITE[1], (7, 4), (16, 4), (18, 10), (14, 12), (7, 11), (5, 10))
            a.p(WHITE[2], (7, 4), (12, 4), (11, 10), (6, 10))
            a.l(RED[1], (11, 1), (14, 2))
            if air:
                a.p(VIOLET[1], (1, 12), (6, 13), (18, 13), (22, 12), (21, 15), (2, 15))
                dial(a, 11, 17 if not up else 6, 3, GOLD[1], GOLD[2])
    return a.image


def vehicles():
    strip("vehicles", [vehicle(kind, direction, frame) for kind, direction, frame in [
        ("ship", "right", 0), ("ship", "right", 1), ("ship", "down", 0), ("ship", "up", 0),
        ("reed", "right", 0), ("reed", "down", 0), ("air", "right", 0), ("air", "right", 1),
        ("air", "down", 0), ("air", "up", 0),
    ]])


# Letter strokes use a 20 × 28 grid. End caps give the brass strokes serifs.
LETTERS = {
    "H": [[(4, 2), (4, 26)], [(16, 2), (16, 26)], [(4, 13), (16, 13)]],
    "U": [[(4, 2), (4, 21), (6, 25), (10, 27), (14, 25), (16, 21), (16, 2)]],
    "R": [[(4, 26), (4, 2), (12, 2), (16, 5), (16, 10), (12, 13), (4, 13)],
          [(10, 13), (17, 26)]],
    "B": [[(4, 26), (4, 2), (12, 2), (16, 5), (16, 9), (12, 13), (4, 13)],
          [(12, 13), (17, 16), (17, 22), (13, 26), (4, 26)]],
    "O": [[(7, 2), (13, 2), (17, 6), (17, 22), (13, 26), (7, 26), (3, 22),
           (3, 6), (7, 2)]],
    "N": [[(3, 26), (3, 2), (17, 26), (17, 2)]],
    "D": [[(4, 26), (4, 2), (11, 2), (16, 6), (18, 10), (18, 18), (16, 22),
           (11, 26), (4, 26)]],
}

SERIFS = {
    "H": [(4, 2), (16, 2), (4, 26), (16, 26)],
    "U": [(4, 2), (16, 2)], "R": [(4, 26), (17, 26)], "B": [(4, 2), (4, 26)],
    "O": [], "N": [(3, 2), (3, 26), (17, 2)], "D": [(4, 2), (4, 26)],
}


def logo():
    a = Pixel(240, 48)
    word = "HOURBOUND"
    for i, letter in enumerate(word):
        x = 6 + i * 26
        if i == 1:
            a.e(INK, x - 2, 5, x + 23, 41)
            a.e("#62404a", x - 1, 6, x + 22, 39)
            a.e(GOLD[1], x, 7, x + 21, 38)
            a.e(GOLD[2], x + 1, 8, x + 19, 36)
            a.e(INK, x + 3, 10, x + 18, 35)
            a.e("#56394c", x + 4, 11, x + 17, 34)
            a.l(GOLD[1], (x + 10, 12), (x + 10, 15))
            a.l(GOLD[1], (x + 10, 30), (x + 10, 33))
            a.l(GOLD[1], (x + 5, 23), (x + 6, 23))
            a.l(GOLD[1], (x + 15, 23), (x + 16, 23))
            a.l(GOLD[2], (x + 7, 26), (x + 10, 23), (x + 10, 17))
            a.l(WHITE[2], (x + 10, 23), (x + 14, 19))
            a.dot(GOLD[2], x + 10, 23)
            continue
        strokes = LETTERS[letter] + [[(xx - 2, yy), (xx + 2, yy)] for xx, yy in SERIFS[letter]]
        for color, width, shift, height in [
            (INK, 7, 0, 2), ("#5d3b46", 6, 0, 1), (GOLD[1], 4, 0, 0),
            (GOLD[2], 2, -1, -1),
        ]:
            for line in strokes:
                a.l(color, *[(x + xx + shift, 9 + yy + height) for xx, yy in line], width=width)
    for x, sign in [(3, 1), (235, -1)]:
        a.l(GOLD[0], (x, 44), (x + sign * 76, 44))
        a.l(GOLD[1], (x + sign * 5, 43), (x + sign * 48, 43))
    star(a, 119, 44, 3, GOLD[0], GOLD[2])
    save("logo", a.image)


def screens():
    source = Image.open(RAW / "tower-diptych.png").convert("RGB")
    w, h = source.size
    twilight = source.crop((0, 0, w, h // 2)).resize((320, 200), Image.Resampling.BOX)
    title = Image.new("RGB", (320, 240))
    title.paste(twilight.crop((0, 0, 320, 1)).resize((320, 40)), (0, 0))
    title.paste(twilight, (0, 40))
    save("title", title, 48)
    dawn = source.crop((0, h // 2, w, h)).resize((320, 160), Image.Resampling.BOX)
    save("ending", dawn, 48)
    logo()


def portrait(index):
    kind, main, trim = CAST[index]
    dark, mid, light = main
    a = Pixel(48, 48)
    # The outer shoulder and hair silhouettes carry each character's costume at bust scale.
    a.p(INK, (3, 47), (3, 42), (7, 36), (15, 33), (17, 26), (30, 26),
        (32, 33), (41, 36), (45, 42), (46, 47))
    a.p(dark, (5, 47), (6, 41), (10, 37), (18, 34), (18, 28), (30, 28),
        (31, 34), (39, 37), (43, 42), (44, 47))
    a.p(mid, (6, 47), (7, 42), (13, 37), (19, 38), (23, 45),
        (29, 38), (36, 38), (40, 43), (40, 47))
    a.p(light, (7, 44), (11, 39), (17, 38), (20, 42), (14, 41), (10, 45))
    a.p(SKIN[0], (19, 28), (29, 28), (29, 34), (31, 37), (24, 42), (17, 37), (19, 33))
    a.p(SKIN[1], (19, 34), (24, 35), (28, 32), (30, 36), (24, 39), (19, 36))
    a.l(trim[1], (16, 37), (23, 43), (30, 37))
    a.l(trim[2], (12, 38), (16, 39), (22, 45))
    a.dot(trim[2], 25, 45)

    hair = WHITE if index in (4, 12, 14) else BROWN
    if index == 15:
        hair = ORANGE
    a.p(INK, (13, 14), (16, 8), (21, 6), (28, 6), (33, 8), (36, 12),
        (37, 24), (34, 30), (30, 33), (22, 34), (16, 30), (12, 23))
    a.p(hair[0], (14, 14), (18, 9), (23, 7), (30, 8), (35, 12), (36, 23), (32, 31),
        (18, 31), (13, 23))
    a.p(SKIN[0], (15, 16), (19, 12), (29, 12), (34, 16), (34, 25), (31, 30),
        (26, 33), (21, 32), (17, 27), (15, 23))
    a.p(SKIN[1], (16, 16), (20, 12), (28, 13), (32, 16), (32, 25), (29, 30),
        (24, 31), (19, 27), (16, 23))
    a.p(SKIN[2], (17, 17), (20, 14), (26, 14), (28, 17), (25, 19), (24, 24),
        (22, 25), (18, 23))
    a.l(SKIN[2], (24, 23), (24, 26), (26, 26))
    a.l(SKIN[0], (23, 29), (27, 29))
    for x in (18, 27):
        child = index == 15
        a.l(hair[0], (x, 19), (x + 3, 18 if x == 18 else 19))
        a.r(WHITE[2], x, 21, x + 3, 23 if child else 22)
        a.r(INK, x + 1, 20, x + 2, 23 if child else 22)
        if child:
            a.dot(WHITE[2], x + 1, 21)

    if kind == "helm":
        a.p(INK, (11, 19), (12, 11), (16, 6), (24, 4), (32, 7),
            (36, 11), (38, 19), (37, 30), (33, 34), (30, 29), (31, 19), (16, 19), (16, 27), (12, 28))
        a.p(mid, (12, 17), (14, 10), (18, 7), (24, 5), (31, 8),
            (35, 11), (36, 17), (33, 20), (14, 18))
        a.l(light, (13, 14), (17, 9), (24, 7), (28, 8), width=2)
        a.p(dark, (33, 17), (37, 17), (36, 29), (33, 32), (31, 29))
        a.l(trim[1], (33, 20), (34, 26))
        a.p(trim[0], (19, 7), (22, 3), (27, 0), (33, 1), (39, 6), (33, 5), (28, 4), (24, 7))
        a.l(trim[2], (23, 3), (27, 1), (33, 2))
        if index == 26:
            a.p(GOLD[0], (14, 24), (21, 26), (30, 24), (32, 28), (27, 32), (20, 31))
            a.l(GOLD[2], (16, 25), (21, 26), (28, 25))
    elif kind in ("hood", "stars", "veil"):
        a.p(INK, (7, 33), (10, 26), (11, 13), (14, 7), (22, 2), (28, 3), (34, 6),
            (38, 12), (40, 29), (42, 34), (35, 38), (28, 32), (33, 26), (33, 16),
            (27, 11), (22, 10), (16, 15), (15, 24), (19, 33), (14, 37))
        a.p(mid, (9, 33), (12, 26), (12, 13), (16, 7), (23, 3), (28, 4), (34, 8),
            (37, 14), (38, 29), (40, 33), (35, 36), (30, 32), (34, 25), (34, 15),
            (28, 10), (22, 9), (15, 14), (14, 24), (17, 33), (14, 35))
        a.l(light, (12, 29), (13, 14), (17, 8), (23, 5), (28, 6), width=2)
        a.l(trim[1], (14, 25), (14, 15), (19, 11), (23, 9), (28, 10), (33, 14))
        if kind == "stars":
            a.p(WHITE[2], (17, 15), (22, 11), (29, 12), (30, 16), (28, 17),
                (27, 14), (21, 17))
            star(a, 35, 26, 3, light, WHITE[2])
            a.dot(WHITE[2], 12, 37)
        elif kind == "hood":
            a.p(trim[0], (14, 25), (23, 30), (34, 25), (36, 31), (29, 35), (20, 35), (14, 31))
            a.l(trim[2], (16, 28), (23, 31), (29, 29))
        else:
            a.p(trim[1], (23, 4), (27, 7), (23, 10), (20, 7))
            a.dot(trim[2], 23, 6)
    elif kind == "feather":
        a.p(INK, (6, 16), (11, 12), (15, 5), (23, 5), (31, 8), (36, 12), (43, 16), (37, 20),
            (26, 16), (14, 18), (8, 18))
        a.p(mid, (8, 16), (13, 12), (16, 6), (23, 6), (30, 9), (35, 13), (40, 16),
            (36, 18), (26, 15), (15, 17))
        a.l(light, (11, 15), (21, 12), (32, 12))
        a.p(trim[1], (27, 10), (31, 3), (40, 0), (37, 5), (33, 9))
        a.l(trim[2], (29, 9), (33, 4), (38, 2))
    elif kind in ("band", "bun", "crown", "bob"):
        a.p(hair[1], (14, 17), (15, 12), (18, 8), (24, 6), (30, 7), (34, 10),
            (36, 15), (35, 25), (32, 23), (32, 16), (27, 12), (25, 15), (20, 16))
        a.l(hair[2], (17, 12), (22, 9), (28, 9))
        if kind == "band":
            a.l(trim[1], (14, 17), (19, 16), (30, 15), (35, 16), width=3)
            a.l(trim[2], (14, 16), (20, 15), (30, 14), (35, 15))
            a.l(trim[1], (34, 16), (39, 20), (38, 26), width=2)
        elif kind == "bun":
            a.e(INK, 30, 3, 40, 15)
            a.e(WHITE[1], 31, 4, 39, 13)
            a.l(WHITE[2], (32, 7), (34, 5), (37, 5))
            a.l(GOLD[1], (33, 18), (33, 25))
            a.e(GOLD[2], 32, 24, 34, 26)
            a.l(SKIN[0], (18, 25), (20, 26))
            a.l(SKIN[0], (29, 24), (30, 25))
        elif kind == "crown":
            a.p(INK, (13, 13), (12, 5), (18, 9), (23, 2), (29, 9), (36, 4), (35, 15), (24, 13))
            a.p(GOLD[1], (14, 12), (14, 7), (19, 10), (23, 4), (28, 10), (34, 6),
                (34, 13), (24, 11))
            a.l(GOLD[2], (15, 12), (23, 10), (33, 12))
            a.dot(RED[2], 23, 8)
            a.p(WHITE[1], (16, 24), (20, 27), (24, 26), (31, 25), (33, 28),
                (30, 32), (25, 36), (19, 33), (16, 29))
            a.l(WHITE[2], (18, 27), (22, 29), (27, 28), (30, 27))
        else:
            a.p(hair[1], (13, 15), (17, 15), (16, 25), (19, 31), (14, 32), (11, 27))
            a.p(hair[0], (33, 15), (36, 15), (38, 27), (36, 32), (31, 31), (34, 25))
            a.l(trim[2], (14, 16), (17, 13), (21, 12))
            a.l(RED[2], (18, 25), (20, 25))
            a.l(RED[2], (28, 25), (30, 25))
    if kind in ("helm", "crown", "bun", "veil"):
        dial(a, 27, 42, 2, trim[1], trim[2])
    if index == 2:
        a.l(WHITE[1], (9, 43), (14, 42), (17, 43))
        a.l(WHITE[2], (31, 40), (35, 42))
    elif index == 5:
        a.l(GOLD[2], (31, 42), (35, 42))
        a.l(GOLD[1], (32, 44), (37, 44))
    elif index == 15:
        a.p(light, (15, 36), (20, 39), (17, 42), (13, 40))
        a.p(light, (29, 38), (33, 36), (35, 40), (31, 42))
    colors = a.image.getcolors()
    assert colors and len(colors) <= 24, (index, len(colors))
    return a.image


def portraits():
    strip("portraits", [portrait(i) for i in [0, 1, 2, 3, 4, 5, 14, 12, 26, 15]])


# Cell sizes and counts also define the review and validation layouts.
LAYOUTS = {
    "chars": (16, 16, 6, 32), "overworld": (16, 16, 26, 1), "town": (16, 16, 42, 1),
    **{"dun_" + theme: (16, 16, 12, 1) for theme in DUNGEONS},
    "objects": (16, 16, 16, 1), "sites": (32, 32, 16, 1), "battlers": (24, 32, 7, 12),
    "weapons": (24, 24, 9, 1), "icons": (8, 8, 36, 1), "vehicles": (24, 24, 10, 1),
    "title": (320, 240, 1, 1), "ending": (320, 160, 1, 1), "logo": (240, 48, 1, 1),
    "portraits": (48, 48, 12, 1),
}

ANIMATED = {
    "overworld": [(9, 10), (11, 12)], "town": [(5, 6)],
    **{"dun_" + theme: [(6, 7)] for theme in DUNGEONS},
    "objects": [(4, 5), (6, 7)], "vehicles": [(0, 1), (6, 7)],
}
TERRAIN_VARIANTS = ((3, 21), (2, 22), (18, 23), (19, 24), (8, 25))


def open_atlas(name):
    with Image.open(OUT / (name + ".png")) as image:
        return image.convert("RGBA")


def validate():
    total = 0
    opaque = {"overworld", "title", "ending"}
    clear = {"chars", "objects", "sites", "battlers", "weapons", "icons", "vehicles", "logo", "portraits"}
    for name, (w, h, columns, rows) in LAYOUTS.items():
        path = OUT / (name + ".png")
        total += path.stat().st_size
        with Image.open(path) as source:
            assert source.mode == "P" and source.size == (w * columns, h * rows), name
            if name in ("title", "ending"):
                assert len(source.getcolors()) <= 48, name
            image = source.convert("RGBA")
        for y in range(rows):
            bounds = []
            for x in range(columns):
                cell = image.crop((x * w, y * h, (x + 1) * w, (y + 1) * h))
                bounds.append(cell.getbbox())
                lo, hi = cell.getchannel("A").getextrema()
                assert hi == 255 and lo in (0, 255), (name, x, y)
                if name in opaque:
                    assert lo == 255, (name, x, y)
                if name in clear:
                    assert lo == 0, (name, x, y)
                if name == "portraits":
                    assert len(cell.getcolors()) <= 24, x
                if name == "battlers":
                    assert cell.getbbox()[3] == h and (x != 6 or cell.getbbox()[1] >= 18), (name, x, y)
                if name == "town":
                    assert lo == (0 if x in (3, 25, 26, 27, 28, 39) else 255), x
                if name.startswith("dun_"):
                    assert lo == (0 if x in (8, 9) else 255), (name, x)
            if name == "chars":
                for i in (0, 2, 4):
                    assert bounds[i + 1][1] == bounds[i][1] + 1, (name, i, y)
        for first, second in ANIMATED.get(name, []):
            a = image.crop((first * w, 0, (first + 1) * w, h))
            b = image.crop((second * w, 0, (second + 1) * w, h))
            assert a.tobytes() != b.tobytes(), (name, first, second)
        if name == "overworld":
            for start, variant in TERRAIN_VARIANTS:
                a, b = (np.asarray(image.crop((i * w, 0, (i + 1) * w, h))) for i in (start, variant))
                for axis in (0, 1):
                    first, second = a.swapaxes(0, axis), b.swapaxes(0, axis)
                    assert np.array_equal(first[0], first[-1]), (name, start, axis)
                    assert np.array_equal(first[[0, -1]], second[[0, -1]]), (name, variant, axis)
                assert not np.array_equal(a, b), (name, start, variant)
    assert total <= 260_000, total
    assert (OUT / "title.png").stat().st_size <= 25_000
    print(f"Validated {len(LAYOUTS)} indexed PNGs, {total:,} bytes total.", flush=True)


def panel(name, columns, zoom, start=0, end=None, repeat=False):
    w, h, original_columns, original_rows = LAYOUTS[name]
    source = open_atlas(name)
    end = original_columns * original_rows if end is None else end
    tw, th = w * zoom, h * zoom
    gap = 7 if repeat else 1
    if repeat:
        tw *= 3
        th *= 3
    rows = (end - start + columns - 1) // columns
    a = Pixel(columns * (tw + gap) + gap, rows * (th + gap) + 24, "#22243a")
    label = name if end - start == 1 else f"{name}  /  {start:02d} to {end - 1:02d}"
    a.draw.text((gap + 2, 3), label, fill=WHITE[2])
    for i in range(start, end):
        sy, sx = divmod(i, original_columns)
        cell = source.crop((sx * w, sy * h, (sx + 1) * w, (sy + 1) * h))
        cell = cell.resize((w * zoom, h * zoom), Image.Resampling.NEAREST)
        py, px = divmod(i - start, columns)
        x, y = px * (tw + gap) + gap, py * (th + gap) + 20
        a.r("#383b55", x, y, x + tw - 1, y + th - 1)
        if repeat:
            for ry in range(3):
                for rx in range(3):
                    a.paste(cell, x + rx * w * zoom, y + ry * h * zoom)
        else:
            a.paste(cell, x, y)
    return a.image


def contact_sheet(destination=None):
    groups = [
        [("title", 1, 2), ("ending", 1, 2), ("logo", 1, 2),
         ("portraits", 5, 2), ("sites", 8, 2)],
        [("chars", 12, 2), ("battlers", 14, 2), ("weapons", 9, 2), ("vehicles", 10, 2),
         ("icons", 36, 3), ("objects", 12, 2)],
        [("overworld", 10, 2), ("town", 14, 2),
         *[("dun_" + theme, 12, 2) for theme in DUNGEONS]],
    ]
    groups = [[panel(*args) for args in group] for group in groups]
    widths = [max(panel.width for panel in group) for group in groups]
    height = max(sum(panel.height + 10 for panel in group) for group in groups) + 52
    sheet = Pixel(sum(widths) + 64, height, "#17192f")
    sheet.draw.text((16, 14), "H O U R B O U N D   /   W O R L D   A R T", fill=GOLD[2])
    x = 16
    for width, group in zip(widths, groups):
        y = 43
        for image in group:
            sheet.paste(image, x, y)
            y += image.height + 10
        x += width + 16
    path = destination or OUT.parent / "world_sheet.png"
    indexed(sheet.image.convert("RGB")).save(path, optimize=True)


def review():
    folder = Path(gettempdir()) / "hourbound-world-review"
    folder.mkdir(exist_ok=True)
    for name, (_, _, columns, rows) in LAYOUTS.items():
        if name in ("title", "ending", "logo"):
            panel(name, 1, 4).save(folder / (name + ".png"))
        elif name in ("chars", "battlers"):
            stride = columns * (6 if name == "chars" else 3)
            for start in range(0, columns * rows, stride):
                end = min(start + stride, columns * rows)
                panel(name, columns, 4, start, end).save(folder / f"{name}-{start:03}.png")
        elif name in ("overworld", "town") or name.startswith("dun_"):
            for start in range(0, columns, 15):
                panel(name, 5, 4, start, min(start + 15, columns), repeat=True).save(
                    folder / f"{name}-{start:03}.png"
                )
        else:
            count = min(columns, 8 if name != "portraits" else 5)
            panel(name, count, 4).save(folder / (name + ".png"))
    print(folder)


SECTIONS = {function.__name__: function for function in [
    chars, overworld, town, dungeons, objects, sites, battlers, equipment, vehicles, screens, portraits,
]}

if __name__ == "__main__":
    from functools import partial
    from art_world2 import BUILDERS, build as build_second_pass

    sections = {name: partial(build_second_pass, name) for name in BUILDERS}
    sections.update({name: SECTIONS[name] for name in SECTIONS if name not in sections})
    if len(sys.argv) == 1:
        for build in sections.values():
            build()
        validate()
        contact_sheet()
    else:
        actions = {**sections, "validate": validate, "sheet": contact_sheet, "review": review}
        for section in sys.argv[1:]:
            actions[section]()
