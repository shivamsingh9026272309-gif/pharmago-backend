
import mongoose, { Schema, Document } from "mongoose";

// ==========================================
// MEDICINE TYPE
// ==========================================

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
  createdAt?: Date;
  updatedAt?: Date;
}

// ==========================================
// MEDICINE SCHEMA
// ==========================================

const medicineSchema = new Schema<IMedicine>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    genericName: {
      type: String,
      trim: true,
      default: ""
    },

    company: {
      type: String,
      trim: true,
      default: ""
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    subcategory: {
      type: String,
      trim: true,
      default: ""
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    mrp: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (this: IMedicine, value: number) {
          return value >= this.price;
        },
        message: "MRP cannot be less than selling price"
      }
    },

    images: {
      type: [String],
      default: []
    },

    composition: {
      type: String,
      trim: true,
      default: ""
    },

    packSize: {
      type: String,
      trim: true,
      default: ""
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    batchNumber: {
      type: String,
      trim: true,
      default: ""
    },

    expiryDate: {
      type: Date
    },

    dosage: {
      type: String,
      trim: true,
      default: ""
    },

    precautions: {
      type: String,
      trim: true,
      default: ""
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
    timestamps: true,
    versionKey: false
  }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

medicineSchema.index({
  name: "text",
  genericName: "text"
});

medicineSchema.index({
  category: 1,
  subcategory: 1
});

medicineSchema.index({
  isActive: 1
});

// ==========================================
// MEDICINE MODEL
// ==========================================

const Medicine = mongoose.model<IMedicine>(
  "Medicine",
  medicineSchema
);

export default Medicine;
