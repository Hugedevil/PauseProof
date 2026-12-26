import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  AnalyzeRequestSchema,
  AnalyzeResponseSchema,
  type AnalyzeResponse,
  type RiskLevel,
  type WarningItem,
} from './shared/schemas.ts';
import {
  extractUrlsSafely,
  verifyDomains,
} from './shared/domainVerifier.ts';
import { ORG_CATEGORY_LABELS } from './shared/officialDomains.ts';
import {
  AnalyzerError,
  analyzeMessageWithGemini,
} from './server/geminiAnalyzer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lightweight in-memory rate limit (no user message text stored or logged)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

// Periodically clear expired buckets so memory remains bounded
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of ipBuckets.entries()) {
    if (now > bucket.resetAt) {
      ipBuckets.delete(key);
    }
  }
}, RATE_WINDOW_MS).unref();

const RISK_LABELS: Record<RiskLevel, string> = {
  high: 'High Risk',
  medium: 'Medium Risk',
  low: 'Low Risk',
  unknown: 'Unable to Determine',
};

function mergeWarningsWithDomainChecks(
  aiWarnings: WarningItem[],
  domainResult: ReturnType<typeof verifyDomains>
): WarningItem[] {
  const merged: WarningItem[] = [...aiWarnings];

  for (const check of domainResult.checks) {
    if (check.status === 'mismatch') {
      const alreadyMentioned = merged.some(
        (w) =>
          w.category === 'suspicious_link' &&
          w.evidence.toLowerCase().includes(check.submittedDomain.toLowerCase())
      );
      if (!alreadyMentioned) {
        merged.unshift({
          category: 'suspicious_link',
          title: 'Domain Mismatch Detected',
          explanation: check.explanation,
          evidence: check.submittedDomain,
          severity: 'high',
        });
      }
    } else if (check.flags.isShortened) {
      const alreadyMentioned = merged.some(
        (w) =>
          w.category === 'suspicious_link' &&
          w.evidence.toLowerCase().includes(check.submittedDomain.toLowerCase())
      );
      if (!alreadyMentioned) {
        merged.push({
          category: 'suspicious_link',
          title: 'Shortened Link Hides Real Destination',
          explanation:
            'Shortened URLs disguise the final website address, making it difficult to verify who operates the page before clicking.',
          evidence: check.submittedDomain,
          severity: 'medium',
        });
      }
    } else if (check.flags.isIpLiteral) {
      merged.push({
        category: 'suspicious_link',
        title: 'Raw IP Address Used Instead of Domain',
        explanation:
          'Legitimate banks, government portals, and payment apps rarely send customers to bare numerical IP addresses.',
        evidence: check.submittedDomain,
        severity: 'high',
      });
    } else if (check.flags.hasUserinfoTrick) {
      merged.push({
        category: 'suspicious_link',
        title: 'Deceptive Link Formatting',
        explanation:
          'The link uses an "@" prefix designed to display a trusted name before redirecting browsers to a different hostname.',
        evidence: check.submittedDomain,
        severity: 'high',
      });
    } else if (check.flags.hasSuspiciousTld) {
      const alreadyMentioned = merged.some(
        (w) =>
          w.category === 'suspicious_link' &&
          w.evidence.toLowerCase().includes(check.submittedDomain.toLowerCase())
      );
      if (!alreadyMentioned) {
        merged.push({
          category: 'suspicious_link',
          title: 'Unusual Domain Extension',
          explanation:
            'This domain extension is frequently abused in phishing messages. Confirm the organization independently before opening it.',
          evidence: check.submittedDomain,
          severity: 'medium',
        });
      }
    }
  }

  return merged.slice(0, 10);
}

function computeOverallRisk(
  aiRisk: RiskLevel,
  domainResult: ReturnType<typeof verifyDomains>,
  warnings: WarningItem[]
): { level: RiskLevel; meterPercentage: number; headlineOverride?: string } {
  const hasHighWarning = warnings.some((w) => w.severity === 'high');
  const hasAnyLinkRisk = domainResult.checks.some(
    (c) =>
      c.status === 'mismatch' ||
      c.flags.isIpLiteral ||
      c.flags.hasUserinfoTrick
  );

  // Deterministic mismatch ALWAYS escalates to high risk
  if (hasAnyLinkRisk || aiRisk === 'high') {
    const score = Math.min(96, Math.max(76, 62 + warnings.length * 8));
    return {
      level: 'high',
      meterPercentage: score,
      headlineOverride:
        domainResult.overallStatus === 'mismatch'
          ? 'Suspicious Activity & Domain Mismatch Detected'
          : undefined,
    };
  }

  if (
    aiRisk === 'medium' ||
    hasHighWarning ||
    domainResult.checks.some(
      (c) => c.flags.isShortened || c.flags.hasSuspiciousTld || c.flags.containsBrandLookalike
    )
  ) {
    return { level: 'medium', meterPercentage: Math.min(68, Math.max(48, 36 + warnings.length * 8)) };
  }

  // If no known org, no URL, and no warning signs, avoid falsely marking as "Low Risk"
  if (
    aiRisk === 'unknown' ||
    (!domainResult.claimedOrg &&
      domainResult.overallStatus === 'no_url' &&
      warnings.length === 0)
  ) {
    return {
      level: 'unknown',
      meterPercentage: 30,
      headlineOverride: 'Unable to Determine — Verify Carefully',
    };
  }

  // Even when a domain matches, if warnings exist do not show "Low Risk" blindly
  if (warnings.length >= 2) {
    return { level: 'medium', meterPercentage: 54 };
  }
  if (warnings.length === 1) {
    return { level: 'medium', meterPercentage: 44 };
  }

  return { level: 'low', meterPercentage: 14 };
}

function buildRecommendedActions(
  aiSteps: string[],
  riskLevel: RiskLevel,
  domainResult: ReturnType<typeof verifyDomains>
): string[] {
  const steps = [...aiSteps];

  const mentionsHelpline = steps.some(
    (s) => s.includes('1930') || s.toLowerCase().includes('cybercrime.gov.in')
  );
  if ((riskLevel === 'high' || riskLevel === 'medium') && !mentionsHelpline) {
    steps.push(
      'If you already clicked, shared details, or lost money, report immediately via National Cybercrime Helpline 1930 or cybercrime.gov.in.'
    );
  }

  const mentionsOfficialVisit = steps.some((s) =>
    domainResult.officialDomains.some((d) => s.toLowerCase().includes(d))
  );
  if (
    domainResult.claimedOrg &&
    domainResult.officialDomains.length > 0 &&
    !mentionsOfficialVisit &&
    steps.length < 6
  ) {
    steps.push(
      `Check your account independently by opening ${domainResult.claimedOrg.name}'s official app or typing ${domainResult.officialDomains[0]} directly.`
    );
  }

  return steps.slice(0, 6);
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline response hardening headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  // Malformed JSON error handler
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        error: 'Invalid JSON request payload.',
        code: 'INVALID_JSON',
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a minute before analyzing another message.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    const parsedBody = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      const firstIssue = parsedBody.error.issues[0]?.message ?? 'Invalid input.';
      res.status(400).json({
        error: firstIssue,
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const { message, channel } = parsedBody.data;

    try {
      // Step 1: Deterministic plain-text URL extraction (never fetches or visits URLs)
      const extractedUrls = extractUrlsSafely(message);
      const hostnames = extractedUrls.map((u) => u.hostname);

      // Step 2: Server-side Gemini language analysis (stateless: store: false)
      const aiResult = await analyzeMessageWithGemini(message, channel, hostnames);

      // Step 3: Deterministic domain verification against the official registry
      const domainResult = verifyDomains(message, aiResult.claimedOrganization);

      // Step 4: Merge warnings and enforce deterministic precedence
      const mergedWarnings = mergeWarningsWithDomainChecks(
        aiResult.warnings,
        domainResult
      );
      const riskComputation = computeOverallRisk(
        aiResult.aiRiskAssessment,
        domainResult,
        mergedWarnings
      );

      const recommendedActions = buildRecommendedActions(
        aiResult.safeNextSteps,
        riskComputation.level,
        domainResult
      );

      const responsePayload: AnalyzeResponse = {
        overallRisk: riskComputation.level,
        riskLabel: RISK_LABELS[riskComputation.level],
        riskHeadline: riskComputation.headlineOverride ?? aiResult.riskHeadline,
        riskSummary: aiResult.riskSummary,
        meterPercentage: riskComputation.meterPercentage,
        organization: {
          claimedName: domainResult.claimedOrgName,
          category: domainResult.claimedOrg
            ? ORG_CATEGORY_LABELS[domainResult.claimedOrg.category]
            : null,
          confidence: domainResult.claimedOrg
            ? 'high'
            : aiResult.organizationConfidence,
          inOfficialRegistry: Boolean(domainResult.claimedOrg),
          isFictionalDemo: Boolean(domainResult.claimedOrg?.isFictionalDemo),
        },
        extractedUrls: domainResult.extractedUrls,
        domainVerification: {
          overallStatus: domainResult.overallStatus,
          officialDomains: domainResult.officialDomains,
          primarySubmittedDomain: domainResult.primarySubmittedDomain,
          checks: domainResult.checks,
          summary: domainResult.summary,
        },
        warnings: mergedWarnings,
        whySuspicious: aiResult.whySuspicious,
        uncertaintyNote: aiResult.uncertaintyNote,
        recommendedActions,
        disclaimer:
          'PauseProof combines AI language analysis with deterministic domain checks to highlight warning indicators. It does not guarantee that a message is definitively safe or fraudulent.',
        analyzedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        channel,
      };

      const finalValidation = AnalyzeResponseSchema.safeParse(responsePayload);
      if (!finalValidation.success) {
        res.status(500).json({
          error: 'Analysis response failed validation. Please try again.',
          code: 'RESPONSE_VALIDATION_ERROR',
        });
        return;
      }

      res.json(finalValidation.data);
    } catch (err) {
      if (err instanceof AnalyzerError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
        });
        return;
      }
      // Do NOT log req.body or user message text
      console.error('[PauseProof] Unexpected error in /api/analyze');
      res.status(500).json({
        error: 'An unexpected server error occurred while analyzing the message.',
        code: 'INTERNAL_ERROR',
      });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PauseProof server listening on http://localhost:${PORT}`);
  });
}

createApp().catch(() => {
  console.error('Failed to start PauseProof server');
  process.exit(1);
});
