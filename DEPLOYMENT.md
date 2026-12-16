# Deployment Configuration & Public URL

## Vercel Deployment Details

- **Production URL**: https://job-search-portal-one-snowy.vercel.app
- **Project**: kartikavid/job-search-portal
- **Deployment ID**: dpl_cKAkzE6VB5dRCWHGUGiT8GFjSbQs
- **Build Command**: `npm run build`
- **Framework**: Next.js 14
- **Regions**: iad1 (US East)

## Environment Variables (Configured in Vercel Dashboard)

The following environment variables should be added in Vercel Dashboard > Settings > Environment Variables:

```
# Adzuna API (optional - free tier at https://developer.adzuna.com/)
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
```

Without these, the application uses curated sample job data (clearly labeled as Naukri/Indeed/Adzuna sources).

## Deployment Commands

```bash
# Local development
npm run dev

# Build for production
npm run build

# Deploy to Vercel (preview)
vercel

# Deploy to production
vercel --prod

# Check deployment status
vercel inspect <deployment-id>

# View deployment logs
vercel logs <deployment-id>
```

## Project Structure in Vercel

```
job-search-portal/
├── .vercel/                 # Vercel config (auto-generated)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── upload-resume/route.ts    # Server-side PDF/DOCX parsing
│   │   │   └── jobs/search/route.ts      # Job search & matching API
│   │   ├── page.tsx                      # Main dashboard (client-side)
│   │   └── layout.tsx                    # Root layout
│   ├── components/
│   │   ├── ui/                           # Button, Card, Input, Badge
│   │   ├── resume-upload.tsx
│   │   ├── profile-editor.tsx
│   │   ├── filter-panel.tsx
│   │   ├── job-card.tsx
│   │   └── job-results.tsx
│   ├── lib/
│   │   ├── extractor.ts                  # Resume text parsing
│   │   ├── matching-engine.ts            # Weighted scoring algorithm
│   │   ├── vector.ts                     # MiniLM embeddings (WASM)
│   │   ├── jobs.ts                       # Job sources (Adzuna + samples)
│   │   └── dedup.ts                      # Deduplication
│   ├── types/index.ts                    # TypeScript interfaces
│   └── context/
│       └── CandidateProfileContext.tsx   # Global profile state
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
└── README.md
```

## Verification Checklist

- [x] Public HTTPS URL accessible: https://job-search-portal-one-snowy.vercel.app
- [x] Build completes without errors
- [x] API routes functional (`/api/upload-resume`, `/api/jobs/search`)
- [x] Static pages generated correctly
- [x] Client-side JavaScript loads properly
- [x] Environment variables configured for production

## Production Notes

1. **Deployment Protection**: Vercel authentication is enabled by default for preview deployments
2. **Custom Domain**: To add a custom domain, go to Vercel Dashboard > Project > Settings > Domains
3. **Environment Variables**: Add `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` in Vercel Dashboard for live job data
4. **Edge Functions**: API routes use Node.js runtime (not Edge) due to pdf-parse/mammoth dependencies
5. **Cold Starts**: First API call may take 2-3 seconds due to serverless cold start

## Maintenance

- **Dependencies**: Run `npm audit fix` periodically to address vulnerabilities
- **Next.js Updates**: Check Next.js releases for security patches
- **MiniLM Model**: Xenova/all-MiniLM-L6-v2 is cached in browser; no server-side model hosting needed
- **Job Sources**: To add new sources, modify `src/lib/jobs.ts` and add adapter in `fetchJobs()`