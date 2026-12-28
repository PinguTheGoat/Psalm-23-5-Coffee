import { FC, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import CupCanvas, { CupHandle } from '@/components/ui/CupCanvas';

/** A cup that floats and turns while its parent passes through the screen. */
const TurningCup: FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const cupRef = useRef<CupHandle>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const float = gsap.to('.cup-float', {
          y: -16,
          rotation: 2.5,
          duration: 2.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          paused: true,
        });
        ScrollTrigger.create({
          trigger: rootRef.current?.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? float.play() : float.pause()),
          onUpdate: (self) => cupRef.current?.turn(44 - self.progress * 88),
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={className}>
      <div className="cup-float">
        <CupCanvas ref={cupRef} className="w-full" />
      </div>
    </div>
  );
};

export default TurningCup;
