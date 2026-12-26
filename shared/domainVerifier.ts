import {
  OFFICIAL_DOMAIN_REGISTRY,
  type OfficialOrgRecord,
} from './officialDomains.ts';

export type DomainMatchStatus =
  | 'exact_match'
  | 'subdomain_match'
  | 'mismatch'
  | 'unknown'
  | 'no_url';

export interface ExtractedUrlInfo {
  /** Normalized hostname only — never rendered as a clickable link. */
  hostname: string;
  /** True when the original token used a known URL shortening service. */
  isShortened: boolean;
  /** True when the host is a raw IPv4 address. */
  isIpLiteral: boolean;
  /** True when the top-level domain is commonly abused in phishing. */
  hasSuspiciousTld: boolean;
  /** True when the original URL included deceptive userinfo (`user@host`). */
  hasUserinfoTrick: boolean;
  /** True when the hostname appears to embed a known brand name without matching it. */
  containsBrandLookalike: boolean;
}

export interface DomainCheckItem {
  submittedDomain: string;
  status: Exclude<DomainMatchStatus, 'no_url'>;
  matchedOfficialDomain: string | null;
  explanation: string;
  flags: {
    isShortened: boolean;
    isIpLiteral: boolean;
    hasSuspiciousTld: boolean;
    hasUserinfoTrick: boolean;
    containsBrandLookalike: boolean;
  };
}

export interface DomainVerificationResult {
  overallStatus: DomainMatchStatus;
  claimedOrg: OfficialOrgRecord | null;
  claimedOrgName: string | null;
  officialDomains: string[];
  primarySubmittedDomain: string | null;
  checks: DomainCheckItem[];
  extractedUrls: ExtractedUrlInfo[];
  summary: string;
}

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'ow.ly',
  'buff.ly',
]);

const SUSPICIOUS_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.zip',
  '.buzz',
  '.icu',
  '.shop',
  '.work',
  '.support',
  '.rest',
  '.loan',
];

const URL_TOKEN_REGEX =
  /(?:https?:\/\/[^\s"'<>)\]]+)|(?:\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:[a-zA-Z]{2,24}|\d{1,3})(?:[:/][^\s"'<>)\]]*)?)/gi;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isIpv4Address(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255);
}

/**
 * Pure string hostname normalization — NEVER makes any network request or follows redirects.
 */
export function normalizeHostname(rawCandidate: string): {
  hostname: string | null;
  hasUserinfoTrick: boolean;
} {
  const cleaned = rawCandidate
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/[.,;:!?)]+$/, '');

  if (!cleaned) {
    return { hostname: null, hasUserinfoTrick: false };
  }

  const withScheme = /^https?:\/\//i.test(cleaned)
    ? cleaned
    : `http://${cleaned}`;

  try {
    const parsed = new URL(withScheme);
    const hasUserinfoTrick = Boolean(parsed.username || parsed.password);
    let hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '');

    // Strip leading www. for canonical comparison while keeping exact subdomain checks strict
    hostname = hostname.replace(/^www\./, '');

    if (!hostname || !hostname.includes('.')) {
      return { hostname: null, hasUserinfoTrick };
    }

    const ipv4 = isIpv4Address(hostname);
    if (!ipv4) {
      const labels = hostname.split('.');
      const tld = labels[labels.length - 1];
      // Reject numbers/abbreviations like "Rs.500" or "a.b"
      if (!/^(?:[a-z]{2,24}|xn--[a-z0-9-]+)$/.test(tld)) {
        return { hostname: null, hasUserinfoTrick };
      }
      // Reject empty labels or labels starting/ending with hyphens
      if (labels.some((l) => !l || l.startsWith('-') || l.endsWith('-'))) {
        return { hostname: null, hasUserinfoTrick };
      }
    }

    return { hostname, hasUserinfoTrick };
  } catch {
    return { hostname: null, hasUserinfoTrick: false };
  }
}

export function extractUrlsSafely(text: string): ExtractedUrlInfo[] {
  const sanitized = text.replace(/[\u200B-\u200D\uFEFF]/g, '');
  const results: ExtractedUrlInfo[] = [];
  const seen = new Set<string>();

  const regex = new RegExp(URL_TOKEN_REGEX.source, URL_TOKEN_REGEX.flags);
  let match: RegExpExecArray | null;

  while ((match = regex.exec(sanitized)) !== null) {
    const raw = match[0];
    const startIndex = match.index;

    // Skip plain email address domains (e.g., support@example.com) unless written as a URL
    if (
      startIndex > 0 &&
      sanitized[startIndex - 1] === '@' &&
      !/^https?:\/\//i.test(raw)
    ) {
      continue;
    }

    const { hostname, hasUserinfoTrick } = normalizeHostname(raw);
    if (!hostname || seen.has(hostname)) {
      continue;
    }

    seen.add(hostname);
    const isShortened = Array.from(URL_SHORTENERS).some(
      (short) => hostname === short || hostname.endsWith(`.${short}`)
    );
    const isIpLiteral = isIpv4Address(hostname);
    const hasSuspiciousTld = SUSPICIOUS_TLDS.some((tld) =>
      hostname.endsWith(tld)
    );
    const containsBrandLookalike = OFFICIAL_DOMAIN_REGISTRY.some((org) => {
      if (org.isFictionalDemo) return false;
      const matchesOfficial = org.officialDomains.some((official) => {
        const normOfficial = official.toLowerCase().replace(/^www\./, '');
        return (
          hostname === normOfficial || hostname.endsWith(`.${normOfficial}`)
        );
      });
      if (matchesOfficial) return false;
      return org.aliases.some(
        (alias) => alias.length >= 4 && hostname.includes(alias.replace(/\s+/g, ''))
      );
    });

    results.push({
      hostname,
      isShortened,
      isIpLiteral,
      hasSuspiciousTld,
      hasUserinfoTrick,
      containsBrandLookalike,
    });
  }

  return results;
}

/**
 * Matches a claimed organization name (from user text or AI output) against
 * the configurable official registry. Never invents an official domain.
 */
export function lookupOfficialOrg(
  rawText: string,
  aiClaimedName?: string | null,
  registry: OfficialOrgRecord[] = OFFICIAL_DOMAIN_REGISTRY
): OfficialOrgRecord | null {
  const candidates: string[] = [];
  if (aiClaimedName && aiClaimedName.trim()) {
    candidates.push(aiClaimedName.trim().toLowerCase());
  }
  candidates.push(rawText.toLowerCase());

  for (const candidate of candidates) {
    // 1. Exact/name match first
    for (const org of registry) {
      const orgNameLower = org.name.toLowerCase();
      if (candidate === orgNameLower || candidate.includes(orgNameLower)) {
        return org;
      }
    }

    // 2. Alias match (word-boundary guarded for short acronyms like "sbi" or "pnb")
    for (const org of registry) {
      for (const alias of org.aliases) {
        const lowerAlias = alias.toLowerCase();
        if (lowerAlias.length <= 4) {
          const pattern = new RegExp(`\\b${escapeRegExp(lowerAlias)}\\b`, 'i');
          if (pattern.test(candidate)) {
            return org;
          }
        } else if (candidate.includes(lowerAlias)) {
          return org;
        }
      }
    }
  }

  return null;
}

/**
 * Strictly compares a normalized hostname against a list of official domains.
 * Allows ONLY exact matches or legitimate dot-boundary subdomains (`sub.official.com`).
 * Rejects brand-in-name spoofing such as `sbi.co.in.evil.com` or `sbi-verify.com`.
 */
export function compareHostnameToOfficial(
  submittedHostname: string,
  officialDomains: string[]
): {
  status: 'exact_match' | 'subdomain_match' | 'mismatch';
  matchedOfficialDomain: string | null;
} {
  const normalizedSubmitted = submittedHostname
    .toLowerCase()
    .replace(/\.+$/, '')
    .replace(/^www\./, '');

  for (const official of officialDomains) {
    const normalizedOfficial = official
      .toLowerCase()
      .replace(/\.+$/, '')
      .replace(/^www\./, '');

    if (normalizedSubmitted === normalizedOfficial) {
      return {
        status: 'exact_match',
        matchedOfficialDomain: normalizedOfficial,
      };
    }

    if (normalizedSubmitted.endsWith(`.${normalizedOfficial}`)) {
      return {
        status: 'subdomain_match',
        matchedOfficialDomain: normalizedOfficial,
      };
    }
  }

  return {
    status: 'mismatch',
    matchedOfficialDomain: null,
  };
}

/**
 * Main deterministic domain verification entry point.
 * Separates domain truth completely from AI language analysis.
 */
export function verifyDomains(
  messageText: string,
  aiClaimedOrgName?: string | null,
  registry: OfficialOrgRecord[] = OFFICIAL_DOMAIN_REGISTRY
): DomainVerificationResult {
  const extractedUrls = extractUrlsSafely(messageText);
  const claimedOrg = lookupOfficialOrg(messageText, aiClaimedOrgName, registry);
  const claimedOrgName =
    claimedOrg?.name ??
    (aiClaimedOrgName && aiClaimedOrgName.trim().length > 0
      ? aiClaimedOrgName.trim()
      : null);

  if (extractedUrls.length === 0) {
    const summary = claimedOrg
      ? `No website link was found in this message. If you want to verify ${claimedOrg.name}, visit ${claimedOrg.officialDomains[0]} directly by typing it yourself.`
      : 'No website link was found in this message, so no domain comparison was performed.';

    return {
      overallStatus: 'no_url',
      claimedOrg,
      claimedOrgName,
      officialDomains: claimedOrg ? claimedOrg.officialDomains : [],
      primarySubmittedDomain: null,
      checks: [],
      extractedUrls: [],
      summary,
    };
  }

  const officialDomains = claimedOrg ? claimedOrg.officialDomains : [];

  const checks: DomainCheckItem[] = extractedUrls.map((urlInfo) => {
    const flags = {
      isShortened: urlInfo.isShortened,
      isIpLiteral: urlInfo.isIpLiteral,
      hasSuspiciousTld: urlInfo.hasSuspiciousTld,
      hasUserinfoTrick: urlInfo.hasUserinfoTrick,
      containsBrandLookalike: urlInfo.containsBrandLookalike,
    };

    if (!claimedOrg || officialDomains.length === 0) {
      return {
        submittedDomain: urlInfo.hostname,
        status: 'unknown',
        matchedOfficialDomain: null,
        explanation: claimedOrgName
          ? `We do not have a verified official domain on file for "${claimedOrgName}", so ${urlInfo.hostname} is marked as UNKNOWN instead of assuming a match or mismatch.`
          : `No known organization was matched in our verified registry, so ${urlInfo.hostname} is marked as UNKNOWN. Treat unfamiliar websites carefully.`,
        flags,
      };
    }

    const comparison = compareHostnameToOfficial(
      urlInfo.hostname,
      officialDomains
    );

    if (comparison.status === 'exact_match') {
      return {
        submittedDomain: urlInfo.hostname,
        status: 'exact_match',
        matchedOfficialDomain: comparison.matchedOfficialDomain,
        explanation: `Exact match: ${urlInfo.hostname} matches ${claimedOrg.name}'s official domain (${comparison.matchedOfficialDomain}). Always check the rest of the message for suspicious requests.`,
        flags,
      };
    }

    if (comparison.status === 'subdomain_match') {
      return {
        submittedDomain: urlInfo.hostname,
        status: 'subdomain_match',
        matchedOfficialDomain: comparison.matchedOfficialDomain,
        explanation: `Legitimate subdomain: ${urlInfo.hostname} is a subdomain of ${claimedOrg.name}'s verified official domain (${comparison.matchedOfficialDomain}). Still review the message context before acting.`,
        flags,
      };
    }

    const primaryOfficial = officialDomains[0];
    return {
      submittedDomain: urlInfo.hostname,
      status: 'mismatch',
      matchedOfficialDomain: primaryOfficial,
      explanation: `DOMAIN MISMATCH: This message claims to be from ${claimedOrg.name}, whose official domain is ${primaryOfficial}, but the submitted link uses ${urlInfo.hostname}.`,
      flags,
    };
  });

  // Roll up overall status with worst-case precedence: mismatch > unknown > subdomain_match > exact_match
  let overallStatus: DomainMatchStatus = 'exact_match';
  if (checks.some((c) => c.status === 'mismatch')) {
    overallStatus = 'mismatch';
  } else if (checks.some((c) => c.status === 'unknown')) {
    overallStatus = 'unknown';
  } else if (checks.some((c) => c.status === 'subdomain_match')) {
    overallStatus = 'subdomain_match';
  }

  let summary = '';
  if (overallStatus === 'mismatch' && claimedOrg) {
    const mismatchHost = checks.find((c) => c.status === 'mismatch')?.submittedDomain;
    summary = `This message references ${claimedOrg.name} (${claimedOrg.officialDomains[0]}), but the submitted hostname ${mismatchHost} does not match its official domain.`;
  } else if (overallStatus === 'unknown') {
    summary = claimedOrgName
      ? `PauseProof does not have verified official domains for "${claimedOrgName}" in its local registry. Returning UNKNOWN rather than guessing.`
      : 'No verified organization matched in our official domain registry, so domain verification returned UNKNOWN.';
  } else if (overallStatus === 'subdomain_match' && claimedOrg) {
    summary = `The submitted domain is a valid subdomain of ${claimedOrg.name}'s verified domain. Review the message wording for other scam signs before trusting it.`;
  } else if (claimedOrg) {
    summary = `The submitted domain matches ${claimedOrg.name}'s verified official domain. Still verify unexpected requests directly inside the official app.`;
  }

  return {
    overallStatus,
    claimedOrg,
    claimedOrgName,
    officialDomains,
    primarySubmittedDomain: checks[0]?.submittedDomain ?? null,
    checks,
    extractedUrls,
    summary,
  };
}
