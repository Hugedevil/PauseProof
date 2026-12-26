import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ANALYSIS_STEPS, ScamChecker } from './components/ScamChecker';
import { AnalysisResults } from './components/AnalysisResults';
import { DemoTestCases } from './components/DemoTestCases';
import { HowItWorks } from './components/HowItWorks';
import { WhyPauseProof } from './components/WhyPauseProof';
import { AwarenessSection } from './components/AwarenessSection';
import { Footer } from './components/Footer';
import type { AwarenessExample, DemoTestCase } from './data/knowledgeBase';
import {
  AnalyzeResponseSchema,
  type AnalyzeResponse,
  type ChannelType,
} from '../shared/schemas';

const REQUEST_TIMEOUT_MS = 25_000;

export default function App() {
  const [channel, setChannel] = useState<ChannelType>('sms');
  const [inputValue, setInputValue] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      abortRef.current?.abort();
    };
  }, [clearTimers]);

  const focusChecker = useCallback(() => {
    const checkerSection = document.getElementById('scam-checker');
    checkerSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 280);
  }, []);

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    if (value.trim().length > 0) {
      setErrorMessage(null);
    }
  }, []);

  const handleSelectSample = useCallback(
    (sampleChannel: ChannelType, message: string) => {
      setChannel(sampleChannel);
      setInputValue(message);
      setErrorMessage(null);
      setApiError(null);
      textareaRef.current?.focus();
    },
    []
  );

  const executeAnalysis = useCallback(
    async (textToAnalyze: string, targetChannel: ChannelType) => {
      const trimmed = textToAnalyze.trim();
      if (!trimmed) {
        setErrorMessage('Please paste a message or URL before analyzing.');
        textareaRef.current?.focus();
        return;
      }

      abortRef.current?.abort();
      clearTimers();

      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      setErrorMessage(null);
      setApiError(null);
      setResult(null);
      setIsAnalyzing(true);
      setProgressStep(0);

      progressTimerRef.current = window.setInterval(() => {
        setProgressStep((prev) =>
          prev < ANALYSIS_STEPS.length - 1 ? prev + 1 : prev
        );
      }, 650);

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, channel: targetChannel }),
          signal: controller.signal,
        });

        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok) {
          const serverMsg =
            payload &&
            typeof payload === 'object' &&
            'error' in payload &&
            typeof (payload as { error?: unknown }).error === 'string'
              ? (payload as { error: string }).error
              : `Analysis request failed (HTTP ${response.status}). Please try again.`;
          setApiError(serverMsg);
          return;
        }

        const validated = AnalyzeResponseSchema.safeParse(payload);
        if (!validated.success) {
          setApiError(
            'The server returned an unexpected response format. Please try again.'
          );
          return;
        }

        setProgressStep(ANALYSIS_STEPS.length);
        setResult(validated.data);

        window.setTimeout(() => {
          resultsRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }, 80);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setApiError(
            'The request timed out before finishing. Please check your connection and try again.'
          );
        } else {
          setApiError(
            'Could not reach the PauseProof analysis server. Please try again in a moment.'
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        clearTimers();
        setIsAnalyzing(false);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [clearTimers]
  );

  const handleAnalyze = useCallback(() => {
    void executeAnalysis(inputValue, channel);
  }, [executeAnalysis, inputValue, channel]);

  const handleClear = useCallback(() => {
    setInputValue('');
    setErrorMessage(null);
    setApiError(null);
    textareaRef.current?.focus();
  }, []);

  const handleResetAll = useCallback(() => {
    abortRef.current?.abort();
    clearTimers();
    setInputValue('');
    setChannel('sms');
    setErrorMessage(null);
    setApiError(null);
    setIsAnalyzing(false);
    setProgressStep(0);
    setResult(null);
    textareaRef.current?.focus();
  }, [clearTimers]);

  const handleCheckAnother = useCallback(() => {
    setResult(null);
    setInputValue('');
    setErrorMessage(null);
    setApiError(null);
    focusChecker();
  }, [focusChecker]);

  const handleRunTestCase = useCallback(
    (tc: DemoTestCase) => {
      setChannel(tc.channel);
      setInputValue(tc.message);
      setErrorMessage(null);
      setApiError(null);
      focusChecker();
      window.setTimeout(() => {
        void executeAnalysis(tc.message, tc.channel);
      }, 320);
    },
    [executeAnalysis, focusChecker]
  );

  const handleTestAwarenessExample = useCallback(
    (example: AwarenessExample) => {
      setChannel(example.channel);
      setInputValue(example.sampleMessage);
      setErrorMessage(null);
      setApiError(null);
      setResult(null);
      focusChecker();
    },
    [focusChecker]
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      <Header onGetStarted={focusChecker} />

      <main className="flex-1">
        <Hero onCheckClick={focusChecker} />

        <ScamChecker
          channel={channel}
          onChannelChange={setChannel}
          inputValue={inputValue}
          onInputChange={handleInputChange}
          errorMessage={errorMessage}
          apiError={apiError}
          onDismissApiError={() => setApiError(null)}
          isAnalyzing={isAnalyzing}
          progressStep={progressStep}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
          onResetAll={handleResetAll}
          onSelectSample={handleSelectSample}
          hasResults={result !== null}
          textareaRef={textareaRef}
        />

        {result && (
          <AnalysisResults
            result={result}
            onCheckAnother={handleCheckAnother}
            sectionRef={resultsRef}
          />
        )}

        <DemoTestCases onRunTestCase={handleRunTestCase} />
        <HowItWorks />
        <WhyPauseProof />
        <AwarenessSection onTestExample={handleTestAwarenessExample} />
      </main>

      <Footer />
    </div>
  );
}
