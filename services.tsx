import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const serviceFields = {
  name: v.string(),
  description: v.string(),
  laborHours: v.number(),
  rate: v.number(),
};

export const list = query({
  args: { search: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("services"),
      _creationTime: v.number(),
      name: v.string(),
      laborHours: v.number(),
      rate: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const t = args.search.trim().toLowerCase();
    const some = await ctx.db.query("services").take(200);
    const results = t
      ? some.filter((s) => [s.name].some((f) => (f || "").toLowerCase().includes(t)))
      : some;
    return results.map((s) => ({
      _id: s._id,
      _creationTime: s._creationTime,
      name: s.name,
      laborHours: s.laborHours,
      rate: s.rate,
    }));
  },
});

export const create = mutation({
  args: serviceFields,
  returns: v.id("services"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("services", args);
  },
});

export const update = mutation({
  args: { id: v.id("services"), patch: v.object(serviceFields) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("services") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  },
});