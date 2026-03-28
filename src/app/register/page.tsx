"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "vendor">("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage =
        typeof data?.detail === "string" && data.detail.length > 0
          ? `${data.error ?? "Registration failed"}: ${data.detail}`
          : (data?.error ?? "Registration failed");

      setError(errorMessage);
      setLoading(false);
      return;
    }

    await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    router.push("/");
    router.refresh();
  }

  return (
    <section className="surface-panel mx-auto w-full max-w-md rounded-3xl p-6 md:p-8">
      <h1 className="text-3xl font-semibold">Create account</h1>
      <p className="mt-2 text-sm text-neutral-600">Choose shopper or vendor role to get started.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Full name"
          className="field-control"
          required
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          className="field-control"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          className="field-control"
          required
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as "user" | "vendor")}
          className="field-control"
        >
          <option value="user">Shopper</option>
          <option value="vendor">Vendor</option>
        </select>
        <button type="submit" disabled={loading} className="cta-button w-full">
          {loading ? "Creating..." : "Create Account"}
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </form>

      <p className="mt-4 text-sm text-neutral-600">
        Already have an account? <Link href="/login" className="font-semibold text-black underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </section>
  );
}
