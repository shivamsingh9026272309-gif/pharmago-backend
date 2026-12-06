
import express from "express";

import {
  addAddress,
  getMyAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} from "../controllers/addressController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All address routes require login
router.use(protect);

// Add new address
router.post("/", addAddress);

// Get logged-in user's addresses
router.get("/", getMyAddresses);

// Update address
router.put("/:id", updateAddress);

// Delete address
router.delete("/:id", deleteAddress);

// Set default address
router.patch("/:id/default", setDefaultAddress);

export default router;
