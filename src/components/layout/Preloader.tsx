import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { cancelShakerPour, cupPose, playShakerPour } from '@/components/three/cupScrollState';
import { SITE } from '@/data/site';
import { gsap, ScrollTrigger } from '@/lib/gsap';

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader: FC<PreloaderProps> = ({ onComplete }) => {
  const curtainRef = useRef<HTMLDivElement>(null);
  const mobileShakerRef = useRef<SVGGElement>(null);
  const mobileStreamRef = useRef<SVGPathElement>(null);
  const mobileLiquidRef = useRef<SVGRectElement>(null);
  const [progress, setProgress] = useState(0);
  const exitingRef = useRef(false);
  const lenis = useLenis();

  const finishCurtain = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;

    cancelShakerPour();

    // Simultaneously glide the 3D cup from center preloader stage to Hero right stage
    gsap.to(cupPose, {
      x: 1.85,
      y: -0.22,
      rotX: 0.08,
      rotY: -0.22,
      rotZ: -0.06,
      scale: 0.88,
      fill: 1,
      duration: 0.85,
      ease: 'power3.inOut',
    });

    const curtain = curtainRef.current;
    if (!curtain) {
      document.body.style.overflow = '';
      lenis?.start();
      onComplete();
      return;
    }

    gsap.to(curtain, {
      yPercent: -100,
      duration: 0.78,
      ease: 'power4.inOut',
      onComplete: () => {
        document.body.style.overflow = '';
        lenis?.start();
        ScrollTrigger.refresh();
        onComplete();
      },
    });
  }, [lenis, onComplete]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      onComplete();
      return;
    }

    // Reset scroll to top and lock while the pour intro runs
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    // Center 3D cup on desktop stage for the preloader pour
    gsap.set(cupPose, {
      x: 0,
      y: -0.35,
      z: 0,
      rotX: 0.08,
      rotY: -0.15,
      rotZ: -0.03,
      scale: 0.86,
      visibility: 1,
      flavor: 0,
      fill: 0.04,
    });

    // Synchronized mobile SVG shaker animation (paused until first WebGL frame settles)
    const mobileTl = gsap.timeline({ paused: true });
    if (mobileShakerRef.current && mobileStreamRef.current && mobileLiquidRef.current) {
      gsap.set(mobileShakerRef.current, { x: 42, y: -34, rotation: 10, opacity: 0 });
      gsap.set(mobileStreamRef.current, { scaleY: 0, transformOrigin: 'top center', opacity: 0 });
      gsap.set(mobileLiquidRef.current, { scaleY: 0.04, transformOrigin: 'bottom center' });

      mobileTl
        .to(mobileShakerRef.current, {
          x: 0,
          y: 0,
          rotation: -42,
          opacity: 1,
          duration: 0.42,
          ease: 'power3.out',
        })
        .to(
          mobileStreamRef.current,
          { scaleY: 1, opacity: 1, duration: 0.16, ease: 'power2.out' },
          '-=0.06',
        )
        .to(mobileLiquidRef.current, {
          scaleY: 1,
          duration: 1.35,
          ease: 'power1.inOut',
        })
        .to(mobileStreamRef.current, {
          scaleY: 0,
          opacity: 0,
          duration: 0.16,
          ease: 'power2.in',
        })
        .to(
          mobileShakerRef.current,
          { x: 42, y: -34, rotation: 10, opacity: 0, duration: 0.36, ease: 'power3.in' },
          '-=0.05',
        );
    }

    let pourTl: gsap.core.Timeline | undefined;
    const startTimer = window.setTimeout(() => {
      mobileTl.play();
      pourTl = playShakerPour(0, {
        fromEmpty: true,
        onProgress: (pct) => setProgress(pct),
        onComplete: finishCurtain,
      });
    }, 120);

    return () => {
      window.clearTimeout(startTimer);
      pourTl?.kill();
      mobileTl.kill();
      document.body.style.overflow = '';
      lenis?.start();
    };
  }, [finishCurtain, lenis, onComplete]);

  return (
    <div
      ref={curtainRef}
      role="status"
      aria-label="Preparing Psalm 23:5 Coffee"
      className="fixed inset-0 z-[55] bg-sanctuary text-sanctuary-foreground flex flex-col justify-between p-6 sm:p-10"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full object-contain ring-1 ring-accent/40"
          />
          <span className="font-heading text-xl font-semibold tracking-tight">
            {SITE.name}
          </span>
        </div>

        <button
          type="button"
          onClick={finishCurtain}
          className="relative z-[65] btn-ghost-dark py-2 px-5 text-xs uppercase tracking-[0.18em]"
        >
          Skip
        </button>
      </div>

      {/* Center Stage: Mobile/Tablet SVG Shaker Pour (Desktop uses live 3D ScrollCupStage at z-[60]) */}
      <div className="flex items-center justify-center flex-1">
        <div className="lg:hidden flex flex-col items-center">
          <svg
            viewBox="0 0 220 240"
            className="w-52 h-56"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="preloader-cup-clip">
                <path d="M74 98 L146 98 L136 210 Q135 216 128 216 L92 216 Q85 216 84 210 Z" />
              </clipPath>
              <linearGradient id="preloader-coffee-grad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#E8D6BA" />
                <stop offset="50%" stopColor="#A37047" />
                <stop offset="100%" stopColor="#472917" />
              </linearGradient>
            </defs>

            {/* Barista Shaker */}
            <g ref={mobileShakerRef} style={{ transformOrigin: '146px 64px' }}>
              <path
                d="M128 22 L164 22 L170 76 L122 76 Z"
                fill="#DCE0E6"
                stroke="#B5BBC4"
                strokeWidth="1.5"
              />
              <rect x="124" y="46" width="44" height="5" fill="#C6A255" />
              <path d="M136 12 L156 12 L164 22 L128 22 Z" fill="#B5BBC4" />
            </g>

            {/* Pour Stream */}
            <path
              ref={mobileStreamRef}
              d="M122 66 Q106 82 108 190"
              fill="none"
              stroke="#8B5A36"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Rising Coffee Inside Cup */}
            <g clipPath="url(#preloader-cup-clip)">
              <rect
                ref={mobileLiquidRef}
                x="70"
                y="98"
                width="80"
                height="120"
                fill="url(#preloader-coffee-grad)"
              />
            </g>

            {/* Tapered Cup Outline */}
            <path
              d="M72 96 L148 96 L137 211 Q136 218 128 218 L92 218 Q84 218 83 211 Z"
              fill="none"
              stroke="#F5F1E3"
              strokeOpacity="0.65"
              strokeWidth="2.5"
            />
            <ellipse cx="110" cy="96" rx="38" ry="4" fill="none" stroke="#DFBF70" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Bottom Clay Progress Bar */}
      <div className="flex flex-col gap-3 max-w-md w-full mx-auto">
        <div className="flex items-baseline justify-between text-xs uppercase tracking-[0.2em]">
          <span className="text-sanctuary-foreground/85">Preparing your table…</span>
          <span className="tabular-nums font-bold text-accent-bright">
            {String(progress).padStart(2, '0')}%
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-sanctuary-elevated p-0.5 border border-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-accent-bright transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Preloader;
