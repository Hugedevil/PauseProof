import { useState, type RefObject } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  HelpCircle,
  Building2,
  Globe,
  Clock,
  Link2Off,
  Banknote,
  KeyRound,
  UserX,
  CheckCircle2,
  RotateCcw,
  Copy,
  Check,
  Info,
} from 'lucide-react';
import type {
  AnalyzeResponse,
  DomainMatchStatus,
  WarningCategory,
} from '../../shared/schemas';

interface AnalysisResultsProps {
  result: AnalyzeResponse;
  onCheckAnother: () => void;
  sectionRef: RefObject<HTMLElement | null>;
}

const WARNING_META: Record<
  WarningCategory,
  { label: string; icon: typeof Clock }
> = {
  urgency: { label: 'Urgency', icon: Clock },
  suspicious_link: { label: 'Suspicious Link', icon: Link2Off },
  financial_request: { label: 'Financial Request', icon: Banknote },
  sensitive_info: { label: 'Sensitive Information', icon: KeyRound },
  impersonation: { label: 'Impersonation Indicator', icon: UserX },
};

const DOMAIN_STATUS_DISPLAY: Record<
  DomainMatchStatus,
  { label: string; containerClass: string; badgeClass: string }
> = {
  exact_match: {
    label: 'EXACT MATCH',
    containerClass: 'bg-safe-container border-safe text-on-safe-container',
    badgeClass: 'bg-safe-container text-on-safe-container border border-safe/40',
  },
  subdomain_match: {
    label: 'SUBDOMAIN MATCH',
    containerClass: 'bg-safe-container border-safe text-on-safe-container',
    badgeClass: 'bg-safe-container text-on-safe-container border border-safe/40',
  },
  mismatch: {
    label: 'DOMAIN MISMATCH',
    containerClass: 'bg-danger-container border-danger text-on-danger-container',
    badgeClass: 'bg-danger-container text-on-danger-container border border-danger/40',
  },
  unknown: {
    label: 'UNKNOWN',
    containerClass: 'bg-warning-container border-warning text-on-warning-container',
    badgeClass: 'bg-warning-container text-on-warning-container border border-warning/40',
  },
  no_url: {
    label: 'NO URL FOUND',
    containerClass:
      'bg-light-surface-container-low border-light-outline-variant text-light-on-surface',
    badgeClass:
      'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant',
  },
};

export function AnalysisResults({
  result,
  onCheckAnother,
  sectionRef,
}: AnalysisResultsProps) {
  const [copied, setCopied] = useState(false);

  const riskBadgeStyles =
    result.overallRisk === 'high'
      ? 'bg-danger-container text-on-danger-container'
      : result.overallRisk === 'medium'
        ? 'bg-warning-container text-on-warning-container'
        : result.overallRisk === 'low'
          ? 'bg-safe-container text-on-safe-container'
          : 'bg-light-surface-container text-light-on-surface';

  const riskTextColor =
    result.overallRisk === 'high'
      ? 'text-danger'
      : result.overallRisk === 'medium'
        ? 'text-warning'
        : result.overallRisk === 'low'
          ? 'text-safe'
          : 'text-light-on-surface-variant';

  const meterFillColor =
    result.overallRisk === 'high'
      ? 'bg-danger'
      : result.overallRisk === 'medium'
        ? 'bg-warning'
        : result.overallRisk === 'low'
          ? 'bg-safe'
          : 'bg-light-tertiary';

  const RiskIcon =
    result.overallRisk === 'high'
      ? AlertTriangle
      : result.overallRisk === 'medium'
        ? ShieldAlert
        : result.overallRisk === 'low'
          ? ShieldCheck
          : HelpCircle;

  const domainStatusInfo =
    DOMAIN_STATUS_DISPLAY[result.domainVerification.overallStatus];

  const handleCopyAdvice = async () => {
    const formatted =
      `PauseProof Safety Recommendations (${result.riskLabel}):\n` +
      result.recommendedActions.map((step, i) => `${i + 1}. ${step}`).join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formatted);
      }
    } catch {
      // Clipboard API may be blocked inside restricted frames
    } finally {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="analysis-results"
      aria-live="polite"
      className="pb-14 lg:pb-20 bg-light-background scroll-mt-20 animate-panel-enter"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
        {/* A. Overall Risk Assessment */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-light-on-surface-variant">
                <span>A. Overall Risk Assessment</span>
                <span aria-hidden="true">·</span>
                <span className="uppercase">{result.channel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Checked {result.analyzedAt}
                </span>
              </div>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-light-primary text-balance">
                {result.riskHeadline}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-light-on-surface-variant max-w-[65ch]">
                {result.riskSummary}
              </p>
            </div>

            <span
              role="status"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide shrink-0 ${riskBadgeStyles}`}
            >
              <RiskIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{result.riskLabel}</span>
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-light-on-surface-variant">
                Indicator Severity Meter
              </span>
              <span className={`font-mono tabular-nums font-semibold ${riskTextColor}`}>
                {result.warnings.length}{' '}
                {result.warnings.length === 1 ? 'warning' : 'warnings'} flagged
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={result.meterPercentage}
              aria-label="Overall risk indicator level"
              className="w-full h-3 rounded-full bg-light-surface-container-low overflow-hidden border border-light-outline-variant"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${meterFillColor}`}
                style={{ width: `${result.meterPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* B. Organization Identification & C. Domain Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* B. Organization Identification */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4 h-full">
            <div className="flex items-center gap-2.5">
              <Building2
                className="w-5 h-5 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-headline text-lg font-semibold text-light-primary">
                B. Organization Identification
              </h3>
            </div>

            <dl className="flex flex-col divide-y divide-light-outline-variant/80">
              <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
                <dt className="text-sm text-light-on-surface-variant">
                  Claimed organization
                </dt>
                <dd className="text-sm font-semibold text-light-primary text-right">
                  {result.organization.claimedName ?? 'Unknown / None identified'}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-sm text-light-on-surface-variant">Category</dt>
                <dd className="text-sm font-medium text-light-primary text-right">
                  {result.organization.category ?? 'Not classified'}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-sm text-light-on-surface-variant">
                  In official registry
                </dt>
                <dd
                  className={`text-sm font-semibold ${
                    result.organization.inOfficialRegistry
                      ? 'text-safe'
                      : 'text-warning'
                  }`}
                >
                  {result.organization.inOfficialRegistry ? 'Yes' : 'No (Unknown)'}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 last:pb-0">
                <dt className="text-sm text-light-on-surface-variant">
                  Identification confidence
                </dt>
                <dd className="text-sm font-medium text-light-primary capitalize">
                  {result.organization.confidence}
                </dd>
              </div>
            </dl>

            {result.organization.isFictionalDemo && (
              <p className="text-xs leading-relaxed text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded-lg px-3 py-2 mt-auto">
                Note: This organization is a clearly labeled fictional demo fixture
                used solely for hackathon test cases.
              </p>
            )}
          </article>

          {/* C. Domain Comparison (Deterministic Engine) */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4 h-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Globe
                  className="w-5 h-5 text-light-primary shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-headline text-lg font-semibold text-light-primary">
                  C. Domain Comparison
                </h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold whitespace-nowrap ${domainStatusInfo.badgeClass}`}
              >
                {domainStatusInfo.label}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="px-3.5 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-light-on-surface-variant shrink-0">
                  Claimed company
                </span>
                <span className="text-xs font-semibold text-light-primary text-right">
                  {result.organization.claimedName ?? 'Unknown'}
                </span>
              </div>

              <div className="px-3.5 py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-light-on-surface-variant shrink-0">
                  Official domain(s)
                </span>
                <code className="font-mono text-xs font-medium text-light-primary select-all break-all text-right">
                  {result.domainVerification.officialDomains.length > 0
                    ? result.domainVerification.officialDomains.slice(0, 2).join(', ')
                    : 'Not in registry (UNKNOWN)'}
                </code>
              </div>

              <div
                className={`px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 ${domainStatusInfo.containerClass}`}
              >
                <span className="text-xs font-medium shrink-0">Submitted domain</span>
                <code className="font-mono text-xs font-semibold select-all break-all text-right">
                  {result.domainVerification.primarySubmittedDomain ??
                    'No URL provided'}
                </code>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-light-on-surface-variant text-pretty">
              {result.domainVerification.summary}
            </p>

            {result.domainVerification.checks.length > 1 && (
              <div className="pt-2 border-t border-light-outline-variant/80 flex flex-col gap-1.5">
                <span className="text-xs font-medium text-light-on-surface-variant">
                  All extracted hostnames (plain text, never opened):
                </span>
                <ul className="flex flex-col gap-1">
                  {result.domainVerification.checks.map((item) => (
                    <li
                      key={item.submittedDomain}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <code className="font-mono text-light-primary select-all break-all">
                        {item.submittedDomain}
                      </code>
                      <span className="font-mono text-[11px] font-semibold uppercase text-light-on-surface-variant shrink-0">
                        {item.status.replace('_', ' ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        </div>

        {/* D. Detected Warning Signs */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <ShieldAlert
                className={`w-5 h-5 shrink-0 ${
                  result.warnings.length > 0 ? 'text-danger' : 'text-safe'
                }`}
                aria-hidden="true"
              />
              <h3 className="font-headline text-lg font-semibold text-light-primary">
                D. Detected Warning Signs
              </h3>
            </div>
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {result.warnings.length}{' '}
              {result.warnings.length === 1 ? 'warning found' : 'warnings found'}
            </span>
          </div>

          {result.warnings.length === 0 ? (
            <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-sm leading-relaxed text-light-on-surface-variant">
              No specific scam warning signs were detected in the message text. Always
              double-check unexpected requests through an official app or website
              before acting.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {result.warnings.map((warning, idx) => {
                const meta = WARNING_META[warning.category];
                const Icon = meta.icon;
                const borderColor =
                  warning.severity === 'high'
                    ? 'border-danger/60'
                    : warning.severity === 'medium'
                      ? 'border-warning/60'
                      : 'border-light-outline-variant';
                const iconColor =
                  warning.severity === 'high'
                    ? 'text-danger'
                    : warning.severity === 'medium'
                      ? 'text-warning'
                      : 'text-light-secondary';

                return (
                  <article
                    key={`${warning.category}-${idx}`}
                    className={`bg-light-surface border ${borderColor} rounded-xl p-4 sm:p-5 flex flex-col gap-2.5 h-full`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-light-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                        <span>{meta.label}</span>
                      </span>
                      <span className={`uppercase font-semibold ${iconColor}`}>
                        {warning.severity}
                      </span>
                    </div>
                    <h4 className="font-headline text-[15px] font-semibold text-light-primary">
                      {warning.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-light-on-surface-variant">
                      {warning.explanation}
                    </p>
                    <div className="mt-auto pt-2 border-t border-light-outline-variant/60">
                      <span className="text-[11px] font-semibold text-light-on-surface-variant block mb-0.5">
                        Evidence from message
                      </span>
                      <code className="font-mono text-xs text-light-primary break-all select-all">
                        &ldquo;{warning.evidence}&rdquo;
                      </code>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* E. Why This Is Suspicious */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Info
              className="w-5 h-5 text-light-primary shrink-0"
              aria-hidden="true"
            />
            <h3 className="font-headline text-lg font-semibold text-light-primary">
              E. Why This Is Suspicious
            </h3>
          </div>
          <p className="text-[15px] leading-relaxed text-light-on-surface-variant max-w-[70ch] text-pretty">
            {result.whySuspicious}
          </p>
          <p className="text-xs sm:text-[13px] leading-relaxed text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded-lg px-3.5 py-2.5">
            <span className="font-semibold text-light-primary">
              Uncertainty &amp; limits:
            </span>{' '}
            {result.uncertaintyNote}
          </p>
        </article>

        {/* F. Recommended Safe Actions */}
        <article className="bg-safe-container border border-safe rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
          <header className="flex items-start gap-3">
            <ShieldCheck
              className="w-6 h-6 text-on-safe-container shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-headline text-lg sm:text-xl font-semibold text-on-safe-container">
                F. Recommended Safe Actions
              </h3>
              <p className="text-sm text-on-safe-container/90">
                Practical steps to protect your account, identity, and money
              </p>
            </div>
          </header>

          <ul className="flex flex-col gap-3 text-[15px] leading-relaxed text-on-safe-container">
            {result.recommendedActions.map((step) => (
              <li key={step} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-1 text-on-safe-container"
                  aria-hidden="true"
                />
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <footer className="flex flex-wrap items-center gap-3 pt-4 border-t border-safe/40">
            <button
              type="button"
              onClick={onCheckAnother}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Check Another Message</span>
            </button>

            <button
              type="button"
              onClick={handleCopyAdvice}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-surface-container-lowest text-light-primary border border-light-outline-variant text-sm font-semibold hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              {copied ? (
                <Check className="w-4 h-4 text-safe shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied Advice' : 'Copy Safety Advice'}</span>
            </button>
          </footer>

          <p className="text-xs sm:text-[13px] text-on-safe-container/90">
            {result.disclaimer}
          </p>
        </article>
      </div>
    </section>
  );
}
