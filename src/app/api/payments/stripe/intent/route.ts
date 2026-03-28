import { NextResponse } from "next/server";
import { z } from "zod";
import { stripeClient } from "@/lib/payments/stripe";
import { requireRole } from "@/lib/roles";

const schema = z.object({ amount: z.number().positive() });

export async function POST(request: Request) {
  const auth = await requireRole(["user"]);
  if ("error" in auth) {
    return auth.error;
  }

  if (!stripeClient) {
    return NextResponse.json(
      { error: "Stripe is not configured. Add STRIPE_SECRET_KEY." },
      { status: 500 }
    );
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const intent = await stripeClient.paymentIntents.create({
    amount: Math.round(parsed.data.amount * 100),
    currency: "usd",
    automatic_payment_methods: { enabled: true },
  });

  return NextResponse.json({ clientSecret: intent.client_secret });
}
