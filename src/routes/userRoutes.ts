
import express from "express";

import {
  getMyProfile,
  updateMyProfile
} from "../controllers/userController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's profile
router.get("/profile", protect, getMyProfile);

// Update logged-in user's profile
router.put("/profile", protect, updateMyProfile);

export default router;
