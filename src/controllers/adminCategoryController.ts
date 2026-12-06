
import { Request, Response } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";

// Add new category
export const createCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      categoryName,
      slug,
      level,
      parentCategoryId,
      description,
      categoryImage,
      icon,
      sortOrder
    } = req.body;

    if (!categoryName || !slug || !level) {
      res.status(400).json({
        success: false,
        message: "Category name, slug and level are required"
      });
      return;
    }

    if (!["main", "sub"].includes(level)) {
      res.status(400).json({
        success: false,
        message: "Invalid category level"
      });
      return;
    }

    if (level === "sub") {
      if (
        !parentCategoryId ||
        !mongoose.Types.ObjectId.isValid(parentCategoryId)
      ) {
        res.status(400).json({
          success: false,
          message: "Valid parent category is required"
        });
        return;
      }

      const parent = await Category.findOne({
        _id: parentCategoryId,
        level: "main",
        isActive: true
      });

      if (!parent) {
        res.status(400).json({
          success: false,
          message: "Parent category not found"
        });
        return;
      }
    }

    const category = await Category.create({
      categoryName,
      slug,
      level,
      parentCategoryId: level === "sub" ? parentCategoryId : undefined,
      description,
      categoryImage,
      icon,
      sortOrder
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create category. Check whether slug already exists."
    });
  }
};

// Update category
export const updateCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
      return;
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: req.body },
      {
        new: true,
        runValidators: true
      }
    );

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update category"
    });
  }
};

// Soft delete category
export const deleteCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
      return;
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category deactivated successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete category"
    });
  }
};
