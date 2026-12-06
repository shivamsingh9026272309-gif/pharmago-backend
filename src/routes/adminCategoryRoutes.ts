
import express from "express";

import {
  createCategory,
  updateCategory,
  deleteCategory
} from "../controllers/adminCategoryController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// ALL ROUTES REQUIRE ADMIN AUTHENTICATION
// ==========================================

// GET is handled by public categoryRoutes.

// CREATE MAIN CATEGORY OR SUBCATEGORY
router.post(
  "/",
  protect,
  adminOnly,
  createCategory
);

// UPDATE MAIN CATEGORY OR SUBCATEGORY
router.put(
  "/:id",
  protect,
  adminOnly,
  updateCategory
);

// DELETE MAIN CATEGORY OR SUBCATEGORY
router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteCategory
);

export default router;
