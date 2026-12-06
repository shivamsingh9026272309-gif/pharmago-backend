
import { Request, Response } from "express";
import mongoose from "mongoose";
import Address from "../models/Address.js";

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

// ==========================================
// ADD NEW ADDRESS
// ==========================================

export const addAddress = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const {
      title,
      fullName,
      phone,
      address,
      landmark,
      city,
      state,
      pincode,
      country,
      latitude,
      longitude,
      addressType,
      isDefault
    } = req.body;

    if (
      !title ||
      !fullName ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide all required address details"
      });
      return;
    }

    const existingAddress = await Address.findOne({ userId });

    const shouldBeDefault =
      Boolean(isDefault) || !existingAddress;

    if (shouldBeDefault) {
      await Address.updateMany(
        { userId },
        { $set: { isDefault: false } }
      );
    }

    const newAddress = await Address.create({
      userId,
      title,
      fullName,
      phone,
      address,
      landmark,
      city,
      state,
      pincode,
      country,
      latitude,
      longitude,
      addressType,
      isDefault: shouldBeDefault
    });

    res.status(201).json({
      success: true,
      message: "Address added successfully",
      address: newAddress
    });

  } catch (error) {
    console.error("Add address error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add address"
    });
  }
};

// ==========================================
// GET MY ADDRESSES
// ==========================================

export const getMyAddresses = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    const addresses = await Address.find({ userId })
      .sort({ isDefault: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      total: addresses.length,
      addresses
    });

  } catch (error) {
    console.error("Get addresses error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch addresses"
    });
  }
};

// ==========================================
// UPDATE ADDRESS
// ==========================================

export const updateAddress = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
      return;
    }

    const allowedFields = [
      "title",
      "fullName",
      "phone",
      "address",
      "landmark",
      "city",
      "state",
      "pincode",
      "country",
      "latitude",
      "longitude",
      "addressType"
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
      return;
    }

    const updatedAddress = await Address.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedAddress) {
      res.status(404).json({
        success: false,
        message: "Address not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address: updatedAddress
    });

  } catch (error) {
    console.error("Update address error:", error);

    res.status(400).json({
      success: false,
      message: "Failed to update address"
    });
  }
};

// ==========================================
// DELETE ADDRESS
// ==========================================

export const deleteAddress = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
      return;
    }

    const deletedAddress = await Address.findOneAndDelete({
      _id: id,
      userId
    });

    if (!deletedAddress) {
      res.status(404).json({
        success: false,
        message: "Address not found"
      });
      return;
    }

    if (deletedAddress.isDefault) {
      const nextAddress = await Address.findOne({ userId })
        .sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully"
    });

  } catch (error) {
    console.error("Delete address error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete address"
    });
  }
};

// ==========================================
// SET DEFAULT ADDRESS
// ==========================================

export const setDefaultAddress = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Please login first"
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID"
      });
      return;
    }

    const selectedAddress = await Address.findOne({
      _id: id,
      userId
    });

    if (!selectedAddress) {
      res.status(404).json({
        success: false,
        message: "Address not found"
      });
      return;
    }

    await Address.updateMany(
      { userId },
      { $set: { isDefault: false } }
    );

    selectedAddress.isDefault = true;
    await selectedAddress.save();

    res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      address: selectedAddress
    });

  } catch (error) {
    console.error("Set default address error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to set default address"
    });
  }
};
