'use client';

import { MatchResult } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';

export function JobCard({ job, matchResult }: { job: MatchResult['job']; matchResult: MatchResult }) {
  const handleApply = () => {
    if (job.url) {
      window.open(job.url, '_blank');
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row justify-between items-start gap-4 pb-2">
        <div>
          <CardTitle className="text-lg">{job.title}</CardTitle>
          <p className="text-sm text-muted-foreground font-medium">{job.company}</p>
        </div>
        <Badge variant="default" className="text-lg px-3 py-1">
          {matchResult.overallScore}%
        </Badge>
      </CardHeader>
      <CardContent className="pb-2">
        <p className="text-sm text-slate-600 line-clamp-3 mb-3">{job.description}</p>
        <div className="flex flex-wrap gap-2">
          {job.requiredSkills.slice(0, 5).map(skill => (
            <Badge key={skill} variant="outline" className="text-xs bg-slate-50">{skill}</Badge>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span>{job.location}</span>
          <span>•</span>
          <span>{job.source}</span>
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Button size="sm" onClick={handleApply} className="w-full">
          Apply Now
        </Button>
      </CardFooter>
    </Card>
  );
}