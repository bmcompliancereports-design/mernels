import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { reelAsset, reelFrames } from "../assets/images";

export interface FrameHandle {
  /** 0 = closed box, 1 = open box. */
  seek: (p: number) => void;
}

/**
 * The red box opening, drawn frame by frame to a canvas (same behaviour in every browser).
 * At rest the larger closed and open stills are shown. If a frame has not arrived, or cannot be
 * decoded, the two stills crossfade instead, so the cake always appears.
 */
const FrameReel = forwardRef<FrameHandle, { className?: string }>(function FrameReel({ className = "" }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const closed = useRef<HTMLImageElement>(null);
  const open = useRef<HTMLImageElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const progress = useRef(0);

  function paint() {
    const c = canvas.current;
    if (!c || !closed.current || !open.current) return;
    const p = progress.current;
    const show = (canvasOn: number, closedOn: number, openOn: number) => {
      c.style.opacity = String(canvasOn);
      closed.current!.style.opacity = String(closedOn);
      open.current!.style.opacity = String(openOn);
    };
    if (p <= 0.002) return show(0, 1, 0);
    if (p >= 0.998) return show(0, 0, 1);
    const img = frames.current[Math.round(p * (reelFrames.length - 1))];
    const g = c.getContext("2d");
    if (img && img.complete && img.naturalWidth && g) {
      g.clearRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      return show(1, 0, 0);
    }
    const mix = p * p * (3 - 2 * p);
    show(0, 1 - mix, mix);
  }

  useImperativeHandle(ref, () => ({ seek(p: number) { progress.current = Math.max(0, Math.min(1, p)); paint(); } }), []);

  // The closed box loads first; the frames follow once the browser is free.
  useEffect(() => {
    const load = () => {
      frames.current = reelFrames.map((src) => {
        const i = new Image();
        i.decoding = "async";
        i.onload = paint;
        i.src = src;
        return i;
      });
    };
    const t = window.setTimeout(load, 120);
    return () => { window.clearTimeout(t); frames.current.forEach((i) => { i.onload = null; }); frames.current = []; };
  }, []);

  const still = "absolute inset-0 h-full w-full object-contain";
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${reelAsset.width} / ${reelAsset.height}` }} role="img" aria-label={reelAsset.alt}>
      <img ref={closed} src={reelAsset.closed} width={reelAsset.width} height={reelAsset.height} alt="" fetchPriority="high" className={still} />
      <img ref={open} src={reelAsset.open} width={reelAsset.width} height={reelAsset.height} alt="" className={still} style={{ opacity: 0 }} />
      <canvas ref={canvas} width={reelAsset.width} height={reelAsset.height} aria-hidden="true" className="absolute inset-0 h-full w-full" style={{ opacity: 0 }} />
    </div>
  );
});

export default FrameReel;
