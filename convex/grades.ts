import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const SUBJECTS = [
  "Electromagnetic Fields",
  "Engineering Mathematics",
  "Electronics",
  "Web Design",
  "Mobile Computing",
  "Al-Baath Regime Crimes in Iraq",
  "Statistics and Probability",
  "Computer Networks",
  "Electrical Circuits",
  "DSD",
  "Engineering Drawing",
  "Project Management",
  "Programming",
];

export const getGrades = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("grades")
      .withIndex("by_user_and_year", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const saveGrade = mutation({
  args: {
    year: v.union(v.literal("first"), v.literal("second"), v.literal("third"), v.literal("fourth")),
    subject: v.string(),
    grade: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (!SUBJECTS.includes(args.subject)) {
      throw new Error("Invalid subject");
    }

    if (args.grade < 0 || args.grade > 100) {
      throw new Error("Grade must be between 0 and 100");
    }

    // Check if grade already exists
    const existing = await ctx.db
      .query("grades")
      .withIndex("by_user_and_year", (q) => q.eq("userId", userId))
      .filter((q) => q.and(q.eq(q.field("year"), args.year), q.eq(q.field("subject"), args.subject)))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { grade: args.grade });
      return existing._id;
    } else {
      return await ctx.db.insert("grades", {
        userId,
        ...args,
        createdAt: Date.now(),
      });
    }
  },
});
