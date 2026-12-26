export type OrgCategory =
  | 'bank'
  | 'upi_payments'
  | 'telecom'
  | 'government'
  | 'courier';

export interface OfficialOrgRecord {
  id: string;
  name: string;
  category: OrgCategory;
  aliases: string[];
  officialDomains: string[];
  /**
   * True only for clearly labeled fictional demo fixtures referenced in
   * hackathon test cases (e.g., XYZ Bank in Test A). Never presented as a real institution.
   */
  isFictionalDemo?: boolean;
}

export const ORG_CATEGORY_LABELS: Record<OrgCategory, string> = {
  bank: 'Banking',
  upi_payments: 'UPI & Digital Payments',
  telecom: 'Telecom & Regulator',
  government: 'Government Service',
  courier: 'Courier & Logistics',
};

/**
 * Configurable registry of verified official domains for Indian organizations.
 * Bank records include both official `.bank.in` domains and established primary domains.
 * If an organization is NOT listed here, the domain verifier MUST return `unknown`
 * rather than inventing an official domain or assuming a match/mismatch.
 */
export const OFFICIAL_DOMAIN_REGISTRY: OfficialOrgRecord[] = [
  // --- Major Indian Banks ---
  {
    id: 'sbi',
    name: 'State Bank of India (SBI)',
    category: 'bank',
    aliases: ['state bank of india', 'yonosbi', 'yono sbi', 'onlinesbi', 'sbi'],
    officialDomains: ['sbi.bank.in', 'sbi.co.in', 'onlinesbi.sbi', 'bank.sbi'],
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    category: 'bank',
    aliases: ['hdfc bank', 'hdfcbank', 'hdfc'],
    officialDomains: ['hdfc.bank.in', 'hdfcbank.com'],
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    category: 'bank',
    aliases: ['icici bank', 'icicibank', 'icici'],
    officialDomains: ['icici.bank.in', 'icicibank.com'],
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    category: 'bank',
    aliases: ['axis bank', 'axisbank'],
    officialDomains: ['axis.bank.in', 'axisbank.com'],
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    category: 'bank',
    aliases: ['kotak mahindra bank', 'kotak mahindra', 'kotak bank', 'kotak811', 'kotak'],
    officialDomains: ['kotak.bank.in', 'kotak.com'],
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank (PNB)',
    category: 'bank',
    aliases: ['punjab national bank', 'pnbindia', 'pnb one', 'pnb'],
    officialDomains: ['pnb.bank.in', 'pnbindia.in'],
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    category: 'bank',
    aliases: ['bank of baroda', 'bob world', 'bankofbaroda'],
    officialDomains: ['bankofbaroda.bank.in', 'bankofbaroda.in'],
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    category: 'bank',
    aliases: ['canara bank', 'canarabank'],
    officialDomains: ['canarabank.bank.in', 'canarabank.com'],
  },

  // --- UPI & Digital Payments ---
  {
    id: 'phonepe',
    name: 'PhonePe',
    category: 'upi_payments',
    aliases: ['phonepe', 'phone pe'],
    officialDomains: ['phonepe.com'],
  },
  {
    id: 'paytm',
    name: 'Paytm',
    category: 'upi_payments',
    aliases: ['paytm'],
    officialDomains: ['paytm.com'],
  },
  {
    id: 'google-pay',
    name: 'Google Pay',
    category: 'upi_payments',
    aliases: ['google pay', 'gpay'],
    officialDomains: ['pay.google.com'],
  },
  {
    id: 'bhim-upi',
    name: 'BHIM UPI (NPCI)',
    category: 'upi_payments',
    aliases: ['bhim upi', 'bhim', 'npci'],
    officialDomains: ['bhimupi.org.in', 'npci.org.in'],
  },

  // --- Telecom Operators & Regulator ---
  {
    id: 'airtel',
    name: 'Airtel',
    category: 'telecom',
    aliases: ['bharti airtel', 'airtel'],
    officialDomains: ['airtel.in'],
  },
  {
    id: 'jio',
    name: 'Jio',
    category: 'telecom',
    aliases: ['reliance jio', 'myjio', 'jio'],
    officialDomains: ['jio.com'],
  },
  {
    id: 'vi',
    name: 'Vi (Vodafone Idea)',
    category: 'telecom',
    aliases: ['vodafone idea', 'myvi', 'vi telecom'],
    officialDomains: ['myvi.in'],
  },
  {
    id: 'trai',
    name: 'TRAI (Telecom Regulatory Authority of India)',
    category: 'telecom',
    aliases: ['telecom regulatory authority of india', 'trai'],
    officialDomains: ['trai.gov.in'],
  },

  // --- Government Portals & Services ---
  {
    id: 'india-post',
    name: 'India Post',
    category: 'government',
    aliases: ['india post', 'indiapost', 'indian postal service'],
    officialDomains: ['indiapost.gov.in'],
  },
  {
    id: 'income-tax',
    name: 'Income Tax Department',
    category: 'government',
    aliases: ['income tax department', 'income tax', 'incometax', 'e-filing'],
    officialDomains: ['incometax.gov.in', 'incometaxindia.gov.in'],
  },
  {
    id: 'uidai',
    name: 'UIDAI (Aadhaar)',
    category: 'government',
    aliases: ['unique identification authority', 'uidai', 'myaadhaar', 'aadhaar'],
    officialDomains: ['uidai.gov.in'],
  },
  {
    id: 'epfo',
    name: 'EPFO',
    category: 'government',
    aliases: ['employees provident fund', 'epfo', 'epfindia'],
    officialDomains: ['epfindia.gov.in', 'epfo.gov.in'],
  },
  {
    id: 'cybercrime',
    name: 'National Cyber Crime Reporting Portal',
    category: 'government',
    aliases: ['national cyber crime', 'cybercrime portal', 'cybercrime.gov.in'],
    officialDomains: ['cybercrime.gov.in'],
  },

  // --- Couriers & Logistics ---
  {
    id: 'bluedart',
    name: 'Blue Dart',
    category: 'courier',
    aliases: ['blue dart', 'bluedart'],
    officialDomains: ['bluedart.com'],
  },
  {
    id: 'dtdc',
    name: 'DTDC',
    category: 'courier',
    aliases: ['dtdc courier', 'dtdc'],
    officialDomains: ['dtdc.com'],
  },
  {
    id: 'delhivery',
    name: 'Delhivery',
    category: 'courier',
    aliases: ['delhivery'],
    officialDomains: ['delhivery.com'],
  },

  // --- Fictional Demo Fixture (explicitly labeled for Test A demonstration) ---
  {
    id: 'xyz-bank-demo',
    name: 'XYZ Bank',
    category: 'bank',
    aliases: ['xyz bank', 'xyzbank'],
    officialDomains: ['xyzbank.com'],
    isFictionalDemo: true,
  },
];
