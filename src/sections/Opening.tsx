import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { clips } from "../assets/clips";
import { photos, reelAsset, wordmark } from "../assets/images";
import storefront from "../assets/places/storefront.jpg"; // the archive photograph with a stray 28 px strip trimmed off the bottom
import ScrubClip, { type ClipHandle } from "../components/ScrubClip";
import { gsap, ScrollTrigger, useMode, type Mode } from "../lib/motion";
import FrameReel, { type FrameHandle } from "./FrameReel";

/* Four scenes, paced only by the visitor's scroll: closed box, heart cake, red box on white, storefront.
   Nothing here runs on a timer, and no colour filter or tint is placed on any photograph. */

const STOREFRONT_ALT = "A woman in a red gown standing outside a Mer-Nel's storefront, beneath its red script sign";

function Title() {
  return (
    <h1 className="op-title" aria-label="Mer-Nel's, home of the famous chocolate cake">
      <span aria-hidden="true">Home of the</span>
      <span aria-hidden="true">Famous</span>
      <span aria-hidden="true">Chocolate</span>
      <span aria-hidden="true">Cake</span>
    </h1>
  );
}

function PlaceLine() {
  return <p className="op-line mono">Mer-Nel's Cake House · Los Baños, Laguna</p>;
}

function CakeCaption() {
  return (
    <div className="op-caption">
      <p className="font-display text-[clamp(1.7rem,3.4vw,3.4rem)] leading-[1] tracking-[-0.025em]">
        The heart-shaped <em>chocolate cake.</em>
      </p>
    </div>
  );
}

function CloseUp() {
  const p = photos.hiMacro;
  return (
    <figure className="op-card" aria-label={p.alt}>
      <img src={p.src} alt="" width={p.width} height={p.height} loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </figure>
  );
}

function Counterpoint({ clip }: { clip?: ReactNode }) {
  const p = photos.hiOpen;
  return (
    <div className="op-b-body">
      <div className="op-b-media">
        <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" className="op-b-img h-full w-full object-contain" />
        {clip}
      </div>
      <div className="op-b-copy">
        <img src={wordmark.src} width={wordmark.width} height={wordmark.height} alt="Mer-Nel's" loading="lazy" className="h-auto w-[8.5rem] md:w-[13rem]" />
        <p className="mono mt-3">Home of the chocolate cakes</p>
      </div>
    </div>
  );
}

function Storefront({ clip }: { clip?: ReactNode }) {
  return (
    <>
      <div className="op-c-media">
        <img src={storefront} alt={STOREFRONT_ALT} width={1366} height={2018} loading="lazy" decoding="async" className="op-c-img" />
        {clip}
      </div>
      <p className="op-c-line">
        <span className="block font-display text-[clamp(2rem,4.4vw,4.6rem)] leading-[0.95] tracking-[-0.035em]">Los Baños, Laguna.</span>
        <span className="mono mt-3 block">Mer-Nel's Cake House</span>
      </p>
    </>
  );
}

/* ───────────────────────── Reduced motion: the same four stages as stills, with plain fades ───────────────────────── */
function StillOpening() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-fade]") ?? []);
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove("op-wait"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("op-wait"); io.observe(el); }
    });
    return () => io.disconnect();
  }, []);
  const box = (src: string, alt: string) => (
    <img src={src} alt={alt} width={reelAsset.width} height={reelAsset.height} className="h-auto w-full" />
  );
  return (
    <section ref={root} id="top" aria-label="The red box and the heart cake" className="op op-still">
      <div className="op-stage on-red" data-fade>
        <Title />
        <div className="op-box">{box(reelAsset.closed, "Closed Mer-Nel's red cake box")}</div>
        <PlaceLine />
      </div>
      <div className="op-stage op-stage-cake on-red" data-fade>
        <div className="op-box">{box(reelAsset.open, reelAsset.alt)}</div>
        <CakeCaption />
      </div>
      <div className="op-b" data-fade><Counterpoint /></div>
      <div className="op-c" data-fade><div className="op-c-stick"><Storefront /></div></div>
    </section>
  );
}

/* ───────────────────────── Scroll-linked ───────────────────────── */
function ScrollOpening({ mode }: { mode: Exclude<Mode, "static"> }) {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<FrameHandle>(null);
  const c1 = useRef<ClipHandle>(null);
  const c2 = useRef<ClipHandle>(null);
  const c3 = useRef<ClipHandle>(null);
  const c4 = useRef<ClipHandle>(null);
  const opened = useRef(0); // progress through scenes 1 and 2
  const wide = mode === "desktop";

  /* Footage replaces the cut-out box only while it can really be shown; otherwise the box stays. */
  const cover = () => {
    const box = root.current?.querySelector<HTMLElement>(".op-box");
    const clip = opened.current < 0.22 ? c1.current : c2.current;
    if (box) box.style.visibility = clip?.isReady() ? "hidden" : "";
  };

  useLayoutEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const scrub = 0.25; // just enough smoothing; the picture rests when the scroll rests

      /* Scene 1 to 2: push on the closed box, then it opens onto the cake. Cake is in view well inside one screen of scroll. */
      const state = { open: 0, a: 0, b: 0 };
      const a = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: q(".op-a")[0], start: "top top", end: "bottom bottom", scrub, invalidateOnRefresh: true },
        onUpdate: () => { opened.current = a.progress(); cover(); reel.current?.seek(state.open); c1.current?.seek(state.a); c2.current?.seek(state.b); },
      });
      gsap.set(q(".op-box"), { transformOrigin: "50% 85%" });
      gsap.set(q(".op-card"), { opacity: 0, y: 70 });
      gsap.set(q(".op-caption"), { opacity: 0, y: 24 });
      a.fromTo(q(".op-box"), { scale: 1.16, x: 0 }, { scale: 1.22, duration: 0.14 }, 0);
      a.to(state, { a: 1, duration: 0.2 }, 0);
      a.to(state, { open: 1, duration: 0.38 }, 0.12);
      a.to(q(".op-box"), { scale: 1, x: () => (wide ? -(window.innerWidth * 0.14) : 0), duration: 0.38, ease: "power1.inOut" }, 0.14);
      a.to(q(".op-title"), { yPercent: -22, opacity: 0, duration: 0.24, ease: "power1.in" }, 0.2);
      a.to(q(".op-line"), { opacity: 0, duration: 0.1 }, 0.2);
      if (clips.closedBox) a.to(q(".op-clip-1"), { autoAlpha: 0, duration: 0.08 }, 0.18);
      if (clips.heartCake) {
        a.fromTo(q(".op-clip-2"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.18);
        a.to(state, { b: 1, duration: 0.7 }, 0.2);
      }
      /* Scene 2: the cake comes gently forward and a close-up card lifts beside it. */
      a.to(q(".op-box"), { scale: 1.05, duration: 0.45 }, 0.55);
      a.to(q(".op-card"), { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, 0.56);
      a.to(q(".op-caption"), { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.6);
      /* on short phones, lift the box just clear of the caption */
      if (!wide) {
        const lift = () => {
          const box = q(".op-box")[0] as HTMLElement;
          const cap = q(".op-caption")[0] as HTMLElement;
          return -Math.max(0, box.offsetTop + box.offsetHeight - (cap.offsetTop - 8));
        };
        a.to(q(".op-box"), { y: lift, duration: 0.2, ease: "power1.inOut" }, 0.45);
      }
      a.to({}, { duration: 0.01 }, 0.99);

      /* Scene 3: the box edge becomes a red field that folds away to white. Deliberately brief. */
      const b = q(".op-b")[0];
      gsap.fromTo(q(".op-fold"), { scaleY: 1 }, { scaleY: 0.06, ease: "none", scrollTrigger: { trigger: b, start: "top bottom", end: "top 10%", scrub } });
      gsap.fromTo(q(".op-b-img"), { scale: 0.94, y: 30 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: b, start: "top 80%", end: "top 10%", scrub } });
      const s3 = { t: 0 };
      gsap.to(s3, { t: 1, ease: "none", onUpdate: () => c3.current?.seek(s3.t), scrollTrigger: { trigger: b, start: "top 70%", end: "bottom 40%", scrub } });

      /* Scene 4: the storefront is uncovered from the red field, then pans slowly. */
      const c = q(".op-c")[0];
      gsap.fromTo(q(".op-c-media"), { clipPath: "inset(24% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 20%", scrub } });
      if (wide) {
        gsap.fromTo(q(".op-c-img"), { objectPosition: "50% 6%" }, { objectPosition: "50% 78%", ease: "none", scrollTrigger: { trigger: c, start: "top 30%", end: "bottom bottom", scrub } });
      } else {
        gsap.fromTo(q(".op-c-img"), { scale: 1.07, yPercent: -2.5 }, { scale: 1.07, yPercent: 2.5, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub } });
      }
      const s4 = { t: 0 };
      gsap.to(s4, { t: 1, ease: "none", onUpdate: () => c4.current?.seek(s4.t), scrollTrigger: { trigger: c, start: "top 60%", end: "bottom bottom", scrub } });
    }, root);
    return () => ctx.revert();
  }, [wide]);

  return (
    <section ref={root} id="top" aria-label="The red box and the heart cake" className={`op ${clips.closedBox || clips.heartCake ? "op-has-clip" : ""}`}>
      <div className="op-a">
        <div className="op-sticky on-red">
          <div className="op-stage">
            <ScrubClip ref={c1} src={clips.closedBox} onReady={cover} className="op-clip op-clip-1" />
            <ScrubClip ref={c2} src={clips.heartCake} onReady={cover} className="op-clip op-clip-2" />
            <Title />
            <div className="op-box"><FrameReel ref={reel} className="w-full" /></div>
            <PlaceLine />
            <CloseUp />
            <CakeCaption />
          </div>
        </div>
      </div>
      <div className="op-b">
        <div className="op-fold" aria-hidden="true" />
        <Counterpoint clip={<ScrubClip ref={c3} src={clips.redBox} className="op-fill" />} />
      </div>
      <div className="op-c">
        <div className="op-c-stick">
          <Storefront clip={<ScrubClip ref={c4} src={clips.storefront} className="op-fill" />} />
        </div>
      </div>
    </section>
  );
}

export default function Opening() {
  const mode = useMode();
  if (mode === "static") return <StillOpening />;
  return <ScrollOpening key={mode} mode={mode} />;
}
