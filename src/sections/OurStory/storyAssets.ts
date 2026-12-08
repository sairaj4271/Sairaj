import type { StoryPhoto } from '@/types/wedding';

/** Prepared photo variants and their original dimensions (see src/assets/images/story/README.md). */
const variants = import.meta.glob('/src/assets/images/story/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const metas = import.meta.glob('/src/assets/images/story/*.json', { eager: true, import: 'default' }) as Record<
  string,
  { width: number; height: number }
>;

export interface ResolvedStoryPhoto extends StoryPhoto {
  /** 1-based slot number (Photo 1 … Photo 4). */
  slot: number;
  /** null while the slot has no prepared photo yet (development placeholder). */
  src: string | null;
  srcSet: string;
  width: number;
  height: number;
}

/** Placeholder shape for empty slots (portrait 4:5). */
const PLACEHOLDER = { width: 4, height: 5 };

/** Resolve a slot's responsive sources, or a placeholder entry if the photo is not prepared yet. */
export function resolveStoryPhoto(photo: StoryPhoto, index: number): ResolvedStoryPhoto {
  const meta = metas[`/src/assets/images/story/${photo.file}.json`];
  const sizes = Object.entries(variants)
    .map(([path, url]) => {
      const m = path.match(new RegExp(`/${photo.file}-(\\d+)\\.webp$`));
      return m ? { w: Number(m[1]), url } : null;
    })
    .filter((v): v is { w: number; url: string } => v !== null)
    .sort((a, b) => a.w - b.w);

  if (!meta || sizes.length === 0) {
    return { ...photo, slot: index + 1, src: null, srcSet: '', ...PLACEHOLDER };
  }
  return {
    ...photo,
    slot: index + 1,
    src: sizes[Math.min(1, sizes.length - 1)].url,
    srcSet: sizes.map((s) => `${s.url} ${s.w}w`).join(', '),
    width: meta.width,
    height: meta.height,
  };
}
