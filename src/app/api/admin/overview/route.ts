import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireRole } from "@/lib/roles";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { UserModel } from "@/models/User";

export async function GET() {
  const auth = await requireRole(["admin"]);
  if ("error" in auth) {
    return auth.error;
  }

  await connectDb();

  const [orders, products, users, vendors, revenueAgg] = await Promise.all([
    OrderModel.countDocuments(),
    ProductModel.countDocuments(),
    UserModel.countDocuments({ role: "user" }),
    UserModel.countDocuments({ role: "vendor" }),
    OrderModel.aggregate([{ $group: { _id: null, value: { $sum: "$total" } } }]),
  ]);

  return NextResponse.json({
    orders,
    products,
    users,
    vendors,
    revenue: revenueAgg[0]?.value ?? 0,
  });
}
