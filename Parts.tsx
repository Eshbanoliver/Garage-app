import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const partFields = {
  sku: v.string(),
  name: v.string(),
  quantity: v.number(),
  cost: v.number(),
  price: v.number(),
  location: v.string(),
};

export const list = query({
  args: { search: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("parts"),
      _creationTime: v.number(),
      sku: v.string(),
      name: v.string(),
      quantity: v.number(),
      price: v.number(),
      location: v.string(),
    })
  ),
  handler: async (ctx, args) => {
    const t = args.search.trim().toLowerCase();
    const some = await ctx.db.query("parts").take(200);
    const results = t
      ? some.filter((p) =>
          [p.sku, p.name, p.location].some((f) => (f || "").toLowerCase().includes(t))
        )
      : some;
    return results.map((p) => ({
      _id: p._id,
      _creationTime: p._creationTime,
      sku: p.sku,
      name: p.name,
      quantity: p.quantity,
      price: p.price,
      location: p.location,
    }));
  },
});

export const create = mutation({
  args: partFields,
  returns: v.id("parts"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("parts", args);
  },
});

export const update = mutation({
  args: { id: v.id("parts"), patch: v.object(partFields) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    return null;
  },
});

export const adjustQuantity = mutation({
  args: { id: v.id("parts"), delta: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.id);
    if (!doc) return null;
    await ctx.db.patch(args.id, { quantity: doc.quantity + args.delta });
    return null;
  },
});