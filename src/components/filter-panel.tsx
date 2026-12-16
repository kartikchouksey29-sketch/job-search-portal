'use client';

import { useState, useEffect } from 'react';
import { useCandidateProfile } from '@/context/CandidateProfileContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';

export function FilterPanel({ onSearch, filters: initialFilters, onFiltersChange }: {
  onSearch: () => void;
  filters: {
    titleQuery: string;
    industryQuery: string;
    locationQuery: string;
    minScore: number;
  };
  onFiltersChange: (filters: {
    titleQuery: string;
    industryQuery: string;
    locationQuery: string;
    minScore: number;
  }) => void;
}) {
  const { profile } = useCandidateProfile();
  const [filters, setFilters] = useState({
    titleQuery: '',
    industryQuery: '',
    locationQuery: '',
    minScore: 0
  });

  useEffect(() => {
    // Initialize with profile values
    setFilters({
      titleQuery: profile.role || '',
      industryQuery: profile.industry || '',
      locationQuery: profile.location || '',
      minScore: 0
    });
  }, [profile]);

  useEffect(() => {
    // Sync with parent filters
    setFilters(initialFilters);
  }, [initialFilters]);

  const handleChange = (key: string, value: string | number) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  return (
    <div className="space-y-4 p-4 bg-background border rounded-lg">
      <h3 className="font-semibold">Job Search Filters</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          placeholder="Job Title / Role"
          value={filters.titleQuery}
          onChange={e => handleChange('titleQuery', e.target.value)}
        />
        <Input
          placeholder="Industry"
          value={filters.industryQuery}
          onChange={e => handleChange('industryQuery', e.target.value)}
        />
        <Input
          placeholder="Location"
          value={filters.locationQuery}
          onChange={e => handleChange('locationQuery', e.target.value)}
        />
        <div className="flex items-center gap-4">
          <label className="text-sm">Min Match %: {filters.minScore}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={filters.minScore}
            onChange={e => handleChange('minScore', parseInt(e.target.value))}
            className="flex-1"
          />
        </div>
      </div>
      <Button className="w-full" onClick={onSearch}>
        <Search className="w-4 h-4 mr-2" />
        Search Jobs
      </Button>
    </div>
  );
}