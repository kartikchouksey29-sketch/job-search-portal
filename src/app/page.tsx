"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, Search, Filter, X, Briefcase, MapPin, Building2, Award, Loader2, AlertCircle, CheckCircle, ExternalLink } from "lucide-react";

interface ParsedProfile {
  skills: string[];
  roles: string[];
  experience: string;
  location: string;
  industry: string;
  rawText: string;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  description: string;
  url: string;
  industry: string;
  requiredSkills: string[];
  experienceLevel: string;
  matchScore?: number;
  matchDetails?: MatchDetails;
}

interface MatchDetails {
  skills: { score: number; matched: string[]; missing: string[] };
  role: { score: number; matched: boolean };
  experience: { score: number; matched: boolean };
  location: { score: number; matched: boolean };
  industry: { score: number; matched: boolean };
  explanation: string;
}

const WEIGHTS = {
  skills: 0.40,
  role: 0.25,
  experience: 0.20,
  location: 0.10,
  industry: 0.05,
};

const INITIAL_FILTERS = {
  jobTitle: "",
  industry: "",
  location: "",
  minScore: 0,
};

const MOCK_JOBS: Job[] = [
  // Software Engineering / Development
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

  // HR Jobs
  {
    id: "9",
    title: "HR Manager",
    company: "PeopleFirst Solutions",
    location: "Bangalore, India",
    source: "Naukri",
    description: "HR Manager needed to lead HR operations including talent acquisition, employee relations, performance management, and compliance. 5+ years experience in HR leadership role with strong knowledge of Indian labor laws.",
    url: "https://www.naukri.com/job-listings-hr-manager-peoplefirst-bangalore-111111",
    industry: "Human Resources",
    requiredSkills: ["Talent Acquisition", "Employee Relations", "Performance Management", "HR Policies", "Labor Law Compliance", "HRIS"],
    experienceLevel: "5+ years",
  },
  {
    id: "10",
    title: "Talent Acquisition Specialist",
    company: "GrowthCorp Inc",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Talent Acquisition Specialist to manage end-to-end recruitment for tech and non-tech roles. Experience with sourcing strategies, ATS management, and employer branding. 3+ years in recruitment.",
    url: "https://in.indeed.com/viewjob?jk=talent-acquisition-growthcorp-mumbai-222222",
    industry: "Human Resources",
    requiredSkills: ["Sourcing", "ATS Management", "Interviewing", "Employer Branding", "LinkedIn Recruiter", "Boolean Search"],
    experienceLevel: "3+ years",
  },
  {
    id: "11",
    title: "HR Business Partner",
    company: "StrategicHR Consulting",
    location: "Delhi, India",
    source: "Naukri",
    description: "HR Business Partner to align HR strategies with business objectives. Partner with leadership on workforce planning, organizational development, and change management. 4+ years HRBP experience.",
    url: "https://www.naukri.com/job-listings-hr-business-partner-strategichr-delhi-333333",
    industry: "Human Resources",
    requiredSkills: ["Workforce Planning", "Organizational Development", "Change Management", "Employee Engagement", "HR Analytics", "Stakeholder Management"],
    experienceLevel: "4+ years",
  },
  {
    id: "12",
    title: "Learning & Development Manager",
    company: "SkillUp Academy",
    location: "Hyderabad, India",
    source: "Indeed",
    description: "L&D Manager to design and deliver training programs for employee upskilling. Experience with instructional design, e-learning platforms, and leadership development programs.",
    url: "https://in.indeed.com/viewjob?jk=ld-manager-skillup-hyderabad-444444",
    industry: "Human Resources",
    requiredSkills: ["Instructional Design", "E-learning", "Leadership Development", "Training Needs Analysis", "LMS Administration", "Facilitation"],
    experienceLevel: "5+ years",
  },

  // Marketing Jobs
  {
    id: "13",
    title: "Marketing Manager",
    company: "BrandBoost Agency",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Marketing Manager to lead integrated marketing campaigns across digital and traditional channels. 5+ years experience in brand management, campaign strategy, and team leadership.",
    url: "https://www.naukri.com/job-listings-marketing-manager-brandboost-bangalore-555555",
    industry: "Marketing",
    requiredSkills: ["Brand Management", "Campaign Strategy", "Digital Marketing", "Budget Management", "Team Leadership", "Market Research"],
    experienceLevel: "5+ years",
  },
  {
    id: "14",
    title: "Digital Marketing Specialist",
    company: "ClickConvert Digital",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Digital Marketing Specialist for SEO, SEM, social media, and email marketing campaigns. 2+ years hands-on experience with Google Ads, Meta Ads, and analytics tools.",
    url: "https://in.indeed.com/viewjob?jk=digital-marketing-clickconvert-mumbai-666666",
    industry: "Marketing",
    requiredSkills: ["SEO", "SEM", "Google Ads", "Meta Ads", "Google Analytics", "Social Media Marketing", "Email Marketing"],
    experienceLevel: "2+ years",
  },
  {
    id: "15",
    title: "Content Marketing Lead",
    company: "StoryTell Media",
    location: "Delhi, India",
    source: "Naukri",
    description: "Content Marketing Lead to drive content strategy across blog, video, and social channels. Strong writing skills with experience in B2B content marketing and SEO optimization.",
    url: "https://www.naukri.com/job-listings-content-marketing-lead-storytell-delhi-777777",
    industry: "Marketing",
    requiredSkills: ["Content Strategy", "SEO Writing", "Copywriting", "Video Production", "Content Distribution", "Analytics"],
    experienceLevel: "4+ years",
  },
  {
    id: "16",
    title: "Growth Marketing Manager",
    company: "ScaleUp Ventures",
    location: "Pune, India",
    source: "Indeed",
    description: "Growth Marketing Manager focused on user acquisition, retention, and revenue growth. Experience with A/B testing, funnel optimization, and marketing automation platforms.",
    url: "https://in.indeed.com/viewjob?jk=growth-marketing-scaleup-pune-888888",
    industry: "Marketing",
    requiredSkills: ["A/B Testing", "Funnel Optimization", "Marketing Automation", "User Acquisition", "Retention Strategies", "Data Analysis"],
    experienceLevel: "3+ years",
  },

  // .NET Developer Jobs
  {
    id: "17",
    title: "Senior .NET Developer",
    company: "DotNet Solutions",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Senior .NET Developer with expertise in .NET Core, C#, and microservices architecture. 5+ years experience building scalable enterprise applications with Azure/AWS cloud deployment.",
    url: "https://www.naukri.com/job-listings-senior-dotnet-developer-dotnet-solutions-bangalore-999999",
    industry: "Software Development",
    requiredSkills: [".NET Core", "C#", "ASP.NET Core", "Microservices", "Azure", "Entity Framework", "SQL Server", "Docker"],
    experienceLevel: "5+ years",
  },
  {
    id: "18",
    title: ".NET Full Stack Developer",
    company: "FullStack DotNet Inc",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Full Stack .NET Developer proficient in C#, .NET 6/7/8, Blazor/React frontend, and SQL Server. 3+ years building end-to-end web applications with modern .NET stack.",
    url: "https://in.indeed.com/viewjob?jk=dotnet-fullstack-fullstackdotnet-mumbai-101010",
    industry: "Software Development",
    requiredSkills: ["C#", ".NET 8", "Blazor", "React", "SQL Server", "Entity Framework Core", "REST APIs", "Azure DevOps"],
    experienceLevel: "3+ years",
  },
  {
    id: "19",
    title: "C# Backend Developer",
    company: "BackendPro Systems",
    location: "Chennai, India",
    source: "Naukri",
    description: "C# Backend Developer specializing in high-performance APIs, distributed systems, and cloud-native architectures. Experience with .NET Core, gRPC, Message Queues, and containerization.",
    url: "https://www.naukri.com/job-listings-csharp-backend-developer-backendpro-chennai-111112",
    industry: "Software Development",
    requiredSkills: ["C#", ".NET Core", "gRPC", "RabbitMQ", "Kafka", "Redis", "PostgreSQL", "Kubernetes", "Docker"],
    experienceLevel: "4+ years",
  },
  {
    id: "20",
    title: ".NET Technical Lead",
    company: "TechLead DotNet",
    location: "Hyderabad, India",
    source: "Indeed",
    description: "Technical Lead for .NET team overseeing architecture, code reviews, and mentoring. 7+ years .NET experience with strong system design skills and cloud platform expertise.",
    url: "https://in.indeed.com/viewjob?jk=dotnet-techlead-techleaddotnet-hyderabad-121212",
    industry: "Software Development",
    requiredSkills: [".NET Architecture", "System Design", "Code Review", "Mentoring", "Azure", "Microservices", "CI/CD", "Agile/Scrum"],
    experienceLevel: "7+ years",
  },

  // Project Manager Jobs
  {
    id: "21",
    title: "Technical Project Manager",
    company: "ProjectPro Solutions",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Technical Project Manager to lead software development projects using Agile/Scrum methodologies. 5+ years managing cross-functional teams, stakeholder communication, and delivery of complex technical projects.",
    url: "https://www.naukri.com/job-listings-technical-pm-projectpro-bangalore-131313",
    industry: "Project Management",
    requiredSkills: ["Agile/Scrum", "Jira", "Confluence", "Stakeholder Management", "Risk Management", "SDLC", "Budget Management", "Team Leadership"],
    experienceLevel: "5+ years",
  },
  {
    id: "22",
    title: "Agile Project Manager",
    company: "AgileWorks Inc",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Agile Project Manager/Scrum Master to facilitate sprint ceremonies, remove impediments, and coach teams on Agile practices. Certified Scrum Master (CSM) preferred. 3+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=agile-pm-agileworks-mumbai-141414",
    industry: "Project Management",
    requiredSkills: ["Scrum", "Kanban", "SAFe", "Jira", "Facilitation", "Coaching", "Continuous Improvement", "Metrics & Reporting"],
    experienceLevel: "3+ years",
  },
  {
    id: "23",
    title: "Program Manager",
    company: "Enterprise Programs Ltd",
    location: "Delhi, India",
    source: "Naukri",
    description: "Program Manager to oversee multiple related projects and strategic initiatives. Experience with portfolio management, governance, resource allocation, and executive reporting.",
    url: "https://www.naukri.com/job-listings-program-manager-enterprise-programs-delhi-151515",
    industry: "Project Management",
    requiredSkills: ["Program Management", "Portfolio Management", "Governance", "Resource Management", "Executive Reporting", "Strategic Planning", "Vendor Management"],
    experienceLevel: "7+ years",
  },
  {
    id: "24",
    title: "Project Coordinator",
    company: "Coordination Experts",
    location: "Pune, India",
    source: "Indeed",
    description: "Project Coordinator to support project managers with scheduling, documentation, status reporting, and team coordination. 2+ years in project support role with strong organizational skills.",
    url: "https://in.indeed.com/viewjob?jk=project-coordinator-coordinationexperts-pune-161616",
    industry: "Project Management",
    requiredSkills: ["Project Scheduling", "Documentation", "Status Reporting", "MS Project", "Excel", "Communication", "Meeting Facilitation"],
    experienceLevel: "2+ years",
  },

  // Teacher / Education Jobs
  {
    id: "25",
    title: "High School Teacher - Computer Science",
    company: "Bright Future School",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Computer Science Teacher for grades 9-12. B.Ed with Computer Science specialization required. Experience with CBSE/ICSE curriculum, programming languages (Python/Java), and practical lab management.",
    url: "https://www.naukri.com/job-listings-cs-teacher-brightfuture-bangalore-171717",
    industry: "Education",
    requiredSkills: ["Computer Science", "Python", "Java", "CBSE Curriculum", "Lesson Planning", "Lab Management", "Student Assessment", "B.Ed"],
    experienceLevel: "3+ years",
  },
  {
    id: "26",
    title: "Corporate Trainer - Software Skills",
    company: "Corporate Learning Solutions",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Corporate Trainer to deliver technical training programs on programming languages, frameworks, and tools. Experience with adult learning principles, workshop facilitation, and curriculum development.",
    url: "https://in.indeed.com/viewjob?jk=corporate-trainer-corporatelearning-mumbai-181818",
    industry: "Education",
    requiredSkills: ["Technical Training", "Adult Learning", "Workshop Facilitation", "Curriculum Development", "Python", "JavaScript", "Cloud Technologies", "Assessment Design"],
    experienceLevel: "4+ years",
  },
  {
    id: "27",
    title: "Online Course Instructor",
    company: "EduTech Platform",
    location: "Delhi, India",
    source: "Naukri",
    description: "Online Course Instructor to create and deliver engaging video courses on technology topics. Experience with video production, LMS platforms, and instructional design for self-paced learning.",
    url: "https://www.naukri.com/job-listings-online-instructor-edutech-delhi-191919",
    industry: "Education",
    requiredSkills: ["Video Production", "Instructional Design", "LMS Platforms", "Course Creation", "Screen Recording", "Editing", "Student Engagement", "Technical Expertise"],
    experienceLevel: "2+ years",
  },
  {
    id: "28",
    title: "University Professor - Data Science",
    company: "Tech University",
    location: "Hyderabad, India",
    source: "Indeed",
    description: "Assistant/Associate Professor in Data Science department. PhD required with research publications in ML/AI. Teaching responsibilities include graduate/undergraduate courses and research supervision.",
    url: "https://in.indeed.com/viewjob?jk=professor-datascience-techuniv-hyderabad-202020",
    industry: "Education",
    requiredSkills: ["Machine Learning", "Deep Learning", "Research", "Python", "Statistics", "Academic Writing", "Curriculum Development", "PhD"],
    experienceLevel: "5+ years",
  },

  // Arts & Creative Jobs
  {
    id: "29",
    title: "Graphic Designer",
    company: "Creative Studio",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Graphic Designer to create visual concepts for branding, marketing materials, and digital media. Proficiency in Adobe Creative Suite required. 3+ years experience with strong portfolio.",
    url: "https://www.naukri.com/job-listings-graphic-designer-creative-studio-bangalore-212121",
    industry: "Arts & Creative",
    requiredSkills: ["Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign", "Typography", "Brand Identity", "UI/UX Design", "Figma", "Portfolio"],
    experienceLevel: "3+ years",
  },
  {
    id: "30",
    title: "UI/UX Designer",
    company: "DesignFirst Agency",
    location: "Mumbai, India",
    source: "Indeed",
    description: "UI/UX Designer to create user-centered designs for web and mobile applications. Experience with user research, wireframing, prototyping, and design systems. 2+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=uiux-designer-designfirst-mumbai-222223",
    industry: "Arts & Creative",
    requiredSkills: ["Figma", "Sketch", "User Research", "Wireframing", "Prototyping", "Design Systems", "Usability Testing", "Adobe XD"],
    experienceLevel: "2+ years",
  },
  {
    id: "31",
    title: "Content Writer",
    company: "Wordsmith Media",
    location: "Delhi, India",
    source: "Naukri",
    description: "Content Writer for blog posts, articles, website copy, and marketing materials. Strong writing skills with SEO knowledge. Experience in B2B/B2C content creation.",
    url: "https://www.naukri.com/job-listings-content-writer-wordsmith-delhi-232323",
    industry: "Arts & Creative",
    requiredSkills: ["Content Writing", "SEO Writing", "Copywriting", "Blogging", "Research", "CMS", "Social Media Content", "Editing"],
    experienceLevel: "2+ years",
  },
  {
    id: "32",
    title: "Video Editor",
    company: "Reel Productions",
    location: "Bangalore, India",
    source: "Indeed",
    description: "Video Editor for social media, corporate videos, and marketing content. Proficiency in Premiere Pro, After Effects, and motion graphics. 3+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=video-editor-reel-bangalore-242424",
    industry: "Arts & Creative",
    requiredSkills: ["Adobe Premiere Pro", "After Effects", "DaVinci Resolve", "Motion Graphics", "Color Grading", "Sound Design", "Storyboarding", "YouTube/Reels Editing"],
    experienceLevel: "3+ years",
  },
  {
    id: "33",
    title: "Art Director",
    company: "Visual Arts Agency",
    location: "Mumbai, India",
    source: "Naukri",
    description: "Art Director to lead creative vision for advertising campaigns and brand projects. 7+ years experience managing creative teams and client presentations.",
    url: "https://www.naukri.com/job-listings-art-director-visualarts-mumbai-252525",
    industry: "Arts & Creative",
    requiredSkills: ["Creative Direction", "Brand Strategy", "Team Leadership", "Client Presentations", "Adobe Creative Suite", "Campaign Development", "Visual Storytelling", "Budget Management"],
    experienceLevel: "7+ years",
  },

  // Finance & Accounting Jobs
  {
    id: "34",
    title: "Financial Analyst",
    company: "Capital Advisors",
    location: "Mumbai, India",
    source: "Naukri",
    description: "Financial Analyst for investment research, financial modeling, and valuation analysis. CFA preferred. 3+ years in equity research or corporate finance.",
    url: "https://www.naukri.com/job-listings-financial-analyst-capital-advisors-mumbai-262626",
    industry: "Finance",
    requiredSkills: ["Financial Modeling", "Valuation", "Excel", "Bloomberg", "CFA", "Equity Research", "Financial Statements", "Forecasting"],
    experienceLevel: "3+ years",
  },
  {
    id: "35",
    title: "Accountant",
    company: "FinancePro Services",
    location: "Delhi, India",
    source: "Indeed",
    description: "Accountant for bookkeeping, tax compliance, and financial reporting. CA/ACCA preferred. Experience with Tally, GST, and Indian accounting standards.",
    url: "https://in.indeed.com/viewjob?jk=accountant-financepro-delhi-272727",
    industry: "Finance",
    requiredSkills: ["Tally", "GST", "TDS", "Financial Reporting", "Tax Compliance", "CA/ACCA", "Auditing", "Reconciliation"],
    experienceLevel: "2+ years",
  },
  {
    id: "36",
    title: "Investment Banking Analyst",
    company: "Global Capital Partners",
    location: "Mumbai, India",
    source: "Naukri",
    description: "Investment Banking Analyst for M&A advisory, capital raising, and financial modeling. Top-tier education with 2+ years in IB or Big 4 transaction services.",
    url: "https://www.naukri.com/job-listings-ib-analyst-globalcapital-mumbai-282828",
    industry: "Finance",
    requiredSkills: ["M&A", "Financial Modeling", "Valuation", "Pitch Books", "Due Diligence", "Capital Markets", "Excel", "PowerPoint"],
    experienceLevel: "2+ years",
  },
  {
    id: "37",
    title: "Risk Manager",
    company: "SecureBank Ltd",
    location: "Bangalore, India",
    source: "Indeed",
    description: "Risk Manager for credit risk, market risk, and operational risk management. FRM/PRM certification preferred. 5+ years in banking risk.",
    url: "https://in.indeed.com/viewjob?jk=risk-manager-securebank-bangalore-292929",
    industry: "Finance",
    requiredSkills: ["Credit Risk", "Market Risk", "Operational Risk", "Basel III", "FRM", "Risk Modeling", "Regulatory Compliance", "Stress Testing"],
    experienceLevel: "5+ years",
  },

  // Healthcare Jobs
  {
    id: "38",
    title: "Registered Nurse",
    company: "City Hospital",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Registered Nurse for patient care in multi-specialty hospital. B.Sc Nursing with valid registration. Experience in ICU/Emergency preferred.",
    url: "https://www.naukri.com/job-listings-registered-nurse-city-hospital-bangalore-303030",
    industry: "Healthcare",
    requiredSkills: ["Patient Care", "IV Therapy", "Wound Care", "BLS/ACLS", "Nursing Documentation", "Infection Control", "Medication Administration", "Critical Care"],
    experienceLevel: "2+ years",
  },
  {
    id: "39",
    title: "Medical Lab Technician",
    company: "Diagnostics Plus",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Medical Lab Technician for clinical laboratory testing. DMLT/B.Sc MLT with experience in hematology, biochemistry, and microbiology.",
    url: "https://in.indeed.com/viewjob?jk=lab-tech-diagnostics-mumbai-313131",
    industry: "Healthcare",
    requiredSkills: ["Hematology", "Biochemistry", "Microbiology", "Phlebotomy", "Quality Control", "Lab Equipment", "LIMS", "NABL Standards"],
    experienceLevel: "2+ years",
  },
  {
    id: "40",
    title: "Healthcare Administrator",
    company: "MediCare Group",
    location: "Delhi, India",
    source: "Naukri",
    description: "Healthcare Administrator for hospital operations management. MBA Healthcare/MHA with 5+ years experience in hospital administration.",
    url: "https://www.naukri.com/job-listings-healthcare-admin-medicare-delhi-323232",
    industry: "Healthcare",
    requiredSkills: ["Hospital Operations", "Healthcare Management", "NABH/JCI", "Budgeting", "Regulatory Compliance", "Patient Experience", "Staff Management", "Quality Improvement"],
    experienceLevel: "5+ years",
  },
  {
    id: "41",
    title: "Physiotherapist",
    company: "RehabWell Clinic",
    location: "Chennai, India",
    source: "Indeed",
    description: "Physiotherapist for musculoskeletal, neurological, and sports rehabilitation. BPT/MPT with clinical experience. Manual therapy certification a plus.",
    url: "https://in.indeed.com/viewjob?jk=physiotherapist-rehabwell-chennai-333334",
    industry: "Healthcare",
    requiredSkills: ["Musculoskeletal Rehab", "Neuro Rehab", "Sports Physiotherapy", "Manual Therapy", "Exercise Prescription", "Electrotherapy", "Patient Assessment", "Clinical Reasoning"],
    experienceLevel: "3+ years",
  },

  // Sales & Business Development Jobs
  {
    id: "42",
    title: "Sales Executive",
    company: "SalesForce Solutions",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Sales Executive for B2B software sales. Lead generation, client meetings, pipeline management, and closing deals. 2+ years SaaS sales experience.",
    url: "https://www.naukri.com/job-listings-sales-executive-salesforce-bangalore-343434",
    industry: "Sales",
    requiredSkills: ["B2B Sales", "Lead Generation", "CRM", "Cold Calling", "Pipeline Management", "Negotiation", "Salesforce", "Account Management"],
    experienceLevel: "2+ years",
  },
  {
    id: "43",
    title: "Business Development Manager",
    company: "Growth Partners",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Business Development Manager for strategic partnerships and new market expansion. 5+ years BD experience with strong network and deal closure track record.",
    url: "https://in.indeed.com/viewjob?jk=bd-manager-growthpartners-mumbai-353535",
    industry: "Sales",
    requiredSkills: ["Strategic Partnerships", "Market Expansion", "Deal Negotiation", "Relationship Building", "Market Research", "Proposal Writing", "Revenue Growth", "Stakeholder Management"],
    experienceLevel: "5+ years",
  },
  {
    id: "44",
    title: "Account Manager",
    company: "ClientFirst Inc",
    location: "Delhi, India",
    source: "Naukri",
    description: "Account Manager for key client relationships and upselling. Manage portfolio of enterprise clients. 3+ years in account management/customer success.",
    url: "https://www.naukri.com/job-listings-account-manager-clientfirst-delhi-363636",
    industry: "Sales",
    requiredSkills: ["Account Management", "Customer Success", "Upselling", "Renewals", "Relationship Building", "CRM", "Quarterly Business Reviews", "Conflict Resolution"],
    experienceLevel: "3+ years",
  },
  {
    id: "45",
    title: "Inside Sales Representative",
    company: "TechSales Co",
    location: "Pune, India",
    source: "Indeed",
    description: "Inside Sales Rep for outbound sales, lead qualification, and appointment setting. Freshers welcome with good communication skills. Training provided.",
    url: "https://in.indeed.com/viewjob?jk=inside-sales-techsales-pune-373737",
    industry: "Sales",
    requiredSkills: ["Cold Calling", "Lead Qualification", "Email Outreach", "CRM", "Communication", "Objection Handling", "Appointment Setting", "Sales Process"],
    experienceLevel: "0-2 years",
  },

  // Operations & Supply Chain Jobs
  {
    id: "46",
    title: "Operations Manager",
    company: "LogisticsPro Ltd",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Operations Manager for warehouse and distribution operations. 5+ years in logistics/supply chain with team management and process optimization experience.",
    url: "https://www.naukri.com/job-listings-ops-manager-logisticspro-bangalore-383838",
    industry: "Operations",
    requiredSkills: ["Warehouse Management", "Supply Chain", "Inventory Control", "Team Leadership", "Process Improvement", "WMS", "KPI Management", "Vendor Management"],
    experienceLevel: "5+ years",
  },
  {
    id: "47",
    title: "Supply Chain Analyst",
    company: "SupplyChain Analytics",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Supply Chain Analyst for demand planning, inventory optimization, and logistics analytics. Strong Excel/SQL skills. 2+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=sc-analyst-scanalytics-mumbai-393939",
    industry: "Operations",
    requiredSkills: ["Demand Planning", "Inventory Optimization", "SQL", "Excel", "Tableau/PowerBI", "ERP", "S&OP", "Logistics Analysis"],
    experienceLevel: "2+ years",
  },
  {
    id: "48",
    title: "Procurement Specialist",
    company: "ProcureSmart Inc",
    location: "Delhi, India",
    source: "Naukri",
    description: "Procurement Specialist for vendor management, sourcing, and contract negotiation. 3+ years in procurement with SAP/Oracle experience.",
    url: "https://www.naukri.com/job-listings-procurement-specialist-procuresmart-delhi-404040",
    industry: "Operations",
    requiredSkills: ["Vendor Management", "Strategic Sourcing", "Contract Negotiation", "SAP MM", "Purchase Orders", "Cost Reduction", "Supplier Evaluation", "Category Management"],
    experienceLevel: "3+ years",
  },

  // Legal Jobs
  {
    id: "49",
    title: "Corporate Lawyer",
    company: "Legal Eagles LLP",
    location: "Mumbai, India",
    source: "Naukri",
    description: "Corporate Lawyer for M&A, contracts, and compliance. LLB/LLM with 4+ years in corporate law firm or in-house legal department.",
    url: "https://www.naukri.com/job-listings-corporate-lawyer-legaleagles-mumbai-414141",
    industry: "Legal",
    requiredSkills: ["Corporate Law", "M&A", "Contract Drafting", "Compliance", "Due Diligence", "Company Law", "Negotiation", "Legal Research"],
    experienceLevel: "4+ years",
  },
  {
    id: "50",
    title: "Legal Counsel",
    company: "Corporate Legal Dept",
    location: "Bangalore, India",
    source: "Indeed",
    description: "In-house Legal Counsel for technology company. Handle commercial contracts, IP, data privacy, and regulatory matters. 3+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=legal-counsel-corplegal-bangalore-424242",
    industry: "Legal",
    requiredSkills: ["Commercial Contracts", "Intellectual Property", "Data Privacy", "GDPR", "Regulatory Compliance", "Dispute Resolution", "Legal Advisory", "Policy Drafting"],
    experienceLevel: "3+ years",
  },

  // Hospitality & Tourism Jobs
  {
    id: "51",
    title: "Hotel Manager",
    company: "Grand Palace Hotels",
    location: "Goa, India",
    source: "Naukri",
    description: "Hotel Manager for 5-star property operations. Degree in Hotel Management with 7+ years experience in luxury hospitality.",
    url: "https://www.naukri.com/job-listings-hotel-manager-grandpalace-goa-434343",
    industry: "Hospitality",
    requiredSkills: ["Hotel Operations", "Guest Relations", "Revenue Management", "F&B Management", "Staff Training", "Quality Standards", "Budget Control", "PMS"],
    experienceLevel: "7+ years",
  },
  {
    id: "52",
    title: "Travel Consultant",
    company: "Wanderlust Travels",
    location: "Delhi, India",
    source: "Indeed",
    description: "Travel Consultant for corporate and leisure travel bookings. GDS (Amadeus/Sabre) experience. 2+ years in travel industry.",
    url: "https://in.indeed.com/viewjob?jk=travel-consultant-wanderlust-delhi-444444",
    industry: "Hospitality",
    requiredSkills: ["GDS", "Amadeus", "Sabre", "Corporate Travel", "Visa Processing", "Itinerary Planning", "Customer Service", "Fare Calculation"],
    experienceLevel: "2+ years",
  },

  // Real Estate Jobs
  {
    id: "53",
    title: "Real Estate Sales Agent",
    company: "PropertyPro Realty",
    location: "Bangalore, India",
    source: "Naukri",
    description: "Real Estate Sales Agent for residential and commercial property sales. RERA registration. Strong network and closing skills.",
    url: "https://www.naukri.com/job-listings-real-estate-agent-propertypro-bangalore-454545",
    industry: "Real Estate",
    requiredSkills: ["Property Sales", "RERA", "Lead Generation", "Client Relations", "Negotiation", "Market Knowledge", "Documentation", "CRM"],
    experienceLevel: "2+ years",
  },
  {
    id: "54",
    title: "Property Manager",
    company: "Asset Management Group",
    location: "Mumbai, India",
    source: "Indeed",
    description: "Property Manager for commercial/residential portfolio. Lease management, maintenance coordination, tenant relations. 4+ years experience.",
    url: "https://in.indeed.com/viewjob?jk=property-manager-assetmgmt-mumbai-464646",
    industry: "Real Estate",
    requiredSkills: ["Lease Management", "Tenant Relations", "Maintenance Coordination", "Budgeting", "Property Law", "Vendor Management", "Reporting", "Facility Management"],
    experienceLevel: "4+ years",
  },
];

export default function Home() {
  const [step, setStep] = useState<"upload" | "review" | "search">("upload");
  const [profile, setProfile] = useState<ParsedProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"results" | "filters">("results");

  const handleFileUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to parse resume");
      }

      const data = await response.json();
      setProfile(data);
      setStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload resume");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleProfileUpdate = useCallback((field: keyof ParsedProfile, value: any) => {
    if (profile) {
      setProfile({ ...profile, [field]: value });
    }
  }, [profile]);

  const searchJobs = useCallback(async () => {
    if (!profile) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, filters }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to fetch jobs");
      }

      const data = await response.json();
      setJobs(data.jobs);
      setStep("search");
      setActiveTab("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search jobs");
    } finally {
      setIsLoading(false);
    }
  }, [profile, filters]);

  const calculateMatch = (job: Job, profile: ParsedProfile): { score: number; details: MatchDetails } => {
    const details: MatchDetails = {
      skills: { score: 0, matched: [], missing: [] },
      role: { score: 0, matched: false },
      experience: { score: 0, matched: false },
      location: { score: 0, matched: false },
      industry: { score: 0, matched: false },
      explanation: "",
    };

    // Skills match (40%)
    const jobSkillsLower = job.requiredSkills.map(s => s.toLowerCase());
    const profileSkillsLower = profile.skills.map(s => s.toLowerCase());

    const matchedSkills = jobSkillsLower.filter(js =>
      profileSkillsLower.some(ps => ps.includes(js) || js.includes(ps))
    );
    const missingSkills = jobSkillsLower.filter(js =>
      !profileSkillsLower.some(ps => ps.includes(js) || js.includes(ps))
    );

    details.skills.matched = matchedSkills;
    details.skills.missing = missingSkills;
    details.skills.score = jobSkillsLower.length > 0 ? (matchedSkills.length / jobSkillsLower.length) * 100 : 0;

    // Role match (25%)
    const profileRolesLower = profile.roles.map(r => r.toLowerCase());
    const jobTitleLower = job.title.toLowerCase();
    const roleMatched = profileRolesLower.some(r =>
      jobTitleLower.includes(r) || r.includes(jobTitleLower) ||
      jobTitleLower.split(" ").some(w => r.includes(w) && w.length > 3)
    );
    details.role.matched = roleMatched;
    details.role.score = roleMatched ? 100 : 0;

    // Experience match (20%)
    const profileExpYears = parseInt(profile.experience.match(/\d+/)?.[0] || "0");
    const jobExpYears = parseInt(job.experienceLevel.match(/\d+/)?.[0] || "0");
    const expMatched = profileExpYears >= jobExpYears * 0.8; // 80% threshold
    details.experience.matched = expMatched;
    details.experience.score = expMatched ? 100 : Math.max(0, (profileExpYears / Math.max(jobExpYears, 1)) * 100);

    // Location match (10%)
    const locMatched = profile.location.toLowerCase().includes(job.location.toLowerCase().split(",")[0].toLowerCase()) ||
      job.location.toLowerCase().includes(profile.location.toLowerCase());
    details.location.matched = locMatched;
    details.location.score = locMatched ? 100 : 0;

    // Industry match (5%)
    const indMatched = profile.industry.toLowerCase() === job.industry.toLowerCase() ||
      profile.industry.toLowerCase().includes(job.industry.toLowerCase()) ||
      job.industry.toLowerCase().includes(profile.industry.toLowerCase());
    details.industry.matched = indMatched;
    details.industry.score = indMatched ? 100 : 0;

    // Calculate weighted score
    const score = Math.round(
      details.skills.score * WEIGHTS.skills +
      details.role.score * WEIGHTS.role +
      details.experience.score * WEIGHTS.experience +
      details.location.score * WEIGHTS.location +
      details.industry.score * WEIGHTS.industry
    );

    // Build explanation
    const parts: string[] = [];
    if (details.skills.matched.length > 0) {
      parts.push(`Skills match: ${details.skills.matched.join(", ")} (${details.skills.score.toFixed(0)}%)`);
    }
    if (details.skills.missing.length > 0) {
      parts.push(`Missing skills: ${details.skills.missing.join(", ")}`);
    }
    if (details.role.matched) parts.push("Role matches your experience");
    if (details.experience.matched) parts.push("Experience level meets requirements");
    if (details.location.matched) parts.push("Location preference matches");
    if (details.industry.matched) parts.push("Industry preference matches");

    details.explanation = parts.join(". ");

    return { score, details };
  };

  const filteredJobs = jobs
    .map(job => {
      const { score, details } = calculateMatch(job, profile!);
      return { ...job, matchScore: score, matchDetails: details };
    })
    .filter(job => {
      if (filters.minScore > 0 && (job.matchScore || 0) < filters.minScore) return false;
      if (filters.jobTitle && !job.title.toLowerCase().includes(filters.jobTitle.toLowerCase())) return false;
      if (filters.industry && !job.industry.toLowerCase().includes(filters.industry.toLowerCase())) return false;
      if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

  const removeDuplicates = (jobs: Job[]): Job[] => {
    const seen = new Set<string>();
    return jobs.filter(job => {
      const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}-${job.location.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const uniqueJobs = removeDuplicates(filteredJobs);

  if (step === "upload") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Job Search Portal</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Upload your resume to find personalized job matches
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <Upload className="mx-auto h-16 w-16 text-gray-400 mb-6" />
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Upload Your Resume
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Supported formats: PDF, DOCX (Max 5MB)
              </p>

              <label className="relative cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  className="sr-only"
                  disabled={isLoading}
                />
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                  <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600 dark:text-gray-300">
                    Drag and drop your resume here, or click to browse
                  </p>
                  {isLoading && (
                    <div className="mt-4 flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
                      <span className="text-primary-600">Processing...</span>
                    </div>
                  )}
                </div>
              </label>

              {error && (
                <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-700 dark:text-red-300">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "review") {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Review Profile</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Verify and edit extracted information before searching
              </p>
            </div>
            <button
              onClick={() => setStep("upload")}
              className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <X className="h-4 w-4" />
              Upload Different Resume
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Extracted Information
              </h2>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Skills (comma separated)
                </label>
                <textarea
                  value={profile?.skills.join(", ") || ""}
                  onChange={(e) => handleProfileUpdate("skills", e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="React, Node.js, TypeScript, AWS..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Previous Roles (comma separated)
                </label>
                <textarea
                  value={profile?.roles.join(", ") || ""}
                  onChange={(e) => handleProfileUpdate("roles", e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Software Engineer, Senior Developer, Tech Lead..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Years of Experience
                  </label>
                  <input
                    type="text"
                    value={profile?.experience || ""}
                    onChange={(e) => handleProfileUpdate("experience", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="e.g., 5 years"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Preferred Location
                  </label>
                  <input
                    type="text"
                    value={profile?.location || ""}
                    onChange={(e) => handleProfileUpdate("location", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="e.g., Bangalore, India"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Industry Preference
                </label>
                <input
                  type="text"
                  value={profile?.industry || ""}
                  onChange={(e) => handleProfileUpdate("industry", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., Information Technology"
                />
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={searchJobs}
                  disabled={isLoading}
                  className="w-full py-3 px-6 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Searching Jobs...
                    </>
                  ) : (
                    <>
                      <Search className="h-5 w-5" />
                      Find Matching Jobs
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Job Search Portal</h1>
              <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 rounded-full">
                POC Demo
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setStep("upload")}
                className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 text-sm font-medium flex items-center gap-1"
              >
                <Upload className="h-4 w-4" />
                New Resume
              </button>
              <button
                onClick={() => setStep("review")}
                className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 text-sm font-medium flex items-center gap-1"
              >
                <FileText className="h-4 w-4" />
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
                <button
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Reset
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={filters.jobTitle}
                    onChange={(e) => setFilters({ ...filters, jobTitle: e.target.value })}
                    placeholder="e.g., Software Engineer"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={filters.industry}
                    onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
                    placeholder="e.g., Information Technology"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={filters.location}
                      onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                      placeholder="e.g., Bangalore"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                    />
                    {filters.location && (
                      <button
                        onClick={() => setFilters({ ...filters, location: "" })}
                        className="px-2 py-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        title="Clear location filter"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Minimum Match Score: {filters.minScore}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={filters.minScore}
                    onChange={(e) => setFilters({ ...filters, minScore: parseInt(e.target.value) })}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Your Profile</h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-600 dark:text-gray-400"><strong>Skills:</strong> {profile?.skills.slice(0, 5).join(", ")}{(profile?.skills.length || 0) > 5 ? "..." : ""}</p>
                    {profile?.location && (
                      <button
                        onClick={() => setFilters({ ...filters, location: profile.location })}
                        className="text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 underline decoration-dotted cursor-pointer"
                      >
                        <strong>Location:</strong> {profile.location}
                      </button>
                    )}
                    <p className="text-gray-600 dark:text-gray-400"><strong>Experience:</strong> {profile?.experience}</p>
                    <p className="text-gray-600 dark:text-gray-400"><strong>Industry:</strong> {profile?.industry}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Job Matches
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {uniqueJobs.length} job{uniqueJobs.length !== 1 ? "s" : ""} found
                  {filters.minScore > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 rounded">
                      Min {filters.minScore}% match
                    </span>
                  )}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-700 dark:text-red-300">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {uniqueJobs.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
                <Search className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Jobs Found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Try adjusting your filters or lowering the minimum match score.
                </p>
                <button
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {uniqueJobs.map((job) => (
                  <JobCard key={job.id} job={job} filters={filters} setFilters={setFilters} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function JobCard({ job, filters, setFilters }: { job: Job; filters: { location: string; jobTitle: string; industry: string; minScore: number }; setFilters: React.Dispatch<React.SetStateAction<typeof INITIAL_FILTERS>> }) {
  const score = job.matchScore || 0;
  const details = job.matchDetails;
  const scoreColor = score >= 80 ? "text-green-600 dark:text-green-400" : score >= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400";
  const scoreBg = score >= 80 ? "bg-green-100 dark:bg-green-900/30" : score >= 60 ? "bg-yellow-100 dark:bg-yellow-900/30" : "bg-red-100 dark:bg-red-900/30";
  const [expanded, setExpanded] = useState(false);

  const handleLocationClick = () => {
    setFilters({ ...filters, location: job.location.split(",")[0].trim() });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">{job.title}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${scoreBg} ${scoreColor}`}>
                {score}% Match
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-2">
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" /> {job.company}
              </span>
              <span
                onClick={handleLocationClick}
                className="flex items-center gap-1 cursor-pointer hover:text-primary-600 dark:hover:text-primary-400 underline decoration-dotted"
                title="Click to filter by this location"
              >
                <MapPin className="h-4 w-4" /> {job.location}
              </span>
              <span className="flex items-center gap-1">
                <Award className="h-4 w-4" /> {job.source}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="h-4 w-4" /> {job.industry}
              </span>
            </div>
          </div>
          <button
            onClick={() => window.open(job.url, "_blank", "noopener,noreferrer")}
            className="flex-shrink-0 px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors flex items-center gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            Apply
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">{job.description}</p>

        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 py-2"
        >
          <span>Match Details</span>
          <span className="transform transition-transform" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
        </button>

        {expanded && details && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <MatchScoreCard label="Skills" score={details.skills.score} weight={40} matched={details.skills.matched.length > 0} />
              <MatchScoreCard label="Role" score={details.role.score} weight={25} matched={details.role.matched} />
              <MatchScoreCard label="Experience" score={details.experience.score} weight={20} matched={details.experience.matched} />
              <MatchScoreCard label="Location" score={details.location.score} weight={10} matched={details.location.matched} />
              <MatchScoreCard label="Industry" score={details.industry.score} weight={5} matched={details.industry.matched} />
            </div>

            {details.skills.matched.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Matched Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {details.skills.matched.map((skill) => (
                    <span key={skill} className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {details.skills.missing.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  Missing Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {details.skills.missing.map((skill) => (
                    <span key={skill} className="px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Score Explanation</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{details.explanation}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MatchScoreCard({ label, score, weight, matched }: { label: string; score: number; weight: number; matched: boolean }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-center">
      <div className="text-2xl font-bold text-gray-900 dark:text-white">{score.toFixed(0)}%</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label} ({weight}%)</div>
      <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            matched ? "bg-green-500" : score > 50 ? "bg-yellow-500" : "bg-red-500"
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}