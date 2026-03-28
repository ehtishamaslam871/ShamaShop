"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (response?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <section className="surface-panel mx-auto w-full max-w-md rounded-3xl p-6 md:p-8">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 text-sm text-neutral-600">Sign in to manage orders and continue checkout.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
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
        <button type="submit" disabled={loading} className="cta-button w-full">
          {loading ? "Signing in..." : "Sign In"}
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </form>

      <p className="mt-4 text-sm text-neutral-600">
        New here? <Link href="/register" className="font-semibold text-black underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </section>
  );
}
