
import type { Request, Response } from "express";
import mongoose from "mongoose";
import Medicine from "../models/Medicine.js";

// ==========================================
// HELPER: VALIDATE REQUEST BODY
// ==========================================

const isValidObject = (data: unknown): data is Record<string, unknown> => {
  return (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data)
  );
};

const sanitizeMedicineData = (
  data: Record<string, unknown>
): Record<string, unknown> => {
  const sanitized: Record<string, unknown> = {};

  const blockedFields = [
    "_id",
    "__v",
    "createdAt",
    "updatedAt"
  ];

  for (const [key, value] of Object.entries(data)) {
    if (
      blockedFields.includes(key) ||
      key.startsWith("$") ||
      key.includes(".")
    ) {
      continue;
    }

    sanitized[key] = value;
  }

  return sanitized;
};

// ==========================================
// GET ALL MEDICINES
// ==========================================

export const getMedicines = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Math.max(
      1,
      Number(req.query.page) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 20)
    );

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
        $search: String(req.query.search).trim()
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
// GET SINGLE MEDICINE BY ID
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
// CREATE MEDICINE (ADMIN)
// ==========================================

export const createMedicine = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!isValidObject(req.body)) {
      res.status(400).json({
        success: false,
        message: "Invalid medicine data"
      });
      return;
    }

    const medicineData = sanitizeMedicineData(req.body);

    if (Object.keys(medicineData).length === 0) {
      res.status(400).json({
        success: false,
        message: "Medicine data is required"
      });
      return;
    }

    // Always create new medicines as active
    medicineData.isActive = true;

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
// UPDATE MEDICINE (ADMIN)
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

    if (!isValidObject(req.body)) {
      res.status(400).json({
        success: false,
        message: "Invalid medicine data"
      });
      return;
    }

    const medicineData = sanitizeMedicineData(req.body);

    if (Object.keys(medicineData).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid update fields provided"
      });
      return;
    }

    // Do not allow reactivation through this endpoint
    delete medicineData.isActive;

    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: id,
        isActive: true
      },
      {
        $set: medicineData
      },
      {
        new: true,
        runValidators: true,
        context: "query"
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
      message: "Unable to update medicine",
      error: error instanceof Error
        ? error.message
        : "Invalid medicine data"
    });
  }
};

// ==========================================
// DELETE MEDICINE (SOFT DELETE - ADMIN)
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

    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: id,
        isActive: true
      },
      {
        $set: {
          isActive: false
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      res.status(404).json({
        success: false,
        message: "Medicine not found or already deleted"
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
