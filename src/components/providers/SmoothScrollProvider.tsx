import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

interface SmoothScrollProviderProps {
  children: ReactNode;
}

const LenisScrollTriggerSync: FC = () => {
  useLenis(() => {
    ScrollTrigger.update();
  });
  return null;
};

export const SmoothScrollProvider: FC<SmoothScrollProviderProps> = ({ children }) => {
  const lenisRef = useRef<LenisRef>(null);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReduceMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;

    // GSAP ticker provides time in seconds; Lenis expects milliseconds
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    // First in line, so everything drawn this frame uses this frame's scroll position
    gsap.ticker.add(update, false, true);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, [reduceMotion]);

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.12,
        wheelMultiplier: 1,
        smoothWheel: true,
      }}
    >
      <LenisScrollTriggerSync />
      {children}
    </ReactLenis>
  );
};
