
import { Request, Response } from "express";
import mongoose from "mongoose";
import Category from "../models/Category.js";

// ==========================================
// CREATE MAIN CATEGORY OR SUBCATEGORY
// ==========================================

export const createCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      slug,
      level,
      parentCategoryId
    } = req.body;

    if (!name || !slug || !level) {
      res.status(400).json({
        success: false,
        message: "Name, slug and level are required"
      });
      return;
    }

    if (!["main", "sub"].includes(level)) {
      res.status(400).json({
        success: false,
        message: "Level must be main or sub"
      });
      return;
    }

    // CREATE MAIN CATEGORY
    if (level === "main") {
      const existing = await Category.findOne({ slug });

      if (existing) {
        res.status(409).json({
          success: false,
          message: "Category slug already exists"
        });
        return;
      }

      const category = await Category.create({
        name,
        slug,
        isActive: true,
        subcategories: []
      });

      res.status(201).json({
        success: true,
        message: "Main category created successfully",
        category
      });

      return;
    }

    // CREATE SUBCATEGORY
    if (
      !parentCategoryId ||
      !mongoose.Types.ObjectId.isValid(parentCategoryId)
    ) {
      res.status(400).json({
        success: false,
        message: "Valid parent category ID is required"
      });
      return;
    }

    const parent = await Category.findOne({
      _id: parentCategoryId,
      isActive: true
    });

    if (!parent) {
      res.status(404).json({
        success: false,
        message: "Parent category not found"
      });
      return;
    }

    const duplicate = parent.subcategories.some(
      (item) => item.slug === slug
    );

    if (duplicate) {
      res.status(409).json({
        success: false,
        message: "Subcategory already exists"
      });
      return;
    }

    parent.subcategories.push({
      name,
      slug
    });

    await parent.save();

    res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      category: parent
    });

  } catch (error) {
    console.error("Create category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create category"
    });
  }
};

// ==========================================
// UPDATE MAIN CATEGORY OR SUBCATEGORY
// ==========================================

export const updateCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id ?? "");

    const {
      name,
      slug,
      subcategorySlug,
      newSubcategoryName,
      newSubcategorySlug
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
      return;
    }

    // UPDATE SUBCATEGORY
    if (subcategorySlug) {
      const parent = await Category.findOne({
        _id: id,
        isActive: true,
        "subcategories.slug": subcategorySlug
      });

      if (!parent) {
        res.status(404).json({
          success: false,
          message: "Subcategory not found"
        });
        return;
      }

      if (
        newSubcategorySlug &&
        newSubcategorySlug !== subcategorySlug
      ) {
        const duplicate = parent.subcategories.some(
          (item) => item.slug === newSubcategorySlug
        );

        if (duplicate) {
          res.status(409).json({
            success: false,
            message: "Subcategory slug already exists"
          });
          return;
        }
      }

      const subcategory = parent.subcategories.find(
        (item) => item.slug === subcategorySlug
      );

      if (!subcategory) {
        res.status(404).json({
          success: false,
          message: "Subcategory not found"
        });
        return;
      }

      if (newSubcategoryName !== undefined) {
        subcategory.name = newSubcategoryName;
      }

      if (newSubcategorySlug !== undefined) {
        subcategory.slug = newSubcategorySlug;
      }

      await parent.save();

      res.status(200).json({
        success: true,
        message: "Subcategory updated successfully",
        category: parent
      });

      return;
    }

    // UPDATE MAIN CATEGORY
    const updateData: {
      name?: string;
      slug?: string;
    } = {};

    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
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
    console.error("Update category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update category"
    });
  }
};

// ==========================================
// DELETE MAIN CATEGORY OR SUBCATEGORY
// ==========================================

export const deleteCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id ?? "");
    const { subcategorySlug } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
      return;
    }

    // DELETE SUBCATEGORY
    if (subcategorySlug) {
      const parent = await Category.findOneAndUpdate(
        {
          _id: id,
          "subcategories.slug": subcategorySlug
        },
        {
          $pull: {
            subcategories: { slug: subcategorySlug }
          }
        },
        { new: true }
      );

      if (!parent) {
        res.status(404).json({
          success: false,
          message: "Subcategory not found"
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Subcategory deleted successfully",
        category: parent
      });

      return;
    }

    // SOFT DELETE MAIN CATEGORY
    const category = await Category.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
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
      message: "Main category deactivated successfully"
    });

  } catch (error) {
    console.error("Delete category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete category"
    });
  }
};
