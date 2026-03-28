import { NextResponse } from "next/server";
import { z } from "zod";
import { CheckoutPaymentIntent } from "@paypal/paypal-server-sdk";
import { paypalOrders } from "@/lib/payments/paypal";
import { requireRole } from "@/lib/roles";

const schema = z.object({ amount: z.number().positive() });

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

  const response = await paypalOrders.createOrder({
    body: {
      intent: CheckoutPaymentIntent.Capture,
      purchaseUnits: [
        {
          amount: {
            currencyCode: "USD",
            value: parsed.data.amount.toFixed(2),
          },
        },
      ],
    },
    prefer: "return=minimal",
  });

  return NextResponse.json({ id: response.result.id, status: response.result.status });
}
