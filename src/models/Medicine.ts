
import mongoose, { Schema, Document } from "mongoose";

export interface IMedicine extends Document {
  name: string;
  genericName?: string;
  company?: string;
  category: string;
  subcategory?: string;
  price: number;
  mrp: number;
  images: string[];
  composition?: string;
  packSize?: string;
  stock: number;
  batchNumber?: string;
  expiryDate?: Date;
  dosage?: string;
  precautions?: string;
  prescriptionRequired: boolean;
  isActive: boolean;
}

const medicineSchema = new Schema<IMedicine>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    genericName: {
      type: String,
      trim: true
    },

    company: {
      type: String,
      trim: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    subcategory: {
      type: String,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    mrp: {
      type: Number,
      required: true,
      min: 0
    },

    images: {
      type: [String],
      default: []
    },

    composition: {
      type: String,
      trim: true
    },

    packSize: {
      type: String,
      trim: true
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    batchNumber: {
      type: String,
      trim: true
    },

    expiryDate: {
      type: Date
    },

    dosage: {
      type: String,
      trim: true
    },

    precautions: {
      type: String,
      trim: true
    },

    prescriptionRequired: {
      type: Boolean,
      default: false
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

medicineSchema.index({ name: "text", genericName: "text" });
medicineSchema.index({ category: 1, subcategory: 1 });

const Medicine = mongoose.model<IMedicine>(
  "Medicine",
  medicineSchema
);

export default Medicine;
