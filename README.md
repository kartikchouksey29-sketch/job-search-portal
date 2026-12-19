# Job Search Portal - Setup & Maintenance Instructions

## Overview
The Job Search Portal is a full-stack Next.js application that supports resume upload (PDF/DOCX), automatic profile extraction, weighted job matching, filtering, and seamless application opening.

## Features
1. **Resume Processing**: Securely parses PDF and DOCX uploads to extract skills, roles, experience, and location.
2. **Weighted Matching Algorithm**: Transparently scores jobs using a configurable scoring system:
   - Skills match: 40%
   - Role relevance: 25%
   - Experience: 20%
   - Location: 10%
   - Industry: 5%
3. **Job Listings**: Integrates sample feeds mimicking Naukri and Indeed with duplicate removal and link validation.
4. **Application Process**: Opens the original job posting in a new tab without automated submission.
5. **Responsive UI**: Built with Tailwind CSS, fully responsive across desktop and mobile devices.

## Setup Instructions
1. Clone the repository and navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment
Deploy easily to Vercel or Render by connecting your Git repository. Ensure environment variables are configured if external APIs are integrated.
