"""Fit generated world art to the native Hourbound atlas layouts."""

import argparse
from pathlib import Path
from tempfile import gettempdir

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

import art_world as world

RAW = world.RAW
CLEAR = (0, 0, 0, 0)
NEAREST = Image.Resampling.NEAREST
BOX = Image.Resampling.BOX


def key(rgb):
    red, green, blue = rgb.astype(np.int16).transpose(2, 0, 1)
    return (red >= 151) & (blue >= 125) & (green < 0.56 * np.minimum(red, blue)) & (red + blue >= 325)


def split(name, columns, rows):
    """Split on chroma gutters near the expected grid lines."""
    with Image.open(RAW / f"{name}.png") as source:
        rgb = np.asarray(source.convert("RGB"))
    chroma = key(rgb)
    edges = []
    for count, profile in ((columns, (~chroma).mean(axis=0)), (rows, (~chroma).mean(axis=1))):
        span = len(profile) / count
        axis = [0]
        for i in range(1, count):
            center = span * i
            candidates = np.arange(round(center - .24 * span), round(center + .24 * span) + 1)
            cost = profile[candidates] + .12 * np.abs(candidates - center) / span
            axis.append(int(candidates[np.argmin(cost)]))
        edges.append(axis + [len(profile)])
    xs, ys = edges
    return [
        rgb[ys[y]:ys[y + 1], xs[x]:xs[x + 1]]
        for y in range(rows) for x in range(columns)
    ]


def visible(rgb):
    image = Image.fromarray(rgb).convert("RGBA")
    image.putalpha(Image.fromarray((~key(rgb)).astype(np.uint8) * 255))
    return image


def quantize(image, colors):
    return world.indexed(image, colors).convert("RGBA")


def sprite(rgb, cell, fit, colors, threshold=143, *, sharpness=.45, squeeze=1):
    image = visible(rgb)
    image = image.crop(image.getbbox())
    scale = min(fit[0] / (image.width * squeeze), fit[1] / image.height)
    size = (min(fit[0], round(image.width * scale)), round(image.height * scale))
    sampled = image.resize(size, NEAREST)
    boxed = image.resize(size, BOX)
    alpha = boxed.getchannel("A").point(lambda a: 255 if a >= threshold else 0)
    sharp = Image.blend(boxed, sampled, sharpness)
    image = Image.composite(sharp, boxed, sampled.getchannel("A"))
    image.putalpha(alpha)
    image = image.crop(image.getbbox())
    result = Image.new("RGBA", cell)
    result.paste(image, ((cell[0] - image.width) // 2, cell[1] - image.height))
    return quantize(result, colors)


def swatch(rgb, colors=12):
    """Sample inside the material, beyond the antialiased chroma boundary."""
    mask = ~key(rgb)
    ys, xs = np.where(mask)
    if not xs.size:
        raise ValueError("Empty material swatch")
    left, right = np.quantile(xs, (.025, .975)).astype(int)
    top, bottom = np.quantile(ys, (.025, .975)).astype(int)
    # Pick a fully opaque rectangle if the source swatch has uneven edges.
    while mask[top:bottom + 1, left:right + 1].mean() < .999:
        margins = (mask[top, left:right + 1].mean(), mask[bottom, left:right + 1].mean(),
                   mask[top:bottom + 1, left].mean(), mask[top:bottom + 1, right].mean())
        edge = np.argmin(margins)
        if edge == 0:
            top += 1
        elif edge == 1:
            bottom -= 1
        elif edge == 2:
            left += 1
        else:
            right -= 1
        if min(right - left, bottom - top) < 12:
            raise ValueError("Material swatch has no opaque interior")
    image = Image.fromarray(rgb[top:bottom + 1, left:right + 1]).resize((16, 16), BOX)
    return quantize(image, colors)


def stitch(tile, reference=None, axes=(0, 1)):
    """Match opposing borders and share the same border across variants."""
    rgb = np.asarray(tile.convert("RGB"), dtype=float)
    if reference is None:
        ref = rgb.copy()
        for axis in axes:
            border = ref.swapaxes(0, axis)
            border[[0, -1]] = border[[0, -1]].mean(axis=0, keepdims=True)
    else:
        ref = np.asarray(reference.convert("RGB"), dtype=float)
    result = rgb.copy()
    for axis in axes:
        src = rgb.swapaxes(0, axis)
        dst = result.swapaxes(0, axis)
        edge = ref.swapaxes(0, axis)
        for i, weight in ((0, 1), (1, .42), (-2, .42), (-1, 1)):
            border = 0 if i >= 0 else -1
            dst[i] += (edge[border] - src[border]) * weight
    for axis in axes:
        result.swapaxes(0, axis)[[0, -1]] = ref.swapaxes(0, axis)[[0, -1]]
    return Image.fromarray(result.round().clip(0, 255).astype(np.uint8)).convert("RGBA")


def variants(primary, *alternates, colors=15):
    # Quantize the group together so shared edge colors stay identical.
    sheet = Image.new("RGB", (16 * (1 + len(alternates)), 16))
    first = stitch(primary)
    sheet.paste(first, (0, 0))
    for i, alternate in enumerate(alternates, 1):
        sheet.paste(stitch(alternate, first), (i * 16, 0))
    sheet = sheet.quantize(colors, dither=Image.Dither.NONE).convert("RGBA")
    return [sheet.crop((x, 0, x + 16, 16)) for x in range(0, sheet.width, 16)]


def move_pose(stand, direction):
    """Drop the torso a pixel and exchange pixels in the planted and lifted boots."""
    result = Image.new("RGBA", stand.size)
    left, _, right, bottom = stand.getbbox()
    split_y = bottom - 3
    result.paste(stand.crop((0, 0, 16, split_y)), (0, 1))
    feet = stand.crop((0, split_y, 16, bottom))
    center = (left + right) // 2
    if direction == 2:
        # The face stays in profile. Lead and trailing feet separate horizontally.
        result.alpha_composite(feet, (-1, split_y - 1))
        result.alpha_composite(feet, (1, split_y))
    else:
        result.alpha_composite(feet.crop((0, 0, center, 3)), (0, split_y - 1))
        result.alpha_composite(feet.crop((center, 0, 16, 3)), (center, split_y))
    return result


def chars():
    result = []
    for sheet in ("chars-heroes", "chars-promoted"):
        cells = split(sheet, 6, 6)
        for row in range(6):
            frames = cells[6 * row:6 * row + 6]
            result.append([
                sprite(rgb, (16, 16), (15, 15 - i % 2), 14)
                for i, rgb in enumerate(frames)
            ])
    heights = (15, 15, 15, 12, 15, 15, 14, 14, 12, 15, 15, 12, 15, 15, 15, 9,
               15, 15, 12, 15)
    i = 0
    for sheet, rows in (("chars-cast", 4), ("chars-npcs", 6)):
        cells = split(sheet, 6, rows)
        for offset in range(0, len(cells), 3):
            frames = [
                sprite(rgb, (16, 16), (15, heights[i]), 14)
                for rgb in cells[offset:offset + 3]
            ]
            result.append([frame for direction, stand in enumerate(frames)
                           for frame in (stand, move_pose(stand, direction))])
            i += 1
    # Restore the courier's waistcoat and satchel buckle after sampling.
    for frame in result[30]:
        for x, y in ((7, 11), (8, 11), (7, 12)):
            if frame.getpixel((x, y))[3]:
                frame.putpixel((x, y), (47, 91, 135, 255))
    result[30][0].putpixel((9, 12), (209, 163, 91, 255))
    return {"chars": result}


def battlers():
    result = []
    vanguard = split("battlers-vanguard", 4, 2)
    hurt = split("battlers-hurt", 2, 2)
    for sheet in ("battlers-base-a", "battlers-base-b", "battlers-promoted-a", "battlers-promoted-b"):
        cells = split(sheet, 7, 3)
        for row in range(3):
            frames = cells[7 * row:7 * row + 7]
            if len(result) == 6:
                frames = vanguard[:7]
            elif len(result) in (7, 8):
                offset = 2 * (len(result) - 7)
                frames[5:] = hurt[offset:offset + 2]
            heights = (29, 29, 29, 28, 31, 22, 13) if len(result) < 6 else (31, 31, 31, 29, 32, 24, 13)
            result.append([sprite(rgb, (24, 32), (24, height), 18, sharpness=.36,
                                  squeeze=.86 if pose < 5 else 1)
                           for pose, (rgb, height) in enumerate(zip(frames, heights))])
    return {"battlers": result}


def overworld():
    source = split("overworld", 5, 4)
    tiles = [swatch(rgb) for rgb in source]
    grass, flowers, forest, mountain, hills, desert, marsh, snow, pine, sea = tiles[:10]
    river, road, ash, dead, snowmt, volcano, rock, mountain_b, forest_b, pine_b = tiles[10:]
    snowmt_b, volcano_b = (swatch(rgb) for rgb in split("overworld-cold-ash", 2, 1))
    canopy, firs = (swatch(rgb) for rgb in split("overworld-canopies", 2, 1))
    mountain, mountain_b = variants(mountain, mountain_b)
    forest, forest_b = variants(forest, Image.blend(forest_b, canopy, .70))
    pine, pine_b = variants(pine, Image.blend(pine_b, firs, .72))
    snowmt, snowmt_b = variants(snowmt, snowmt_b)
    volcano, volcano_b = variants(volcano, volcano_b)
    # The canal banks cover the outer columns. Shift both source boulders into view.
    channel = sea.copy()
    for box, target in (((0, 1, 8, 8), (4, 1)), ((8, 7, 16, 14), (4, 7))):
        boulder = rock.crop(box)
        red, green, blue = np.asarray(boulder, dtype=float)[..., :3].transpose(2, 0, 1)
        mask = Image.fromarray(((red > .62 * green) & (red > .62 * blue)).astype(np.uint8) * 255)
        channel.paste(boulder, target, mask)
    sea, sea_b, rock = variants(sea, Image.fromarray(np.roll(np.asarray(sea), 3, axis=1)), channel, colors=20)
    river, river_b = variants(river, Image.fromarray(np.roll(np.asarray(river), 2, axis=1)))
    grass, flowers = variants(grass, flowers)
    bridge_h, bridge_v = (world.bridge(vertical).image for vertical in (False, True))
    cells = [grass, flowers, forest, mountain, stitch(hills), stitch(desert),
             stitch(marsh), stitch(snow), pine, sea, sea_b, river, river_b, stitch(road),
             bridge_h, bridge_v, stitch(ash), stitch(dead), snowmt, volcano, rock,
             mountain_b, forest_b, snowmt_b, volcano_b, pine_b]
    return {"overworld": [cells]}


def portraits():
    cells = split("portraits", 4, 3)
    return {"portraits": [[sprite(rgb, (48, 48), (48, 47), 24, 160) for rgb in cells]]}


def town():
    source = split("town", 4, 3)
    cells = world.town_cells()
    old_wall = np.asarray(cells[15])
    for index, entry in ((1, 0), (15, 4), (16, 5), (17, 6), (32, 7)):
        cells[index] = swatch(source[entry], 12)
    for index, entry in ((29, 10), (30, 11)):
        floor = ImageEnhance.Contrast(swatch(source[entry], 10)).enhance(.62)
        cells[index] = stitch(ImageEnhance.Brightness(floor).enhance(.72))
    cells[3] = sprite(source[1], (16, 16), (16, 16), 12)
    plain = np.asarray(cells[15])
    for index in range(18, 25):
        sign = np.asarray(cells[index])
        cells[index] = Image.fromarray(np.where(np.any(sign != old_wall, axis=2)[..., None], sign, plain))
    for index, entry in ((9, 2), (12, 3)):
        roof = swatch(source[entry], 12)
        base = np.asarray(roof).copy()
        # The cap tiles retain the same ridge and eaves as the repeating span.
        base[:, [0, -1]] = base[:, [0, -1]].astype(float).mean(axis=1, keepdims=True).round()
        middle = Image.fromarray(base)
        left = middle.copy()
        trim = tuple(map(int, np.median(base[4:12, 0, :3], axis=0) * .46))
        ImageDraw.Draw(left).line((0, 0, 0, 15), fill=trim)
        cells[index:index + 3] = [left, middle, ImageOps.mirror(left)]

    interior = cells[32]
    ImageDraw.Draw(cells[16]).point([(7, 7), (9, 7)], fill="#ffd08e")
    ImageDraw.Draw(cells[16]).point([(7, 8), (9, 8)], fill="#e69e58")
    trim = tuple(map(int, np.median(np.asarray(interior)[11:15, :, :3], axis=(0, 1)) * .5))
    ImageDraw.Draw(interior).line((0, 15, 15, 15), fill=trim)
    banner = np.asarray(cells[38])
    old_stone = np.asarray(world.blocks(world.BROWN, 8, 4).image)
    cells[38] = Image.fromarray(np.where(np.any(banner != old_stone, axis=2)[..., None], banner, np.asarray(interior)))
    return {"town": [cells]}


def dungeon(theme):
    source = split(f"dun-{theme}", 4, 2)
    floor = swatch(source[0], 9)
    worn = swatch(source[5], 9)
    floor = ImageEnhance.Contrast(floor).enhance(.78)
    floor, worn, cracked = variants(floor, Image.blend(floor, worn, .38), Image.blend(floor, worn, .72), colors=14)
    face = stitch(swatch(source[2], 15), axes=(1,))
    relief = swatch(source[3], 16)
    # Keep the wall faces compatible across the sides, and preserve the base.
    relief = stitch(relief, face, axes=(1,))
    if theme == "crypt":
        ImageDraw.Draw(relief).point([(7, 7), (8, 7), (8, 9)], fill="#b68b87")
        ImageDraw.Draw(relief).point([(7, 8), (9, 8)], fill="#2b1a32")
    elif theme == "sunken":
        ImageDraw.Draw(relief).point([(3, 12), (12, 13)], fill="#c8bd9c")
        ImageDraw.Draw(relief).point([(2, 9), (13, 10)], fill="#ac695f")
    cap = ImageEnhance.Brightness(swatch(source[1], 10)).enhance(.75)
    hazard = swatch(source[4], 12)
    hazard, hazard_b = variants(hazard, Image.fromarray(np.roll(np.asarray(hazard), 2, axis=1)))
    legacy = world.dungeon(theme, *world.DUNGEONS[theme])
    cells = [floor, worn, cracked, stitch(cap), face, relief, hazard, hazard_b]
    cells.extend(sprite(rgb, (16, 16), fit, 14)
                 for rgb, fit in zip(source[6:], ((13, 15), (13, 12))))
    for stair in legacy[10:12]:
        composed = floor.copy()
        patch = np.asarray(stair)
        old_floor = np.asarray(legacy[0])
        mask = Image.fromarray(np.any(patch != old_floor, axis=2).astype(np.uint8) * 255)
        composed.paste(stair, mask=mask)
        cells.append(composed)
    return {f"dun_{theme}": [cells]}


def dungeons():
    return {name: rows for theme in world.DUNGEONS for name, rows in dungeon(theme).items()}


def sites():
    cells = [sprite(rgb, (32, 32), (31, 31), 23) for rgb in split("sites", 4, 4)]
    # Recover the clock hands at native scale.
    ImageDraw.Draw(cells[14]).line([(15, 12), (15, 14), (16, 14)], fill="#433549")
    return {"sites": [cells]}


BUILDERS = {build.__name__: build for build in (chars, battlers, overworld, portraits, town, dungeons, sites)}


def build(section, destination=world.OUT):
    for name, rows in BUILDERS[section]().items():
        cell_w, cell_h = rows[0][0].size
        atlas = Image.new("RGBA", (len(rows[0]) * cell_w, len(rows) * cell_h))
        for y, row in enumerate(rows):
            for x, cell in enumerate(row):
                atlas.paste(cell, (x * cell_w, y * cell_h))
        path = destination / (name + ".png")
        pending = path.with_suffix(".tmp")
        world.indexed(atlas).save(pending, format="PNG", optimize=True)
        pending.replace(path)
        print(f"{path.name}  {path.stat().st_size:,} bytes")


def patch(path, tiles):
    atlas = Image.open(path).convert("RGBA")
    output = Image.new("RGBA", (192, 128), "#262b43")
    for y, row in enumerate(tiles):
        for x, index in enumerate(row):
            if index is not None:
                cell = atlas.crop((index * 16, 0, (index + 1) * 16, 16))
                output.alpha_composite(cell, (x * 16, y * 16))
    return output.resize((768, 512), NEAREST)


def reviews(before, after, destination):
    destination.mkdir(parents=True, exist_ok=True)
    for name, (w, h, columns, rows) in world.LAYOUTS.items():
        new = after / f"{name}.png"
        if not new.exists():
            continue
        old = before / new.name
        if not old.exists():
            continue
        with Image.open(old) as previous, Image.open(new) as current:
            a, b = previous.convert("RGBA"), current.convert("RGBA")
        if name in ("chars", "battlers"):
            slices = [(0, y * h, w * columns, min(y + 6, rows) * h) for y in range(0, rows, 6)]
        elif name in ("portraits", "overworld", "town", "sites"):
            span = {"portraits": 6, "overworld": 13, "town": 14, "sites": 8}[name]
            slices = [(x * w, 0, min(x + span, columns) * w, h) for x in range(0, columns, span)]
        else:
            slices = [(0, 0, b.width, b.height)]
        for i, bounds in enumerate(slices):
            x0, y0, x1, y1 = bounds
            width, height = (x1 - x0) * 4, (y1 - y0) * 4
            if name in ("chars", "battlers"):
                panel = Image.new("RGBA", (2 * width + 12, height + 22), "#25283e")
                positions = ((0, 22), (width + 12, 22))
            else:
                panel = Image.new("RGBA", (width, 2 * height + 44), "#25283e")
                positions = ((0, 22), (0, height + 44))
            for im, (x, y), label in zip((a, b), positions, ("First pass", "Second pass")):
                box = (x0, y0, min(x1, im.width), min(y1, im.height))
                if box[2] > x0 and box[3] > y0:
                    sample = im.crop(box)
                    panel.alpha_composite(sample.resize((sample.width * 4, sample.height * 4), NEAREST), (x, y))
                ImageDraw.Draw(panel).text((x + 3, y - 16), label, fill="#e9d6ae")
            panel.save(destination / f"{name}-{i + 1}.png")

    rng = np.random.default_rng(41)
    map_rows = []
    for y in range(8):
        group = ((3, 21), (2, 22), (8, 25), (18, 23), (19, 24), (9, 10), (11, 12), (9, 10, 20))[y]
        map_rows.append([int(rng.choice(group)) for _ in range(12)])
    replacement = {b: a for a, b in world.TERRAIN_VARIANTS} | {20: 3}
    old_rows = [[replacement.get(i, i) for i in row] for row in map_rows]
    terrain_patches = {
        f"{a:02d}": rng.choice((a, b), size=(8, 12)).tolist()
        for a, b in world.TERRAIN_VARIANTS
    }
    dungeon_rows = [[3] * 12, [3] * 12, [4, 5, 4, 5] * 3]
    dungeon_rows += rng.choice((0, 0, 0, 1, 2), size=(5, 12)).tolist()
    dungeon_rows[3][2], dungeon_rows[3][8], dungeon_rows[6][4], dungeon_rows[7][8] = 10, 11, 6, 7
    for folder, label, patch_rows in ((before, "old", old_rows), (after, "new", map_rows)):
        if (folder / "overworld.png").exists():
            path = folder / "overworld.png"
            patch(path, patch_rows).save(destination / f"overworld-patch-{label}.png")
            for terrain, rows in terrain_patches.items():
                if label == "old":
                    rows = [[replacement.get(i, i) for i in row] for row in rows]
                patch(path, rows).save(destination / f"overworld-{terrain}-{label}.png")
        if (folder / "town.png").exists():
            town_rows = [[0, 0, 3, 0, 4, 0, 0, 2, 0, 0, 3, 0],
                         [0, 9, 10, 10, 11, 0, 0, 12, 13, 13, 14, 0],
                         [0, 15, 16, 17, 15, 0, 0, 15, 17, 16, 15, 0],
                         [0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 4, 0],
                         [0, 0, 1, 25, 1, 1, 1, 1, 1, 1, 0, 0],
                         [0, 3, 0, 0, 32, 32, 32, 32, 0, 0, 3, 0],
                         [0, 0, 4, 0, 30, 30, 31, 30, 0, 4, 0, 0],
                         [0, 0, 0, 0, 30, 30, 31, 30, 0, 0, 0, 0]]
            patch(folder / "town.png", town_rows).save(destination / f"town-patch-{label}.png")
        for theme in world.DUNGEONS:
            path = folder / f"dun_{theme}.png"
            if not path.exists():
                continue
            patch(path, dungeon_rows).save(destination / f"dun-{theme}-patch-{label}.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sections", nargs="*", choices=[*BUILDERS, "review"])
    parser.add_argument("--output", type=Path, default=world.OUT)
    parser.add_argument("--before", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for section in args.sections or BUILDERS:
        if section == "review":
            if args.before is None:
                parser.error("review requires --before")
            reviews(args.before, args.output, Path(gettempdir()) / "hourbound-world2-review")
        else:
            build(section, args.output)


if __name__ == "__main__":
    main()
