import { useLayoutEffect, useRef } from "react";
import cakes from "../assets/places/three-cakes.jpg"; // the menu photograph with its black bottom edge trimmed
import { cropStyle } from "../components/crop";
import { gsap, useMode } from "../lib/motion";

const W = 1080;
const H = 1071;

function Crop({ side, x, y, alt }: { side: "l" | "r"; x: number; y: number; alt: string }) {
  return (
    <div className={`cel-crop cel-crop-${side}`}>
      {/* outer layer parts on the way out, inner layer slides in on the way in */}
      <div className={`cel-out-${side}`}>
        <figure className={`cel-card cel-in-${side}`}>
          <div className="cel-window">
            <img src={cakes} alt={alt} width={W} height={H} loading="lazy" decoding="async" style={cropStyle(x, y, 2.6, W, H)} />
          </div>
        </figure>
      </div>
    </div>
  );
}

/** One real photograph of three cakes, the words interlocking with it, and close crops from the same picture. */
export default function Celebration() {
  const root = useRef<HTMLElement>(null);
  const mode = useMode();

  useLayoutEffect(() => {
    if (mode === "static" || !root.current) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const on = (start: string, end: string) => ({ trigger: root.current, start, end, scrub: 0.25, invalidateOnRefresh: true });
      gsap.fromTo(q(".cel-title .mask-line > span"), { yPercent: 138 }, { yPercent: 0, ease: "power1.out", stagger: 0.2, scrollTrigger: on("top 85%", "top 45%") });
      gsap.fromTo(q(".cel-main"), { y: 60, rotation: -3 }, { y: 0, rotation: 0, ease: "none", scrollTrigger: on("top 80%", "top 30%") });
      (["l", "r"] as const).forEach((side) => {
        const dir = side === "l" ? -1 : 1;
        gsap.fromTo(q(`.cel-in-${side}`), { x: 60 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, ease: "power1.out", scrollTrigger: on("top 60%", "top 10%") });
        gsap.fromTo(q(`.cel-out-${side}`), { x: 0, opacity: 1 }, { x: () => window.innerWidth * 0.08 * dir, opacity: 0.4, ease: "none", immediateRender: false, scrollTrigger: on("bottom 70%", "bottom 20%") });
      });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section ref={root} id="celebration" aria-label="Celebration" className="cel">
      <h2 className="cel-title" aria-label="For the celebration.">
        <span className="mask-line" aria-hidden="true"><span>For the</span></span>
        <span className="mask-line" aria-hidden="true"><span>celebration.</span></span>
      </h2>
      <div className="cel-cluster">
        <figure className="cel-card cel-main">
          <img src={cakes} alt="Three decorated chocolate cakes, one round and two heart-shaped, on printed Mer-Nel's boards" width={W} height={H} loading="lazy" decoding="async" />
        </figure>
        <Crop side="l" x={0.25} y={0.75} alt="Close-up of yellow, white and purple piped roses" />
        <Crop side="r" x={0.8} y={0.7} alt="Close-up of pink, purple and white piped roses" />
      </div>
    </section>
  );
}
