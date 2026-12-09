
import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer Registration
router.post("/register", registerUser);

// Customer Login
router.post("/login", loginUser);

// Verify Admin Token
router.get("/me", protect, adminOnly, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin token verified successfully",
    authenticated: true
  });
});

export default router;

