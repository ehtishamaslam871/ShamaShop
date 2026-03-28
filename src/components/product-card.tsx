import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { formatCurrency } from "@/lib/utils";

type Props = {
  product: {
    _id: string;
    name: string;
    slug: string;
    category: string;
    images: string[];
    price: number;
    stock: number;
    ratingAvg: number;
    ratingCount: number;
  };
};

export function ProductCard({ product }: Props) {
  return (
    <article className="surface-panel lift-hover group overflow-hidden rounded-3xl">
      <Link href={`/products/${product._id}`} className="block">
        <div className="relative h-52 w-full overflow-hidden bg-neutral-100">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <p className="inline-flex rounded-full bg-teal-100 px-2 py-1 text-xs font-medium text-teal-800">
          {product.category}
        </p>
        <h3 className="text-lg font-semibold leading-tight">{product.name}</h3>
        <div className="flex items-center justify-between text-sm">
          <p className="font-bold tracking-tight">{formatCurrency(product.price)}</p>
          <p className="rounded-full bg-black/5 px-2 py-1 text-xs text-neutral-700">
            {product.ratingAvg.toFixed(1)} stars ({product.ratingCount})
          </p>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-neutral-500">Stock: {product.stock}</p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
