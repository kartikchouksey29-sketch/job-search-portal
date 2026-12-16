export type CandidateProfile = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  role: string;
  industry: string;
  experienceYears: number;
  skills: string[];
  summary: string;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  industry: string;
  source: 'Naukri' | 'Indeed' | 'Adzuna' | 'LinkedIn' | 'Glassdoor';
  description: string;
  requiredSkills: string[];
  requiredExperienceYears: number;
  url: string;
  postedDate: string;
};

export type MatchResult = {
  job: Job;
  overallScore: number; // 0 to 100
  breakdown: {
    skillsScore: number; // 0 to 100
    roleScore: number; // 0 to 100
    experienceScore: number; // 0 to 100
    locationScore: number; // 0 to 100
    industryScore: number; // 0 to 100
    semanticScore?: number; // 0 to 100
  };
  matchingDetails: string[];
  missingSkills: string[];
  explanation: string;
  normalizedWeights: {
    skills: number;
    role: number;
    experience: number;
    location: number;
    industry: number;
    semantic?: number;
  };
};

export type FilterState = {
  titleQuery: string;
  industryQuery: string;
  locationQuery: string;
  minScore: number;
};