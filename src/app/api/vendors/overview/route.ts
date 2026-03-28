import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireRole } from "@/lib/roles";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

export async function GET() {
  const auth = await requireRole(["vendor"]);
  if ("error" in auth) {
    return auth.error;
  }

  await connectDb();

  const [products, ordersAgg] = await Promise.all([
    ProductModel.countDocuments({ vendorId: auth.session.user.id }),
    OrderModel.aggregate([
      { $unwind: "$items" },
      { $match: { "items.vendorId": auth.session.user.id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.quantity"] } },
        },
      },
    ]),
  ]);

  return NextResponse.json({
    products,
    totalOrders: ordersAgg[0]?.totalOrders ?? 0,
    revenue: ordersAgg[0]?.revenue ?? 0,
  });
}
