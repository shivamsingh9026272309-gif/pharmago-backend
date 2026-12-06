
import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminMedicineRoutes from "./routes/adminMedicineRoutes.js";
import adminCategoryRoutes from "./routes/adminCategoryRoutes.js";

import {
  notFound,
  errorHandler
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Welcome API
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to PharmaGo Backend API",
    version: "1.0.0"
  });
});

// Health check API
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "PharmaGo Server is running",
    status: "OK"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);

// Admin Routes
app.use("/api/admin/medicines", adminMedicineRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start Server
const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`PharmaGo Backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();

