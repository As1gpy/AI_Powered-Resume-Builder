import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getTraining = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("training")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const saveTraining = mutation({
  args: {
    companyName: v.string(),
    evaluation: v.string(),
    grade: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (args.grade < 0 || args.grade > 100) {
      throw new Error("Grade must be between 0 and 100");
    }

    const existing = await ctx.db
      .query("training")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, args);
      return existing._id;
    } else {
      return await ctx.db.insert("training", {
        userId,
        ...args,
        createdAt: Date.now(),
      });
    }
  },
});
