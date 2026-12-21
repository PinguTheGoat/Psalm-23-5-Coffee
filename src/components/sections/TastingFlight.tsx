import { FC, RefObject } from 'react';
import { SIGNATURE_FLIGHT } from '@/data/menu';
import { cn } from '@/lib/utils';

interface TastingFlightProps {
  activeIndex: number;
  progressBarRef: RefObject<HTMLDivElement>;
  onSelectDrink: (index: number) => void;
}

const IntensityDots: FC<{ level: number; active?: boolean }> = ({ level, active = true }) => (
  <div className="flex items-center gap-1.5" aria-label={`Espresso intensity ${level} out of 5`}>
    {Array.from({ length: 5 }, (_, idx) => (
      <span
        key={idx}
        className={cn(
          'size-2.5 rounded-full transition-colors duration-300',
          idx < level
            ? active
              ? 'bg-accent-bright'
              : 'bg-sanctuary-foreground/65'
            : 'bg-sanctuary-foreground/20',
        )}
      />
    ))}
  </div>
);

const TastingFlight: FC<TastingFlightProps> = ({
  activeIndex,
  progressBarRef,
  onSelectDrink,
}) => {
  return (
    <section
      id="flight"
      className="relative bg-sanctuary text-sanctuary-foreground py-24 lg:py-0 lg:min-h-dvh flex items-center overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,hsl(39_82%_72%_/_0.14),transparent_52%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 container-cafe w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Pinned Tactile Clay Tasting Cards */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="eyebrow-label text-accent-bright">
                02 / Signature Flight
              </span>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-balance">
                Three Pours,{' '}
                <span className="italic font-normal text-accent-bright">One Cup</span>
              </h2>
              <p className="text-sm sm:text-base text-sanctuary-foreground/80 max-w-md">
                Scroll to pour each layer in real time—or tap any drink to glide right to
                its pour.
              </p>
            </div>

            {/* Clay Progress Track */}
            <div
              className="hidden lg:block h-2.5 w-full rounded-full bg-sanctuary-elevated p-0.5 border border-white/10 overflow-hidden"
              aria-hidden="true"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left scale-x-0 rounded-full bg-accent-bright"
              />
            </div>

            {/* Desktop Interactive Clay Cards */}
            <div className="hidden lg:flex flex-col gap-4">
              {SIGNATURE_FLIGHT.map((drink, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => onSelectDrink(index)}
                    aria-pressed={isActive}
                    className={cn(
                      'clay-card-dark p-5 text-left transition-[opacity,transform,border-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright',
                      isActive
                        ? 'opacity-100 border-accent-bright/60 scale-[1.01]'
                        : 'opacity-55 hover:opacity-85',
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-4 mb-1.5">
                      <div className="flex items-baseline gap-3">
                        <span className="font-heading italic text-xl text-accent-bright">
                          {drink.index}
                        </span>
                        <h3 className="font-heading text-2xl font-semibold">
                          {drink.name}
                        </h3>
                      </div>
                      <span className="font-semibold tabular-nums text-accent-bright">
                        {drink.price}
                      </span>
                    </div>
                    <p className="text-sm text-sanctuary-foreground/80 leading-relaxed mb-3 max-w-lg">
                      {drink.tastingNote}
                    </p>
                    <div className="flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-sanctuary-foreground/70">
                      <span>Espresso Strength</span>
                      <IntensityDots level={drink.intensity} active={isActive} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile / Tablet Stacked Clay Cards */}
            <div className="grid sm:grid-cols-3 lg:hidden gap-5">
              {SIGNATURE_FLIGHT.map((drink) => (
                <article
                  key={drink.id}
                  className="clay-card-dark p-6 flex flex-col gap-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-heading italic text-lg text-accent-bright">
                      {drink.index}
                    </span>
                    <span className="font-semibold tabular-nums text-accent-bright">
                      {drink.price}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-semibold leading-tight">
                    {drink.name}
                  </h3>
                  <p className="text-sm text-sanctuary-foreground/80 leading-relaxed flex-1">
                    {drink.tastingNote}
                  </p>
                  <IntensityDots level={drink.intensity} />
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Open Stage for the Fixed 3D Psalm Iced Cup on Desktop */}
          <div className="hidden lg:block lg:col-span-6 min-h-[520px]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};

export default TastingFlight;
