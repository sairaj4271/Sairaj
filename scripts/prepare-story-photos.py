"""Prepare Our Story photos: usage:
    python -I scripts/prepare-story-photos.py <photo> src/assets/images/story our-story-1

- Applies EXIF orientation (phone photos), keeps colours, never upscales.
- Writes <base>-<w>.webp at 640/960/1400/2000 px wide (never wider than the original;
  quality 90) and <base>.json with the original upright {width,height}. The original file
  itself is left untouched.
"""
import json
import os
import sys

from PIL import Image, ImageOps

src, out_dir, base = sys.argv[1], sys.argv[2], sys.argv[3]
im = ImageOps.exif_transpose(Image.open(src))
icc = im.info.get('icc_profile')
im = im.convert('RGB')
w, h = im.size
os.makedirs(out_dir, exist_ok=True)

targets = [t for t in (640, 960, 1400, 2000) if t <= im.width] or [im.width]
for tw in targets:
    th = round(h * tw / w)
    v = im if tw == w else im.resize((tw, th), Image.LANCZOS)
    kwargs = {'quality': 90, 'method': 6}
    if icc:
        kwargs['icc_profile'] = icc
    v.save(os.path.join(out_dir, f'{base}-{tw}.webp'), 'WEBP', **kwargs)
    print(f'{base}-{tw}.webp', v.size)

with open(os.path.join(out_dir, f'{base}.json'), 'w') as f:
    json.dump({'width': w, 'height': h}, f)
print(f'{base}.json', {'width': w, 'height': h})
