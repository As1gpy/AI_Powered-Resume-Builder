import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  profiles: defineTable({
    userId: v.id("users"),
    department: v.union(v.literal("MCCE"), v.literal("MTCE")),
    universityEmail: v.string(),
    photoId: v.optional(v.id("_storage")),
    ranking: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  grades: defineTable({
    userId: v.id("users"),
    year: v.union(v.literal("first"), v.literal("second"), v.literal("third"), v.literal("fourth")),
    subject: v.string(),
    grade: v.number(),
    createdAt: v.number(),
  }).index("by_user_and_year", ["userId", "year"]),

  training: defineTable({
    userId: v.id("users"),
    companyName: v.string(),
    evaluation: v.string(),
    grade: v.number(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  projects: defineTable({
    userId: v.id("users"),
    title: v.string(),
    grade: v.number(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  resumes: defineTable({
    userId: v.id("users"),
    content: v.string(),
    generatedAt: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
