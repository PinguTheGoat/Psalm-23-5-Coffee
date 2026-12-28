import { FC, useState } from 'react';
import { Check, Copy, MapPin } from 'lucide-react';
import cafeSeating from '@/assets/images/cafe-seating.webp';
import { Branch, BRANCHES, CONTACT, HOURS, SOCIALS } from '@/data/site';

const Visit: FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyAddress = async (branch: Branch) => {
    try {
      await navigator.clipboard.writeText(branch.address);
      setCopiedId(branch.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard unavailable in non-HTTPS contexts; the address stays selectable
    }
  };

  return (
    <section id="visit" className="bg-background text-foreground">
      <div className="container-cafe py-24 lg:py-36">
        <h2 className="section-title">Find your table</h2>

        <div className="mt-12 lg:mt-16 grid lg:grid-cols-12 gap-x-12 gap-y-14">
          <div className="lg:col-span-6 space-y-12">
            {BRANCHES.map((branch) => {
              const place = branch.name.replace(' Branch', '');
              return (
                <div key={branch.id}>
                  <h3 className="text-4xl">{place}</h3>
                  <p className="mt-2 text-lg text-muted-foreground max-w-[40ch]">{branch.address}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn bg-primary text-primary-foreground hover:bg-sanctuary"
                    >
                      <MapPin className="size-4" aria-hidden="true" />
                      Directions to {place}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyAddress(branch)}
                      aria-label={`Copy ${place} address`}
                      className="text-link text-primary"
                    >
                      {copiedId === branch.id ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                      {copiedId === branch.id ? 'Address copied' : 'Copy address'}
                    </button>
                  </div>
                </div>
              );
            })}
            <p role="status" className="sr-only">
              {copiedId ? 'Address copied to clipboard.' : ''}
            </p>

            <dl className="border-t border-foreground/15 pt-8 grid gap-y-5 sm:grid-cols-[7rem_1fr] text-lg">
              <dt className="font-semibold">Hours</dt>
              <dd className="max-sm:-mt-4">{HOURS[0]}</dd>
              <dt className="font-semibold">Contact</dt>
              <dd className="max-sm:-mt-4 flex flex-col items-start">
                <a href={CONTACT.phoneHref} className="text-link -mt-2 text-primary tabular-nums">
                  {CONTACT.phoneDisplay}
                </a>
                <a href={CONTACT.emailHref} className="text-link text-primary">
                  {CONTACT.email}
                </a>
              </dd>
              <dt className="font-semibold">Follow</dt>
              <dd className="max-sm:-mt-4 flex flex-col items-start">
                {SOCIALS.map((social, i) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-link text-primary ${i === 0 ? '-mt-2' : ''}`}
                  >
                    {social.name}: {social.handle}
                  </a>
                ))}
              </dd>
            </dl>
          </div>

          <img
            src={cafeSeating}
            alt="Guests ordering at the counter behind the café’s wooden picket fence"
            loading="lazy"
            decoding="async"
            className="lg:col-span-6 w-full h-full max-lg:aspect-[4/3] object-cover object-[60%_50%] rounded-xl"
          />
        </div>
      </div>
    </section>
  );
};

export default Visit;
