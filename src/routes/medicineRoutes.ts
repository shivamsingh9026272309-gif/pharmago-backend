
import express from "express";

import {
  getMedicines,
  getMedicineById,
} from "../controllers/medicineController.js";

const router = express.Router();

// Get all medicines
router.get("/", getMedicines);

// Get medicine details by ID
router.get("/:id", getMedicineById);

export default router;
