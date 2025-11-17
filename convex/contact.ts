import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { ConvexError } from "convex/values";

// Submit a contact form
export const submit = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(args.email)) {
      throw new ConvexError({
        message: "Invalid email address",
        code: "BAD_REQUEST",
      });
    }

    // Validate required fields
    if (!args.name.trim() || !args.subject.trim() || !args.message.trim()) {
      throw new ConvexError({
        message: "All fields are required",
        code: "BAD_REQUEST",
      });
    }

    const submissionId = await ctx.db.insert("contactSubmissions", {
      name: args.name,
      email: args.email,
      subject: args.subject,
      message: args.message,
      status: "new",
    });

    return submissionId;
  },
});
