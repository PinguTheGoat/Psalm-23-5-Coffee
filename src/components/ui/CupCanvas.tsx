import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Frame, loadFrame } from '@/lib/frames';

// Ray-traced turntable of the iced latte: -48 degrees to +48 degrees in 2 degree steps
const FRAME_URLS = Object.entries(
  import.meta.glob<string>('@/assets/cup/turn-[0-9][0-9].webp', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url);
const FRONT = (FRAME_URLS.length - 1) / 2;
const DEGREES_PER_FRAME = 2;

const frames: (Frame | undefined)[] = [];
let front: Promise<void> | null = null;
/** Shared by every cup on the page. Resolves with the front view; the turn loads after it. */
const loadFrames = () => {
  const load = async (i: number) => {
    frames[i] = await loadFrame(FRAME_URLS[i]);
  };
  front ??= load(FRONT).then(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Phones keep every other frame, which halves the memory
    const step = window.innerWidth < 768 ? 2 : 1;
    if (still) return;
    void (async () => {
      for (let away = step; away <= FRONT; away += step)
        await Promise.all([load(FRONT - away), load(FRONT + away)]).catch(() => undefined);
    })();
  });
  return front;
};

/** The loaded frame closest to the one asked for */
const nearest = (i: number) => {
  for (let away = 0; away < FRAME_URLS.length; away++) {
    if (frames[i - away]) return i - away;
    if (frames[i + away]) return i + away;
  }
  return -1;
};

export interface CupHandle {
  /** Turn the cup, in degrees from facing front (-48 to 48) */
  turn: (degrees: number) => void;
}

const CupCanvas = forwardRef<CupHandle, { className?: string }>(({ className }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const degreesRef = useRef(0);
  const drawnRef = useRef(-1);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = (contextRef.current ??= canvas?.getContext('2d') ?? null);
    if (!canvas || !ctx) return;
    const wanted = Math.round(FRONT + degreesRef.current / DEGREES_PER_FRAME);
    const index = nearest(Math.min(FRAME_URLS.length - 1, Math.max(0, wanted)));
    const frame = frames[index];
    // Whole frames only: mixing two would print the logo twice
    if (!frame || index === drawnRef.current) return;
    drawnRef.current = index;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
  };

  useImperativeHandle(ref, () => ({
    turn: (degrees) => {
      degreesRef.current = degrees;
      draw();
    },
  }));

  useEffect(() => {
    let mounted = true;
    loadFrames().then(
      () => mounted && draw(),
      () => undefined,
    );
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={784}
      role="img"
      aria-label="Iced latte in a clear Psalm 23:5 cup"
      className={className}
    />
  );
});
CupCanvas.displayName = 'CupCanvas';

export default CupCanvas;
