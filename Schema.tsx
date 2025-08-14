import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const customers = defineTable({
  name: v.string(),
  phone: v.string(),
  email: v.string(),
  address: v.string(),
  notes: v.string(),
}).index("by_phone", ["phone"]) // unique not enforced here
  .index("by_email", ["email"]);

const vehicles = defineTable({
  customerId: v.id("customers"),
  vin: v.string(),
  plate: v.string(),
  make: v.string(),
  model: v.string(),
  year: v.number(),
  color: v.string(),
  mileage: v.number(),
  notes: v.string(),
}).index("by_customerId", ["customerId"]) // query vehicles for a customer
  .index("by_vin", ["vin"]) // quick lookup by VIN
  .index("by_plate", ["plate"]);

const parts = defineTable({
  sku: v.string(),
  name: v.string(),
  quantity: v.number(),
  cost: v.number(),
  price: v.number(),
  location: v.string(),
}).index("by_sku", ["sku"]) // quick lookup
  .index("by_name", ["name"]);

const services = defineTable({
  name: v.string(),
  description: v.string(),
  laborHours: v.number(),
  rate: v.number(),
}).index("by_name", ["name"]);

const work_orders = defineTable({
  customerId: v.id("customers"),
  vehicleId: v.id("vehicles"),
  status: v.union(
    v.literal("open"),
    v.literal("in_progress"),
    v.literal("completed"),
    v.literal("closed")
  ),
  dueDate: v.number(), // epoch ms
  totalParts: v.number(),
  totalLabor: v.number(),
  grandTotal: v.number(),
  title: v.string(),
}).index("by_status", ["status"]) // filter by status
  .index("by_customerId", ["customerId"]) // customer history
  .index("by_vehicleId", ["vehicleId"]);

const work_order_items = defineTable({
  workOrderId: v.id("work_orders"),
  type: v.union(v.literal("part"), v.literal("service"), v.literal("note")),
  refId: v.union(v.id("parts"), v.id("services"), v.null()),
  description: v.string(),
  quantity: v.number(),
  unitPrice: v.number(),
  total: v.number(),
}).index("by_workOrderId", ["workOrderId"]);

const invoices = defineTable({
  workOrderId: v.id("work_orders"),
  status: v.union(
    v.literal("draft"),
    v.literal("sent"),
    v.literal("paid"),
    v.literal("void")
  ),
  amountDue: v.number(),
  amountPaid: v.number(),
  dueDate: v.number(),
}).index("by_status", ["status"]).index("by_workOrderId", ["workOrderId"]);

export default defineSchema({
  customers,
  vehicles,
  parts,
  services,
  work_orders,
  work_order_items,
  invoices,
});