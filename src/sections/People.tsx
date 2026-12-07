import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import archiveAward from "../assets/archive/archive-award.jpeg";
import archiveBakery from "../assets/archive/archive-bakery-cakes.jpeg";
import { MaskLines } from "../components/ui";
import { gsap, useMode } from "../lib/motion";

/** Real archive photographs. Nobody in a picture is named, dated or captioned. */
export default function People() {
  const root = useRef<HTMLElement>(null);
  const mode = useMode();

  useLayoutEffect(() => {
    if (mode === "static" || !root.current) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(q(".pp-photo img"), { scale: 1.06 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".pp-photo")[0], start: "top bottom", end: "top 25%", scrub: 0.25 } });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section ref={root} id="people" aria-label="The people" className="pp">
      <figure className="pp-photo">
        <img src={archiveBakery} alt="Three people holding chocolate cakes inside a bakery kitchen" width={1536} height={1152} loading="lazy" decoding="async" />
      </figure>
      <div className="pp-panel on-red">
        <MaskLines lines={["The name joins", "Merle and Nelson."]} className="pp-line" />
        <Link to="/our-story" className="btn btn-cream">Read the full story</Link>
      </div>
      <figure className="pp-award">
        <img src={archiveAward} alt="A person holding an award at an event" width={550} height={367} loading="lazy" decoding="async" />
      </figure>
    </section>
  );
}
