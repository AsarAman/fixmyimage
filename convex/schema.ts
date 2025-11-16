import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  }).index("by_token", ["tokenIdentifier"]),

  projects: defineTable({
    userId: v.id("users"),
    name: v.string(),
    images: v.array(
      v.object({
        storageId: v.id("_storage"),
        order: v.number(),
      })
    ),
    settings: v.object({
      layout: v.union(
        v.literal("horizontal"),
        v.literal("vertical"),
        v.literal("grid"),
        v.literal("collage1"),
        v.literal("collage2"),
        v.literal("overlay"),
        v.literal("split")
      ),
      canvasWidth: v.optional(v.number()),
      canvasHeight: v.optional(v.number()),
      backgroundColor: v.optional(v.string()),
      margin: v.optional(v.number()),
    }),
  }).index("by_user", ["userId"]),
});
