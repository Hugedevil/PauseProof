import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  compareHostnameToOfficial,
  extractUrlsSafely,
  normalizeHostname,
  verifyDomains,
} from '../shared/domainVerifier.ts';

describe('PauseProof Deterministic Domain Verification Engine', () => {
  it('TEST A: Flags XYZ Bank lookalike domain as DOMAIN MISMATCH', () => {
    const message =
      'URGENT: Your XYZ Bank account will be suspended within 2 hours due to incomplete KYC. Update immediately at https://xyz-verification-example.com to avoid blockage.';
    const res = verifyDomains(message, 'XYZ Bank');

    assert.equal(res.claimedOrg?.name, 'XYZ Bank');
    assert.equal(res.claimedOrg?.isFictionalDemo, true);
    assert.equal(res.primarySubmittedDomain, 'xyz-verification-example.com');
    assert.equal(res.overallStatus, 'mismatch');
    assert.deepEqual(res.officialDomains, ['xyzbank.com']);
  });

  it('TEST B: Lottery message with no URL and unknown organizer returns no_url without inventing domains', () => {
    const message =
      'Congratulations! Your mobile number won Rs 15,00,000 in the National Rewards Lucky Draw. Pay a refundable Rs 1,499 processing fee and share your UPI PIN to release funds.';
    const res = verifyDomains(message, 'National Rewards Lucky Draw');

    assert.equal(res.claimedOrg, null);
    assert.equal(res.overallStatus, 'no_url');
    assert.deepEqual(res.officialDomains, []);
    assert.equal(res.primarySubmittedDomain, null);
  });

  it('TEST C: Verified official bank domain returns exact_match (including .bank.in)', () => {
    const msgLegacy =
      'Your HDFC Bank statement is ready at https://hdfcbank.com. Do not share your OTP.';
    const resLegacy = verifyDomains(msgLegacy, 'HDFC Bank');
    assert.equal(resLegacy.overallStatus, 'exact_match');
    assert.equal(resLegacy.primarySubmittedDomain, 'hdfcbank.com');

    const msgBankIn =
      'Your HDFC Bank alert: sign in directly at https://hdfc.bank.in';
    const resBankIn = verifyDomains(msgBankIn, 'HDFC Bank');
    assert.equal(resBankIn.overallStatus, 'exact_match');
    assert.equal(resBankIn.primarySubmittedDomain, 'hdfc.bank.in');
  });

  it('TEST D: Message with no identifiable company or URL returns no_url and null claimedOrg', () => {
    const message =
      'Hi, please confirm if you are available for a quick call tomorrow afternoon regarding your recent request.';
    const res = verifyDomains(message, null);

    assert.equal(res.claimedOrg, null);
    assert.equal(res.claimedOrgName, null);
    assert.equal(res.overallStatus, 'no_url');
    assert.deepEqual(res.officialDomains, []);
  });

  it('Unlisted organization with a URL returns UNKNOWN instead of mismatch or match', () => {
    const message = 'Check your booking on https://my-local-bakery-example.com';
    const res = verifyDomains(message, 'My Local Bakery');

    assert.equal(res.claimedOrg, null);
    assert.equal(res.overallStatus, 'unknown');
    assert.deepEqual(res.officialDomains, []);
  });

  it('Allows legitimate subdomains on dot boundaries only', () => {
    const legSub = compareHostnameToOfficial('netbanking.hdfcbank.com', [
      'hdfcbank.com',
    ]);
    assert.equal(legSub.status, 'subdomain_match');

    // Spoofed prefix containing brand name before another TLD
    const spoofSub = compareHostnameToOfficial('sbi.co.in.evil-login.com', [
      'sbi.co.in',
    ]);
    assert.equal(spoofSub.status, 'mismatch');

    // Concatenated lookalike without dot boundary
    const spoofConcat = compareHostnameToOfficial('evil-hdfcbank.com', [
      'hdfcbank.com',
    ]);
    assert.equal(spoofConcat.status, 'mismatch');
  });

  it('Detects deceptive userinfo@ trick, raw IP literals, and URL shorteners', () => {
    const urls = extractUrlsSafely(
      'Click https://hdfcbank.com@evil-site.xyz/login or http://192.0.2.55/kyc or https://bit.ly/3abc'
    );
    assert.equal(urls.length, 3);

    const userinfo = urls.find((u) => u.hostname === 'evil-site.xyz');
    assert.ok(userinfo);
    assert.equal(userinfo.hasUserinfoTrick, true);
    assert.equal(userinfo.hasSuspiciousTld, true);

    const ip = urls.find((u) => u.hostname === '192.0.2.55');
    assert.ok(ip);
    assert.equal(ip.isIpLiteral, true);

    const short = urls.find((u) => u.hostname === 'bit.ly');
    assert.ok(short);
    assert.equal(short.isShortened, true);
  });

  it('Does not misclassify plain email domains or currency strings as URLs', () => {
    const urls = extractUrlsSafely(
      'Pay Rs.500 only. Support email: help@example.com'
    );
    assert.equal(urls.length, 0);

    const norm = normalizeHostname('https://www.SBI.CO.IN./');
    assert.equal(norm.hostname, 'sbi.co.in');
  });
});
