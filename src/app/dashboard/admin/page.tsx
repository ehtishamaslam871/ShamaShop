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

  const [orders, products, vendors, users, revenueAgg, latestOrders] = await Promise.all([
    OrderModel.countDocuments(),
    ProductModel.countDocuments(),
    UserModel.countDocuments({ role: "vendor" }),
    UserModel.countDocuments({ role: "user" }),
    OrderModel.aggregate([{ $group: { _id: null, revenue: { $sum: "$total" } } }]),
    OrderModel.find().sort({ createdAt: -1 }).limit(6).lean(),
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
