import { CandidateProfile } from '@/types';

const COMMON_SKILLS = [
  'javascript', 'typescript', 'react', 'next.js', 'node.js', 'python', 'java', 'c++', 'c#',
  'sql', 'postgresql', 'mongodb', 'aws', 'azure', 'docker', 'kubernetes', 'git', 'agile',
  'machine learning', 'data analysis', 'product management', 'ui/ux', 'figma', 'html', 'css',
  'tailwind', 'graphql', 'rest api', 'microservices', 'ci/cd', 'linux', 'cybersecurity'
];

const COMMON_INDUSTRIES = [
  'Information Technology', 'Software Development', 'Fintech', 'Healthcare', 'E-commerce',
  'Artificial Intelligence', 'Cybersecurity', 'Cloud Computing', 'Data Analytics', 'EdTech'
];

export function extractProfileFromText(text: string): CandidateProfile {
  const lowerText = text.toLowerCase();

  // Extract Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract Phone
  const phoneMatch = text.match(/(\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract Name (assume lines before first contact info)
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let fullName = lines.length > 0 ? lines[0] : '';

  // Extract Skills
  const foundSkills = COMMON_SKILLS.filter(skill => {
    try {
      // Escape special regex characters in skill (like +, #, .)
      const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
      return regex.test(lowerText);
    } catch (e) {
      return lowerText.includes(skill);
    }
  });

  // Format skills
  const formattedSkills = foundSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1));

  // Extract Experience Years
  let experienceYears = 0;
  const expMatch = lowerText.match(/(\d+)\s*(years?|yrs?)/);
  if (expMatch) {
    experienceYears = parseInt(expMatch[1], 10);
  }

  // Extract Industry
  let industry = '';
  for (const ind of COMMON_INDUSTRIES) {
    if (lowerText.includes(ind.toLowerCase())) {
      industry = ind;
      break;
    }
  }

  // Extract Location
  let location = '';
  const locations = ['New York', 'San Francisco', 'Seattle', 'Austin', 'Boston', 'Chicago', 'Remote', 'London', 'Bengaluru', 'Mumbai', 'Delhi'];
  for (const loc of locations) {
    if (lowerText.includes(loc.toLowerCase())) {
      location = loc;
      break;
    }
  }

  // Extract Role / Job Title
  let role = '';
  const roles = ['Software Engineer', 'Frontend Developer', 'Full Stack Developer', 'Backend Engineer', 'Product Manager', 'Data Scientist', 'DevOps Engineer', 'Cloud Engineer'];
  for (const r of roles) {
    if (lowerText.includes(r.toLowerCase())) {
      role = r;
      break;
    }
  }

  return {
    fullName,
    email,
    phone,
    location,
    role,
    industry,
    experienceYears,
    skills: formattedSkills,
    summary: text.length > 500 ? text.substring(0, 500) + '...' : text
  };
}