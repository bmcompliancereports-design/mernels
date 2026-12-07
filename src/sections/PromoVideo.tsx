import { useRef, useState } from "react";
import { clips } from "../assets/clips";
import { photos } from "../assets/images";
import { useMediaUrl } from "../components/ScrubClip";

/**
 * Reserved slot for the promotional video (src/assets/clips/promo.mp4). The frame has a fixed shape,
 * so nothing moves when the video arrives. Until then it holds the heart-cake still.
 */
export default function PromoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const url = useMediaUrl(clips.promo);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const still = photos.hiMacro;
  const has = Boolean(clips.promo) && !failed;

  return (
    <section id="film" aria-label="Mer-Nel's video" className="on-dark bg-choc text-cream">
      <div className="relative aspect-[4/5] w-full overflow-hidden md:aspect-video">
        {has ? (
          <>
            <video
              ref={video}
              src={url || undefined}
              poster={clips.promoPoster ?? still.src}
              muted
              playsInline
              preload="none"
              controls={started}
              onPlay={() => setStarted(true)}
              onError={() => { if (url) setFailed(true); }}
              className="absolute inset-0 h-full w-full object-contain"
            />
            {!started && (
              <button type="button" className="btn btn-cream absolute bottom-6 left-[var(--gutter)]" onClick={() => void video.current?.play().catch(() => setStarted(true))}>
                <span aria-hidden="true">▶</span> Play video
              </button>
            )}
          </>
        ) : (
          <>
            <img src={still.src} alt={still.alt} width={still.width} height={still.height} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 46%" }} />
            <p className="mono absolute bottom-0 left-0 bg-choc px-[var(--gutter)] py-3 text-cream">Coming</p>
          </>
        )}
      </div>
    </section>
  );
}
