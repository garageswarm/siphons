# From a picture to flat shapes: light and shade become a few tones, every tone becomes outlines.
import re
import numpy as np
import vtracer
from fontTools.misc.transform import Transform
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from PIL import Image, ImageFilter

GROUND = (10, 12, 26)                       # what shines through half transparent places
SOLID = 110                                 # from this alpha on something counts as there
TONES = 20                                  # colors per creature
TRACE = dict(clustering='color-cluster', hierarchical='stacked', mode='spline', color_precision=8, layer_difference=2, filter_speckle=7, corner_threshold=60, splice_threshold=50, length_threshold=6.0, path_precision=1, simplify=1.0)

def lab(rgb):
    c = rgb.astype(np.float64) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)

def tones(picture, count=TONES):
    """The picture in a few colors. A color that is rare but far from the others, like the white of a fang, gets a tone of its own."""
    flat = Image.new('RGB', picture.size, GROUND); flat.paste(picture, (0, 0), picture); solid = np.asarray(picture.getchannel('A')) > SOLID
    pixels = np.asarray(flat)[solid]; key = (pixels >> 3).astype(np.int64) @ np.array([1024, 32, 1]); _, where, amount = np.unique(key, return_inverse=True, return_counts=True)
    mean = np.stack([np.bincount(where, pixels[:, c]) / amount for c in range(3)], 1); points, weight = lab(mean), np.sqrt(amount)
    centers = points[[amount.argmax()]]; near = ((points - centers[0]) ** 2).sum(1)
    while len(centers) < min(count, len(points)):
        centers = np.vstack([centers, points[(near * weight).argmax()]]); near = np.minimum(near, ((points - centers[-1]) ** 2).sum(1))
    for _ in range(12):
        own = ((points[:, None] - centers[None]) ** 2).sum(2).argmin(1)
        centers = np.stack([np.average(points[own == k], 0, weight[own == k]) if (own == k).any() else centers[k] for k in range(len(centers))])
    colors = np.stack([np.average(mean[own == k], 0, amount[own == k]) if (own == k).any() else np.zeros(3) for k in range(len(centers))]).round().astype(np.uint8)
    index = np.full(solid.shape, 255, np.uint8); index[solid] = own[where]
    # Single pixels of the soft edges go with what is around them.
    index = np.asarray(Image.fromarray(index).filter(ImageFilter.ModeFilter(3)).filter(ImageFilter.ModeFilter(3)))
    there = index != 255; out = np.zeros((*index.shape, 4), np.uint8); out[there, :3] = colors[index[there]]; out[there, 3] = 255
    return out

def outlines(pixels, **options):
    """Shapes from the back to the front: [(color, recording)], in pixels."""
    svg = vtracer.convert_pixels(pixels.tobytes(), pixels.shape[1], pixels.shape[0], vtracer.Config(**{**TRACE, **options})); shapes = []
    for tag in re.findall(r'<path [^>]*>', svg):
        d, fill, move = re.search(r' d="([^"]+)"', tag)[1], re.search(r'fill="#(\w{6})"', tag)[1], re.search(r'translate\(([-\d.]+)[ ,]*([-\d.]*)\)', tag)
        at = Transform().translate(float(move[1]), float(move[2] or 0)) if move else Transform(); pen = RecordingPen(); parse_path(d, TransformPen(pen, at)); color = tuple(bytes.fromhex(fill))
        # Neighbors in the stack that have the same color are one shape.
        if shapes and shapes[-1][0] == color: shapes[-1][1].value += pen.value
        else: shapes.append((color, pen))
    return shapes
