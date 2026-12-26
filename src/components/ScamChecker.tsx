import type { KeyboardEvent, RefObject } from 'react';
import {
  MessageSquareText,
  MessageCircle,
  Mail,
  Link2,
  ScanSearch,
  ShieldAlert,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  CHANNEL_PLACEHOLDERS,
  SAMPLE_PRESETS,
} from '../data/knowledgeBase';
import type { ChannelType } from '../../shared/schemas';

interface ScamCheckerProps {
  channel: ChannelType;
  onChannelChange: (channel: ChannelType) => void;
  inputValue: string;
  onInputChange: (value: string) => void;
  errorMessage: string | null;
  apiError: string | null;
  onDismissApiError: () => void;
  isAnalyzing: boolean;
  progressStep: number;
  onAnalyze: () => void;
  onClear: () => void;
  onResetAll: () => void;
  onSelectSample: (channel: ChannelType, message: string) => void;
  hasResults: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const MAX_LENGTH = 2000;

const CHANNEL_TABS: Array<{
  id: ChannelType;
  label: string;
  icon: typeof MessageSquareText;
}> = [
  { id: 'sms', label: 'SMS', icon: MessageSquareText },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'url', label: 'Website URL', icon: Link2 },
];

export const ANALYSIS_STEPS = [
  'Extracting hostnames safely as plain text',
  'Analyzing message language and urgency with AI',
  'Checking domains against the official registry',
  'Preparing evidence-backed safety recommendations',
];

export function ScamChecker({
  channel,
  onChannelChange,
  inputValue,
  onInputChange,
  errorMessage,
  apiError,
  onDismissApiError,
  isAnalyzing,
  progressStep,
  onAnalyze,
  onClear,
  onResetAll,
  onSelectSample,
  hasResults,
  textareaRef,
}: ScamCheckerProps) {
  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + CHANNEL_TABS.length) % CHANNEL_TABS.length;
    onChannelChange(CHANNEL_TABS[nextIndex].id);
  };

  return (
    <section
      id="scam-checker"
      className="py-14 lg:py-20 bg-light-background scroll-mt-16"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-3 mb-8 sm:mb-10">
          <h2 className="font-headline text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-light-primary text-balance">
            Let&apos;s check before you click.
          </h2>
          <p className="text-base sm:text-lg text-light-on-surface-variant max-w-xl text-pretty">
            Paste a suspicious English SMS, WhatsApp message, email, or link below.
            We never open submitted links.
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 sm:p-8 flex flex-col gap-6">
          {/* Channel Tabs & Quick Samples */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div
              role="tablist"
              aria-label="Message input type"
              className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant self-start"
            >
              {CHANNEL_TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const isSelected = channel === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onChannelChange(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary ${
                      isSelected
                        ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/80'
                        : 'text-light-on-surface-variant hover:text-light-primary border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-light-on-surface-variant mr-0.5">
                Quick try:
              </span>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectSample(preset.channel, preset.message)}
                  className="px-3 py-1.5 rounded-md bg-light-surface-container-low hover:bg-light-surface-container text-light-primary border border-light-outline-variant text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea Input */}
          <div className="flex flex-col gap-2">
            <label htmlFor="scam-input" className="sr-only">
              Paste your suspicious English message or URL
            </label>
            <textarea
              ref={textareaRef}
              id="scam-input"
              rows={6}
              maxLength={MAX_LENGTH}
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isAnalyzing) {
                  e.preventDefault();
                  onAnalyze();
                }
              }}
              placeholder={CHANNEL_PLACEHOLDERS[channel]}
              className="w-full rounded-xl border border-light-outline-variant bg-light-surface p-4 text-[15px] leading-relaxed text-light-on-surface placeholder:text-light-on-surface-variant/80 focus:border-light-secondary focus:bg-light-surface-container-lowest focus:ring-2 focus:ring-light-secondary/30 focus:outline-none transition-colors duration-150 resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {errorMessage ? (
                <p
                  role="alert"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-danger"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </p>
              ) : (
                <span className="text-xs text-light-on-surface-variant">
                  English messages supported · Press Ctrl + Enter to analyze.
                </span>
              )}

              <span className="font-mono text-xs text-light-on-surface-variant tabular-nums ml-auto">
                {inputValue.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}{' '}
                characters
              </span>
            </div>
          </div>

          {/* Inline Privacy & External AI Disclosure */}
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5 sm:p-4 flex items-start gap-3">
            <ShieldAlert
              className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-[13px] leading-relaxed text-light-on-surface-variant">
              <span className="font-semibold text-light-primary">
                External AI notice:
              </span>{' '}
              Submitted text is sent securely to our server and analyzed by the Gemini
              AI service with stateless handling (no database storage or message
              logging). Do not paste real OTPs, passwords, PINs, CVVs, or bank account
              numbers.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={onAnalyze}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <ScanSearch className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Message'}</span>
              </button>

              <button
                type="button"
                onClick={onClear}
                disabled={isAnalyzing || !inputValue}
                className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-light-surface-container-lowest text-light-primary border border-light-outline-variant text-sm font-semibold hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2"
              >
                Clear
              </button>

              {(hasResults || apiError) && (
                <button
                  type="button"
                  onClick={onResetAll}
                  disabled={isAnalyzing}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* API Error Banner */}
          {apiError && !isAnalyzing && (
            <div
              role="alert"
              className="rounded-xl bg-danger-container border border-danger p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-panel-enter"
            >
              <div className="flex items-start gap-2.5 text-on-danger-container">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">Analysis could not finish</span>
                  <span className="text-xs sm:text-sm">{apiError}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissApiError}
                className="self-start sm:self-center px-3.5 py-1.5 rounded-lg bg-light-surface-container-lowest border border-danger/40 text-xs font-semibold text-on-danger-container hover:bg-light-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Staged Analysis Progress State */}
          {isAnalyzing && (
            <div
              role="status"
              aria-live="polite"
              className="border-t border-light-outline-variant pt-5 flex flex-col gap-3 animate-panel-enter"
            >
              <div className="flex items-center gap-2.5">
                <Loader2
                  className="w-4 h-4 text-light-secondary animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-light-primary">
                  Analyzing message safely without opening links...
                </span>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ANALYSIS_STEPS.map((step, index) => {
                  const isDone = index < progressStep;
                  const isActive = index === progressStep;
                  return (
                    <li
                      key={step}
                      className={`flex items-center gap-2 text-xs sm:text-[13px] ${
                        isDone
                          ? 'text-safe font-medium'
                          : isActive
                            ? 'text-light-primary font-semibold'
                            : 'text-light-on-surface-variant/70'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 text-safe"
                          aria-hidden="true"
                        />
                      ) : isActive ? (
                        <Loader2
                          className="w-4 h-4 shrink-0 animate-spin text-light-secondary"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className="w-4 h-4 rounded-full border border-light-outline-variant shrink-0 inline-block"
                          aria-hidden="true"
                        />
                      )}
                      <span>{step}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
