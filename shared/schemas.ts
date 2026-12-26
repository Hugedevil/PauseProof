import { z } from 'zod';

export const ChannelSchema = z.enum(['sms', 'whatsapp', 'email', 'url']);
export type ChannelType = z.infer<typeof ChannelSchema>;

export const AnalyzeRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Please paste a message or URL before analyzing.')
    .max(2000, 'Please keep the submitted text under 2,000 characters.'),
  channel: ChannelSchema.default('sms'),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const RiskLevelSchema = z.enum(['high', 'medium', 'low', 'unknown']);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const WarningCategorySchema = z.enum([
  'urgency',
  'suspicious_link',
  'financial_request',
  'sensitive_info',
  'impersonation',
]);
export type WarningCategory = z.infer<typeof WarningCategorySchema>;

export const WarningSeveritySchema = z.enum(['high', 'medium', 'low']);

export const WarningItemSchema = z.object({
  category: WarningCategorySchema,
  title: z.string().min(1).max(120),
  explanation: z.string().min(1).max(400),
  evidence: z.string().min(1).max(300),
  severity: WarningSeveritySchema,
});
export type WarningItem = z.infer<typeof WarningItemSchema>;

export const GeminiAnalysisSchema = z.object({
  claimedOrganization: z.string().nullable(),
  organizationConfidence: z.enum(['high', 'medium', 'low', 'none']),
  aiRiskAssessment: RiskLevelSchema,
  riskHeadline: z.string().min(1).max(120),
  riskSummary: z.string().min(1).max(400),
  warnings: z.array(WarningItemSchema).max(10),
  whySuspicious: z.string().min(1).max(900),
  safeNextSteps: z.array(z.string().min(1).max(260)).min(1).max(8),
  uncertaintyNote: z.string().min(1).max(350),
});
export type GeminiAnalysis = z.infer<typeof GeminiAnalysisSchema>;

export const DomainMatchStatusSchema = z.enum([
  'exact_match',
  'subdomain_match',
  'mismatch',
  'unknown',
  'no_url',
]);
export type DomainMatchStatus = z.infer<typeof DomainMatchStatusSchema>;

export const DomainCheckItemSchema = z.object({
  submittedDomain: z.string(),
  status: z.enum(['exact_match', 'subdomain_match', 'mismatch', 'unknown']),
  matchedOfficialDomain: z.string().nullable(),
  explanation: z.string(),
  flags: z.object({
    isShortened: z.boolean(),
    isIpLiteral: z.boolean(),
    hasSuspiciousTld: z.boolean(),
    hasUserinfoTrick: z.boolean(),
    containsBrandLookalike: z.boolean(),
  }),
});

export const AnalyzeResponseSchema = z.object({
  overallRisk: RiskLevelSchema,
  riskLabel: z.string(),
  riskHeadline: z.string(),
  riskSummary: z.string(),
  meterPercentage: z.number().min(0).max(100),
  organization: z.object({
    claimedName: z.string().nullable(),
    category: z.string().nullable(),
    confidence: z.enum(['high', 'medium', 'low', 'none']),
    inOfficialRegistry: z.boolean(),
    isFictionalDemo: z.boolean(),
  }),
  extractedUrls: z.array(
    z.object({
      hostname: z.string(),
      isShortened: z.boolean(),
      isIpLiteral: z.boolean(),
      hasSuspiciousTld: z.boolean(),
      hasUserinfoTrick: z.boolean(),
      containsBrandLookalike: z.boolean(),
    })
  ),
  domainVerification: z.object({
    overallStatus: DomainMatchStatusSchema,
    officialDomains: z.array(z.string()),
    primarySubmittedDomain: z.string().nullable(),
    checks: z.array(DomainCheckItemSchema),
    summary: z.string(),
  }),
  warnings: z.array(WarningItemSchema),
  whySuspicious: z.string(),
  uncertaintyNote: z.string(),
  recommendedActions: z.array(z.string()),
  disclaimer: z.string(),
  analyzedAt: z.string(),
  channel: ChannelSchema,
});
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;
