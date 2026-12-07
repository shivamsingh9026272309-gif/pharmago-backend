
import express from "express";

import {
  createMedicine,
  updateMedicine,
  deleteMedicine,
} from "../controllers/medicineController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply authentication and admin authorization
router.use(protect);
router.use(adminOnly);

// Add new medicine
router.post("/", createMedicine);

// Update existing medicine
router.put("/:id", updateMedicine);

// Delete medicine
router.delete("/:id", deleteMedicine);

export default router;
