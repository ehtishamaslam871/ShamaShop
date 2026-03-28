import { InferSchemaType, Model, Schema, Types, model, models } from "mongoose";

const reviewSchema = new Schema(
  {
    productId: { type: Types.ObjectId, ref: "Product", required: true, index: true },
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

export type ReviewDocument = InferSchemaType<typeof reviewSchema>;

export const ReviewModel =
  (models.Review as Model<ReviewDocument>) || model<ReviewDocument>("Review", reviewSchema);
