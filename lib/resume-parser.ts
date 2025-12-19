// AI-powered resume parsing and matching engine

export interface ParsedResume {
  skills: string[]
  experience: string[]
  education: string[]
  certifications: string[]
  summary: string
}

export interface JobRequirement {
  title: string
  requiredSkills: string[]
  preferredSkills: string[]
  experienceYears: number
  education: string[]
  description: string
}

export interface MatchScore {
  overall: number
  skillMatch: number
  experienceMatch: number
  educationMatch: number
  breakdown: {
    matchedSkills: string[]
    missingSkills: string[]
    strengths: string[]
    concerns: string[]
  }
}

// Simulated AI resume parser
export function parseResume(resumeFileName: string, candidateData: any): ParsedResume {
  // In production, this would use AI/ML to parse actual resume PDFs
  // For demo purposes, we generate realistic parsed data based on candidate info

  const commonSkills = [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "SQL",
    "Git",
    "AWS",
    "Docker",
    "Kubernetes",
    "REST APIs",
    "GraphQL",
    "MongoDB",
    "PostgreSQL",
    "Agile",
    "CI/CD",
    "Testing",
    "Communication",
    "Problem Solving",
  ]

  const randomSkills = commonSkills.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 8) + 5)

  const experiences = [
    "Led development of scalable microservices architecture",
    "Improved application performance by 40% through optimization",
    "Mentored junior developers and conducted code reviews",
    "Implemented CI/CD pipelines reducing deployment time by 60%",
    "Collaborated with cross-functional teams on product features",
  ]

  const educationLevels = [
    "Bachelor's Degree in Computer Science",
    "Master's Degree in Software Engineering",
    "Bachelor's Degree in Information Technology",
    "Self-taught through bootcamp and online courses",
  ]

  return {
    skills: randomSkills,
    experience: experiences.slice(0, Math.floor(Math.random() * 3) + 2),
    education: [educationLevels[Math.floor(Math.random() * educationLevels.length)]],
    certifications: Math.random() > 0.5 ? ["AWS Certified Developer", "Professional Scrum Master"] : [],
    summary: `Experienced software engineer with strong background in ${randomSkills.slice(0, 3).join(", ")} and proven track record of delivering high-quality solutions.`,
  }
}

// Default job requirements for demo
export const defaultJobRequirement: JobRequirement = {
  title: "Senior Full Stack Developer",
  requiredSkills: ["JavaScript", "TypeScript", "React", "Node.js", "SQL", "REST APIs", "Git"],
  preferredSkills: ["AWS", "Docker", "GraphQL", "MongoDB", "CI/CD", "Agile"],
  experienceYears: 5,
  education: [
    "Bachelor's Degree in Computer Science",
    "Bachelor's Degree in Software Engineering",
    "Bachelor's Degree in Information Technology",
  ],
  description:
    "We're looking for a senior full stack developer to join our growing team and help build scalable web applications.",
}

// AI matching algorithm
export function calculateMatchScore(
  parsedResume: ParsedResume,
  jobRequirement: JobRequirement = defaultJobRequirement,
): MatchScore {
  // Skill matching
  const candidateSkills = parsedResume.skills.map((s) => s.toLowerCase())
  const requiredSkills = jobRequirement.requiredSkills.map((s) => s.toLowerCase())
  const preferredSkills = jobRequirement.preferredSkills.map((s) => s.toLowerCase())

  const matchedRequired = requiredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs)),
  )
  const matchedPreferred = preferredSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs)),
  )

  const skillMatch =
    ((matchedRequired.length / requiredSkills.length) * 0.7 +
      (matchedPreferred.length / preferredSkills.length) * 0.3) *
    100

  // Experience matching (simple heuristic based on experience descriptions)
  const experienceMatch = Math.min((parsedResume.experience.length / 3) * 100, 100)

  // Education matching
  const hasMatchingEducation = parsedResume.education.some((edu) =>
    jobRequirement.education.some((reqEdu) =>
      edu.toLowerCase().includes(reqEdu.toLowerCase().split(" ").slice(0, 2).join(" ")),
    ),
  )
  const educationMatch = hasMatchingEducation ? 100 : 60

  // Calculate overall score with weighted average
  const overall = Math.round(skillMatch * 0.5 + experienceMatch * 0.3 + educationMatch * 0.2)

  // Identify strengths and concerns
  const strengths: string[] = []
  const concerns: string[] = []

  if (matchedRequired.length === requiredSkills.length) {
    strengths.push("Meets all required technical skills")
  }
  if (matchedPreferred.length >= preferredSkills.length * 0.5) {
    strengths.push("Strong match with preferred skills")
  }
  if (parsedResume.certifications.length > 0) {
    strengths.push("Has relevant certifications")
  }

  if (matchedRequired.length < requiredSkills.length * 0.7) {
    concerns.push("Missing some required skills")
  }
  if (!hasMatchingEducation) {
    concerns.push("Education background differs from typical requirements")
  }

  return {
    overall,
    skillMatch: Math.round(skillMatch),
    experienceMatch: Math.round(experienceMatch),
    educationMatch: Math.round(educationMatch),
    breakdown: {
      matchedSkills: [...matchedRequired, ...matchedPreferred],
      missingSkills: requiredSkills.filter((skill) => !matchedRequired.includes(skill)),
      strengths,
      concerns,
    },
  }
}

import { calculateFinalScore } from "./mcq-engine"

// Process application and generate AI insights
export function processApplication(application: any) {
  const parsed = parseResume(application.resumeFileName, application)
  const matchScore = calculateMatchScore(parsed)

  // Calculate final score if MCQ is completed
  let finalScore = null
  if (application.mcqResult) {
    finalScore = calculateFinalScore(matchScore.overall, application.mcqResult.score)
  }

  return {
    ...application,
    parsed,
    matchScore,
    // Provide a top-level `score` field for compatibility with UI pages
    score: matchScore.overall,
    finalScore,
    processed: true,
    processedAt: new Date().toISOString(),
  }
}
