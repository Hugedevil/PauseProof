# PauseProof — Pause. Check. Protect.

PauseProof is a full-stack financial scam detection and awareness web application built for Indian users. It helps users inspect suspicious **SMS messages, WhatsApp forwards, emails, and website URLs** by pairing **server-side Gemini AI language analysis** with a **deterministic official domain verification engine**.

---

## Core Architecture

1. **Frontend (React + TypeScript + Tailwind CSS)**
   - Preserves the calm, trustworthy PauseProof visual design across desktop, tablet, and mobile.
   - Four input channels: SMS, WhatsApp, Email, and Website URL.
   - Clear inline disclosure stating that submitted text is sent to an external AI service without storage or message logging.
   - Six-part results view:
     - **A. Overall Risk Assessment** (`High Risk`, `Medium Risk`, `Low Risk`, `Unable to Determine`)
     - **B. Organization Identification**
     - **C. Domain Comparison** (`EXACT MATCH`, `SUBDOMAIN MATCH`, `DOMAIN MISMATCH`, `UNKNOWN`, `NO URL FOUND`)
     - **D. Detected Warning Signs** (every warning cites exact evidence from the submitted message)
     - **E. Why This Is Suspicious** (plain English + honest uncertainty notes)
     - **F. Recommended Safe Actions** (including National Cybercrime Helpline **1930** and `cybercrime.gov.in`)
   - Dedicated **Demo Test Cases (Tests A–D)** section for live hackathon walkthroughs.

2. **Server API (`server.ts` + `server/geminiAnalyzer.ts`)**
   - `POST /api/analyze` — validates request payloads with Zod, runs deterministic URL extraction, invokes Gemini (`gemini-helium` via `@google/genai` Interactions API with `store: false` and structured JSON output), validates responses against strict Zod schemas, merges deterministic domain truth, and returns clean JSON.
   - `GET /api/health` — lightweight server health and AI configuration status check.
   - Rate limited in memory (`30 req/min/IP`) with `16kb` payload limit and zero logging of submitted message bodies.

3. **Deterministic Domain Verification (`shared/domainVerifier.ts` + `shared/officialDomains.ts`)**
   - Never trusts the AI model to verify whether a domain is official.
   - Normalizes hostnames strictly using pure string parsing (**zero network fetches, crawling, or redirects**).
   - Allows **only exact domain matches or dot-boundary subdomains** against the configurable Indian official domain registry (Banks including `.bank.in`, UPI & Payments, Telecom, Government, and Couriers).
   - Rejects brand-in-name spoofing (e.g., `xyz-verification-example.com`, `sbi.co.in.evil-login.com`, `evil-hdfcbank.com`).
   - Returns `UNKNOWN` for organizations not present in the registry — never invents official domains.
   - `XYZ Bank` (`xyzbank.com`) is explicitly marked `isFictionalDemo: true` solely for Test A demonstrations.

---

## Safety & Privacy Safeguards

- Submitted URLs are **never** opened, fetched, crawled, or redirected.
- Submitted URLs are **never** rendered as clickable links (inert plain text only).
- Submitted messages are **never** persisted to databases, files, or application logs.
- `GEMINI_API_KEY` stays strictly on the server (`process.env.GEMINI_API_KEY`) and is never bundled into frontend code.
- Gemini calls pass `store: false` for stateless processing.
- Users are clearly advised inline not to paste real OTPs, passwords, PINs, CVVs, or account numbers.

---

## Getting Started

### Prerequisites
- Node.js `22+`
- A Gemini API key set via environment variables

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your key:
```bash
cp .env.example .env
```
Variables:
- `GEMINI_API_KEY` — server-side Gemini API key (required for `/api/analyze`).
- `PORT` — server port (defaults to `3000`).
- `APP_URL` — deployed host URL (optional).

### 3. Run in Development
```bash
npm run dev
```
The Express + Vite server listens on `http://localhost:3000`.

### 4. Run Deterministic Domain Tests
```bash
npm test
```
Verifies Tests A, B, C, and D along with subdomain boundary checks, brand-spoofing rejections, userinfo `@` tricks, raw IP URLs, and URL shorteners.

### 5. Build & Start for Production
```bash
npm run build
NODE_ENV=production npm start
```

---

## Deployment

Set `GEMINI_API_KEY` in your hosting platform's secret manager (for example, Cloud Run / AI Studio **Settings > Secrets**), run `npm run build` during the build step, and start the production server with `npm start` (`node server.ts`). Ensure `PORT` matches your platform's exposed port (default `3000`).

---

## Disclaimer

PauseProof highlights potential fraud warning indicators using AI language analysis and deterministic official domain checks. It does **not** guarantee that any message or website is definitively safe or definitively fraudulent. Always verify urgent financial requests directly inside the organization's official app or by typing its official domain yourself.
