"""Build the town sheets of Frosthollow, Lumen and Cloudrest from art/raw/towns.

uv run --with pillow --with numpy --with zopfli tools/art_towns.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
from art_monsters import encode_indexed, keyed, sample_grid, trim

TOWNS = ("frosthollow", "lumen", "cloudrest")
TILE = 16
COUNT = 42
INK = (29, 27, 48)
RAMPS = {
    "frosthollow": ("#173a46", "#315761", "#6d9bb4", "#abc7e1", "#f3f1ec", "#8f4261"),
    "lumen": ("#243d38", "#3b5839", "#657838", "#a4a742", "#ba7746", "#a89676"),
    "cloudrest": ("#233f45", "#365847", "#62805a", "#91a366", "#aab589", "#faf0d7"),
}
BOX = Image.Resampling.BOX
NEAREST = Image.Resampling.NEAREST


def panels(name, columns, rows):
    with Image.open(ROOT / "art/raw/towns" / f"{name}.png") as image:
        rgb = np.asarray(image.convert("RGB"))
    visible = keyed(rgb)

    def gutters(count, axis):
        coverage = visible.mean(axis=axis)
        spacing = len(coverage) / count
        edges = [0]
        for index in range(1, count):
            center = spacing * index
            choices = np.arange(round(center - spacing * .10), round(center + spacing * .10))
            cost = coverage[choices] + .06 * abs(choices - center) / spacing
            edges.append(int(choices[cost.argmin()]))
        return edges + [len(coverage)]

    xs, ys = gutters(columns, 0), gutters(rows, 1)
    return [
        rgb[top:bottom, left:right]
        for top, bottom in zip(ys, ys[1:])
        for left, right in zip(xs, xs[1:])
    ]


def material(rgb, size=(TILE, TILE)):
    visible = keyed(rgb)
    rgb, visible = trim(rgb, visible)
    # The solid swatch can have a few chroma pixels left in its corners.
    rgb = np.where(visible[..., None], rgb, np.median(rgb[visible], axis=0)).astype(np.uint8)
    return np.array(Image.fromarray(rgb).resize(size, BOX))


def mix(a, b, weight):
    return np.rint(np.asarray(a) * (1 - weight) + np.asarray(b) * weight).astype(np.uint8)


def joined(tile, axes=(0, 1)):
    tile = tile.copy()
    for axis in axes:
        pixels = tile.swapaxes(0, axis)
        edge = mix(pixels[0], pixels[-1], .5)
        pixels[1] = mix(pixels[1], edge, .24)
        pixels[-2] = mix(pixels[-2], edge, .24)
        pixels[0] = pixels[-1] = edge
    return tile


def calmed(tile, amount, color=None):
    if color is None:
        color = np.median(tile, axis=(0, 1))
    return mix(tile, color, amount)


def layer(rgb, background, fit, bottom=15, *, grid=True):
    rgb, visible = trim(rgb, keyed(rgb))
    width, height = fit
    pixels, alpha = sample_grid(rgb, visible, fit) if grid else (rgb, visible)
    if pixels.shape[:2] != (height, width):
        patch = Image.fromarray(pixels).convert("RGBA")
        patch.putalpha(Image.fromarray(alpha.astype(np.uint8) * 255))
        patch = np.asarray(patch.resize(fit, BOX))
        pixels, alpha = patch[..., :3], patch[..., 3] >= 126
    result = background.copy()
    left = (TILE - width) // 2
    area = result[bottom - height + 1:bottom + 1, left:left + width]
    area[alpha] = pixels[alpha]
    return result


def fitted_prop(rgb, silhouette):
    """Fit the source proportions to the original prop mask, row by row."""
    rgb, visible = trim(rgb, keyed(rgb))
    result = np.zeros((TILE, TILE, 3), dtype=np.uint8)
    rows = np.flatnonzero(silhouette.any(axis=1))
    for y, band in zip(rows, np.array_split(np.arange(len(rgb)), len(rows))):
        active = visible[band]
        cols = np.flatnonzero(active.mean(axis=0) > .40)
        if not cols.size:
            cols = np.flatnonzero(active.any(axis=0))
        if not cols.size:
            raise ValueError("Empty prop row")
        start, end = cols[0], cols[-1] + 1
        line = rgb[band, start:end]
        mask = active[:, start:end]
        patch = Image.fromarray(line).convert("RGBA")
        patch.putalpha(Image.fromarray(mask.astype(np.uint8) * 255))
        xs = np.flatnonzero(silhouette[y])
        fill = np.asarray(patch.resize((xs[-1] - xs[0] + 1, 1), BOX))[0]
        result[y, xs] = np.where(fill[xs - xs[0], 3:] > 128, fill[xs - xs[0], :3], INK)
        result[y, xs[[0, -1]]] = INK
    return result


def art_over_wall(wall, swatch, polygon):
    mask = Image.new("1", (TILE, TILE))
    ImageDraw.Draw(mask).polygon(polygon, fill=1)
    return np.where(np.asarray(mask)[..., None], material(swatch), wall)


def details(tile, town):
    image = Image.fromarray(tile)
    draw = ImageDraw.Draw(image)
    stems = {"frosthollow": "#6a8e99", "lumen": "#65704b", "cloudrest": "#697a4b"}
    flowers = {"frosthollow": "#e8eff2", "lumen": "#ffe6b0", "cloudrest": "#fff2bf"}
    for x, y in ((4, 5), (11, 10), (5, 12)):
        draw.line((x, y, x, y + 2), stems[town])
        draw.point((x - 1, y + 1), stems[town])
        draw.point((x + 1, y + 2), stems[town])
        draw.point((x, y), flowers[town])
        if town == "cloudrest":
            draw.point((x - 1, y), "#e1ca93")
    return np.array(image)


def throne_and_banner(town, stone, wall):
    light, shade, textile = {
        "frosthollow": ("#c3976f", "#6b463f", "#8f4261"),
        "lumen": ("#e7bd77", "#886043", "#387c78"),
        "cloudrest": ("#f7dfa5", "#a1875d", "#597caf"),
    }[town]
    throne = Image.fromarray(stone)
    draw = ImageDraw.Draw(throne)
    draw.polygon([(2, 13), (2, 6), (4, 5), (4, 2), (7, 0), (11, 2),
                  (11, 5), (13, 6), (13, 13), (11, 15), (4, 15)], INK)
    draw.polygon([(4, 10), (5, 3), (7, 2), (10, 3), (11, 10)], light)
    draw.polygon([(5, 9), (6, 4), (9, 4), (10, 9)], textile)
    draw.point((7, 6), light)
    draw.line((3, 7, 3, 12, 12, 12, 12, 7), light)
    draw.polygon([(4, 10), (11, 10), (11, 13), (4, 13)], shade)
    draw.line((4, 10, 11, 10), light)
    banner = Image.fromarray(wall)
    draw = ImageDraw.Draw(banner)
    draw.polygon([(4, 3), (11, 3), (11, 12), (8, 15), (4, 12)], INK)
    draw.polygon([(5, 4), (10, 4), (10, 11), (8, 13), (5, 11)], textile)
    draw.line((3, 3, 12, 3), light)
    draw.polygon([(8, 5), (10, 8), (8, 11), (6, 8)], light)
    draw.point((8, 8), shade)
    return np.array(throne), np.array(banner)


def build_tiles(town, ref, sign_masks, fixes, snow):
    source = panels(town, 5, 5)
    frost = town == "frosthollow"
    lumen = town == "lumen"
    ground_source = source[0] if frost else fixes[1 if lumen else 2]
    ground = material(ground_source)
    if frost:
        ground = calmed(ground, .76)
        path = calmed(material(fixes[0]), .55, (161, 174, 196))
    elif lumen:
        ground = calmed(ground, .49, (211, 176, 131))
        path = calmed(material(source[1]), .47, (209, 186, 150))
    else:
        ground = calmed(ground, .57, (150, 166, 128))
        path = calmed(material(source[1]), .33)
    ground, path = joined(ground), joined(path)
    tree_size = (14, 16) if frost else (14, 14) if lumen else (9, 16)
    tree = layer(source[3], ground, tree_size, grid=False)
    shrub = material(source[4])
    if not frost and not lumen:
        # Keep the outer pixels on the grass ramp around the cloud.
        cloud = shrub[..., 2].astype(int) > shrub[..., 0].astype(int) - 12
        shrub = np.where(cloud[..., None], shrub, ground)
    water = joined(calmed(material(source[2]), .20 if frost else .22))
    second_water = water.copy()
    second_water[2:-2, 2:-2] = np.roll(water[2:-2, 2:-2], 1, axis=1)
    fence = layer(source[11], ground, (16, 12))
    stone = joined(material(source[10] if frost or lumen else fixes[3]), (1,))
    if not frost and not lumen:
        stone[:11] = calmed(stone[:11], .62, (188, 203, 211))
        stone[14:] = calmed(stone[14:], .50, (169, 183, 175))
    wall = joined(material(source[7]), (1,))

    roofs = []
    for entry in (6, 5):
        swatch = source[entry]
        if frost:
            rgb, _ = trim(swatch, keyed(swatch))
            swatch = rgb[:round(len(rgb) * .38)]
        roof = material(swatch)
        if not frost and not lumen:
            roof = calmed(roof, .24, (230, 212, 160) if entry == 6 else (150, 187, 219))
        roof = joined(roof, (1,))
        left, right = roof.copy(), roof.copy()
        left[:, 0] = right[:, -1] = INK
        left[:, 1] = mix(roof[:, 1], (252, 228, 186), .22)
        right[:, -2] = mix(roof[:, -2], INK, .36)
        roofs.extend((left, roof, right))

    window_shape = {
        "frosthollow": [(2, 2), (13, 2), (13, 13), (2, 13)],
        "lumen": [(3, 4), (5, 2), (10, 2), (12, 4), (12, 14), (3, 14)],
        "cloudrest": [(3, 4), (6, 0), (9, 0), (12, 4), (12, 14), (3, 14)],
    }[town]
    window = art_over_wall(wall, source[8], window_shape)
    door = art_over_wall(wall, source[9], [(2, 15), (2, 5), (5, 1), (10, 1), (13, 5), (13, 15)])
    signs = [np.where(mask[..., None], ref[index, ..., :3], wall)
             for index, mask in enumerate(sign_masks, 18)]
    props = [source[12] if frost or lumen else fixes[4], source[13],
             fixes[5] if lumen else source[14], source[15]]
    props = [fitted_prop(swatch, ref[index, ..., 3] == 255)
             for index, swatch in enumerate(props, 25)]

    wood = joined(calmed(material(source[16]), .25))
    flags = joined(calmed(material(source[17]), .20))
    runner = joined(material(source[18]), (0,))
    inside = joined(material(source[19]), (1,))
    counter = layer(source[20], wood, (16, 14), bottom=14)
    shelf = layer(source[21], inside, (15, 16))
    bed = layer(source[22], wood, (12, 16))
    table = layer(source[23], wood, (14, 14), bottom=14)
    throne, banner = throne_and_banner(town, flags, inside)
    grave = fitted_prop(source[24], ref[39, ..., 3] == 255)
    dock = np.rot90(wood).copy()
    dock[[1, 14]] = mix(dock[[1, 14]], INK, .47)

    tiles = [ground, path, details(ground, town), tree, shrub, water, second_water,
             fence, stone, *roofs, wall, window, door, *signs, *props, wood, flags, runner,
             inside, counter, shelf, bed, table, throne, banner, grave, dock,
             ground if frost else snow]
    rgba = np.concatenate((np.asarray(tiles), ref[..., 3:]), axis=3)
    return rgba


def read_reference():
    with Image.open(ROOT / "art/out/world/town.png") as image:
        ref = np.array(image.convert("RGBA")).reshape(TILE, COUNT, TILE, 4).transpose(1, 0, 2, 3)
    from art_world import town_cells

    old_walls = np.asarray(town_cells()[15:25])
    return ref, np.any(old_walls[3:] != old_walls[0], axis=3)


def index_tiles(tiles, sign_masks, town):
    protected = np.zeros(tiles.shape[:3], dtype=bool)
    protected[18:25] = sign_masks
    opaque = tiles[..., 3] == 255
    rgb = tiles[..., :3]
    signs = np.unique(rgb[protected], axis=0)
    ramp = [tuple(bytes.fromhex(color[1:])) for color in RAMPS[town]]
    base = np.unique(np.vstack([signs, INK, *ramp]), axis=0).astype(np.uint8)
    free_mask = opaque & ~protected
    # Train on each material once and give the small tree and props more weight.
    free_mask[[9, 11, 12, 14, 19, 20, 21, 22, 23, 24, 41]] = False
    free = np.vstack((rgb[free_mask], rgb[3][opaque[3]], rgb[25:29][opaque[25:29]]))
    count = 63 - len(base)
    example = Image.fromarray(free[None])
    colors = example.quantize(count, dither=Image.Dither.NONE)
    palette = np.vstack((base, np.asarray(colors.getpalette()[:3 * count]).reshape(-1, 3)))
    values = rgb[opaque].astype(np.int32)
    distances = ((values[:, None] - palette[None]) ** 2).sum(axis=2)
    if town != "frosthollow":
        # field.js treats every color above this threshold as a petal.
        muted = np.zeros(opaque.shape, dtype=bool)
        muted[2] = rgb[2].max(axis=2) <= 170
        distances[np.ix_(muted[opaque], palette.max(axis=1) > 170)] = 1_000_000
    indices = np.zeros(opaque.shape, np.uint8)
    indices[opaque] = distances.argmin(axis=1) + 1
    image = Image.fromarray(np.hstack(indices))
    image.putpalette([0, 0, 0] + palette.ravel().tolist())
    image.info["transparency"] = 0
    return image


def main():
    ref, sign_masks = read_reference()
    fixes = panels("refinements", 3, 2)
    snow = joined(calmed(material(panels("frosthollow", 5, 5)[0]), .76))
    out = ROOT / "art/out/world"
    out.mkdir(exist_ok=True)
    for town in TOWNS:
        tiles = build_tiles(town, ref, sign_masks, fixes, snow)
        png = encode_indexed(index_tiles(tiles, sign_masks, town), 8)
        target = out / f"town_{town}.png"
        target.write_bytes(png)
        with Image.open(target) as image:
            assert image.size == (672, 16) and image.mode == "P"
            assert len(image.getpalette()) // 3 <= 64 and len(png) <= 6500
            atlas = np.array(image.convert("RGBA")).reshape(TILE, COUNT, TILE, 4).transpose(1, 0, 2, 3)
        assert np.array_equal(atlas[..., 3], ref[..., 3])
        assert np.array_equal(atlas[18:25][sign_masks], ref[18:25][sign_masks])
        print(f"{target.name}: {len(png)} bytes")


if __name__ == "__main__":
    main()
