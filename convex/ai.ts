import { v } from "convex/values";
import { action, mutation } from "./_generated/server";
import { api } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const generateJobMatches = action({
  args: {
    resumeId: v.id("resumes"),
  },
  handler: async (ctx, args) => {
    const resume = await ctx.runQuery(api.resumes.getUserResume);
    if (!resume) throw new Error("Resume not found");

    // Return sample job matches for now
    const sampleJobs = [
      {
        jobTitle: "Frontend Developer",
        company: "TechFlow Inc",
        matchScore: 92,
        matchReasons: ["Strong React expertise", "Modern JavaScript skills", "UI/UX experience"],
        missingSkills: ["TypeScript", "Next.js"],
        recommendations: "Consider learning TypeScript for better type safety and Next.js for full-stack development",
        requirements: ["3+ years React", "JavaScript ES6+", "CSS frameworks", "Git version control"],
        salaryRange: "$75,000 - $95,000",
        location: "San Francisco, CA",
        remote: true
      },
      {
        jobTitle: "Full Stack Developer", 
        company: "InnovateLab",
        matchScore: 88,
        matchReasons: ["Full stack experience", "Database knowledge", "API development"],
        missingSkills: ["Docker", "AWS"],
        recommendations: "Gain cloud deployment experience with AWS and containerization with Docker",
        requirements: ["Node.js", "React", "Database design", "REST APIs", "MongoDB"],
        salaryRange: "$80,000 - $100,000", 
        location: "Austin, TX",
        remote: true
      },
      {
        jobTitle: "Software Engineer",
        company: "StartupXYZ",
        matchScore: 85,
        matchReasons: ["Technical skills match", "Growth potential", "Team collaboration"],
        missingSkills: ["System design", "Microservices"],
        recommendations: "Focus on scalability concepts and distributed systems architecture",
        requirements: ["Programming skills", "Problem solving", "Team collaboration", "Agile methodology"],
        salaryRange: "$70,000 - $90,000",
        location: "Remote",
        remote: true
      },
      {
        jobTitle: "UI/UX Developer",
        company: "DesignTech Co",
        matchScore: 78,
        matchReasons: ["Frontend skills", "Design sense", "User experience focus"],
        missingSkills: ["Figma", "User research"],
        recommendations: "Learn design tools like Figma and user research methodologies",
        requirements: ["HTML/CSS", "JavaScript", "Design principles", "Responsive design"],
        salaryRange: "$65,000 - $85,000",
        location: "New York, NY",
        remote: false
      },
      {
        jobTitle: "Junior Developer",
        company: "GrowthCorp",
        matchScore: 72,
        matchReasons: ["Entry-level friendly", "Learning opportunities", "Mentorship available"],
        missingSkills: ["Testing frameworks", "CI/CD"],
        recommendations: "Focus on testing best practices and continuous integration workflows",
        requirements: ["Basic programming", "Willingness to learn", "Team player", "Problem solving"],
        salaryRange: "$55,000 - $70,000",
        location: "Chicago, IL",
        remote: true
      }
    ];

    // Save job matches to database
    for (const job of sampleJobs) {
      await ctx.runMutation(api.ai.saveJobMatch, {
        resumeId: args.resumeId,
        ...job,
      });
    }
    
    return sampleJobs;
  },
});

export const saveJobMatch = mutation({
  args: {
    resumeId: v.id("resumes"),
    jobTitle: v.string(),
    company: v.string(),
    matchScore: v.number(),
    matchReasons: v.array(v.string()),
    missingSkills: v.array(v.string()),
    recommendations: v.string(),
    requirements: v.array(v.string()),
    salaryRange: v.string(),
    location: v.string(),
    remote: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("jobMatches", {
      userId,
      resumeId: args.resumeId,
      jobTitle: args.jobTitle,
      company: args.company,
      matchScore: args.matchScore,
      matchReasons: args.matchReasons,
      missingSkills: args.missingSkills,
      recommendations: args.recommendations,
      jobDescription: `${args.jobTitle} position at ${args.company}`,
      requirements: args.requirements,
      salaryRange: args.salaryRange,
      location: args.location,
      remote: args.remote,
    });
  },
});
