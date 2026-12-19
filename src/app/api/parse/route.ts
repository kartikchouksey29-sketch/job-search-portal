import { NextResponse } from "next/server";
const pdfParse = require("pdf-parse");
import * as mammoth from "mammoth";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let rawText = "";

    if (file.name.endsWith(".pdf")) {
      const data = await pdfParse(buffer);
      rawText = data.text;
    } else if (file.name.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
    } else {
      return NextResponse.json({ error: "Unsupported file format. Please upload PDF or DOCX." }, { status: 400 });
    }

    // Extract information using heuristics
    const extractedSkills = extractSkills(rawText);
    const extractedRoles = extractRoles(rawText);
    const extractedExperience = extractExperience(rawText);
    const extractedLocation = extractLocation(rawText);
    const extractedIndustry = extractIndustry(rawText);

    return NextResponse.json({
      skills: extractedSkills,
      roles: extractedRoles,
      experience: extractedExperience,
      location: extractedLocation,
      industry: extractedIndustry,
      rawText: rawText.substring(0, 1000), // Preview only
    });
  } catch (error) {
    console.error("Error parsing resume:", error);
    return NextResponse.json(
      { error: "Failed to parse resume. Please ensure the file is not corrupted." },
      { status: 500 }
    );
  }
}

function extractSkills(text: string): string[] {
  const commonSkills = [
    "react", "node.js", "typescript", "javascript", "python", "java", "c++", "c#",
    "aws", "docker", "kubernetes", "sql", "nosql", "mongodb", "postgresql",
    "vue.js", "angular", "django", "spring boot", "terraform", "git", "linux",
    "machine learning", "tensorflow", "pytorch", "pandas", "tableau", "html5", "css3",
    "tailwind css", "redis", "kafka", "microservices", "api testing", "selenium", "cypress",
    "react native", "redux", "firebase", "ios", "android"
  ];

  const textLower = text.toLowerCase();
  return commonSkills.filter(skill => textLower.includes(skill));
}

function extractRoles(text: string): string[] {
  const commonRoles = [
    "software engineer", "full stack developer", "frontend developer",
    "backend developer", "devops engineer", "data scientist",
    "mobile app developer", "qa automation engineer", "tech lead",
    "software developer"
  ];

  const textLower = text.toLowerCase();
  const foundRoles = commonRoles.filter(role => textLower.includes(role));
  return foundRoles.length > 0 ? foundRoles : ["Software Engineer"];
}

function extractExperience(text: string): string {
  const match = text.match(/(\d+)\+?\s*(?:years|yrs)/i);
  if (match && match[1]) {
    return `${match[1]} years`;
  }
  return "3 years";
}

function extractLocation(text: string): string {
  const cities = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Gurgaon"];
  for (const city of cities) {
    if (text.toLowerCase().includes(city.toLowerCase())) {
      return `${city}, India`;
    }
  }
  return "Bangalore, India";
}

function extractIndustry(text: string): string {
  if (text.toLowerCase().includes("fintech") || text.toLowerCase().includes("financial")) {
    return "Financial Services";
  } else if (text.toLowerCase().includes("cloud")) {
    return "Cloud Computing";
  } else if (text.toLowerCase().includes("data science") || text.toLowerCase().includes("analytics")) {
    return "Data Science";
  }
  return "Information Technology";
}