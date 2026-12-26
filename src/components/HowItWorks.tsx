import { ClipboardPaste, Sparkles, ShieldCheck, Lightbulb } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Paste Safely',
    description:
      'Submit a suspicious SMS, WhatsApp text, email, or link. Links are extracted strictly as plain text and never opened.',
    icon: ClipboardPaste,
  },
  {
    number: '02',
    title: 'Analyze Language',
    description:
      'Server-side AI inspects urgency, impersonation, threats, and requests for OTPs, UPI PINs, or upfront fees.',
    icon: Sparkles,
  },
  {
    number: '03',
    title: 'Verify Domains',
    description:
      'A separate deterministic engine compares normalized hostnames against official Indian bank, UPI, telecom, gov, and courier domains.',
    icon: ShieldCheck,
  },
  {
    number: '04',
    title: 'Act With Clarity',
    description:
      'Read quoted evidence, domain match status, uncertainty notes, and practical Indian safety recommendations.',
    icon: Lightbulb,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-14 lg:py-20 bg-light-background border-t border-light-outline-variant scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-3 mb-10 sm:mb-12">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-light-primary">
            How It Works
          </h2>
          <p className="text-base sm:text-lg text-light-on-surface-variant max-w-xl text-pretty">
            Combining AI context understanding with deterministic official domain
            verification.
          </p>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          <div
            className="hidden lg:block absolute top-11 left-16 right-16 h-px bg-light-outline-variant"
            aria-hidden="true"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="relative bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 h-full"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-mono text-xs font-semibold tabular-nums z-10">
                    {step.number}
                  </div>
                  <Icon
                    className="w-6 h-6 text-light-secondary shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-lg font-semibold text-light-primary">
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-light-on-surface-variant">
                    {step.description}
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
