import { query, mutation } from "./_generated/server";
// ... existing code ...
import { internalMutation } from "./_generated/server";
+import { internal } from "./_generated/api";
// ... existing code ...
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("work_order_items", args);
-    await ctx.runMutation(internalRecalculateTotals, { workOrderId: args.workOrderId });
+    await ctx.runMutation(internal.workOrders.internalRecalculateTotals, { workOrderId: args.workOrderId });
    return id;
  },
});
// ... existing code ...
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    const doc = await ctx.db.get(args.id);
    if (doc) {
-      await ctx.runMutation(internalRecalculateTotals, { workOrderId: doc.workOrderId });
+      await ctx.runMutation(internal.workOrders.internalRecalculateTotals, { workOrderId: doc.workOrderId });
    }
    return null;
  },
});
// ... existing code ...
  handler: async (ctx, args) => {
    const doc = await ctx.db.get(args.id);
    if (!doc) return null;
    await ctx.db.delete(args.id);
-    await ctx.runMutation(internalRecalculateTotals, { workOrderId: doc.workOrderId });
+    await ctx.runMutation(internal.workOrders.internalRecalculateTotals, { workOrderId: doc.workOrderId });
    return null;
  },
});