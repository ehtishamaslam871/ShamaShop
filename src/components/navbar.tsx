"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Menu, ShieldCheck, ShoppingBag, Store, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart-store";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const itemCount = useCartStore((state) =>
    state.items.reduce((count, item) => count + item.quantity, 0)
  );

  const roleLabel = useMemo(() => {
    if (!session?.user?.role) {
      return null;
    }

    if (session.user.role === "admin") {
      return "Admin";
    }
    if (session.user.role === "vendor") {
      return "Vendor";
    }
    return "User";
  }, [session?.user?.role]);

  const canBuy = !session?.user || session.user.role === "user";

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/70 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-8">
        <Link href="/" className="group flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-r from-cyan-500 to-teal-600 text-white shadow-md shadow-cyan-500/35 transition-transform duration-200 group-hover:scale-105">
            <Store size={16} />
          </div>
          <div>
            <p className="font-semibold leading-none tracking-tight">ShamaShop</p>
            <p className="text-xs text-neutral-500">Multi Vendor Marketplace</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 md:flex md:gap-3">
          {canBuy ? (
            <Link href="/cart" className="ghost-button relative">
              <span className="inline-flex items-center gap-2">
                <ShoppingBag size={16} /> Cart
              </span>
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-teal-600 px-1.5 text-center text-xs font-semibold text-white shadow">
                  {itemCount}
                </span>
              ) : null}
            </Link>
          ) : null}
          {session?.user ? (
            <>
              <Link href="/orders" className="ghost-button">
                Orders
              </Link>
              {(session.user.role === "admin" || session.user.role === "vendor") && (
                <Link
                  href="/dashboard"
                  className="ghost-button inline-flex items-center gap-2"
                >
                  <ShieldCheck size={16} /> Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="cta-button"
              >
                Logout {roleLabel ? `(${roleLabel})` : ""}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="ghost-button">
                Login
              </Link>
              <Link href="/register" className="cta-button">
                Create Account
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {canBuy ? (
            <Link href="/cart" className="ghost-button relative" aria-label="Open cart">
              <ShoppingBag size={16} />
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-teal-600 px-1.5 text-center text-xs font-semibold text-white shadow">
                  {itemCount}
                </span>
              ) : null}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="ghost-button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-black/10 bg-white/95 px-4 py-3 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2">
            <Link href="/" onClick={closeMobileMenu} className="ghost-button text-center">
              Home
            </Link>
            <Link href="/orders" onClick={closeMobileMenu} className="ghost-button text-center">
              Orders
            </Link>
            {session?.user && (session.user.role === "admin" || session.user.role === "vendor") ? (
              <Link
                href="/dashboard"
                onClick={closeMobileMenu}
                className="ghost-button inline-flex items-center justify-center gap-2"
              >
                <ShieldCheck size={16} /> Dashboard
              </Link>
            ) : null}

            {session?.user ? (
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  signOut({ callbackUrl: "/" });
                }}
                className="cta-button"
              >
                Logout {roleLabel ? `(${roleLabel})` : ""}
              </button>
            ) : (
              <>
                <Link href="/login" onClick={closeMobileMenu} className="ghost-button text-center">
                  Login
                </Link>
                <Link href="/register" onClick={closeMobileMenu} className="cta-button">
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
