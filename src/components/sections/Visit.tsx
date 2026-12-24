import { FC, useMemo, useState } from 'react';
import { Check, Clock, Copy, Instagram, MapPin, Phone } from 'lucide-react';
import cafeSeating from '@/assets/images/cafe-seating.jpg';
import { BRANCHES, CONTACT, HOURS, SOCIALS } from '@/data/site';
import { getCafeOpenStatus } from '@/lib/hours';
import { cn } from '@/lib/utils';

const Visit: FC = () => {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(BRANCHES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const openStatus = useMemo(() => getCafeOpenStatus(), []);

  const activeBranch =
    BRANCHES.find((branch) => branch.id === selectedBranchId) ?? BRANCHES[0];
  const instagram = SOCIALS.find((item) => item.name === 'Instagram');

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(activeBranch.address);
      setCopiedId(activeBranch.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard unavailable in non-HTTPS contexts; ignore silently
    }
  };

  return (
    <section
      id="visit"
      className="relative section-padding bg-gradient-to-b from-clay-sage/45 via-clay-sage/30 to-background text-foreground overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_82%_18%,hsl(38_66%_58%_/_0.09),transparent_48%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 container-cafe">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="flex flex-col gap-3 max-w-xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-accent/70" aria-hidden="true" />
              <span className="eyebrow-label text-secondary-foreground">
                06 / Visit Us
              </span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl text-foreground leading-[1.05] text-balance">
              Find Your Table
            </h2>
          </div>

          <div className="clay-card inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-sm font-semibold w-fit border-accent/25">
            <span className="relative flex size-2.5" aria-hidden="true">
              {openStatus.isOpen && (
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-65" />
              )}
              <span
                className={`relative inline-flex size-2.5 rounded-full ${
                  openStatus.isOpen ? 'bg-emerald-600' : 'bg-accent'
                }`}
              />
            </span>
            <span>{openStatus.label}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left: Interactive Branch Switcher & Contact */}
          <div className="lg:col-span-6 flex flex-col gap-8">
            {/* Branch Switcher */}
            <div className="clay-card card-hover relative overflow-hidden p-6 sm:p-8 flex flex-col gap-6">
              <div className="hairline-gold absolute top-0 inset-x-0" aria-hidden="true" />
              <div
                role="group"
                aria-label="Select café branch"
                className="flex flex-wrap gap-2.5"
              >
                {BRANCHES.map((branch) => {
                  const selected = branch.id === activeBranch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setSelectedBranchId(branch.id)}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-full px-5 py-2.5 text-sm font-semibold transition-[transform,background-color,color,box-shadow,border-color] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        selected
                          ? 'btn-primary py-2.5 px-5'
                          : 'clay-well rounded-full py-2.5 px-5 text-foreground/80 hover:text-primary hover:border-accent/40',
                      )}
                    >
                      {branch.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2">
                <p className="eyebrow-label text-secondary-foreground">
                  {activeBranch.name}
                </p>
                <p className="font-heading text-2xl sm:text-3xl text-foreground leading-snug">
                  {activeBranch.address}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={activeBranch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent"
                >
                  <MapPin className="size-4" aria-hidden="true" />
                  Directions to {activeBranch.name.replace(' Branch', '')}
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="clay-well inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-foreground hover:text-primary hover:border-accent/40 transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {copiedId === activeBranch.id ? (
                    <>
                      <Check className="size-4 text-primary" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      Copy Address
                    </>
                  )}
                </button>
                <span role="status" className="sr-only">
                  {copiedId === activeBranch.id
                    ? `${activeBranch.name} address copied to clipboard.`
                    : ''}
                </span>
              </div>
            </div>

            {/* Hours, Contact & Social Grid */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="clay-card card-hover p-5 flex flex-col gap-2.5">
                <span className="clay-well inline-flex size-9 items-center justify-center rounded-xl border border-accent/25">
                  <Clock className="size-4 text-primary" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-lg font-semibold">Hours</h3>
                {HOURS.map((hour) => (
                  <p key={hour} className="text-sm text-muted-foreground">
                    {hour}
                  </p>
                ))}
              </div>

              <div className="clay-card card-hover p-5 flex flex-col gap-2.5">
                <span className="clay-well inline-flex size-9 items-center justify-center rounded-xl border border-accent/25">
                  <Phone className="size-4 text-primary" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-lg font-semibold">Contact</h3>
                <a
                  href={CONTACT.phoneHref}
                  className="text-sm text-primary underline underline-offset-4 hover:text-primary/80 w-fit"
                >
                  {CONTACT.phoneDisplay}
                </a>
                <a
                  href={CONTACT.emailHref}
                  className="text-sm text-primary underline underline-offset-4 hover:text-primary/80 w-fit break-all"
                >
                  {CONTACT.email}
                </a>
              </div>

              {instagram && (
                <div className="clay-card card-hover p-5 flex flex-col gap-2.5">
                  <span className="clay-well inline-flex size-9 items-center justify-center rounded-xl border border-accent/25">
                    <Instagram className="size-4 text-primary" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-lg font-semibold">Social</h3>
                  <a
                    href={instagram.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary underline underline-offset-4 hover:text-primary/80 w-fit"
                  >
                    {instagram.handle}
                  </a>
                  <p className="text-sm text-muted-foreground">Follow for updates</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Cafe Seating Photo */}
          <div className="lg:col-span-6">
            <div className="group clay-photo">
              <img
                src={cafeSeating}
                alt="Cozy café seating with plants and warm lighting"
                loading="lazy"
                decoding="async"
                className="w-full h-[380px] sm:h-[460px] object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Visit;
