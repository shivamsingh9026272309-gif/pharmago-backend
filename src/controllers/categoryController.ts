
import { Request, Response } from "express";
import Category from "../models/Category.js";

// GET ALL ACTIVE CATEGORIES
export const getCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await Category.find({
      isActive: true,
      level: "main"
    })
      .sort({ sortOrder: 1 })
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

// GET SUBCATEGORIES
export const getSubCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { parentId } = req.params;

    const subcategories = await Category.find({
      parentCategoryId: parentId,
      level: "sub",
      isActive: true
    })
      .sort({ sortOrder: 1 })
      .lean();

    res.status(200).json({
      success: true,
      total: subcategories.length,
      subcategories
    });
  } catch (error) {
    console.error("Subcategory error:", error);

    res.status(400).json({
      success: false,
      message: "Unable to fetch subcategories"
    });
  }
};
