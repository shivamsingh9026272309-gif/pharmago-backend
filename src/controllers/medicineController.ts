
import { Request, Response } from "express";
import Medicine from "../models/Medicine.js";

// GET ALL MEDICINES
export const getMedicines = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      isActive: true
    };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.subcategory) {
      filter.subcategory = req.query.subcategory;
    }

    if (req.query.search) {
      filter.$text = {
        $search: String(req.query.search)
      };
    }

    const [medicines, total] = await Promise.all([
      Medicine.find(filter)
        .select("name genericName company category subcategory price mrp images stock dosage precautions composition")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Medicine.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      medicines
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch medicines"
    });
  }
};

// GET SINGLE MEDICINE
export const getMedicineById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!medicine) {
      res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      medicine
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid medicine ID"
    });
  }
};

// CREATE MEDICINE
export const createMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const medicine = await Medicine.create(req.body);

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      success: false,
      message: "Unable to add medicine",
      error: error instanceof Error ? error.message : "Invalid data"
    });
  }
};

// UPDATE MEDICINE
export const updateMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to update medicine"
    });
  }
};

// DELETE MEDICINE (SOFT DELETE)
export const deleteMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!medicine) {
      res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Medicine deactivated successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to delete medicine"
    });
  }
};
