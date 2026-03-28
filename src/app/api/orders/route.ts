import mongoose, { Types } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireRole } from "@/lib/roles";
import { publishRealtime } from "@/lib/realtime";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  paymentMethod: z.enum(["stripe", "paypal"]),
  address: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(6),
    line1: z.string().min(5),
    city: z.string().min(2),
    country: z.string().min(2),
    postalCode: z.string().min(3),
  }),
});

export async function POST(request: Request) {
  const auth = await requireRole(["user"]);
  if ("error" in auth) {
    return auth.error;
  }

  const body = await request.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDb();

  const dbSession = await mongoose.startSession();
  dbSession.startTransaction();

  try {
    const items = [] as Array<{
      productId: Types.ObjectId;
      vendorId: Types.ObjectId;
      name: string;
      quantity: number;
      unitPrice: number;
    }>;

    for (const item of parsed.data.items) {
      if (!Types.ObjectId.isValid(item.productId)) {
        throw new Error("Invalid product id");
      }

      const product = await ProductModel.findById(item.productId).session(dbSession);
      if (!product || !product.isPublished) {
        throw new Error("One of the products no longer exists");
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      product.stock -= item.quantity;
      await product.save({ session: dbSession });

      publishRealtime("stock", {
        productId: product._id.toString(),
        stock: product.stock,
        at: new Date().toISOString(),
      });

      items.push({
        productId: product._id,
        vendorId: product.vendorId,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }

    const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const shippingCost = subtotal > 150 ? 0 : 8;
    const total = subtotal + shippingCost;

    const order = await OrderModel.create(
      [
        {
          buyerId: auth.session.user.id,
          items,
          subtotal,
          shippingCost,
          total,
          paymentMethod: parsed.data.paymentMethod,
          address: parsed.data.address,
          trackingEvents: [
            {
              status: "pending",
              note: "Order placed",
            },
          ],
        },
      ],
      { session: dbSession }
    );

    await dbSession.commitTransaction();

    const created = order[0];
    publishRealtime("order", {
      orderId: created._id.toString(),
      status: created.orderStatus,
      paymentStatus: created.paymentStatus,
      at: new Date().toISOString(),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    await dbSession.abortTransaction();
    const message = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  } finally {
    dbSession.endSession();
  }
}
