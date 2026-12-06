
import { Request, Response } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";

// GET ALL ACTIVE MAIN CATEGORIES
export const getCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await Category.find({
      isActive: true
    })
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      total: categories.length,
      categories
    });
  } catch (error) {
    console.error("Category error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch categories"
    });
  }
};

// GET SUBCATEGORIES BY MAIN CATEGORY ID
export const getSubCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parentId = String(req.params.parentId ?? "");

    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
      return;
    }

    const category = await Category.findOne({
      _id: parentId,
      isActive: true
    }).lean();

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found"
      });
      return;
    }

    const subcategories = category.subcategories || [];

    res.status(200).json({
      success: true,
      total: subcategories.length,
      categoryName: category.name,
      subcategories
    });
  } catch (error) {
    console.error("Subcategory error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch subcategories"
    });
  }
};
