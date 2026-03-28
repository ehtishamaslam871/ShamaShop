import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { UserModel } from "@/models/User";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Seed endpoint disabled in production" }, { status: 403 });
  }

  await connectDb();

  const adminEmail = "admin@shamashop.com";
  const vendorEmail = "vendor@shamashop.com";

  const [adminHash, vendorHash, userHash] = await Promise.all([
    hash("Admin@123", 10),
    hash("Vendor@123", 10),
    hash("User@123", 10),
  ]);

  const [admin, vendor] = await Promise.all([
    UserModel.findOneAndUpdate(
      { email: adminEmail },
      { name: "Shop Admin", email: adminEmail, passwordHash: adminHash, role: "admin" },
      { upsert: true, returnDocument: "after" }
    ),
    UserModel.findOneAndUpdate(
      { email: vendorEmail },
      { name: "Prime Vendor", email: vendorEmail, passwordHash: vendorHash, role: "vendor" },
      { upsert: true, returnDocument: "after" }
    ),
  ]);

  await UserModel.findOneAndUpdate(
    { email: "user@shamashop.com" },
    {
      name: "Demo User",
      email: "user@shamashop.com",
      passwordHash: userHash,
      role: "user",
    },
    { upsert: true, returnDocument: "after" }
  );

  const demoProducts = [
    {
      name: "Aurora Running Shoes",
      slug: "aurora-running-shoes",
      description:
        "Performance running shoes with breathable mesh, responsive cushioning, and a durable outsole for daily training.",
      category: "Footwear",
      images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80"],
      price: 89,
      stock: 27,
    },
    {
      name: "Summit Trail Sneakers",
      slug: "summit-trail-sneakers",
      description: "Rugged all-terrain sneakers with reinforced grip and lightweight comfort for everyday adventures.",
      category: "Footwear",
      images: ["https://images.unsplash.com/photo-1465453869711-7e174808ace9?auto=format&fit=crop&w=1200&q=80"],
      price: 95,
      stock: 18,
    },
    {
      name: "Metro Leather Loafers",
      slug: "metro-leather-loafers",
      description: "Smart-casual loafers made with premium leather and cushioned insoles for all-day wear.",
      category: "Footwear",
      images: ["https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=1200&q=80"],
      price: 110,
      stock: 14,
    },
    {
      name: "Lumen Smart Lamp",
      slug: "lumen-smart-lamp",
      description:
        "A minimalist smart lamp with adjustable brightness and warm-to-cool tones controlled through voice and mobile app.",
      category: "Home",
      images: ["https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80"],
      price: 64,
      stock: 13,
    },
    {
      name: "Nordic Ceramic Vase Set",
      slug: "nordic-ceramic-vase-set",
      description: "Set of textured ceramic vases designed to elevate shelves, corners, and dining spaces.",
      category: "Home",
      images: ["https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80"],
      price: 48,
      stock: 30,
    },
    {
      name: "Cloud Knit Throw Blanket",
      slug: "cloud-knit-throw-blanket",
      description: "Ultra-soft knit blanket with warm texture and breathable weave for year-round comfort.",
      category: "Home",
      images: ["https://images.unsplash.com/photo-1616627452094-6ff84f8b58f6?auto=format&fit=crop&w=1200&q=80"],
      price: 39,
      stock: 44,
    },
    {
      name: "Vertex Backpack",
      slug: "vertex-backpack",
      description: "Travel-ready backpack with laptop sleeve, anti-theft pocket, and weather-resistant shell.",
      category: "Accessories",
      images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80"],
      price: 72,
      stock: 42,
    },
    {
      name: "Orbit Stainless Watch",
      slug: "orbit-stainless-watch",
      description: "Sleek stainless watch featuring scratch-resistant glass and a modern minimalist dial.",
      category: "Accessories",
      images: ["https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1200&q=80"],
      price: 129,
      stock: 16,
    },
    {
      name: "Nomad Polarized Sunglasses",
      slug: "nomad-polarized-sunglasses",
      description: "Lightweight polarized sunglasses with UV protection and durable matte-finish frames.",
      category: "Accessories",
      images: ["https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=80"],
      price: 54,
      stock: 36,
    },
    {
      name: "Pulse Wireless Earbuds",
      slug: "pulse-wireless-earbuds",
      description: "Noise-isolating true wireless earbuds with touch controls and long-lasting battery life.",
      category: "Electronics",
      images: ["https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1200&q=80"],
      price: 79,
      stock: 25,
    },
    {
      name: "Aero Bluetooth Speaker",
      slug: "aero-bluetooth-speaker",
      description: "Portable Bluetooth speaker with rich bass, IPX5 splash resistance, and 14-hour playback.",
      category: "Electronics",
      images: ["https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=1200&q=80"],
      price: 68,
      stock: 21,
    },
    {
      name: "Nova Mechanical Keyboard",
      slug: "nova-mechanical-keyboard",
      description: "Compact mechanical keyboard with tactile switches, hot-swappable keys, and RGB backlight.",
      category: "Electronics",
      images: ["https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1200&q=80"],
      price: 119,
      stock: 17,
    },
    {
      name: "Stride Performance Tee",
      slug: "stride-performance-tee",
      description: "Moisture-wicking athletic tee with breathable stretch fabric for training and daily wear.",
      category: "Clothing",
      images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80"],
      price: 29,
      stock: 60,
    },
    {
      name: "Harbor Denim Jacket",
      slug: "harbor-denim-jacket",
      description: "Classic-fit denim jacket with contrast stitching and soft inner lining.",
      category: "Clothing",
      images: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80"],
      price: 75,
      stock: 28,
    },
    {
      name: "Urban Chino Pants",
      slug: "urban-chino-pants",
      description: "Tapered chinos with stretch blend fabric and clean silhouette for versatile styling.",
      category: "Clothing",
      images: ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1200&q=80"],
      price: 49,
      stock: 35,
    },
    {
      name: "Hydra Steel Water Bottle",
      slug: "hydra-steel-water-bottle",
      description: "Insulated steel bottle keeps drinks cold for 24 hours and hot for 12 hours.",
      category: "Lifestyle",
      images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80"],
      price: 24,
      stock: 80,
    },
    {
      name: "Zen Aroma Diffuser",
      slug: "zen-aroma-diffuser",
      description: "Ultrasonic aroma diffuser with ambient light modes and quiet operation.",
      category: "Lifestyle",
      images: ["https://images.unsplash.com/photo-1608571423539-e951a0f2c7df?auto=format&fit=crop&w=1200&q=80"],
      price: 37,
      stock: 32,
    },
    {
      name: "Focus Daily Planner",
      slug: "focus-daily-planner",
      description: "Structured weekly planner designed for productivity, goal tracking, and habit building.",
      category: "Lifestyle",
      images: ["https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80"],
      price: 19,
      stock: 75,
    },
    {
      name: "ChefPro Knife Trio",
      slug: "chefpro-knife-trio",
      description: "Three-piece stainless knife set with ergonomic handles for precision cutting.",
      category: "Kitchen",
      images: ["https://images.unsplash.com/photo-1593618998160-e34014e67546?auto=format&fit=crop&w=1200&q=80"],
      price: 86,
      stock: 12,
    },
    {
      name: "Stoneware Dinner Set",
      slug: "stoneware-dinner-set",
      description: "Twelve-piece stoneware set with matte glaze and modern design for daily dining.",
      category: "Kitchen",
      images: ["https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?auto=format&fit=crop&w=1200&q=80"],
      price: 99,
      stock: 20,
    },
    {
      name: "BrewMate French Press",
      slug: "brewmate-french-press",
      description: "Double-filtered french press for rich coffee with heat-resistant borosilicate glass.",
      category: "Kitchen",
      images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
      price: 34,
      stock: 33,
    },
    {
      name: "Flex Yoga Mat",
      slug: "flex-yoga-mat",
      description: "Non-slip yoga mat with alignment guides and extra cushioning for home workouts.",
      category: "Fitness",
      images: ["https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&w=1200&q=80"],
      price: 42,
      stock: 40,
    },
    {
      name: "Core Resistance Bands",
      slug: "core-resistance-bands",
      description: "Five-band resistance kit with door anchor for strength and mobility training.",
      category: "Fitness",
      images: ["https://images.unsplash.com/photo-1599058917212-d750089bc9f8?auto=format&fit=crop&w=1200&q=80"],
      price: 26,
      stock: 58,
    },
    {
      name: "Sprint Jump Rope",
      slug: "sprint-jump-rope",
      description: "Speed jump rope with adjustable cable and anti-slip handles for cardio sessions.",
      category: "Fitness",
      images: ["https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=1200&q=80"],
      price: 18,
      stock: 67,
    },
  ];

  await ProductModel.bulkWrite(
    demoProducts.map((product) => ({
      updateOne: {
        filter: { slug: product.slug },
        update: {
          $setOnInsert: {
            ...product,
            vendorId: vendor._id,
            isPublished: true,
          },
        },
        upsert: true,
      },
    }))
  );

  const totalProducts = await ProductModel.countDocuments({ isPublished: true });

  return NextResponse.json({
    message: "Seed completed",
    totalPublishedProducts: totalProducts,
    credentials: {
      admin: { email: "admin@shamashop.com", password: "Admin@123" },
      vendor: { email: "vendor@shamashop.com", password: "Vendor@123" },
      user: { email: "user@shamashop.com", password: "User@123" },
    },
    ids: {
      admin: admin._id,
      vendor: vendor._id,
    },
  });
}
