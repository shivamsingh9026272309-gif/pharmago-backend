
import mongoose, { Schema, Document } from "mongoose";

// Subcategory Type
export interface ISubCategory {
  name: string;
  slug: string;
}

// Main Category Type
export interface ICategory extends Document {
  name: string;
  slug: string;
  isActive: boolean;
  subcategories: ISubCategory[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Subcategory Schema
const subCategorySchema = new Schema<ISubCategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    }
  },
  {
    _id: false
  }
);

// Main Category Schema
const categorySchema = new Schema<ICategory>(
  {
    name: {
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

    isActive: {
      type: Boolean,
      default: true
    },

    subcategories: {
      type: [subCategorySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

categorySchema.index({ isActive: 1 });

const Category = mongoose.model<ICategory>(
  "Category",
  categorySchema
);

export default Category;
