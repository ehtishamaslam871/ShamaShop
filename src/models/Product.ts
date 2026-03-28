import { InferSchemaType, Model, Schema, Types, model, models } from "mongoose";

const productSchema = new Schema(
  {
    vendorId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    images: [{ type: String }],
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, index: true },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", category: "text" });

export type ProductDocument = InferSchemaType<typeof productSchema>;

export const ProductModel =
  (models.Product as Model<ProductDocument>) || model<ProductDocument>("Product", productSchema);
