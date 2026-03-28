import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireSession } from "@/lib/roles";
import { OrderModel } from "@/models/Order";

export async function GET() {
  const auth = await requireSession();
  if ("error" in auth) {
    return auth.error;
  }

  await connectDb();
  const orders = await OrderModel.find({ buyerId: auth.session.user.id }).sort({ createdAt: -1 }).lean();

  return NextResponse.json(orders);
}
