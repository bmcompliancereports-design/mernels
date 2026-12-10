import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { Check, Heart, RotateCcw } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION, UNIFIED_THEME_STATEMENT } from '../data/assets';
import { MER_NELS_BRANCHES, getBranchById } from '../data/branches';
import { computePortraitTilt } from '../lib/choreography';
import {
  HEARTS_TARGET,
  MEMBERSHIP_FEE_PHP,
  RED_BOX_CLUB_INCLUSIONS,
  advanceHeartStamps,
  generateDemoMemberId,
  type RedBoxMemberState,
} from '../lib/membershipBranchLogic';
import { scrollToSection, useScene } from '../lib/motion';
import { BoxAperture, CardstockGrain } from './motifs/BoxAperture';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

interface MembershipSectionProps {
  memberState: RedBoxMemberState;
  onUpdateMemberState: (next: RedBoxMemberState) => void;
}

/**
 * Crisp deterministic stylized SVG Member QR badge derived from the Member ID string.
 */
function MemberQrBadge({ memberId }: { memberId: string }) {
  const cells: Array<{ x: number; y: number }> = [];
  let hash = 73;
  for (let i = 0; i < memberId.length; i += 1) {
    hash = (hash * 33 + memberId.charCodeAt(i)) % 9973;
  }

  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      // Reserve 3x3 finder squares on top-left, top-right, bottom-left
      const inTL = row < 3 && col < 3;
      const inTR = row < 3 && col >= 6;
      const inBL = row >= 6 && col < 3;
      if (inTL || inTR || inBL) continue;
      const bit = (hash + row * 17 + col * 31 + row * col * 7) % 3;
      if (bit !== 0) {
        cells.push({ x: 5 + col * 5, y: 5 + row * 5 });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 55 55"
      width="56"
      height="56"
      aria-label={`Demo QR code for member ${memberId}`}
      className="h-12 w-12 shrink-0 rounded-[2px] border border-white/20 bg-[#111111] p-1 sm:h-14 sm:w-14"
    >
      {/* Finder Patterns */}
      <rect x="4" y="4" width="13" height="13" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
      <rect x="8" y="8" width="5" height="5" fill="#C4161C" />

      <rect x="38" y="4" width="13" height="13" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
      <rect x="42" y="8" width="5" height="5" fill="#FFFFFF" />

      <rect x="4" y="38" width="13" height="13" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
      <rect x="8" y="42" width="5" height="5" fill="#FFFFFF" />

      {/* Deterministic data matrix modules */}
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width="3.6"
          height="3.6"
          rx="0.4"
          fill="#FFFFFF"
          fillOpacity={idx % 4 === 0 ? 0.95 : 0.78}
        />
      ))}
    </svg>
  );
}

export function MembershipSection({
  memberState,
  onUpdateMemberState,
}: MembershipSectionProps) {
  const scopeRef = useRef<HTMLElement | null>(null);
  const cardOuterRef = useRef<HTMLDivElement | null>(null);
  const cardTiltRef = useRef<HTMLDivElement | null>(null);
  const cardPulseRef = useRef<HTMLDivElement | null>(null);
  const hoverSheenRef = useRef<HTMLDivElement | null>(null);
  const activationSweepRef = useRef<HTMLDivElement | null>(null);
  const stampRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rewardBannerRef = useRef<HTMLDivElement | null>(null);

  const [draftName, setDraftName] = useState(
    memberState.memberName || 'Elena Santos'
  );
  const [draftBranchId, setDraftBranchId] = useState(
    memberState.homeBranchId || MER_NELS_BRANCHES[0].id
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [activationNonce, setActivationNonce] = useState(0);
  const [lastStampedIndex, setLastStampedIndex] = useState<number | null>(null);

  // Scroll-triggered chapter entrance (bold masked split-line sweep)
  useScene(scopeRef, ({ isMobile, isReduced }, gsapInstance) => {
    if (isReduced) {
      gsapInstance.set(
        [
          '[data-membership-heading-line]',
          '[data-membership-rule]',
          '[data-membership-stage]',
          '[data-membership-console]',
          '[data-membership-inclusion]',
        ],
        {
          clearProps: 'clipPath,transform',
          opacity: 1,
          yPercent: 0,
          y: 0,
          skewY: 0,
          scaleX: 1,
        }
      );
      return;
    }

    const headerTl = gsapInstance.timeline({
      scrollTrigger: {
        trigger: '[data-membership-header]',
        start: isMobile ? 'top 90%' : 'top 84%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });

    headerTl
      .fromTo(
        '[data-membership-heading-line]',
        { yPercent: isMobile ? 100 : 115, skewY: isMobile ? 3 : 4, opacity: 0 },
        {
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration: isMobile ? 0.85 : 0.95,
          stagger: 0.09,
          ease: 'power4.out',
        },
        0
      )
      .fromTo(
        '[data-membership-rule]',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.0,
          ease: 'power3.out',
          transformOrigin: 'left center',
        },
        0.18
      );

    gsapInstance.fromTo(
      '[data-membership-stage]',
      {
        clipPath: isMobile ? 'inset(18% 8% 18% 8%)' : 'inset(14% 8% 14% 8%)',
        opacity: 0.2,
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.92,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: '[data-membership-stage]',
          start: isMobile ? 'top 90%' : 'top 84%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );

    gsapInstance.fromTo(
      '[data-membership-console]',
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-membership-console]',
          start: isMobile ? 'top 90%' : 'top 84%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );

    gsapInstance.fromTo(
      '[data-membership-inclusion]',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-membership-inclusions-list]',
          start: isMobile ? 'top 90%' : 'top 86%',
          toggleActions: 'play none none none',
          invalidateOnRefresh: true,
        },
      }
    );
  });

  // Desktop 3D Perspective Cursor Tilt (±9deg via gsap.quickTo) + Metallic Specular Sheen
  useEffect(() => {
    const outer = cardOuterRef.current;
    const tiltEl = cardTiltRef.current;
    const sheenEl = hoverSheenRef.current;
    if (!outer || !tiltEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) {
      gsap.set(tiltEl, { clearProps: 'transform' });
      if (sheenEl) gsap.set(sheenEl, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(tiltEl, { transformPerspective: 1100, transformStyle: 'preserve-3d' });

      const quickRotX = gsap.quickTo(tiltEl, 'rotationX', {
        duration: 0.4,
        ease: 'power3.out',
      });
      const quickRotY = gsap.quickTo(tiltEl, 'rotationY', {
        duration: 0.4,
        ease: 'power3.out',
      });
      const quickSheenX = sheenEl
        ? gsap.quickTo(sheenEl, 'xPercent', { duration: 0.42, ease: 'power3.out' })
        : null;
      const quickSheenY = sheenEl
        ? gsap.quickTo(sheenEl, 'yPercent', { duration: 0.42, ease: 'power3.out' })
        : null;
      const quickSheenOpacity = sheenEl
        ? gsap.quickTo(sheenEl, 'opacity', { duration: 0.3, ease: 'power2.out' })
        : null;

      const onPointerMove = (e: PointerEvent) => {
        const rect = outer.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const relX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const relY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const tilt = computePortraitTilt(relX, relY, 9);

        quickRotX(tilt.rotateX);
        quickRotY(tilt.rotateY);
        quickSheenX?.(tilt.sheenXPercent);
        quickSheenY?.(tilt.sheenYPercent);
        quickSheenOpacity?.(1);
      };

      const onPointerLeave = () => {
        quickRotX(0);
        quickRotY(0);
        quickSheenX?.(0);
        quickSheenY?.(0);
        quickSheenOpacity?.(0);
      };

      outer.addEventListener('pointermove', onPointerMove, { passive: true });
      outer.addEventListener('pointerleave', onPointerLeave);

      return () => {
        outer.removeEventListener('pointermove', onPointerMove);
        outer.removeEventListener('pointerleave', onPointerLeave);
      };
    }, outer);

    return () => {
      ctx.revert();
    };
  }, []);

  // Dramatic Card Activation Flourish (scale: 0.94 -> 1.05 -> 1.0 + diagonal specular flash sweep)
  useEffect(() => {
    if (activationNonce === 0) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const pulseEl = cardPulseRef.current;
    const sweepEl = activationSweepRef.current;
    const tl = gsap.timeline();

    if (pulseEl) {
      tl.fromTo(
        pulseEl,
        { scale: 0.94, rotationY: -8 },
        { scale: 1.05, rotationY: 4, duration: 0.32, ease: 'power3.out' },
        0
      ).to(
        pulseEl,
        { scale: 1.0, rotationY: 0, duration: 0.42, ease: 'back.out(1.7)' },
        0.32
      );
    }

    if (sweepEl) {
      tl.fromTo(
        sweepEl,
        { xPercent: -140, opacity: 0 },
        { xPercent: 145, opacity: 0.85, duration: 0.78, ease: 'power2.inOut' },
        0.04
      ).to(sweepEl, { opacity: 0, duration: 0.2 }, 0.72);
    }

    return () => {
      tl.kill();
    };
  }, [activationNonce]);

  // Elastic Bloom Pop on Newly Stamped Crimson Heart Slot (scale: 0.2 -> 1.35 -> 1.0, rotate: -45 -> 0, back.out(1.7))
  // Plus celebratory diagonal specular sheen sweep across the digital pass card on mobile & desktop
  useEffect(() => {
    if (lastStampedIndex === null) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const slotEl = stampRefs.current[lastStampedIndex];
    const sweepEl = activationSweepRef.current;
    const tl = gsap.timeline();

    if (slotEl) {
      tl.fromTo(
        slotEl,
        { scale: 0.2, rotation: -45, opacity: 0 },
        {
          scale: 1.35,
          rotation: 8,
          opacity: 1,
          duration: 0.26,
          ease: 'power2.out',
        },
        0
      ).to(
        slotEl,
        {
          scale: 1.0,
          rotation: 0,
          duration: 0.4,
          ease: 'back.out(1.7)',
        },
        0.26
      );
    }

    if (sweepEl) {
      tl.fromTo(
        sweepEl,
        { xPercent: -140, opacity: 0 },
        { xPercent: 145, opacity: 0.72, duration: 0.68, ease: 'power2.inOut' },
        0.04
      ).to(sweepEl, { opacity: 0, duration: 0.18 }, 0.62);
    }

    return () => {
      tl.kill();
    };
  }, [lastStampedIndex, memberState.heartsCount]);

  // Celebratory 8/8 Reward Banner Aperture Reveal
  useEffect(() => {
    if (memberState.heartsCount < HEARTS_TARGET) return;
    const bannerEl = rewardBannerRef.current;
    if (!bannerEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set(bannerEl, { clearProps: 'clipPath,transform', opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      bannerEl,
      { clipPath: 'inset(0% 0% 100% 0%)', y: 12, opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power3.out',
      }
    );

    return () => {
      tween.kill();
    };
  }, [memberState.heartsCount]);

  const displayedName = memberState.isMember
    ? memberState.memberName
    : draftName.trim() || 'Your Name Here';
  const displayedBranchId = memberState.isMember ? memberState.homeBranchId : draftBranchId;
  const displayedBranch = getBranchById(displayedBranchId);
  const displayedMemberId = memberState.isMember
    ? memberState.memberId
    : generateDemoMemberId(displayedName, displayedBranchId);

  const handleActivateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draftName.trim();
    if (cleaned.length < 2) {
      setFormError('Enter your name (at least 2 characters) to personalize your demo pass.');
      return;
    }

    setFormError(null);
    const nextId = generateDemoMemberId(cleaned, draftBranchId);
    onUpdateMemberState({
      isMember: true,
      memberName: cleaned,
      memberId: nextId,
      homeBranchId: draftBranchId,
      heartsCount: memberState.heartsCount,
    });
    setActivationNonce((n) => n + 1);
  };

  const handleSimulatePurchase = () => {
    const { nextHearts } = advanceHeartStamps(memberState.heartsCount);
    if (nextHearts === memberState.heartsCount) return;

    setLastStampedIndex(nextHearts - 1);
    onUpdateMemberState({
      ...memberState,
      heartsCount: nextHearts,
    });
  };

  const handleResetStamps = () => {
    setLastStampedIndex(null);
    onUpdateMemberState({
      ...memberState,
      heartsCount: 0,
    });
  };

  const handleDeactivatePass = () => {
    onUpdateMemberState({
      ...memberState,
      isMember: false,
    });
  };

  const rewardUnlocked = memberState.heartsCount >= HEARTS_TARGET;

  return (
    <section
      ref={scopeRef}
      id="membership"
      aria-label="Chapter 06: The Red Box Club Membership"
      className="relative overflow-x-clip bg-[#111111] py-20 text-white lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Bold Masked Split-Line Editorial Header */}
        <div data-membership-header className="pb-10">
          <div className="overflow-hidden">
            <p
              data-membership-heading-line
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF6B6F] will-change-transform"
            >
              Chapter 06 · Loyalty · Demonstration Only
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                className="font-display text-[clamp(2.4rem,4.6vw,4.35rem)] font-normal leading-[1.08] tracking-[-0.025em] text-white"
                style={{ textWrap: 'balance' }}
              >
                <span className="block overflow-hidden pb-2 -mb-2">
                  <span
                    data-membership-heading-line
                    className="block will-change-transform"
                  >
                    The Red Box Club
                  </span>
                </span>
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pb-1">
              <div className="overflow-hidden">
                <p
                  data-membership-heading-line
                  className="text-[15px] leading-[1.7] tracking-[0.01em] text-white/78 will-change-transform"
                >
                  Built for Los Baños families, UPLB alumni, and every celebration worth repeating.
                </p>
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-white/55">
                {UNIFIED_THEME_STATEMENT}
              </p>
            </div>
          </div>

          <div
            data-membership-rule
            aria-hidden="true"
            className="mt-8 h-px w-full bg-white/15"
          />
        </div>

        {/* 12-Column Architectural Split: 3D Digital Pass + Stamp Simulator Left, Pricing & Activation Right */}
        <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* LEFT 7 COLUMNS: Interactive 3D Digital Pass + 8-Heart Simulator */}
          <div className="lg:col-span-7">
            <div data-membership-stage className="will-change-[clip-path]">
              <BoxAperture
                tickTone="red"
                tickSize={14}
                innerClassName="border border-white/14 bg-[#171719] p-4 sm:p-8"
              >
                {/* Stage Readout Strip */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                  <span>Digital Pass Preview · 3D Perspective Stage</span>
                  <span
                    data-testid="membership-status-indicator"
                    className={
                      memberState.isMember ? 'text-[#FF6B6F]' : 'text-white/75'
                    }
                  >
                    {memberState.isMember
                      ? `Active Demo Member · ${memberState.memberId}`
                      : 'Inactive Preview · Activate Below'}
                  </span>
                </div>

                {/* 3D Tilt Digital Crimson & Obsidian Pass (tap triggers specular sheen on touch/mobile) */}
                <div
                  ref={cardOuterRef}
                  data-testid="red-box-digital-card"
                  onClick={() => setActivationNonce((n) => n + 1)}
                  className="relative mx-auto w-full max-w-[560px]"
                >
                  <div
                    ref={cardTiltRef}
                    className="relative w-full will-change-transform"
                  >
                    <div
                      ref={cardPulseRef}
                      className="relative overflow-hidden rounded-[6px] border border-white/20 bg-[#18181A] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)] will-change-transform"
                    >
                      {/* Crimson Upper Diagonal Editorial Field */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(128deg, #C4161C 0%, #9E1015 44%, #1A1718 44.2%, #141416 100%)',
                        }}
                      />

                      {/* Tactile Cardstock Grain */}
                      <CardstockGrain opacity={0.055} />

                      {/* Embossed Mount Makiling Ridgeline Watermark */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-14 opacity-20"
                      >
                        <MakilingRidgeline
                          strokeColor="#FFFFFF"
                          strokeWidth={1.0}
                          opacity={0.75}
                          showSecondaryContours={false}
                        />
                      </div>

                      {/* Cursor-Reactive Diagonal Metallic Specular Sheen */}
                      <div
                        ref={hoverSheenRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[40%] z-20 opacity-0 will-change-transform"
                        style={{
                          background:
                            'linear-gradient(125deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0) 68%)',
                        }}
                      />

                      {/* Activation Flash Specular Sweep */}
                      <div
                        ref={activationSweepRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-y-8 -left-1/2 z-20 w-[68%] -skew-x-18 opacity-0 will-change-transform"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)',
                        }}
                      />

                      {/* Card Foreground Content */}
                      <div className="relative z-10 flex flex-col justify-between gap-6 p-5 sm:min-h-[320px] sm:p-7">
                        {/* Card Top Row */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/85">
                              Mer-Nel’s Cake House · Los Baños
                            </p>
                            <p className="mt-1 font-display text-[1.45rem] font-normal tracking-[-0.02em] text-white sm:text-[1.7rem]">
                              The Red Box Club
                            </p>
                          </div>
                          <div className="shrink-0 text-right font-mono text-[10px] uppercase tracking-[0.14em] text-white/80 whitespace-nowrap">
                            <p>Basic Pass</p>
                            <p className="mt-0.5 tabular-nums text-white">₱{MEMBERSHIP_FEE_PHP} / YR</p>
                          </div>
                        </div>

                        {/* Card Middle Row: Member Identity + Stylized QR Badge */}
                        <div className="flex items-end justify-between gap-4 border-y border-white/16 py-4">
                          <div className="min-w-0">
                            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/65">
                              Member Name
                            </p>
                            <p
                              data-testid="card-member-name"
                              className="mt-1 truncate font-display text-xl font-normal text-white sm:text-2xl"
                            >
                              {displayedName}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.1em] text-white/78">
                              <span data-testid="card-member-id" className="tabular-nums text-white">
                                {displayedMemberId}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span data-testid="card-home-branch" className="truncate">
                                {displayedBranch.shortName}
                              </span>
                            </div>
                          </div>

                          <MemberQrBadge memberId={displayedMemberId} />
                        </div>

                        {/* Card Bottom Row: 8-Slot Crimson Heart Stamp Tracker */}
                        <div>
                          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.13em] text-white/75">
                            <span className="truncate">Crimson Heart Stamp Tracker</span>
                            <span
                              data-testid="card-hearts-counter"
                              className="shrink-0 whitespace-nowrap tabular-nums text-white"
                            >
                              {memberState.heartsCount} / {HEARTS_TARGET} Hearts
                            </span>
                          </div>

                          <div
                            aria-label={`Collected ${memberState.heartsCount} of ${HEARTS_TARGET} Crimson Hearts`}
                            className="mt-3 grid grid-cols-8 gap-1.5 sm:gap-2"
                          >
                            {Array.from({ length: HEARTS_TARGET }).map((_, idx) => {
                              const stamped = idx < memberState.heartsCount;
                              return (
                                <div
                                  key={idx}
                                  data-testid={`heart-slot-${idx + 1}`}
                                  data-stamped={stamped ? 'true' : 'false'}
                                  className={`relative flex aspect-square items-center justify-center rounded-full border transition-colors ${
                                    stamped
                                      ? 'border-[#FF8C90]/80 bg-[#C4161C]'
                                      : 'border-white/22 bg-black/35'
                                  }`}
                                >
                                  {stamped ? (
                                    <span
                                      ref={(el) => {
                                        stampRefs.current[idx] = el;
                                      }}
                                      className="inline-flex items-center justify-center will-change-transform"
                                    >
                                      <Heart
                                        className="h-3.5 w-3.5 fill-white text-white sm:h-4 sm:w-4"
                                        aria-hidden="true"
                                      />
                                    </span>
                                  ) : (
                                    <span className="font-mono text-[9px] tabular-nums text-white/45">
                                      0{idx + 1}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Stamp Simulator Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5">
                  <button
                    type="button"
                    data-cursor="magnetic"
                    data-testid="simulate-purchase-btn"
                    onClick={handleSimulatePurchase}
                    disabled={rewardUnlocked}
                    className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[2px] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                      rewardUnlocked
                        ? 'cursor-not-allowed border border-white/15 bg-white/8 text-white/45'
                        : 'bg-white text-[#111111] hover:bg-[#C4161C] hover:text-white'
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5 text-[#C4161C] fill-[#C4161C]" aria-hidden="true" />
                    <span>Simulate Cake Purchase (+1 Heart)</span>
                  </button>

                  <button
                    type="button"
                    data-testid="reset-stamps-btn"
                    onClick={handleResetStamps}
                    disabled={memberState.heartsCount === 0}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.13em] text-white/70 transition-colors hover:text-white disabled:opacity-35 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Stamps</span>
                  </button>
                </div>

                {/* Celebratory 8/8 Reward Unlocked Banner */}
                {rewardUnlocked && (
                  <div
                    ref={rewardBannerRef}
                    data-testid="membership-reward-banner"
                    role="status"
                    className="mt-5 flex flex-col gap-3 border border-[#C4161C] bg-[#C4161C]/18 px-5 py-4 sm:flex-row sm:items-center sm:justify-between will-change-[clip-path,transform]"
                  >
                    <div className="flex items-start gap-3">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8C90]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white">
                          8/8 Hearts Complete — 1 FREE 8” Heart Choco Delight Unlocked (Demo)
                        </p>
                        <p className="mt-1 text-xs text-white/75">
                          Demonstration loyalty milestone reached. Reset stamps to replay the tracker.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetStamps}
                      className="inline-flex min-h-[38px] items-center justify-center self-start rounded-[2px] border border-white/35 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-[#111111] whitespace-nowrap shrink-0 sm:self-center"
                    >
                      Reset Tracker
                    </button>
                  </div>
                )}
              </BoxAperture>
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: ₱199/year Tier + Activation Console */}
          <div data-membership-console className="lg:col-span-5">
            {/* Clear Single Basic Membership Tier Pricing */}
            <div className="border-t border-white/18 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#FF6B6F]">
                  Basic Membership Tier
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
                  Founding Member Pass · Demo
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="font-display text-[clamp(2.5rem,4vw,3.5rem)] font-normal leading-none tabular-nums text-white">
                  ₱{MEMBERSHIP_FEE_PHP}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-white/65">
                  / year · Demonstration Concept
                </span>
              </div>

              {/* Activation Form */}
              <form
                onSubmit={handleActivateSubmit}
                noValidate
                className="mt-7 space-y-5 border-t border-white/12 pt-6"
              >
                <div>
                  <label
                    htmlFor="membership-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/72"
                  >
                    01 · Member Name
                  </label>
                  <input
                    id="membership-name"
                    type="text"
                    maxLength={40}
                    value={draftName}
                    onChange={(e) => {
                      setDraftName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g., Clarissa Reyes"
                    className="mt-2 block min-h-[48px] w-full rounded-[2px] border border-white/22 bg-[#1A1A1D] px-4 py-2.5 text-[15px] text-white placeholder:text-white/35 transition-colors focus:border-[#C4161C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="membership-branch"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/72"
                  >
                    02 · Preferred Home Branch
                  </label>
                  <select
                    id="membership-branch"
                    value={draftBranchId}
                    onChange={(e) => setDraftBranchId(e.target.value)}
                    className="mt-2 block min-h-[48px] w-full rounded-[2px] border border-white/22 bg-[#1A1A1D] px-4 py-2.5 text-sm text-white transition-colors focus:border-[#C4161C]"
                  >
                    {MER_NELS_BRANCHES.map((branch) => (
                      <option key={branch.id} value={branch.id} className="bg-[#111111] text-white">
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="border border-[#FF6B6F]/45 bg-[#C4161C]/15 px-4 py-3 text-xs text-[#FFB3B5]"
                  >
                    {formError}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    data-cursor="magnetic"
                    data-testid="activate-membership-cta"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#C4161C] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-[#A51117] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>
                      {memberState.isMember
                        ? 'Update Demo Red Box Pass →'
                        : 'Activate Demo Red Box Pass →'}
                    </span>
                  </button>
                </div>

                {memberState.isMember && (
                  <div
                    data-testid="membership-active-summary"
                    className="flex flex-wrap items-center justify-between gap-3 border border-white/16 bg-white/[0.04] px-4 py-3.5 text-xs text-white/85"
                  >
                    <span>
                      Pass active for <strong className="text-white">{memberState.memberName}</strong> · synced to Pickup Configurator.
                    </span>
                    <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em]">
                      <button
                        type="button"
                        onClick={() => scrollToSection('#configurator', -56)}
                        className="text-[#FF8C90] underline-offset-4 hover:text-white hover:underline"
                      >
                        Apply in Order ↓
                      </button>
                      <button
                        type="button"
                        onClick={handleDeactivatePass}
                        className="text-white/55 hover:text-white"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                )}
              </form>

              <p className="mt-5 text-[12px] leading-relaxed text-white/58">
                Demonstration Only: no payment is processed and no live membership account is
                created. {PERSISTENT_ATTRIBUTION}
              </p>
            </div>
          </div>
        </div>

        {/* 5 Crisp Editorial Inclusions Strip (Full Width, Hairline Separated, Zero Pills) */}
        <div
          data-membership-inclusions-list
          className="mt-14 border-t border-white/15 pt-10 lg:mt-20"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#FF6B6F]">
              Included with Your ₱{MEMBERSHIP_FEE_PHP} / Year Founding Pass
            </p>
            <p className="font-mono text-[11px] text-white/55">
              05 Core Family &amp; Branch Privileges
            </p>
          </div>

          <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
            {RED_BOX_CLUB_INCLUSIONS.map((item) => (
              <li
                key={item.index}
                data-membership-inclusion
                className="border-t border-white/12 pt-4"
              >
                <span className="font-mono text-[11px] tabular-nums text-[#FF6B6F]">
                  {item.index}
                </span>
                <h3 className="mt-2 font-display text-[17px] font-normal leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.6] text-white/68">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
