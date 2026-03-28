import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireSession } from "@/lib/roles";
import { ProductModel } from "@/models/Product";
import { ReviewModel } from "@/models/Review";

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(3).max(1000),
});

async function recalculateRating(productId: string) {
  const summary = await ReviewModel.aggregate([
    { $match: { productId: new Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$productId",
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = summary[0]?.avg ?? 0;
  const count = summary[0]?.count ?? 0;

  await ProductModel.findByIdAndUpdate(productId, {
    ratingAvg: Number(avg.toFixed(2)),
    ratingCount: count,
  });
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  await connectDb();
  const reviews = await ReviewModel.find({ productId: id })
    .populate("userId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(reviews);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireSession();
  if ("error" in auth) {
    return auth.error;
  }

  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDb();

  const product = await ProductModel.findById(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await ReviewModel.findOneAndUpdate(
    { productId: id, userId: auth.session.user.id },
    {
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await recalculateRating(id);

  return NextResponse.json({ success: true });
}
