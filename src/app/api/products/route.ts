import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireRole } from "@/lib/roles";
import { slugify } from "@/lib/utils";
import { ProductModel } from "@/models/Product";

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(20),
  category: z.string().min(2),
  images: z.array(z.string().url()).min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  isPublished: z.boolean().optional(),
});

export async function GET(request: Request) {
  try {
    await connectDb();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const category = searchParams.get("category");
    const vendorId = searchParams.get("vendorId");

    const filter: Record<string, unknown> = { isPublished: true };

    if (query) {
      filter.$text = { $search: query };
    }
    if (category) {
      filter.category = category;
    }
    if (vendorId && Types.ObjectId.isValid(vendorId)) {
      filter.vendorId = vendorId;
    }

    const products = await ProductModel.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole(["admin", "vendor"]);
  if ("error" in auth) {
    return auth.error;
  }

  try {
    await connectDb();
    const body = await request.json();
    const parsed = productSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { name, description, category, images, price, stock, isPublished } = parsed.data;
    const slugBase = slugify(name);
    const slug = `${slugBase}-${Math.random().toString(36).slice(2, 7)}`;

    const product = await ProductModel.create({
      vendorId: auth.session.user.id,
      name,
      slug,
      description,
      category,
      images,
      price,
      stock,
      isPublished: isPublished ?? true,
    });

    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
