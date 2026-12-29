"""Build the story PNGs and contact sheet from raw/.

Run with uv run --with pillow --with numpy --with zopfli tools/art_scenes.py.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

from art_monsters import encode_indexed


ROOT = Path(__file__).resolve().parents[1]
SIZE = (320, 160)
SCENES = ("corvane", "dusk", "noon", "dawn", "midnight", "betrayal", "letgo")
MAX_FILE_BYTES = 15_000
MAX_TOTAL_BYTES = 100_000
ACCENT_SCENES = {"corvane", "dusk", "noon", "betrayal", "letgo"}


def sample_scene(name):
    with Image.open(ROOT / "art/raw/scenes" / f"{name}.png") as source:
        scene = ImageOps.fit(source.convert("RGB"), SIZE, Image.Resampling.NEAREST)
    if name == "letgo":
        set_ending_clocks(scene)
    return scene


def set_ending_clocks(scene):
    # At this dial size, the 12:01 minute hand tip is one pixel right of vertical.
    draw = ImageDraw.Draw(scene)
    for x, y in ((94, 50), (119, 57)):
        for row in range(y - 7, y + 1):
            draw.line((x - 1, row, x + 2, row), fill=scene.getpixel((x - 2, row)))
        draw.line((x, y, x + 1, y - 7), fill="#34243e")
        draw.line((x, y, x, y - 5), fill="#59405b")
        draw.point((x, y), fill="#34243e")


def pack_scene(name, source, budget):
    # Seed these palettes from distinct colors so small costume and light accents survive.
    method = Image.Quantize.MAXCOVERAGE if name in ACCENT_SCENES else Image.Quantize.MEDIANCUT
    refinements = 2 if method == Image.Quantize.MAXCOVERAGE else 0
    for colors in range(48, 0, -1):
        indexed = source.quantize(
            colors=colors, method=method, kmeans=refinements, dither=Image.Dither.NONE,
        )
        data = encode_indexed(indexed, 4 if colors <= 16 else 8)
        if len(data) <= budget:
            return data
    raise ValueError(f"Cannot fit {name} into {budget} bytes")


def main():
    sources = {name: sample_scene(name) for name in SCENES}
    packed = {name: pack_scene(name, source, MAX_FILE_BYTES) for name, source in sources.items()}
    if sum(map(len, packed.values())) > MAX_TOTAL_BYTES:
        share = MAX_TOTAL_BYTES // len(SCENES)
        for name, source in sources.items():
            if len(packed[name]) > share:
                packed[name] = pack_scene(name, source, share)

    out = ROOT / "art/out/scenes"
    out.mkdir(exist_ok=True)
    for name, data in packed.items():
        (out / f"{name}.png").write_bytes(data)


if __name__ == "__main__":
    main()
