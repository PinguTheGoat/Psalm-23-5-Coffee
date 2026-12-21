import { gsap } from '@/lib/gsap';

export interface CupScrollPose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  visibility: number;
  flavor: number;
  fill: number;
  shakerProgress: number;
  pourStream: number;
}

/**
 * Mutable pose state scrubbed directly by GSAP ScrollTrigger / timelines and damped in R3F useFrame.
 * Avoids React re-renders during scroll and pours.
 */
export const cupPose: CupScrollPose = {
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
};

let activePourTimeline: gsap.core.Timeline | null = null;

interface PlayShakerPourOptions {
  fromEmpty?: boolean;
  onProgress?: (pct: number) => void;
  onComplete?: () => void;
}

/**
 * Runs a GSAP timeline that swings the 3D barista shaker into position, pours a curved stream
 * into the cup while rising `cupPose.fill` to 1, and cleanly exits the shaker.
 */
export function playShakerPour(
  targetFlavor: 0 | 1 | 2,
  options: PlayShakerPourOptions = {},
): gsap.core.Timeline {
  const { fromEmpty = false, onProgress, onComplete } = options;

  activePourTimeline?.kill();
  activePourTimeline = null;

  const tl = gsap.timeline({
    onComplete: () => {
      activePourTimeline = null;
      onComplete?.();
    },
  });

  if (fromEmpty) {
    cupPose.flavor = targetFlavor;
    cupPose.fill = 0.04;
    cupPose.shakerProgress = 0;
    cupPose.pourStream = 0;

    tl.to(cupPose, {
      shakerProgress: 1,
      duration: 0.42,
      ease: 'power3.out',
    })
      .to(
        cupPose,
        {
          pourStream: 1,
          duration: 0.16,
          ease: 'power2.out',
        },
        '-=0.06',
      )
      .to(cupPose, {
        fill: 1,
        duration: 1.35,
        ease: 'power1.inOut',
        onUpdate: () => {
          onProgress?.(Math.min(100, Math.round(((cupPose.fill - 0.04) / 0.96) * 100)));
        },
      })
      .to(cupPose, {
        pourStream: 0,
        duration: 0.16,
        ease: 'power2.in',
      })
      .to(
        cupPose,
        {
          shakerProgress: 0,
          duration: 0.36,
          ease: 'power3.in',
        },
        '-=0.05',
      );
  } else {
    tl.to(cupPose, {
      fill: 0.06,
      pourStream: 0,
      duration: 0.24,
      ease: 'power2.in',
      onComplete: () => {
        cupPose.flavor = targetFlavor;
      },
    })
      .to(cupPose, {
        shakerProgress: 1,
        duration: 0.36,
        ease: 'power3.out',
      })
      .to(
        cupPose,
        {
          pourStream: 1,
          duration: 0.15,
          ease: 'power2.out',
        },
        '-=0.05',
      )
      .to(cupPose, {
        fill: 1,
        duration: 0.95,
        ease: 'power1.inOut',
      })
      .to(cupPose, {
        pourStream: 0,
        duration: 0.16,
        ease: 'power2.in',
      })
      .to(
        cupPose,
        {
          shakerProgress: 0,
          duration: 0.34,
          ease: 'power3.in',
        },
        '-=0.05',
      );
  }

  activePourTimeline = tl;
  return tl;
}

/**
 * Immediately stops any in-flight shaker pour and returns the cup to a clean full state.
 */
export function cancelShakerPour(): void {
  activePourTimeline?.kill();
  activePourTimeline = null;
  gsap.to(cupPose, {
    shakerProgress: 0,
    pourStream: 0,
    fill: 1,
    duration: 0.22,
    ease: 'power2.out',
  });
}
