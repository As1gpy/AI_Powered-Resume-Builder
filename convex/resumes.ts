import { action, query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api, internal } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const generateResume = action({
  args: {
    profileId: v.id("profiles"),
    format: v.union(v.literal("professional"), v.literal("academic"), v.literal("modern")),
  },
  handler: async (ctx, args): Promise<string> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const profile: any = await ctx.runQuery(api.profiles.getCurrentProfile);
    if (!profile) {
      throw new Error("Profile not found");
    }
    
    const user: any = await ctx.runQuery(api.auth.loggedInUser);
    if (!user) {
      throw new Error("User not found");
    }
    
    const prompt: string = `Create a professional resume for a ${profile.department} graduate with the following information:

Name: ${user.name || "Graduate"}
Email: ${profile.universityEmail}
Department: ${profile.department}
${profile.ranking ? `Class Ranking: ${profile.ranking}` : ''}

Academic Performance:
${formatGrades("First Year", profile.firstYearGrades)}
${formatGrades("Second Year", profile.secondYearGrades)}
${formatGrades("Third Year", profile.thirdYearGrades)}
${formatGrades("Fourth Year", profile.fourthYearGrades)}

${profile.trainingCompany ? `Training Experience:
Company: ${profile.trainingCompany}
Grade: ${profile.trainingGrade}/100` : ''}

${profile.projectTitle ? `Final Project:
Title: ${profile.projectTitle}
Grade: ${profile.projectGrade}/100` : ''}

Format: ${args.format}

Please create a well-structured, professional resume in HTML format with proper styling. Use a clean, academic design with professional colors. Include sections for Education, Academic Performance, Training Experience (if applicable), Final Project (if applicable), and Skills based on the coursework.`;

    const response: any = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
    });
    
    const resumeContent: string | null = response.choices[0].message.content;
    if (!resumeContent) {
      throw new Error("Failed to generate resume");
    }
    
    const resumeId: string = await ctx.runMutation(api.resumes.saveResume, {
      profileId: args.profileId,
      content: resumeContent,
      format: args.format,
    });
    
    return resumeId;
  },
});

function formatGrades(year: string, grades: any) {
  if (!grades) return "";
  
  const gradeEntries = Object.entries(grades)
    .filter(([_, grade]) => grade !== undefined)
    .map(([subject, grade]) => `  ${formatSubjectName(subject)}: ${grade}/100`);
  
  if (gradeEntries.length === 0) return "";
  
  return `${year}:\n${gradeEntries.join('\n')}`;
}

function formatSubjectName(subject: string): string {
  const subjectMap: Record<string, string> = {
    electromagneticFields: "Electromagnetic Fields",
    engineeringMathematics: "Engineering Mathematics",
    electronics: "Electronics",
    webDesign: "Web Design",
    mobileComputing: "Mobile Computing",
    alBaathRegimeCrimes: "Al-Baath Regime Crimes in Iraq",
    statisticsAndProbability: "Statistics and Probability",
    computerNetworks: "Computer Networks",
    electricalCircuits: "Electrical Circuits",
    dsd: "DSD",
    engineeringDrawing: "Engineering Drawing",
    projectManagement: "Project Management",
    programming: "Programming",
  };
  
  return subjectMap[subject] || subject;
}

export const saveResume = mutation({
  args: {
    profileId: v.id("profiles"),
    content: v.string(),
    format: v.union(v.literal("professional"), v.literal("academic"), v.literal("modern")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    return await ctx.db.insert("resumes", {
      userId,
      profileId: args.profileId,
      content: args.content,
      format: args.format,
      generatedAt: Date.now(),
    });
  },
});

export const getUserResumes = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    
    return await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getResume = query({
  args: { resumeId: v.id("resumes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    
    const resume = await ctx.db.get(args.resumeId);
    if (!resume || resume.userId !== userId) {
      return null;
    }
    
    return resume;
  },
});
