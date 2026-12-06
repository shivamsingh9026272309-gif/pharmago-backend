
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

// Add category
router.post("/", protect, adminOnly, createCategory);

// Update category
router.put("/:id", protect, adminOnly, updateCategory);

// Delete category
router.delete("/:id", protect, adminOnly, deleteCategory);

export default router;
