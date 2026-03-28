import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { publishRealtime } from "@/lib/realtime";
import { requireRole } from "@/lib/roles";
import { OrderModel } from "@/models/Order";

const statusSchema = z.object({
  orderStatus: z.enum(["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"]),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
  note: z.string().min(2).max(200).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(["admin", "vendor"]);
  if ("error" in auth) {
    return auth.error;
  }

  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  }

  const body = await request.json();
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDb();
  const order = await OrderModel.findById(id);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (auth.session.user.role === "vendor") {
    const hasVendorItem = order.items.some(
      (item) => item.vendorId.toString() === auth.session.user.id
    );

    if (!hasVendorItem) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  order.orderStatus = parsed.data.orderStatus;
  if (parsed.data.paymentStatus) {
    order.paymentStatus = parsed.data.paymentStatus;
  }

  order.trackingEvents.push({
    status: parsed.data.orderStatus,
    note: parsed.data.note ?? `Status changed to ${parsed.data.orderStatus}`,
    at: new Date(),
  });

  await order.save();

  publishRealtime("order", {
    orderId: order._id.toString(),
    status: order.orderStatus,
    paymentStatus: order.paymentStatus,
    at: new Date().toISOString(),
  });

  return NextResponse.json(order);
}
