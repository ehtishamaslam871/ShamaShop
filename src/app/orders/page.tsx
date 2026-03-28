import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { OrderTracker } from "@/components/order-tracker";
import { authOptions } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { OrderModel } from "@/models/Order";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  await connectDb();
  const orders = await OrderModel.find({ buyerId: session.user.id }).sort({ createdAt: -1 }).lean();

  return (
    <section className="space-y-6">
      <h1 className="text-4xl font-semibold">My Orders</h1>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-neutral-600">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order._id.toString()} className="space-y-4 rounded-2xl border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">Order #{order._id.toString().slice(-8)}</p>
                <p className="font-semibold">{formatCurrency(order.total)}</p>
              </div>
              <OrderTracker
                orderId={order._id.toString()}
                initialStatus={order.orderStatus}
                initialPaymentStatus={order.paymentStatus}
              />
              <ul className="space-y-2 text-sm text-neutral-600">
                {order.items.map((item, index) => (
                  <li key={`${item.productId.toString()}-${index}`} className="flex justify-between">
                    <span>
                      {item.name} x{item.quantity}
                    </span>
                    <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
