
import { Request, Response } from "express";
import mongoose from "mongoose";
import Order, { type IOrder } from "../models/Order.js";
import Medicine from "../models/Medicine.js";

// ==========================================
// AUTHENTICATED USER TYPE
// ==========================================

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

// ==========================================
// CREATE NEW ORDER
// ==========================================

export const createOrder = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  let session: mongoose.ClientSession | null = null;

  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const { items, deliveryAddress, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        message: "Order items are required"
      });
      return;
    }

    if (
      !deliveryAddress?.title ||
      !deliveryAddress?.address ||
      !deliveryAddress?.pincode
    ) {
      res.status(400).json({
        success: false,
        message: "Complete delivery address is required"
      });
      return;
    }

    if (!["COD", "ONLINE"].includes(paymentMethod)) {
      res.status(400).json({
        success: false,
        message: "Invalid payment method"
      });
      return;
    }

    // Validate all order items before transaction
    for (const item of items) {
      const quantity = Number(item?.quantity);

      if (
        !mongoose.isValidObjectId(item?.medicineId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid medicine or quantity"
        });
        return;
      }
    }

    session = await mongoose.startSession();

    let createdOrder: IOrder | null = null;

    await session.withTransaction(async () => {
      // Reset values on every transaction attempt
      const orderItems: IOrder["items"] = [];
      let subtotal = 0;

      for (const item of items) {
        const quantity = Number(item.quantity);

        const medicine = await Medicine.findOneAndUpdate(
          {
            _id: item.medicineId,
            isActive: true,
            stock: { $gte: quantity }
          },
          {
            $inc: { stock: -quantity }
          },
          {
            new: true,
            session
          }
        );

        if (!medicine) {
          throw new Error(
            "Medicine unavailable or insufficient stock"
          );
        }

        const itemTotal = medicine.price * quantity;

        subtotal += itemTotal;

        orderItems.push({
          medicineId: medicine._id,
          name: medicine.name,
          image: medicine.images?.[0],
          quantity,
          price: medicine.price
        });
      }

      const deliveryFee = subtotal >= 99 ? 0 : 59;
      const platformFee = 0;
      const totalAmount = subtotal + deliveryFee + platformFee;

      const orders = await Order.create(
        [
          {
            userId,
            items: orderItems,
            subtotal,
            deliveryFee,
            platformFee,
            totalAmount,
            deliveryAddress,
            paymentMethod,
            paymentStatus: "PENDING",
            orderStatus: "PLACED"
          }
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    if (!createdOrder) {
      throw new Error("Order could not be created");
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder
    });

  } catch (error) {
    console.error("Create order error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to place order";

    const statusCode = message.includes("insufficient stock") ||
      message.includes("Medicine unavailable")
      ? 409
      : 400;

    res.status(statusCode).json({
      success: false,
      message
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// ==========================================
// GET CUSTOMER ORDERS
// ==========================================

export const getMyOrders = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const orders = await Order.find({
      userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch orders"
    });
  }
};

// ==========================================
// GET SINGLE ORDER
// ==========================================

export const getOrderById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
      return;
    }

    const order = await Order.findOne({
      _id: id,
      userId
    });

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get order details error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};
