'use client';

import { useState, useCallback } from 'react';
import { useCandidateProfile } from '@/context/CandidateProfileContext';
import { MatchResult, FilterState } from '@/types';
import { ResumeUpload } from '@/components/resume-upload';
import { ProfileEditor } from '@/components/profile-editor';
import { FilterPanel } from '@/components/filter-panel';
import { JobResults } from '@/components/job-results';
import { CandidateProfileProvider } from '@/context/CandidateProfileContext';
import { Briefcase, User, FileSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [filters, setFilters] = useState<FilterState>({
    titleQuery: '',
    industryQuery: '',
    locationQuery: '',
    minScore: 0
  });

  const handleSearch = useCallback(() => {
    console.log('Search triggered with filters:', filters);
  }, [filters]);

  return (
    <CandidateProfileProvider>
      <main className="min-h-screen bg-slate-50">
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="text-blue-600 w-6 h-6" />
              <h1 className="text-xl font-bold">JobPortal POC</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#jobs" className="text-sm font-medium hover:text-blue-600">Find Jobs</a>
              <a href="#companies" className="text-sm font-medium hover:text-blue-600">Company Reviews</a>
              <a href="#salaries" className="text-sm font-medium hover:text-blue-600">Salaries</a>
            </nav>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">Log In</Button>
              <Button size="sm">Sign Up</Button>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold">Your Profile</h2>
              </div>
              <ResumeUpload />
              <ProfileEditor />
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <FileSearch className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold">Job Search</h2>
              </div>
              <FilterPanel
                onSearch={handleSearch}
                filters={filters}
                onFiltersChange={setFilters}
              />
              <JobResults filters={filters} />
            </div>
          </div>
        </div>
      </main>
    </CandidateProfileProvider>
  );
}