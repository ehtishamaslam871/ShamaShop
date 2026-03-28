import { ProductCard } from "@/components/product-card";
import { RealtimeListener } from "@/components/realtime-listener";
import { SeedDemoButton } from "@/components/seed-demo-button";
import { connectDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";

export default async function Home() {
  let products: Array<{
    _id: { toString: () => string };
    name: string;
    slug: string;
    category: string;
    images: string[];
    price: number;
    stock: number;
    ratingAvg: number;
    ratingCount: number;
  }> = [];

  if (process.env.MONGODB_URI) {
    await connectDb();
    products = await ProductModel.find({ isPublished: true }).sort({ createdAt: -1 }).lean();
  }

  const categorizedProducts = products.reduce<Record<string, typeof products>>((acc, product) => {
    const key = product.category || "Other";
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(product);
    return acc;
  }, {});

  const categories = Object.keys(categorizedProducts).sort((a, b) => a.localeCompare(b));

  return (
    <section className="space-y-8">
      <div className="mesh-hero surface-panel stagger-in space-y-6 rounded-3xl p-6 md:p-10">
        <p className="inline-flex w-fit rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent">
          Multi Vendor Commerce
        </p>
        <div className="space-y-4">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
            Shop from trusted vendors with real-time stock and order updates.
          </h1>
          <p className="max-w-2xl text-neutral-600">
            ShamaShop combines a modern storefront, secure checkout, role-based management, and live inventory movement in a single platform.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-700">
          <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1">Live order tracking</span>
          <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1">Vendor storefronts</span>
          <span className="rounded-full border border-black/10 bg-white/70 px-3 py-1">Role-based dashboard</span>
        </div>
        <RealtimeListener />
      </div>

      {products.length === 0 ? (
        <div className="surface-panel rounded-2xl border border-dashed border-black/15 p-10 text-center text-neutral-600">
          <p>No products found yet.</p>
          <p className="mt-2 text-sm text-neutral-500">Load demo catalog data to preview the storefront instantly.</p>
          <SeedDemoButton />
        </div>
      ) : (
        <div className="space-y-10">
          <div className="surface-panel rounded-2xl p-4 md:p-5">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <a
                  key={category}
                  href={`#cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className="ghost-button"
                >
                  {category}
                </a>
              ))}
            </div>
          </div>

          {categories.map((category) => (
            <section
              key={category}
              id={`cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="space-y-4"
            >
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-2xl font-semibold md:text-3xl">{category}</h2>
                <p className="text-sm text-neutral-500">{categorizedProducts[category].length} items</p>
              </div>

              <div className="stagger-in grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categorizedProducts[category].map((product) => (
                  <ProductCard
                    key={product._id.toString()}
                    product={{
                      _id: product._id.toString(),
                      name: product.name,
                      slug: product.slug,
                      category: product.category,
                      images: product.images,
                      price: product.price,
                      stock: product.stock,
                      ratingAvg: product.ratingAvg,
                      ratingCount: product.ratingCount,
                    }}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
