"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ProductPayload = {
  name: string;
  description: string;
  category: string;
  images: string[];
  price: number;
  stock: number;
  isPublished: boolean;
};

const categoryOptions = [
  "Accessories",
  "Clothing",
  "Electronics",
  "Fitness",
  "Footwear",
  "Home",
  "Kitchen",
  "Lifestyle",
];

export function VendorProductForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: categoryOptions[0],
    imageUrl: "",
    price: "",
    stock: "",
    isPublished: true,
  });

  function updateField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const payload: ProductPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      images: [form.imageUrl.trim()],
      price: Number(form.price),
      stock: Number(form.stock),
      isPublished: form.isPublished,
    };

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      const apiError =
        typeof data?.error === "string"
          ? data.error
          : "Could not create product. Check fields and try again.";
      setError(apiError);
      setLoading(false);
      return;
    }

    setSuccess("Product created successfully.");
    setForm({
      name: "",
      description: "",
      category: categoryOptions[0],
      imageUrl: "",
      price: "",
      stock: "",
      isPublished: true,
    });

    setLoading(false);
    router.refresh();
  }

  return (
    <section className="surface-panel space-y-4 rounded-2xl p-5">
      <div>
        <h2 className="text-xl font-semibold">Add Product</h2>
        <p className="mt-1 text-sm text-neutral-600">Create a new listing for your storefront.</p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
        <input
          value={form.name}
          onChange={(event) => updateField("name", event.target.value)}
          placeholder="Product name"
          className="field-control md:col-span-2"
          required
          minLength={2}
        />

        <textarea
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          placeholder="Product description"
          className="field-control min-h-28 md:col-span-2"
          required
          minLength={20}
        />

        <select
          value={form.category}
          onChange={(event) => updateField("category", event.target.value)}
          className="field-control"
        >
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <input
          type="url"
          value={form.imageUrl}
          onChange={(event) => updateField("imageUrl", event.target.value)}
          placeholder="Image URL"
          className="field-control"
          required
        />

        <input
          type="number"
          min={0.01}
          step="0.01"
          value={form.price}
          onChange={(event) => updateField("price", event.target.value)}
          placeholder="Price"
          className="field-control"
          required
        />

        <input
          type="number"
          min={0}
          step="1"
          value={form.stock}
          onChange={(event) => updateField("stock", event.target.value)}
          placeholder="Stock"
          className="field-control"
          required
        />

        <label className="md:col-span-2 flex items-center gap-2 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(event) => updateField("isPublished", event.target.checked)}
          />
          Publish immediately
        </label>

        <div className="md:col-span-2 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className="cta-button">
            {loading ? "Creating..." : "Create Product"}
          </button>
          {success ? <p className="text-sm text-teal-700">{success}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
      </form>
    </section>
  );
}
