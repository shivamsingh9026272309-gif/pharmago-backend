
import mongoose, { Schema, Document } from "mongoose";

// ==========================================
// ADDRESS INTERFACE
// ==========================================

export interface IAddress extends Document {
  userId: mongoose.Types.ObjectId;

  title: string;
  fullName: string;
  phone: string;

  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;

  latitude?: number;
  longitude?: number;

  addressType: "HOME" | "WORK" | "OTHER";

  isDefault: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

// ==========================================
// ADDRESS SCHEMA
// ==========================================

const addressSchema = new Schema<IAddress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },

    landmark: {
      type: String,
      trim: true,
      default: ""
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    state: {
      type: String,
      required: true,
      trim: true
    },

    pincode: {
      type: String,
      required: true,
      trim: true
    },

    country: {
      type: String,
      default: "India",
      trim: true
    },

    latitude: {
      type: Number
    },

    longitude: {
      type: Number
    },

    addressType: {
      type: String,
      enum: ["HOME", "WORK", "OTHER"],
      default: "HOME"
    },

    isDefault: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// ==========================================
// INDEXES
// ==========================================

addressSchema.index({
  userId: 1,
  createdAt: -1
});

addressSchema.index({
  userId: 1,
  isDefault: 1
});

// ==========================================
// ADDRESS MODEL
// ==========================================

const Address = mongoose.model<IAddress>(
  "Address",
  addressSchema
);

export default Address;
