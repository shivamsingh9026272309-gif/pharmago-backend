
import { Request, Response } from "express";
import mongoose from "mongoose";
import Medicine from "../models/Medicine.js";

// ==========================================
// GET ALL MEDICINES
// ==========================================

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
      filter.category = String(req.query.category);
    }

    if (req.query.subcategory) {
      filter.subcategory = String(req.query.subcategory);
    }

    if (req.query.search) {
      filter.$text = {
        $search: String(req.query.search)
      };
    }

    const [medicines, total] = await Promise.all([
      Medicine.find(filter)
        .select(
          "name genericName company category subcategory price mrp images stock dosage precautions composition packSize prescriptionRequired"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Medicine.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      medicines
    });

  } catch (error) {
    console.error("Get medicines error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch medicines"
    });
  }
};

// ==========================================
// GET SINGLE MEDICINE
// ==========================================

export const getMedicineById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id ?? "");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
      return;
    }

    const medicine = await Medicine.findOne({
      _id: id,
      isActive: true
    }).lean();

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
    console.error("Get medicine error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch medicine"
    });
  }
};

// ==========================================
// CREATE MEDICINE
// ==========================================

export const createMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const medicineData = req.body;

    if (!medicineData || typeof medicineData !== "object") {
      res.status(400).json({
        success: false,
        message: "Invalid medicine data"
      });
      return;
    }

    const medicine = await Medicine.create(medicineData);

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine
    });

  } catch (error) {
    console.error("Create medicine error:", error);

    res.status(400).json({
      success: false,
      message: "Unable to add medicine",
      error: error instanceof Error
        ? error.message
        : "Invalid medicine data"
    });
  }
};

// ==========================================
// UPDATE MEDICINE
// ==========================================

export const updateMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id ?? "");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
      return;
    }

    const medicineData = req.body;

    if (!medicineData || typeof medicineData !== "object") {
      res.status(400).json({
        success: false,
        message: "Invalid medicine data"
      });
      return;
    }

    const medicine = await Medicine.findByIdAndUpdate(
      id,
      { $set: medicineData },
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
    console.error("Update medicine error:", error);

    res.status(400).json({
      success: false,
      message: "Unable to update medicine"
    });
  }
};

// ==========================================
// DELETE MEDICINE (SOFT DELETE)
// ==========================================

export const deleteMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id ?? "");

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
      return;
    }

    const medicine = await Medicine.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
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
    console.error("Delete medicine error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete medicine"
    });
  }
};
