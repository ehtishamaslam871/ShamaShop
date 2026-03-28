import { NextResponse } from "next/server";
import { z } from "zod";
import { paypalOrders } from "@/lib/payments/paypal";
import { requireRole } from "@/lib/roles";

const schema = z.object({ orderId: z.string().min(1) });

export async function POST(request: Request) {
  const auth = await requireRole(["user"]);
  if ("error" in auth) {
    return auth.error;
  }

  if (!paypalOrders) {
    return NextResponse.json(
      { error: "PayPal is not configured. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET." },
      { status: 500 }
    );
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const response = await paypalOrders.captureOrder({
    id: parsed.data.orderId,
    prefer: "return=minimal",
  });

  return NextResponse.json({ status: response.result.status, id: response.result.id });
}
