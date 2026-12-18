import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';

// Inline the extraction logic from extractor.ts to avoid import issues in route handlers
function extractProfileFromText(text: string) {
  const lowerText = text.toLowerCase();

  // Extract Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract Phone
  const phoneMatch = text.match(/(\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // Extract Name (first line)
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let fullName = lines.length > 0 ? lines[0] : '';

  // Extract Skills (common skills list)
  const COMMON_SKILLS = [
    'javascript', 'typescript', 'react', 'next.js', 'node.js', 'python', 'java', 'c++', 'c#',
    'sql', 'postgresql', 'mongodb', 'aws', 'azure', 'docker', 'kubernetes', 'git', 'agile',
    'machine learning', 'data analysis', 'product management', 'ui/ux', 'figma', 'html', 'css',
    'tailwind', 'graphql', 'rest api', 'microservices', 'ci/cd', 'linux', 'cybersecurity'
  ];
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
  const formattedSkills = foundSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1));

  // Extract Experience Years
  let experienceYears = 0;
  const expMatch = lowerText.match(/(\d+)\s*(years?|yrs?)/);
  if (expMatch) {
    experienceYears = parseInt(expMatch[1], 10);
  }

  // Extract Industry
  const COMMON_INDUSTRIES = [
    'Information Technology', 'Software Development', 'Fintech', 'Healthcare', 'E-commerce',
    'Artificial Intelligence', 'Cybersecurity', 'Cloud Computing', 'Data Analytics', 'EdTech'
  ];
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

  // Extract Role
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

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let text = '';

    // Try PDF first, then DOCX. Handles missing/incorrect file.type from browsers.
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.pdf')) {
      try {
        const pdfData = await pdf(buffer);
        text = pdfData.text;
      } catch (e) {
        console.error('PDF parsing error:', e);
        return NextResponse.json({ error: 'Failed to extract text from PDF. The file may be encrypted, corrupted, or unsupported.' }, { status: 400 });
      }
    } else if (fileName.endsWith('.docx')) {
      try {
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } catch (e) {
        console.error('DOCX parsing error:', e);
        return NextResponse.json({ error: 'Failed to extract text from DOCX. The file may be encrypted, corrupted, or unsupported.' }, { status: 400 });
      }
    } else {
      // Fallback: try both if extension is missing or unknown
      try {
        const pdfData = await pdf(buffer);
        text = pdfData.text;
      } catch (e) {
        try {
          const result = await mammoth.extractRawText({ buffer });
          text = result.value;
        } catch (e2) {
          return NextResponse.json({ error: 'Unsupported file type. Please upload a PDF or DOCX file.' }, { status: 400 });
        }
      }
    }

    if (!text || text.trim().length < 10) {
      return NextResponse.json({ error: 'No readable text found in the file. Please upload a valid PDF or DOCX resume.' }, { status: 400 });
    }

    const profile = extractProfileFromText(text);

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Resume parsing error:', error);
    return NextResponse.json({ error: 'Failed to parse resume' }, { status: 500 });
  }
}