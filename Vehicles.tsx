import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const vehicleFields = {
  customerId: v.id("customers"),
  vin: v.string(),
  plate: v.string(),
  make: v.string(),
  model: v.string(),
  year: v.number(),
  color: v.string(),
  mileage: v.number(),
  notes: v.string(),
};

export const listByCustomer = query({
  args: { customerId: v.id("customers") },
  returns: v.array(
    v.object({
      _id: v.id("vehicles"),
      _creationTime: v.number(),
      vin: v.string(),
      plate: v.string(),
      make: v.string(),
      model: v.string(),
      year: v.number(),
      color: v.string(),
      mileage: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const items = await ctx.db
      .query("vehicles")
      .withIndex("by_customerId", (q) => q.eq("customerId", args.customerId))
      .collect();
    return items.map((vdoc) => ({
      _id: vdoc._id,
      _creationTime: vdoc._creationTime,
      vin: vdoc.vin,
      plate: vdoc.plate,
      make: vdoc.make,
      model: vdoc.model,
      year: vdoc.year,
      color: vdoc.color,
      mileage: vdoc.mileage,
    }));
  },
});

export const search = query({
  args: { term: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("vehicles"),
      _creationTime: v.number(),
      vin: v.string(),
      plate: v.string(),
      make: v.string(),
      model: v.string(),
      year: v.number(),
    })
  ),
  handler: async (ctx, args) => {
    const t = args.term.trim().toLowerCase();
    if (!t) {
      const some = await ctx.db.query("vehicles").take(50);
      return some.map((vdoc) => ({
        _id: vdoc._id,
        _creationTime: vdoc._creationTime,
        vin: vdoc.vin,
        plate: vdoc.plate,
        make: vdoc.make,
        model: vdoc.model,
        year: vdoc.year,
      }));
    }
    // Prefer index scans for exact VIN/plate match, else basic in-memory filter of a limited set
    const byVin = await ctx.db
      .query("vehicles")
      .withIndex("by_vin", (q) => q.eq("vin", args.term))
      .collect();
    const byPlate = await ctx.db
      .query("vehicles")
      .withIndex("by_plate", (q) => q.eq("plate", args.term))
      .collect();
    const base = [...byVin, ...byPlate];
    if (base.length > 0) {
      const unique = new Map(base.map((d) => [String(d._id), d]));
      return Array.from(unique.values()).map((vdoc) => ({
        _id: vdoc._id,
        _creationTime: vdoc._creationTime,
        vin: vdoc.vin,
        plate: vdoc.plate,
        make: vdoc.make,
        model: vdoc.model,
        year: vdoc.year,
      }));
    }
    const some = await ctx.db.query("vehicles").take(100);
    const filtered = some.filter((vdoc) =>
      [vdoc.vin, vdoc.plate, vdoc.make, vdoc.model].some((f) =>
        (f || "").toLowerCase().includes(t)
      )
    );
    return filtered.map((vdoc) => ({
      _id: vdoc._id,
      _creationTime: vdoc._creationTime,
      vin: vdoc.vin,
      plate: vdoc.plate,
      make: vdoc.make,
      model: vdoc.model,
      year: vdoc.year,
    }));
  },
});

export const create = mutation({
  args: vehicleFields,
  returns: v.id("vehicles"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("vehicles", args);
  },
});

export const update = mutation({
  args: { id: v.id("vehicles"), patch: v.object(vehicleFields) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.patch);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("vehicles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return null;
  },
});