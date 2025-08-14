import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const workOrderFields = {
  customerId: v.id("customers"),
  vehicleId: v.id("vehicles"),
  status: v.union(
    v.literal("open"),
    v.literal("in_progress"),
    v.literal("completed"),
    v.literal("closed")
  ),
  dueDate: v.number(),
  totalParts: v.number(),
  totalLabor: v.number(),
  grandTotal: v.number(),
  title: v.string(),
};

const itemFields = {
  workOrderId: v.id("work_orders"),
  type: v.union(v.literal("part"), v.literal("service"), v.literal("note")),
  refId: v.union(v.id("parts"), v.id("services"), v.null()),
  description: v.string(),
  quantity: v.number(),
  unitPrice: v.number(),
  total: v.number(),
};

export const listByStatus = query({
  args: { status: v.union(v.literal("open"), v.literal("in_progress"), v.literal("completed"), v.literal("closed")) },
  returns: v.array(
    v.object({
      _id: v.id("work_orders"),
      _creationTime: v.number(),
      title: v.string(),
      status: v.union(
        v.literal("open"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("closed")
      ),
      dueDate: v.number(),
      grandTotal: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("work_orders")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .take(50);
    return items.map((w) => ({
      _id: w._id,
      _creationTime: w._creationTime,
      title: w.title,
      status: w.status,
      dueDate: w.dueDate,
      grandTotal: w.grandTotal,
    }));
  },
});

export const create = mutation({
  args: workOrderFields,
  returns: v.id("work_orders"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("work_orders", args);
  },
});

export const update = mutation({
  args: { id: v.id("work_orders"), patch: v.object(workOrderFields) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    return null;
  },
});

export const addItem = mutation({
  args: itemFields,
  returns: v.id("work_order_items"),
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("work_order_items", args);
    await ctx.runMutation(internalRecalculateTotals, { workOrderId: args.workOrderId });
    return id;
  },
});

export const updateItem = mutation({
  args: { id: v.id("work_order_items"), patch: v.object(itemFields) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    const doc = await ctx.db.get(args.id);
    if (doc) {
      await ctx.runMutation(internalRecalculateTotals, { workOrderId: doc.workOrderId });
    }
    return null;
  },
});

export const removeItem = mutation({
  args: { id: v.id("work_order_items") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.id);
    if (!doc) return null;
    await ctx.db.delete(args.id);
    await ctx.runMutation(internalRecalculateTotals, { workOrderId: doc.workOrderId });
    return null;
  },
});

// Internal mutation to recalc totals
import { internalMutation } from "./_generated/server";
export const internalRecalculateTotals = internalMutation({
  args: { workOrderId: v.id("work_orders") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("work_order_items")
      .withIndex("by_workOrderId", (q) => q.eq("workOrderId", args.workOrderId))
      .collect();
    let totalParts = 0;
    let totalLabor = 0;
    for (const it of items) {
      if (it.type === "part") totalParts += it.total;
      else if (it.type === "service") totalLabor += it.total;
    }
    const grandTotal = totalParts + totalLabor;
    await ctx.db.patch(args.workOrderId, { totalParts, totalLabor, grandTotal });
    return null;
  },
});