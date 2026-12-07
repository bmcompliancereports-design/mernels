import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

export interface ClipHandle {
  /** Show the frame at progress 0..1. */
  seek: (p: number) => void;
  /** True once a frame can actually be shown. */
  isReady: () => boolean;
}

/** Inline data: URIs become Blob URLs so that seeking stays cheap. */
export function useMediaUrl(src: string | undefined) {
  const [url, setUrl] = useState(src && !src.startsWith("data:") ? src : "");
  useEffect(() => {
    if (!src || !src.startsWith("data:")) { setUrl(src ?? ""); return; }
    let made = "";
    let dead = false;
    fetch(src).then((r) => r.blob()).then((b) => {
      if (dead) return;
      made = URL.createObjectURL(b);
      setUrl(made);
    }).catch(() => undefined);
    return () => { dead = true; if (made) URL.revokeObjectURL(made); };
  }, [src]);
  return url;
}

/**
 * A silent clip that follows scroll position. It sits over a still and stays invisible until it can
 * actually show a frame, so a missing or unplayable file leaves the still in place.
 */
const ScrubClip = forwardRef<ClipHandle, { src?: string; className?: string; onReady?: () => void }>(function ScrubClip({ src, className = "", onReady }, ref) {
  const video = useRef<HTMLVideoElement>(null);
  const wanted = useRef(0);
  const url = useMediaUrl(src);
  const [ready, setReady] = useState(false);
  const canShow = useRef(false);

  const apply = () => {
    const v = video.current;
    if (!v || !v.duration || v.seeking) return;
    const t = wanted.current * Math.max(0, v.duration - 0.05);
    if (Math.abs(v.currentTime - t) > 0.03) v.currentTime = t;
  };

  useImperativeHandle(ref, () => ({
    seek(p: number) { wanted.current = Math.max(0, Math.min(1, p)); apply(); },
    isReady: () => canShow.current,
  }), []);

  // iOS does not fetch frames until play() has been called once; muted inline playback is allowed.
  useEffect(() => {
    const v = video.current;
    if (!v || !url) return;
    v.muted = true;
    void v.play().then(() => { v.pause(); apply(); }).catch(() => undefined);
  }, [url]);

  if (!src) return null;
  return (
    <video
      ref={video}
      src={url || undefined}
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      onLoadedData={() => { canShow.current = true; setReady(true); apply(); onReady?.(); }}
      onSeeked={apply}
      onError={() => { canShow.current = false; setReady(false); onReady?.(); }}
      className={`pointer-events-none ${className}`}
      style={{ opacity: ready ? 1 : 0 }}
    />
  );
});

export default ScrubClip;
