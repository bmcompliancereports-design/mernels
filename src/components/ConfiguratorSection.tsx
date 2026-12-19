import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, Compass, Heart, MapPin, RotateCcw } from 'lucide-react';
import { PERSISTENT_ATTRIBUTION } from '../data/assets';
import {
  AREA_PRESETS,
  MER_NELS_BRANCHES,
  rankBranchesByDistance,
} from '../data/branches';
import type { CakePlateItem } from '../data/catalog';
import {
  buildDemoOrderSlip,
  formatPhpPrice,
  validateDemoOrder,
  type DemoOrderInput,
  type DemoOrderSlip,
} from '../lib/catalogLogic';
import {
  formatCombinedBoxNote,
  type CarriedDedication,
} from '../lib/dedicationLogic';
import {
  computeDemoOrderPricing,
  formatReadablePickupDate,
  getDefaultPickupDateIso,
  type RedBoxMemberState,
} from '../lib/membershipBranchLogic';
import { scrollToSection, useScene } from '../lib/motion';
import { liveMode, shopApi, type PaymentMode } from '../lib/shopApi';
import { ONLINE_PRICES, PICKUP_SLOTS, variantId } from '../lib/shopCatalogClient';
import { CakeStudyPlate } from './CakeStudyPlate';
import { LagunaSchematicMap } from './LagunaSchematicMap';
import { BoxAperture, CardstockGrain } from './motifs/BoxAperture';
import { MakilingRidgeline } from './motifs/MakilingRidgeline';

/** Earliest pickup the shop accepts: tomorrow, Manila time (the server checks the same rule). */
function manilaTomorrowIso(): string {
  return new Date(Date.now() + 8 * 3600_000 + 86400_000).toISOString().slice(0, 10);
}

const PICKUP_WINDOWS = [
  'Morning 9–11 AM',
  'Midday 12–3 PM',
  'Afternoon 3–6 PM',
] as const;

interface ConfiguratorSectionProps {
  cakes: readonly CakePlateItem[];
  selectedCakeId: string;
  selectedVariant: string;
  onChangeSelection: (cakeId: string, variant: string) => void;
  carriedDedication?: CarriedDedication | null;
  onClearCarriedDedication?: () => void;
  memberState: RedBoxMemberState;
}

export function ConfiguratorSection({
  cakes,
  selectedCakeId,
  selectedVariant,
  onChangeSelection,
  carriedDedication = null,
  onClearCarriedDedication,
  memberState,
}: ConfiguratorSectionProps) {
  const scopeRef = useRef<HTMLElement | null>(null);
  const branchPlateRef = useRef<HTMLDivElement | null>(null);
  const cakeThumbRef = useRef<HTMLDivElement | null>(null);
  const ticketRef = useRef<HTMLDivElement | null>(null);

  const activeCake = cakes.find((c) => c.id === selectedCakeId) ?? cakes[0];

  // Nearest-branch locator state
  const [activePresetId, setActivePresetId] = useState<string>(AREA_PRESETS[0].id);
  const [originCoord, setOriginCoord] = useState<{
    lat: number;
    lng: number;
    label: string;
  }>({
    lat: AREA_PRESETS[0].lat,
    lng: AREA_PRESETS[0].lng,
    label: AREA_PRESETS[0].label,
  });
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const rankedBranches = useMemo(
    () => rankBranchesByDistance(originCoord.lat, originCoord.lng, MER_NELS_BRANCHES),
    [originCoord.lat, originCoord.lng]
  );

  const [selectedBranchId, setSelectedBranchId] = useState<string>(MER_NELS_BRANCHES[0].id);
  const selectedBranch =
    rankedBranches.find((b) => b.id === selectedBranchId) ?? rankedBranches[0];

  // Order form state
  const [dedication, setDedication] = useState('');
  const [guestName, setGuestName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [pickupDate, setPickupDate] = useState<string>(() => getDefaultPickupDateIso());
  const [pickupWindow, setPickupWindow] = useState<string>(PICKUP_WINDOWS[0]);
  const [applyBirthdayPerk, setApplyBirthdayPerk] = useState<boolean>(false);
  const [errors, setErrors] = useState<Partial<Record<keyof DemoOrderInput, string>>>({});
  const [submittedSlip, setSubmittedSlip] = useState<DemoOrderSlip | null>(null);

  // Real orders: on when the shop server and database answer (otherwise the demo pass stays).
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('off');
  const [email, setEmail] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [orderErrors, setOrderErrors] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    liveMode().then((mode) => alive && setPaymentMode(mode));
    return () => {
      alive = false;
    };
  }, []);
  const isLive = paymentMode !== 'off';
  const isTestMoney = paymentMode !== 'paymongo-live';
  const minPickupDate = isLive ? manilaTomorrowIso() : getDefaultPickupDateIso();
  useEffect(() => {
    if (isLive) setPickupDate((current) => (current < manilaTomorrowIso() ? manilaTomorrowIso() : current));
  }, [isLive]);

  // Scroll-triggered chapter entrance
  useScene(scopeRef, ({ isMobile, isReduced }, gsapInstance) => {
    if (isReduced) {
      gsapInstance.set(['[data-config-heading-line]', '[data-config-rule]'], {
        clearProps: 'transform',
        opacity: 1,
        yPercent: 0,
        skewY: 0,
        scaleX: 1,
      });
      return;
    }

    const tl = gsapInstance.timeline({
      scrollTrigger: {
        trigger: '[data-config-header]',
        start: isMobile ? 'top 90%' : 'top 85%',
        toggleActions: 'play none none none',
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      '[data-config-heading-line]',
      { yPercent: isMobile ? 100 : 115, skewY: isMobile ? 3 : 3.5, opacity: 0 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: isMobile ? 0.85 : 0.9,
        stagger: 0.08,
        ease: 'power4.out',
      },
      0
    ).fromTo(
      '[data-config-rule]',
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.95,
        ease: 'power3.out',
        transformOrigin: 'left center',
      },
      0.16
    );
  });

  // Sync size/variant whenever selected cake changes externally
  useEffect(() => {
    if (!activeCake.availableSizes.includes(selectedVariant)) {
      onChangeSelection(activeCake.id, activeCake.availableSizes[0]);
    }
  }, [activeCake, selectedVariant, onChangeSelection]);

  // Carry over piped dedication from Chapter 05 Dedication Studio smoothly
  useEffect(() => {
    if (!carriedDedication) return;
    setDedication(
      formatCombinedBoxNote(carriedDedication.line1, carriedDedication.line2, 48)
    );
    setSubmittedSlip(null);
    setErrors({});
  }, [carriedDedication]);

  // Sync Red Box Club Member Name & Home Branch seamlessly when pass is activated in Chapter 06
  useEffect(() => {
    if (!memberState.isMember) return;
    setGuestName((prev) => (prev.trim().length === 0 ? memberState.memberName : prev));
    if (memberState.homeBranchId) {
      setSelectedBranchId(memberState.homeBranchId);
    }
  }, [memberState.isMember, memberState.memberName, memberState.homeBranchId]);

  // Crisp clip-path aperture refresh on active branch detail plate
  useEffect(() => {
    const plateEl = branchPlateRef.current;
    if (!plateEl) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set(plateEl, { clearProps: 'clipPath,transform', opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      plateEl,
      { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.35 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.45,
        ease: 'power3.out',
      }
    );
    return () => {
      tween.kill();
    };
  }, [selectedBranch.id]);

  // Crisp aperture thumbnail crossfade when switching selected cake
  useEffect(() => {
    const thumbEl = cakeThumbRef.current;
    if (!thumbEl) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set(thumbEl, { clearProps: 'clipPath,transform', opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      thumbEl,
      { clipPath: 'inset(6% 6% 6% 6%)', scale: 1.05, opacity: 0.45 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        opacity: 1,
        duration: 0.48,
        ease: 'power3.out',
      }
    );
    return () => {
      tween.kill();
    };
  }, [activeCake.id]);

  // Dramatic clip-path + scale pop unfold when Demo Pickup Pass ticket generates
  useEffect(() => {
    if (!submittedSlip) return;
    const el = ticketRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set(el, { clearProps: 'clipPath,transform', opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      el,
      { clipPath: 'inset(0% 0% 100% 0%)', scale: 0.96, opacity: 0 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        opacity: 1,
        duration: 0.72,
        ease: 'power4.out',
      }
    );
    return () => {
      tween.kill();
    };
  }, [submittedSlip]);

  const handleAreaPresetClick = (preset: (typeof AREA_PRESETS)[number]) => {
    setActivePresetId(preset.id);
    setOriginCoord({ lat: preset.lat, lng: preset.lng, label: preset.label });
    setGeoStatus(null);
    const ranked = rankBranchesByDistance(preset.lat, preset.lng, MER_NELS_BRANCHES);
    if (ranked[0]) {
      setSelectedBranchId(ranked[0].id);
    }
  };

  const handleDetectNearest = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus(
        'Location detection is unavailable in this browser. Choose an area preset below to rank branches instantly.'
      );
      return;
    }

    setIsLocating(true);
    setGeoStatus('Detecting your nearest Mer-Nel’s branch...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setActivePresetId('geolocation');
        setOriginCoord({
          lat: latitude,
          lng: longitude,
          label: 'Your Location',
        });
        const ranked = rankBranchesByDistance(latitude, longitude, MER_NELS_BRANCHES);
        if (ranked[0]) {
          setSelectedBranchId(ranked[0].id);
          setGeoStatus(
            `Nearest branch located: ${ranked[0].shortName} (${ranked[0].distanceKm} km away).`
          );
        }
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setGeoStatus(
          'Location permission declined or unavailable — select any Laguna or Batangas area chip below to calculate nearest distance.'
        );
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
    );
  };

  const handleCakeChange = (nextId: string) => {
    const nextCake = cakes.find((c) => c.id === nextId) ?? cakes[0];
    onChangeSelection(nextCake.id, nextCake.availableSizes[0]);
    setSubmittedSlip(null);
    setErrors({});
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input: DemoOrderInput = {
      cakeId: activeCake.id,
      sizeOrVariant: selectedVariant,
      dedication,
      guestName,
      contactNumber,
      pickupWindow,
    };

    const result = validateDemoOrder(input, cakes);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    if (isLive) {
      void placeRealOrder();
      return;
    }
    setSubmittedSlip(buildDemoOrderSlip(input, cakes));
  };

  const placeRealOrder = async () => {
    setOrderErrors([]);
    if (!onlinePrice) {
      setOrderErrors(['This size has a counter price only. Please order it at the branch.']);
      return;
    }
    if (!privacyAccepted) {
      setOrderErrors(['Please agree to the privacy notice.']);
      return;
    }
    setPlacing(true);
    const r = await shopApi.placeOrder({
      lines: [
        { productId: activeCake.id, variantId: variantId(selectedVariant), qty: 1, occasion: '', greeting: dedication.trim() },
      ],
      branchId: selectedBranch.id,
      pickupDate,
      pickupTime: PICKUP_SLOTS.find((slot) => slot.label === pickupWindow)?.code ?? '',
      name: guestName.trim(),
      mobile: contactNumber,
      email: email.trim(),
      privacyAccepted,
    });
    setPlacing(false);
    if (!r.ok) {
      setOrderErrors(r.errors);
      return;
    }
    // Test checkout stays on this site; PayMongo's checkout page is on its own domain.
    const hashAt = r.data.payUrl.indexOf('#/pay/mock/');
    if (r.data.mode === 'mock' && hashAt >= 0) window.location.hash = r.data.payUrl.slice(hashAt + 1);
    else window.location.href = r.data.payUrl;
  };

  const handleReset = () => {
    setSubmittedSlip(null);
    setDedication('');
    setGuestName(memberState.isMember ? memberState.memberName : '');
    setContactNumber('');
    setPickupDate(getDefaultPickupDateIso());
    setPickupWindow(PICKUP_WINDOWS[0]);
    setApplyBirthdayPerk(false);
    setErrors({});
    onClearCarriedDedication?.();
  };

  const verifiedPrice = formatPhpPrice(activeCake.pricePhp, activeCake.priceLabel);
  const onlinePrice: number | undefined = ONLINE_PRICES[activeCake.id]?.[selectedVariant];
  const pricing = computeDemoOrderPricing(
    activeCake.pricePhp,
    applyBirthdayPerk,
    memberState.isMember
  );

  return (
    <section
      ref={scopeRef}
      id="configurator"
      aria-label="Chapter 06: Order and Nearest Branch Pickup Locator"
      className="relative overflow-x-clip bg-[#F9F9F7] py-20 text-[#111111] lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Chapter 07 Header */}
        <div data-config-header className="pb-10">
          <div className="overflow-hidden">
            <p
              data-config-heading-line
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C4161C] will-change-transform"
            >
              Chapter 06 · Order &amp; Nearest Branch Pickup · Concept Demo
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                className="font-display text-[clamp(2.15rem,3.9vw,3.55rem)] font-normal leading-[1.08] tracking-[-0.025em] text-[#111111]"
                style={{ textWrap: 'balance' }}
              >
                <span className="block overflow-hidden pb-2 -mb-2">
                  <span data-config-heading-line className="block will-change-transform">
                    Nearest Branch &amp; Pickup Pass
                  </span>
                </span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md text-[14px] leading-[1.68] text-[#575754]">
                Find the closest Mer-Nel’s counter across Laguna and Batangas, review your piped
                dedication and Red Box Club privileges, and generate a demonstration pickup pass.
              </p>
            </div>
          </div>

          <div
            data-config-rule
            aria-hidden="true"
            className="mt-8 h-px w-full bg-black/12"
          />
        </div>

        {/* PART A: SMART NEAREST-BRANCH FINDER & LAGUNA–BATANGAS SCHEMATIC MAP */}
        <div id="branches" className="scroll-mt-20">
          {/* Finder Toolbar */}
          <div className="flex flex-col gap-4 border border-black/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4161C]">
                  Smart Nearest-Branch Locator
                </p>
                <p className="mt-1 text-sm text-[#575754]">
                  Detect your location or tap your area to rank all 6 verified Laguna &amp; Batangas
                  pickup hubs by distance.
                </p>
              </div>

              <button
                type="button"
                data-cursor="magnetic"
                data-testid="detect-nearest-branch-btn"
                onClick={handleDetectNearest}
                disabled={isLocating}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#111111] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#C4161C] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isLocating ? 'Locating...' : 'Detect My Nearest Branch'}</span>
              </button>
            </div>

            {/* One-Click Area Presets */}
            <div className="flex flex-wrap items-center gap-2 border-t border-black/8 pt-4">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#575754]">
                Quick Area:
              </span>
              {AREA_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`area-chip-${preset.id}`}
                    aria-pressed={isSelected}
                    onClick={() => handleAreaPresetClick(preset)}
                    className={`min-h-[38px] rounded-[2px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-[#C4161C] bg-[#C4161C] text-white'
                        : 'border-black/14 bg-[#F9F9F7] text-[#111111] hover:border-[#C4161C] hover:text-[#C4161C]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {geoStatus && (
              <p
                role="status"
                data-testid="geo-status-note"
                className="border-t border-black/8 pt-3 text-xs text-[#575754]"
              >
                {geoStatus}
              </p>
            )}
          </div>

          {/* 12-Col Split: Schematic Map + Active Branch Plate Left, 6 Ranked Branches Right */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left 7 Cols: Laguna-Batangas SVG Schematic Map + Active Branch Detail Plate */}
            <div className="lg:col-span-7">
              <BoxAperture
                tickTone="red"
                tickSize={14}
                innerClassName="border border-black/10 bg-white"
              >
                <LagunaSchematicMap
                  branches={rankedBranches}
                  selectedBranchId={selectedBranch.id}
                  originCoord={originCoord}
                  onSelectBranch={(id) => setSelectedBranchId(id)}
                />

                {/* Active Branch Aperture Detail Plate */}
                <div
                  ref={branchPlateRef}
                  data-testid="active-branch-detail-plate"
                  className="border-t border-black/10 bg-white p-5 sm:p-6 will-change-[clip-path]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                      <span className="text-[#C4161C]">Selected Pickup Hub</span>
                      {selectedBranch.isNearest && (
                        <>
                          <span aria-hidden="true" className="text-black/30">
                            ·
                          </span>
                          <span className="font-semibold text-[#C4161C]">NEAREST</span>
                        </>
                      )}
                      {selectedBranch.hasExpressLane && (
                        <>
                          <span aria-hidden="true" className="text-black/30">
                            ·
                          </span>
                          <span className="text-[#111111]">
                            Red Box Club Express Lane Available
                          </span>
                        </>
                      )}
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums text-[#111111]">
                      {selectedBranch.distanceKm.toFixed(1)} km from {originCoord.label}
                    </span>
                  </div>

                  <h3
                    data-testid="active-branch-name"
                    className="mt-2 font-display text-2xl font-normal text-[#111111]"
                  >
                    {selectedBranch.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#575754]">
                    {selectedBranch.address}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-black/8 pt-3.5 font-mono text-[11px] tabular-nums text-[#575754]">
                    <span>Hours: {selectedBranch.hours}</span>
                    {selectedBranch.phone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Tel: {selectedBranch.phone}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedBranch.lat.toFixed(4)}°N, {selectedBranch.lng.toFixed(4)}°E
                    </span>
                  </div>
                </div>
              </BoxAperture>
            </div>

            {/* Right 5 Cols: Ranked 6-Branch Directory */}
            <div className="lg:col-span-5">
              <div className="flex items-baseline justify-between border-b border-black/12 pb-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#575754]">
                  Ranked Pickup Branches (Nearest First)
                </p>
                <span className="font-mono text-[11px] tabular-nums text-[#111111]">
                  06 Locations
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Select Mer-Nel’s pickup branch"
                className="divide-y divide-black/10 border-b border-black/10 bg-white"
              >
                {rankedBranches.map((branch, idx) => {
                  const isSelected = branch.id === selectedBranch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-testid={`branch-card-${branch.id}`}
                      onClick={() => setSelectedBranchId(branch.id)}
                      className={`block w-full px-4 py-4 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#C4161C]/[0.05] ring-1 ring-inset ring-[#C4161C]'
                          : 'bg-white hover:bg-[#F9F9F7]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="flex min-w-0 items-baseline gap-2">
                          <span className="font-mono text-[10px] tabular-nums text-[#575754]">
                            0{idx + 1}
                          </span>
                          <span className="truncate font-display text-[17px] font-normal text-[#111111]">
                            {branch.shortName}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
                          {branch.isNearest && (
                            <span
                              data-testid="nearest-branch-tag"
                              className="rounded-[2px] bg-[#C4161C] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white"
                            >
                              NEAREST
                            </span>
                          )}
                          <span className="text-[#111111]">
                            {branch.distanceKm.toFixed(1)} km
                          </span>
                        </div>
                      </div>

                      <p className="mt-1 line-clamp-1 pl-6 text-xs text-[#575754]">
                        {branch.address}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 pl-6 font-mono text-[10px] text-[#575754]">
                        <span className="tabular-nums">{branch.hours}</span>
                        {branch.hasExpressLane && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#C4161C]">Express Lane</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* PART B: UNIFIED END-TO-END DEMO RESERVATION ("YOUR RED BOX PICKUP PASS") */}
        <div className="mt-16 border-t border-black/15 pt-14">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#C4161C]">
                Unified Demonstration Order
              </p>
              <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-normal leading-[1.1] tracking-[-0.02em] text-[#111111]">
                Your Red Box Pickup Pass
              </h3>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]">
              {selectedBranch.shortName} · {selectedBranch.distanceKm.toFixed(1)} km
            </p>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left 5 Cols: Cake Studio Preview Plate with Aperture Crossfade */}
            <div className="lg:col-span-5">
              <BoxAperture tickTone="red" tickSize={14} showGrainOnBorder>
                <div
                  ref={cakeThumbRef}
                  className="relative aspect-square w-full overflow-hidden bg-white flex items-center justify-center will-change-[clip-path,transform]"
                >
                  <MakilingRidgeline
                    className="absolute inset-x-0 bottom-2 w-full"
                    opacity={0.12}
                    showSecondaryContours={false}
                  />
                  <CakeStudyPlate cake={activeCake} />
                </div>
              </BoxAperture>

              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h4 className="font-display text-2xl font-normal text-[#111111]">
                    {activeCake.name}
                  </h4>
                  {verifiedPrice && (
                    <span className="font-mono text-sm font-medium tabular-nums text-[#C4161C]">
                      {verifiedPrice}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#575754]">
                  {activeCake.editorialNote}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#575754] tabular-nums">
                  <span>Format: {selectedVariant}</span>
                  <span aria-hidden="true">·</span>
                  <span>KEEP REFRIGERATED</span>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Unified Form OR Unfolded Editorial Pickup Pass Ticket */}
            <div className="lg:col-span-7">
              {submittedSlip ? (
                <div
                  ref={ticketRef}
                  data-testid="demo-order-slip"
                  className="relative overflow-hidden border border-[#C4161C]/40 bg-white shadow-[0_24px_60px_-28px_rgba(17,17,17,0.22)] will-change-[clip-path,transform]"
                >
                  {/* Signature Crimson Red-Box Top Archival Band */}
                  <div className="relative bg-[#C4161C] px-6 py-5 text-white sm:px-8">
                    <CardstockGrain opacity={0.05} />
                    <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Your Red Box Pickup Pass · Prepared</span>
                        </p>
                        <h4 className="mt-1.5 font-display text-3xl font-normal text-white">
                          {submittedSlip.cakeName}
                        </h4>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/75">
                          Pass Reference
                        </p>
                        <p
                          data-testid="ticket-reference-code"
                          className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white"
                        >
                          {submittedSlip.referenceCode}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Ticket Body */}
                  <div className="p-6 sm:p-8">
                    {/* If piped dedication was carried over, render miniature chocolate script plate */}
                    {carriedDedication && (
                      <div className="mb-6 rounded-[2px] bg-[#24120B] px-5 py-4 text-center shadow-inner">
                        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/60">
                          Hand-Piped Dedication · {carriedDedication.icingColorLabel}
                        </p>
                        {carriedDedication.line1 && (
                          <p
                            className="leading-tight"
                            style={{
                              fontFamily: 'var(--font-icing)',
                              fontSize: '1.6rem',
                              color: carriedDedication.icingColorHex,
                              textShadow: '0px 1.5px 3px rgba(10,4,2,0.8)',
                            }}
                          >
                            {carriedDedication.line1}
                          </p>
                        )}
                        {carriedDedication.line2 && (
                          <p
                            className="mt-0.5 leading-tight"
                            style={{
                              fontFamily: 'var(--font-icing)',
                              fontSize: '1.25rem',
                              color: carriedDedication.icingColorHex,
                              textShadow: '0px 1.5px 3px rgba(10,4,2,0.8)',
                            }}
                          >
                            {carriedDedication.line2}
                          </p>
                        )}
                      </div>
                    )}

                    <dl className="divide-y divide-black/10 text-sm">
                      <div className="flex flex-wrap justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Pickup Branch
                        </dt>
                        <dd className="max-w-md text-right text-[#111111]">
                          <span className="block font-medium">{selectedBranch.name}</span>
                          <span className="mt-0.5 block text-xs text-[#575754]">
                            {selectedBranch.address}
                          </span>
                        </dd>
                      </div>

                      <div className="flex justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Pickup Date &amp; Window
                        </dt>
                        <dd className="text-right font-mono text-xs tabular-nums text-[#111111]">
                          {formatReadablePickupDate(pickupDate)} · {submittedSlip.pickupWindow}
                        </dd>
                      </div>

                      <div className="flex justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Format / Variant
                        </dt>
                        <dd className="font-medium tabular-nums text-[#111111]">
                          {submittedSlip.sizeOrVariant}
                        </dd>
                      </div>

                      <div className="flex justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Guest Name &amp; Contact
                        </dt>
                        <dd className="text-right text-[#111111]">
                          <span className="block font-medium">{submittedSlip.guestName}</span>
                          <span className="mt-0.5 block font-mono text-xs tabular-nums text-[#575754]">
                            {submittedSlip.contactNumber}
                          </span>
                        </dd>
                      </div>

                      {submittedSlip.dedication && (
                        <div className="flex justify-between gap-4 py-3">
                          <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                            Box Dedication
                          </dt>
                          <dd className="text-right italic text-[#111111]">
                            “{submittedSlip.dedication}”
                          </dd>
                        </div>
                      )}

                      <div className="flex justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Red Box Club &amp; Demo Total
                        </dt>
                        <dd className="text-right">
                          <span className="block font-mono text-xs font-semibold tabular-nums text-[#111111]">
                            {pricing.totalDisplayLabel}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#575754]">
                            {pricing.perkNote}
                          </span>
                          {pricing.heartsEarned > 0 && (
                            <span
                              data-testid="ticket-hearts-earned"
                              className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4161C]"
                            >
                              <Heart className="h-3 w-3 fill-[#C4161C]" aria-hidden="true" />
                              <span>
                                +1 Crimson Heart Earned
                                {memberState.isMember ? ` · ${memberState.memberId}` : ''}
                              </span>
                            </span>
                          )}
                        </dd>
                      </div>

                      <div className="flex justify-between gap-4 py-3">
                        <dt className="font-mono text-xs uppercase tracking-[0.08em] text-[#575754]">
                          Box Handling
                        </dt>
                        <dd className="font-mono text-xs text-[#C4161C]">
                          {submittedSlip.careNote}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-6 border-t border-black/10 pt-4 text-xs leading-relaxed text-[#575754]">
                      Demonstration Pickup Pass Only · {PERSISTENT_ATTRIBUTION}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setSubmittedSlip(null)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[2px] border border-black/20 bg-white px-5 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
                      >
                        Edit Pickup Pass
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-transparent px-4 py-2.5 text-xs font-medium text-[#575754] transition-colors hover:text-[#111111]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset Form</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-7 border border-black/10 bg-white p-6 sm:p-8"
                >
                  {/* Carried-Over Piped Dedication from Chapter 05 Dedication Studio */}
                  {carriedDedication && (
                    <div
                      data-testid="configurator-carried-dedication"
                      className="border border-[#C4161C]/30 bg-[#F9F9F7] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C4161C]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 rounded-full border border-black/25"
                            style={{ backgroundColor: carriedDedication.icingColorHex }}
                          />
                          <span>
                            Carried from Dedication Studio · {carriedDedication.icingColorLabel}
                          </span>
                        </p>
                        <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.12em]">
                          <button
                            type="button"
                            onClick={() => scrollToSection('#dedication-studio', -72)}
                            className="text-[#111111] underline-offset-4 hover:text-[#C4161C] hover:underline whitespace-nowrap"
                          >
                            Edit in Dedication Studio ↑
                          </button>
                          {onClearCarriedDedication && (
                            <button
                              type="button"
                              onClick={onClearCarriedDedication}
                              className="text-[#575754] hover:text-[#111111]"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex-1 rounded-[2px] bg-[#24120B] px-4 py-3 text-center shadow-inner">
                          {carriedDedication.line1 && (
                            <p
                              className="leading-tight"
                              style={{
                                fontFamily: 'var(--font-icing)',
                                fontSize: '1.45rem',
                                color: carriedDedication.icingColorHex,
                                textShadow: '0px 1.5px 3px rgba(10,4,2,0.8)',
                              }}
                            >
                              {carriedDedication.line1}
                            </p>
                          )}
                          {carriedDedication.line2 && (
                            <p
                              className="mt-0.5 leading-tight"
                              style={{
                                fontFamily: 'var(--font-icing)',
                                fontSize: '1.15rem',
                                color: carriedDedication.icingColorHex,
                                textShadow: '0px 1.5px 3px rgba(10,4,2,0.8)',
                              }}
                            >
                              {carriedDedication.line2}
                            </p>
                          )}
                        </div>

                        <div className="sm:max-w-[210px] sm:text-right">
                          <p className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#C4161C]">
                            {carriedDedication.meaningEra}
                          </p>
                          <p className="mt-1 text-xs leading-snug text-[#575754]">
                            {carriedDedication.meaningTitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 1: Select Cake */}
                  <div>
                    <label
                      htmlFor="demo-cake-select"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]"
                    >
                      01 · Select Cake (21 Verified Plates)
                    </label>
                    <select
                      id="demo-cake-select"
                      value={activeCake.id}
                      onChange={(e) => handleCakeChange(e.target.value)}
                      className="mt-2 block min-h-[46px] w-full rounded-[2px] border border-black/18 bg-white px-3.5 py-2.5 text-sm text-[#111111] transition-colors focus:border-[#C4161C]"
                    >
                      {cakes.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.index} — {item.name} ({item.sizeLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Format / Variant */}
                  <fieldset>
                    <legend className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]">
                      02 · Format / Variant
                    </legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {activeCake.availableSizes.map((size) => {
                        const active = selectedVariant === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => onChangeSelection(activeCake.id, size)}
                            aria-pressed={active}
                            className={`min-h-[40px] rounded-[2px] border px-3.5 py-2 text-xs font-medium tabular-nums transition-colors ${
                              active
                                ? 'border-[#C4161C] bg-[#C4161C] text-white'
                                : 'border-black/16 bg-white text-[#111111] hover:border-[#C4161C]'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Step 3: Box Dedication Note */}
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="demo-dedication"
                        className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]"
                      >
                        03 · Box Dedication Note (Optional)
                      </label>
                      <span className="font-mono text-[11px] tabular-nums text-[#575754]">
                        {dedication.length}/48
                      </span>
                    </div>
                    <input
                      id="demo-dedication"
                      type="text"
                      maxLength={48}
                      value={dedication}
                      onChange={(e) => setDedication(e.target.value)}
                      placeholder="e.g., Happy Birthday, or Happy Graduation!"
                      className="mt-2 block min-h-[46px] w-full rounded-[2px] border border-black/18 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black/35 focus:border-[#C4161C]"
                    />
                    {errors.dedication && (
                      <p role="alert" className="mt-1.5 text-xs text-[#C4161C]">
                        {errors.dedication}
                      </p>
                    )}
                  </div>

                  {/* Step 4: Selected Nearest Branch + Date + Express Pickup Window */}
                  <div className="border-t border-black/10 pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]">
                        04 · Pickup Branch, Date &amp; Express Window
                      </p>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#111111]">
                        <MapPin className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
                        <span>{selectedBranch.shortName}</span>
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor="demo-pickup-date"
                          className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]"
                        >
                          Pickup Date
                        </label>
                        <input
                          id="demo-pickup-date"
                          type="date"
                          value={pickupDate}
                          min={minPickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-[2px] border border-black/18 bg-white px-3 py-2 font-mono text-xs tabular-nums text-[#111111] focus:border-[#C4161C]"
                        />
                      </div>

                      <fieldset className="sm:col-span-7">
                        <legend className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#575754]">
                          Express Pickup Window
                        </legend>
                        <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {PICKUP_WINDOWS.map((win) => {
                            const active = pickupWindow === win;
                            return (
                              <button
                                key={win}
                                type="button"
                                onClick={() => setPickupWindow(win)}
                                aria-pressed={active}
                                className={`min-h-[44px] rounded-[2px] border px-2.5 py-2 text-center font-mono text-[11px] tabular-nums transition-colors whitespace-nowrap ${
                                  active
                                    ? 'border-[#C4161C] bg-[#C4161C] text-white'
                                    : 'border-black/16 bg-white text-[#111111] hover:border-[#C4161C]'
                                }`}
                              >
                                {win}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>
                  </div>

                  {/* Step 5: Red Box Club Perk Panel */}
                  <div
                    data-testid="configurator-club-perk-panel"
                    className="border border-black/12 bg-[#F9F9F7] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-[0.13em] text-[#111111]">
                        05 · Red Box Club Privileges
                      </p>
                      {memberState.isMember ? (
                        <span
                          data-testid="configurator-member-active-badge"
                          className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#C4161C]"
                        >
                          Active Pass · {memberState.memberName} ({memberState.memberId})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => scrollToSection('#membership', -56)}
                          className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4161C] underline-offset-4 hover:underline"
                        >
                          Activate ₱199 Demo Pass ↑
                        </button>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-[#111111]">
                        <input
                          type="checkbox"
                          data-testid="birthday-perk-toggle"
                          checked={applyBirthdayPerk}
                          onChange={(e) => setApplyBirthdayPerk(e.target.checked)}
                          className="h-4 w-4 accent-[#C4161C]"
                        />
                        <span>Apply Demo 10% Birthday Perk</span>
                      </label>

                      {pricing.heartsEarned > 0 && (
                        <span
                          data-testid="configurator-hearts-earned"
                          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#C4161C]"
                        >
                          <Heart className="h-3 w-3 fill-[#C4161C]" aria-hidden="true" />
                          <span>+1 Crimson Heart Earned</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-black/10 pt-3">
                      <span className="text-xs text-[#575754]">{pricing.perkNote}</span>
                      <span
                        data-testid="configurator-demo-total"
                        className="font-mono text-xs font-semibold tabular-nums text-[#111111]"
                      >
                        {pricing.totalDisplayLabel}
                      </span>
                    </div>
                  </div>

                  {isLive && (
                    <div data-testid="live-order-panel" className="border border-[#C4161C]/40 bg-[#F9F9F7] p-4 sm:p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C4161C]">
                          Pay online · GCash, Maya or card
                        </p>
                        <span data-testid="live-order-price" className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
                          {onlinePrice ? `₱${onlinePrice.toLocaleString('en-US')}` : 'Counter price only'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#575754]">
                        {onlinePrice
                          ? 'One cake per order. Pay now to hold your pickup slot; the Red Box perk above is a demo and is not deducted.'
                          : 'This size cannot be paid online yet. Choose another size or order at the branch counter.'}
                      </p>
                      {isTestMoney && (
                        <p data-testid="test-mode-banner" className="mt-3 border border-dashed border-[#C4161C] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#C4161C]">
                          Test mode · concept by G. Studio · no real money is charged and Mer-Nel’s does not receive this order
                        </p>
                      )}
                    </div>
                  )}

                  {/* Step 6: Guest Name & Contact */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="demo-guest-name"
                        className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]"
                      >
                        06 · Guest Name
                      </label>
                      <input
                        id="demo-guest-name"
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Full name"
                        aria-invalid={Boolean(errors.guestName)}
                        className="mt-2 block min-h-[46px] w-full rounded-[2px] border border-black/18 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black/35 focus:border-[#C4161C]"
                      />
                      {errors.guestName && (
                        <p role="alert" className="mt-1.5 text-xs text-[#C4161C]">
                          {errors.guestName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="demo-contact"
                        className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]"
                      >
                        07 · Contact Number
                      </label>
                      <input
                        id="demo-contact"
                        type="tel"
                        required
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="09XX XXX XXXX"
                        aria-invalid={Boolean(errors.contactNumber)}
                        className="mt-2 block min-h-[46px] w-full rounded-[2px] border border-black/18 bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#111111] placeholder:text-black/35 focus:border-[#C4161C]"
                      />
                      {errors.contactNumber && (
                        <p role="alert" className="mt-1.5 text-xs text-[#C4161C]">
                          {errors.contactNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {isLive && (
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label
                          htmlFor="live-email"
                          className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#575754]"
                        >
                          08 · Email for the receipt (optional)
                        </label>
                        <input
                          id="live-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 block min-h-[46px] w-full rounded-[2px] border border-black/18 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black/35 focus:border-[#C4161C]"
                        />
                      </div>
                      <label className="flex items-start gap-3 text-xs leading-relaxed text-[#575754]">
                        <input
                          type="checkbox"
                          data-testid="privacy-consent"
                          checked={privacyAccepted}
                          onChange={(e) => setPrivacyAccepted(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#C4161C]"
                        />
                        <span>
                          I agree that Mer-Nel’s may use my name, mobile number and email only to prepare and hand
                          over this order (Data Privacy Act of 2012).
                        </span>
                      </label>
                    </div>
                  )}

                  {orderErrors.length > 0 && (
                    <div role="alert" data-testid="live-order-errors" className="border-l-2 border-[#C4161C] pl-3 text-xs text-[#C4161C]">
                      {orderErrors.map((err) => (
                        <p key={err}>{err}</p>
                      ))}
                    </div>
                  )}

                  {/* Submit Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">
                    <p className="max-w-sm text-xs leading-relaxed text-[#575754]">
                      {isLive
                        ? 'You will pay on the next screen. Your pickup slot is held for 30 minutes while you pay.'
                        : 'Demonstration only. No real payment or counter reservation is placed.'}
                    </p>
                    <button
                      type="submit"
                      data-cursor="magnetic"
                      data-testid="generate-pickup-pass-cta"
                      disabled={placing}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] bg-[#C4161C] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#A51117] disabled:opacity-50"
                    >
                      {isLive ? (placing ? 'Reserving…' : 'Reserve & Pay →') : 'Generate Demo Pickup Pass →'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
