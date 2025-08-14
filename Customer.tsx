import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const customerFields = {
  name: v.string(),
  phone: v.string(),
  email: v.string(),
  address: v.string(),
  notes: v.string(),
};

type CustomerReturn = {
  _id: any;
  _creationTime: number;
  name: string;
  phone: string;
  email: string;
};

export const list = query({
  args: { search: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("customers"),
      _creationTime: v.number(),
      name: v.string(),
      phone: v.string(),
      email: v.string(),
    })
  ),
  handler: async (ctx, args) => {
    const q = args.search.trim().toLowerCase();
    const all = await ctx.db.query("customers").collect();
    const filtered = q
      ? all.filter((c) =>
          [c.name, c.phone, c.email].some((f) =>
            (f || "").toLowerCase().includes(q)
          )
        )
      : all;
    const results: CustomerReturn[] = filtered.map((c) => ({
      _id: c._id,
      _creationTime: c._creationTime,
      name: c.name,
      phone: c.phone,
      email: c.email,
    }));
    return results;
  },
});

export const create = mutation({
  args: customerFields,
  returns: v.id("customers"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("customers", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("customers"),
    patch: v.object(customerFields),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("customers") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  },
});