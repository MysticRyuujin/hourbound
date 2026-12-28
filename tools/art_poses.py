"""Build the boss attack poses from art/raw/poses. The idle pictures give palette and position.

uv run --with pillow --with numpy --with zopfli tools/art_poses.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

from art_monsters import encode_indexed, keyed, nearest, trim


ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "art/raw/poses"
OUT = ROOT / "art/out/monsters"
NATIVE_LIMIT = (150, 126)
FILE_LIMIT = 6000
TOTAL_LIMIT = 66000

# Native height after matching the size of the head and the grounded body.
HEIGHTS = {
    "corvane": 126,
    "brinejaw": 116,
    "bogmaw": 115,
    "rimewarden": 124,
    "hourwyrm": 120,
    "mourne": 120,
    "solgarr": 120,
    "thalassa": 120,
    "nyxathor": 87,
    "odile": 110,
    "thirteenth": 120,
}

# Each pair gives an attack support center and its idle support center.
SUPPORTS = {
    "corvane": (26, ((-37, -41), (20, 13))),
    "brinejaw": (32, ((-54, -44), (28, 36))),
    "bogmaw": (33, ((-48, -49), (16, 47))),
}


def oklab(rgb):
    srgb = np.asarray(rgb, dtype=np.float32) / 255
    linear = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    cones = np.cbrt(linear @ np.array([
        [0.412221, 0.211903, 0.088302],
        [0.536333, 0.680700, 0.281719],
        [0.051446, 0.107397, 0.629979],
    ], dtype=np.float32))
    return cones @ np.array([
        [0.210454, 1.977998, 0.025904],
        [0.793618, -2.428592, 0.782772],
        [-0.004072, 0.450594, -0.808676],
    ], dtype=np.float32)


def sample_pose(source, height, palette, max_width):
    rgba = np.asarray(source.convert("RGBA"))
    rgb = rgba[:, :, :3]
    alpha = rgba[:, :, 3]
    mask = alpha >= 128 if np.any(alpha < 128) else keyed(rgb)
    rgb, mask = trim(rgb, mask)
    width = round(mask.shape[1] * height / mask.shape[0])
    if width > max_width:
        height = round(mask.shape[0] * max_width / mask.shape[1])
        width = max_width
    samples, coverage = nearest(rgb, mask, (width * 3, height * 3))

    # Vote on palette indices within each output pixel to keep hard color boundaries.
    lab = oklab(samples[coverage])
    candidates = oklab(palette[1:])
    distance = ((lab[:, None] - candidates) ** 2) @ np.array([1, 1.4, 1.4])
    indices = np.zeros(coverage.shape, dtype=np.uint8)
    indices[coverage] = np.argmin(distance, axis=1) + 1
    samples = indices.reshape(height, 3, width, 3)
    votes = np.stack([
        (samples == index).sum(axis=(1, 3))
        for index in range(1, len(palette))
    ], axis=-1)
    center = samples[:, 1, :, 1, None]
    votes = votes * 2 + (center == np.arange(1, len(palette)))
    pixels = (votes.argmax(axis=2) + 1).astype(np.uint8)
    pixels[(samples != 0).sum(axis=(1, 3)) < 5] = 0
    return trim(pixels, pixels != 0)[0]


def support_midpoint(pixels):
    band = pixels[-round(pixels.shape[0] * 0.09):]
    columns = np.flatnonzero(band.any(axis=0))
    return (int(columns[0]) + int(columns[-1])) / 2


def register(pixels, idle):
    height, width = pixels.shape
    relative_support = support_midpoint(np.asarray(idle)) - idle.width // 2
    left = round(relative_support - support_midpoint(pixels))
    parity = idle.width % 2
    max_width = NATIVE_LIMIT[0] - parity
    left = min(max(left, -(max_width // 2)), (max_width + 1) // 2 - width)
    half_width = max(-left, left + width - parity)
    canvas = np.zeros((height, 2 * half_width + parity), dtype=np.uint8)
    start = half_width + left
    canvas[:, start:start + width] = pixels
    return canvas


def align_supports(pixels, depth, anchors):
    height, width = pixels.shape
    max_width = NATIVE_LIMIT[0] - width % 2
    inset = (max_width - width) // 2
    canvas = np.zeros((height, max_width), dtype=np.uint8)
    canvas[:, inset:inset + width] = pixels
    columns = np.arange(max_width) - max_width // 2
    source, target = np.asarray(anchors).T
    for row in range(height - depth, height):
        amount = (row - (height - depth)) / (depth - 1)
        shifted = source + (target - source) * amount
        offsets = np.interp(columns, shifted, source - shifted)
        lookup = np.rint(columns + offsets).astype(int) + max_width // 2
        visible = (lookup >= 0) & (lookup < max_width)
        sampled = np.zeros(max_width, dtype=np.uint8)
        sampled[visible] = canvas[row, lookup[visible]]
        canvas[row] = sampled
    left, right = np.flatnonzero(canvas.any(axis=0))[[0, -1]]
    margin = min(left, max_width - 1 - right)
    return canvas[:, margin:max_width - margin]


def build_one(name):
    with Image.open(OUT / f"{name}.png") as reference:
        idle = reference.copy()
    palette = np.asarray(idle.getpalette(), dtype=np.uint8).reshape(-1, 3)[:16]
    with Image.open(RAW / f"{name}.png") as source:
        pixels = register(
            sample_pose(source, HEIGHTS[name], palette, NATIVE_LIMIT[0] - idle.width % 2),
            idle,
        )
    if name in SUPPORTS:
        pixels = align_supports(pixels, *SUPPORTS[name])
    attack = Image.fromarray(pixels)
    attack.putpalette(palette.ravel().tolist())
    attack.info["transparency"] = 0
    data = encode_indexed(attack, 4)
    if (len(data) > FILE_LIMIT or attack.width > NATIVE_LIMIT[0]
            or attack.height > NATIVE_LIMIT[1] or not pixels[-1].any()):
        raise ValueError(f"{name} exceeds a sprite limit")
    return idle, attack, data


def main():
    builds = {name: build_one(name) for name in HEIGHTS if (RAW / f"{name}.png").exists()}
    if sum(len(data) for _, _, data in builds.values()) > TOTAL_LIMIT:
        raise ValueError("Attack sprites exceed the combined byte limit")
    for name, (_, attack, data) in builds.items():
        (OUT / f"{name}_a.png").write_bytes(data)
        print(f"{name}: {attack.width}x{attack.height}, {len(data)} bytes")


if __name__ == "__main__":
    main()
