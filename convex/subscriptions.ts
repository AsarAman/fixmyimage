import { ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const FREE_TIER_MONTHLY_LIMIT = 10;

// Get current month in YYYY-MM format
function getCurrentMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

// Check if user can export (within limits)
export const canExport = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    // Default to free tier if not set
    const subscriptionTier = user.subscriptionTier || "free";

    // Premium users have unlimited exports
    if (subscriptionTier === "premium") {
      return {
        canExport: true,
        isPremium: true,
        exportsUsed: 0,
        exportsLimit: null,
        exportsRemaining: null,
      };
    }

    // Free users have monthly limits
    const currentMonth = getCurrentMonth();
    const exports = await ctx.db
      .query("exports")
      .withIndex("by_user_and_month", (q) =>
        q.eq("userId", user._id).eq("month", currentMonth)
      )
      .collect();

    const exportsUsed = exports.length;
    const canExport = exportsUsed < FREE_TIER_MONTHLY_LIMIT;

    return {
      canExport,
      isPremium: false,
      exportsUsed,
      exportsLimit: FREE_TIER_MONTHLY_LIMIT,
      exportsRemaining: Math.max(0, FREE_TIER_MONTHLY_LIMIT - exportsUsed),
    };
  },
});

// Track an export
export const trackExport = mutation({
  args: {
    projectId: v.optional(v.id("projects")),
    format: v.union(v.literal("png"), v.literal("jpeg")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    // Check if user can export
    const currentMonth = getCurrentMonth();
    const subscriptionTier = user.subscriptionTier || "free";
    
    if (subscriptionTier === "free") {
      const exports = await ctx.db
        .query("exports")
        .withIndex("by_user_and_month", (q) =>
          q.eq("userId", user._id).eq("month", currentMonth)
        )
        .collect();

      if (exports.length >= FREE_TIER_MONTHLY_LIMIT) {
        throw new ConvexError({
          code: "FORBIDDEN",
          message: `Free tier export limit reached. Upgrade to premium for unlimited exports.`,
        });
      }
    }

    // Track the export
    await ctx.db.insert("exports", {
      userId: user._id,
      projectId: args.projectId,
      format: args.format,
      month: currentMonth,
    });

    return { success: true };
  },
});

// Get subscription status
export const getSubscriptionStatus = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return {
      tier: user.subscriptionTier || "free",
      status: user.subscriptionStatus || "active",
      expiresAt: user.subscriptionExpiresAt,
    };
  },
});

// Upgrade to premium (placeholder - in real app would integrate with payment processor)
export const upgradeToPremium = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    // In a real app, this would be called after successful payment
    await ctx.db.patch(user._id, {
      subscriptionTier: "premium",
      subscriptionStatus: "active",
    });

    return { success: true };
  },
});
