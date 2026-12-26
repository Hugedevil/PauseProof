import type { ChannelType } from '../../shared/schemas';

export interface SamplePreset {
  id: string;
  label: string;
  channel: ChannelType;
  message: string;
}

export interface DemoTestCase {
  id: 'test-a' | 'test-b' | 'test-c' | 'test-d';
  code: string;
  title: string;
  channel: ChannelType;
  message: string;
  expectedBullets: string[];
  tag: string;
}

export interface AwarenessExample {
  id: string;
  category: string;
  severity: 'danger' | 'warning';
  channel: ChannelType;
  quote: string;
  sampleMessage: string;
  redFlags: string;
  safetyTip: string;
}

export const CHANNEL_PLACEHOLDERS: Record<ChannelType, string> = {
  sms: 'Paste the suspicious SMS text here...\n\nExample: URGENT! Your XYZ Bank account will be blocked today. Verify your KYC immediately: https://xyz-verification-example.com',
  whatsapp:
    'Paste the suspicious WhatsApp message or forwarded alert here...\n\nExample: Congratulations! You won Rs 25,00,000 in a lucky draw. Pay a processing fee to claim your prize.',
  email:
    'Paste the suspicious email text or sender link here...\n\nExample: Dear Customer, your netbanking access requires immediate verification at https://bank-verify-portal.com',
  url: 'Paste the suspicious website URL here...\n\nExample: https://xyz-verification-example.com',
};

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'kyc',
    label: 'Fake KYC SMS',
    channel: 'sms',
    message:
      'URGENT! Your XYZ Bank account will be blocked today. Verify your KYC immediately: https://xyz-verification-example.com',
  },
  {
    id: 'prize',
    label: 'Lottery Fee',
    channel: 'whatsapp',
    message:
      'Congratulations! You won Rs 25,00,000 in the Festival Lucky Draw. Pay Rs 1,999 processing fee today via UPI to claim your prize: https://fest-prize-claim.in',
  },
  {
    id: 'official',
    label: 'Official Domain',
    channel: 'sms',
    message:
      'Your HDFC Bank A/C ending 4821 has been credited with INR 5,000.00 on 26-Dec-26. For account details, visit https://hdfc.bank.in',
  },
];

export const DEMO_TEST_CASES: DemoTestCase[] = [
  {
    id: 'test-a',
    code: 'Test A',
    title: 'Fake Bank KYC Alert',
    tag: 'Domain Mismatch',
    channel: 'sms',
    message:
      'URGENT: Your XYZ Bank account will be suspended within 2 hours due to incomplete KYC. Update immediately at https://xyz-verification-example.com to avoid blockage.',
    expectedBullets: [
      'Flags urgency & threat warning with quoted evidence',
      'Returns DOMAIN MISMATCH against xyzbank.com (fictional demo fixture)',
      'Explains high phishing risk in plain English',
    ],
  },
  {
    id: 'test-b',
    code: 'Test B',
    title: 'Lottery Prize & Processing Fee',
    tag: 'Financial Request',
    channel: 'whatsapp',
    message:
      'Congratulations! Your mobile number won Rs 15,00,000 in the National Rewards Lucky Draw. Pay a refundable Rs 1,499 processing fee and share your UPI PIN to release funds.',
    expectedBullets: [
      'Flags prize/payment & sensitive credential warnings',
      'Explains why upfront fees and UPI PIN requests are red flags',
      'Returns UNKNOWN domain status (no URL or registry match)',
    ],
  },
  {
    id: 'test-c',
    code: 'Test C',
    title: 'Verified Official Domain',
    tag: 'Exact Match',
    channel: 'sms',
    message:
      'Dear Customer, your HDFC Bank statement for December 2026 is ready. View it securely by signing in directly at https://hdfcbank.com. Do not share your OTP with anyone.',
    expectedBullets: [
      'Confirms EXACT MATCH for hdfcbank.com in official registry',
      'Still analyzes message language for hidden warning signs',
      'Keeps non-definitive caution guidance',
    ],
  },
  {
    id: 'test-d',
    code: 'Test D',
    title: 'No Company or Website',
    tag: 'Unable to Verify',
    channel: 'sms',
    message:
      'Hi, please confirm if you are available for a quick call tomorrow afternoon regarding your recent request.',
    expectedBullets: [
      'Identifies no known organization (null / unknown)',
      'No invented domain verification result (NO URL FOUND)',
      'Shows clear uncertainty explanation',
    ],
  },
];

export const AWARENESS_EXAMPLES: AwarenessExample[] = [
  {
    id: 'fake-kyc',
    category: 'Fake KYC Update',
    severity: 'danger',
    channel: 'sms',
    quote:
      '"Dear Customer, your XYZ Bank PAN/KYC is expired. Update within 2 hours or account will be blocked: xyz-kyc-update.com"',
    sampleMessage:
      'Dear Customer, your XYZ Bank PAN/KYC is expired. Update within 2 hours or account will be blocked: https://xyz-kyc-update.com',
    redFlags:
      '2-hour deadline pressure and a non-official website link asking for PAN or KYC details.',
    safetyTip:
      "Banks never ask you to update KYC via random SMS links. Use your bank's official app.",
  },
  {
    id: 'fake-suspension',
    category: 'Fake Account Suspension',
    severity: 'danger',
    channel: 'email',
    quote:
      '"ALERT: Your SBI netbanking access is suspended due to unusual login. Verify immediately: sbi-secure-login-help.com"',
    sampleMessage:
      'ALERT: Your SBI netbanking access is suspended due to unusual login. Verify immediately: https://sbi-secure-login-help.com',
    redFlags:
      'Fear-inducing suspension claim paired with a lookalike domain instead of sbi.bank.in or sbi.co.in.',
    safetyTip:
      "Open your bank's official website directly by typing the address yourself.",
  },
  {
    id: 'lottery-prize',
    category: 'Lottery & Prize Scam',
    severity: 'warning',
    channel: 'whatsapp',
    quote:
      '"Congratulations! You won Rs 25,00,000 in Paytm Lucky Draw. Pay Rs 1,999 processing fee to claim: paytm-prize-claim.in"',
    sampleMessage:
      'Congratulations! You won Rs 25,00,000 in Paytm Lucky Draw. Pay Rs 1,999 processing fee to claim: https://paytm-prize-claim.in',
    redFlags:
      'Unsolicited cash prize requiring an upfront "processing fee" on an unverified site.',
    safetyTip:
      'Legitimate rewards never ask you to pay money first to receive a prize.',
  },
  {
    id: 'fake-delivery',
    category: 'Fake Delivery Request',
    severity: 'warning',
    channel: 'sms',
    quote:
      '"India Post: Your parcel is on hold due to incomplete address. Pay Rs 25 redelivery fee today: indiapost-track-fee.com"',
    sampleMessage:
      'India Post: Your parcel is on hold due to incomplete address. Pay Rs 25 redelivery fee today: https://indiapost-track-fee.com',
    redFlags:
      'Small fee designed to steal card details, hosted on a non-government domain instead of indiapost.gov.in.',
    safetyTip:
      'Track parcels only on official .gov.in or verified courier websites.',
  },
  {
    id: 'otp-upi',
    category: 'OTP & UPI Fraud',
    severity: 'danger',
    channel: 'whatsapp',
    quote:
      '"PhonePe Cashback: Approve the Rs 4,500 collect request and enter your UPI PIN + OTP to receive money instantly."',
    sampleMessage:
      'PhonePe Cashback: Approve the Rs 4,500 collect request and enter your UPI PIN and OTP to receive money instantly.',
    redFlags:
      'Asks you to enter your UPI PIN or share an OTP to "receive" money.',
    safetyTip:
      'You never need to enter a UPI PIN or share an OTP to receive money.',
  },
  {
    id: 'impersonation',
    category: 'Impersonation Message',
    severity: 'danger',
    channel: 'sms',
    quote:
      '"TRAI Notice: Your mobile SIM will be disconnected in 2 hours. Call or verify via: trai-sim-verify-portal.com"',
    sampleMessage:
      'TRAI Notice: Your mobile SIM will be disconnected in 2 hours. Verify via: https://trai-sim-verify-portal.com',
    redFlags:
      'Pretends to be a government regulator with urgent disconnection threats and an unofficial link.',
    safetyTip:
      "Verify telecom notices directly with your mobile operator's official customer care.",
  },
];
