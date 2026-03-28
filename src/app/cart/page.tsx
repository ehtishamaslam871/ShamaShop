"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

export default function CartPage() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const canCheckout = role === "user";

  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 8;
  const total = subtotal + shipping;

  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-semibold">Your Cart</h1>
      {items.length === 0 ? (
        <div className="surface-panel rounded-2xl border border-dashed p-10 text-center">
          <p className="text-neutral-600">Your cart is empty.</p>
          <Link href="/" className="cta-button mt-4 inline-flex">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((item) => (
              <article key={item.productId} className="surface-panel lift-hover flex gap-4 rounded-2xl p-4">
                <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-neutral-100">
                  <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                </div>
                <div className="flex flex-1 items-center justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">{item.name}</h2>
                    <p className="text-sm text-neutral-500">{formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={item.stock}
                      value={item.quantity}
                      onChange={(event) => updateQuantity(item.productId, Number(event.target.value))}
                      className="field-control w-16 px-2 py-1"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="ghost-button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="surface-panel h-fit space-y-2 rounded-2xl p-5">
            <h2 className="text-xl font-semibold">Summary</h2>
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
            {canCheckout ? (
              <Link
                href="/checkout"
                className="cta-button mt-4 inline-flex w-full"
              >
                Proceed to Checkout
              </Link>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-black/15 bg-white/70 px-3 py-2 text-center text-sm text-neutral-600">
                Only shopper accounts can place orders.
              </p>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
