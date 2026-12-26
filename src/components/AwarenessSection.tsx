import { ArrowRight } from 'lucide-react';
import {
  AWARENESS_EXAMPLES,
  type AwarenessExample,
} from '../data/knowledgeBase';

interface AwarenessSectionProps {
  onTestExample: (example: AwarenessExample) => void;
}

export function AwarenessSection({ onTestExample }: AwarenessSectionProps) {
  return (
    <section
      id="about"
      className="py-14 lg:py-20 bg-light-surface-container-lowest border-t border-light-outline-variant scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-3 mb-10 sm:mb-12">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-light-primary text-balance">
            Know the Tricks. Avoid the Trap.
          </h2>
          <p className="text-base sm:text-lg text-light-on-surface-variant max-w-2xl text-pretty">
            Learn how common Indian digital financial scams operate — and test any
            example directly in the checker.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {AWARENESS_EXAMPLES.map((example) => (
            <article
              key={example.id}
              className="bg-light-surface border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-5 h-full"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span
                    className={
                      example.severity === 'danger' ? 'text-danger' : 'text-warning'
                    }
                  >
                    {example.category}
                  </span>
                  <span aria-hidden="true" className="text-light-outline">
                    ·
                  </span>
                  <span className="text-light-on-surface-variant font-medium">
                    {example.severity === 'danger' ? 'High Risk' : 'Caution'}
                  </span>
                </div>

                <p className="font-mono text-xs leading-relaxed bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 text-light-on-surface">
                  {example.quote}
                </p>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary">
                    Red flags to notice
                  </span>
                  <p className="text-sm leading-relaxed text-light-on-surface-variant">
                    {example.redFlags}
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-secondary">
                    Safety tip
                  </span>
                  <p className="text-sm leading-relaxed text-light-on-surface-variant">
                    {example.safetyTip}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onTestExample(example)}
                className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-light-primary hover:text-light-secondary transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary rounded"
              >
                <span>Test in Checker</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
