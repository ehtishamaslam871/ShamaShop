import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { UserModel } from "@/models/User";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    redirect("/login");
  }

  await connectDb();

  const [orders, products, vendors, users, revenueAgg, latestOrders, allProducts] = await Promise.all([
    OrderModel.countDocuments(),
    ProductModel.countDocuments(),
    UserModel.countDocuments({ role: "vendor" }),
    UserModel.countDocuments({ role: "user" }),
    OrderModel.aggregate([{ $group: { _id: null, revenue: { $sum: "$total" } } }]),
    OrderModel.find().sort({ createdAt: -1 }).limit(6).lean(),
    ProductModel.find().sort({ category: 1, createdAt: -1 }).lean(),
  ]);

  const revenue = revenueAgg[0]?.revenue ?? 0;

  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-semibold">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card label="Total Orders" value={String(orders)} />
        <Card label="Products" value={String(products)} />
        <Card label="Vendors" value={String(vendors)} />
        <Card label="Revenue" value={formatCurrency(revenue)} />
      </div>

      <section className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Latest Orders</h2>
        <ul className="mt-3 space-y-3 text-sm">
          {latestOrders.map((order) => (
            <li key={order._id.toString()} className="flex items-center justify-between rounded-xl border p-3">
              <span>#{order._id.toString().slice(-8)}</span>
              <span>{order.orderStatus}</span>
              <span>{formatCurrency(order.total)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Platform Snapshot</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Users: {users} | Vendors: {vendors} | Products: {products}
        </p>
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold">All Items in Database</h2>
          <p className="text-sm text-neutral-600">Total: {allProducts.length}</p>
        </div>

        {allProducts.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-600">No products found in database.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border">
            <table className="min-w-full divide-y divide-black/10 text-sm">
              <thead className="bg-black/[0.03] text-left text-xs uppercase tracking-wide text-neutral-600">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Price</th>
                  <th className="px-3 py-2">Stock</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {allProducts.map((product) => (
                  <tr key={product._id.toString()}>
                    <td className="px-3 py-2 font-medium text-neutral-900">{product.name}</td>
                    <td className="px-3 py-2 text-neutral-700">{product.category}</td>
                    <td className="px-3 py-2 text-neutral-700">{formatCurrency(product.price)}</td>
                    <td className="px-3 py-2 text-neutral-700">{product.stock}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          product.isPublished
                            ? "bg-teal-100 text-teal-800"
                            : "bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        {product.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-2xl border bg-white p-4">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </article>
  );
}
