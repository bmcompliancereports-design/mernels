// Optional footage. See src/assets/clips/README.md for the file names. Missing files simply leave the still in place.
const videos = import.meta.glob("./clips/*.{mp4,webm,mov}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const images = import.meta.glob("./clips/*.{jpg,jpeg,png,webp}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

const find = (set: Record<string, string>, name: string): string | undefined =>
  Object.entries(set).find(([path]) => path.split("/").pop()!.startsWith(`${name}.`))?.[1];

/**
 * How the closed-box clip hands over to the heart-cake clip. Use "crossfade" only after checking that
 * the box sits in the same place in both (see clips/README.md). "wipe" never pretends the box opened.
 */
export const closedToCake = "wipe" as "wipe" | "crossfade";

export const clips = {
  closedBox: find(videos, "scene-1-closed-box"),
  heartCake: find(videos, "scene-2-heart-cake"),
  redBox: find(videos, "scene-3-red-box"),
  storefront: find(videos, "scene-4-storefront"),
  promo: find(videos, "promo"),
  promoPoster: find(images, "promo-poster"),
};
