import Image from "next/image";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ReviewForm } from "@/components/review-form";
import { connectDb } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { ProductModel } from "@/models/Product";
import { ReviewModel } from "@/models/Review";

export default async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDb();

  const [product, reviews] = await Promise.all([
    ProductModel.findById(id).lean(),
    ReviewModel.find({ productId: id }).populate("userId", "name").sort({ createdAt: -1 }).lean(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <section className="space-y-8">
      <div className="surface-panel mesh-hero grid gap-8 rounded-3xl p-5 md:grid-cols-2 md:p-8">
        <div className="relative h-80 overflow-hidden rounded-2xl bg-neutral-100 md:h-[450px]">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="space-y-4">
          <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            {product.category}
          </p>
          <h1 className="text-4xl font-semibold">{product.name}</h1>
          <p className="text-neutral-600">{product.description}</p>
          <p className="text-2xl font-bold">{formatCurrency(product.price)}</p>
          <p className="text-sm text-neutral-500">In stock: {product.stock}</p>
          <div>
            <AddToCartButton
              product={{
                _id: product._id.toString(),
                name: product.name,
                images: product.images,
                price: product.price,
                stock: product.stock,
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="surface-panel space-y-4 rounded-2xl p-5">
          <h2 className="text-2xl font-semibold">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-500">No reviews yet. Be the first to review this product.</p>
          ) : (
            <ul className="space-y-3">
              {reviews.map((review) => (
                <li key={review._id.toString()} className="rounded-xl border border-black/10 bg-white/75 p-4">
                  <p className="text-sm font-semibold">{(review.userId as { name?: string })?.name ?? "Anonymous"}</p>
                  <p className="text-sm text-neutral-500">Rating: {review.rating}/5</p>
                  <p className="mt-2 text-sm">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <ReviewForm productId={product._id.toString()} />
      </div>
    </section>
  );
}
