# JobPortal POC - Smart Job Matching Portal

A production-ready job search portal with AI-powered resume parsing, skill extraction, and transparent weighted job matching algorithm.

## Features

- **Resume Upload & Parsing**: PDF/DOCX upload with automatic skill, role, experience, and location extraction
- **Editable Profile**: Review and correct extracted information before searching
- **Smart Job Matching**: Weighted algorithm (40% Skills, 25% Role, 20% Experience, 10% Location, 5% Industry)
- **Job Search & Filters**: Dynamic filtering by title, industry, location, and minimum match %
- **Transparency**: Detailed match breakdown showing matched skills, missing skills, and scoring explanation
- **Multi-source Jobs**: Adzuna API integration + curated sample data (Naukri/Indeed labeled)
- **Apply Links**: Opens original job postings in new tabs (no auto-submission)
- **Responsive UI**: Modern, accessible design with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Custom UI Components
- **Resume Parsing**: pdf-parse (PDF), mammoth (DOCX)
- **Semantic Similarity**: Xenova/all-MiniLM-L6-v2 (browser WASM)
- **Deployment**: Vercel (public HTTPS)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone and navigate
cd job-search-portal

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Add your Adzuna API keys (optional - uses sample data without them)
# Get free keys at https://developer.adzuna.com/
# ADZUNA_APP_ID=your_id
# ADZUNA_APP_KEY=your_key

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scoring Methodology

The matching engine uses a **weighted scoring system** with transparent normalization:

### Weights
| Factor | Weight | Description |
|--------|--------|-------------|
| Skills Match | 40% | Jaccard similarity between candidate skills and job requirements |
| Role Relevance | 25% | Semantic/keyword similarity between candidate role and job title |
| Experience | 20% | min(candidate_years, required_years) / required_years (capped at 100%) |
| Location | 10% | Exact match = 100%, Remote = 80%, Mismatch = 0% |
| Industry | 5% | Exact match = 100%, Related = 50%, Mismatch = 0% |

### Normalization
When candidate profile fields are missing, the engine **renormalizes weights** across available fields:
- If no location specified: remaining weights redistribute proportionally
- Prevents bias against incomplete profiles
- Score = Σ(field_score × field_weight) / Σ(provided_weights)

### Detailed Breakdown
Every job match includes:
- Overall match percentage (0-100%)
- Individual factor scores (0-100% each)
- Matched skills list
- Missing skills list
- Plain-language explanation of calculation

### Bias Prevention
The system **never uses** protected characteristics:
- Age, gender, religion, race, ethnicity
- Marital status, disability, veteran status
- Any demographic information from resume

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── upload-resume/     # PDF/DOCX parsing endpoint
│   │   └── jobs/search/       # Job search & matching endpoint
│   ├── page.tsx               # Main dashboard
│   └── layout.tsx
├── components/
│   ├── ui/                    # Button, Card, Input, Badge
│   ├── resume-upload.tsx      # Drag-drop file upload
│   ├── profile-editor.tsx     # Editable extracted profile
│   ├── filter-panel.tsx       # Search filters
│   ├── job-card.tsx           # Job result with match %
│   └── job-results.tsx        # Results list
├── lib/
│   ├── extractor.ts           # Resume text → structured profile
│   ├── matching-engine.ts     # Weighted scoring algorithm
│   ├── vector.ts              # MiniLM embeddings + similarity
│   ├── jobs.ts                # Job source adapters (Adzuna + samples)
│   └── dedup.ts               # Deduplication + link validation
├── types/index.ts             # TypeScript interfaces
└── context/
    └── CandidateProfileContext.tsx  # Global profile state
```

## Deployment to Vercel (Public HTTPS)

### One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/job-search-portal)

### Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Environment Variables (Vercel Dashboard → Settings → Environment Variables)
```
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
```

### Custom Domain (Optional)
- Go to Vercel Dashboard → Project → Settings → Domains
- Add your domain and configure DNS

## Testing Checklist

- [ ] Upload PDF resume → profile extracted correctly
- [ ] Upload DOCX resume → profile extracted correctly
- [ ] Edit profile fields → changes persist
- [ ] Apply filters (title, industry, location) → results update
- [ ] Min score 90% → excludes 70% matches
- [ ] Min score 0% → shows all jobs
- [ ] Each job shows match % badge
- [ ] Click job → shows matched/missing skills + explanation
- [ ] Apply button opens original URL in new tab
- [ ] Duplicate jobs from multiple sources appear once
- [ ] Broken/404 job links flagged
- [ ] Deployed URL works independently of local machine

## Known Limitations

1. **Adzuna Free Tier**: Rate limited (~1000 req/day), country-restricted
2. **Naukri/Indeed**: No public API - using curated sample data with clear `source` labels
3. **MiniLM in Browser**: Initial load downloads ~90MB WASM model
4. **No Auth**: Profile stored in localStorage only (no accounts/sessions)
5. **Resume Parsing**: Accuracy depends on PDF/DOCX formatting quality
6. **Semantic Similarity**: Runs client-side; may be slow on older devices

## License

MIT - Built as a POC for demonstration purposes.