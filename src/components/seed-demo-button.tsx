"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SeedDemoButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function seedData() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/seed", { method: "POST" });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data?.error ?? "Could not seed demo data.");
        setLoading(false);
        return;
      }

      setMessage("Demo products loaded. Refreshing catalog...");
      router.refresh();
    } catch {
      setMessage("Network error while seeding demo data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 space-y-3">
      <button type="button" onClick={seedData} disabled={loading} className="cta-button mx-auto">
        {loading ? "Loading Demo Data..." : "Load Demo Products"}
      </button>
      {message ? <p className="text-sm text-neutral-600">{message}</p> : null}
      <p className="text-xs text-neutral-500">
        Demo login: user@shamashop.com / User@123
      </p>
    </div>
  );
}
