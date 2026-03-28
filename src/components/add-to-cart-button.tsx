"use client";

import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart-store";

type Props = {
  product: {
    _id: string;
    name: string;
    images: string[];
    price: number;
    stock: number;
  };
};

export function AddToCartButton({ product }: Props) {
  const { data: session } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const userRole = session?.user?.role;
  const isShopper = userRole === "user";
  const isLoggedIn = Boolean(session?.user);

  const disabled = product.stock === 0 || (isLoggedIn && !isShopper);

  const label = !isLoggedIn
    ? "Login to Buy"
    : !isShopper
      ? "Shopper Only"
      : product.stock > 0
        ? "Add to Cart"
        : "Out of Stock";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() =>
        addItem({
          productId: product._id,
          name: product.name,
          image: product.images[0],
          price: product.price,
          stock: product.stock,
        })
      }
      className="cta-button disabled:cursor-not-allowed"
    >
      {label}
    </button>
  );
}
