import { useRef } from 'react';
import {
  FOUNDERS_ARCHIVAL_NOTE,
  FOUNDERS_PUBLISHED_SOURCES,
  FOUNDERS_VERIFIED_BEATS,
  FOUNDERS_VERIFIED_STATEMENT,
  PERSISTENT_ATTRIBUTION,
  PROJECT_ASSETS,
  UNIFIED_THEME_STATEMENT,
} from '../data/assets';
import { scrollToSection, useScene } from '../lib/motion';
import { LivingPortraitStage } from './LivingPortraitFrame';
import { BoxAperture } from './motifs/BoxAperture';
import { IcingFlowerMotif } from './motifs/IcingFlowerMotif';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

const VERIFIED_METADATA_LEDGER = [
  { label: 'House', value: 'Mer-Nel’s Cake House' },
  { label: 'Co-Founders', value: 'Merle Mendoza Balicao & Nelson Balicao' },
  { label: 'Early Craft', value: '1971 UPLB Cafeteria · 1977 Home Kitchen · 1980 IRRI Heart Cake' },
  { label: 'Established', value: 'January 1996 · Lopez Avenue, Los Baños' },
  { label: 'Scale & Community', value: '500+ cakes daily · Mer-Nel’s Place (Brgy. Maahas) · 100+ staff' },
  { label: 'Name', value: 'Merle + Nelson · Mer-Nel’s' },
] as const;

export function FoundersStoryMonograph() {
  const monographRef = useRef<HTMLElement | null>(null);
  const storyClosingRidgeRef = useRef<SVGPathElement | null>(null);
  const activeChapterTickerRef = useRef<HTMLSpanElement | null>(null);
  const navDotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const navLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useScene(monographRef, ({ isDesktop, isMobile, isReduced }, gsap, ScrollTrigger) => {
    const closingRidge = storyClosingRidgeRef.current;

    const primeSvgDraw = (path: SVGPathElement | null): number => {
      if (!path) return 0;
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      return len;
    };

    const showSvgStatic = (path: SVGPathElement | null) => {
      if (!path) return;
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
    };

    const setActiveStoryChapter = (idx: number) => {
      if (activeChapterTickerRef.current) {
        activeChapterTickerRef.current.textContent = `0${idx + 1} / 06`;
      }
      navDotRefs.current.forEach((dot, i) => {
        if (!dot) return;
        gsap.to(dot, {
          scaleX: i === idx ? 1 : 0.25,
          opacity: i === idx ? 1 : 0.25,
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
      navLabelRefs.current.forEach((label, i) => {
        if (!label) return;
        label.classList.toggle('text-[#C4161C]', i === idx);
        label.classList.toggle('text-[#111111]', i !== idx);
      });
    };

    if (isReduced) {
      showSvgStatic(closingRidge);
      gsap.set(
        [
          '[data-hero-merle-shutter]',
          '[data-hero-nelson-shutter]',
          '[data-hero-center-hairline]',
          '[data-hero-center-emblem]',
          '[data-hero-word-left]',
          '[data-hero-word-right]',
          '[data-story-heading-sweep]',
          '[data-story-scrub-para]',
          '[data-story-inset-card]',
          '[data-story-divider]',
          '[data-story-biblio-row]',
        ],
        {
          clearProps: 'clipPath,transform',
          opacity: 1,
          xPercent: 0,
          yPercent: 0,
          y: 0,
          skewY: 0,
          scale: 1,
          scaleY: 1,
          rotation: 0,
        }
      );
      setActiveStoryChapter(0);
      return;
    }

    // 1) Dramatic Split-Shutter Diptych Union Hero + MER- / NEL'S Kinetic Lockup
    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: '[data-story-hero-diptych]',
        start: 'top 78%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });

    heroTl
      .fromTo(
        '[data-hero-merle-shutter]',
        { clipPath: 'inset(0% 100% 0% 0%)', xPercent: -12, opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          xPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'power4.out',
        },
        0
      )
      .fromTo(
        '[data-hero-nelson-shutter]',
        { clipPath: 'inset(0% 0% 0% 100%)', xPercent: 12, opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          xPercent: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'power4.out',
        },
        0
      )
      .fromTo(
        '[data-hero-center-hairline]',
        { scaleY: 0, opacity: 0.4 },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          transformOrigin: 'top center',
        },
        0.28
      )
      .fromTo(
        '[data-hero-center-emblem]',
        { scale: 0, rotation: -90, opacity: 0 },
        {
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'back.out(1.7)',
        },
        0.48
      )
      .fromTo(
        '[data-hero-word-left]',
        { xPercent: -18, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: 1.0, ease: 'power4.out' },
        0.2
      )
      .fromTo(
        '[data-hero-word-right]',
        { xPercent: 18, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: 1.0, ease: 'power4.out' },
        0.2
      );

    // 2) Chapter Headings: Dramatic masked upward sweep (yPercent: 100/115, skewY: 3 -> 0)
    gsap.utils.toArray<HTMLElement>('[data-story-chapter]').forEach((chapterEl, idx) => {
      const headings = chapterEl.querySelectorAll<HTMLElement>('[data-story-heading-sweep]');
      if (headings.length > 0) {
        gsap.fromTo(
          headings,
          { yPercent: isMobile ? 100 : 115, skewY: 3, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: isMobile ? 0.85 : 0.95,
            stagger: 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: chapterEl,
              start: isMobile ? 'top 90%' : 'top 84%',
              toggleActions: 'play none none none',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // Sync sticky Swiss chapter index without React setState
      ScrollTrigger.create({
        trigger: chapterEl,
        start: 'top 56%',
        end: 'bottom 44%',
        invalidateOnRefresh: true,
        onEnter: () => setActiveStoryChapter(idx),
        onEnterBack: () => setActiveStoryChapter(idx),
      });
    });

    // 3) Awwwards Scroll-Scrubbed Paragraph Illumination (opacity: 0.2 -> 1.0)
    gsap.utils.toArray<HTMLElement>('[data-story-scrub-para]').forEach((paraEl) => {
      gsap.fromTo(
        paraEl,
        { opacity: 0.2, y: 12 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: paraEl,
            start: isMobile ? 'top 90%' : 'top 88%',
            end: isMobile ? 'top 54%' : 'top 46%',
            scrub: isDesktop ? 0.55 : 0.5,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // 4) Staggered Parallax Archival Gallery Insets inside the essay
    gsap.utils.toArray<HTMLElement>('[data-story-inset-group]').forEach((groupEl) => {
      const cards = groupEl.querySelectorAll<HTMLElement>('[data-story-inset-card]');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { clipPath: 'inset(14% 0% 14% 0%)', y: 42, opacity: 0.2 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 1.0,
            stagger: 0.14,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: groupEl,
              start: 'top 84%',
              toggleActions: 'play none none none',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (isDesktop) {
        const imgs = groupEl.querySelectorAll<HTMLElement>('[data-story-inset-img]');
        imgs.forEach((imgEl, i) => {
          gsap.fromTo(
            imgEl,
            { scale: 1.12, yPercent: i % 2 === 0 ? -7 : 7 },
            {
              scale: 1.0,
              yPercent: i % 2 === 0 ? 7 : -7,
              ease: 'none',
              scrollTrigger: {
                trigger: groupEl,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    });

    // 5) Icing-Flower chapter dividers
    gsap.utils.toArray<HTMLElement>('[data-story-divider]').forEach((divEl) => {
      gsap.fromTo(
        divEl,
        { opacity: 0, scale: 0.45, rotation: -60 },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.8,
          ease: 'back.out(1.6)',
          scrollTrigger: {
            trigger: divEl,
            start: 'top 86%',
            toggleActions: 'play none none none',
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // 6) Verified Published Sources Bibliography stagger
    gsap.fromTo(
      '[data-story-biblio-row]',
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-story-bibliography]',
          start: 'top 86%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );

    // 7) Closing Makiling Ridgeline sweep (live scrub on desktop & mobile)
    if (closingRidge) {
      primeSvgDraw(closingRidge);
      gsap.to(closingRidge, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '[data-story-closing-ridge]',
          start: 'top 92%',
          end: 'bottom 64%',
          scrub: isDesktop ? 0.75 : 0.5,
          invalidateOnRefresh: true,
        },
      });
    }

    setActiveStoryChapter(0);
  });

  const timelinePhotos = PROJECT_ASSETS.founders.timelinePhotos;

  return (
    <section
      ref={monographRef}
      id="founders-story"
      aria-label="Founders Full Archival Story Monograph"
      className="relative overflow-x-clip bg-white py-20 text-[#111111] lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* =================================================================
            DRAMATIC FULL STORY HERO DIPTYCH UNION
            Split-shutter Merle (L) + Nelson (R), live #C4161C hairline,
            blooming Icing-Flower emblem & kinetic MER- + NEL'S lockup
           ================================================================= */}
        <div data-story-hero-diptych>
          <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C4161C]">
                Archival Monograph · Full Documentary Essay
              </p>
              <p className="mt-2 max-w-2xl text-[14px] text-[#575754]">
                {UNIFIED_THEME_STATEMENT}
              </p>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754] tabular-nums">
              1971 — Present · 6 Verified Chapters
            </p>
          </div>

          {/* Monumental Kinetic Split Typography: MER- + NEL'S locking together */}
          <div
            aria-label="Mer-Nel's Founders Monograph"
            className="mb-6 flex items-baseline justify-center overflow-hidden border-y border-black/10 py-5 sm:py-7"
          >
            <span
              data-hero-word-left
              className="font-display text-[clamp(3.1rem,10vw,8.25rem)] font-normal leading-[0.9] tracking-[-0.035em] text-[#111111] will-change-transform"
            >
              MER-
            </span>
            <span
              data-hero-word-right
              className="font-display text-[clamp(3.1rem,10vw,8.25rem)] font-normal leading-[0.9] tracking-[-0.035em] text-[#C4161C] will-change-transform"
            >
              NEL’S
            </span>
          </div>

          {/* Split-Shutter Living Black-Blazer Diptych */}
          <BoxAperture
            tickTone="red"
            tickSize={14}
            innerClassName="border border-black/10 bg-[#F9F9F7]"
          >
            <div className="relative grid grid-cols-1 bg-[#D5D5D3] sm:grid-cols-2">
              {/* Left Half: Merle Mendoza Balicao */}
              <figure
                data-hero-merle-shutter
                className="relative overflow-hidden will-change-[clip-path,transform]"
              >
                <LivingPortraitStage
                  className="aspect-[5/4] w-full bg-[#D5D5D3]"
                  maxTiltDeg={6}
                  testId="story-hero-merle-living"
                >
                  <img
                    src={PROJECT_ASSETS.founders.merlePortrait}
                    alt="Studio portrait of Mer-Nel’s Cake House co-founder Merle Mendoza Balicao"
                    width={1024}
                    height={1024}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </LivingPortraitStage>
                <figcaption className="flex items-center justify-between border-t border-black/10 bg-[#F9F9F7] px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
                  <span className="text-[#111111]">Merle Mendoza Balicao</span>
                  <span>Co-Founder · Plate IV-A</span>
                </figcaption>
              </figure>

              {/* Center Live-Drawing #C4161C Hairline + Blooming Icing-Flower Emblem */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-11 left-1/2 z-30 hidden -translate-x-1/2 sm:flex sm:flex-col sm:items-center sm:justify-center"
              >
                <span
                  data-hero-center-hairline
                  className="absolute inset-y-0 w-[1.5px] bg-[#C4161C] will-change-transform"
                />
                <div
                  data-hero-center-emblem
                  className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#C4161C]/35 bg-[#F9F9F7] shadow-sm will-change-transform"
                >
                  <IcingFlowerMotif
                    size={38}
                    strokeColor="#C4161C"
                    strokeWidth={1.25}
                  />
                </div>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none block h-[1.5px] w-full bg-[#C4161C] sm:hidden"
              />

              {/* Right Half: Nelson Balicao */}
              <figure
                data-hero-nelson-shutter
                className="relative overflow-hidden will-change-[clip-path,transform]"
              >
                <LivingPortraitStage
                  className="aspect-[5/4] w-full bg-[#D5D5D3]"
                  maxTiltDeg={6}
                  testId="story-hero-nelson-living"
                >
                  <img
                    src={PROJECT_ASSETS.founders.nelsonPortrait}
                    alt="Studio portrait of Mer-Nel’s Cake House co-founder Nelson Balicao"
                    width={1024}
                    height={1024}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </LivingPortraitStage>
                <figcaption className="flex items-center justify-between border-t border-black/10 bg-[#F9F9F7] px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
                  <span className="text-[#111111]">Nelson Balicao</span>
                  <span>Co-Founder · Plate IV-B</span>
                </figcaption>
              </figure>
            </div>
          </BoxAperture>
        </div>

        {/* =================================================================
            2-COLUMN SWISS MONOGRAPH ESSAY
            Left: Sticky Animated Chapter Index + Ticker + Verified Ledger
            Right: Scroll-Scrubbed Narrative + Staggered Archival Photo Insets
           ================================================================= */}
        <div className="mt-16 grid grid-cols-1 gap-12 lg:mt-24 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left Sticky Swiss Index */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="border-t border-black/15 pt-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#575754]">
                  Monograph Chapters
                </p>
                <span
                  ref={activeChapterTickerRef}
                  data-testid="monograph-chapter-ticker"
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4161C] tabular-nums"
                >
                  01 / 06
                </span>
              </div>

              <nav aria-label="Founders monograph chapters" className="mt-4">
                <ol className="divide-y divide-black/10 border-y border-black/10">
                  {FOUNDERS_VERIFIED_BEATS.map((beat, idx) => (
                    <li key={`index-${beat.id}`}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(`#${beat.storyAnchor}`, -88)}
                        className="group flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[#C4161C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4161C]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            ref={(el) => {
                              navDotRefs.current[idx] = el;
                            }}
                            aria-hidden="true"
                            className="h-[2px] w-4 shrink-0 origin-left bg-[#C4161C]"
                          />
                          <span
                            ref={(el) => {
                              navLabelRefs.current[idx] = el;
                            }}
                            className="truncate font-mono text-[11px] uppercase tracking-[0.11em] text-[#111111] transition-colors group-hover:text-[#C4161C]"
                          >
                            <span className="mr-1.5 text-[#C4161C] tabular-nums">
                              {beat.index}
                            </span>
                            {beat.shortNavLabel}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-mono text-[11px] text-[#575754] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[#C4161C]"
                        >
                          →
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>

            {/* Verified Record Metadata Ledger */}
            <div className="mt-8 border-t border-black/15 pt-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#575754]">
                Verified Record
              </p>
              <dl className="mt-4 space-y-3.5 text-xs">
                {VERIFIED_METADATA_LEDGER.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-0.5 border-b border-black/8 pb-3"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
                      {row.label}
                    </dt>
                    <dd className="text-[13px] leading-relaxed text-[#111111]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {/* Right Documentary Reading Column */}
          <div className="lg:col-span-8">
            {/* Lead Statement inside Red-Box Aperture */}
            <BoxAperture
              tickTone="red"
              tickSize={12}
              innerClassName="border border-black/10 bg-[#F9F9F7] px-6 py-8 sm:px-10 sm:py-10"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C4161C]">
                Verified Documentary Statement
              </p>
              <blockquote
                data-story-scrub-para
                className="mt-4 font-display text-[clamp(1.35rem,2.25vw,2.05rem)] font-normal leading-[1.38] tracking-[-0.015em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                “{FOUNDERS_VERIFIED_STATEMENT}”
              </blockquote>
            </BoxAperture>

            {/* Six Chronological Documentary Essay Chapters */}
            <div className="mt-14 space-y-16 sm:mt-16 sm:space-y-20">
              {FOUNDERS_VERIFIED_BEATS.map((beat, idx) => (
                <article
                  key={`story-${beat.id}`}
                  id={beat.storyAnchor}
                  data-story-chapter
                  className="scroll-mt-24"
                >
                  {idx > 0 && (
                    <div className="mb-12 flex items-center gap-4 sm:mb-14">
                      <span aria-hidden="true" className="h-[1px] flex-1 bg-black/10" />
                      <div data-story-divider aria-hidden="true">
                        <IcingFlowerMotif
                          size={28}
                          strokeColor="#C4161C"
                          strokeWidth={1.1}
                          opacity={0.78}
                        />
                      </div>
                      <span aria-hidden="true" className="h-[1px] flex-1 bg-black/10" />
                    </div>
                  )}

                  <div className="overflow-hidden">
                    <p
                      data-story-heading-sweep
                      className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#575754] tabular-nums will-change-transform"
                    >
                      <span className="text-[#C4161C]">{beat.index}</span> · Chapter{' '}
                      {beat.index} of 06 · {beat.yearTag}
                    </p>
                  </div>

                  <div className="mt-2.5 overflow-hidden">
                    <h4
                      data-story-heading-sweep
                      className="font-display text-[clamp(1.6rem,2.7vw,2.35rem)] font-normal leading-[1.18] tracking-[-0.02em] text-[#111111] will-change-transform"
                      style={{ textWrap: 'balance' }}
                    >
                      {beat.label}
                    </h4>
                  </div>

                  <div className="mt-5 max-w-2xl space-y-5">
                    {beat.monographParagraphs.map((para, pIdx) => (
                      <p
                        key={`${beat.id}-p-${pIdx}`}
                        data-story-scrub-para
                        className="text-[16px] leading-[1.82] text-[#222220] sm:text-[17.5px]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  {/* Staggered Parallax Archival Photo Gallery Insets */}
                  {idx === 1 && (
                    <div
                      data-story-inset-group
                      className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:items-start"
                    >
                      {[timelinePhotos[0], timelinePhotos[1]].map((photo, cIdx) => (
                        <figure
                          key={`inset-${photo.id}`}
                          data-story-inset-card
                          className={`overflow-hidden border border-black/10 bg-[#F9F9F7] will-change-[clip-path,transform] ${
                            cIdx === 1 ? 'sm:mt-10' : ''
                          }`}
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                            <img
                              data-story-inset-img
                              src={photo.src}
                              alt={photo.alt}
                              width={1400}
                              height={1050}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover will-change-transform"
                            />
                          </div>
                          <figcaption className="border-t border-black/8 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#575754]">
                            <span className="uppercase text-[#C4161C]">{photo.plateCode}</span>
                            {' · '}
                            {photo.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {idx === 2 && (
                    <div data-story-inset-group className="mt-10">
                      <figure
                        data-story-inset-card
                        className="overflow-hidden border border-black/10 bg-[#F9F9F7] will-change-[clip-path,transform]"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECECE8]">
                          <img
                            data-story-inset-img
                            src={timelinePhotos[2].src}
                            alt={timelinePhotos[2].alt}
                            width={1400}
                            height={1050}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_22%] will-change-transform"
                          />
                        </div>
                        <figcaption className="border-t border-black/8 px-5 py-3.5 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#575754]">
                          <span className="uppercase text-[#C4161C]">
                            {timelinePhotos[2].plateCode}
                          </span>
                          {' · '}
                          {timelinePhotos[2].caption}
                        </figcaption>
                      </figure>
                    </div>
                  )}

                  {idx === 4 && (
                    <div
                      data-story-inset-group
                      className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start"
                    >
                      <figure
                        data-story-inset-card
                        className="overflow-hidden border border-black/10 bg-[#F9F9F7] sm:col-span-7 will-change-[clip-path,transform]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                          <img
                            data-story-inset-img
                            src={timelinePhotos[3].src}
                            alt={timelinePhotos[3].alt}
                            width={1400}
                            height={1050}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_20%] will-change-transform"
                          />
                        </div>
                        <figcaption className="border-t border-black/8 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#575754]">
                          <span className="uppercase text-[#C4161C]">
                            {timelinePhotos[3].plateCode}
                          </span>
                          {' · '}
                          {timelinePhotos[3].caption}
                        </figcaption>
                      </figure>

                      <figure
                        data-story-inset-card
                        className="overflow-hidden border border-black/10 bg-[#F9F9F7] sm:col-span-5 sm:mt-12 will-change-[clip-path,transform]"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECECE8]">
                          <img
                            data-story-inset-img
                            src={timelinePhotos[4].src}
                            alt={timelinePhotos[4].alt}
                            width={1400}
                            height={1050}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_18%] will-change-transform"
                          />
                        </div>
                        <figcaption className="border-t border-black/8 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#575754]">
                          <span className="uppercase text-[#C4161C]">
                            {timelinePhotos[4].plateCode}
                          </span>
                          {' · '}
                          {timelinePhotos[4].caption}
                        </figcaption>
                      </figure>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* =============================================================
                VERIFIED PUBLISHED SOURCES BIBLIOGRAPHY
                Swiss tabular editorial footer with subtle #C4161C left rule
               ============================================================= */}
            <aside
              data-story-bibliography
              data-testid="founders-bibliography"
              aria-label="Archival and Published Sources"
              className="mt-20 border-t border-black/15 pt-12"
            >
              <div className="relative pl-6 sm:pl-8">
                <span
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-0 w-[1.5px] bg-[#C4161C]"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C4161C]">
                    Archival &amp; Published Sources
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754] tabular-nums">
                    04 Verified Citations
                  </span>
                </div>

                <ol className="mt-6 divide-y divide-black/10 border-y border-black/10">
                  {FOUNDERS_PUBLISHED_SOURCES.map((source) => (
                    <li
                      key={source.index}
                      data-story-biblio-row
                      className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-[44px_1fr_auto] sm:items-baseline sm:gap-4"
                    >
                      <span className="font-mono text-[11px] text-[#C4161C] tabular-nums">
                        [{source.index}]
                      </span>
                      <div className="text-[14px] leading-relaxed text-[#111111]">
                        <strong className="font-medium text-[#111111]">
                          {source.publication}
                        </strong>
                        <span className="text-[#575754]"> — </span>
                        <span className="italic text-[#2B2B29]">{source.title}</span>
                      </div>
                      <span className="font-mono text-[11px] text-[#575754] tabular-nums sm:text-right">
                        {source.meta}
                      </span>
                    </li>
                  ))}
                </ol>

                <p className="mt-6 text-[13px] leading-relaxed text-[#575754]">
                  {FOUNDERS_ARCHIVAL_NOTE}
                </p>
              </div>
            </aside>
          </div>
        </div>

        {/* Closing Makiling Ridgeline Folio */}
        <div data-story-closing-ridge className="mt-20 pt-8 lg:mt-28">
          <MakilingRidgeline
            pathRef={storyClosingRidgeRef}
            strokeColor="#C4161C"
            strokeWidth={1.25}
            opacity={0.58}
            showSecondaryContours={true}
          />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#575754]">
            <span>Folio 04 · Merle Mendoza Balicao &amp; Nelson Balicao</span>
            <span>{PERSISTENT_ATTRIBUTION}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
