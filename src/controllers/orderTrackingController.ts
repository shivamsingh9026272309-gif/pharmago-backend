
import { Request, Response } from "express";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import OrderTracking from "../models/OrderTracking.js";

// ==========================================
// AUTH REQUEST TYPE
// ==========================================

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const allowedStatuses = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED"
] as const;

// ==========================================
// GET ORDER TRACKING
// ==========================================

export const getOrderTracking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { orderId } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(orderId)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
      return;
    }

    const order = await Order.findOne({
      _id: orderId,
      userId
    });

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found"
      });
      return;
    }

    const trackingHistory = await OrderTracking.find({
      orderId: order._id,
      userId
    })
      .sort({ createdAt: 1 })
      .populate("updatedBy", "name role");

    res.status(200).json({
      success: true,
      orderId: order._id,
      currentStatus: order.orderStatus,
      trackingHistory
    });

  } catch (error) {
    console.error("Get order tracking error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order tracking"
    });
  }
};

// ==========================================
// UPDATE ORDER STATUS (ADMIN)
// ==========================================

export const updateOrderTracking = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const adminId = req.user?.id;
    const { orderId } = req.params;

    const {
      status,
      message,
      latitude,
      longitude,
      address
    } = req.body;

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(orderId)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
      return;
    }

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(
        status as (typeof allowedStatuses)[number]
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
      return;
    }

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Tracking message is required"
      });
      return;
    }

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found"
      });
      return;
    }

    if (
      order.orderStatus === "CANCELLED" ||
      order.orderStatus === "DELIVERED"
    ) {
      res.status(400).json({
        success: false,
        message: "This order can no longer be updated"
      });
      return;
    }

    order.orderStatus =
      status as (typeof allowedStatuses)[number];

    await order.save();

    const tracking = await OrderTracking.create({
      orderId: order._id,
      userId: order.userId,
      status,
      message: message.trim(),
      location: {
        latitude,
        longitude,
        address
      },
      updatedBy: adminId
    });

    res.status(200).json({
      success: true,
      message: "Order tracking updated successfully",
      order,
      tracking
    });

  } catch (error) {
    console.error("Update order tracking error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update order tracking"
    });
  }
};
