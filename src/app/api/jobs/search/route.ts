import { NextRequest, NextResponse } from 'next/server';
import { fetchJobs } from '@/lib/jobs';
import { deduplicateJobs } from '@/lib/dedup';
import { calculateMatchScore } from '@/lib/matching-engine';
import { CandidateProfile } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profile, filters } = body as { profile: CandidateProfile; filters: any };

    if (!profile) {
      return NextResponse.json({ error: 'Profile required' }, { status: 400 });
    }

    const searchQuery = filters?.titleQuery || '';
    const jobs = await fetchJobs(searchQuery);
    const uniqueJobs = deduplicateJobs(jobs);

    // Apply filters
    let filtered = uniqueJobs.filter(job => {
      const titleMatch = !filters?.titleQuery || job.title.toLowerCase().includes(filters.titleQuery.toLowerCase());
      const industryMatch = !filters?.industryQuery || job.industry.toLowerCase().includes(filters.industryQuery.toLowerCase());
      const locationMatch = !filters?.locationQuery || job.location.toLowerCase().includes(filters.locationQuery.toLowerCase());
      return titleMatch && industryMatch && locationMatch;
    });

    // Calculate match scores (async function now)
    const scoredPromises = filtered.map(job => calculateMatchScore(profile, job));
    const scored = await Promise.all(scoredPromises);

    // Filter by min score
    const minScore = filters?.minScore || 0;
    const filteredByScore = scored.filter(r => r.overallScore >= minScore);

    // Sort by highest match
    filteredByScore.sort((a, b) => b.overallScore - a.overallScore);

    return NextResponse.json({ jobs: filteredByScore });
  } catch (error) {
    console.error('Job search error:', error);
    return NextResponse.json({ error: 'Failed to search jobs' }, { status: 500 });
  }
}