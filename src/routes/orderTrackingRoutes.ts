
import express from "express";

import {
  getOrderTracking,
  updateOrderTracking
} from "../controllers/orderTrackingController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CUSTOMER: GET ORDER TRACKING
// ==========================================

router.get(
  "/:orderId",
  protect,
  getOrderTracking
);

// ==========================================
// ADMIN: UPDATE ORDER TRACKING
// ==========================================

router.patch(
  "/:orderId",
  protect,
  adminOnly,
  updateOrderTracking
);

export default router;
