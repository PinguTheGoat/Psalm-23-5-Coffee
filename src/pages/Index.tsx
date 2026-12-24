import { useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Preloader from '@/components/layout/Preloader';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import TastingFlight from '@/components/sections/TastingFlight';
import Menu from '@/components/sections/Menu';
import LoungeGallery from '@/components/sections/LoungeGallery';
import Community from '@/components/sections/Community';
import Visit from '@/components/sections/Visit';
import { ScrollCupStage } from '@/components/three/ScrollCupStage';
import { cupPose } from '@/components/three/cupScrollState';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

const FLIGHT_PEAKS = [0.25, 0.58, 0.90] as const;
const PRELOADER_SEEN_KEY = 'psalm235_preloader_seen';

function shouldSkipPreloaderInitial(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (window.location.hash && window.location.hash !== '#home') return true;
  try {
    return window.sessionStorage.getItem(PRELOADER_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

const Index = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const flightProgressBarRef = useRef<HTMLDivElement>(null);
  const lastFlightIndexRef = useRef(0);
  const hashHandledRef = useRef(false);
  const [activeFlightIndex, setActiveFlightIndex] = useState(0);
  const [cupStageActive, setCupStageActive] = useState(true);
  const [preloaderDone, setPreloaderDone] = useState<boolean>(shouldSkipPreloaderInitial);
  const lenis = useLenis();

  const handlePreloaderDone = useCallback(() => {
    try {
      window.sessionStorage.setItem(PRELOADER_SEEN_KEY, '1');
    } catch {
      // Ignore storage access errors in private contexts
    }
    setPreloaderDone(true);
  }, []);

  const handleSelectFlightDrink = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(FLIGHT_PEAKS.length - 1, index));
      const st = ScrollTrigger.getById('flight-master');
      if (!st) {
        lastFlightIndexRef.current = clampedIndex;
        setActiveFlightIndex(clampedIndex);
        return;
      }
      setCupStageActive(true);
      const targetProgress = FLIGHT_PEAKS[clampedIndex];
      const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);
      if (lenis) {
        lenis.scrollTo(targetY, {
          duration: 1.05,
          force: true,
          onComplete: () => {
            ScrollTrigger.update();
            lastFlightIndexRef.current = clampedIndex;
            setActiveFlightIndex(clampedIndex);
          },
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
        lastFlightIndexRef.current = clampedIndex;
        setActiveFlightIndex(clampedIndex);
      }
    },
    [lenis],
  );

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      if (!preloaderDone) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        // Set Hero resting pose
        gsap.set(cupPose, {
          x: 1.85,
          y: -0.22,
          z: 0,
          rotX: 0.08,
          rotY: -0.22,
          rotZ: -0.06,
          scale: 0.88,
          visibility: 1,
          flavor: 0,
          fill: 1,
          shakerProgress: 0,
          pourStream: 0,
        });

        // 1. Hero -> About: Cup glides from right hero stage to left story stage & rotates 360
        gsap.to(cupPose, {
          x: -1.85,
          y: 0.05,
          rotX: 0.08,
          rotY: Math.PI * 1.85,
          rotZ: 0.05,
          scale: 0.8,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'top 20%',
            scrub: true,
            refreshPriority: 4,
          },
        });

        // 2. About -> Tasting Flight: Cup glides to right tasting stage with front-facing logo
        gsap.to(cupPose, {
          x: 1.65,
          y: -0.38,
          rotX: 0.08,
          rotY: Math.PI * 1.94,
          rotZ: -0.03,
          scale: 0.8,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#flight',
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            refreshPriority: 3,
          },
        });

        // 3. Master 1:1 Scroll-Scrubbed Shaker Pour Timeline across Three Pours (3.0s normalized)
        const flightTl = gsap.timeline({
          scrollTrigger: {
            id: 'flight-master',
            trigger: '#flight',
            start: 'top top',
            end: '+=3000',
            pin: true,
            scrub: true,
            refreshPriority: 3,
            onUpdate: (self) => {
              if (flightProgressBarRef.current) {
                gsap.set(flightProgressBarRef.current, { scaleX: self.progress });
              }
              const next = Math.min(2, Math.floor(self.progress * 3));
              if (next !== lastFlightIndexRef.current) {
                lastFlightIndexRef.current = next;
                setActiveFlightIndex(next);
              }
            },
            onLeaveBack: () => {
              lastFlightIndexRef.current = 0;
              setActiveFlightIndex(0);
            },
          },
        });

        // Gentle front-facing sway across the entire flight
        flightTl.to(cupPose, { rotY: Math.PI * 2.08, rotZ: 0.03, duration: 3, ease: 'none' }, 0);

        // Pour 01 (0.00 -> 1.00): Love Psalm Signature Latte
        flightTl
          .to(cupPose, { fill: 0.08, duration: 0.08, ease: 'power2.in' }, 0)
          .to(cupPose, { shakerProgress: 1, duration: 0.14, ease: 'power3.out' }, 0.08)
          .to(cupPose, { pourStream: 1, duration: 0.07, ease: 'power2.out' }, 0.2)
          .to(cupPose, { fill: 1, duration: 0.48, ease: 'power1.inOut' }, 0.24)
          .to(cupPose, { pourStream: 0, duration: 0.07, ease: 'power2.in' }, 0.7)
          .to(cupPose, { shakerProgress: 0, duration: 0.15, ease: 'power3.in' }, 0.75);

        // Pour 02 (1.00 -> 2.00): Time Strawberry Matcha
        flightTl
          .to(cupPose, { fill: 0.08, duration: 0.1, ease: 'power2.in' }, 1.0)
          .to(cupPose, { flavor: 1, duration: 0.04, ease: 'none' }, 1.1)
          .to(cupPose, { shakerProgress: 1, duration: 0.14, ease: 'power3.out' }, 1.12)
          .to(cupPose, { pourStream: 1, duration: 0.07, ease: 'power2.out' }, 1.24)
          .to(cupPose, { fill: 1, duration: 0.46, ease: 'power1.inOut' }, 1.28)
          .to(cupPose, { pourStream: 0, duration: 0.07, ease: 'power2.in' }, 1.72)
          .to(cupPose, { shakerProgress: 0, duration: 0.14, ease: 'power3.in' }, 1.77);

        // Pour 03 (2.00 -> 3.00): Patience Mocha Latte
        flightTl
          .to(cupPose, { fill: 0.08, duration: 0.1, ease: 'power2.in' }, 2.0)
          .to(cupPose, { flavor: 2, duration: 0.04, ease: 'none' }, 2.1)
          .to(cupPose, { shakerProgress: 1, duration: 0.14, ease: 'power3.out' }, 2.12)
          .to(cupPose, { pourStream: 1, duration: 0.07, ease: 'power2.out' }, 2.24)
          .to(cupPose, { fill: 1, duration: 0.46, ease: 'power1.inOut' }, 2.28)
          .to(cupPose, { pourStream: 0, duration: 0.07, ease: 'power2.in' }, 2.72)
          .to(cupPose, { shakerProgress: 0, duration: 0.15, ease: 'power3.in' }, 2.77);

        // 4. Tasting Flight -> Menu: Cup exits gracefully downward, then pause 3D WebGL stage
        gsap.to(cupPose, {
          y: -3.2,
          scale: 0.01,
          visibility: 0,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#menu',
            start: 'top 95%',
            end: 'top 55%',
            scrub: true,
            refreshPriority: 2,
            onUpdate: (self) => {
              if (self.progress >= 0.99) setCupStageActive(false);
            },
            onLeave: () => setCupStageActive(false),
            onEnterBack: () => setCupStageActive(true),
          },
        });

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    },
    { dependencies: [preloaderDone], revertOnUpdate: true, scope: pageRef },
  );

  // Honor direct section hashes (e.g. /#menu, /#visit) once pins are measured
  useEffect(() => {
    if (!preloaderDone || hashHandledRef.current) return;
    const hash = window.location.hash;
    if (!hash || hash === '#home') {
      hashHandledRef.current = true;
      return;
    }

    hashHandledRef.current = true;
    const raf = requestAnimationFrame(() => {
      if (lenis) {
        lenis.scrollTo(hash, { offset: -80, immediate: true });
      } else {
        document.querySelector(hash)?.scrollIntoView();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [preloaderDone, lenis]);

  return (
    <div ref={pageRef} className="min-h-screen bg-background">
      {!preloaderDone && <Preloader onComplete={handlePreloaderDone} />}
      <ScrollCupStage active={cupStageActive || !preloaderDone} elevated={!preloaderDone} />
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <TastingFlight
          activeIndex={activeFlightIndex}
          progressBarRef={flightProgressBarRef}
          onSelectDrink={handleSelectFlightDrink}
        />
        <Menu />
        <LoungeGallery />
        <Community />
        <Visit />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
