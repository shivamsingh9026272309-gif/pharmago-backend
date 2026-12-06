
import mongoose, { Schema, Document } from "mongoose";

// ==========================================
// PAYMENT INTERFACE
// ==========================================

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;

  amount: number;
  currency: string;

  paymentMethod: "COD" | "ONLINE";

  paymentStatus:
    | "PENDING"
    | "SUCCESS"
    | "FAILED"
    | "REFUNDED";

  paymentGateway?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;

  transactionId?: string;
  failureReason?: string;

  paidAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

// ==========================================
// PAYMENT SCHEMA
// ==========================================

const paymentSchema = new Schema<IPayment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE"],
      required: true
    },

    paymentStatus: {
      type: String,
      enum: [
        "PENDING",
        "SUCCESS",
        "FAILED",
        "REFUNDED"
      ],
      default: "PENDING"
    },

    paymentGateway: {
      type: String,
      trim: true
    },

    gatewayOrderId: {
      type: String,
      trim: true
    },

    gatewayPaymentId: {
      type: String,
      trim: true
    },

    gatewaySignature: {
      type: String,
      select: false
    },

    transactionId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true
    },

    failureReason: {
      type: String,
      trim: true
    },

    paidAt: {
      type: Date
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

paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ paymentStatus: 1 });

// ==========================================
// PAYMENT MODEL
// ==========================================

const Payment = mongoose.model<IPayment>(
  "Payment",
  paymentSchema
);

export default Payment;
