import { ArrowRight } from 'lucide-react';
import { DEMO_TEST_CASES, type DemoTestCase } from '../data/knowledgeBase';

interface DemoTestCasesProps {
  onRunTestCase: (testCase: DemoTestCase) => void;
}

export function DemoTestCases({ onRunTestCase }: DemoTestCasesProps) {
  return (
    <section
      id="demo-tests"
      className="py-14 lg:py-20 bg-light-surface-container-lowest border-t border-light-outline-variant scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-3 mb-10 sm:mb-12">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-light-primary text-balance">
            Demo Test Cases
          </h2>
          <p className="text-base sm:text-lg text-light-on-surface-variant max-w-2xl text-pretty">
            Run four realistic verification scenarios to see how AI language analysis
            and deterministic domain verification work together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {DEMO_TEST_CASES.map((tc) => (
            <article
              key={tc.id}
              className="bg-light-surface border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-5 h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="font-mono text-light-primary">{tc.code}</span>
                  <span aria-hidden="true" className="text-light-outline">
                    ·
                  </span>
                  <span className="text-light-secondary">{tc.tag}</span>
                  <span aria-hidden="true" className="text-light-outline">
                    ·
                  </span>
                  <span className="text-light-on-surface-variant uppercase font-medium">
                    {tc.channel}
                  </span>
                </div>

                <h3 className="font-headline text-lg font-semibold text-light-primary">
                  {tc.title}
                </h3>

                <p className="font-mono text-xs leading-relaxed bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 text-light-on-surface">
                  &ldquo;{tc.message}&rdquo;
                </p>

                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-xs font-semibold text-light-primary">
                    Expected verification behavior
                  </span>
                  <ul className="flex flex-col gap-1 text-sm text-light-on-surface-variant list-disc pl-4">
                    {tc.expectedBullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRunTestCase(tc)}
                className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-light-primary hover:text-light-secondary transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary rounded"
              >
                <span>Load &amp; Run {tc.code}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
