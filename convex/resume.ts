import { action, query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api, internal } from "./_generated/api";

interface GradeData {
  year: string;
  subject: string;
  grade: number;
}

interface YearGPA {
  year: string;
  gpa: string;
}

export const generateResume = action({
  args: {},
  handler: async (ctx): Promise<string> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get all user data with proper typing
    const profile = await ctx.runQuery(api.profiles.getProfile);
    const grades: GradeData[] = await ctx.runQuery(api.grades.getGrades);
    const training = await ctx.runQuery(api.training.getTraining);
    const project = await ctx.runQuery(api.projects.getProject);
    const user = await ctx.runQuery(api.auth.loggedInUser);

    if (!profile) throw new Error("Profile not found");

    // Calculate GPA by year with proper typing
    const gradesByYear = grades.reduce((acc: Record<string, number[]>, grade: GradeData) => {
      if (!acc[grade.year]) acc[grade.year] = [];
      acc[grade.year].push(grade.grade);
      return acc;
    }, {} as Record<string, number[]>);

    const gpaByYear: YearGPA[] = Object.entries(gradesByYear).map(([year, yearGrades]) => ({
      year,
      gpa: (yearGrades.reduce((sum: number, grade: number) => sum + grade, 0) / yearGrades.length).toFixed(2),
    }));

    const overallGpa: string = grades.length > 0 
      ? (grades.reduce((sum: number, grade: GradeData) => sum + grade.grade, 0) / grades.length).toFixed(2)
      : "N/A";

    // Generate resume content using AI
    const prompt: string = `Generate a professional resume for a ${profile.department} graduate with the following information:

Name: ${user?.name || "Student"}
Email: ${profile.universityEmail}
Department: ${profile.department}
${profile.ranking ? `Class Ranking: ${profile.ranking}` : ''}

Academic Performance:
Overall GPA: ${overallGpa}/100
${gpaByYear.map(({ year, gpa }) => `${year.charAt(0).toUpperCase() + year.slice(1)} Year GPA: ${gpa}/100`).join('\n')}

${training ? `Third Year Training:
Company: ${training.companyName}
Evaluation: ${training.evaluation}
Grade: ${training.grade}/100` : ''}

${project ? `Fourth Year Project:
Title: ${project.title}
Grade: ${project.grade}/100` : ''}

Create a professional, well-structured resume in HTML format with proper styling. Use academic and professional language suitable for a university graduate. Include sections for Education, Academic Achievements, Training Experience, and Projects.`;

    // Use the bundled OpenAI API
    const response: Response = await fetch(process.env.CONVEX_OPENAI_BASE_URL + "/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.CONVEX_OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to generate resume");
    }

    const data: any = await response.json();
    const resumeContent: string = data.choices[0].message.content;

    // Save the generated resume
    await ctx.runMutation(internal.resume.saveResume, {
      userId,
      content: resumeContent,
    });

    return resumeContent;
  },
});

export const saveResume = internalMutation({
  args: {
    userId: v.id("users"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        content: args.content,
        generatedAt: Date.now(),
      });
      return existing._id;
    } else {
      return await ctx.db.insert("resumes", {
        userId: args.userId,
        content: args.content,
        generatedAt: Date.now(),
      });
    }
  },
});

export const getResume = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});
