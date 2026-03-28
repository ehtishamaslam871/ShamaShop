"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

type Address = {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  country: string;
  postalCode: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const role = session?.user?.role;
  const canCheckout = role === "user";

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clear);

  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "paypal">("stripe");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState<Address>({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    country: "",
    postalCode: "",
  });

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 8;
  const total = subtotal + shipping;

  if (session?.user && !canCheckout) {
    return (
      <section className="surface-panel rounded-2xl border border-dashed p-10 text-center text-neutral-600">
        Vendor and admin accounts cannot place orders. Please use a shopper account.
      </section>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const orderResponse = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        paymentMethod,
        address,
      }),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok) {
      setError(orderData.error ?? "Could not place order");
      setLoading(false);
      return;
    }

    if (paymentMethod === "stripe") {
      await fetch("/api/payments/stripe/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });
    } else {
      const paypalOrderResponse = await fetch("/api/payments/paypal/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });

      if (paypalOrderResponse.ok) {
        const paypalData = await paypalOrderResponse.json();
        await fetch("/api/payments/paypal/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: paypalData.id }),
        });
      }
    }

    await fetch(`/api/orders/${orderData._id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: "confirmed", paymentStatus: "paid", note: "Payment completed" }),
    });

    clearCart();
    setLoading(false);
    router.push("/orders");
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <section className="surface-panel rounded-2xl border border-dashed p-10 text-center text-neutral-600">
        Add products to cart before checkout.
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_330px]">
      <form onSubmit={onSubmit} className="surface-panel space-y-4 rounded-2xl p-6">
        <h1 className="text-3xl font-semibold">Checkout</h1>
        <input
          placeholder="Full name"
          className="field-control"
          value={address.fullName}
          onChange={(event) => setAddress((prev) => ({ ...prev, fullName: event.target.value }))}
          required
        />
        <input
          placeholder="Phone"
          className="field-control"
          value={address.phone}
          onChange={(event) => setAddress((prev) => ({ ...prev, phone: event.target.value }))}
          required
        />
        <input
          placeholder="Address line"
          className="field-control"
          value={address.line1}
          onChange={(event) => setAddress((prev) => ({ ...prev, line1: event.target.value }))}
          required
        />
        <div className="grid gap-3 md:grid-cols-3">
          <input
            placeholder="City"
            className="field-control"
            value={address.city}
            onChange={(event) => setAddress((prev) => ({ ...prev, city: event.target.value }))}
            required
          />
          <input
            placeholder="Country"
            className="field-control"
            value={address.country}
            onChange={(event) => setAddress((prev) => ({ ...prev, country: event.target.value }))}
            required
          />
          <input
            placeholder="Postal code"
            className="field-control"
            value={address.postalCode}
            onChange={(event) => setAddress((prev) => ({ ...prev, postalCode: event.target.value }))}
            required
          />
        </div>

        <select
          className="field-control"
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value as "stripe" | "paypal")}
        >
          <option value="stripe">Stripe</option>
          <option value="paypal">PayPal</option>
        </select>

        <button type="submit" disabled={loading} className="cta-button">
          {loading ? "Processing..." : "Place Order"}
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </form>

      <aside className="surface-panel h-fit space-y-2 rounded-2xl p-5">
        <h2 className="text-xl font-semibold">Payment Summary</h2>
        <p className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </p>
        <p className="flex justify-between text-sm">
          <span>Shipping</span>
          <span>{formatCurrency(shipping)}</span>
        </p>
        <p className="flex justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </p>
      </aside>
    </section>
  );
}
