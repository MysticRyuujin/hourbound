"""Build the battle art and contact sheet from the source sheets.

Run with uv run --with pillow --with numpy --with zopfli tools/art_monsters.py.
Zopfli is optional.
"""

from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

try:
    from zopfli.png import optimize
except ImportError:
    optimize = None


ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "art/raw/monsters"
OUT = ROOT / "art/out"
BOXES = {"S": (48, 48), "M": (64, 64), "L": (88, 88), "B": (128, 120)}
SPRITE_SHEETS = (
    ("small_a", "S", 3, 3, "slime imp rat wolf bat skeleton crab cobra spider"),
    ("small_b", "S", 3, 3, "wisp fungus bandit toad scorpion pirate piranha"),
    ("medium_a", "M", 3, 3, "ghoul ogre harpy lizardman cultist armor mummy shark golem"),
    ("medium_b", "M", 3, 3, "cockatrice wraith treant minotaur worm sentry eye salamander yeti"),
    ("large_a", "L", 2, 2, "wyvern giant hydra juggernaut"),
    ("large_b", "L", 2, 2, "sphinx elemental chimera dragon"),
    ("boss_a", "B", 2, 2, "corvane brinejaw bogmaw rimewarden"),
    ("boss_b", "B", 2, 2, "hourwyrm mourne solgarr thalassa"),
    ("boss_c", "B", 2, 2, "nyxathor odile thirteenth"),
)
BACKDROP_SHEETS = (
    ("scenery_a", "plains forest desert sea marsh snow"),
    ("scenery_b", "cave crypt volcano ice sunken orrery"),
    ("scenery_c", "castle void"),
)
ISOLATE = {"mummy", "shark", "hydra", "juggernaut", "odile", "thirteenth"}
ANCHORS = {"odile": (0.20, 0.45), "thirteenth": (0.70, 0.38)}
REVISIONS = (
    ("small_refine", 2, 2, "imp skeleton spider"),
    ("odile_refine", 2, 1, "odile thirteenth"),
)
GROUND_START = {
    "plains": 71, "forest": 71, "desert": 68, "sea": 74,
    "cave": 75, "crypt": 75, "volcano": 73, "ice": 73, "sunken": 72, "orrery": 70,
    "castle": 79, "void": 79,
}


def keyed(rgb):
    red, green, blue = rgb.astype(np.int16).transpose(2, 0, 1)
    return ~((red >= 148) & (blue >= 120) & (green < 0.60 * np.minimum(red, blue))
             & (red + blue >= 318))


def split_sheet(name, columns, rows, sprites=True, entries=()):
    with Image.open(RAW / f"{name}.png") as source:
        rgb = np.asarray(source.convert("RGB"))
    h, w = rgb.shape[:2]
    if sprites:
        subject = keyed(rgb)
        profiles = (subject.sum(axis=0), subject.sum(axis=1))
    else:
        # A hard seam gives a stronger transition than the scenery on either side.
        signed = rgb.astype(np.int16)
        profiles = tuple(
            np.pad(-np.mean(np.abs(np.diff(signed, axis=axis)), axis=(1-axis, 2)), (1, 0))
            for axis in (1, 0)
        )

    bounds = []
    for count, size, profile in zip((columns, rows), (w, h), profiles):
        edges = [0]
        for index in range(1, count):
            nominal = size * index / count
            radius = size / count * (0.11 if sprites else 0.075)
            candidates = np.arange(round(nominal - radius), round(nominal + radius) + 1)
            cost = profile[candidates] + 0.03 * np.abs(candidates - nominal)
            edges.append(int(candidates[np.argmin(cost)]))
        bounds.append(edges + [size])

    x, y = bounds
    cells = []
    for row in range(rows):
        for col in range(columns):
            index = row * columns + col
            if index < len(entries) and entries[index] in ISOLATE:
                entry = entries[index]
                pad = round(w / columns * 0.20)
                left = max(0, x[col] - pad)
                patch = rgb[y[row]:y[row + 1], left:x[col + 1] + pad].copy()
                mask = keyed(patch)
                yy, xx = np.where(mask)
                center_x, center_y = patch.shape[1] / 2, patch.shape[0] / 2
                if entry in ANCHORS:
                    anchor_x, anchor_y = ANCHORS[entry]
                    center_x, center_y = anchor_x * w - left, anchor_y * h - y[row]
                start = int(np.argmin((yy - center_y)**2 + (xx - center_x)**2))
                connected = Image.fromarray(mask.astype(np.uint8)).copy()
                ImageDraw.floodfill(connected, (int(xx[start]), int(yy[start])), 2)
                patch[np.asarray(connected) != 2] = (255, 0, 255)
            else:
                patch = rgb[y[row]:y[row + 1], x[col]:x[col + 1]]
            cells.append(patch)
    return cells


def trim(rgb, mask):
    y, x = np.where(mask)
    if not x.size:
        raise ValueError("No visible pixels in sprite")
    bounds = np.s_[y.min():y.max() + 1, x.min():x.max() + 1]
    return rgb[bounds], mask[bounds]


def sample_grid(rgb, mask, box):
    """Find the spacing and phase of repeated color transitions in both axes."""
    width, height = rgb.shape[1], rgb.shape[0]
    scale = min(box[0] / width, box[1] / height, 1)
    target = (max(1, round(width * scale)), max(1, round(height * scale)))
    clean = rgb.astype(np.float32)
    clean[~mask] = (255, 0, 255)
    profiles = tuple(
        np.minimum(np.max(np.abs(np.diff(clean, axis=axis)), axis=2), 95).sum(axis=1-axis)
        for axis in (1, 0)
    )
    min_pitch = max(len(profile) / limit for profile, limit in zip(profiles, box))
    pitches = np.arange(max(2.8, min_pitch * 0.65), min(24, min_pitch * 2.7) + 0.07, 0.07)
    phases = []
    for profile in profiles:
        # Subtract the local average so broad contours cannot dominate the fit.
        signal = profile - np.convolve(profile, np.ones(9) / 9, mode="same")
        waves = np.exp(-2j * np.pi * (np.arange(profile.size) + 1) / pitches[:, None])
        phases.append(waves @ signal / max(1, np.abs(signal).sum()))

    strength = np.sqrt(np.abs(phases[0] * phases[1]))
    best = int(np.argmax(strength))
    if strength[best] < 0.075 or pitches[best] * scale > 1.18:
        # Some sources lack a stable grid at the target density.
        return nearest(rgb, mask, target)

    pitch = pitches[best]
    coords = []
    for profile, phase in zip(profiles, phases):
        center = (-np.angle(phase[best]) / (2 * np.pi) + 0.5) * pitch % pitch
        coords.append(np.arange(center, profile.size + 1, pitch).astype(int))
    x, y = coords
    sampled, visible = trim(rgb[np.ix_(y, x)], mask[np.ix_(y, x)])
    height, width = visible.shape
    scale = min(box[0] / width, box[1] / height, 1)
    if scale < 1:
        return nearest(sampled, visible, (max(1, round(width * scale)), max(1, round(height * scale))))
    return sampled, visible


def nearest(rgb, mask, size):
    width, height = size
    y = ((np.arange(height) + 0.5) * len(mask) / height).astype(int)
    x = ((np.arange(width) + 0.5) * mask.shape[1] / width).astype(int)
    return rgb[np.ix_(y, x)], mask[np.ix_(y, x)]


def letter_dial(rgb):
    # Draw the 13 marks at native scale so the fine strokes survive sampling.
    glyphs = {
        "I": ("#", "#", "#", "#", "#"),
        "V": ("#.#", "#.#", "#.#", ".#.", ".#."),
        "X": ("#.#", "#.#", ".#.", "#.#", "#.#"),
    }
    marks = (
        ("I", 60, 14, 4, 6), ("II", 65, 22, 5, 6), ("III", 66, 34, 7, 6),
        ("IV", 62, 46, 7, 6), ("V", 54, 55, 5, 6), ("VI", 21, 56, 7, 6),
        ("VII", 12, 44, 7, 6), ("VIII", 12, 34, 9, 6), ("IX", 13, 24, 7, 6),
        ("X", 18, 16, 5, 6), ("XI", 25, 8, 6, 6), ("XII", 35, 5, 8, 6),
        ("XIII", 46, 7, 10, 6),
    )
    for numeral, x, y, width, height in marks:
        rgb[y:y + height, x:x + width] = (28, 18, 63)
        for row in range(5):
            pattern = ".".join(glyphs[letter][row] for letter in numeral)
            start = x + (width - len(pattern)) // 2
            for offset, pixel in enumerate(pattern):
                if pixel == "#":
                    rgb[y + row, start + offset] = (250, 201, 118)


def indexed_sprite(rgb, mask, colors):
    pixels = rgb[mask].copy()
    # Remove the key color mixed into the darkest or partially covered edge pixels.
    red, green, blue = pixels.astype(np.int16).T
    spill = (red > 100) & (blue > 100) & (green < 0.52 * np.minimum(red, blue))
    pixels[spill, 0] = np.minimum(red[spill], green[spill] + 53)
    pixels[spill, 2] = np.minimum(blue[spill], green[spill] + 63)
    row = Image.fromarray(pixels.reshape(1, -1, 3))
    quantized = row.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    indices = np.zeros(mask.shape, np.uint8)
    indices[mask] = np.asarray(quantized).ravel() + 1
    image = Image.fromarray(indices)
    image.putpalette([0, 0, 0] + quantized.getpalette()[:3*colors])
    image.info["transparency"] = 0
    return image


def encode_indexed(image, bits):
    encoded = BytesIO()
    image.save(encoded, format="PNG", bits=bits, optimize=True)
    data = encoded.getvalue()
    if optimize is not None:
        candidate = optimize(data, filter_strategies="012m", num_iterations=8)
        with Image.open(BytesIO(candidate)) as check:
            if check.mode == "P" and len(candidate) < len(data):
                data = candidate
    return data


def build_sprites():
    sprites = []
    revisions = {
        name: rgb
        for sheet, columns, rows, ids in REVISIONS
        for name, rgb in zip(ids.split(), split_sheet(sheet, columns, rows, entries=ids.split()))
    }
    for sheet, size, columns, rows, ids in SPRITE_SHEETS:
        entries = ids.split()
        for name, rgb in zip(entries, split_sheet(sheet, columns, rows, entries=entries)):
            rgb = revisions.get(name, rgb)
            replacement = RAW / f"{name}.png"
            if replacement.exists():
                with Image.open(replacement) as source:
                    rgb = np.asarray(source.convert("RGB"))
            rgb, mask = trim(rgb, keyed(rgb))
            rgb, mask = trim(*sample_grid(rgb, mask, BOXES[size]))
            if name == "thirteenth":
                letter_dial(rgb)
            if name == "spider":
                values = rgb[mask].astype(np.float32)
                boost = (values.max(axis=1) - 35).clip(0, 52)[:, None] * 0.28
                rgb[mask] = (values + boost).clip(0, 255).astype(np.uint8)
            budget = 5000 if size == "B" else 2500
            for colors in range(15, 0, -1):
                image = indexed_sprite(rgb, mask, colors)
                data = encode_indexed(image, 4)
                if len(data) <= budget:
                    break
            else:
                raise ValueError(f"{name} exceeds its {budget}-byte budget")
            (OUT / "monsters" / f"{name}.png").write_bytes(data)
            sprites.append((name, size, image.convert("RGBA")))
    return sprites


def build_backdrops():
    scenes = []
    for sheet, ids in BACKDROP_SHEETS:
        for name, rgb in zip(ids.split(), split_sheet(sheet, 2, 3, sprites=False)):
            source = Image.fromarray(rgb).resize((320, 112), Image.Resampling.BOX)
            source = source.filter(ImageFilter.MedianFilter(3))
            horizon = GROUND_START.get(name, 67)
            if horizon != 67:
                stage = Image.new("RGB", (320, 112))
                stage.paste(source.crop((0, 0, 320, horizon)).resize((320, 67), Image.Resampling.BOX))
                floor = source.crop((0, horizon, 320, 112)).resize((320, 45), Image.Resampling.BOX)
                stage.paste(floor, (0, 67))
                source = stage
            rgb = np.array(source, dtype=np.float32)
            # Keep the stage readable behind sprites and suppress tiny floor details.
            ground = rgb[67:]
            tone = np.median(ground, axis=1, keepdims=True)
            blend = np.linspace(0.15, 0.80, len(ground))[:, None, None]
            ground[:] = ground * (1 - blend) + tone * blend
            luma = rgb @ (0.21, 0.72, 0.07)
            gain = min(0.97, 86 / max(1, np.percentile(luma, 98)))
            rgb = np.clip(rgb * gain + (2, 3, 6), 0, 255).astype(np.uint8)
            image = Image.fromarray(rgb).quantize(
                colors=32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE,
            )
            data = encode_indexed(image, 8)
            if len(data) > 9000:
                raise ValueError(f"{name} exceeds its 9000-byte budget")
            (OUT / "backdrops" / f"{name}.png").write_bytes(data)
            scenes.append((name, image.convert("RGB")))
    return scenes


def contact_sheet(sprites, scenes):
    zoom = 4
    background = "#171b2b"
    text = "#d5cbb7"
    canvas = Image.new("RGB", (1624, 6020), background)
    draw = ImageDraw.Draw(canvas)
    y = 20
    for size, title, columns in (
        ("S", "Small", 7), ("M", "Medium", 5), ("L", "Large", 4), ("B", "Bosses", 3),
    ):
        group = [(name, image) for name, group_size, image in sprites if group_size == size]
        draw.text((20, y), title, fill=text, font_size=24)
        y += 38
        width = (canvas.width - 40) // columns
        for start in range(0, len(group), columns):
            row = group[start:start + columns]
            height = max(image.height for _, image in row) * zoom
            for column, (name, image) in enumerate(row):
                zoomed = image.resize((image.width * zoom, image.height * zoom), Image.Resampling.NEAREST)
                x = 20 + column * width + (width - zoomed.width) // 2
                canvas.paste(zoomed, (x, y + height - zoomed.height), zoomed)
                draw.text((20 + column * width + width // 2, y + height + 9),
                          name, fill=text, anchor="mt", font_size=17)
            y += height + 42
        y += 14

    draw.text((20, y), "Battle backdrops", fill=text, font_size=24)
    y += 42
    for index, (name, image) in enumerate(scenes):
        row, column = divmod(index, 4)
        x = 20 + column * 401
        top = y + row * 153
        canvas.paste(image, (x, top))
        draw.text((x, top + 120), name, fill=text, font_size=17)
    canvas.crop((0, 0, canvas.width, y + 4 * 153)).save(OUT / "monsters_sheet.png", optimize=True)


def main():
    (OUT / "monsters").mkdir(parents=True, exist_ok=True)
    (OUT / "backdrops").mkdir(parents=True, exist_ok=True)
    contact_sheet(build_sprites(), build_backdrops())


if __name__ == "__main__":
    main()
