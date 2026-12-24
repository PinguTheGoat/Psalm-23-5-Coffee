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
      className="relative bg-sanctuary text-sanctuary-foreground py-24 lg:pt-24 lg:pb-10 lg:min-h-dvh flex items-center overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_74%_48%,hsl(39_82%_72%_/_0.18),transparent_50%),radial-gradient(circle_at_15%_85%,hsl(38_66%_58%_/_0.09),transparent_42%)]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 pointer-events-none editorial-grain" aria-hidden="true" />
      <div className="hairline-gold absolute top-0 inset-x-0" aria-hidden="true" />

      <div className="relative z-10 container-cafe w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Pinned Editorial Tasting Cards */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-accent-bright/65" aria-hidden="true" />
                <span className="eyebrow-label text-accent-bright">
                  02 / Signature Flight
                </span>
              </div>
              <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.04] text-balance">
                Three Pours,{' '}
                <span className="italic font-normal text-accent-bright">One Cup</span>
              </h2>
              <p className="text-sm sm:text-base text-sanctuary-foreground/80 max-w-md">
                Scroll to pour each layer in real time—or tap any drink to glide right to
                its pour.
              </p>
            </div>

            {/* Architectural Progress Track */}
            <div
              className="hidden lg:block h-1.5 w-full rounded-full bg-sanctuary-elevated/90 border border-accent-bright/20 overflow-hidden"
              aria-hidden="true"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-accent via-accent-bright to-accent-bright shadow-[0_0_12px_hsl(41_78%_72%/0.6)]"
              />
            </div>

            {/* Desktop Interactive Tasting Cards */}
            <div className="hidden lg:flex flex-col gap-3">
              {SIGNATURE_FLIGHT.map((drink, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => onSelectDrink(index)}
                    aria-pressed={isActive}
                    className={cn(
                      'clay-card-dark relative overflow-hidden px-5 py-4 text-left transition-[opacity,transform,border-color,background-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright',
                      isActive
                        ? 'opacity-100 border-accent-bright/65 bg-sanctuary-elevated/90 scale-[1.01] shadow-[0_18px_40px_-14px_hsl(158_55%_4%/0.6),inset_0_1px_0_hsl(41_78%_72%/0.28)]'
                        : 'opacity-60 hover:opacity-90 hover:border-accent-bright/35 hover:-translate-y-0.5',
                    )}
                  >
                    {isActive && (
                      <span
                        className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-accent-bright"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex items-baseline justify-between gap-4 mb-1">
                      <div className="flex items-baseline gap-3">
                        <span className="font-heading italic text-lg text-accent-bright">
                          {drink.index}
                        </span>
                        <h3 className="font-heading text-xl xl:text-2xl font-semibold">
                          {drink.name}
                        </h3>
                      </div>
                      <span className="font-semibold tabular-nums text-accent-bright">
                        {drink.price}
                      </span>
                    </div>
                    <p className="text-sm text-sanctuary-foreground/80 leading-relaxed mb-2.5 max-w-lg">
                      {drink.tastingNote}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-sanctuary-foreground/70">
                      <span>Espresso Strength</span>
                      <IntensityDots level={drink.intensity} active={isActive} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile / Tablet Stacked Tasting Cards */}
            <div className="grid sm:grid-cols-3 lg:hidden gap-5">
              {SIGNATURE_FLIGHT.map((drink) => (
                <article
                  key={drink.id}
                  className="clay-card-dark card-hover-dark p-6 flex flex-col gap-3"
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
