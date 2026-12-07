# PersonaX

**PersonaX** is an enterprise-grade B2B Ideal Customer Profile (ICP), Buyer Persona, and Multi-Platform Target Company Intelligence Workspace designed for sales, product marketing, and go-to-market (GTM) teams.

---

## 🛑 The Problem

Building an accurate Go-to-Market (GTM) strategy is plagued by friction:
1. **Scattered Prospect Intelligence**: Revenue and marketing teams waste countless hours manually hopping across dozens of isolated platforms (LinkedIn, Apollo.io, G2, Crunchbase, GitHub, BuiltWith, Wappalyzer, and regional directories) to piece together prospect lists.
2. **Disconnected Buyer Personas**: Traditional market research outputs generic buyer personas decoupled from real customer evidence, lacking concrete pain points, objection handling, and pitch lines.
3. **Lack of Technographic & Contact Clarity**: Finding verified contact emails, phone numbers, and technographic stack details (frameworks, analytics, and cloud hosting) requires expensive enterprise tooling with steep learning curves and rigid data silos.

---

## ✨ The Solution

**PersonaX** solves these challenges by providing an autonomous, AI-powered intelligence workspace:
- **Instant ICP & Persona Synthesis**: Enter your product website, pricing, and 3–5 existing customers. PersonaX performs live web research to synthesize precise target industries, company size & stage, geographic & tech fit, and exactly 3 interlinked buyer personas with top pain points, objections, and pitch lines—complete with the strategic reasoning behind every choice.
- **Interlinked Company Matchup View**: Toggle between standard breakdown and side-by-side **Interlinked Company Matchup Columns** where each target company is directly paired with its matching buyer persona, company strength/headcount, pain points, and outreach inbox channels.
- **43+ Multi-Platform Sweeps**: Automatically discovers lookalike target companies across 43 open-source and B2B directories, complete with infinite scroll batch collection and CSV export.
- **Technographic Profiling & Verified Contacts**: Extracts tech stack signals, headquarters location, direct contact emails, phone numbers, and social links.

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or bun

### Step 1: Clone the Repository
```bash
git clone https://github.com/TeamFleetStudio/PersonaX.git
cd PersonaX
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env` and add your Google Gemini API key and Firebase credentials:
```bash
cp .env.example .env
```
*(Note: If no API key is provided, PersonaX automatically defaults to a robust synthesized intelligence fallback mode).*

### Step 4: Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 5: Build for Production
```bash
npm run build
```

---

## 🤖 AI & Technology Stack

- **AI SDK**: Powered by `@google/genai` TypeScript SDK with native Google Search grounding, multi-model fallback (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`), and structured JSON response schemas.
- **Technographic & Scraping Engine**: Custom server-side web scraper with parallel page crawls (`/about`, `/contact`), header/cookie/HTML technographic fingerprinting, and Cloudflare obfuscated email decoding.
- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (Monk Botanical Tea frosted sage-mist aesthetic), Lucide icons.
- **Backend**: Node.js & Express API proxy (`/api/generate-icp`, `/api/scrape-companies`) mounted via Vite middleware.
- **Database & Auth**: Google Cloud Firestore & Firebase Authentication with owner-scoped security rules.
- **Testing & Quality**: Unit tested with `node:test`, TypeScript type-checked (`tsc --noEmit`), and WCAG AA accessibility compliance.
