import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { ensureMotionPlugins, scheduleScrollRefresh } from '../lib/motion';

/**
 * THE GOLDEN STORY — one pinned stage, six chapters, scrubbed by scroll.
 *
 * The viewport holds still while the reader scrolls; each chapter wipes in,
 * the giant year counts forward (1971 → 1977 → 1980 → 1996), the stage
 * colour shifts with the era, then the counter becomes "3 → 500+ cakes a day"
 * before the founders meet in a closing diptych. Works the same on phones
 * (stacked layout) and desktops (split layout).
 */

type Palette = { bg: string; fg: string; muted: string; accent: string; rule: string };

const PAPER: Palette = { bg: '#FAF7F2', fg: '#1E1310', muted: '#5C4D48', accent: '#C4161C', rule: 'rgba(30,19,16,0.16)' };
const WARM: Palette = { bg: '#F2EBE0', fg: '#1E1310', muted: '#5C4D48', accent: '#8E0E13', rule: 'rgba(30,19,16,0.16)' };
const RED: Palette = { bg: '#C4161C', fg: '#FFFFFF', muted: 'rgba(255,255,255,0.92)', accent: '#FDEFD9', rule: 'rgba(255,255,255,0.35)' };
const INK: Palette = { bg: '#1E1310', fg: '#FAF7F2', muted: '#CFCFC9', accent: '#F76E73', rule: 'rgba(250,247,242,0.22)' };
const DEEP: Palette = { bg: '#8E0E13', fg: '#FFFFFF', muted: 'rgba(255,255,255,0.92)', accent: '#FDEFD9', rule: 'rgba(255,255,255,0.32)' };

interface Scene {
  id: string;
  kicker: string;
  counter: { from?: number; to: number; suffix?: string; caption: string };
  headline: string;
  body: string;
  bodyShort: string;
  image: string;
  imageAlt: string;
  palette: Palette;
  plate: 'photo' | 'heart' | 'diptych';
}

const SCENES: Scene[] = [
  {
    id: 'gs-1971',
    kicker: 'Part 01 · UPLB Student Union Cafeteria',
    counter: { to: 1971, caption: 'The year it began' },
    headline: 'She was twenty, and her family needed her.',
    body: 'After her father’s unexpected passing, Merle Mendoza stepped up for her mother and four younger siblings. At the UPLB Student Union Cafeteria she learned to bake, decorate and deliver — and met Nelson Balicao, a baker and occasional driver.',
    bodyShort: 'After her father’s passing, Merle Mendoza stepped up for her family. At the UPLB cafeteria she learned to bake — and met Nelson Balicao.',
    image: '/assets/founders/founders-era1-kitchen.jpg',
    imageAlt: 'Merle Mendoza Balicao glazing chocolate cakes while Nelson Balicao ties a cake box with twine in a rustic kitchen',
    palette: PAPER,
    plate: 'photo',
  },
  {
    id: 'gs-1977',
    kicker: 'Part 02 · A home oven in Los Baños',
    counter: { to: 1977, caption: 'Married, three children' },
    headline: 'Three cakes a day. That was the whole prayer.',
    body: 'While Nelson baked full-time at the IRRI cafeteria, Merle baked at home with a modest oven, a hand mixer and pans bought with her father’s mourning benefits — praying for just three orders a day so she could stay close to her children.',
    bodyShort: 'Nelson baked at IRRI. Merle baked at home with one oven and a hand mixer, praying for three orders a day.',
    image: '/assets/founders/founders-era2-three-cakes.jpg',
    imageAlt: 'Merle Balicao piping a heart cake while Nelson Balicao sets another into a red box',
    palette: WARM,
    plate: 'photo',
  },
  {
    id: 'gs-1980',
    kicker: 'Part 03 · Valentine’s Day',
    counter: { to: 1980, caption: 'The heart is born' },
    headline: 'Then IRRI asked for hearts.',
    body: 'On Valentine’s Day 1980, the Association of Secretaries at IRRI ordered heart-shaped cakes. Word spread across UPLB and Los Baños, and the heart became the Mer-Nel’s signature.',
    bodyShort: 'Valentine’s 1980: IRRI’s secretaries ordered heart-shaped cakes. Word spread — and the heart became the signature.',
    image: '/assets/founders/founders-era3-valentines-heart.jpg',
    imageAlt: 'Merle Balicao piping a heart cake while Nelson Balicao lifts a glazed heart cake into a red box',
    palette: RED,
    plate: 'photo',
  },
  {
    id: 'gs-1996',
    kicker: 'Part 04 · Lopez Avenue',
    counter: { to: 1996, caption: 'The doors open' },
    headline: 'A name made of two names.',
    body: 'Merle and Nelson became Mer-Nel’s. In January 1996 the Cake House opened on Lopez Avenue, and a family kitchen became a hometown landmark — known on sight by its rigid red box.',
    bodyShort: 'Merle + Nelson = Mer-Nel’s. In January 1996 the Cake House opened on Lopez Avenue.',
    image: '/assets/founders/founders-era4-lopez-avenue.jpg',
    imageAlt: 'Nelson Balicao opening the shop door at night while Merle Balicao smiles behind the glass counter',
    palette: INK,
    plate: 'photo',
  },
  {
    id: 'gs-500',
    kicker: 'Part 05 · Across Laguna',
    counter: { from: 3, to: 500, suffix: '+', caption: 'Cakes baked every day' },
    headline: 'From three a day to five hundred.',
    body: 'The prayer for three orders became more than 500 cakes daily, branches across Laguna, Mer-Nel’s Place in Brgy. Maahas, and work for over 100 people — many of them locals who could not finish school.',
    bodyShort: 'Three orders became 500+ cakes daily, branches across Laguna, and work for over 100 people.',
    image: '/assets/founders/founders-era5-growth-bakery.jpg',
    imageAlt: 'Merle and Nelson Balicao boxing a heart cake on a busy production floor',
    palette: PAPER,
    plate: 'photo',
  },
  {
    id: 'gs-legacy',
    kicker: 'Part 06 · The living legacy',
    counter: { to: 2026, caption: 'Thirty years on Lopez Avenue' },
    headline: 'Their names are on every box.',
    body: 'Three decades later, every glossy chocolate cake carried home beneath Mount Makiling still carries theirs.',
    bodyShort: 'Three decades later, every cake carried home beneath Makiling still carries their names.',
    image: '/assets/aistudio/IMG_6613_3b1ddfd9.JPG',
    imageAlt: 'Portraits of founders Merle Mendoza Balicao and Nelson Balicao',
    palette: DEEP,
    plate: 'diptych',
  },
];

const NELSON_PORTRAIT = '/assets/aistudio/IMG_6614_84c74929.JPG';

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span data-word className="inline-block will-change-transform">
            {w}
            {' '}
          </span>
        </span>
      ))}
    </>
  );
}

function applyPalette(el: HTMLElement, p: Palette) {
  el.style.setProperty('--gs-bg', p.bg);
  el.style.setProperty('--gs-fg', p.fg);
  el.style.setProperty('--gs-muted', p.muted);
  el.style.setProperty('--gs-accent', p.accent);
  el.style.setProperty('--gs-rule', p.rule);
}

export function GoldenStorySection({ onOpenFoundersStory }: { onOpenFoundersStory: () => void }) {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const numberRef = useRef<HTMLSpanElement | null>(null);
  const captionRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      ensureMotionPlugins();
      const stage = stageRef.current;
      const root = rootRef.current;
      const numEl = numberRef.current;
      const capEl = captionRef.current;
      if (!stage || !root || !numEl || !capEl) return;

      const q = gsap.utils.selector(stage);
      const scenes = q('[data-scene]') as HTMLElement[];
      const ticks = q('[data-tick]') as HTMLElement[];
      applyPalette(stage, SCENES[0].palette);

      // Deterministic counter: derived from timeline time, so fast scrolls or
      // jumps in either direction always show the right year.
      const ease = gsap.parseEase('power3.out');
      let lastText = '';
      let lastCaption = '';
      const renderCounter = (time: number) => {
        const idx = Math.max(0, Math.min(SCENES.length - 1, Math.floor(time)));
        const local = time - idx;
        const sc = SCENES[idx];
        let text: string;
        if (sc.counter.from !== undefined) {
          const k = ease(Math.max(0, Math.min(1, (local - 0.06) / 0.55)));
          const v = Math.round(sc.counter.from + (sc.counter.to - sc.counter.from) * k);
          text = `${v}${k >= 1 ? sc.counter.suffix ?? '' : ''}`;
        } else {
          const prev = idx === 0 ? sc.counter.to : SCENES[idx - 1].counter.from !== undefined ? 1996 : SCENES[idx - 1].counter.to;
          const k = ease(Math.max(0, Math.min(1, local / 0.3)));
          text = String(Math.round(prev + (sc.counter.to - prev) * k));
        }
        if (text !== lastText) {
          numEl.textContent = text;
          lastText = text;
        }
        if (sc.counter.caption !== lastCaption) {
          capEl.textContent = sc.counter.caption;
          lastCaption = sc.counter.caption;
        }
      };

      gsap.set(scenes, { autoAlpha: 0 });

      // Reduce Motion: keep the same chapters, but swap slides, wipes and
      // zooms for plain fades.
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const wordsFrom = reduced ? { autoAlpha: 0 } : { yPercent: 115 };
      const wordsIn = reduced ? { autoAlpha: 1 } : { yPercent: 0 };
      const wordsOut = reduced ? { autoAlpha: 0 } : { yPercent: -115 };
      const dy = reduced ? 0 : 26;
      const dyOut = reduced ? 0 : -18;
      const clipOpen = 'inset(0% 0% 0% 0%)';

      const SEG = 1; // timeline units per chapter
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => renderCounter(tl.time()),
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * SCENES.length * 1.05)}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleY(${self.progress})`;
            }
            const idx = Math.min(SCENES.length - 1, Math.floor(self.progress * SCENES.length * 0.999));
            ticks.forEach((t, i) => t.toggleAttribute('data-active', i === idx));
          },
        },
      });

      SCENES.forEach((scene, i) => {
        const el = scenes[i];
        const at = i * SEG;
        const words = el.querySelectorAll('[data-word]');
        const plate = el.querySelector('[data-plate]');
        const img = el.querySelectorAll('[data-img]');
        const body = el.querySelectorAll('[data-fade]');
        const left = el.querySelector('[data-left]');
        const right = el.querySelector('[data-right]');

        // ---- enter ----
        // Chapter 01 builds in while the stage scrolls into view (below), so the
        // reader never meets an empty stage before the pin starts.
        const isFirst = i === 0;
        tl.set(el, { autoAlpha: 1 }, at);

        // stage colour morph
        // Explicit from-values: GSAP must never read the start colour itself.
        // A read taken while the pin is being set up came back transparent,
        // which left the stage blank (photo only, no year) on entry.
        const p = scene.palette;
        const prev = i === 0 ? p : SCENES[i - 1].palette;
        const vars = (c: Palette) => ({
          '--gs-bg': c.bg,
          '--gs-fg': c.fg,
          '--gs-muted': c.muted,
          '--gs-accent': c.accent,
          '--gs-rule': c.rule,
        });
        tl.fromTo(
          stage,
          vars(prev) as gsap.TweenVars,
          { ...vars(p), duration: 0.28, ease: 'power2.inOut', immediateRender: i === 0 } as gsap.TweenVars,
          at,
        );

        if (isFirst) {
          gsap.set(el, { autoAlpha: 1 });
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: stage, start: 'top 85%', end: 'top 10%', scrub: 0.6 },
            })
            .fromTo(plate, { clipPath: reduced ? clipOpen : 'inset(30% 14% 30% 14%)', autoAlpha: reduced ? 0 : 1 }, { clipPath: clipOpen, autoAlpha: 1, ease: 'power3.out' }, 0)
            .fromTo(words, wordsFrom, { ...wordsIn, stagger: 0.04, ease: 'power3.out' }, 0.15)
            .fromTo(body, { autoAlpha: 0, y: dy }, { autoAlpha: 1, y: 0, stagger: 0.06, ease: 'power2.out' }, 0.35);
        } else {
          tl.fromTo(words, wordsFrom, { ...wordsIn, duration: 0.26, stagger: 0.022, ease: 'power3.out' }, at + 0.06);
          tl.fromTo(body, { autoAlpha: 0, y: dy }, { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.05, ease: 'power2.out' }, at + 0.12);
        }

        if (scene.plate === 'photo' && plate) {
          if (!isFirst) {
            tl.fromTo(
              plate,
              { clipPath: reduced ? clipOpen : 'inset(16% 9% 16% 9%)', autoAlpha: reduced ? 0 : 1 },
              { clipPath: clipOpen, autoAlpha: 1, duration: 0.24, ease: 'power3.out' },
              at,
            );
          }
          if (!reduced) tl.fromTo(img, { scale: isFirst ? 1.12 : 1.18 }, { scale: 1.04, duration: SEG, ease: 'none' }, at);
        } else if (scene.plate === 'heart' && plate) {
          tl.fromTo(
            plate,
            reduced ? { scale: 1, rotate: 0, autoAlpha: 0 } : { scale: 0.35, rotate: -22, autoAlpha: 0 },
            { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.42, ease: 'back.out(1.4)' },
            at + 0.02,
          );
          if (!reduced) tl.to(plate, { rotate: 6, duration: 0.55, ease: 'none' }, at + 0.44);
        } else if (scene.plate === 'diptych' && left && right) {
          tl.fromTo(left, { xPercent: reduced ? 0 : -24, rotate: reduced ? -2 : -4, autoAlpha: 0 }, { xPercent: 0, rotate: -2, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, at + 0.02);
          tl.fromTo(right, { xPercent: reduced ? 0 : 24, rotate: reduced ? 2 : 4, autoAlpha: 0 }, { xPercent: 0, rotate: 2, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, at + 0.02);
        }

        // ---- exit (not for the final chapter) ----
        if (i < SCENES.length - 1) {
          // Short exit that ends right as the next chapter arrives, so the
          // stage is never left empty between chapters.
          const out = at + 0.88;
          tl.to(words, { ...wordsOut, duration: 0.1, stagger: 0.006, ease: 'power2.in' }, out);
          tl.to(body, { autoAlpha: 0, y: dyOut, duration: 0.1 }, out);
          if (plate) {
            if (scene.plate === 'photo') {
              tl.to(plate, { autoAlpha: 0, duration: 0.1, ease: 'power1.in' }, out + 0.02);
            } else {
              tl.to(plate, { scale: reduced ? 1 : 0.85, autoAlpha: 0, duration: 0.1, ease: 'power2.in' }, out + 0.02);
            }
          }
          tl.set(el, { autoAlpha: 0 }, at + SEG);
        } else {
          tl.to({}, { duration: 0.35 }); // hold the final chapter before release
        }
      });

      renderCounter(0);

      const imgs = Array.from(stage.querySelectorAll('img'));
      imgs.forEach((im) => {
        if (!im.complete) im.addEventListener('load', () => scheduleScrollRefresh(160), { once: true });
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="founders"
      aria-label="The Mer-Nel’s story, 1971 to today"
      className="relative"
    >
      <div
        ref={stageRef}
        className="gs-stage relative h-[100svh] w-full overflow-hidden"
        style={{ background: 'var(--gs-bg)', color: 'var(--gs-fg)' }}
      >
        {/* masthead line */}
        <div className="pointer-events-none absolute inset-x-0 top-[56px] z-20 flex items-center justify-between border-b px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] sm:px-8 lg:px-12" style={{ borderColor: 'var(--gs-rule)', color: 'var(--gs-muted)' }}>
          <span>The Mer-Nel’s Story</span>
          <span className="hidden sm:inline">Los Baños, Laguna · 1971 — Today</span>
          <span className="sm:hidden">1971 — Today</span>
        </div>

        {/* chapter ticks + progress */}
        <div className="absolute top-1/2 right-3 z-20 hidden -translate-y-1/2 sm:block lg:right-6" aria-hidden="true">
          <div className="relative flex flex-col items-end gap-4">
            <div className="absolute top-0 right-[3px] h-full w-px" style={{ background: 'var(--gs-rule)' }}>
              <div ref={progressRef} className="h-full w-full origin-top" style={{ background: 'var(--gs-fg)', transform: 'scaleY(0)' }} />
            </div>
            {SCENES.map((s) => (
              <span key={s.id} data-tick className="gs-tick relative flex items-center gap-2 pr-3 font-mono text-[10px] tracking-[0.14em]">
                <span className="gs-tick-label">{s.counter.suffix ? '500+' : s.counter.to}</span>
                <span className="gs-tick-dot absolute right-0 h-[7px] w-[7px] rounded-full" />
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 mx-auto grid h-full max-w-[1440px] grid-rows-[auto_1fr] px-5 pt-[96px] pb-6 sm:px-8 sm:pr-20 lg:grid-cols-12 lg:grid-rows-1 lg:gap-10 lg:pl-12 lg:pr-28 lg:pt-[110px] lg:pb-12">
          {/* persistent giant counter */}
          <div className="pointer-events-none flex flex-col justify-start pb-4 lg:col-span-5 lg:row-start-1 lg:justify-center lg:pb-0">
            <span
              ref={numberRef}
              className="block font-display leading-[0.82] font-normal tracking-[-0.055em] tabular-nums"
              style={{ fontSize: 'clamp(4rem, 19vw, 15.5rem)', fontVariationSettings: '"opsz" 144' }}
              aria-hidden="true"
            >
              1971
            </span>
            <span ref={captionRef} className="mt-2 block font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: 'var(--gs-accent)' }}>
              The year it began
            </span>
          </div>

          {/* scenes stack */}
          <div className="relative min-h-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:h-full">
            {SCENES.map((scene) => (
              <article
                key={scene.id}
                data-scene
                aria-label={scene.kicker}
                className="invisible absolute inset-0 flex flex-col gap-4 sm:gap-5 lg:gap-7"
              >
                {/* plate */}
                <div className="relative min-h-[16svh] w-full flex-1 basis-0 max-h-[36svh] sm:max-h-[40svh] lg:h-[54%] lg:max-h-none lg:flex-none lg:basis-auto">
                  {scene.plate === 'photo' && (
                    <div data-plate className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(48% 18% 48% 18%)' }}>
                      <img data-img src={scene.image} alt={scene.imageAlt} className="h-full w-full object-cover object-[50%_22%] will-change-transform" loading="eager" decoding="async" />
                      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/10" />
                    </div>
                  )}
                  {scene.plate === 'heart' && (
                    <div data-plate className="absolute inset-0 flex items-center justify-center">
                      <img src={scene.image} alt={scene.imageAlt} className="h-full max-h-full w-auto max-w-full object-contain shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]" loading="eager" decoding="async" />
                    </div>
                  )}
                  {scene.plate === 'diptych' && (
                    <div className="absolute inset-0 flex items-center justify-center gap-3 sm:gap-6">
                      <figure data-left className="h-full w-[44%] max-w-[300px] bg-white p-2 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] sm:p-3">
                        <img src={scene.image} alt="Portrait of Merle Mendoza Balicao" className="h-[86%] w-full object-cover object-top" loading="eager" decoding="async" />
                        <figcaption className="mt-1.5 font-mono text-[10px] leading-tight uppercase tracking-[0.12em] text-[#1E1310] sm:text-[10px]">Merle Mendoza Balicao</figcaption>
                      </figure>
                      <figure data-right className="h-full w-[44%] max-w-[300px] bg-white p-2 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] sm:p-3">
                        <img src={NELSON_PORTRAIT} alt="Portrait of Nelson Balicao" className="h-[86%] w-full object-cover object-top" loading="eager" decoding="async" />
                        <figcaption className="mt-1.5 font-mono text-[10px] leading-tight uppercase tracking-[0.12em] text-[#1E1310] sm:text-[10px]">Nelson Balicao</figcaption>
                      </figure>
                    </div>
                  )}
                </div>

                {/* copy */}
                <div className="flex shrink-0 flex-col gap-2.5 sm:gap-3 lg:max-w-[38rem]">
                  <p data-fade className="font-mono text-[10px] uppercase tracking-[0.16em] sm:text-[11px]" style={{ color: 'var(--gs-accent)' }}>
                    {scene.kicker}
                  </p>
                  <h3 className="font-display text-[clamp(1.85rem,7vw,3.6rem)] leading-[1.02] font-normal tracking-[-0.035em]">
                    <Words text={scene.headline} />
                  </h3>
                  <p data-fade className="hidden max-w-[34rem] text-[16px] leading-[1.6] sm:block lg:text-[17px]" style={{ color: 'var(--gs-muted)' }}>
                    {scene.body}
                  </p>
                  <p data-fade className="text-[16px] leading-[1.5] sm:hidden" style={{ color: 'var(--gs-muted)' }}>
                    {scene.bodyShort}
                  </p>
                  {scene.plate === 'diptych' && (
                    <button
                      data-fade
                      type="button"
                      onClick={onOpenFoundersStory}
                      className="mt-1 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-[2px] bg-white px-4 py-2.5 text-[13px] font-medium text-[#8E0E13] transition-transform hover:-translate-y-0.5"
                    >
                      Read their full story <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
