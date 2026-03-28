import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { VendorProductForm } from "@/components/vendor-product-form";
import { authOptions } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

export default async function VendorDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "vendor") {
    redirect("/login");
  }

  await connectDb();

  const [products, salesAgg, latestProducts] = await Promise.all([
    ProductModel.countDocuments({ vendorId: session.user.id }),
    OrderModel.aggregate([
      { $unwind: "$items" },
      { $match: { "items.vendorId": session.user.id } },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.quantity"] } },
        },
      },
    ]),
    ProductModel.find({ vendorId: session.user.id }).sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const orders = salesAgg[0]?.orders ?? 0;
  const revenue = salesAgg[0]?.revenue ?? 0;

  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-semibold">Vendor Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="Products" value={String(products)} />
        <Card label="Items Sold" value={String(orders)} />
        <Card label="Revenue" value={formatCurrency(revenue)} />
      </div>

      <VendorProductForm />

      <section className="surface-panel rounded-2xl p-5">
        <h2 className="text-xl font-semibold">Recent Products</h2>
        {latestProducts.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-600">
            No products yet. Add your first product using the form above.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {latestProducts.map((product) => (
              <li key={product._id.toString()} className="flex items-center justify-between rounded-xl border p-3 text-sm">
                <span>{product.name}</span>
                <span>{formatCurrency(product.price)}</span>
                <span>Stock: {product.stock}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="surface-panel rounded-2xl p-5 text-sm text-neutral-600">
        Update order status from admin/vendor operations API endpoint:
        <span className="block font-medium text-neutral-900">PATCH /api/orders/:id/status</span>
        <Link href="/orders" className="cta-button mt-3 inline-flex">
          View Customer Orders
        </Link>
      </section>
    </section>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <article className="surface-panel rounded-2xl p-4">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </article>
  );
}
