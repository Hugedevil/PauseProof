import { useState } from 'react';
import { Shield, ShieldCheck, UserX, Link2Off, DatabaseZap } from 'lucide-react';

interface HeroProps {
  onCheckClick: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_shield_analysis_1798290055204.jpg';

export function Hero({ onCheckClick }: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="home"
      className="bg-light-surface-container-lowest border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Hero Copy */}
          <div className="lg:col-span-7 flex flex-col gap-6 items-start">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-light-secondary">
              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Your first line of defence against digital financial fraud.</span>
            </p>

            <h1 className="font-display text-[2.25rem] leading-[1.12] sm:text-5xl lg:text-[3.35rem] font-bold tracking-[-0.03em] text-light-primary text-balance max-w-xl">
              Before You Click, Make Sure.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-light-on-surface-variant max-w-[60ch] text-pretty">
              That urgent bank message might not be from your bank. PauseProof pairs
              AI language analysis with strict official domain verification to help
              you spot warning signs before you act.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={onCheckClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Check a Suspicious Message</span>
              </button>

              <a
                href="#demo-tests"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-light-surface-container-lowest text-light-primary border border-light-outline-variant text-sm font-semibold hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                <span>Try Demo Cases</span>
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-6 border-t border-light-outline-variant w-full">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-light-primary">
                <UserX
                  className="w-4 h-4 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <span>No Login Required</span>
              </div>
              <div className="inline-flex items-center gap-2 text-sm font-medium text-light-primary">
                <Link2Off
                  className="w-4 h-4 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <span>No Link Opening</span>
              </div>
              <div className="inline-flex items-center gap-2 text-sm font-medium text-light-primary">
                <DatabaseZap
                  className="w-4 h-4 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <span>No Message Storage</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="lg:col-span-5">
            <div className="bg-light-surface border border-light-outline-variant rounded-2xl p-3 sm:p-4 overflow-hidden">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Digital security shield analyzing a suspicious message on a smartphone"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-[4/3] rounded-xl object-cover bg-light-surface"
                />
              ) : (
                <div className="w-full aspect-[4/3] rounded-xl bg-gradient-to-br from-light-primary via-light-primary-container to-light-secondary flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <ShieldCheck
                    className="w-16 h-16 text-shield-mint"
                    aria-hidden="true"
                  />
                  <span className="font-headline text-lg font-semibold text-light-on-primary">
                    Verified Domain Protection
                  </span>
                  <span className="text-sm text-light-on-primary-container max-w-xs">
                    AI context checks paired with deterministic official domain matching.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
