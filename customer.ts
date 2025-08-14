import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const customerFields = {
  name: v.string(),
  phone: v.string(),
  email: v.string(),
  address: v.string(),
  notes: v.string(),
};

// ... existing code ...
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
-    const all = await ctx.db.query("customers").collect();
+    const all = await ctx.db.query("customers").take(200);
    const filtered = q
      ? all.filter((c) =>
          [c.name, c.phone, c.email].some((f) =>
            (f || "").toLowerCase().includes(q)
          )
        )
      : all;
    const results = filtered.map((c) => ({
      _id: c._id,
      _creationTime: c._creationTime,
      name: c.name,
      phone: c.phone,
      email: c.email,
    }));
    return results;
  },
});
