
import { Request, Response } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Medicine from "../models/Medicine.js";

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

// CREATE NEW ORDER
export const createOrder = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const {
      items,
      deliveryAddress,
      paymentMethod
    } = req.body;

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

    const orderItems: {
      medicineId: mongoose.Types.ObjectId;
      name: string;
      image?: string;
      quantity: number;
      price: number;
    }[] = [];

    let subtotal = 0;

    await session.withTransaction(async () => {
      for (const item of items) {
        const quantity = Number(item.quantity);

        if (
          !mongoose.isValidObjectId(item.medicineId) ||
          !Number.isInteger(quantity) ||
          quantity < 1
        ) {
          throw new Error("Invalid medicine or quantity");
        }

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

        subtotal += medicine.price * quantity;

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

      res.locals.createdOrder = orders[0];
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: res.locals.createdOrder
    });

  } catch (error) {
    console.error("Create order error:", error);

    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to place order"
    });
  } finally {
    await session.endSession();
  }
};

// GET CUSTOMER ORDERS
export const getMyOrders = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const orders = await Order.find({
      userId: req.user?.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch orders"
    });
  }
};

// GET SINGLE ORDER
export const getOrderById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
      return;
    }

    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user?.id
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
    res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};
