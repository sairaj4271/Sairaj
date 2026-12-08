# Our Story photographs (four slots)

Slots are configured in `src/data/weddingData.ts` → `ourStory.photos` (file name + caption).

| Slot | File base     | Caption                        | Source photo        |
|------|---------------|--------------------------------|---------------------|
| 1    | `our-story-1` | The Beginning of Forever       | IMG_1326            |
| 2    | `our-story-2` | Beautiful Moments              | IMG_1291            |
| 3    | `our-story-3` | Together Is Our Favourite Place| IMG_1299            |
| 4    | `our-story-4` | Our Journey of Love            | IMG_1298            |

## Replacing a photo

```
python -I scripts/prepare-story-photos.py <path-to-original> src/assets/images/story our-story-N
```

This writes `our-story-N-<640|960|1400|2000>.webp` (quality 90, never upscaled, EXIF rotation
applied) and `our-story-N.json` with the original dimensions. Originals are not copied into the
project. An empty slot shows an ivory "Photo N" placeholder in development and is skipped on the
live site.
