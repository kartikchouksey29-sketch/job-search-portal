import { CandidateProfile, Job, MatchResult } from '@/types';

const WEIGHTS = {
  skills: 0.40,
  role: 0.25,
  experience: 0.20,
  location: 0.10,
  industry: 0.05
};

export function calculateMatchScore(candidate: CandidateProfile, job: Job): MatchResult {
  const scores = {
    skills: calculateSkillsScore(candidate.skills, job.requiredSkills),
    role: calculateRoleScore(candidate.role, job.title),
    experience: calculateExperienceScore(candidate.experienceYears, job.requiredExperienceYears),
    location: calculateLocationScore(candidate.location, job.location),
    industry: calculateIndustryScore(candidate.industry, job.industry)
  };

  const totalScore =
    (scores.skills * WEIGHTS.skills) +
    (scores.role * WEIGHTS.role) +
    (scores.experience * WEIGHTS.experience) +
    (scores.location * WEIGHTS.location) +
    (scores.industry * WEIGHTS.industry);

  const missingSkills = job.requiredSkills.filter(s => !candidate.skills.some(cs => cs.toLowerCase() === s.toLowerCase()));
  const matchedSkills = job.requiredSkills.filter(s => candidate.skills.some(cs => cs.toLowerCase() === s.toLowerCase()));

  return {
    job,
    overallScore: Math.round(totalScore * 100),
    breakdown: {
      skillsScore: Math.round(scores.skills * 100),
      roleScore: Math.round(scores.role * 100),
      experienceScore: Math.round(scores.experience * 100),
      locationScore: Math.round(scores.location * 100),
      industryScore: Math.round(scores.industry * 100)
    },
    matchingDetails: [`Your ${candidate.role} background aligns with the ${job.title} role.`, ...matchedSkills.map(s => `Matched skill: ${s}`)],
    missingSkills,
    explanation: `Scored based on 40% skills alignment, 25% role title relevance, 20% experience, 10% location, and 5% industry matching.`,
    normalizedWeights: WEIGHTS
  };
}

function calculateSkillsScore(candidateSkills: string[], jobSkills: string[]): number {
  if (jobSkills.length === 0) return 1;
  const common = jobSkills.filter(js => candidateSkills.some(cs => cs.toLowerCase() === js.toLowerCase()));
  return common.length / jobSkills.length;
}

function calculateRoleScore(candidateRole: string, jobTitle: string): number {
  if (!candidateRole || !jobTitle) return 0.4;
  if (candidateRole.toLowerCase() === jobTitle.toLowerCase()) return 1;
  if (jobTitle.toLowerCase().includes(candidateRole.toLowerCase())) return 0.8;
  if (candidateRole.toLowerCase().includes(jobTitle.toLowerCase())) return 0.7;
  return 0.4;
}

function calculateExperienceScore(candidateYears: number, jobYears: number): number {
  if (jobYears === 0) return 1;
  if (candidateYears >= jobYears) return 1;
  return candidateYears / jobYears;
}

function calculateLocationScore(candidateLoc: string, jobLoc: string): number {
  if (!candidateLoc || !jobLoc) return 0.5;
  if (candidateLoc.toLowerCase().includes('remote') || jobLoc.toLowerCase().includes('remote')) return 0.9;
  if (candidateLoc.toLowerCase() === jobLoc.toLowerCase()) return 1;
  return 0;
}

function calculateIndustryScore(candidateInd: string, jobInd: string): number {
  if (!candidateInd || !jobInd) return 0.5;
  if (candidateInd.toLowerCase() === jobInd.toLowerCase()) return 1;
  return 0.5;
}