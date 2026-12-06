
import express from "express";

import {
  createMedicine,
  updateMedicine,
  deleteMedicine
} from "../controllers/medicineController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Add new medicine
router.post("/", protect, adminOnly, createMedicine);

// Update medicine
router.put("/:id", protect, adminOnly, updateMedicine);

// Delete medicine
router.delete("/:id", protect, adminOnly, deleteMedicine);

export default router;
