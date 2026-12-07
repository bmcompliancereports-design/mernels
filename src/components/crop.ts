import type { CSSProperties } from "react";

/**
 * Close-up of part of a photograph inside a 4:5 window. (x, y) is the point to centre, as a share of
 * the picture; the picture itself is only enlarged, never recoloured or stretched.
 */
export const cropStyle = (x: number, y: number, zoom: number, width: number, height: number): CSSProperties => ({
  position: "absolute",
  width: `${zoom * 100}%`,
  maxWidth: "none",
  height: "auto",
  left: `${50 - x * zoom * 100}%`,
  top: `${50 - y * zoom * (height / width) * 80}%`,
});
