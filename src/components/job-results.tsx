'use client';

import { useState, useEffect } from 'react';
import { useCandidateProfile } from '@/context/CandidateProfileContext';
import { MatchResult, FilterState } from '@/types';
import { JobCard } from '@/components/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function JobResults({ filters }: { filters: FilterState }) {
  const { profile } = useCandidateProfile();
  const [results, setResults] = useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile.fullName && !profile.role) return;

    const runSearch = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/jobs/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile, filters }),
        });

        if (!response.ok) {
          throw new Error('Failed to search jobs');
        }

        const data = await response.json();
        setResults(data.jobs || []);
      } catch (e) {
        setError('Failed to search jobs. Please try again.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };

    runSearch();
  }, [profile, filters]);

  if (isLoading) {
    return <div className="text-center py-8">Loading jobs...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  if (results.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No matching jobs found. Try adjusting your filters.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{results.length} job{results.length !== 1 ? 's' : ''} found</h3>
        <Badge variant="secondary">Sorted by match %</Badge>
      </div>
      {results.map((matchResult) => (
        <JobCard key={matchResult.job.id} job={matchResult.job} matchResult={matchResult} />
      ))}
    </div>
  );
}