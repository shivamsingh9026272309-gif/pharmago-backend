
import mongoose, { Schema, Document } from "mongoose";

// ==========================================
// ORDER TRACKING INTERFACE
// ==========================================

export interface IOrderTracking extends Document {
  orderId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;

  status:
    | "PLACED"
    | "CONFIRMED"
    | "PROCESSING"
    | "SHIPPED"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "CANCELLED";

  message: string;

  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
  };

  updatedBy?: mongoose.Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

// ==========================================
// ORDER TRACKING SCHEMA
// ==========================================

const orderTrackingSchema = new Schema<IOrderTracking>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: [
        "PLACED",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
      ],
      required: true
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      latitude: Number,
      longitude: Number,
      address: {
        type: String,
        trim: true
      }
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User"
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

orderTrackingSchema.index({
  orderId: 1,
  createdAt: -1
});

orderTrackingSchema.index({
  userId: 1,
  createdAt: -1
});

// ==========================================
// MODEL
// ==========================================

const OrderTracking = mongoose.model<IOrderTracking>(
  "OrderTracking",
  orderTrackingSchema
);

export default OrderTracking;

