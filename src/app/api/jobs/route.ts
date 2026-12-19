import { NextResponse } from "next/server";

const MOCK_JOBS = [
  {
    id: "1",
    title: "Senior Software Engineer",
    company: "TechCorp Solutions",
    location: "Bangalore, India",
    source: "Naukri",
    description: "We are looking for a Senior Software Engineer with 5+ years of experience in React, Node.js, and AWS. Responsibilities include designing scalable web applications, mentoring junior developers, and collaborating with cross-functional teams.",
    url: "https://www.naukri.com/job-listings-senior-software-engineer-techcorp-solutions-bangalore-123456",
    industry: "Information Technology",
    requiredSkills: ["React", "Node.js", "AWS", "TypeScript", "MongoDB", "Docker"],
    experienceLevel: "5+ years",
  },
  {
    id: "2",
    title: "Full Stack Developer",
    company: "Innovate Labs",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Join our dynamic team as a Full Stack Developer. Required: 3+ years experience with Python, Django, React, and PostgreSQL. Experience with CI/CD pipelines and cloud platforms preferred.",
    url: "https://in.indeed.com/viewjob?jk=fullstack-dev-innovate-labs-mumbai-789012",
    industry: "Software Development",
    requiredSkills: ["Python", "Django", "React", "PostgreSQL", "Docker", "Git"],
    experienceLevel: "3+ years",
  },
  {
    id: "3",
    title: "Frontend Developer",
    company: "Creative Digital Agency",
    location: "Delhi, India",
    source: "Naukri",
    description: "Seeking a passionate Frontend Developer with expertise in React, Vue.js, and modern CSS frameworks. 2+ years experience building responsive web applications.",
    url: "https://www.naukri.com/job-listings-frontend-developer-creative-digital-delhi-345678",
    industry: "Digital Marketing",
    requiredSkills: ["React", "Vue.js", "TypeScript", "Tailwind CSS", "HTML5", "CSS3"],
    experienceLevel: "2+ years",
  },
  {
    id: "4",
    title: "DevOps Engineer",
    company: "CloudScale Inc",
    location: "Hyderabad, India",
    source: "Indeed",
    description: "DevOps Engineer needed with strong background in Kubernetes, AWS, Terraform, and CI/CD. 4+ years experience managing cloud infrastructure at scale.",
    url: "https://in.indeed.com/viewjob?jk=devops-engineer-cloudscale-hyderabad-901234",
    industry: "Cloud Computing",
    requiredSkills: ["Kubernetes", "AWS", "Terraform", "Docker", "Jenkins", "Python", "Linux"],
    experienceLevel: "4+ years",
  },
  {
    id: "5",
    title: "Data Scientist",
    company: "Analytics Pro",
    location: "Pune, India",
    source: "Naukri",
    description: "Data Scientist role requiring expertise in Python, Machine Learning, SQL, and data visualization. 3+ years experience building predictive models.",
    url: "https://www.naukri.com/job-listings-data-scientist-analytics-pro-pune-567890",
    industry: "Data Science",
    requiredSkills: ["Python", "Machine Learning", "SQL", "Pandas", "TensorFlow", "Tableau"],
    experienceLevel: "3+ years",
  },
  {
    id: "6",
    title: "Backend Developer",
    company: "FinTech Solutions",
    location: "Chennai, India",
    source: "Indeed",
    description: "Backend Developer with expertise in Java, Spring Boot, and microservices architecture. Experience with PostgreSQL, Redis, and message queues required.",
    url: "https://in.indeed.com/viewjob?jk=backend-dev-fintech-chennai-234567",
    industry: "Financial Services",
    requiredSkills: ["Java", "Spring Boot", "Microservices", "PostgreSQL", "Redis", "Kafka", "Docker"],
    experienceLevel: "3+ years",
  },
  {
    id: "7",
    title: "Mobile App Developer",
    company: "AppWorks Studio",
    location: "Bangalore, India",
    source: "Naukri",
    description: "React Native developer needed for cross-platform mobile applications. 2+ years experience with React Native, TypeScript, and native modules.",
    url: "https://www.naukri.com/job-listings-mobile-developer-appworks-bangalore-890123",
    industry: "Mobile Development",
    requiredSkills: ["React Native", "TypeScript", "Redux", "Firebase", "iOS", "Android"],
    experienceLevel: "2+ years",
  },
  {
    id: "8",
    title: "QA Automation Engineer",
    company: "QualityFirst Tech",
    location: "Gurgaon, India",
    source: "Indeed",
    description: "QA Automation Engineer with experience in Selenium, Cypress, and API testing. Strong programming skills in JavaScript/Python required.",
    url: "https://in.indeed.com/viewjob?jk=qa-automation-qualityfirst-gurgaon-456789",
    industry: "Quality Assurance",
    requiredSkills: ["Selenium", "Cypress", "JavaScript", "Python", "API Testing", "Jenkins", "Git"],
    experienceLevel: "2+ years",
  },
];

export async function POST(req: Request) {
  try {
    const { profile, filters } = await req.json();

    if (!profile) {
      return NextResponse.json({ error: "Profile data is required" }, { status: 400 });
    }

    // Return mock jobs feed integrated from Naukri and Indeed
    return NextResponse.json({ jobs: MOCK_JOBS });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}