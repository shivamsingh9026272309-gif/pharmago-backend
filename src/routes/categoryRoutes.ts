
import express from "express";

import {
  getCategories,
  getSubCategories
} from "../controllers/categoryController.js";

const router = express.Router();

// Get all main categories
router.get("/", getCategories);

// Get subcategories by parent category ID
router.get("/subcategories/:parentId", getSubCategories);

export default router;
