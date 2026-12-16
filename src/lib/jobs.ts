import { Job } from '@/types';

export const SAMPLE_JOBS: Job[] = [
  {
    id: 'naukri-1',
    title: 'Senior Full Stack Engineer',
    company: 'TechCorp India',
    location: 'Bengaluru',
    industry: 'Information Technology',
    source: 'Naukri',
    description: 'We are looking for an experienced Senior Full Stack Engineer with strong expertise in React, Node.js, TypeScript, and PostgreSQL. You will build high-scale enterprise applications.',
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
    requiredExperienceYears: 4,
    url: 'https://www.naukri.com/naukri-jobs-senior-full-stack-engineer',
    postedDate: '2026-12-10'
  },
  {
    id: 'indeed-1',
    title: 'Frontend React Developer',
    company: 'Global Innovations',
    location: 'Remote',
    industry: 'Software Development',
    source: 'Indeed',
    description: 'Join our dynamic team building next-gen user interfaces. Required skills include React, TypeScript, Next.js, and Tailwind CSS. Fully remote position available.',
    requiredSkills: ['React', 'TypeScript', 'Next.js', 'Tailwind', 'Git'],
    requiredExperienceYears: 2,
    url: 'https://www.indeed.com/jobs?q=Frontend+React+Developer',
    postedDate: '2026-12-12'
  },
  {
    id: 'adzuna-1',
    title: 'Backend Software Engineer',
    company: 'CloudScale Systems',
    location: 'San Francisco, CA',
    industry: 'Cloud Computing',
    source: 'Adzuna',
    description: 'Seeking a robust backend engineer proficient in Node.js, Python, AWS, Docker, and Kubernetes. Design scalable microservices and distributed systems.',
    requiredSkills: ['Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes', 'SQL'],
    requiredExperienceYears: 5,
    url: 'https://www.adzuna.com/search?q=Backend+Software+Engineer',
    postedDate: '2026-12-11'
  },
  {
    id: 'naukri-2',
    title: 'Data Scientist / ML Engineer',
    company: 'Fintech Solutions Ltd',
    location: 'Mumbai',
    industry: 'Fintech',
    source: 'Naukri',
    description: 'Looking for a Data Scientist with Python, Machine Learning, SQL, and data analysis background to drive our fraud detection and credit scoring models.',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Data Analysis'],
    requiredExperienceYears: 3,
    url: 'https://www.naukri.com/data-scientist-jobs',
    postedDate: '2026-12-13'
  },
  {
    id: 'indeed-2',
    title: 'Software Engineer',
    company: 'StartupHub',
    location: 'Remote',
    industry: 'Information Technology',
    source: 'Indeed',
    description: 'Fast-growing startup seeks a versatile Software Engineer with JavaScript, React, and Git experience. Great culture and equity options.',
    requiredSkills: ['JavaScript', 'React', 'Git', 'REST API'],
    requiredExperienceYears: 1,
    url: 'https://www.indeed.com/jobs?q=Software+Engineer',
    postedDate: '2026-12-14'
  },
  {
    id: 'naukri-3',
    title: 'React Native Mobile Developer',
    company: 'AppWorks',
    location: 'Delhi',
    industry: 'Information Technology',
    source: 'Naukri',
    description: 'Build cross-platform mobile apps using React Native, TypeScript, and Redux. Experience publishing apps to App Store and Google Play required.',
    requiredSkills: ['React Native', 'TypeScript', 'Redux', 'JavaScript'],
    requiredExperienceYears: 2,
    url: 'https://www.naukri.com/react-native-jobs',
    postedDate: '2026-12-15'
  },
  {
    id: 'indeed-3',
    title: 'DevOps Engineer',
    company: 'CloudOps Pro',
    location: 'Remote',
    industry: 'Cloud Computing',
    source: 'Indeed',
    description: 'Manage cloud infrastructure on AWS/Azure, CI/CD pipelines, Docker containers, and Kubernetes clusters. Terraform experience is a big plus.',
    requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Linux'],
    requiredExperienceYears: 4,
    url: 'https://www.indeed.com/jobs?q=DevOps+Engineer',
    postedDate: '2026-12-15'
  }
];

export async function fetchJobs(searchQuery?: string): Promise<Job[]> {
  const adzunaAppId = process.env.ADZUNA_APP_ID;
  const adzunaAppKey = process.env.ADZUNA_APP_KEY;

  let liveJobs: Job[] = [];
  if (adzunaAppId && adzunaAppKey) {
    try {
      const res = await fetch(`https://api.adzuna.com/v1/api/jobs/us/search/1?app_id=${adzunaAppId}&app_key=${adzunaAppKey}&results_per_page=15&what=${encodeURIComponent(searchQuery || 'software')}`);
      const data = await res.json();
      if (data && data.results) {
        liveJobs = data.results.map((item: any, idx: number) => ({
          id: `adzuna-live-${idx}`,
          title: item.title,
          company: item.company?.display_name || 'Adzuna Partner',
          location: item.location?.display_name || 'Remote',
          industry: 'Information Technology',
          source: 'Adzuna',
          description: item.description,
          requiredSkills: ['JavaScript', 'React', 'Python', 'AWS', 'SQL'],
          requiredExperienceYears: 2,
          url: item.redirect_url,
          postedDate: item.created?.substring(0, 10) || '2026-12-15'
        }));
      }
    } catch (e) {
      console.error('Adzuna API error:', e);
    }
  }

  // Generate dynamic search URL fallbacks for Naukri and Indeed if searchQuery is provided
  const queryEncoded = encodeURIComponent(searchQuery || 'software engineer');
  const dynamicNaukriJob: Job = {
    id: `naukri-dynamic-${Date.now()}`,
    title: `${searchQuery || 'Software'} Professional (Naukri Live Search)`,
    company: 'Top Naukri Employers',
    location: 'India / Remote',
    industry: 'Information Technology',
    source: 'Naukri',
    description: `Explore live matching job openings on Naukri for "${searchQuery || 'Software Engineer'}". Click Apply to view all matching listings directly on Naukri.com.`,
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'Python'],
    requiredExperienceYears: 2,
    url: `https://www.naukri.com/${queryEncoded}-jobs`,
    postedDate: '2026-12-16'
  };

  const dynamicIndeedJob: Job = {
    id: `indeed-dynamic-${Date.now()}`,
    title: `${searchQuery || 'Software'} Specialist (Indeed Live Search)`,
    company: 'Top Indeed Employers',
    location: 'Remote / Global',
    industry: 'Information Technology',
    source: 'Indeed',
    description: `Explore live matching job openings on Indeed for "${searchQuery || 'Software Engineer'}". Click Apply to view all matching listings directly on Indeed.com.`,
    requiredSkills: ['JavaScript', 'TypeScript', 'React', 'Git'],
    requiredExperienceYears: 2,
    url: `https://www.indeed.com/jobs?q=${queryEncoded}`,
    postedDate: '2026-12-16'
  };

  const allJobs = [...liveJobs, dynamicNaukriJob, dynamicIndeedJob, ...SAMPLE_JOBS];
  return allJobs;
}