import { InferSchemaType, Model, Schema, model, models } from "mongoose";

export const USER_ROLES = ["user", "admin", "vendor"] as const;
export type UserRole = (typeof USER_ROLES)[number];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, default: "user", required: true },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema>;

export const UserModel = (models.User as Model<UserDocument>) || model<UserDocument>("User", userSchema);
