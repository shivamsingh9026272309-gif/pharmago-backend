
import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  categoryName: string;
  slug: string;
  level: "main" | "sub";
  parentCategoryId?: mongoose.Types.ObjectId;
  description?: string;
  categoryImage?: string;
  icon?: string;
  sortOrder: number;
  isActive: boolean;
}

const categorySchema = new Schema<ICategory>(
  {
    categoryName: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    level: {
      type: String,
      enum: ["main", "sub"],
      required: true,
      default: "main"
    },

    parentCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },

    description: {
      type: String,
      trim: true
    },

    categoryImage: {
      type: String
    },

    icon: {
      type: String
    },

    sortOrder: {
      type: Number,
      default: 0
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

categorySchema.index({ level: 1, parentCategoryId: 1 });

const Category = mongoose.model<ICategory>(
  "Category",
  categorySchema
);

export default Category;
