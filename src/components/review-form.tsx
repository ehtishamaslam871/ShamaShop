"use client";

import { useState } from "react";

type Props = {
  productId: string;
};

export function ReviewForm({ productId }: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const response = await fetch(`/api/products/${productId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error ?? "Failed to submit review");
      setLoading(false);
      return;
    }

    setMessage("Review submitted successfully.");
    setComment("");
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="surface-panel space-y-3 rounded-2xl p-4">
      <h3 className="text-lg font-semibold">Write a Review</h3>
      <select
        value={rating}
        onChange={(event) => setRating(Number(event.target.value))}
        className="field-control"
      >
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>
            {value} Stars
          </option>
        ))}
      </select>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Share your experience"
        className="field-control min-h-28"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="cta-button"
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
      {message ? <p className="text-sm text-neutral-600">{message}</p> : null}
    </form>
  );
}
