import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, X } from 'lucide-react';
import { CakeCollectionSection } from './components/CakeCollectionSection';
import { CakeQuickViewModal } from './components/CakeQuickViewModal';
import { ChapterRail } from './components/ChapterRail';
import { ConfiguratorSection } from './components/ConfiguratorSection';
import { DedicationStudioSection } from './components/DedicationStudioSection';
import { EditorialFilmPlate } from './components/EditorialFilmPlate';
import { FoundersFullStoryPage } from './components/FoundersFullStoryPage';
import { FoundersSection } from './components/FoundersSection';
import type { DriveSyncState } from './components/GoogleDriveSyncBar';
import { Header, type HeaderAppView } from './components/Header';
import { KineticCursor } from './components/KineticCursor';
import { MembershipSection } from './components/MembershipSection';
import { OpeningSection } from './components/OpeningSection';
import { PickupClosingSection } from './components/PickupClosingSection';
import { PlaceBoardsSection } from './components/PlaceBoardsSection';
import { PriceListView } from './components/PriceListView';
import { CardstockGrain } from './components/motifs/BoxAperture';
import { MER_NELS_BRANCHES } from './data/branches';
import { CAKE_COLLECTION, type CakePlateItem } from './data/catalog';
import type { CarriedDedication } from './lib/dedicationLogic';
import {
  generateDemoMemberId,
  type RedBoxMemberState,
} from './lib/membershipBranchLogic';
import {
  getCachedDriveToken,
  initDriveAuth,
  signInWithGoogleDrive,
  signOutGoogleDrive,
} from './lib/googleDriveAuth';
import { loadCakesFromGoogleDrive } from './lib/googleDriveCakes';
import {
  scheduleScrollRefresh,
  scrollToSection,
  scrollToTopImmediate,
  setScrollLocked,
  useSmoothScroll,
  waitForFontsAndImagesThenRefresh,
} from './lib/motion';
import {
  formatWelcomeBackMessage,
  loadVisitorMemory,
  saveVisitorMemory,
} from './lib/visitorMemory';

type AppView = HeaderAppView;

function readInitialView(): AppView {
  if (typeof window === 'undefined') return 'story';
  if (window.location.hash === '#price-list') return 'price-list';
  if (window.location.hash === '#founders-story') return 'founders-story';
  return 'story';
}

function getCurtainLabel(view: AppView): string {
  if (view === 'price-list') return 'Full 21-Cake Price List';
  if (view === 'founders-story') return 'Founders Documentary & Sources';
  return 'The Los Baños Monograph';
}

export default function App() {
  const initialMemory = useMemo(() => loadVisitorMemory(), []);

  const [activeView, setActiveView] = useState<AppView>(readInitialView);
  const [curtainHeading, setCurtainHeading] = useState<string>(() =>
    getCurtainLabel(readInitialView())
  );
  const [openingSettled, setOpeningSettled] = useState<boolean>(() => readInitialView() !== 'story');
  const [welcomeBackDismissed, setWelcomeBackDismissed] = useState(false);

  const [cakes, setCakes] = useState<CakePlateItem[]>(() => [...CAKE_COLLECTION]);
  const [inspectedCake, setInspectedCake] = useState<CakePlateItem | null>(null);
  const [selectedCakeId, setSelectedCakeId] = useState<string>(CAKE_COLLECTION[0].id);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    CAKE_COLLECTION[0].availableSizes[0]
  );

  const [carriedDedication, setCarriedDedication] = useState<CarriedDedication | null>(
    () => initialMemory?.dedication ?? null
  );
  const [memberState, setMemberState] = useState<RedBoxMemberState>(() => {
    if (initialMemory?.member) {
      return initialMemory.member;
    }
    return {
      isMember: false,
      memberName: '',
      memberId: generateDemoMemberId('Elena Santos', MER_NELS_BRANCHES[0].id),
      homeBranchId: MER_NELS_BRANCHES[0].id,
      heartsCount: 0,
    };
  });

  // Only show Welcome Back pill if visitor actually arrived with saved data from a prior visit
  const [hadSavedOnArrival] = useState<boolean>(() =>
    Boolean(formatWelcomeBackMessage(initialMemory))
  );

  const [driveSyncState, setDriveSyncState] = useState<DriveSyncState>({
    user: null,
    isSyncing: false,
    hasSynced: false,
    folderName: null,
    matchedPhotoCount: 0,
    matchedDescriptionCount: 0,
    error: null,
  });

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const isTransitioningRef = useRef(false);
  const returnAnchorRef = useRef<string | undefined>(undefined);
  const driveObjectUrlsRef = useRef<string[]>([]);

  // Sync Lenis smooth scrolling on desktop / passive native scroll bridge on mobile
  useSmoothScroll();

  // Persist user's piped dedication & Red Box Club demo pass cleanly to localStorage
  useEffect(() => {
    saveVisitorMemory({
      dedication: carriedDedication,
      member: memberState,
    });
  }, [carriedDedication, memberState]);

  // Trigger ScrollTrigger.refresh() after webfonts and images finish loading
  useEffect(() => {
    return waitForFontsAndImagesThenRefresh();
  }, [activeView]);

  // Ensure scroll is always unlocked when entering a Solo Page
  useEffect(() => {
    if (activeView !== 'story') {
      setScrollLocked(false);
    }
  }, [activeView]);

  // Revoke any Google Drive Blob URLs cleanly on unmount
  useEffect(() => {
    return () => {
      for (const url of driveObjectUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      driveObjectUrlsRef.current = [];
    };
  }, []);

  const syncCakesWithToken = useCallback(
    async (accessToken: string, userObj = driveSyncState.user) => {
      setDriveSyncState((prev) => ({
        ...prev,
        user: userObj ?? prev.user,
        isSyncing: true,
        error: null,
      }));

      try {
        const result = await loadCakesFromGoogleDrive(accessToken, CAKE_COLLECTION);

        for (const url of driveObjectUrlsRef.current) {
          URL.revokeObjectURL(url);
        }
        driveObjectUrlsRef.current = result.objectUrls;

        setCakes(result.cakes);
        setDriveSyncState((prev) => ({
          ...prev,
          user: userObj ?? prev.user,
          isSyncing: false,
          hasSynced: true,
          folderName: result.folderName,
          matchedPhotoCount: result.matchedPhotoCount,
          matchedDescriptionCount: result.matchedDescriptionCount,
          error: null,
        }));
        scheduleScrollRefresh(120);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load the "complete 21 cakes" folder from Google Drive.';
        setDriveSyncState((prev) => ({
          ...prev,
          isSyncing: false,
          error: message,
        }));
      }
    },
    [driveSyncState.user]
  );

  useEffect(() => {
    return initDriveAuth(
      (user, token) => {
        setDriveSyncState((prev) => ({ ...prev, user }));
        void syncCakesWithToken(token, user);
      },
      () => {
        setDriveSyncState((prev) => ({
          ...prev,
          user: null,
        }));
      }
    );
  }, [syncCakesWithToken]);

  const handleDriveSignInAndSync = useCallback(async () => {
    setDriveSyncState((prev) => ({ ...prev, isSyncing: true, error: null }));
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      await syncCakesWithToken(accessToken, user);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or could not complete.';
      setDriveSyncState((prev) => ({
        ...prev,
        isSyncing: false,
        error: message,
      }));
    }
  }, [syncCakesWithToken]);

  const handleDriveResync = useCallback(async () => {
    const token = getCachedDriveToken();
    if (!token) {
      await handleDriveSignInAndSync();
      return;
    }
    await syncCakesWithToken(token);
  }, [handleDriveSignInAndSync, syncCakesWithToken]);

  const handleDriveSignOut = useCallback(async () => {
    await signOutGoogleDrive();
    for (const url of driveObjectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    driveObjectUrlsRef.current = [];
    setCakes([...CAKE_COLLECTION]);
    setDriveSyncState({
      user: null,
      isSyncing: false,
      hasSynced: false,
      folderName: null,
      matchedPhotoCount: 0,
      matchedDescriptionCount: 0,
      error: null,
    });
  }, []);

  /**
   * Bold Awwwards #C4161C Curtain Page Transition (0.75s, power4.inOut).
   * Supports Story <-> Solo Page 1 (#price-list) <-> Solo Page 2 (#founders-story).
   */
  const transitionToView = useCallback(
    (nextView: AppView, afterSwitch?: () => void) => {
      if (typeof window === 'undefined') {
        setActiveView(nextView);
        afterSwitch?.();
        return;
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const curtainEl = curtainRef.current;

      setCurtainHeading(getCurtainLabel(nextView));

      const commitViewChange = () => {
        setInspectedCake(null);
        setOpeningSettled(true);
        setScrollLocked(false);
        setActiveView(nextView);

        if (nextView === 'price-list') {
          if (window.location.hash !== '#price-list') {
            window.history.pushState(null, '', '#price-list');
          }
          scrollToTopImmediate();
        } else if (nextView === 'founders-story') {
          if (window.location.hash !== '#founders-story') {
            window.history.pushState(null, '', '#founders-story');
          }
          scrollToTopImmediate();
        } else {
          if (
            window.location.hash === '#price-list' ||
            window.location.hash === '#founders-story'
          ) {
            window.history.pushState(null, '', window.location.pathname + window.location.search);
          }
          if (!afterSwitch) {
            scrollToTopImmediate();
          }
        }
        afterSwitch?.();
        scheduleScrollRefresh(150);
      };

      if (nextView === activeView) {
        afterSwitch?.();
        return;
      }

      if (reduced || !curtainEl || isTransitioningRef.current) {
        commitViewChange();
        return;
      }

      isTransitioningRef.current = true;
      gsap.set(curtainEl, {
        display: 'flex',
        clipPath: 'inset(100% 0% 0% 0%)',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtainEl, { display: 'none' });
          isTransitioningRef.current = false;
        },
      });

      tl.to(curtainEl, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.375,
        ease: 'power4.inOut',
      })
        .add(() => {
          commitViewChange();
        })
        .to(curtainEl, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.375,
          ease: 'power4.inOut',
        });
    },
    [activeView]
  );

  // Sync browser back/forward and direct Solo Page hash navigation (#price-list, #founders-story)
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#price-list') {
        setOpeningSettled(true);
        setScrollLocked(false);
        setActiveView('price-list');
        scrollToTopImmediate();
      } else if (window.location.hash === '#founders-story') {
        setOpeningSettled(true);
        setScrollLocked(false);
        setActiveView('founders-story');
        scrollToTopImmediate();
      } else {
        setActiveView('story');
        scheduleScrollRefresh(140);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenPriceList = useCallback(() => {
    returnAnchorRef.current = '#collection';
    transitionToView('price-list');
  }, [transitionToView]);

  const handleOpenFoundersStory = useCallback(() => {
    returnAnchorRef.current = '#founders';
    transitionToView('founders-story');
  }, [transitionToView]);

  const handleReturnToStory = useCallback(
    (explicitHash?: string) => {
      const targetHash = explicitHash ?? returnAnchorRef.current;
      transitionToView('story', () => {
        if (targetHash) {
          window.setTimeout(() => {
            scrollToSection(targetHash, targetHash === '#opening' ? 0 : -56);
            scheduleScrollRefresh(160);
          }, 110);
        }
      });
    },
    [transitionToView]
  );

  const scrollToConfigurator = useCallback(() => {
    if (activeView !== 'story') {
      handleReturnToStory('#branches');
      return;
    }
    scrollToSection('#branches', -56);
  }, [activeView, handleReturnToStory]);

  const handleSelectForDemoOrder = useCallback(
    (cake: CakePlateItem, variant?: string) => {
      setSelectedCakeId(cake.id);
      setSelectedVariant(variant ?? cake.availableSizes[0]);
      if (activeView !== 'story') {
        handleReturnToStory('#configurator');
      } else {
        scrollToSection('#configurator', -56);
      }
    },
    [activeView, handleReturnToStory]
  );

  const handleCarryDedicationToOrder = useCallback(
    (dedication: CarriedDedication) => {
      setCarriedDedication(dedication);
      const rectangleCake = cakes.find((c) => c.id === 'rectangle-classic-9x13-inch');
      if (rectangleCake) {
        setSelectedCakeId(rectangleCake.id);
        setSelectedVariant(rectangleCake.availableSizes[0]);
      }
      scrollToSection('#configurator', -56);
    },
    [cakes]
  );

  const welcomeBackMessage = useMemo(
    () =>
      formatWelcomeBackMessage({
        dedication: carriedDedication,
        member: memberState,
      }),
    [carriedDedication, memberState]
  );

  const showWelcomeBackPill =
    activeView === 'story' &&
    openingSettled &&
    hadSavedOnArrival &&
    !welcomeBackDismissed &&
    Boolean(welcomeBackMessage);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Global Desktop Magnetic Kinetic Cursor Layer */}
      <KineticCursor />

      <Header
        activeView={activeView}
        onJumpToConfigurator={scrollToConfigurator}
        onOpenPriceList={handleOpenPriceList}
        onReturnToStory={handleReturnToStory}
      />

      {activeView === 'story' ? (
        <>
          <ChapterRail />
          <main>
            <OpeningSection
              skipIntroInitially={openingSettled}
              onFilmSettled={() => setOpeningSettled(true)}
            />
            <PlaceBoardsSection />
            <CakeCollectionSection
              cakes={cakes}
              driveSyncState={driveSyncState}
              onDriveSignInAndSync={handleDriveSignInAndSync}
              onDriveResync={handleDriveResync}
              onDriveSignOut={handleDriveSignOut}
              onInspectCake={setInspectedCake}
              onSelectForDemoOrder={handleSelectForDemoOrder}
              onOpenPriceList={handleOpenPriceList}
            />
            <FoundersSection onOpenFoundersStory={handleOpenFoundersStory} />
            <DedicationStudioSection
              onCarryDedicationToOrder={handleCarryDedicationToOrder}
            />
            <MembershipSection
              memberState={memberState}
              onUpdateMemberState={setMemberState}
            />
            <ConfiguratorSection
              cakes={cakes}
              selectedCakeId={selectedCakeId}
              selectedVariant={selectedVariant}
              onChangeSelection={(id, variant) => {
                setSelectedCakeId(id);
                setSelectedVariant(variant);
              }}
              carriedDedication={carriedDedication}
              onClearCarriedDedication={() => setCarriedDedication(null)}
              memberState={memberState}
            />
            <EditorialFilmPlate />
            <PickupClosingSection
              onOpenPriceList={handleOpenPriceList}
              onOpenFoundersStory={handleOpenFoundersStory}
            />
          </main>

          <CakeQuickViewModal
            cake={inspectedCake}
            onClose={() => setInspectedCake(null)}
            onSelectForDemoOrder={handleSelectForDemoOrder}
          />

          {/* Returning-Visitor Personal Memory Floating Editorial Pill */}
          {showWelcomeBackPill && welcomeBackMessage && (
            <aside
              data-testid="welcome-back-pill"
              aria-label="Saved visitor pass and dedication reminder"
              className="fixed right-4 bottom-16 left-4 z-40 mx-auto max-w-xl border border-black/14 bg-white/95 px-4 py-3 text-[#111111] shadow-xl shadow-black/12 backdrop-blur-sm sm:right-6 sm:bottom-16 sm:left-auto"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C4161C]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-relaxed text-[#111111]">
                    {welcomeBackMessage}
                  </p>
                  <button
                    type="button"
                    data-testid="welcome-back-jump-btn"
                    onClick={() => {
                      setWelcomeBackDismissed(true);
                      scrollToSection('#branches', -56);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4161C] hover:underline underline-offset-4"
                  >
                    <span>Jump to Your Pickup Pass</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  data-testid="welcome-back-dismiss-btn"
                  aria-label="Dismiss welcome back reminder"
                  onClick={() => setWelcomeBackDismissed(true)}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-[#575754] transition-colors hover:bg-black/5 hover:text-[#111111]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>
          )}
        </>
      ) : activeView === 'price-list' ? (
        <main>
          <PriceListView
            cakes={cakes}
            driveSyncState={driveSyncState}
            onDriveSignInAndSync={handleDriveSignInAndSync}
            onDriveResync={handleDriveResync}
            onDriveSignOut={handleDriveSignOut}
            onReturnToStory={() => handleReturnToStory('#collection')}
            onCustomizeCake={handleSelectForDemoOrder}
          />
        </main>
      ) : (
        <main>
          <FoundersFullStoryPage
            onReturnToStory={() => handleReturnToStory('#founders')}
            onOpenPriceList={handleOpenPriceList}
          />
        </main>
      )}

      {/* Awwwards #C4161C Full-Viewport Curtain Page Transition */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        data-testid="crimson-page-curtain"
        style={{ display: 'none' }}
        className="pointer-events-none fixed inset-0 z-[110] flex-col items-center justify-center bg-[#C4161C] text-white will-change-[clip-path]"
      >
        <CardstockGrain opacity={0.05} />
        <p className="relative z-10 font-mono text-[11px] uppercase tracking-[0.22em] text-white/80">
          Mer-Nel’s Cake House · Los Baños
        </p>
        <p className="relative z-10 mt-2 font-display text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl">
          {curtainHeading}
        </p>
      </div>
    </div>
  );
}
