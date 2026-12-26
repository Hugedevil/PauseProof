import { FileCheck2, ShieldAlert, Link2Off, DatabaseZap } from 'lucide-react';

const REASONS = [
  {
    title: 'Evidence-Backed Warnings',
    description:
      'Every warning quotes the exact phrase from your message that triggered it, so you understand why to pause.',
    icon: FileCheck2,
  },
  {
    title: 'Deterministic Domain Checks',
    description:
      'AI never decides if a website is official. Strict hostname rules compare exact domains and valid subdomains only.',
    icon: ShieldAlert,
  },
  {
    title: 'No Link Opening',
    description:
      'Submitted URLs are never fetched, crawled, or turned into clickable links — they remain inert plain text.',
    icon: Link2Off,
  },
  {
    title: 'Stateless Privacy',
    description:
      'No account required. Messages are sent securely for stateless AI analysis without database storage or logging.',
    icon: DatabaseZap,
  },
];

export function WhyPauseProof() {
  return (
    <section
      id="why-pauseproof"
      className="py-14 lg:py-20 bg-light-surface-container-lowest border-t border-light-outline-variant scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-3 mb-10 sm:mb-12">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-light-primary">
            Why PauseProof?
          </h2>
          <p className="text-base sm:text-lg text-light-on-surface-variant max-w-xl text-pretty">
            Built for transparency, strict domain verification, and honest privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          {REASONS.map((reason) => {
            const Icon = reason.icon;
            return (
              <article
                key={reason.title}
                className="bg-light-surface border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 h-full"
              >
                <div className="w-11 h-11 rounded-lg bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-lg font-semibold text-light-primary">
                    {reason.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-light-on-surface-variant">
                    {reason.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
