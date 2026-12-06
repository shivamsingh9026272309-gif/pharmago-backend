
import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Place a new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Get a specific order
router.get("/:id", protect, getOrderById);

export default router;
