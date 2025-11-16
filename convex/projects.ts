import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
      });
    }
    return await ctx.storage.generateUploadUrl();
  },
});

const settingsValidator = v.object({
  layout: v.union(
    v.literal("horizontal"),
    v.literal("vertical"),
    v.literal("grid"),
    v.literal("collage1"),
    v.literal("collage2"),
    v.literal("overlay"),
    v.literal("split")
  ),
  canvasWidth: v.number(),
  canvasHeight: v.number(),
  backgroundColor: v.string(),
  blendMode: v.optional(v.union(
    v.literal("normal"),
    v.literal("multiply"),
    v.literal("screen"),
    v.literal("overlay"),
    v.literal("darken"),
    v.literal("lighten"),
    v.literal("soft-light"),
    v.literal("hard-light")
  )),
  overlaySettings: v.optional(v.object({
    opacity: v.number(),
    x: v.number(),
    y: v.number(),
    scale: v.number(),
    rotation: v.number(),
  })),
  splitSettings: v.optional(v.object({
    splitPosition: v.number(),
  })),
  transparencies: v.optional(v.array(v.object({
    imageIndex: v.number(),
    opacity: v.number(),
  }))),
  visualEffects: v.optional(v.object({
    borderWidth: v.number(),
    borderColor: v.string(),
    cornerRadius: v.number(),
    shadowBlur: v.number(),
    shadowOffsetX: v.number(),
    shadowOffsetY: v.number(),
    shadowColor: v.string(),
    margin: v.number(),
  })),
  imageTransforms: v.optional(v.array(v.object({
    imageIndex: v.number(),
    rotation: v.number(),
    flipHorizontal: v.boolean(),
    flipVertical: v.boolean(),
  }))),
  filters: v.optional(v.object({
    brightness: v.number(),
    contrast: v.number(),
    saturation: v.number(),
    blur: v.number(),
    hueRotate: v.number(),
    grayscale: v.number(),
    sepia: v.number(),
    invert: v.number(),
  })),
});

export const create = mutation({
  args: {
    name: v.string(),
    images: v.array(
      v.object({
        storageId: v.id("_storage"),
        order: v.number(),
      })
    ),
    settings: settingsValidator,
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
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
        message: "User not found",
        code: "NOT_FOUND",
      });
    }

    const projectId = await ctx.db.insert("projects", {
      userId: user._id,
      name: args.name,
      images: args.images,
      settings: args.settings,
    });

    return projectId;
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user) {
      return [];
    }

    const projects = await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();

    return await Promise.all(
      projects.map(async (project) => ({
        ...project,
        imageUrls: await Promise.all(
          project.images.map(async (img) => ({
            url: await ctx.storage.getUrl(img.storageId),
            order: img.order,
          }))
        ),
      }))
    );
  },
});

export const get = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
      });
    }

    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new ConvexError({
        message: "Project not found",
        code: "NOT_FOUND",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user || project.userId !== user._id) {
      throw new ConvexError({
        message: "Unauthorized",
        code: "FORBIDDEN",
      });
    }

    return {
      ...project,
      imageUrls: await Promise.all(
        project.images.map(async (img) => ({
          url: await ctx.storage.getUrl(img.storageId),
          order: img.order,
        }))
      ),
    };
  },
});

export const update = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.optional(v.string()),
    images: v.optional(v.array(
      v.object({
        storageId: v.id("_storage"),
        order: v.number(),
      })
    )),
    settings: v.optional(settingsValidator),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
      });
    }

    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new ConvexError({
        message: "Project not found",
        code: "NOT_FOUND",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user || project.userId !== user._id) {
      throw new ConvexError({
        message: "Unauthorized",
        code: "FORBIDDEN",
      });
    }

    const updates: {
      name?: string;
      images?: typeof args.images;
      settings?: typeof args.settings;
    } = {};

    if (args.name !== undefined) updates.name = args.name;
    if (args.images !== undefined) updates.images = args.images;
    if (args.settings !== undefined) updates.settings = args.settings;

    await ctx.db.patch(args.projectId, updates);
  },
});

export const remove = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        message: "User not logged in",
        code: "UNAUTHENTICATED",
      });
    }

    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new ConvexError({
        message: "Project not found",
        code: "NOT_FOUND",
      });
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!user || project.userId !== user._id) {
      throw new ConvexError({
        message: "Unauthorized",
        code: "FORBIDDEN",
      });
    }

    await ctx.db.delete(args.projectId);
  },
});
